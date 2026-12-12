// Shared HTML Flow Template compiler for Court Forms (Cloudflare Worker side)
import { dedupeRepeatedText } from './textDedupe';

export const FORM_BASE_CSS = `/* Shared Flow Template Print-CSS SDK for Court Forms */
@page { size: A4 portrait; margin: 13mm 15mm 14mm 15mm; }
* { box-sizing: border-box; }
html, body {
  margin: 0; padding: 0; background: #ffffff; color: #111827;
  font-family: "Noto Serif Gujarati", "Noto Sans Gujarati", "Nirmala UI", "Shruti", Georgia, serif;
  font-size: 10.5pt; line-height: 1.55;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
.cf-sheet { width: 100%; max-width: 180mm; margin: 0 auto; }
.page-break { page-break-before: always; break-before: page; }
.no-break, tr, .sig-row, .declaration-box { page-break-inside: avoid; break-inside: avoid; }
.top-meta { display: flex; justify-content: space-between; align-items: flex-start; font-size: 9.5pt; margin-bottom: 6px; }
.center-title { text-align: center; margin: 4px 0 10px; }
.center-title h1, .center-title h2, .center-title h3 { margin: 2px 0; font-weight: 700; color: #000000; }
.center-title h1 { font-size: 13.5pt; }
.center-title h2 { font-size: 12pt; }
.center-title h3 { font-size: 11pt; }
.underline-title { text-decoration: underline; text-underline-offset: 3px; }
.box-header { display: inline-block; border: 1.5px solid #111827; padding: 4px 18px; font-weight: 700; font-size: 12.5pt; margin-bottom: 6px; }
.stamp-box { border: 1px solid #111827; padding: 6px 12px; font-size: 9pt; text-align: center; display: inline-block; line-height: 1.35; }
.barcode-box { border: 1px solid #111827; padding: 6px 14px; font-size: 8.8pt; text-align: center; line-height: 1.3; }
.photo-frame {
  width: 96px; height: 118px; border: 1.25px solid #111827;
  display: flex; align-items: center; justify-content: center;
  text-align: center; font-size: 8.8pt; line-height: 1.3; padding: 3px; overflow: hidden; background: #fff;
}
.photo-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
.header-split { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin: 8px 0 12px; }
.header-3col { display: grid; grid-template-columns: 100px 108px 1fr; gap: 10px; align-items: start; margin: 8px 0 12px; }
.header-3col table.cf-kv .ans-dot.ans-lg, .header-3col table.cf-kv .ans-solid.ans-lg { min-width: 170px; width: calc(100% - 14px); vertical-align: top; }
.ans-dot {
  display: inline-block; border-bottom: 1.2px dotted #111827; font-weight: 700; color: #000000;
  padding: 0 5px 1.5px 5px; line-height: 1.22; min-width: 72px; vertical-align: baseline;
  white-space: pre-wrap; word-break: break-word;
}
.ans-solid {
  display: inline-block; border-bottom: 1.1px solid #111827; font-weight: 700; color: #000000;
  padding: 0 6px 1.5px 6px; line-height: 1.22; min-width: 72px; vertical-align: baseline;
  white-space: pre-wrap; word-break: break-word;
}
.ans-dot.ans-sm, .ans-solid.ans-sm { min-width: 44px; }
.ans-dot.ans-md, .ans-solid.ans-md { min-width: 110px; }
.ans-dot.ans-lg, .ans-solid.ans-lg { min-width: 190px; }
.ans-dot.ans-wide, .ans-solid.ans-wide { min-width: 240px; }
.ans-cell { font-weight: 700; color: #000000; white-space: pre-wrap; word-break: break-word; }
.ans-block {
  display: block; border-bottom: 1.2px dotted #111827; font-weight: 700; color: #000000;
  padding: 2px 6px 2px 6px; min-height: 20px; white-space: pre-wrap; word-break: break-word;
}
table.cf-table { width: 100%; border-collapse: collapse; margin: 6px 0 10px; font-size: 9.8pt; }
table.cf-table th, table.cf-table td { border: 1px solid #111827; padding: 4px 6px; vertical-align: top; text-align: left; }
table.cf-table th { font-weight: 700; background: #f8fafc; text-align: center; }
table.cf-kv { width: 100%; border-collapse: collapse; font-size: 10pt; }
table.cf-kv td { padding: 2px 3px; vertical-align: top; }
.header-3col table.cf-kv td { vertical-align: bottom; }
table.cf-kv td.lbl { white-space: nowrap; width: 1%; }
.cb-box {
  display: inline-flex; align-items: center; justify-content: center;
  width: 14px; height: 14px; border: 1.2px solid #111827;
  font-size: 10.5pt; font-weight: 700; line-height: 1; vertical-align: middle; margin: 0 3px;
}
.para { text-align: justify; margin: 6px 0; }
.para-indent { text-align: justify; text-indent: 24px; margin: 6px 0; }
.subject-line { text-align: center; font-weight: 700; font-size: 11.2pt; margin: 10px 0 8px; }
.sig-row { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-top: 16px; }
.sig-block { text-align: center; min-width: 185px; }
.sig-line { border-bottom: 1.2px dotted #111827; min-height: 22px; margin-bottom: 3px; padding: 0 6px 1px; font-weight: 700; }
.muted-note { font-size: 9pt; color: #374151; }
@media print { .no-print { display: none !important; } .page-break { page-break-before: always; break-before: page; } }`;

