import { describe, expect, it } from 'vitest';
import {
  detectNumericConstraint,
  sanitizeAgeInput,
  sanitizeMobileInput,
  validateByConstraint,
} from '../fieldConstraints';

describe('fieldConstraints (Age 0-199 max 3 digits & Mobile 10 digits)', () => {
  it('detects age and mobile fields automatically including manually added admin text fields', () => {
    expect(
      detectNumericConstraint({
        field_key: 'child1_age',
        field_type: 'text',
        label_en: 'Child 1 Age',
        label_gu: 'સંતાન ૧ની ઉંમર',
      }),
    ).toBe('age');

    expect(
      detectNumericConstraint({
        field_key: 'custom_blank_1',
        field_type: 'text',
        label_en: 'Applicant Age',
        label_gu: 'અરજદારની ઉમર',
      }),
    ).toBe('age');

    expect(
      detectNumericConstraint({
        field_key: 'corr_mobile',
        field_type: 'text',
        label_en: 'Name Row: Mobile Number',
        label_gu: 'નામ: મોબાઇલ નંબર',
      }),
    ).toBe('mobile');

    expect(
      detectNumericConstraint({
        field_key: 'whatsapp_contact',
        field_type: 'text',
        label_en: 'Contact Mobile No',
        label_gu: 'મોબાઈલ નં.',
      }),
    ).toBe('mobile');
  });

  it('does not misclassify village, years in gujarat, marriage date, or telephone bill amounts', () => {
    expect(
      detectNumericConstraint({
        field_key: 'telephone_bill_yearly',
        field_type: 'text',
        label_en: '10. Yearly Telephone / Mobile Bill (Rs.)',
        label_gu: '૧૦. વાર્ષિક ટેલીફોન બિલ ખર્ચ',
      }),
    ).toBeNull();

    expect(
      detectNumericConstraint({
        field_key: 'current_village',
        field_type: 'text',
        label_en: '2a. Current Village / City',
        label_gu: '૨અ. હાલનું ગામ / શહેર',
      }),
    ).toBeNull();

    expect(
      detectNumericConstraint({
        field_key: 'years_in_gujarat',
        field_type: 'number',
        label_en: 'Residing in Gujarat for (Years)',
        label_gu: 'ગુજરાતમાં કેટલા વર્ષથી રહો છો?',
      }),
    ).toBeNull();

    expect(
      detectNumericConstraint({
        field_key: 'reason_retirement',
        field_type: 'checkbox',
        label_en: '2. Reason 2: Returning to Native After Retirement (Tick)',
        label_gu: '૨. કારણ ૨: વય નિવૃત્તિને કારણે વતનમાં જવાનું હોવાથી',
      }),
    ).toBeNull();
  });

  it('sanitizes age to digits only with max 3 chars and range 0..199', () => {
    expect(sanitizeAgeInput('28')).toBe('28');
    expect(sanitizeAgeInput('0')).toBe('0');
    expect(sanitizeAgeInput('105')).toBe('105');
    expect(sanitizeAgeInput('199')).toBe('199');
    expect(sanitizeAgeInput('૨૮abc')).toBe('28');
    expect(sanitizeAgeInput('250')).toBe('25');
    expect(sanitizeAgeInput('200')).toBe('20');
    expect(sanitizeAgeInput('999')).toBe('99');
    expect(sanitizeAgeInput('abc-35')).toBe('35');
  });

  it('sanitizes mobile number to digits only up to 10 digits', () => {
    expect(sanitizeMobileInput('8866353250')).toBe('8866353250');
    expect(sanitizeMobileInput('+91 88663 53250')).toBe('8866353250');
    expect(sanitizeMobileInput('08866353250')).toBe('8866353250');
    expect(sanitizeMobileInput('88663-53250abc99')).toBe('8866353250');
    expect(sanitizeMobileInput('૮૮૬૬૩૫૩૨૫૦')).toBe('8866353250');
  });

  it('validates completed age (0-199) and exact 10-digit mobile values', () => {
    expect(validateByConstraint('age', '0', 'Age', 'en')).toBeNull();
    expect(validateByConstraint('age', '199', 'Age', 'en')).toBeNull();
    expect(validateByConstraint('age', '200', 'Age', 'en')).toContain('0 and 199');
    expect(validateByConstraint('mobile', '8866353250', 'Mobile', 'en')).toBeNull();
    expect(validateByConstraint('mobile', '88663', 'Mobile', 'en')).toContain('10-digit');
    expect(validateByConstraint('mobile', '', 'Mobile', 'en')).toBeNull();
  });
});
