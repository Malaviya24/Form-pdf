import { date } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

export default function renderSuretyAccusedNoPassportPursis(d = {}) {
  const mudatDate = date(d.mudat_date);
  const appDate = date(d.date);

  return `
${COURT_STYLES}
<div class="ct-page">
  <div class="ct-court-line" style="margin-bottom:6px;">
    ${lineField(d.court_location, 100)} ના મહે. જ્યુડિશિયલ મેજિસ્ટ્રેટ ફર્સ્ટ ક્લાસ સાહેબની કોર્ટમાં,
    મુ. : ${lineField(d.court_place, 100)}
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:4px 18px;font-weight:600;margin-bottom:10px;">
    <div>મુદ્દત તા. :- ${lineField(mudatDate, 95)}</div>
    <div>પો.સ્ટે. : ${lineField(d.police_station_name, 130)}</div>
    <div>ગુ.ર.નં. : ${lineField(d.fir_no, 120)}</div>
    <div>ક્રિ.પ.અ. નં. : ${lineField(d.cri_misc_app_no, 95)}</div>
  </div>
  <div class="ct-party-block" style="margin-bottom:10px;">
    <div class="ct-party-row">ફરિયાદી : ${lineField(d.complainant_name, 200)}</div>
    <div class="ct-vs">વિરુદ્ધ</div>
    <div class="ct-party-row">તહોમતદાર : ${lineField(d.accused_name, 220)}</div>
  </div>

  <div class="ct-title" style="margin:10px 0 14px 0;font-size:11.4pt;">
    બાબત :- તહોમતદારનો પાસપોર્ટ ન હોવા બાબતની પુરસીસ.
  </div>

  <div class="ct-body">
    <p class="ct-no-indent" style="font-weight:600;">આ કામના તહોમતદારના જામીનદાર તરફે આપ નામદાર કોર્ટ સમક્ષ આ પુરસીસ રજૂ કરી જાહેર કરીએ છીએ કે :-</p>
    <p class="ct-no-indent">
      ૧. સદર કામના તહોમતદાર શ્રી ${lineField(d.accused_name, 200)} ભારત દેશનો કે અન્ય કોઈ દેશનો પાસપોર્ટ ધરાવતા નથી.
    </p>
    <p class="ct-no-indent">
      ૨. સદર હકીકત નામદાર કોર્ટના રેકર્ડ ઉપર લાવવા સારુ આ પુરસીસ રજૂ કરવામાં આવે છે.
    </p>
    <p class="ct-no-indent">
      ૩. ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ની કલમ ૪૮૫(૧) તથા ૪૮૫(૨) મુજબ જામીનખતની શરતોનું પાલન કરવાનું રહે છે. તેમજ કલમ ૪૮૬ મુજબ જામીનદારે જરૂરી વિગતો અંગેની જાહેરાત કરવાની રહે છે.
    </p>
    <p class="ct-no-indent">
      ૪. સદર તહોમતદાર પાસે પાસપોર્ટ ન હોવાથી પાસપોર્ટની નકલ રજૂ કરી શકાય તેમ નથી. જેથી નામદાર કોર્ટ આ હકીકત ધ્યાને લઈ આ પુરસીસ રેકર્ડ ઉપર લેવા કૃપા કરે.
    </p>
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      <p class="ct-no-indent" style="font-weight:600;margin-top:10px;margin-bottom:4px;">જેથી નામદાર કોર્ટને નમ્ર પ્રાર્થના છે કે,</p>
      <p class="ct-no-indent">
        સદર પુરસીસ રેકર્ડ ઉપર લઈ, તહોમતદાર પાસે પાસપોર્ટ ન હોવાની હકીકત ધ્યાને લઈ, જામીનની શરતના અનુસંધાને યોગ્ય હુકમ કરવા વિનંતી.
      </p>
    </div>

    <div class="ct-footer" style="margin-top:26px;align-items:flex-start;">
      <div class="ct-place-date">
        <div>સ્થળ : ${lineField(d.place, 115)}</div>
        <div>તારીખ : ${lineField(appDate, 115)}</div>
      </div>
      <div class="ct-sign-box" style="text-align:center;min-width:235px;">
        <div style="height:52px;"></div>
        <div style="border-top:1px solid #000;padding-top:4px;">જામીનદારની સહી</div>
        <div style="margin-top:10px;text-align:left;">જામીનદારનું નામ : ${lineField(d.surety_name, 145)}</div>
        <div style="margin-top:14px;text-align:left;">મારફતે વકીલશ્રી : ${lineField(d.advocate_name, 145)}</div>
      </div>
    </div>
  </div>
</div>
`;
}
