// Worker-side TypeScript mirror of web/shared/dynamicFormEngine.js (zero cross-root imports).
// Zero eval / zero arbitrary JS from D1/R2.

const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
const EN_TO_GU = (s: unknown) => String(s ?? '').replace(/\d/g, (ch) => GU_DIGITS[Number(ch)]);
const FIELD_ID_RE = /^[a-z][a-z0-9_]{0,48}$/;
const ALLOWED_TYPES = new Set(['text', 'textarea', 'date', 'tel', 'number', 'select', 'photo_upload']);
const ALLOWED_OPTION_SOURCES = new Set(['gujarat_districts', 'gujarat_talukas']);

export interface DynamicSchemaField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'tel' | 'number' | 'select' | 'photo_upload';
  required?: boolean;
  example?: string;
  options?: string[];
  optionsSource?: 'gujarat_districts' | 'gujarat_talukas';
  dependsOn?: string;
  min?: number;
  minError?: string;
  maxFiles?: number;
  maxFileMb?: number;
  maxTotalMb?: number;
  extraGroup?: string;
  extraGroupLabel?: string;
  showWhen?: { field: string; equals?: string; startsWith?: string; in?: string[] };
}

export function cleanText(v: unknown): string {
  return String(v ?? '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim();
}

export function sanitizeDynamicTemplateHtml(rawHtml: string): { html: string; strippedReasons: string[] } {
  const strippedReasons: string[] = [];
  let html = String(rawHtml ?? '');

  const dropTag = (pattern: RegExp, reason: string) => {
    if (pattern.test(html)) {
      strippedReasons.push(reason);
      html = html.replace(pattern, '');
    }
  };

  dropTag(/<script\b[\s\S]*?<\/script\s*>/gi, 'Removed <script> tag');
  dropTag(/<script\b[^>]*\/?>/gi, 'Removed <script> tag');
  dropTag(/<iframe\b[\s\S]*?<\/iframe\s*>/gi, 'Removed <iframe> tag');
  dropTag(/<iframe\b[^>]*\/?>/gi, 'Removed <iframe> tag');
  dropTag(/<object\b[\s\S]*?<\/object\s*>/gi, 'Removed <object> tag');
  dropTag(/<embed\b[^>]*\/?>/gi, 'Removed <embed> tag');
  dropTag(/<form\b[\s\S]*?<\/form\s*>/gi, 'Removed <form> tag');
  dropTag(/<meta\b[^>]*\/?>/gi, 'Removed <meta> tag');
  dropTag(/<link\b[^>]*\/?>/gi, 'Removed <link> tag');

  const eventRe = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
  if (eventRe.test(html)) {
    strippedReasons.push('Removed inline event handler attribute (on*=)');
    html = html.replace(eventRe, '');
  }

  const badUrlAttrRe = /\b(href|src|action|xlink:href)\s*=\s*(["'])\s*(?:javascript:|vbscript:|data:text\/html|data:image\/svg\+xml)[\s\S]*?\2/gi;
  if (badUrlAttrRe.test(html)) {
    strippedReasons.push('Removed unsafe URI scheme (javascript:/vbscript:/svg/html data URI)');
    html = html.replace(badUrlAttrRe, '$1=""');
  }

  html = html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (_all, attrs, css) => {
    let safeCss = String(css ?? '');
    if (/@import\b/i.test(safeCss)) {
      strippedReasons.push('Removed CSS @import rule');
      safeCss = safeCss.replace(/@import\b[^;]*;?/gi, '');
    }
    if (/expression\s*\(/i.test(safeCss)) {
      strippedReasons.push('Removed CSS expression()');
      safeCss = safeCss.replace(/expression\s*\([^)]*\)/gi, '');
    }
    if (/url\s*\(\s*["']?\s*(?:javascript:|data:text\/html)/i.test(safeCss)) {
      strippedReasons.push('Removed unsafe CSS url()');
      safeCss = safeCss.replace(/url\s*\(\s*["']?\s*(?:javascript:|data:text\/html)[^)]*\)/gi, 'none');
    }
    return `<style${attrs}>${safeCss}</style>`;
  });

  return { html, strippedReasons: Array.from(new Set(strippedReasons)) };
}

export function validateDynamicSchema(rawSchema: unknown): {
  ok: boolean;
  schema: DynamicSchemaField[];
  errors: string[];
} {
  const errors: string[] = [];
  if (!Array.isArray(rawSchema)) {
    return { ok: false, schema: [], errors: ['Schema must be an array of fields.'] };
  }
  const seen = new Set<string>();
  const normalized: DynamicSchemaField[] = [];

  for (let i = 0; i < rawSchema.length; i += 1) {
    const f = rawSchema[i] as Record<string, unknown> | null;
    if (!f || typeof f !== 'object') {
      errors.push(`Field #${i + 1} must be an object.`);
      continue;
    }
    const id = String(f.id ?? '').trim();
    if (!FIELD_ID_RE.test(id)) {
      errors.push(`Field #${i + 1} has invalid id "${id}".`);
      continue;
    }
    if (seen.has(id)) {
      errors.push(`Duplicate field id "${id}".`);
      continue;
    }
    seen.add(id);

    const type = String(f.type ?? '').trim();
    if (type === 'signature') {
      errors.push(`Signature fields are prohibited across Court Forms (field "${id}").`);
      continue;
    }
    if (!ALLOWED_TYPES.has(type)) {
      errors.push(`Unsupported field type "${type}" on field "${id}".`);
      continue;
    }
    const label = String(f.label ?? '').trim();
    if (!label) {
      errors.push(`Field "${id}" is missing a Gujarati label.`);
      continue;
    }

    const out: DynamicSchemaField = {
      id,
      label,
      type: type as DynamicSchemaField['type'],
      required: Boolean(f.required),
    };
    if (f.example !== undefined && String(f.example).trim()) out.example = String(f.example).trim();
    if (type === 'select') {
      if (f.optionsSource && ALLOWED_OPTION_SOURCES.has(String(f.optionsSource))) {
        out.optionsSource = String(f.optionsSource) as 'gujarat_districts' | 'gujarat_talukas';
        if (f.dependsOn && FIELD_ID_RE.test(String(f.dependsOn))) {
          out.dependsOn = String(f.dependsOn);
        }
      } else {
        const opts = Array.isArray(f.options) ? f.options.map((o) => String(o ?? '').trim()).filter(Boolean) : [];
        if (opts.length === 0) {
          errors.push(`Select field "${id}" must have options or optionsSource.`);
          continue;
        }
        out.options = Array.from(new Set(opts));
      }
    }
    if (type === 'photo_upload') {
      out.maxFiles = Math.min(Math.max(Math.round(Number(f.maxFiles ?? 2)) || 2, 1), 4);
      out.maxFileMb = Math.min(Math.max(Number(f.maxFileMb ?? 10) || 10, 1), 15);
      out.maxTotalMb = Math.min(Math.max(Number(f.maxTotalMb ?? 20) || 20, 2), 30);
    }
    if (typeof f.min === 'number' && Number.isFinite(f.min)) {
      out.min = f.min;
      if (f.minError) out.minError = String(f.minError).trim();
    }
    if (f.extraGroup && FIELD_ID_RE.test(String(f.extraGroup))) {
      out.extraGroup = String(f.extraGroup);
      if (f.extraGroupLabel) out.extraGroupLabel = String(f.extraGroupLabel).trim();
    }
    if (f.showWhen && typeof f.showWhen === 'object') {
      const swObj = f.showWhen as Record<string, unknown>;
      if (FIELD_ID_RE.test(String(swObj.field ?? ''))) {
        const sw: DynamicSchemaField['showWhen'] = { field: String(swObj.field) };
        if (swObj.equals !== undefined) sw.equals = String(swObj.equals);
        if (swObj.startsWith !== undefined) sw.startsWith = String(swObj.startsWith);
        if (Array.isArray(swObj.in)) sw.in = swObj.in.map((x) => String(x));
        out.showWhen = sw;
      }
    }
    normalized.push(out);
  }

  return { ok: errors.length === 0, schema: normalized, errors };
}

export function countTemplatePages(templateHtml: string): number {
  const html = String(templateHtml ?? '');
  const dfPages = (html.match(/class\s*=\s*["'][^"']*\bdf-page\b[^"']*["']/gi) || []).length;
  if (dfPages > 0) return dfPages;
  const breakCount = (html.match(/class\s*=\s*["'][^"']*\bnew-page\b[^"']*["']/gi) || []).length;
  return Math.max(1, 1 + breakCount);
}

export function extractTemplateFieldRefs(templateHtml: string): Set<string> {
  const refs = new Set<string>();
  for (const m of String(templateHtml ?? '').matchAll(/\{\{(?:#if\s+|#cb\s+|#photo\s+)?([a-z][a-z0-9_]*)(?:[|=!\s}])/gi)) {
    if (m[1] && m[1] !== 'else') refs.add(m[1]);
  }
  return refs;
}

export function serverAuditDynamicDraft(opts: {
  templateHtml: string;
  schema: unknown;
  sourcePageCount: number;
}): {
  canPublish: boolean;
  blockers: string[];
  warnings: string[];
  strippedReasons: string[];
  pageCountMeasured: number;
} {
  const blockers: string[] = [];
  const warnings: string[] = [];
  const schemaCheck = validateDynamicSchema(opts.schema);
  if (!schemaCheck.ok) blockers.push(...schemaCheck.errors);

  const sanitized = sanitizeDynamicTemplateHtml(opts.templateHtml);
  if (!opts.templateHtml.trim()) blockers.push('Template HTML cannot be empty.');
  if (sanitized.strippedReasons.length > 0) blockers.push(...sanitized.strippedReasons);

  const pageCountMeasured = countTemplatePages(sanitized.html);
  if (opts.sourcePageCount > 0 && pageCountMeasured !== opts.sourcePageCount) {
    warnings.push(`Page count mismatch: Source has ${opts.sourcePageCount} page(s), template has ${pageCountMeasured} page(s).`);
  }

  const refs = extractTemplateFieldRefs(sanitized.html);
  for (const f of schemaCheck.schema) {
    if (f.required && !refs.has(f.id)) {
      warnings.push(`Required field "${f.id}" (${f.label}) is not referenced in the HTML template.`);
    }
  }

  const staticText = sanitized.html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\{\{[\s\S]*?\}\}/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  if (/(?<!\d)[6-9]\d{9}(?!\d)/.test(staticText)) {
    warnings.push('Possible hardcoded 10-digit mobile number detected in template text.');
  }
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(staticText)) {
    warnings.push('Possible hardcoded email address detected in template text.');
  }
  if (/Scanned with CamScanner|CamScanner/i.test(staticText)) {
    warnings.push('CamScanner watermark text detected in template.');
  }
  if (/\b(?:undefined|null|NaN)\b/.test(staticText)) {
    blockers.push('Template static text contains undefined, null, or NaN.');
  }

  return {
    canPublish: blockers.length === 0,
    blockers,
    warnings,
    strippedReasons: sanitized.strippedReasons,
    pageCountMeasured,
  };
}

export function reviewChecksComplete(checks: Record<string, unknown> | null | undefined): boolean {
  if (!checks || typeof checks !== 'object') return false;
  return Boolean(
    checks.empty_ok &&
      checks.normal_ok &&
      checks.long_ok &&
      checks.verbatim_ok &&
      checks.page_count_ok &&
      checks.no_sample_data_ok,
  );
}

export { EN_TO_GU };
