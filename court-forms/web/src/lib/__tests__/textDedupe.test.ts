import { describe, expect, it } from 'vitest';
import { dedupeFormValues, dedupeRepeatedText, hasDuplicateText } from '../textDedupe';

describe('textDedupe (single-line & address duplicate removal before PDF generation)', () => {
  it('removes repeated comma-separated segments and preserves numeric commas', () => {
    expect(dedupeRepeatedText('14, Shantinagar Society, 14, Shantinagar Society, Anand')).toBe(
      '14, Shantinagar Society, Anand',
    );
    expect(dedupeRepeatedText('Near Bus Stand, Anand, Anand')).toBe('Near Bus Stand, Anand');
    expect(dedupeRepeatedText('મુ. પાલી, તા. ગળતેશ્વર, મુ. પાલી, તા. ગળતેશ્વર')).toBe('મુ. પાલી, તા. ગળતેશ્વર');
    expect(dedupeRepeatedText('1,40,000')).toBe('1,40,000');
    expect(dedupeRepeatedText('Rs. 1,00,000/-')).toBe('Rs. 1,00,000/-');
  });

  it('removes consecutive repeated phrases and words inside a single line while preserving initials', () => {
    expect(dedupeRepeatedText('14 Shantinagar Society 14 Shantinagar Society')).toBe('14 Shantinagar Society');
    expect(dedupeRepeatedText('Anand Anand')).toBe('Anand');
    expect(dedupeRepeatedText('પાલી પાલી')).toBe('પાલી');
    expect(dedupeRepeatedText('Patel J. J.')).toBe('Patel J. J.');
    expect(dedupeRepeatedText('14 Shantinagar\n14 Shantinagar\nAnand')).toBe('14 Shantinagar\nAnand');
  });

  it('detects duplicate text and reports changedKeys in dedupeFormValues', () => {
    expect(hasDuplicateText('14 Shantinagar, 14 Shantinagar')).toBe(true);
    expect(hasDuplicateText('14 Shantinagar, Anand')).toBe(false);

    const { cleaned, changedKeys } = dedupeFormValues(
      {
        residence_address: '14 Shantinagar, Anand, 14 Shantinagar, Anand',
        applicant_name: 'Patel Rameshbhai Patel Rameshbhai',
        annual_income: '1,40,000',
      },
      [
        { field_key: 'residence_address', field_type: 'text' },
        { field_key: 'applicant_name', field_type: 'text' },
        { field_key: 'annual_income', field_type: 'number' },
      ],
    );
    expect(cleaned.residence_address).toBe('14 Shantinagar, Anand');
    expect(cleaned.applicant_name).toBe('Patel Rameshbhai');
    expect(cleaned.annual_income).toBe('1,40,000');
    expect(changedKeys).toEqual(['residence_address', 'applicant_name']);
  });
});
