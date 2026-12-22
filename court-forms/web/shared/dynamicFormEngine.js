/**
 * Safe, zero-eval declarative HTML template engine for Admin PDF Form Studio.
 * Single source of truth used by:
 *   - web/src/components/AdminFormStudio.tsx (live Empty / Normal / Long preview + audit)
 *   - web/src/pages/HtmlFormPage.tsx (runtime rendering of admin-published DB forms)
 *   - web/functions/api/pdf.js (server-side Chromium PDF rendering of dynamic DB forms)
 *
 * Zero arbitrary JavaScript is ever executed from D1 or R2.
 */

const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
const EN_TO_GU = (s) => String(s ?? '').replace(/\d/g, (ch) => GU_DIGITS[Number(ch)]);
const GU_TO_EN = (s) => String(s ?? '').replace(/[૦-૯]/g, (ch) => String(GU_DIGITS.indexOf(ch)));

const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const ALLOWED_FIELD_TYPES = new Set([
  'text',
  'textarea',
  'date',
  'tel',
  'number',
  'select',
  'photo_upload',
]);
const ALLOWED_OPTION_SOURCES = new Set(['gujarat_districts', 'gujarat_talukas']);
const FIELD_ID_RE = /^[a-z][a-z0-9_]{0,48}$/;

export const BASE_DYNAMIC_CSS = `
@page { size: A4 portrait; margin: 12mm 13mm 12mm 13mm; }
.df-doc { font-family: "Noto Serif Gujarati", "Noto Sans Gujarati", "Nirmala UI", serif; color: #000; font-size: 10.2pt; line-height: 1.55; }
.df-page { box-sizing: border-box; }
.df-page.new-page { page-break-before: always; break-before: page; }
.df-frame { border: 1.2px solid #000; padding: 18px 22px; min-height: 266mm; display: flex; flex-direction: column; }
.df-title { text-align: center; font-size: 13pt; font-weight: 700; margin: 0 0 6px 0; }
.df-subtitle { text-align: center; font-size: 11.2pt; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; margin: 0 0 12px 0; }
.df-blank { display: inline-block; border-bottom: 1.1px dotted #000; height: 0.92em; vertical-align: baseline; }
.df-val { font-weight: 700; border-bottom: 1.1px dotted #000; padding: 0 4px; overflow-wrap: anywhere; }
.df-block { display: block; border-bottom: 1.1px dotted #000; padding: 2px 6px; min-height: 1.5em; font-weight: 700; white-space: pre-wrap; overflow-wrap: anywhere; }
.df-tbl { width: 100%; border-collapse: collapse; margin: 8px 0; font-size: 9.8pt; }
.df-tbl th, .df-tbl td { border: 1px solid #000; padding: 6px 8px; vertical-align: top; overflow-wrap: anywhere; }
.df-tbl th { text-align: center; font-weight: 700; }
.df-tc { text-align: center; }
.df-tr { text-align: right; }
.df-bold { font-weight: 700; }
.df-para { text-align: justify; text-indent: 28px; margin: 8px 0; overflow-wrap: anywhere; }
.df-cb { display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1.1px solid #000; font-size: 10pt; font-weight: 700; line-height: 1; vertical-align: middle; margin: 0 3px; }
.df-cut { display: flex; align-items: center; gap: 10px; margin: 12px 0; font-size: 9pt; }
.df-cut-line { flex: 1; border-top: 1.1px dashed #222; }
.df-sig-wrap { margin-top: auto; margin-left: auto; width: 220px; text-align: center; padding-top: 22px; break-inside: avoid; }
.df-sig-space { height: 40px; }
.df-sig-line { border-top: 1.1px solid #000; padding-top: 5px; font-weight: 700; font-size: 10pt; }
.df-photo-box { width: 100%; height: 96mm; border: 1.2px solid #000; margin-bottom: 14px; display: flex; align-items: center; justify-content: center; padding: 6px; overflow: hidden; background: #fff; }
.df-photo-img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
`;

