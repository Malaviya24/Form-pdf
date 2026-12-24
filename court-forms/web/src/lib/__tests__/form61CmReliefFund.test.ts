import { describe, expect, it } from 'vitest';
import { forms } from '../../../forms/registry.js';
import schema from '../../../forms/cm-relief-fund-medical-aid-app/schema.js';
import template from '../../../forms/cm-relief-fund-medical-aid-app/template.js';
import {
  formatAmountInr,
  formatDateStr,
  isApplicantPatient,
  resolvePatientName,
  resolveRelation,
  resolveSignerAge,
  shouldIncludeChecklist,
} from '../../../forms/cm-relief-fund-medical-aid-app/logic.js';
import { resolveDynamicSelectOptions } from '../gujaratLocations';
import { buildRandomHtmlFormData } from '../htmlFormDemoFill';
import { resolvePreviewCategory } from '../previewCategories';

const BASE_OTHER: Record<string, string> = {
  is_applicant_patient: '',
  include_checklist: 'હા',
  name: 'પટેલ રમેશભાઈ મગનભાઈ',
  mobile: '9825012345',
  applicant_relation: 'પિતા',
  applicant_age: '36',
  patient_name: 'પટેલ મગનભાઈ હરિભાઈ',
  patient_age: '62',
  aadhaar_no: '000011112222',
  ration_card_no: '123456789012',
  has_pmjay_card: 'હા',
  pmjay_card_no: 'PMJAY-TEST-001',
  district: 'ખેડા',
  taluka: 'ગળતેશ્વર',
  village: 'માધુપુર',
  hospital_name: 'શ્રી શાંતિ મલ્ટીસ્પેશિયાલિટી હોસ્પિટલ',
  hospital_contact: '07912345678',
  disease_name: 'હૃદય બાયપાસ ઓપરેશન',
  patient_status: 'સારવાર ચાલી રહી છે',
  admit_date: '2026-12-10',
  operation_date: '2026-12-28',
  discharge_date: '',
  estimated_cost: '250000',
  advance_amount: '50000',
  date: '2026-12-24',
};

