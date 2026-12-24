import { describe, expect, it } from 'vitest';
import { forms } from '../../../forms/registry.js';
import birthSchema from '../../../forms/delayed-birth-registration-court-app/schema.js';
import birthTemplate from '../../../forms/delayed-birth-registration-court-app/template.js';
import deathSchema from '../../../forms/delayed-death-registration-court-app/schema.js';
import deathTemplate from '../../../forms/delayed-death-registration-court-app/template.js';
import {
  extractYearGu,
  formatDateStr,
  isAreaGateComplete,
  resolvePanchRows,
  resolveRelation,
  resolveVariantTokens,
} from '../../../forms/_shared/delayedBirthDeath.js';
import { resolveDynamicSelectOptions } from '../gujaratLocations';
import { buildRandomHtmlFormData } from '../htmlFormDemoFill';
import { resolvePreviewCategory } from '../previewCategories';

const BASE_DATA: Record<string, string> = {
  area_type: 'ગામ',
  name: 'પટેલ રમેશભાઈ મગનભાઈ',
  applicant_age: '',
  mobile: '9825012345',
  applicant_relation: 'પુત્ર',
  district: 'ખેડા',
  taluka: 'ગળતેશ્વર',
  village: 'માધુપુર',
  event_date: '2019-06-15',
  person_name: 'પટેલ આરવ રમેશભાઈ',
  person_gender: 'પુરુષ',
  father_or_husband_name: 'પટેલ રમેશભાઈ મગનભાઈ',
  mother_name: 'પટેલ મીનાબેન રમેશભાઈ',
  cause_of_death: 'કુદરતી અવસાન',
  event_district: 'આણંદ',
  event_taluka: 'પેટલાદ',
  event_village: 'વાંસદ',
  app_number: '',
  date: '',
  witness_1_name: 'દેસાઈ કિશોરભાઈ હરિભાઈ',
  witness_1_age: '46',
  witness_1_occupation: 'ખેતી',
  witness_1_address: 'મુ. વાંસદ, તા. પેટલાદ, જિ. આણંદ',
  witness_2_name: 'શાહ ભરતભાઈ નટવરભાઈ',
  witness_2_age: '54',
  witness_2_occupation: 'વેપાર',
  witness_2_address: 'સ્ટેશન રોડ, વાંસદ, તા. પેટલાદ, જિ. આણંદ',
  panch_same_as_witness: '',
};

