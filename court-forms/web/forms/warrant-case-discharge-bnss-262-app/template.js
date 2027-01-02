import { clean, date, esc } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

const GUJ_NUMS = ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮'];

const GROUNDS = [
  ['ground_1', 'અરજદાર નિર્દોષ છે અને તેમને ખોટી રીતે સંડોવવામાં આવેલ છે.'],
  ['ground_2', 'ચાર્જશીટ અને તેની સાથેના દસ્તાવેજો સાચા માની લેવામાં આવે તો પણ અરજદાર સામે ગુનાનાં આવશ્યક તત્ત્વો પ્રથમદર્શનીય રીતે બનતાં નથી.'],
  ['ground_3', 'FIRમાં અરજદારનું નામ નથી / અરજદારની કોઈ ચોક્કસ ભૂમિકા દર્શાવેલ નથી.'],
  ['ground_4', 'સાક્ષીઓનાં નિવેદનોમાં અરજદાર વિરુદ્ધ કોઈ નક્કર પુરાવો નથી.'],
  ['ground_5', 'અરજદાર પાસેથી કોઈ વાંધાજનક વસ્તુ કે મુદ્દામાલ કબજે થયેલ નથી.'],
  ['ground_6', 'આ તકરાર મૂળભૂત રીતે દીવાની પ્રકારની છે અને તેને ફોજદારી સ્વરૂપ આપવામાં આવેલ છે.'],
  ['ground_7', 'આમ, અરજદાર સામેનો આક્ષેપ પાયા વગરનો હોવાથી તહોમતનામું ઘડવા પૂરતું કારણ નથી.'],
];

export default function renderWarrantCaseDischargeBnss262App(d = {}) {
  const incidentDate = date(d.incident_date);
  const copyDate = date(d.chargesheet_copy_date);
  const appDate = date(d.date);
  const year = clean(d.case_year);
  const compName = clean(d.complainant_name) || 'ગુજરાત સરકાર';
  const extra = clean(d.extra_grounds);

  const selectedGrounds = GROUNDS.filter(([key]) => d[key] !== false && d[key] !== 'false').map(
    ([, text]) => text,
  );
  if (extra) selectedGrounds.push(extra);

  const yearDisplay = year
    ? lineField(year, 55)
    : `૨૦<span class="ct-blank" style="min-width:45px"></span>`;

  return `
${COURT_STYLES}
<div class="ct-page">
  <div class="ct-court-line" style="margin-bottom:6px;">
    ${lineField(d.court_location, 100)} ના મહે. જ્યુડિશિયલ મેજિસ્ટ્રેટ (ફર્સ્ટ ક્લાસ) સાહેબની કોર્ટમાં,
    મુ. ${lineField(d.court_place, 100)}
  </div>
  <div style="font-weight:600;margin-bottom:8px;">
    <div>ફોજદારી કેસ નં. ${lineField(d.criminal_case_no, 85)} / ${yearDisplay}</div>
  </div>
  <div class="ct-party-block" style="margin-bottom:8px;">
    <div class="ct-party-row">ફરિયાદી : ${lineField(compName, 200)}</div>
    <div class="ct-vs">વિરુદ્ધ</div>
    <div class="ct-party-row">
      આરોપી / અરજદાર : નામ ${lineField(d.accused_name, 190)}, ઉંમર ${lineField(d.accused_age, 42)},
      ધંધો ${lineField(d.accused_occupation, 95)}, રહે. ${lineField(d.accused_address, 220)}
    </div>
    <div style="margin-top:4px;font-weight:600;">
      પોલીસ સ્ટેશન : ${lineField(d.police_station_name, 130)} &nbsp;·&nbsp;
      FIR નં. : ${lineField(d.fir_no, 115)} &nbsp;·&nbsp;
      ગુનાની કલમો : ${lineField(d.applied_sections, 145)}
    </div>
  </div>

  <div style="font-weight:700;margin-bottom:8px;">
    વિષય : BNSS, ૨૦૨૩ની કલમ ૨૬૨ હેઠળ આરોપીને બિનતહોમત છોડી મૂકવા (ડિસ્ચાર્જ) અરજી
  </div>

  <div class="ct-body">
    <p class="ct-no-indent" style="font-weight:600;">માનપૂર્વક અરજ કે,</p>
    <p class="ct-no-indent" style="font-weight:700;margin-bottom:4px;">કેસની ટૂંક હકીકત</p>
    <p class="ct-no-indent">
      ૧. ફરિયાદ પક્ષનો કેસ ટૂંકમાં એવો છે કે તા. ${lineField(incidentDate, 95)} ના રોજ
      ${lineField(d.incident_facts, 260)}.
    </p>
    <p class="ct-no-indent">
      ૨. તપાસ બાદ પોલીસે અરજદાર વિરુદ્ધ ચાર્જશીટ રજૂ કરેલ છે. અરજદારને તેની નકલો તા. ${lineField(copyDate, 95)} ના રોજ મળેલ છે.
      આ અરજી તે તારીખથી ૬૦ દિવસની અંદર કરવામાં આવે છે.
    </p>

    <p class="ct-no-indent" style="font-weight:700;margin-top:8px;margin-bottom:4px;">ડિસ્ચાર્જનાં કારણો</p>
    ${selectedGrounds
      .map((txt, idx) => `<p class="ct-no-indent">${GUJ_NUMS[idx] || idx + 1}. ${esc(txt)}</p>`)
      .join('\n    ')}
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      <p class="ct-no-indent" style="font-weight:700;margin-top:8px;margin-bottom:4px;">પ્રાર્થના</p>
      <p class="ct-no-indent">ઉપરોક્ત હકીકતો ધ્યાને લઈ:</p>
      <p class="ct-no-indent">(ક) અરજદારને BNSS કલમ ૨૬૨ હેઠળ ઉપરોક્ત ગુનામાંથી બિનતહોમત છોડી મૂકવા હુકમ કરશો.</p>
      <p class="ct-no-indent">(ખ) ન્યાયના હિતમાં યોગ્ય લાગે તે અન્ય હુકમ કરશો.</p>
    </div>

    <div class="ct-footer" style="margin-top:22px;align-items:flex-end;">
      <div class="ct-place-date">
        <div>સ્થળ : ${lineField(d.place, 110)}</div>
        <div>તારીખ : ${lineField(appDate, 110)}</div>
      </div>
      <div class="ct-sign-box" style="text-align:center;min-width:235px;">
        <div style="height:52px;"></div>
        <div style="border-top:1px solid #000;padding-top:4px;">અરજદાર / આરોપીની સહી</div>
        <div style="height:52px;"></div>
        <div style="border-top:1px solid #000;padding-top:4px;">અરજદારના એડવોકેટની સહી</div>
      </div>
    </div>
  </div>
</div>
`;
}
