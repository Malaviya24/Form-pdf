export const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];

export const OCCUPATION_OPTIONS = [
  'ખેતી',
  'ખેતમજુરી',
  'મજુરી',
  'નોકરી',
  'ધંધો',
  'વેપાર',
  'છુટક મજુરી',
  'અન્ય',
];

export function cleanStr(v) {
  return String(v ?? '').trim();
}

export function normalizeAsciiDigits(v) {
  return String(v ?? '').replace(/[૦-૯]/g, (d) => String(GU_DIGITS.indexOf(d)));
}

export function toGuDigits(v) {
  return String(v ?? '').replace(/\d/g, (d) => GU_DIGITS[Number(d)]);
}

export function isPanchEnabled(data = {}) {
  const raw = data.include_panch_details;
  if (raw === true) return true;
  const s = cleanStr(raw);
  return s === 'હા' || s === 'true';
}

export function resolveOccupation(data = {}) {
  const occ = cleanStr(data.occupation);
  if (occ === 'અન્ય') return cleanStr(data.occupation_custom);
  return occ;
}

export function getCurrentFinancialYearGu(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0 = Jan, 3 = Apr
  const startYear = month >= 3 ? year : year - 1;
  const endShort = String((startYear + 1) % 100).padStart(2, '0');
  return `${toGuDigits(String(startYear))}/${toGuDigits(endShort)}`;
}

/**
 * Formats numeric annual income in Indian grouping style (e.g. 100000 -> 1,00,000),
 * matching the reference PDF. Leaves non-numeric free text untouched.
 */
export function formatIndianAmount(raw) {
  const s = cleanStr(raw);
  if (!s) return '';
  const digits = normalizeAsciiDigits(s).replace(/[,₹\s/-]/g, '');
  if (!/^\d+$/.test(digits)) return s;
  const num = Number(digits);
  if (!Number.isFinite(num)) return s;
  return num.toLocaleString('en-IN');
}
