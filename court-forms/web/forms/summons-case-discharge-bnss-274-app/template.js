import { clean, date, esc } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

const GUJ_NUMS = ['૧', '૨', '૩', '૪', '૫'];

export default function renderSummonsCaseDischargeBnss274App(d = {}) {
  const allegationDate = date(d.allegation_date);
  const appearanceDate = date(d.appearance_date);
  const appDate = date(d.date);
  const year = clean(d.case_year);
  const extra = clean(d.extra_grounds);
  const condDetails = clean(d.limitation_or_condition_details);

  const yearDisplay = year
    ? lineField(year, 55)
    : `૨૦<span class="ct-blank" style="min-width:45px"></span>`;

  const grounds = [];
  if (d.ground_1 !== false && d.ground_1 !== 'false') {
    grounds.push('ફરિયાદ કે પોલીસ અહેવાલમાં જણાવેલી હકીકત સાચી માની લેવામાં આવે તો પણ કોઈ ગુનો બનતો નથી.');
  }
  if (d.ground_2 !== false && d.ground_2 !== 'false') {
    grounds.push('અરજદારની કોઈ ચોક્કસ ભૂમિકા દર્શાવેલ નથી.');
  }
  if (d.ground_3 !== false && d.ground_3 !== 'false') {
    grounds.push('રજૂ થયેલા દસ્તાવેજોમાં આક્ષેપને ટેકો આપતો કોઈ પુરાવો નથી.');
  }
  if (d.ground_4 !== false && d.ground_4 !== 'false') {
    const detailHtml = condDetails
      ? `<span class="ct-val">${esc(condDetails)}</span>`
      : '<span class="ct-blank" style="min-width:210px"></span>';
    grounds.push(`કાયદા મુજબની જરૂરી શરત કે સમયમર્યાદાનું પાલન થયેલ નથી : ${detailHtml}.`);
  }
  if (extra) {
    grounds.push(esc(extra));
  }

  return `
${COURT_STYLES}
<div class="ct-page">
  <div class="ct-court-line" style="margin-bottom:6px;">
    ${lineField(d.court_location, 100)} ના મહેરબાન જ્યુડિશિયલ મેજિસ્ટ્રેટ (ફર્સ્ટ ક્લાસ) સાહેબની કોર્ટમાં,
    મુ. ${lineField(d.court_place, 100)}
  </div>
  <div style="font-weight:600;margin-bottom:8px;">
    <div>ફોજદારી કેસ નં. ${lineField(d.criminal_case_no, 85)} / ${yearDisplay}</div>
  </div>
  <div class="ct-party-block" style="margin-bottom:8px;">
    <div class="ct-party-row">ફરિયાદી : ${lineField(d.complainant_name, 200)}</div>
    <div class="ct-vs">વિરુદ્ધ</div>
    <div class="ct-party-row">
      આરોપી / અરજદાર : નામ ${lineField(d.accused_name, 190)}, ઉંમર ${lineField(d.accused_age, 42)},
      ધંધો ${lineField(d.accused_occupation, 95)}, રહે. ${lineField(d.accused_address, 220)}
    </div>
    <div style="margin-top:4px;font-weight:600;">ગુનાની કલમો : ${lineField(d.applied_sections, 210)}</div>
  </div>

  <div style="font-weight:700;margin-bottom:8px;">
    વિષય : BNSS, ૨૦૨૩ ની કલમ ૨૭૪ ના પરંતુક હેઠળ આક્ષેપ પાયાવિહોણો હોવાથી આરોપીને મુક્ત (ડિસ્ચાર્જ) કરવાની અરજી
  </div>

  <div class="ct-body">
    <p class="ct-no-indent" style="font-weight:600;">માનપૂર્વક અરજ કે,</p>
    <p class="ct-no-indent" style="font-weight:700;margin-bottom:4px;">ટૂંક હકીકત</p>
    <p class="ct-no-indent">
      ૧. ફરિયાદ પક્ષનો આક્ષેપ ટૂંકમાં એવો છે કે તા. ${lineField(allegationDate, 95)} ના રોજ
      ${lineField(d.allegation_facts, 260)}.
    </p>
    <p class="ct-no-indent">
      ૨. અરજદાર આ કેસમાં તા. ${lineField(appearanceDate, 95)} ના રોજ નામદાર કોર્ટમાં હાજર થયેલ છે અને ગુનાની વિગત અંગે પોતાનો બચાવ રજૂ કરે છે.
    </p>

    <p class="ct-no-indent" style="font-weight:700;margin-top:8px;margin-bottom:4px;">મુક્ત કરવાનાં કારણો</p>
    ${grounds
      .map((htmlTxt, idx) => `<p class="ct-no-indent">${GUJ_NUMS[idx] || idx + 1}. ${htmlTxt}</p>`)
      .join('\n    ')}
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      <p class="ct-no-indent" style="font-weight:700;margin-top:8px;margin-bottom:4px;">પ્રાર્થના</p>
      <p class="ct-no-indent">(ક) આક્ષેપ પાયાવિહોણો ગણી, કારણો લેખિતમાં નોંધી, અરજદારને BNSS કલમ ૨૭૪ ના પરંતુક હેઠળ મુક્ત કરવા હુકમ કરશો.</p>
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
