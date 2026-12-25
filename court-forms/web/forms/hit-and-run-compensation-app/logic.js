export const CASE_TYPE_DEATH = 'death';
export const CASE_TYPE_INJURY = 'injury';

export const CASE_TYPE_OPTIONS = [CASE_TYPE_DEATH, CASE_TYPE_INJURY];

export const CASE_TYPE_LABELS = {
  [CASE_TYPE_DEATH]: 'મરણ કિસ્સામાં',
  [CASE_TYPE_INJURY]: 'ગંભીર ઈજાના કિસ્સામાં',
};

export const GENDER_OPTIONS = ['પુરુષ', 'સ્ત્રી', 'અન્ય'];

export function cleanStr(v) {
  return String(v ?? '').trim();
}

export function isInjuryCase(data = {}) {
  return cleanStr(data.case_type) === CASE_TYPE_INJURY;
}

export function isDeathCase(data = {}) {
  return !isInjuryCase(data);
}

export function isSameAddress(data = {}) {
  const raw = data.same_address_as_applicant;
  if (raw === true) return true;
  const s = cleanStr(raw);
  return s === 'હા' || s === 'true';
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

export function formatAddressParts(area, village, taluka, district) {
  const a = cleanStr(area);
  const v = cleanStr(village);
  const t = cleanStr(taluka);
  const d = cleanStr(district);
  const lead = [a, v ? `મોજે.${v}` : ''].filter(Boolean).join(' ');
  const tail = [t ? `તા.${t}` : '', d ? `જી.${d}` : ''].filter(Boolean).join(', ');
  if (lead && tail) return `${lead}, ${tail}`;
  return lead || tail;
}

export function resolveVictimAddress(data = {}) {
  if (isDeathCase(data) && isSameAddress(data)) {
    return {
      district: cleanStr(data.district),
      taluka: cleanStr(data.taluka),
      village: cleanStr(data.village),
      area: cleanStr(data.area),
    };
  }
  return {
    district: cleanStr(data.victim_district),
    taluka: cleanStr(data.victim_taluka),
    village: cleanStr(data.victim_village),
    area: cleanStr(data.victim_area),
  };
}

export function resolveClaimantName(data = {}) {
  return isInjuryCase(data) ? cleanStr(data.victim_name) : cleanStr(data.name);
}

export function resolveClaimantAddressParts(data = {}) {
  if (isInjuryCase(data)) {
    return {
      district: cleanStr(data.victim_district),
      taluka: cleanStr(data.victim_taluka),
      village: cleanStr(data.victim_village),
      area: cleanStr(data.victim_area),
    };
  }
  return {
    district: cleanStr(data.district),
    taluka: cleanStr(data.taluka),
    village: cleanStr(data.village),
    area: cleanStr(data.area),
  };
}
