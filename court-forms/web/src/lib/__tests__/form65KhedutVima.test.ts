import { describe, expect, it } from 'vitest';
import { forms } from '../../../forms/registry.js';
import schema from '../../../forms/khedut-aksamat-vima-sahay/schema.js';
import template from '../../../forms/khedut-aksamat-vima-sahay/template.js';
import {
  CASE_TYPE_DEATH,
  CASE_TYPE_DISABILITY,
  getAssistanceAmount,
  parseHeirs,
} from '../../../forms/khedut-aksamat-vima-sahay/logic.js';
import { resolvePreviewCategory } from '../previewCategories';

const DEATH_DATA: Record<string, string> = {
  case_type: CASE_TYPE_DEATH,
  name: 'પટેલ રમેશભાઈ મગનભાઈ',
  applicant_age: '34',
  mobile: '9825012345',
  applicant_relation: 'પુત્ર',
  district: 'ખેડા',
  taluka: 'ગળતેશ્વર',
  village: 'માધુપુર',
  deceased_name: 'પટેલ મગનભાઈ હરિભાઈ',
  gender: 'પુરુષ',
  deceased_age: '62',
  marital_status: 'પરણિત',
  deceased_address: 'મુ. પો. માધુપુર, તા. ગળતેશ્વર, જિ. ખેડા',
  accident_date: '2026-03-12',
  death_date: '2026-03-15',
  police_reg_no: '120/2026',
  police_reg_date: '2026-03-12',
  heirs: JSON.stringify([
    { name: 'પટેલ રમેશભાઈ', age: '34', relation: 'પુત્ર' },
    { name: 'પટેલ રમાબેન', age: '58', relation: 'પત્ની' },
  ]),
  witness1_name: 'શાહ અંકિતભાઈ',
  witness1_address: 'માધુપુર, તા. ગળતેશ્વર',
  witness1_age: '40',
  witness2_name: 'દેસાઈ મહેશભાઈ',
  witness2_address: 'માધુપુર, તા. ગળતેશ્વર',
  witness2_age: '45',
  witness3_name: 'પરમાર દિનેશભાઈ',
  witness3_address: 'માધુપુર, તા. ગળતેશ્વર',
  witness3_age: '38',
  bank_name: 'State Bank of India',
  account_holder_name: 'RAMESHBHAI M PATEL',
  bank_account_no: '123456789012',
  bank_branch_name: 'Galteshwar Branch',
  bank_ifsc: 'sbin0001234',
  account_holder_aadhaar: '000011112222',
};

const DISABILITY_DATA: Record<string, string> = {
  ...DEATH_DATA,
  case_type: CASE_TYPE_DISABILITY,
  disability_details: 'જમણા પગમાં કાયમી અપંગતા',
  occupation: 'ખેતી',
};

describe('Form #65 — khedut-aksamat-vima-sahay (2-in-1, 6 pages)', () => {
  it('is registered as approved #65 with dynamic_table heirs and all date fields using calendar', () => {
    const entry = (forms as Record<string, any>)['khedut-aksamat-vima-sahay'];
    expect(entry).toBeDefined();
    expect(entry.formNumber).toBe(65);
    expect(entry.status).toBe('approved');
    expect(resolvePreviewCategory('khedut-aksamat-vima-sahay').slug).toBe('janseva');

    const byId = new Map<string, any>(schema.map((f: any) => [f.id, f]));
    expect(byId.get('case_type')?.type).toBe('radio_cards');
    expect(byId.get('heirs')?.type).toBe('dynamic_table');
    expect(byId.get('accident_date')?.type).toBe('date');
    expect(byId.get('death_date')?.type).toBe('date');
    expect(byId.get('police_reg_date')?.type).toBe('date');
  });

  it('switches assistance amounts cleanly between Death (4 lakh) and Disability (2 lakh)', () => {
    expect(getAssistanceAmount(DEATH_DATA)).toEqual({ digitsGu: '૪,૦૦,૦૦૦', wordsGu: 'ચાર લાખ' });
    expect(getAssistanceAmount(DISABILITY_DATA)).toEqual({ digitsGu: '૨,૦૦,૦૦૦', wordsGu: 'બે લાખ' });
    expect(parseHeirs(DEATH_DATA.heirs)).toHaveLength(2);
  });

  it('renders Death mode with heirs across P1, P2, P3 and ticks gender/marital status', () => {
    const html = template(DEATH_DATA);
    expect(html).toContain('રૂ ૪,૦૦,૦૦૦/-');
    expect(html).toContain('ચાર લાખ રૂપીયા પુરા');
    expect(html).toContain('પુરુષ(✔)');
    expect(html).toContain('પરણિત(✔)');
    expect(html).toContain('પટેલ રમાબેન');
    expect(html).toContain('ગુજરનાર અન્ય વારસદારોનું સંમતી પત્રક');
    expect(html).toContain('SBIN0001234');
    expect(html).toContain('12/03/2026');
    expect(html).toContain('15/03/2026');
    expect(html).toContain('/૨૦__');
    expect(html).not.toContain('/૨૦૨૩');
    expect(html).not.toContain('ઉંમર મૃત્યુ પામેલ');
  });

  it('renders Disability mode with 2 lakh, Nill heirs on P1, and omits P3 consent table', () => {
    const html = template(DISABILITY_DATA);
    expect(html).toContain('રૂ ૨,૦૦,૦૦૦/-');
    expect(html).toContain('બે લાખ રૂપીયા પુરા');
    expect(html).toContain('---- Nill ----');
    expect(html).toContain('જમણા પગમાં કાયમી અપંગતા');
    expect(html).not.toContain('ગુજરનાર અન્ય વારસદારોનું સંમતી પત્રક');
    expect(html).toContain('ગુજરનારનું નામ : <strong>-------</strong>');
  });

  it('escapes HTML safely and leaves no undefined/null on empty input', () => {
    const empty = template({});
    expect(empty).toContain('પરિશિષ્ટ-૨');
    expect(empty).toContain('પરિશિષ્ટ-૩');
    expect(empty).not.toContain('undefined');
    expect(empty).not.toContain('null');

    const xss = template({
      ...DEATH_DATA,
      name: '<script>alert(1)</script>',
      heirs: JSON.stringify([{ name: '<b>X</b>', age: '20', relation: 'પુત્ર' }]),
    });
    expect(xss).not.toContain('<script>');
    expect(xss).toContain('&lt;script&gt;');
    expect(xss).toContain('&lt;b&gt;X&lt;/b&gt;');
  });
});
