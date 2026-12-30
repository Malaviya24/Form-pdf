import { describe, expect, it } from 'vitest';
import { forms } from '../../../forms/registry.js';
import {
  formatAadhaarGrouped,
  formatDateDDMMYYYY,
  formatIndianAmount,
  resolveDeclarationIncome,
  resolveSignerName,
} from '../../../forms/vahli-dikri-yojana-app/logic.js';

describe('Form #68: Vahli Dikri Yojana Application Form (Annexure 1 & 2)', () => {
  const form = forms['vahli-dikri-yojana-app'];

  it('registers Form #68 cleanly as approved, 3-page pure Black & White A4 portrait', () => {
    expect(form).toBeDefined();
    expect(form.formNumber).toBe(68);
    expect(form.status).toBe('approved');
    const html = form.template({});
    expect((html.match(/class="vd-page"/g) || []).length).toBe(3);
    expect(html).toContain('size: A4 portrait');
    expect(html).toContain('Noto Sans Gujarati');
    expect(html).toContain('Noto Serif Gujarati');
    expect(html).not.toContain('Scanned with CamScanner');
    expect(html).not.toMatch(/#f5f5f5|#eaeaea|#1d4ed8|pink|rose|blue|red/i);
    expect(html).not.toMatch(/undefined|null|NaN/);
  });

  it('preserves exact verbatim Gujarati wording across Pages 1, 2, and 3', () => {
    const html = form.template({});
    expect(html).toContain('(તા.૨૦/૦૯/૨૦૨૨ના ઠરાવ ક્રમાંક:મસક/૧૩૨૦૧૯/૧૧૮૧/અ(પા.ફા.) સાથેનું બિડાણ)');
    expect(html).toContain('કમિશ્નર, મહિલા અને બાળ વિકાસની કચેરી,');
    expect(html).toContain('વહાલી દીકરી યોજના');
    expect(html).toContain('લાભાર્થી દીકરીનો<br/>તાજેતરનો<br/>પાસપોર્ટ સાઈઝનો<br/>ફોટો');
    expect(html).toContain('વાલી/ગાર્ડિયનનું નામ');
    expect(html).toContain('ટીક કરવુ');
    expect(html).toContain('વિમા કવચ');
    expect(html).toContain('(અરજ કરનારની સહી)');
    expect(html).toContain('અનાથાલય/ સ્વૈચ્છિક સંસ્થા તરફથી અરજીના કિસ્સામાં');
    expect(html).toContain('અનુસૂચિ -૨');
    expect(html).toContain('તદ્ઉપરાંત');
    expect(html).toContain('રજું');
    expect(html).toContain('દીકરીના પિતા/વાલીની સહી');
    expect(html).toContain('દીકરીના માતાની સહી');
    // Fixed OCR misreads must not appear
    expect(html).not.toContain('ગાડડયન');
    expect(html).not.toContain('નોંઘણી');
    expect(html).not.toContain('ગાયિન');
  });

  it('syncs parents, income, and dates to Annexure-2 without forcing child row 1 auto-fill', () => {
    expect(formatAadhaarGrouped('000011112222')).toBe('0000 1111 2222');
    expect(formatDateDDMMYYYY('2024-06-15')).toBe('15/06/2024');
    expect(formatIndianAmount('120000')).toBe('1,20,000');
    expect(resolveSignerName({ father_name: 'પટેલ રમેશભાઈ' })).toBe('પટેલ રમેશભાઈ');
    expect(resolveDeclarationIncome({ special_case_annual_income: '95000' })).toBe('95,000');

    const filled = form.template({
      app_date: '2026-12-30',
      daughter_name: 'પટેલ પ્રિયાબેન રમેશભાઈ',
      daughter_dob: '2024-06-15',
      daughter_age: '2 વર્ષ',
      father_name: 'પટેલ રમેશભાઈ મગનભાઈ',
      father_dob: '1992-03-10',
      father_age: '34',
      mother_name: 'પટેલ રમાબેન રમેશભાઈ',
      mother_dob: '1995-07-20',
      mother_age: '31',
      district: 'ખેડા',
      taluka: 'ગળતેશ્વર',
      village: 'માધુપુર',
      joint_annual_income: '120000',
      caste_category: 'સા.શૈ.પ.વ.',
      main_earner: 'પિતા',
      gujarat_residence_type: 'વર્ષથી',
      gujarat_residence_years: '25',
      child_1_name: 'પટેલ કાવ્યાબેન રમેશભાઈ',
      child_1_gender: 'સ્ત્રી',
      child_1_dob: '2021-01-12',
      child_1_age: '5',
      child_2_name: 'પટેલ પ્રિયાબેન રમેશભાઈ',
      child_2_gender: 'સ્ત્રી',
      child_2_dob: '2024-06-15',
      child_2_age: '2',
    });

    expect(filled).toContain('vd-caste-sel');
    expect(filled).toContain('1,20,000');
    expect(filled).toContain('25 વર્ષથી');
    expect(filled).toContain('&#10003;');
    expect(filled).toContain('પટેલ કાવ્યાબેન રમેશભાઈ');
    expect(filled).toContain('15/06/2024');
  });

  it('escapes HTML safely across free-text fields', () => {
    const html = form.template({
      daughter_name: '<script>alert(1)</script>',
      fam_1_name: '<b>bad</b>',
    });
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<b>bad</b>');
    expect(html).toContain('&lt;script&gt;');
  });
});
