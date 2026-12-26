export const REG_TYPE_OPTIONS = ['નોંધણી પાત્ર', 'બિન નોંધણી પાત્ર'];
export const DUTY_PAYER_OPTIONS = ['પ્રથમ પક્ષકાર', 'બીજા પક્ષકાર'];
export const PAYMENT_MODE_OPTIONS = ['કેશ', 'ચેક', 'ડિઝીટલ'];

export function cleanStr(v) {
  return String(v ?? '').trim();
}

export function normalizeAsciiDigits(v) {
  return cleanStr(v).replace(/[૦-૯]/g, (d) => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d)));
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

export function formatDateDDMMYYYY(v) {
  const s = cleanStr(v);
  if (!s) return '';
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  return s;
}

export function normalizePan(v) {
  return cleanStr(v).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
}

export function combineAddressMobile(addr, mobile) {
  const a = cleanStr(addr);
  const m = cleanStr(mobile);
  if (a && m) return `${a}  |  મો.: ${m}`;
  if (a) return a;
  if (m) return `મો.: ${m}`;
  return '';
}

export function resolveDutyPayerName(data = {}) {
  const payer = cleanStr(data.duty_payer);
  if (payer === 'પ્રથમ પક્ષકાર') return cleanStr(data.first_party_name);
  if (payer === 'બીજા પક્ષકાર') return cleanStr(data.second_party_name);
  return '';
}
