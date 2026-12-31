import { clean, date } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

export default function renderBailOrderCertifiedCopyApp(d = {}) {
  const rejDate = date(d.rejection_date);
  const appDate = date(d.date);
  const year = clean(d.app_year);
  const oppName = clean(d.opponent_name) || 'શ્રી સરકારશ્રી';

  const yearDisplay = (minW = 45) =>
    year ? lineField(year, minW + 10) : `૨૦<span class="ct-blank" style="min-width:${minW}px"></span>`;

  return `
${COURT_STYLES}
<div class="ct-page">
  <div class="ct-court-line" style="margin-bottom:6px;">
    ${lineField(d.court_location, 100)} ના મહે. જ્યુડિશિયલ મેજિસ્ટ્રેટ ફર્સ્ટ ક્લાસ સાહેબની કોર્ટમાં,
    મુ : ${lineField(d.court_place, 100)}
  </div>
  <div style="font-weight:600;margin-bottom:8px;">
    <div>ક્રિ. મી. અ. નં. ${lineField(d.cri_misc_app_no, 85)} / ${yearDisplay(45)}</div>
  </div>
  <div class="ct-party-block" style="margin-bottom:8px;">
    <div class="ct-party-row">અરજદાર : ${lineField(d.applicant_name, 220)}</div>
    <div class="ct-vs">વિરુદ્ધ</div>
    <div class="ct-party-row">સામાવાળા : ${lineField(oppName, 200)}</div>
  </div>

  <div style="font-weight:700;margin-bottom:8px;">
    બાબત : જામીન અરજી તથા તેના પર થયેલ હુકમની સહી-સિક્કાવાળી પ્રમાણિત નકલ તાત્કાલિક મેળવી આપવા બાબત.
  </div>

  <div class="ct-body">
    <p class="ct-no-indent" style="font-weight:700;margin-bottom:4px;">અરજદાર તરફે વિ.વ.શ્રીની નમ્ર અરજી :</p>
    <p class="ct-no-indent">
      સવિનય ઉપરોક્ત કામના અરજદાર તરફે નામદાર કોર્ટ સમક્ષ નમ્રતાપૂર્વક નીચે મુજબની અરજી કરવામાં આવે છે કે,
    </p>
    <p class="ct-no-indent">
      ૧. સદર કામના અરજદારની જામીન અરજી ક્રિ. મી. અ. નં. ${lineField(d.cri_misc_app_no, 85)} / ${yearDisplay(45)}
      નામદાર કોર્ટ સમક્ષ દાખલ કરવામાં આવેલ હતી.
    </p>
    <p class="ct-no-indent">
      ૨. સદર જામીન અરજી નામદાર કોર્ટ ${lineField(d.rejection_court_name, 165)} દ્વારા તારીખ
      ${lineField(rejDate, 95)} ના રોજ નામંજૂર કરવામાં આવેલ છે.
    </p>
    <p class="ct-no-indent">
      ૩. સદરહુ હુકમ વિરુદ્ધ નામદાર ${lineField(d.higher_court_name, 175)} સમક્ષ જામીન મેળવવા માટેની અરજી કરવાની હોય,
      અરજદારને સદર જામીન અરજી તથા તેના પર થયેલ હુકમની સહી-સિક્કાવાળી પ્રમાણિત નકલની તાત્કાલિક જરૂરિયાત છે.
    </p>
    <p class="ct-no-indent">
      ૪. અરજદારના વ્યક્તિગત સ્વાતંત્ર્યનો પ્રશ્ન સંકળાયેલો હોવાથી તથા નામદાર ગુજરાત હાઇકોર્ટ સમક્ષ કાયદેસરની કાર્યવાહી
      કરવાની હોવાથી સદર નકલો તાત્કાલિક મેળવવી જરૂરી છે.
    </p>
    <p class="ct-no-indent">
      ૫. ગુજરાત ક્રિમિનલ મેન્યુઅલ, ૧૯૭૭ના નિયમ ૩૭૭ મુજબ કાર્યવાહીના પક્ષકારને નિયત કોર્ટ ફી ભરીને અરજી, હુકમ તથા
      રેકર્ડ પરના અન્ય દસ્તાવેજોની પ્રમાણિત નકલ મેળવવાનો અધિકાર છે.
    </p>
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      <p class="ct-no-indent" style="font-weight:700;margin-top:8px;margin-bottom:4px;">આથી નામદાર કોર્ટને નમ્ર પ્રાર્થના કે,</p>
      <p class="ct-no-indent">
        (અ) ઉપરોક્ત જામીન અરજી ક્રિ. મી. અ. નં. ${lineField(d.cri_misc_app_no, 75)} / ${yearDisplay(40)}
        તથા તેના પર તારીખ ${lineField(rejDate, 95)} ના રોજ થયેલ નામંજૂરીના હુકમની સહી-સિક્કાવાળી પ્રમાણિત નકલ
        તાત્કાલિક કાઢી આપવા હુકમ કરવા વિનંતી.
      </p>
      <p class="ct-no-indent">(બ) ન્યાયના હિતમાં યોગ્ય જણાય તેવો અન્ય હુકમ કરવા વિનંતી.</p>
      <p class="ct-no-indent">આ સાથે નિયત નકલ ફી પેટે રૂ. ${lineField(d.copy_fee_amount, 70)}/- જમા કરાવેલ છે.</p>
    </div>

    <div class="ct-footer" style="margin-top:22px;align-items:flex-end;">
      <div class="ct-place-date">
        <div>સ્થળ : ${lineField(d.place, 110)}</div>
        <div>તારીખ : ${lineField(appDate, 110)}</div>
      </div>
      <div class="ct-sign-box" style="text-align:center;min-width:225px;">
        <div style="height:52px;"></div>
        <div style="border-top:1px solid #000;padding-top:4px;">અરજદાર તરફે વકીલશ્રીની સહી</div>
      </div>
    </div>
  </div>
</div>
`;
}