export const DEFAULT_STARTER_TEMPLATE_HTML = `<div class="df-page">
  <div class="df-frame">
    <div class="df-title">અરજીનો નમૂનો</div>
    <div class="df-subtitle">નવી અરજીનું શીર્ષક અહીં લખો</div>

    <table class="df-tbl">
      <tbody>
        <tr>
          <td style="width:35%"><strong>અરજદારનું નામ</strong></td>
          <td>{{name|blank:180}}</td>
        </tr>
        <tr>
          <td><strong>મોબાઇલ નંબર</strong></td>
          <td>{{mobile|digits_gu|blank:120}}</td>
        </tr>
        <tr>
          <td><strong>સરનામું</strong></td>
          <td>{{current_address|blank:200}}</td>
        </tr>
        <tr>
          <td><strong>તારીખ</strong></td>
          <td>{{date|date_gu|blank:100}}</td>
        </tr>
      </tbody>
    </table>

    <p class="df-para">
      આથી હું નીચે સહી કરનાર {{name|blank:150}}, રહે. {{current_address|blank:190}} ઉપરોક્ત વિષય અનુસંધાને નમ્ર અરજી કરું છું કે, મારી વિગતો મારી જાણ તથા માન્યતા મુજબ ખરી અને સાચી છે.
    </p>

    <div class="df-sig-wrap">
      <div class="df-sig-space"></div>
      <div class="df-sig-line">અરજદારની સહી</div>
    </div>
  </div>
</div>`;

const GU_0_99 = [
  'શૂન્ય', 'એક', 'બે', 'ત્રણ', 'ચાર', 'પાંચ', 'છ', 'સાત', 'આઠ', 'નવ',
  'દસ', 'અગિયાર', 'બાર', 'તેર', 'ચૌદ', 'પંદર', 'સોળ', 'સત્તર', 'અઢાર', 'ઓગણીસ',
  'વીસ', 'એકવીસ', 'બાવીસ', 'ત્રેવીસ', 'ચોવીસ', 'પચ્ચીસ', 'છવ્વીસ', 'સત્તાવીસ', 'અઠ્ઠાવીસ', 'ઓગણત્રીસ',
  'ત્રીસ', 'એકત્રીસ', 'બત્રીસ', 'તેત્રીસ', 'ચોત્રીસ', 'પાંત્રીસ', 'છત્રીસ', 'સડત્રીસ', 'આડત્રીસ', 'ઓગણચાળીસ',
  'ચાળીસ', 'એકતાળીસ', 'બેતાળીસ', 'ત્રેતાળીસ', 'ચુંમાળીસ', 'પિસ્તાળીસ', 'છેતાળીસ', 'સુડતાળીસ', 'અડતાળીસ', 'ઓગણપચાસ',
  'પચાસ', 'એકાવન', 'બાવન', 'ત્રેપન', 'ચોપન', 'પંચાવન', 'છપ્પન', 'સત્તાવન', 'અઠ્ઠાવન', 'ઓગણસાઠ',
  'સાઠ', 'એકસઠ', 'બાસઠ', 'ત્રેસઠ', 'ચોસઠ', 'પાંસઠ', 'છાસઠ', 'સડસઠ', 'અડસઠ', 'અગણોસિત્તેર',
  'સિત્તેર', 'એકોતેર', 'બોતેર', 'તોતેર', 'ચુમોતેર', 'પંચોતેર', 'છોતેર', 'સિત્યોતેર', 'ઇઠ્યોતેર', 'ઓગણએંસી',
  'એંસી', 'એક્યાસી', 'બ્યાસી', 'ત્યાસી', 'ચોર્યાસી', 'પંચ્યાસી', 'છ્યાસી', 'સિત્યાસી', 'ઇઠ્યાસી', 'નેવ્યાસી',
  'નેવું', 'એકાણું', 'બાણું', 'ત્રાણું', 'ચોરાણું', 'પંચાણું', 'છન્નું', 'સત્તાણું', 'અઠ્ઠાણું', 'નવ્વાણું',
];

function belowThousandGu(n) {
  const parts = [];
  if (n >= 100) {
    const h = Math.floor(n / 100);
    parts.push(h === 1 ? 'એકસો' : `${GU_0_99[h]}સો`);
    n %= 100;
  }
  if (n > 0) parts.push(GU_0_99[n]);
  return parts.join(' ');
}

function amountToGujaratiWords(n) {
  let num = Math.round(Math.abs(n));
  if (!Number.isFinite(num)) return '';
  if (num === 0) return 'શૂન્ય';
  const parts = [];
  const crore = Math.floor(num / 10000000);
  if (crore > 0) {
    parts.push(`${amountToGujaratiWords(crore)} કરોડ`);
    num %= 10000000;
  }
  const lakh = Math.floor(num / 100000);
  if (lakh > 0) {
    parts.push(`${GU_0_99[lakh]} લાખ`);
    num %= 100000;
  }
  const thousand = Math.floor(num / 1000);
  if (thousand > 0) {
    parts.push(`${GU_0_99[thousand]} હજાર`);
    num %= 1000;
  }
  if (num > 0) parts.push(belowThousandGu(num));
  return parts.join(' ');
}

