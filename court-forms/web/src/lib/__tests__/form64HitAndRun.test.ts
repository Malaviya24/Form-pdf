import { describe, expect, it } from 'vitest';
import { forms } from '../../../forms/registry.js';
import schema from '../../../forms/hit-and-run-compensation-app/schema.js';
import template from '../../../forms/hit-and-run-compensation-app/template.js';
import {
  CASE_TYPE_DEATH,
  CASE_TYPE_INJURY,
  resolveVictimAddress,
} from '../../../forms/hit-and-run-compensation-app/logic.js';
import { resolveDynamicSelectOptions } from '../gujaratLocations';
import { resolvePreviewCategory } from '../previewCategories';

const DEATH_DATA: Record<string, string> = {
  case_type: CASE_TYPE_DEATH,
  name: 'પટેલ રમેશભાઈ મગનભાઈ',
  aadhaar_no: '000011112222',
  applicant_relation: 'પુત્ર',
  district: 'ગાંધીનગર',
  taluka: 'ગાંધીનગર',
  village: 'સેક્ટર-૨૧',
  area: 'નવી વસાહત',
  victim_name: 'પટેલ મગનભાઈ હરિભાઈ',
  victim_gender: 'પુરુષ',
  victim_age: '58',
  victim_dob: '15/06/1968',
  victim_occupation: 'ખેતી',
  victim_guardian_name: 'પટેલ હરિભાઈ',
  same_address_as_applicant: '',
  victim_district: 'ખેડા',
  victim_taluka: 'ગળતેશ્વર',
  victim_village: 'માધુપુર',
  victim_area: 'શાંતિનગર',
  accident_place: 'હાઈવે રોડ ચાર રસ્તા',
  accident_date: '25/03/2026',
  accident_time: 'સવારે 10:30 વાગ્યે',
  police_station: 'ગળતેશ્વર પોલીસ સ્ટેશન',
  hospital_name: 'સિવિલ હોસ્પિટલ',
  hospital_address: 'સ્ટેશન રોડ, નડિયાદ',
  other_info: 'FIR નકલ સામેલ છે',
  bank_name: 'State Bank of India',
  bank_account_no: '123456789012',
  bank_ifsc: 'sbin0001234',
};

const INJURY_DATA: Record<string, string> = {
  case_type: CASE_TYPE_INJURY,
  victim_name: 'શાહ અંકિતભાઈ ચીમનલાલ',
  victim_gender: 'પુરુષ',
  victim_age: '34',
  victim_dob: '01/02/1992',
  victim_occupation: 'વેપાર',
  aadhaar_no: '111122223333',
  victim_guardian_name: 'શાહ ચીમનલાલ',
  victim_district: 'અમરેલી',
  victim_taluka: 'ખાંભા',
  victim_village: 'આનંદપુર',
  victim_area: 'નવી વસાહત',
  accident_place: 'બજાર રોડ',
  accident_date: '14/04/2026',
  accident_time: 'સાંજે 06:00 વાગ્યે',
  injury_type: 'પગમાં ફ્રેક્ચર',
  police_station: 'ખાંભા પોલીસ સ્ટેશન',
  hospital_name: 'શ્રી શાંતિ હોસ્પિટલ',
  hospital_address: 'રાજકોટ રોડ, અમરેલી',
  hospital_bill_details: 'હોસ્પિટલની બિલની વિગત સામેલ છે',
  other_info: 'મેડિકલ સર્ટિફિકેટ સામેલ છે',
  bank_name: 'Bank of Baroda',
  bank_account_no: '987654321098',
  bank_ifsc: 'barb0amreli',
};