describe('Form #61 — cm-relief-fund-medical-aid-app (2-in-1)', () => {
  it('is registered as approved #61 and mapped to janseva', () => {
    const entry = (forms as Record<string, any>)['cm-relief-fund-medical-aid-app'];
    expect(entry).toBeDefined();
    expect(entry.formNumber).toBe(61);
    expect(entry.status).toBe('approved');
    expect(resolvePreviewCategory('cm-relief-fund-medical-aid-app').slug).toBe('janseva');
  });

  it('uses shared field IDs with ONLY ONE top checkbox and proper conditional visibility', () => {
    const byId = new Map<string, any>(schema.map((f: any) => [f.id, f]));
    const topToggles = schema.filter((f: any) => f.isTopToggle);

    expect(topToggles.map((f: any) => f.id)).toEqual(['is_applicant_patient']);
    expect(byId.get('is_applicant_patient')?.defaultValue).toBe('');
    expect(byId.get('patient_name')?.showWhen).toEqual({ field: 'is_applicant_patient', notEquals: 'હા' });
    expect(byId.get('applicant_relation')?.showWhen).toEqual({ field: 'is_applicant_patient', notEquals: 'હા' });
    expect(byId.get('applicant_age')?.showWhen).toEqual({ field: 'is_applicant_patient', notEquals: 'હા' });
    expect(byId.get('pmjay_card_no')?.showWhen).toEqual({ field: 'has_pmjay_card', equals: 'હા' });

    // patient_age is Optional when self, Required when other
    expect(byId.get('patient_age')?.requiredFn({ is_applicant_patient: 'હા' })).toBe(false);
    expect(byId.get('patient_age')?.requiredFn({ is_applicant_patient: '' })).toBe(true);

    // Cascading district -> taluka
    const khedaTalukas = resolveDynamicSelectOptions(byId.get('taluka')!, { district: 'ખેડા' });
    const suratTalukas = resolveDynamicSelectOptions(byId.get('taluka')!, { district: 'સુરત' });
    expect(khedaTalukas.length).toBeGreaterThan(0);
    expect(suratTalukas.length).toBeGreaterThan(0);
    expect(khedaTalukas).not.toEqual(suratTalukas);
  });

  it('preserves clean self vs relative phrasing and signer age across P2/P4/P5', () => {
    const otherHtml = template(BASE_OTHER);
    expect(isApplicantPatient(BASE_OTHER)).toBe(false);
    expect(resolveSignerAge(BASE_OTHER)).toBe('36'); // applicant's age, NOT patient's 62!
    expect(otherHtml).toContain('મારા <span class="cm-val">પિતા</span> નામે');
    expect(otherHtml).toContain('ઉ.વ. આ. <span class="cm-val">૩૬</span>');
    expect(otherHtml).toContain('જિલ્લો <span class="cm-val">ખેડા</span>'); // P5 missing district FIXED!
    expect(otherHtml).not.toContain('ના રોજ હોસ્પિટલમાંથી રજા આપવામાં આવેલ છે.'); // no discharge_date!

    const selfData = { ...BASE_OTHER, is_applicant_patient: 'હા', patient_age: '' };
    const selfHtml = template(selfData);
    expect(resolveRelation(selfData)).toBe('પોતે');
    expect(resolvePatientName(selfData)).toBe(BASE_OTHER.name);
    expect(resolveSignerAge(selfData)).toBe('પુખ્ત');
    expect(selfHtml).toContain('મને (નામ');
    expect(selfHtml).toContain('મેં પોતે');
    expect(selfHtml).toContain('હું પોતે');
    expect(selfHtml).not.toContain('મારા પોતે');
    expect(selfHtml).not.toContain('પોતે/.../ પોતે');
  });

  it('aligns P2 and P5 to has_pmjay_card (હા vs ના) while keeping P4 verbatim', () => {
    const yesHtml = template({ ...BASE_OTHER, has_pmjay_card: 'હા' });
    expect(yesHtml).toContain('PMJAY યોજના હેઠળનું કાર્ડ ધરાવે છે. પરંતુ ઉપરોક્ત રોગ માટે સદર હોસ્પિટલમાં PMJAY કાર્ડની કેશલેશ સુવિધા નથી.');
    expect(yesHtml).toContain('સદર હોસ્પિટલમાં આ કાર્ડ ચાલતું નથી.');
    expect(yesHtml).toContain('એક પણ યોજનાનો લાભ અમોએ લીધેલ નથી.');

    const noHtml = template({ ...BASE_OTHER, has_pmjay_card: 'ના', pmjay_card_no: 'SHOULD_HIDE' });
    expect(noHtml).toContain('અમારું કુટુંબ PMJAY યોજના હેઠળનું કાર્ડ ધરાવતું નથી.');
    expect(noHtml).toContain('કાર્ડ ધરાવતા નથી.');
    expect(noHtml).toContain('આ કાર્ડ અમે ધરાવતા નથી.');
    expect(noHtml).not.toContain('SHOULD_HIDE');
    expect(noHtml).toContain('એક પણ યોજનાનો લાભ અમોએ લીધેલ નથી.');
  });

  it('avoids P2 status contradictions and gates discharge sentence on discharge_date', () => {
    const dischargedHtml = template({
      ...BASE_OTHER,
      patient_status: 'હોસ્પિટલમાંથી રજા આપવામાં આવેલ છે',
      discharge_date: '2026-12-20',
    });
    expect(dischargedHtml).not.toContain('હાલમાં દર્દી ઉપર જણાવેલ હોસ્પિટલમાં દાખલ છે');
    expect(dischargedHtml).toContain('ઉપર જણાવેલ હોસ્પિટલમાંથી દર્દીને રજા આપવામાં આવેલ છે.');
    expect(dischargedHtml).toContain('૨૦/૧૨/૨૦૨૬');
  });

  it('toggles Page 1 checklist cleanly via include_checklist', () => {
    expect(shouldIncludeChecklist({ include_checklist: 'હા' })).toBe(true);
    expect(shouldIncludeChecklist({ include_checklist: 'ના' })).toBe(false);
    expect(shouldIncludeChecklist({})).toBe(true);

    const withP1 = template({ ...BASE_OTHER, include_checklist: 'હા' });
    expect(withP1).toContain('cmo.gujarat.gov.in');
    expect((withP1.match(/class="cm-page/g) || []).length).toBe(6);

    const withoutP1 = template({ ...BASE_OTHER, include_checklist: 'ના' });
    expect(withoutP1).not.toContain('cmo.gujarat.gov.in');
    expect((withoutP1.match(/class="cm-page/g) || []).length).toBe(5);
  });

  it('formats dates and INR amounts and handles demo fill safely', () => {
    expect(formatDateStr('2026-12-24')).toBe('૨૪/૧૨/૨૦૨૬');
    expect(formatAmountInr('250000')).toBe('૨,૫૦,૦૦૦');

    const demo = buildRandomHtmlFormData(schema);
    expect(demo.aadhaar_no).toBe('000011112222');
    expect(demo.is_applicant_patient).toBe('');
  });
});
