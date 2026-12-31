const GUJARATI_DIGITS = '૦૧૨૩૪૫૬૭૮૯';

export function normalizeSearchText(raw: string): string {
  if (!raw) return '';
  return raw
    .slice(0, 400)
    .normalize('NFC')
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
    .replace(/[૦-૯]/g, (ch) => String(GUJARATI_DIGITS.indexOf(ch)))
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function toGujaratiDigits(asciiStr: string): string {
  return asciiStr.replace(/[0-9]/g, (d) => GUJARATI_DIGITS[Number(d)]);
}

/**
 * Splits normalized query into unique meaningful tokens.
 * Caps at `maxTokens` keeping longest/most informative terms first while preserving stability.
 */
export function tokenizeSearchQuery(normalized: string, maxTokens = 8): string[] {
  if (!normalized) return [];
  const rawTokens = normalized
    .split(/[\s,.;:/|()\[\]{}«»"'`!?-]+/u)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  const unique = Array.from(new Set(rawTokens));
  if (unique.length <= maxTokens) return unique;

  // Keep the most informative (longest) tokens so pasted full titles stay well within D1 bind limits
  const rankedByLen = [...unique]
    .map((t, idx) => ({ t, idx }))
    .sort((a, b) => b.t.length - a.t.length || a.idx - b.idx)
    .slice(0, maxTokens)
    .sort((a, b) => a.idx - b.idx);
  return rankedByLen.map((x) => x.t);
}

/**
 * Builds a D1-safe SQLite INSTR search predicate without LIKE (avoids Cloudflare D1's ~50-byte LIKE pattern limit).
 * Uses a single concatenated lowercase haystack expression so total bound parameters stay tiny (<= ~10).
 */
export function buildSafeInstrClause(
  columnsSql: string[],
  rawQuery: string,
  mode: 'all' | 'any' = 'any',
): { sql: string; binds: string[] } | null {
  const norm = normalizeSearchText(rawQuery);
  if (!norm) return null;

  const tokens = tokenizeSearchQuery(norm, mode === 'all' ? 6 : 8);
  const haystack = `LOWER(${columnsSql.map((col) => `COALESCE(${col}, '')`).join(" || ' ' || ")})`;

  if (tokens.length === 0) {
    // Query was only punctuation/symbols — match normalized string directly via INSTR
    const alt = toGujaratiDigits(norm);
    if (alt !== norm) {
      return {
        sql: `(INSTR(${haystack}, ?) > 0 OR INSTR(${haystack}, ?) > 0)`,
        binds: [norm, alt],
      };
    }
    return { sql: `INSTR(${haystack}, ?) > 0`, binds: [norm] };
  }

  const perTokenParts: string[] = [];
  const binds: string[] = [];

  for (const tok of tokens) {
    const gujTok = toGujaratiDigits(tok);
    if (gujTok !== tok) {
      perTokenParts.push(`(INSTR(${haystack}, ?) > 0 OR INSTR(${haystack}, ?) > 0)`);
      binds.push(tok, gujTok);
    } else {
      perTokenParts.push(`INSTR(${haystack}, ?) > 0`);
      binds.push(tok);
    }
  }

  const joiner = mode === 'all' ? ' AND ' : ' OR ';
  return {
    sql: `(${perTokenParts.join(joiner)})`,
    binds,
  };
}

export interface SearchableFormRow {
  slug?: string;
  title_en?: string;
  title_gu?: string;
  summary_en?: string;
  summary_gu?: string;
  official_form_code?: string;
  is_new?: number;
  download_count?: number;
}

/**
 * Ranks and filters candidate form rows using exact phrase priority, multi-token coverage,
 * and graceful partial fallback when strict all-token matching returns 0 results.
 */
export function rankAndFilterForms<T extends SearchableFormRow>(
  rows: T[],
  rawQuery: string,
  preferMostDownloaded = false,
): T[] {
  const normQuery = normalizeSearchText(rawQuery);
  if (!normQuery) return rows;

  const tokens = tokenizeSearchQuery(normQuery, 12);
  const compactQuery = normQuery.replace(/[\s,.;:/|()\[\]{}«»"'`!?-]+/gu, ' ').trim();

  interface Scored {
    row: T;
    score: number;
    matchedTokens: number;
  }

  const scored: Scored[] = [];
  for (const row of rows) {
    const titleGu = normalizeSearchText(row.title_gu || '');
    const titleEn = normalizeSearchText(row.title_en || '');
    const sumGu = normalizeSearchText(row.summary_gu || '');
    const sumEn = normalizeSearchText(row.summary_en || '');
    const slug = normalizeSearchText(row.slug || '');
    const code = normalizeSearchText(row.official_form_code || '');

    const titleJoined = `${titleGu} ${titleEn}`.trim();
    const allJoined = `${titleJoined} ${sumGu} ${sumEn} ${slug} ${code}`.trim();

    let score = 0;
    if (titleGu === normQuery || titleEn === normQuery || slug === normQuery || code === normQuery) {
      score += 1000;
    } else if (titleGu.startsWith(normQuery) || titleEn.startsWith(normQuery)) {
      score += 450;
    } else if (titleJoined.includes(normQuery) || (compactQuery && titleJoined.includes(compactQuery))) {
      score += 260;
    } else if (allJoined.includes(normQuery)) {
      score += 140;
    }

    let matchedTokens = 0;
    for (const tok of tokens) {
      if (titleJoined.includes(tok)) {
        matchedTokens++;
        score += 35;
      } else if (allJoined.includes(tok)) {
        matchedTokens++;
        score += 18;
      }
    }

    if (score > 0 || matchedTokens > 0) {
      scored.push({ row, score, matchedTokens });
    }
  }

  if (scored.length === 0) return [];

  const requiredAll = tokens.length;
  const fullMatches = scored.filter((s) => s.matchedTokens >= requiredAll);

  const selected =
    fullMatches.length > 0
      ? fullMatches
      : tokens.length >= 2
        ? scored.filter((s) => s.matchedTokens >= Math.max(1, Math.ceil(tokens.length * 0.6)))
        : scored;

  selected.sort((a, b) => {
    if (b.matchedTokens !== a.matchedTokens) return b.matchedTokens - a.matchedTokens;
    if (b.score !== a.score) return b.score - a.score;
    if (preferMostDownloaded) {
      const dcDiff = (b.row.download_count ?? 0) - (a.row.download_count ?? 0);
      if (dcDiff !== 0) return dcDiff;
    }
    const newDiff = (b.row.is_new ?? 0) - (a.row.is_new ?? 0);
    if (newDiff !== 0) return newDiff;
    return (b.row.download_count ?? 0) - (a.row.download_count ?? 0);
  });

  return selected.map((s) => s.row);
}
