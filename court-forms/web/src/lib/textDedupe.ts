const PURE_NUMERIC_OR_DATE_RE = /^[\d,./\-:\s₹Rs()]+$/i;
const EXEMPT_FIELD_TYPES = new Set(['photo', 'checkbox', 'date', 'dropdown', 'number', 'phone']);

function splitSafeCommaSegments(line: string): { parts: string[]; hasDelimiter: boolean } {
  const parts: string[] = [];
  let start = 0;
  let hasDelimiter = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === ';' || ch === '|') {
      parts.push(line.slice(start, i));
      start = i + 1;
      hasDelimiter = true;
    } else if (ch === ',') {
      const prev = i > 0 ? line[i - 1] : '';
      const next = i + 1 < line.length ? line[i + 1] : '';
      // Keep numeric grouping commas like 1,40,000 intact
      if (/\d/.test(prev) && /\d/.test(next)) continue;
      parts.push(line.slice(start, i));
      start = i + 1;
      hasDelimiter = true;
    }
  }
  parts.push(line.slice(start));
  return { parts, hasDelimiter };
}

function normalizeCmp(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^[.,;\-–—:()[\]"']+|[.,;\-–—:()[\]"']+$/g, '')
    .trim();
}

function normalizeToken(token: string): string {
  return token
    .toLowerCase()
    .replace(/^[.,;\-–—:()[\]"']+|[.,;\-–—:()[\]"']+$/g, '')
    .trim();
}

/**
 * Removes consecutive repeated N-word phrases on a single line/segment
 * (e.g. "14 Shantinagar 14 Shantinagar" -> "14 Shantinagar", "Anand Anand" -> "Anand").
 * Preserves single-letter initials like "J. J." and numeric-only codes.
 */
function dedupeRepeatedPhrasesInSegment(segment: string): string {
  const words = segment.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return segment.trim();

  let current = words;
  let changed = true;
  while (changed) {
    changed = false;
    const maxK = Math.floor(current.length / 2);
    for (let k = maxK; k >= 1; k--) {
      let i = 0;
      const nextWords: string[] = [];
      while (i < current.length) {
        if (i + 2 * k <= current.length) {
          let allMatch = true;
          let meaningful = false;
          for (let j = 0; j < k; j++) {
            const a = normalizeToken(current[i + j]);
            const b = normalizeToken(current[i + k + j]);
            if (!a || a !== b) {
              allMatch = false;
              break;
            }
            if (a.length >= 2) meaningful = true;
          }
          // Skip 1-word duplicate if it's just a single-char initial (e.g. "J. J.") or pure digits
          if (allMatch && k === 1) {
            const single = normalizeToken(current[i]);
            if (single.length <= 1 || /^\d+$/.test(single)) {
              allMatch = false;
            }
          }
          if (allMatch && meaningful) {
            for (let j = 0; j < k; j++) nextWords.push(current[i + j]);
            i += 2 * k;
            changed = true;
            continue;
          }
        }
        nextWords.push(current[i]);
        i++;
      }
      current = nextWords;
    }
  }
  return current.join(' ');
}

function dedupeSingleLine(line: string): string {
  const trimmed = line.trim();
  if (!trimmed || PURE_NUMERIC_OR_DATE_RE.test(trimmed)) return trimmed;

  const { parts, hasDelimiter } = splitSafeCommaSegments(trimmed);
  if (!hasDelimiter) {
    return dedupeRepeatedPhrasesInSegment(trimmed);
  }

  const seen = new Set<string>();
  const kept: string[] = [];
  for (const rawPart of parts) {
    const cleanedPart = dedupeRepeatedPhrasesInSegment(rawPart);
    if (!cleanedPart) continue;
    const cmp = normalizeCmp(cleanedPart);
    if (!cmp) continue;
    if (seen.has(cmp)) continue;
    seen.add(cmp);
    kept.push(cleanedPart);
  }

  const joined = kept.join(', ');
  // Run phrase pass once more on joined text in case a repeated pattern spanned commas
  return dedupeRepeatedPhrasesInSegment(joined);
}

/**
 * Detects and removes duplicate/repeated words, comma segments, or repeated lines
 * from user-entered form text (especially addresses) before generating PDFs.
 */
export function dedupeRepeatedText(raw: string): string {
  if (!raw) return raw;
  const trimmed = String(raw).trim();
  if (!trimmed || PURE_NUMERIC_OR_DATE_RE.test(trimmed)) return trimmed;

  const lines = trimmed.split(/\r?\n/);
  const seenLines = new Set<string>();
  const outLines: string[] = [];

  for (const line of lines) {
    const cleaned = dedupeSingleLine(line);
    if (!cleaned) continue;
    const cmp = normalizeCmp(cleaned);
    if (cmp && seenLines.has(cmp)) continue;
    if (cmp) seenLines.add(cmp);
    outLines.push(cleaned);
  }

  return outLines.join('\n');
}

export function shouldDedupeField(field: { field_type?: string | null; field_key?: string | null }): boolean {
  const ft = (field.field_type || 'text').toLowerCase();
  if (EXEMPT_FIELD_TYPES.has(ft)) return false;
  return true;
}

export function hasDuplicateText(raw: string): boolean {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed || trimmed.length < 3) return false;
  return dedupeRepeatedText(trimmed) !== trimmed.replace(/[ \t]+/g, ' ').trim();
}

export function dedupeFormValues(
  values: Record<string, string>,
  fields?: Array<{ field_key?: string | null; field_type?: string | null }>,
): { cleaned: Record<string, string>; changedKeys: string[] } {
  const fieldMap = new Map<string, { field_key?: string | null; field_type?: string | null }>();
  if (fields) {
    for (const f of fields) {
      if (f.field_key) fieldMap.set(f.field_key, f);
    }
  }

  const cleaned: Record<string, string> = {};
  const changedKeys: string[] = [];

  for (const [key, rawVal] of Object.entries(values || {})) {
    const val = String(rawVal ?? '');
    const meta = fieldMap.get(key);
    if (meta && !shouldDedupeField(meta)) {
      cleaned[key] = val;
      continue;
    }
    const trimmed = val.trim();
    const deduped = dedupeRepeatedText(trimmed);
    cleaned[key] = deduped;
    if (trimmed && deduped !== trimmed) {
      changedKeys.push(key);
    }
  }

  return { cleaned, changedKeys };
}
