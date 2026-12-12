import { describe, expect, it } from 'vitest';
import { dedupeFormValues, dedupeRepeatedText } from '../src/lib/textDedupe';

describe('worker textDedupe', () => {
  it('cleans double-entered address segments and repeated phrases before server PDF rendering', () => {
    expect(dedupeRepeatedText('Shantinagar, Anand, Shantinagar, Anand')).toBe('Shantinagar, Anand');
    expect(dedupeRepeatedText('Near Temple Near Temple')).toBe('Near Temple');

    const cleaned = dedupeFormValues(
      {
        current_address: 'Near Bus Stand, Anand, Anand',
        annual_income: '1,40,000',
      },
      [
        { field_key: 'current_address', field_type: 'text' },
        { field_key: 'annual_income', field_type: 'number' },
      ],
    );
    expect(cleaned.current_address).toBe('Near Bus Stand, Anand');
    expect(cleaned.annual_income).toBe('1,40,000');
  });
});
