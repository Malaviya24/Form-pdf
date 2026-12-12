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
 * Infers normalized field_type when admin saves fields manually without changing their workflow.
 */
export function normalizeAdminFieldType(field: ConstraintFieldDescriptor): string {
  const rawType = (field.field_type || 'text').toLowerCase();
  if (rawType !== 'text' && rawType !== 'number' && rawType !== 'phone') {
    return rawType;
  }
  const constraint = detectNumericConstraint(field);
  if (constraint === 'mobile') return 'phone';
  if (constraint === 'age') return 'number';
  return rawType;
}

export function validateFieldValuesConstraints(
  fields: ConstraintFieldDescriptor[],
  values: Record<string, string>,
): string | null {
  for (const f of fields) {
    const key = f.field_key || '';
    if (!key) continue;
    const raw = (values[key] ?? '').trim();
    if (!raw) continue;

    const constraint = detectNumericConstraint(f);
    const label = f.label_en || f.label_gu || key;
    const normalized = normalizeAsciiDigits(raw);

    if (constraint === 'age') {
      if (!/^\d{1,3}$/.test(normalized) || Number(normalized) < 0 || Number(normalized) > 199) {
        return `${label}: Age must be between 0 and 199 (digits only, max 3 characters).`;
      }
    } else if (constraint === 'mobile') {
      if (!/^\d{10}$/.test(normalized)) {
        return `${label}: Mobile number must be exactly 10 digits (e.g. 8866353250).`;
      }
    }
  }
  return null;
}