describe('Form #64 — hit-and-run-compensation-app (2-in-1)', () => {
  it('is registered as approved #64 with 12-col section grids and mapped to janseva', () => {
    const entry = (forms as Record<string, any>)['hit-and-run-compensation-app'];
    expect(entry).toBeDefined();
    expect(entry.formNumber).toBe(64);
    expect(entry.status).toBe('approved');
    expect(entry.sectionGridCols?.['ગુજરનારની વિગત']).toBe(12);
    expect(entry.sectionGridCols?.['ઈજાગ્રસ્તની વિગત']).toBe(12);
    expect(resolvePreviewCategory('hit-and-run-compensation-app').slug).toBe('janseva');
  });

  it('uses two independent cascading district/taluka pairs and inline same-address checkbox', () => {
    const byId = new Map<string, any>(schema.map((f: any) => [f.id, f]));
    expect(byId.get('case_type')?.type).toBe('radio_cards');
    expect(byId.get('case_type')?.defaultValue).toBe(CASE_TYPE_DEATH);
    expect(byId.get('victim_dob')?.type).toBe('date');
    expect(byId.get('accident_date')?.type).toBe('date');
    expect(byId.get('same_address_as_applicant')?.isInlineOrangeCheckbox).toBe(true);
    expect(byId.get('victim_district')?.dependsOn).toBeUndefined();
    expect(byId.get('victim_taluka')?.dependsOn).toBe('victim_district');
    expect(byId.get('taluka')?.dependsOn).toBe('district');

    // Visibility rules
    expect(byId.get('victim_district').visibleFn({ case_type: CASE_TYPE_DEATH, same_address_as_applicant: '' })).toBe(true);
    expect(byId.get('victim_district').visibleFn({ case_type: CASE_TYPE_DEATH, same_address_as_applicant: 'હા' })).toBe(false);
    expect(byId.get('victim_district').visibleFn({ case_type: CASE_TYPE_INJURY, same_address_as_applicant: 'હા' })).toBe(true);

    // Cascading options
    const amreliTalukas = resolveDynamicSelectOptions(byId.get('victim_taluka')!, { victim_district: 'અમરેલી' });
    expect(amreliTalukas).toContain('ખાંભા');
  });

  it('copies applicant address when Death + same_address_as_applicant is checked', () => {
    const same = resolveVictimAddress({ ...DEATH_DATA, same_address_as_applicant: 'હા' });
    expect(same).toEqual({
      district: 'ગાંધીનગર',
      taluka: 'ગાંધીનગર',
      village: 'સેક્ટર-૨૧',
      area: 'નવી વસાહત',
    });
    const html = template({ ...DEATH_DATA, same_address_as_applicant: 'હા' });
    expect(html).toContain('નવી વસાહત મોજે.સેક્ટર-૨૧, તા.ગાંધીનગર, જી.ગાંધીનગર');
  });

  it('fixes Form-II row 1 (victim, not applicant) and row 4 (hospital, not police station)', () => {
    const deathHtml = template(DEATH_DATA);
    const f2Idx = deathHtml.indexOf('ફોર્મ-II');
    const f2Part = deathHtml.slice(f2Idx, deathHtml.indexOf('ફોર્મ ૪'));

    // Row 1 must show victim (પટેલ મગનભાઈ હરિભાઈ), NOT applicant (પટેલ રમેશભાઈ મગનભાઈ)
    const row1 = f2Part.slice(f2Part.indexOf('>1.<'), f2Part.indexOf('>2.<'));
    expect(row1).toContain('પટેલ મગનભાઈ હરિભાઈ');
    expect(row1).toContain('માધુપુર');
    expect(row1).not.toContain('પટેલ રમેશભાઈ મગનભાઈ');

    // Row 4 must show hospital, NOT police station
    const row4 = f2Part.slice(f2Part.indexOf('>4.<'), f2Part.indexOf('>5.<'));
    expect(row4).toContain('સિવિલ હોસ્પિટલ, સ્ટેશન રોડ, નડિયાદ');
    expect(row4).not.toContain('ગળતેશ્વર પોલીસ સ્ટેશન');

    // IFSC uppercased
    expect(deathHtml).toContain('SBIN0001234');
    // Death mode P1 row 14 says મરણ થયેલ છે
    expect(deathHtml).toContain('મરણ થયેલ છે');
  });

  it('renders Injury mode cleanly with self claimant, injury type, and bill details', () => {
    const injuryHtml = template(INJURY_DATA);
    expect(injuryHtml).toContain('પગમાં ફ્રેક્ચર');
    expect(injuryHtml).toContain('હોસ્પિટલની બિલની વિગત સામેલ છે');
    expect(injuryHtml).toContain('BARB0AMRELI');
    expect(injuryHtml).toContain('શ્રી શાંતિ હોસ્પિટલ, રાજકોટ રોડ, અમરેલી');
    const f2Part = injuryHtml.slice(injuryHtml.indexOf('ફોર્મ-II'), injuryHtml.indexOf('ફોર્મ ૪'));
    const row4 = f2Part.slice(f2Part.indexOf('>4.<'), f2Part.indexOf('>5.<'));
    expect(row4).toContain('શ્રી શાંતિ હોસ્પિટલ, રાજકોટ રોડ, અમરેલી');
    expect(row4).not.toContain('ખાંભા પોલીસ સ્ટેશન');
  });

  it('escapes HTML safely and leaves no undefined/null on empty input', () => {
    const empty = template({});
    expect(empty).toContain('ફોર્મ-૧');
    expect(empty).toContain('ફોર્મ-II');
    expect(empty).toContain('ફોર્મ ૪');
    expect(empty).not.toContain('undefined');
    expect(empty).not.toContain('null');

    const xss = template({ ...DEATH_DATA, victim_name: '<script>alert(1)</script>' });
    expect(xss).not.toContain('<script>');
    expect(xss).toContain('&lt;script&gt;');
  });
});
