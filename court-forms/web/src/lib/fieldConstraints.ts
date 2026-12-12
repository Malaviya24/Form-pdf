export type FieldNumericConstraint = 'age' | 'mobile' | null;

export interface ConstraintFieldDescriptor {
  field_key?: string | null;
  field_type?: string | null;
  label_en?: string | null;
  label_gu?: string | null;
  profile_binding?: string | null;
}

const GUJARATI_DIGITS_MAP: Record<string, string> = {
  '૦': '0',
  '૧': '1',
  '૨': '2',
  '૩': '3',
  '૪': '4',
  '૫': '5',
  '૬': '6',
  '૭': '7',
  '૮': '8',
  '૯': '9',
};

export function normalizeAsciiDigits(raw: string): string {
  return String(raw ?? '').replace(/[૦-૯]/g, (ch) => GUJARATI_DIGITS_MAP[ch] ?? ch);
}

/**
 * Automatically detects whether a form field (pre-seeded or manually added by admin)
 * represents an Age (0-199, max 3 digits) or Mobile Number (10 digits only).
 */
export function detectNumericConstraint(field: ConstraintFieldDescriptor): FieldNumericConstraint {
  const ft = (field.field_type || 'text').toLowerCase();
  if (ft === 'checkbox' || ft === 'photo' || ft === 'dropdown' || ft === 'date') {
    return null;
  }

  const key = (field.field_key || '').toLowerCase();
  const en = (field.label_en || '').toLowerCase();
  const gu = field.label_gu || '';
  const meta = `${key} ${en} ${gu}`;

  const isNonMobileNumericOrText =
    /\b(bill|kharch|expense|amount|rs\.?|fee|charge|pincode?|pin_code|aadhaar|ration)\b|બિલ|ખર્ચ|ચાર્જ|પિન|આધાર|રેશન/i.test(
      meta,
    );

  if (
    !isNonMobileNumericOrText &&
    (ft === 'phone' ||
      field.profile_binding === 'applicant.mobile' ||
      /(^|_)mob(ile)?(_|$)|mobile_number|phone(_no|_number)?|whatsapp/.test(key) ||
      /\b(mobile|phone|cell|whatsapp)\b|mo\.?\s*no\.?/i.test(en) ||
      /મોબાઇલ|મોબાઈલ|મો\.?\s*નં|ફોન\s*નં/.test(gu))
  ) {
    return 'mobile';
  }

  const isNonAgeNumeric =
    /\b(years_in_gujarat|financial_year|standing_period|retirement|pension)\b|નિવૃત્તિ|વસવાટ|નાણાંકીય/i.test(
      meta,
    );

  if (
    !isNonAgeNumeric &&
    (/(^|_)age(_|$)|(^|_)umar(_|$)/.test(key) ||
      /\b(age|umar)\b/i.test(en) ||
      /ઉંમર|ઉમર|આયુ/.test(gu))
  ) {
    return 'age';
  }

  return null;
}

/**
 * Sanitizes live input/paste for Age fields: digits only, max length 3, range 0..199.
 */
export function sanitizeAgeInput(raw: string): string {
  let digits = normalizeAsciiDigits(raw).replace(/\D/g, '').slice(0, 3);
  if (!digits) return '';
  if (digits.length > 1 && digits.startsWith('0')) {
    digits = String(Number(digits));
  }
  while (digits.length > 0 && Number(digits) > 199) {
    digits = digits.slice(0, -1);
  }
  return digits;
}

/**
 * Sanitizes live input/paste for Mobile fields: digits only, strictly up to 10 digits.
 * Handles pasted +91 / leading 0 10-digit Indian numbers cleanly.
 */
export function sanitizeMobileInput(raw: string): string {
  let digits = normalizeAsciiDigits(raw).replace(/\D/g, '');
  if (digits.length === 12 && /^91[6-9]\d{9}$/.test(digits)) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && /^0[6-9]\d{9}$/.test(digits)) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function sanitizeByConstraint(constraint: FieldNumericConstraint, raw: string): string {
  if (constraint === 'age') return sanitizeAgeInput(raw);
  if (constraint === 'mobile') return sanitizeMobileInput(raw);
  return raw;
}

export function validateByConstraint(
  constraint: FieldNumericConstraint,
  rawValue: string,
  label: string,
  lang: 'gu' | 'en' = 'gu',
): string | null {
  if (!constraint) return null;
  const val = rawValue.trim();
  if (!val) return null;

  if (constraint === 'age') {
    if (!/^\d{1,3}$/.test(val) || Number(val) < 0 || Number(val) > 199) {
      return lang === 'en'
        ? `${label}: Age must be a number between 0 and 199 (max 3 digits).`
        : `${label}: ઉંમર ફક્ત 0 થી 199 સુધીની સંખ્યા (વધુમાં વધુ 3 અંક) હોવી જોઈએ.`;
    }
  }

  if (constraint === 'mobile') {
    if (!/^\d{10}$/.test(val)) {
      return lang === 'en'
        ? `${label}: Please enter an exact 10-digit mobile number (e.g. 8866353250).`
        : `${label}: કૃપા કરીને બરાબર 10 અંકનો મોબાઇલ નંબર દાખલ કરો (ઉદા. 8866353250).`;
    }
  }

  return null;
}
