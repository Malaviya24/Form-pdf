import { describe, expect, it } from 'vitest';
import { forms } from '../../../forms/registry.js';
import {
  formatDateDDMMYYYY,
  formatIndianAmount,
  normalizePan,
  resolveDutyPayerName,
} from '../../../forms/e-stamping-application-form-3/logic.js';

describe('Form #67: e-Stamping Application Form No. 3 (Rule 21)', () => {
  const form = forms['e-stamping-application-form-3'];

  it('registers Form #67 cleanly as approved with generic ACC branding', () => {
    expect(form).toBeDefined();
    expect(form.formNumber).toBe(67);
    expect(form.status).toBe('approved');
    const html = form.template({});
    expect(html).toContain('ઇ-સ્ટેમ્પીંગ અરજી પત્રક ફોર્મ નં. ૩ (નિયમ-૨૧)');
    expect(html).toContain('Authorised Collection Center (ACC) of SHCIL e-Stamping');
    expect(html).not.toContain('Everon');
    expect(html).not.toContain('ELPL');
    expect(html).not.toContain('GJGJELIMP');
    expect(html).not.toContain('⊗');
  });

  it('uses A4 portrait layout and preserves verbatim source wording', () => {
    const html = form.template({});
    expect(html).toContain('size: A4 portrait');
    expect(html).toContain('*સ્ટેમ્પનો હેતુ / મિલ્કતનું વર્ણન');
    expect(html).toContain('મિલકતની રકમ');
    expect(html).toContain('# સ્ટેમ્પ આર્ટીકલ');
    expect(html).toContain('ડિઝીટલ');
    expect(html).toContain('પક્ષકાર/પ્રતિનિધીનું નામ');
    expect(html).toContain('સ્ટેમ્પનું પ્રિવ્યુ કોમ્પ્યુટર પર ચકાસણી કરવામાં આવેલ છે.');
    expect(html).toContain('રસીદ : (આ સ્ટેમ્પ સર્ટીફીકેટ પુરાવા તરીકે માન્ય નથી)');
    expect(html).toContain('સ્ટેમ્પ ડ્યુટી ચુકવનારનું નામ :');
    expect(html).toContain('સ્ટેમ્પ ડ્યુટીની રકમ :');
    expect(html).toContain('USER Signature');
    expect(html).toContain('SUPERVISOR Signature');
    expect(html).not.toMatch(/#f5f5f5|#eaeaea|#1d4ed8|pink|rose|blue|red/i);
    expect(html).not.toMatch(/undefined|null|NaN/);
  });

  it('formats amounts, dates, PAN boxes, and auto-fills receipt payer with actual party name', () => {
    expect(formatIndianAmount('500000')).toBe('5,00,000');
    expect(formatDateDDMMYYYY('2026-12-26')).toBe('26/12/2026');
    expect(normalizePan('abcde1234f')).toBe('ABCDE1234F');
    expect(
      resolveDutyPayerName({
        duty_payer: 'બીજા પક્ષકાર',
        first_party_name: 'પટેલ રમેશભાઈ મગનભાઈ',
        second_party_name: 'શાહ અંકિતકુમાર ચીમનલાલ',
      }),
    ).toBe('શાહ અંકિતકુમાર ચીમનલાલ');

    const filled = form.template({
      date: '2026-12-26',
      stamp_article: '5(h)',
      registration_type: 'નોંધણી પાત્ર',
      stamp_duty_amount: '1500',
      stamp_duty_words: 'રૂપિયા પંદરસો પુરા',
      stamp_purpose_desc: 'રહેણાંક મકાન ભાડા કરાર માટે',
      consideration_amount: '500000',
      first_party_name: 'પટેલ રમેશભાઈ મગનભાઈ',
      first_party_address: '૧૪, શાંતિનગર સોસાયટી, ગળતેશ્વર',
      first_party_mobile: '9825012345',
      first_party_pan: 'abcde1234f',
      second_party_name: 'શાહ અંકિતકુમાર ચીમનલાલ',
      second_party_address: '૨૨, સરદાર પટેલ નગર, વડોદરા',
      second_party_mobile: '9825023456',
      second_party_pan: 'fghij5678k',
      duty_payer: 'બીજા પક્ષકાર',
      payment_mode: 'ડિઝીટલ',
      representative_name: '',
    });

    expect(filled).toContain('26/12/2026');
    expect(filled).toContain('1,500/-');
    expect(filled).toContain('5,00,000/-');
    expect(filled).toContain('રૂપિયા પંદરસો પુરા');
    expect(filled).toContain('&#10003;');
    // PAN char boxes for ABCDE1234F
    expect(filled).toContain('<td class="es-pan-cell">A</td>');
    expect(filled).toContain('<td class="es-pan-cell">F</td>');
    // Receipt auto-fills actual party name (NOT just 'બીજા પક્ષકાર')
    expect(filled).toContain('શાહ અંકિતકુમાર ચીમનલાલ');
    expect(filled).toContain('₹ 1,500/-');
  });

  it('escapes HTML safely across free-text fields', () => {
    const html = form.template({
      first_party_name: '<script>alert(1)</script>',
      stamp_purpose_desc: '<b>test</b>',
    });
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<b>test</b>');
    expect(html).toContain('&lt;script&gt;');
  });
});