const AUTOFIT_SCRIPT = `<script>
(function(){
  try {
    var els = document.querySelectorAll('[data-autofit]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var minPt = parseFloat(el.getAttribute('data-min-pt') || '7');
      var fs = parseFloat(getComputedStyle(el).fontSize) || 13;
      var minPx = minPt * 1.333;
      while (el.scrollWidth > el.clientWidth + 1 && fs > minPx) {
        fs -= 0.7;
        el.style.fontSize = fs + 'px';
      }
    }
  } catch (e) {}
})();
</script>`;

export function escapeHtml(input: string): string {
  return String(input)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isTruthyField(val: string | undefined): boolean {
  if (!val) return false;
  const v = val.trim().toLowerCase();
  return v === 'true' || v === '1' || v === 'yes' || v === 'on' || v === 'હા';
}

export function sanitizePhotoDataUrl(photoDataUrl?: string | null): string | null {
  if (!photoDataUrl) return null;
  const trimmed = photoDataUrl.trim();
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export function extractTemplateKeys(templateHtml: string): string[] {
  const keys = new Set<string>();
  const re = /\{\{(?:#cb:|photo:)?([a-zA-Z0-9_]+)\}\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(templateHtml)) !== null) {
    if (m[1] !== 'FORM_BASE_CSS' && m[1] !== 'GOOGLE_FONTS') {
      keys.add(m[1]);
    }
  }
  return Array.from(keys);
}

export function compileFlowHtml(opts: {
  templateHtml: string;
  values: Record<string, string>;
  photoDataUrl?: string | null;
  hasPhotoBox?: boolean;
  embedGoogleFonts?: boolean;
}): string {
  const { templateHtml, values, photoDataUrl, hasPhotoBox = true, embedGoogleFonts = true } = opts;
  const safePhoto = hasPhotoBox ? sanitizePhotoDataUrl(photoDataUrl) : null;

  const fontsLink = embedGoogleFonts
    ? `<link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin /><link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700&family=Noto+Serif+Gujarati:wght@400;600;700&display=swap" rel="stylesheet" />`
    : '';

  let html = templateHtml
    .replace('/*{{FORM_BASE_CSS}}*/', FORM_BASE_CSS)
    .replace('<!--{{GOOGLE_FONTS}}-->', fontsLink);

  // Checkboxes: {{#cb:field_key}}
  html = html.replace(/\{\{#cb:([a-zA-Z0-9_]+)\}\}/g, (_all, key: string) => {
    const checked = isTruthyField(values[key]);
    return checked
      ? '<span class="cb-box cb-checked">✓</span>'
      : '<span class="cb-box cb-unchecked">&nbsp;</span>';
  });

  // Photos: {{photo:field_key}} or {{applicant_photo}}
  html = html.replace(/\{\{(?:photo:)?(applicant_photo|[a-zA-Z0-9_]*photo[a-zA-Z0-9_]*)\}\}/g, () => {
    if (safePhoto) {
      return `<img src="${safePhoto}" alt="Applicant Photo" />`;
    }
    return 'અરજદારનો<br/>પાસપોર્ટ<br/>સાઇઝનો ફોટો';
  });

  // Regular value tokens: {{field_key}}
  html = html.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (_all, key: string) => {
    const rawTrimmed = (values[key] ?? '').trim();
    const raw = rawTrimmed ? dedupeRepeatedText(rawTrimmed) : '';
    if (!raw) return '&nbsp;';
    return escapeHtml(raw).replace(/\r?\n/g, '<br/>');
  });

  if (html.includes('</body>') && !html.includes('data-autofit-loaded')) {
    html = html.replace('</body>', `${AUTOFIT_SCRIPT}\n</body>`);
  }

  return html;
}