describe('Forms #60 & #62 — Split Delayed Birth & Death Registration Court Applications', () => {
  it('registers #60 (birth) and #62 (death) separately as approved with ONLY area_type gate', () => {
    const birth = (forms as Record<string, any>)['delayed-birth-registration-court-app'];
    const death = (forms as Record<string, any>)['delayed-death-registration-court-app'];

    expect(birth).toBeDefined();
    expect(birth.formNumber).toBe(60);
    expect(birth.status).toBe('approved');
    expect(birth.gateFields).toEqual(['area_type']);

    expect(death).toBeDefined();
    expect(death.formNumber).toBe(62);
    expect(death.status).toBe('approved');
    expect(death.gateFields).toEqual(['area_type']);

    expect(resolvePreviewCategory('delayed-birth-registration-court-app').slug).toBe('court-forms');
    expect(resolvePreviewCategory('delayed-death-registration-court-app').slug).toBe('court-forms');
  });

  it('keeps gate locked until area_type is selected', () => {
    expect(isAreaGateComplete({})).toBe(false);
    expect(isAreaGateComplete({ area_type: '' })).toBe(false);
    expect(isAreaGateComplete({ area_type: 'ગામ' })).toBe(true);
    expect(isAreaGateComplete({ area_type: 'નગરપાલિકા' })).toBe(true);
    expect(isAreaGateComplete({ area_type: 'મહાનગરપાલિકા' })).toBe(true);
  });

  it('separates birth-only vs death-only fields and keeps two independent cascading location pairs', () => {
    const bIds = new Set(birthSchema.map((f: any) => f.id));
    const dIds = new Set(deathSchema.map((f: any) => f.id));

    expect(bIds.has('record_type')).toBe(false);
    expect(dIds.has('record_type')).toBe(false);
    expect(bIds.has('mother_name')).toBe(true);
    expect(bIds.has('cause_of_death')).toBe(false);
    expect(dIds.has('cause_of_death')).toBe(true);
    expect(dIds.has('mother_name')).toBe(false);

    const byId = new Map<string, any>(birthSchema.map((f: any) => [f.id, f]));
    const applicantTalukas = resolveDynamicSelectOptions(byId.get('taluka')!, {
      district: 'ખેડા',
      event_district: 'સુરત',
    });
    const eventTalukas = resolveDynamicSelectOptions(byId.get('event_taluka')!, {
      district: 'ખેડા',
      event_district: 'સુરત',
    });
    expect(applicantTalukas.length).toBeGreaterThan(0);
    expect(eventTalukas.length).toBeGreaterThan(0);
    expect(applicantTalukas).not.toEqual(eventTalukas);
  });

  it('strips leftover ગામ/ગામના wording on ULB variants and toggles round seal properly', () => {
    for (const [rt, tpl] of [
      ['birth', birthTemplate],
      ['death', deathTemplate],
    ] as const) {
      const gaam = tpl({ ...BASE_DATA, area_type: 'ગામ' });
      expect(gaam).toContain('તલાટી કમ-મંત્રીશ્રી');
      expect(gaam).not.toContain('રાઉન્ડ');
      expect(gaam).toContain('મામલતદાર સાહેબશ્રી');
      expect(gaam).toContain('વાંસદ, તા. પેટલાદ, જિ. આણંદ'); // P1 (3) uses event place
      expect(gaam).toContain('/૨૦__'); // blank app_number uses /૨૦__
      expect(gaam).toContain('પુખ્ત'); // blank applicant_age fallback

      const np = tpl({ ...BASE_DATA, area_type: 'નગરપાલિકા', app_number: '112', date: '2026-12-24' });
      expect(np).toContain('ચીફ ઓફિસરશ્રી');
      expect(np).toContain('નગરપાલિકાના');
      expect(np).not.toContain('ગામના');
      expect(np).toContain('રાઉન્ડ');
      expect(np).toContain('સિક્કો');
      expect(np).toContain('મામલતદાર સાહેબશ્રી'); // P4 (2) strictly preserved
      expect(np).toContain('૧૧૨');
      expect(np).toContain('/૨૦૨૬');

      const mnp = tpl({ ...BASE_DATA, area_type: 'મહાનગરપાલિકા' });
      expect(mnp).toContain('તબીબી અધિકારીશ્રી (આરોગ્ય)');
      expect(mnp).toContain('મહાનગરપાલિકાના');
      expect(mnp).not.toContain('ગામના');
      expect(mnp).toContain('રાઉન્ડ');
      expect(mnp).toContain('મામલતદાર સાહેબશ્રી');
      expect(resolveVariantTokens(rt, { area_type: 'મહાનગરપાલિકા' }).show_round_seal).toBe(true);
    }

    // Death-specific checks (no LAC, no duplicated prayer, clean P5)
    const deathHtml = deathTemplate({ ...BASE_DATA, area_type: 'મહાનગરપાલિકા' });
    expect(deathHtml).toContain('મરણનું કારણ');
    expect(deathHtml).not.toContain('LAC ની નકલ');
    expect(deathHtml).not.toContain('ના ઓના child જે');
    expect(deathHtml).toContain('મરણ અંગેના આધાર પુરાવા');

    // Birth-specific checks (LAC present, no cause_of_death)
    const birthHtml = birthTemplate({ ...BASE_DATA, area_type: 'ગામ' });
    expect(birthHtml).toContain('LAC ની નકલ');
    expect(birthHtml).not.toContain('મરણનું કારણ');
  });

  it('handles સ્વયં phrasing smoothly, Panch mirroring, dates, and demo fill', () => {
    expect(resolveRelation({ applicant_relation: 'અન્ય', applicant_relation_custom: 'ભત્રીજો' })).toBe('ભત્રીજો');
    const selfBirth = birthTemplate({ ...BASE_DATA, applicant_relation: 'સ્વયં' });
    expect(selfBirth).not.toContain('અમારા સ્વયં નામે');
    expect(selfBirth).not.toContain('પોતાના પટેલ આરવ રમેશભાઈ ના જન્મની નોંધ');

    const mirrored = resolvePanchRows({ ...BASE_DATA, panch_same_as_witness: 'હા', panch_1_name: 'અલગ' });
    expect(mirrored[0].name).toBe(BASE_DATA.witness_1_name);
    expect(mirrored[1].name).toBe(BASE_DATA.witness_2_name);

    const blankPanch = resolvePanchRows({ ...BASE_DATA, panch_same_as_witness: '' });
    expect(blankPanch[0].name).toBe('');

    expect(formatDateStr('2026-04-09')).toBe('૦૯/૦૪/૨૦૨૬');
    expect(extractYearGu('2026-04-09')).toBe('૨૦૨૬');
    expect(extractYearGu('')).toBe('૨૦__');

    const demo = buildRandomHtmlFormData(birthSchema);
    expect(['ગામ', 'નગરપાલિકા', 'મહાનગરપાલિકા']).toContain(demo.area_type);
  });
});
