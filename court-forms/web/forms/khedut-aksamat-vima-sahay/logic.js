export const CASE_TYPE_DEATH = 'death';
export const CASE_TYPE_DISABILITY = 'disability';

export const CASE_TYPE_OPTIONS = [CASE_TYPE_DEATH, CASE_TYPE_DISABILITY];

export const CASE_TYPE_LABELS = {
  [CASE_TYPE_DEATH]: 'મરણ ના કિસ્સામાં',
  [CASE_TYPE_DISABILITY]: 'અપંગ ના કિસ્સામાં',
};

export const GENDER_OPTIONS = ['પુરુષ', 'સ્ત્રી'];

export const MARITAL_STATUS_OPTIONS = ['પરણિત', 'અપરણિત', 'વિધુર', 'વિધવા'];

export const CHECKLIST_ITEMS = [
  'નિયત નમુનામાં અરજી પત્રક',
  '૭/૧૨,૮-અ, ગામનો નમુના નં-૬ હક્ક પત્રક મૃત્યુ પછીના પ્રમાણીત ઉતારા (અસલ)',
  'પી.એમ.રીપોર્ટ (ખરી નકલ)',
  'એફ.આઇ.આર (ખરી નકલ)',
  'પંચનામા રીપોર્ટ (ખરી નકલ)',
  'પોલીસ ઇન્કવેસ્ટ પંચનામાં રીપોર્ટ (ખરી નકલ)',
  'મરણનું પ્રમાણપત્ર (ખરી નકલ)',
  'જન્મનું પ્રમાણપત્ર/શાળા છોડયાનું પ્રમાણપત્ર (ખરી નકલ)',
  'મૃતક અકસ્માત સમયે વાહન ચલાવતા હોયતો વેલીડ ડ્રાયવીંગ લયસન્સ (ખરી નકલ)',
  'વારસદારના કેસમાં અસલ પેઢીનામું',
  'બેંક પાસબુકની નકલ/કેન્સલ ચેક આધારકાર્ડ સાથે લીંક કરેલ',
  'અરજદારનું આધારકાર્ડ',
  'મૃતકનું આધારકાર્ડ',
  'દરખાસ્ત બે નકલમાં રજુ કરવાની રેહશે',
  'ગુજરનાર અપરણીત હોય તો ત.ક મંત્રીનો અપરણીત હોવા બાબતનો દાખલો',
];

export const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];

export function toGuDigits(v) {
  return String(v ?? '').replace(/\d/g, (d) => GU_DIGITS[Number(d)]);
}

export function cleanStr(v) {
  return String(v ?? '').trim();
}

export function isDisabilityCase(data = {}) {
  return cleanStr(data.case_type) === CASE_TYPE_DISABILITY;
}

export function isDeathCase(data = {}) {
  return !isDisabilityCase(data);
}

export function formatDateDDMMYYYY(raw) {
  const s = cleanStr(raw);
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-');
    return `${d}/${m}/${y}`;
  }
  return s;
}

export function getTodayDDMMYYYY(now = new Date()) {
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = String(now.getFullYear());
  return `${d}/${m}/${y}`;
}

export function parseHeirs(raw) {
  if (Array.isArray(raw)) return raw;
  const s = cleanStr(raw);
  if (!s) return [];
  try {
    const parsed = JSON.parse(s);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (r) =>
        r &&
        (cleanStr(r.name) || cleanStr(r.age) || cleanStr(r.relation)),
    );
  } catch {
    return [];
  }
}

export function getAssistanceAmount(data = {}) {
  if (isDisabilityCase(data)) {
    return { digitsGu: '૨,૦૦,૦૦૦', wordsGu: 'બે લાખ' };
  }
  return { digitsGu: '૪,૦૦,૦૦૦', wordsGu: 'ચાર લાખ' };
}
