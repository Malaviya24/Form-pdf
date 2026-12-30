export const CASTE_OPTIONS = ['અનુ.જાતિ', 'અનુ.જનજાતિ', 'સા.શૈ.પ.વ.', 'અન્ય'];
export const RESIDENCE_OPTIONS = ['કાયમી', 'વર્ષથી'];
export const EARNER_OPTIONS = ['પિતા', 'માતા'];
export const CHILD_GENDER_OPTIONS = ['પુરૂષ', 'સ્ત્રી'];

export function cleanStr(v) {
  return String(v ?? '').trim();
}

export function normalizeAsciiDigits(v) {
  return cleanStr(v).replace(/[૦-૯]/g, (d) => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d)));
}

export function formatDateDDMMYYYY(v) {
  const s = cleanStr(v);
  if (!s) return '';
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  return s;
}

export function formatIndianAmount(v) {
  const raw = normalizeAsciiDigits(v).replace(/,/g, '').replace(/[₹\s/-]/g, '');
  if (!raw || !/^\d+(\.\d+)?$/.test(raw)) return cleanStr(v);
  const [intPart, decPart] = raw.split('.');
  const n = Number(intPart);
  if (!Number.isFinite(n)) return cleanStr(v);
  const formatted = n.toLocaleString('en-IN');
  return decPart ? `${formatted}.${decPart}` : formatted;
}

export function formatAadhaarGrouped(v) {
  const digits = normalizeAsciiDigits(v).replace(/[\s-]/g, '');
  if (!/^\d{12}$/.test(digits)) return cleanStr(v);
  return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8, 12)}`;
}

export function resolveSignerName(data = {}) {
  const explicit = cleanStr(data.signer_name);
  if (explicit) return explicit;
  return cleanStr(data.father_name) || cleanStr(data.mother_name) || cleanStr(data.guardian_name);
}

export function resolveDeclarationIncome(data = {}) {
  const joint = cleanStr(data.joint_annual_income);
  if (joint) return formatIndianAmount(joint);
  const special = cleanStr(data.special_case_annual_income);
  if (special) return formatIndianAmount(special);
  return '';
}

export function resolveResidenceText(data = {}) {
  const mode = cleanStr(data.gujarat_residence_type);
  const yrs = cleanStr(data.gujarat_residence_years);
  if (mode === 'કાયમી') return 'કાયમી';
  if (mode === 'વર્ષથી' && yrs) return `${yrs} વર્ષથી`;
  if (yrs) return `${yrs} વર્ષથી`;
  return '';
}
