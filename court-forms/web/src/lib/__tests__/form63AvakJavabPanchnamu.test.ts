import { describe, expect, it } from 'vitest';
import { forms } from '../../../forms/registry.js';
import schema from '../../../forms/avak-ange-javab-panchnamu/schema.js';
import template from '../../../forms/avak-ange-javab-panchnamu/template.js';
import {
  formatIndianAmount,
  getCurrentFinancialYearGu,
  isPanchEnabled,
  resolveOccupation,
} from '../../../forms/avak-ange-javab-panchnamu/logic.js';
import { resolveDynamicSelectOptions } from '../gujaratLocations';
import { resolvePreviewCategory } from '../previewCategories';

const BASE_DATA: Record<string, string> = {
  name: 'પટેલ રમેશભાઈ મગનભાઈ',
  occupation: 'ખેતી',
  district: 'સુરત',
  taluka: 'પલસાણા',
  village: 'માધુપુર',
  area: 'શાંતિનગર',
  total_members: '5',
  earning_members: '2',
  annual_income: '100000',
  annual_income_words: 'એક લાખ',
  include_panch_details: '',
  panch1_name: 'શાહ અંકિતભાઈ ચીમનલાલ',
  panch1_age: '38',
  panch1_address: 'માધુપુર',
  panch2_name: 'દેસાઈ મહેશભાઈ કાનજીભાઈ',
  panch2_age: '42',
  panch2_address: 'માધુપુર',
};

describe('Form #63 — avak-ange-javab-panchnamu', () => {
  it('is registered as approved #63 with 4-col section layout and mapped to gp-dakhla', () => {
    const entry = (forms as Record<string, any>)['avak-ange-javab-panchnamu'];
    expect(entry).toBeDefined();
    expect(entry.formNumber).toBe(63);
    expect(entry.status).toBe('approved');
    expect(entry.sectionGridCols?.['અરજદારની વિગત']).toBe(4);
    expect(entry.sectionGridCols?.['પરિવારની આવકની વિગત']).toBe(4);
    expect(resolvePreviewCategory('avak-ange-javab-panchnamu').slug).toBe('gp-dakhla');
  });

  it('uses an inline toggle card defaulting to unchecked and cascading district->taluka', () => {
    const byId = new Map<string, any>(schema.map((f: any) => [f.id, f]));
    const toggle = byId.get('include_panch_details');
    expect(toggle?.isToggleCard).toBe(true);
    expect(toggle?.defaultValue).toBe('');
    expect(byId.get('area')?.required).toBe(false);

    for (const pid of [
      'panch1_name',
      'panch1_age',
      'panch1_address',
      'panch2_name',
      'panch2_age',
      'panch2_address',
    ]) {
      const f = byId.get(pid);
      expect(f?.tableGroup).toBe('panch_table');
      expect(f?.required).toBe(false);
      expect(f?.showWhen).toEqual({ field: 'include_panch_details', equals: 'હા' });
    }

    const suratTalukas = resolveDynamicSelectOptions(byId.get('taluka')!, { district: 'સુરત' });
    const khedaTalukas = resolveDynamicSelectOptions(byId.get('taluka')!, { district: 'ખેડા' });
    expect(suratTalukas).toContain('પલસાણા');
    expect(khedaTalukas).not.toEqual(suratTalukas);
  });

  it('keeps Panch table rows blank when checkbox is unchecked even if values exist in state', () => {
    expect(isPanchEnabled(BASE_DATA)).toBe(false);
    const html = template(BASE_DATA);
    expect(html).toContain('આવક અંગેનો અરજદારનો જવાબ');
    expect(html).toContain('આવક અંગેનું પંચનામું');
    expect(html).toContain('1,00,000/-');
    expect(html).toContain('એક લાખ');
    expect(html).not.toContain('શાહ અંકિતભાઈ ચીમનલાલ');
    expect(html).not.toContain('દેસાઈ મહેશભાઈ કાનજીભાઈ');
  });

  it('fills Panch table rows when checkbox is checked and supports custom occupation', () => {
    const checked = {
      ...BASE_DATA,
      include_panch_details: 'હા',
      occupation: 'અન્ય',
      occupation_custom: 'પશુપાલન',
    };
    expect(isPanchEnabled(checked)).toBe(true);
    expect(resolveOccupation(checked)).toBe('પશુપાલન');
    const html = template(checked);
    expect(html).toContain('શાહ અંકિતભાઈ ચીમનલાલ');
    expect(html).toContain('38');
    expect(html).toContain('દેસાઈ મહેશભાઈ કાનજીભાઈ');
    expect(html).toContain('42');
    expect(html).toContain('ધંધો <strong class="ajp-val">પશુપાલન</strong>');
  });

  it('formats Indian comma grouping and escapes HTML safely', () => {
    expect(formatIndianAmount('100000')).toBe('1,00,000');
    expect(formatIndianAmount('૧૨૫૦૦૦')).toBe('1,25,000');
    expect(formatIndianAmount('50000')).toBe('50,000');
    const xss = template({ ...BASE_DATA, name: '<script>alert(1)</script>', include_panch_details: 'હા', panch1_name: '<b>X</b>' });
    expect(xss).not.toContain('<script>');
    expect(xss).toContain('&lt;script&gt;');
    expect(xss).toContain('&lt;b&gt;X&lt;/b&gt;');
  });

  it('computes current Indian financial year automatically in Gujarati digits', () => {
    expect(getCurrentFinancialYearGu(new Date('2026-12-25T00:00:00Z'))).toBe('૨૦૨૬/૨૭');
    expect(getCurrentFinancialYearGu(new Date('2027-02-15T00:00:00Z'))).toBe('૨૦૨૬/૨૭');
    expect(getCurrentFinancialYearGu(new Date('2027-04-01T00:00:00Z'))).toBe('૨૦૨૭/૨૮');
  });

  it('preserves verbatim PDF text and renders clean blanks when empty', () => {
    const empty = template({});
    expect(empty).toContain('અંગે રૂપિયા');
    expect(empty).toContain('અંકે રૂપિયા');
    expect(empty).toContain('આજશેજ');
    expect(empty).toContain(getCurrentFinancialYearGu());
    expect(empty).toContain('તલાટીની સહી / નામ / સિક્કો');
    expect(empty).toContain('પંચ ૧');
    expect(empty).toContain('પંચ ૨');
    expect(empty).not.toContain('undefined');
    expect(empty).not.toContain('null');
  });
});
