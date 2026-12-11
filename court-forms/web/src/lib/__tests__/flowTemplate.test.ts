import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compileFlowHtml, escapeHtml } from '../flowTemplate';

describe('flowTemplate client compiler', () => {
  it('escapes HTML and replaces every token across all 29 form flow templates cleanly', () => {
    expect(escapeHtml('A & B <test>')).toBe('A &amp; B &lt;test&gt;');

    const formsDir = join(process.cwd(), '..', 'templates', 'forms');
    const files = readdirSync(formsDir).filter((f) => f.endsWith('.html'));
    expect(files.length).toBe(29);

    for (const file of files) {
      const tpl = readFileSync(join(formsDir, file), 'utf8');
      const compiled = compileFlowHtml({
        templateHtml: tpl,
        values: {
          applicant_name: 'પટેલ રાજેશભાઈ',
          holder_name: 'પટેલ રાજેશભાઈ',
          card_holder_name: 'પટેલ રાજેશભાઈ',
          groom_name: 'પટેલ રાજેશભાઈ',
          husband_name: 'પટેલ રાજેશભાઈ',
          surname: 'પટેલ',
        },
        photoDataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk',
        hasPhotoBox: true,
        embedGoogleFonts: false,
      });

      expect(compiled, `Unresolved token left in ${file}`).not.toMatch(/\{\{[^}]+\}\}/);
      expect(compiled).toContain('.ans-dot');
    }

    const form3Tpl = readFileSync(join(formsDir, 'profession-tax-enrolment-form-3.html'), 'utf8');
    const form3Compiled = compileFlowHtml({
      templateHtml: form3Tpl,
      values: {
        applicant_name: 'મોહસીન વાય વહોરા',
        profession_trade_name: 'આરઝૂ ઇલેક્ટ્રિક સ્ટોર્સ',
        address_building: '1665',
        address_street: 'સેવાલીયા બજાર',
        address_local_body: 'પાલી ગ્રામ પંચાયત,',
        address_town_city: 'Sevaliya (Pali)',
        pin_code: '388245',
        address_taluka: 'ગળતેશ્વર',
        address_district: 'ખેડા',
        standing_period_date: '01/04/2010',
        annual_turnover: '250,000/-',
        factory_workers_count: '0',
        establishment_employees_count: '0',
        motor_vehicles_count: '0',
        coop_society_details: 'લાગુ પડતું નથી',
        employer1_name_address: '',
        employer1_monthly_salary: '',
        employer2_name_address: '',
        employer2_monthly_salary: '',
        total_multi_employer_salary: 'રૂ. ૦',
        total_other_places: '0',
        gst_sales_tax_no: '0',
        cst_sales_tax_no: '0',
        enrolment_cert_no: 'era..3631538',
        revision_grounds: 'પ્રોપરાઈટર',
        other_place_1: '',
        other_place_2: '',
        place: 'પાલી ગ્રામ પંચાયત',
        application_date: '11/12/2026',
      },
      photoDataUrl: null,
      hasPhotoBox: false,
      embedGoogleFonts: false,
    });
    expect(form3Compiled).toContain('FORM - 3');
    expect(form3Compiled).toContain('ધંધા રોજગાર વેરા પ્રમાણપત્ર અરજી');
    expect(form3Compiled).toContain('મોહસીન વાય વહોરા');
    expect(form3Compiled).not.toMatch(/\{\{[^}]+\}\}/);
  });
});
