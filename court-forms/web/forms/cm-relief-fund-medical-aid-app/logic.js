export const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];

export const RELATION_OPTIONS = [
  'પિતા',
  'માતા',
  'પતિ',
  'પત્ની',
  'પુત્ર',
  'પુત્રી',
  'ભાઈ',
  'બહેન',
  'પુત્રવધુ',
  'ભાભી',
  'કાકા',
  'કાકી',
  'અન્ય',
];

export const PATIENT_STATUS_OPTIONS = [
  'સારવાર ચાલી રહી છે',
  'ઓપરેશન કરવાનું બાકી છે',
  'સારવાર-ઓપરેશન થઈ ગયેલ છે',
  'હોસ્પિટલમાંથી રજા આપવામાં આવેલ છે',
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

export function isApplicantPatient(data = {}) {
  const raw = data.is_applicant_patient;
  if (raw === true) return true;
  const s = cleanStr(raw);
  return s === 'હા' || s === 'true';
}

export function shouldIncludeChecklist(data = {}) {
  const raw = data.include_checklist;
  if (raw === false) return false;
  if (raw === true) return true;
  const s = cleanStr(raw);
  if (!s) return true; // default true
  return s !== 'ના' && s !== 'false';
}

export function resolveRelation(data = {}) {
  if (isApplicantPatient(data)) return 'પોતે';
  const rel = cleanStr(data.applicant_relation);
  if (!rel) return '';
  if (rel === 'અન્ય') return cleanStr(data.applicant_relation_custom);
  return rel;
}

export function resolvePatientName(data = {}) {
  if (isApplicantPatient(data)) return cleanStr(data.name);
  return cleanStr(data.patient_name);
}

export function resolvePatientAge(data = {}) {
  const age = cleanStr(data.patient_age);
  return age || 'પુખ્ત';
}

export function resolveSignerAge(data = {}) {
  if (isApplicantPatient(data)) {
    return cleanStr(data.patient_age) || 'પુખ્ત';
  }
  return cleanStr(data.applicant_age) || 'પુખ્ત';
}

export function formatDateStr(raw) {
  const s = cleanStr(raw);
  if (!s) return '';
  const mIso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (mIso) {
    const [, y, m, d] = mIso;
    return toGuDigits(`${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`);
  }
  const mSl = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (mSl) {
    const [, d, m, y] = mSl;
    return toGuDigits(`${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`);
  }
  return toGuDigits(s);
}

export function formatAmountInr(raw) {
  const s = normalizeAsciiDigits(raw).replace(/[,₹\s]/g, '');
  if (!s) return '';
  const num = Number(s);
  if (!Number.isFinite(num)) return cleanStr(raw);
  return toGuDigits(new Intl.NumberFormat('en-IN').format(num));
}

export function getP2StatusSentence(status) {
  const s = cleanStr(status);
  if (s === 'સારવાર ચાલી રહી છે') {
    return 'હાલમાં દર્દી ઉપર જણાવેલ હોસ્પિટલમાં દાખલ છે અને તેમની સારવાર ચાલી રહી છે.';
  }
  if (s === 'ઓપરેશન કરવાનું બાકી છે') {
    return 'હાલમાં દર્દી ઉપર જણાવેલ હોસ્પિટલમાં દાખલ છે અને તેમનું ઓપરેશન કરવાનું બાકી છે.';
  }
  if (s === 'સારવાર-ઓપરેશન થઈ ગયેલ છે') {
    return 'ઉપર જણાવેલ હોસ્પિટલમાં દર્દીની સારવાર-ઓપરેશન થઈ ગયેલ છે.';
  }
  if (s === 'હોસ્પિટલમાંથી રજા આપવામાં આવેલ છે') {
    return 'ઉપર જણાવેલ હોસ્પિટલમાંથી દર્દીને રજા આપવામાં આવેલ છે.';
  }
  return '';
}

export function getP5StatusSentence(status) {
  const s = cleanStr(status);
  if (s === 'સારવાર ચાલી રહી છે') {
    return 'ઉપર દર્શાવેલ હોસ્પિટલમાં દર્દીની સારવાર ચાલી રહી છે.';
  }
  if (s === 'ઓપરેશન કરવાનું બાકી છે') {
    return 'ઉપર દર્શાવેલ હોસ્પિટલમાં દર્દીનું ઓપરેશન કરવાનું બાકી છે.';
  }
  if (s === 'સારવાર-ઓપરેશન થઈ ગયેલ છે') {
    return 'ઉપર દર્શાવેલ હોસ્પિટલમાં દર્દીની સારવાર-ઓપરેશન થઈ ગયેલ છે.';
  }
  if (s === 'હોસ્પિટલમાંથી રજા આપવામાં આવેલ છે') {
    return 'ઉપર દર્શાવેલ હોસ્પિટલમાંથી દર્દીને રજા આપવામાં આવેલ છે.';
  }
  return 'ઉપર દર્શાવેલ હોસ્પિટલમાં દર્દીની સારવાર ચાલી રહી છે./ઓપરેશન કરવાનું બાકી છે./સારવાર-ઓપરેશન થઈ ગયેલ છે.';
}

export function formatAddress(data = {}) {
  const village = cleanStr(data.village);
  const taluka = cleanStr(data.taluka);
  const district = cleanStr(data.district);
  return [
    village,
    taluka ? `તા. ${taluka}` : '',
    district ? `જી. ${district}` : '',
  ]
    .filter(Boolean)
    .join(', ');
}