export function escHtml(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

export function cleanText(v) {
  return String(v ?? '')
    .replace(/\r/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function formatDateEn(v) {
  const s = cleanText(v);
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.split('-').reverse().join('/');
  return s;
}

function parseSafePhotoArray(raw) {
  if (Array.isArray(raw)) {
    return raw.map((x) => {
      const s = String(x ?? '').trim();
      return SAFE_DATA_IMAGE_RE.test(s) ? s : '';
    }).filter(Boolean);
  }
  const s = String(raw ?? '').trim();
  if (!s) return [];
  try {
    const parsed = JSON.parse(s);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((x) => {
      const t = String(x ?? '').trim();
      return SAFE_DATA_IMAGE_RE.test(t) ? t : '';
    }).filter(Boolean);
  } catch {
    return [];
  }
}

export function sanitizeDynamicTemplateHtml(rawHtml) {
  const strippedReasons = [];
  let html = String(rawHtml ?? '');

  const dropTag = (pattern, reason) => {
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

  // Remove inline event handlers (onclick, onerror, onload, etc.)
  const eventRe = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
  if (eventRe.test(html)) {
    strippedReasons.push('Removed inline event handler attribute (on*=)');
    html = html.replace(eventRe, '');
  }

  // Remove dangerous URI schemes in href/src/action/xlink:href
  const badUrlAttrRe = /\b(href|src|action|xlink:href)\s*=\s*(["'])\s*(?:javascript:|vbscript:|data:text\/html|data:image\/svg\+xml)[\s\S]*?\2/gi;
  if (badUrlAttrRe.test(html)) {
    strippedReasons.push('Removed unsafe URI scheme (javascript:/vbscript:/svg/html data URI)');
    html = html.replace(badUrlAttrRe, '$1=""');
  }

  // Clean dangerous CSS directives inside <style> blocks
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

  // Deduplicate strippedReasons
  return {
    html,
    strippedReasons: Array.from(new Set(strippedReasons)),
  };
}

export function validateDynamicSchema(rawSchema) {
  const errors = [];
  if (!Array.isArray(rawSchema)) {
    return { ok: false, schema: [], errors: ['Schema must be an array of fields.'] };
  }
  const seen = new Set();
  const normalized = [];

  for (let i = 0; i < rawSchema.length; i += 1) {
    const f = rawSchema[i];
    if (!f || typeof f !== 'object') {
      errors.push(`Field #${i + 1} must be an object.`);
      continue;
    }
    const id = String(f.id ?? '').trim();
    if (!FIELD_ID_RE.test(id)) {
      errors.push(`Field #${i + 1} has invalid id "${id}" (use lowercase letters, digits, underscores; start with a letter).`);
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
    if (!ALLOWED_FIELD_TYPES.has(type)) {
      errors.push(`Unsupported field type "${type}" on field "${id}".`);
      continue;
    }

    const label = String(f.label ?? '').trim();
    if (!label) {
      errors.push(`Field "${id}" is missing a Gujarati label.`);
      continue;
    }

    const out = {
      id,
      label,
      type,
      required: Boolean(f.required),
    };
    if (f.example !== undefined && String(f.example).trim()) out.example = String(f.example).trim();
    if (type === 'select') {
      if (f.optionsSource && ALLOWED_OPTION_SOURCES.has(String(f.optionsSource))) {
        out.optionsSource = String(f.optionsSource);
        if (f.dependsOn && FIELD_ID_RE.test(String(f.dependsOn))) {
          out.dependsOn = String(f.dependsOn);
        }
      } else {
        const opts = Array.isArray(f.options)
          ? f.options.map((o) => String(o ?? '').trim()).filter(Boolean)
          : [];
        if (opts.length === 0) {
          errors.push(`Select field "${id}" must have at least one option or a valid optionsSource.`);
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
    if (f.showWhen && typeof f.showWhen === 'object' && FIELD_ID_RE.test(String(f.showWhen.field ?? ''))) {
      const sw = { field: String(f.showWhen.field) };
      if (f.showWhen.equals !== undefined) sw.equals = String(f.showWhen.equals);
      if (f.showWhen.startsWith !== undefined) sw.startsWith = String(f.showWhen.startsWith);
      if (Array.isArray(f.showWhen.in)) sw.in = f.showWhen.in.map((x) => String(x));
      out.showWhen = sw;
    }

    normalized.push(out);
  }

  return { ok: errors.length === 0, schema: normalized, errors };
}

function applyPipe(rawVal, pipeToken) {
  const colonIdx = pipeToken.indexOf(':');
  const pipeName = (colonIdx >= 0 ? pipeToken.slice(0, colonIdx) : pipeToken).trim().toLowerCase();
  const pipeArg = colonIdx >= 0 ? pipeToken.slice(colonIdx + 1) : '';
  let val = cleanText(rawVal);

  switch (pipeName) {
    case 'date':
      return formatDateEn(val);
    case 'date_gu':
      return EN_TO_GU(formatDateEn(val));
    case 'digits_gu':
      return EN_TO_GU(val);
    case 'upper':
      return val.toUpperCase();
    case 'amount_gu':
      return EN_TO_GU(val.replace(/\s*\/-\s*$/, '').trim());
    case 'words_gu': {
      const cleaned = GU_TO_EN(val).replace(/,/g, '').replace(/[^\d.]/g, '');
      const num = Number(cleaned);
      return cleaned && Number.isFinite(num) ? amountToGujaratiWords(num) : '';
    }
    case 'strip_suffix': {
      const suf = pipeArg.trim();
      if (!suf || !val) return val;
      const escaped = suf.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
      return val.replace(new RegExp(`\\s*${escaped}\\s*$`, 'u'), '').trim();
    }
    case 'blank': {
      // Handled specially in token replacement so it returns HTML safely
      return val;
    }
    default:
      return val;
  }
}

function evalIfCondition(expr, data) {
  const trimmed = String(expr ?? '').trim();
  const eqIdx = trimmed.indexOf('==');
  const neqIdx = trimmed.indexOf('!=');
  if (neqIdx >= 0) {
    const key = trimmed.slice(0, neqIdx).trim();
    const expected = trimmed.slice(neqIdx + 2).trim().replace(/^['"]|['"]$/g, '');
    return cleanText(data[key]) !== expected;
  }
  if (eqIdx >= 0) {
    const key = trimmed.slice(0, eqIdx).trim();
    const expected = trimmed.slice(eqIdx + 2).trim().replace(/^['"]|['"]$/g, '');
    return cleanText(data[key]) === expected;
  }
  const actual = cleanText(data[trimmed]).toLowerCase();
  return Boolean(actual && actual !== 'false' && actual !== '0' && actual !== 'no' && actual !== 'ના');
}

function addNewPageBreakClassToExtraPages(html) {
  let seen = 0;
  return html.replace(/<div\b([^>]*\bclass\s*=\s*)(["'])([^"']*)\2/gi, (full, prefix, quote, clsStr) => {
    const classes = clsStr.trim().split(/\s+/).filter(Boolean);
    if (!classes.includes('df-page')) return full;
    seen += 1;
    if (seen > 1 && !classes.includes('new-page')) {
      classes.push('new-page');
    }
    return `<div${prefix}${quote}${classes.join(' ')}${quote}`;
  });
}

export function renderDynamicFormHtml(templateHtml, _schema = [], data = {}) {
  const safeData = data && typeof data === 'object' ? data : {};
  const { html: cleanTpl } = sanitizeDynamicTemplateHtml(templateHtml);

  // 1. Evaluate {{#if ...}}...{{else}}...{{/if}} blocks (up to 4 nesting passes, innermost first)
  let out = cleanTpl;
  const ifRe = /\{\{#if\s+([^}]+)\}\}((?:(?!\{\{#if\b)[\s\S])*?)\{\{\/if\}\}/g;
  for (let pass = 0; pass < 4; pass += 1) {
    const next = out.replace(ifRe, (_all, cond, body) => {
      const elseIdx = body.indexOf('{{else}}');
      const truthyPart = elseIdx >= 0 ? body.slice(0, elseIdx) : body;
      const falsyPart = elseIdx >= 0 ? body.slice(elseIdx + '{{else}}'.length) : '';
      return evalIfCondition(cond, safeData) ? truthyPart : falsyPart;
    });
    if (next === out) break;
    out = next;
  }

  // 2. Checkbox boxes {{#cb field}} or {{#cb field==value}}
  out = out.replace(/\{\{#cb\s+([^}]+)\}\}/g, (_all, expr) => {
    const checked = evalIfCondition(expr, safeData);
    return `<span class="df-cb">${checked ? '✓' : '&nbsp;'}</span>`;
  });

  // 3. Embedded photos {{#photo field_id 0}} (strict JPEG/PNG/WebP base64 only)
  out = out.replace(/\{\{#photo\s+([a-z][a-z0-9_]*)(?:\s+(\d+))?\}\}/gi, (_all, key, idxStr) => {
    const idx = Math.max(0, Number(idxStr ?? 0) || 0);
    const photos = parseSafePhotoArray(safeData[key]);
    const src = photos[idx] || '';
    if (!src) return '';
    return `<img class="df-photo-img" src="${src}" alt="Uploaded Photo ${idx + 1}" />`;
  });

  // 4. Scalar variables {{field}} or {{field|pipe1|blank:120}}
  out = out.replace(/\{\{([a-z][a-z0-9_]*)((?:\|[^{}|]+)*)\}\}/gi, (_all, key, pipeChain) => {
    const pipes = String(pipeChain ?? '')
      .split('|')
      .map((p) => p.trim())
      .filter(Boolean);

    let blankWidth = null;
    let val = safeData[key] ?? '';
    for (const p of pipes) {
      if (p.toLowerCase().startsWith('blank')) {
        const w = Number(p.split(':')[1] ?? 100);
        blankWidth = Number.isFinite(w) && w > 0 ? Math.min(w, 600) : 100;
      } else {
        val = applyPipe(val, p);
      }
    }

    const finalStr = cleanText(val);
    if (blankWidth !== null) {
      return finalStr
        ? `<span class="df-val">${escHtml(finalStr)}</span>`
        : `<span class="df-blank" style="min-width:${blankWidth}px"></span>`;
    }
    return escHtml(finalStr).replace(/\n/g, '<br/>');
  });

  out = addNewPageBreakClassToExtraPages(out);
  return `<style>${BASE_DYNAMIC_CSS}</style><div class="df-doc">${out}</div>`;
}

export function countTemplatePages(templateHtml) {
  const html = String(templateHtml ?? '');
  const dfPages = (html.match(/class\s*=\s*["'][^"']*\bdf-page\b[^"']*["']/gi) || []).length;
  if (dfPages > 0) return dfPages;
  const breakCount = (html.match(/class\s*=\s*["'][^"']*\bnew-page\b[^"']*["']/gi) || []).length;
  return Math.max(1, 1 + breakCount);
}

export function extractTemplateFieldRefs(templateHtml) {
  const html = String(templateHtml ?? '');
  const refs = new Set();
  for (const m of html.matchAll(/\{\{(?:#if\s+|#cb\s+|#photo\s+)?([a-z][a-z0-9_]*)(?:[|=!\s}])/gi)) {
    const key = m[1];
    if (key && key !== 'else') refs.add(key);
  }
  return refs;
}

export function buildSyntheticTestCases(schema = []) {
  const normal = {};
  const veryLong = {};
  for (const f of schema) {
    if (!f || f.type === 'photo_upload') continue;
    const id = String(f.id || '');
    if (f.type === 'select') {
      if (f.optionsSource === 'gujarat_districts') {
        normal[id] = 'ખેડા';
        veryLong[id] = 'અમદાવાદ';
      } else if (f.optionsSource === 'gujarat_talukas') {
        normal[id] = 'ગળતેશ્વર';
        veryLong[id] = 'વિરમગામ';
      } else if (Array.isArray(f.options) && f.options.length > 0) {
        normal[id] = f.options[0];
        veryLong[id] = f.options[f.options.length - 1];
      }
    } else if (f.type === 'date') {
      normal[id] = '2026-12-22';
      veryLong[id] = '2026-12-31';
    } else if (f.type === 'tel') {
      normal[id] = '9876543210';
      veryLong[id] = '9825012345';
    } else if (f.type === 'number') {
      normal[id] = '150';
      veryLong[id] = '1250000';
    } else if (f.type === 'textarea') {
      normal[id] = '૧૪, શાંતિનગર સોસાયટી, પાલી, તા. ગળતેશ્વર, જિ. ખેડા';
      veryLong[id] = 'મકાન નં. ૪૦૪, શાંતિનગર રેસીડેન્સી, સ્ટેશન રોડ, તાલુકા પંચાયત સામે, વિરમગામ, તા. વિરમગામ, જિ. અમદાવાદ - ૩૮૨૧૫૦ (વધારાની ચકાસણી વિગત સાથે લાંબો લખાણ નમૂનો)';
    } else if (id.includes('name')) {
      normal[id] = 'પટેલ રમેશભાઈ મગનભાઈ';
      veryLong[id] = 'પરમાર રાજેશકુમાર વિક્રમસિંહ પ્રતાપસિંહ';
    } else {
      normal[id] = 'નમૂનાની વિગત';
      veryLong[id] = 'વધારાની લાંબી ચકાસણી વિગત — પરીક્ષણ નમૂનો';
    }
  }
  return { empty: {}, normal, veryLong };
}

export function auditDynamicFormDraft({
  templateHtml,
  schema,
  sourcePageCount = 0,
}) {
  const blockers = [];
  const warnings = [];

  const schemaCheck = validateDynamicSchema(schema);
  if (!schemaCheck.ok) {
    blockers.push(...schemaCheck.errors);
  }

  const sanitizeRes = sanitizeDynamicTemplateHtml(templateHtml);
  if (!String(templateHtml ?? '').trim()) {
    blockers.push('Template HTML cannot be empty.');
  }
  if (sanitizeRes.strippedReasons.length > 0) {
    blockers.push(...sanitizeRes.strippedReasons);
  }

  const pageCountMeasured = countTemplatePages(sanitizeRes.html);
  if (sourcePageCount > 0 && pageCountMeasured !== sourcePageCount) {
    warnings.push(`Page count mismatch: Source PDF has ${sourcePageCount} page(s), template has ${pageCountMeasured} page(s).`);
  }

  // Render empty, normal, veryLong and check for undefined / null / NaN / stray artifacts
  const cases = buildSyntheticTestCases(schemaCheck.schema);
  for (const [label, data] of Object.entries(cases)) {
    const rendered = renderDynamicFormHtml(sanitizeRes.html, schemaCheck.schema, data);
    // Strip style block & data URLs before scanning visible text
    const visibleOnly = rendered
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/data:image\/[a-z]+;base64,[A-Za-z0-9+/=]+/gi, '')
      .replace(/<[^>]+>/g, ' ');
    if (/\b(?:undefined|null|NaN)\b/.test(visibleOnly)) {
      blockers.push(`Rendered "${label}" test contains undefined, null, or NaN.`);
    }
    if (/—/.test(visibleOnly)) {
      warnings.push(`Rendered "${label}" test contains an em-dash (—). Confirm whether source PDF prints it.`);
    }
  }

  // Check required fields are actually used inside the template
  const refs = extractTemplateFieldRefs(sanitizeRes.html);
  for (const f of schemaCheck.schema) {
    if (f.required && !refs.has(f.id)) {
      warnings.push(`Required field "${f.id}" (${f.label}) is not referenced in the HTML template.`);
    }
  }

  // Scan static text outside {{...}} and tags for possible leaked personal sample data / scan watermarks
  const staticText = sanitizeRes.html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/\{\{[\s\S]*?\}\}/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  if (/(?<!\d)[6-9]\d{9}(?!\d)/.test(staticText)) {
    warnings.push('Possible hardcoded 10-digit mobile number detected in template text. Remove sample personal data before publishing.');
  }
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(staticText)) {
    warnings.push('Possible hardcoded email address detected in template text. Remove sample personal data before publishing.');
  }
  if (/Scanned with CamScanner|CamScanner/i.test(staticText)) {
    warnings.push('CamScanner watermark text detected in template. Remove it before publishing.');
  }

  return {
    canPublish: blockers.length === 0,
    blockers,
    warnings,
    strippedReasons: sanitizeRes.strippedReasons,
    pageCountMeasured,
    sourcePageCount,
    checks: {
      schemaValid: schemaCheck.ok,
      noForbiddenHtml: sanitizeRes.strippedReasons.length === 0,
      noUndefinedOrNull: !blockers.some((b) => b.includes('undefined, null, or NaN')),
      pageCountMatches: sourcePageCount <= 0 || pageCountMeasured === sourcePageCount,
      noLeakedSampleData: !warnings.some((w) => w.includes('hardcoded') || w.includes('CamScanner')),
    },
  };
}
