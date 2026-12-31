import { clean, date, esc } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

export default function renderBailOperativeOrderByHandApp(d = {}) {
  const bailOrderDate = date(d.bail_order_date);
  const appDate = date(d.date);
  const year = clean(d.app_year);
  const bailAppNo = clean(d.bail_cri_misc_app_no) || clean(d.cri_misc_app_no);
  const bailYear = clean(d.bail_app_year) || year;
  const oppName = clean(d.opponent_name) || 'શ્રી સરકાર';
  const bailType = clean(d.bail_type);
  const bailTypeHtml = bailType
    ? `<span class="ct-val">${esc(bailType)}</span>`
    : 'કાયમી / આગોતરા';

  const yearDisplay = (yr, minW = 45) =>
    yr ? lineField(yr, minW + 10) : `20<span class="ct-blank" style="min-width:${minW}px"></span>`;

  return `
${COURT_STYLES}
<div class="ct-page">
  <div class="ct-court-line" style="margin-bottom:6px;">
    ${lineField(d.court_location, 100)} ના મહે. જ્યુડિશિયલ મેજિસ્ટ્રેટ ફર્સ્ટ ક્લાસ સાહેબની કોર્ટમાં,
    મુ : ${lineField(d.court_place, 100)}
  </div>
  <div style="font-weight:600;margin-bottom:8px;">
    <div>ક્રિ. મ. અ. નં. ${lineField(d.cri_misc_app_no, 80)} / ${yearDisplay(year, 45)}</div>
  </div>
  <div class="ct-party-block" style="margin-bottom:8px;">
    <div class="ct-party-row">અરજદાર / આરોપી : ${lineField(d.applicant_name, 220)}</div>
    <div class="ct-vs">વિરુદ્ધ</div>
    <div class="ct-party-row">સામાવાળા : ${lineField(oppName, 200)}</div>
  </div>

  <div style="font-weight:700;margin-bottom:8px;">
    બાબત :- ભારતીય નાગરિક સુરક્ષા સંહિતા, 2023ની કલમ 485 તથા 487(1) અન્વયે જામીનનો હુકમ-ઓપરેટિવ બીડો હાથોહાથ આપવા બાબતની અરજી.
  </div>

  <div class="ct-body">
    <p class="ct-no-indent" style="font-weight:600;">અમો અરજદારના એડવોકેટની આપ નામદાર કોર્ટને માનસહ નમ્ર અરજ છે કે,</p>
    <p class="ct-no-indent">
      સદર કામના અરજદારને આપ નામદાર સેશન્સ કોર્ટના વિદ્વાન ન્યાયાધીશશ્રી ${lineField(d.sessions_judge_name, 165)} સાહેબનાઓએ
      ક્રિ. મ. અ. નં. ${lineField(bailAppNo, 85)} / ${yearDisplay(bailYear, 45)} માં તારીખ
      ${lineField(bailOrderDate, 95)} ના રોજ શરતોને આધીન ${bailTypeHtml} જામીન ઉપર મુક્ત કરવાનો હુકમ ફરમાવેલ છે.
    </p>
    <p class="ct-no-indent">
      સદર જામીન હુકમનો અમલ કરાવવા તથા નામદાર કોર્ટ દ્વારા નિયત કરવામાં આવેલ સંબંધિત કોર્ટ / પોલીસ સ્ટેશન સમક્ષ
      જરૂરી કાર્યવાહી પૂર્ણ કરવા માટે હુકમ-ઓપરેટિવ બીડાની જરૂરિયાત છે.
    </p>
    <p class="ct-no-indent">
      ભારતીય નાગરિક સુરક્ષા સંહિતા, 2023ની કલમ 485 મુજબ આરોપી તથા જામીનદારના બોન્ડ અંગેની જોગવાઈ કરવામાં આવેલ છે
      તથા કલમ 487(1) મુજબ જામીન બોન્ડની કાર્યવાહી પૂર્ણ થયા બાદ મુક્તિ અંગેની જોગવાઈ કરવામાં આવેલ છે.
    </p>
    <p class="ct-no-indent">અરજદાર નામદાર કોર્ટ દ્વારા કરવામાં આવેલ હુકમની તમામ શરતોનું પાલન કરવા તૈયાર છે.</p>
    <p class="ct-no-indent">
      સદર જામીન હુકમનો સમયસર અમલ થઈ શકે તે હેતુસર હુકમ-ઓપરેટિવ બીડો અરજદારના અધિકૃત એડવોકેટશ્રીને
      હાથોહાથ આપવામાં આવે તેવી નમ્ર વિનંતી છે.
    </p>
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      <p class="ct-no-indent" style="font-weight:700;margin-top:8px;margin-bottom:4px;">તો નામદાર કોર્ટને નમ્ર પ્રાર્થના છે કે,</p>
      <p class="ct-no-indent">
        સદર અરજી મંજૂર કરી, સદર કામે તારીખ ${lineField(bailOrderDate, 95)} ના રોજ થયેલ જામીન હુકમનો
        હુકમ-ઓપરેટિવ બીડો નીચે સહી કરનાર અરજદારના એડવોકેટશ્રી ${lineField(d.advocate_name, 195)} ને
        હાથોહાથ આપવા હુકમ ફરમાવવા મહેરબાની કરશો.
      </p>
      <p class="ct-no-indent">તેમજ ન્યાયના હિતમાં નામદાર કોર્ટ યોગ્ય અને વાજબી માને તેવો અન્ય હુકમ કરવા વિનંતી.</p>
    </div>

    <div class="ct-footer" style="margin-top:22px;align-items:flex-end;">
      <div class="ct-place-date">
        <div>સ્થળ : ${lineField(d.place, 110)}</div>
        <div>તારીખ : ${lineField(appDate, 110)}</div>
      </div>
      <div class="ct-sign-box" style="text-align:center;min-width:210px;">
        <div style="font-weight:700;">અરજદારના એડવોકેટ</div>
        <div style="height:52px;"></div>
        <div>(સહી)</div>
      </div>
    </div>
  </div>
</div>
`;
}
