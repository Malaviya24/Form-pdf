import { describe, expect, it } from 'vitest';
import {
  detectNumericConstraint,
  normalizeAdminFieldType,
  validateFieldValuesConstraints,
} from '../src/lib/fieldConstraints';

describe('worker fieldConstraints', () => {
  it('normalizes manually created admin fields without extra admin config', () => {
    expect(
      normalizeAdminFieldType({
        field_key: 'applicant_age',
        field_type: 'text',
        label_en: 'Applicant Age',
        label_gu: 'અરજદારની ઉંમર',
      }),
    ).toBe('number');

    expect(
      normalizeAdminFieldType({
        field_key: 'contact_mobile',
        field_type: 'text',
        label_en: 'Mobile Number',
        label_gu: 'મોબાઇલ નંબર',
      }),
    ).toBe('phone');

    expect(
      normalizeAdminFieldType({
        field_key: 'telephone_bill_yearly',
        field_type: 'text',
        label_en: 'Yearly Telephone / Mobile Bill (Rs.)',
        label_gu: 'વાર્ષિક ટેલીફોન બિલ ખર્ચ',
      }),
    ).toBe('text');
  });

  it('rejects out-of-range age and non-10-digit mobile numbers on backend submit', () => {
    const fields = [
      { field_key: 'age', field_type: 'text', label_en: 'Age', label_gu: 'ઉંમર' },
      { field_key: 'mobile_number', field_type: 'text', label_en: 'Mobile Number', label_gu: 'મોબાઇલ નંબર' },
    ];

    expect(validateFieldValuesConstraints(fields, { age: '105', mobile_number: '8866353250' })).toBeNull();
    expect(validateFieldValuesConstraints(fields, { age: '205', mobile_number: '8866353250' })).toContain('0 and 199');
    expect(validateFieldValuesConstraints(fields, { age: '25', mobile_number: '88663' })).toContain('10 digits');
    expect(detectNumericConstraint({ field_key: 'full_name', field_type: 'text', label_en: 'Full Name' })).toBeNull();
  });
});
