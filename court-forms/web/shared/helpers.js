export const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

export const clean = (v) =>
  String(v ?? '')
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ', ')
    .trim();

export const field = (v, width = 150) =>
  clean(v)
    ? `<span class="filled">${esc(clean(v))}</span>`
    : `<span class="blank" style="min-width:${width}px"></span>`;

export const date = (v) => {
  const s = clean(v);
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s.split('-').reverse().join('/');
  return s;
};

export const tick = (on) => (on ? '✓' : '');
