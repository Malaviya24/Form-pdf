export const LAND_TYPE_PRIVATE = 'private';
export const LAND_TYPE_GOVT = 'govt';

export const LAND_TYPE_OPTIONS = [LAND_TYPE_PRIVATE, LAND_TYPE_GOVT];

export const LAND_TYPE_LABELS = {
  [LAND_TYPE_PRIVATE]: 'ખાનગી / લાગુ પડતું નથી',
  [LAND_TYPE_GOVT]: 'સરકારી / પ્રકરણે સામેલ છે',
};

export function cleanStr(v) {
  return String(v ?? '').trim();
}

export function isGovtLand(data = {}) {
  return cleanStr(data.is_govt_land) === LAND_TYPE_GOVT;
}

export function hasMultipleOwners(data = {}) {
  const raw = data.has_multiple_owners;
  if (raw === true) return true;
  const s = cleanStr(raw);
  return s === 'હા' || s === 'true';
}

export function getTodayDDMMYYYY(now = new Date()) {
  const d = String(now.getDate()).padStart(2, '0');
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const y = String(now.getFullYear());
  return `${d}/${m}/${y}`;
}
