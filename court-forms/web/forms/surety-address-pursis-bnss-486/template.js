import { clean, date, esc } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

export default function renderSuretyAddressPursis(d = {}) {
  const mudatDate = date(d.mudat_date);
  const appDate = date(d.date);
  const otherDetails = clean(d.other_surety_details);

  return `
${COURT_STYLES}
<div class="ct-page">
  <div class="ct-court-line" style="margin-bottom:6px;">
    ${lineField(d.court_location, 100)} ના મહે. જ્યુડિશિયલ મેજિસ્ટ્રેટ ફર્સ્ટ ક્લાસ સાહેબની કોર્ટમાં,
    મુ. : ${lineField(d.court_place, 100)}
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:4px 16px;font-weight:600;margin-bottom:8px;">
    <div>કોર્ટ નં. :- ${lineField(d.court_no, 65)}</div>
    <div>પો.સ્ટે. :- ${lineField(d.police_station_name, 120)}</div>
    <div>ગુ.ર.નં. :- ${lineField(d.fir_no, 110)}</div>
    <div>ક્રિ.પ.અ.નં. :- ${lineField(d.cri_misc_app_no, 85)}</div>
    <div>મુદ્દત તા. :- ${lineField(mudatDate, 90)}</div>
  </div>
  <div class="ct-party-block" style="margin-bottom:8px;">
    <div class="ct-party-row">ફરિયાદી : ${lineField(d.complainant_name, 200)}</div>
    <div class="ct-vs">વિરુદ્ધ</div>
    <div class="ct-party-row">તહોમતદાર : ${lineField(d.accused_name, 220)}</div>
  </div>

  <div class="ct-title" style="margin:10px 0 12px 0;font-size:11.4pt;">
    બાબત :- જામીનદારના સરનામા અંગેની પુરસીસ.
  </div>

  <div class="ct-body">
    <p class="ct-no-indent" style="font-weight:600;">અમો તહોમતદારના જામીનદાર આ નામદાર કોર્ટ સમક્ષ આ પુરસીસ આપી જાહેર કરીએ છીએ કે :-</p>
    <p class="ct-no-indent">
      ૧. સદર કામના તહોમતદારના જામીનદાર તરીકે અમો નીચે દર્શાવેલ નામ તથા સરનામે કાયમી તથા કાયમ વાસ્તવિક વસવાટ ધરાવીએ છીએ.
    </p>
    <div style="margin:2px 0 8px 18px;line-height:1.85;">
      <div>જામીનદારનું પૂરું નામ : ${lineField(d.surety_name, 220)}</div>
      <div>રહેઠાણનું સરનામું : ${lineField(d.surety_address, 250)}</div>
      <div>તા. ${lineField(d.surety_taluka, 115)} &nbsp; જી. ${lineField(d.surety_district, 115)}</div>
    </div>
    <p class="ct-no-indent">
      ૨. સદરહુ સરનામું અમારું સાચું તથા કાયમી રહેઠાણનું સરનામું છે. નામદાર કોર્ટ તરફથી આ કામના અનુસંધાને કોઈપણ નોટિસ, સમન્સ કે અન્ય કાયદેસરની જાણ કરવામાં આવે તો તે ઉપરોક્ત સરનામે કરી શકાશે.
    </p>
    <p class="ct-no-indent">
      ૩. જો કોઈ અનિવાર્ય સંજોગોમાં કે અન્ય કોઈ કારણોસર અમો અમારા રહેઠાણનું સરનામું બદલીએ તો તેની લેખિત જાણ નામદાર કોર્ટને તેમજ તપાસ કરનાર અધિકારીશ્રીને સમયસર કરીશું તથા અમારા નવા રહેઠાણના સરનામાની વિગતો પણ લેખિતમાં રજૂ કરીશું.
    </p>
    <p class="ct-no-indent">
      ૪. સદર કામના તહોમતદારને નામદાર કોર્ટના હુકમ મુજબ હાજર રાખવાની તથા જામીન બોન્ડની શરતોનું પાલન કરવાની અમારી જવાબદારી સ્વીકારીએ છીએ.
    </p>
    ${
      otherDetails.length > 450
        ? `
    <p class="ct-no-indent">
      ૫. ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ની કલમ ૪૮૬ મુજબ અન્ય વ્યક્તિઓના જામીનદાર તરીકેની વિગતો નીચે મુજબ છે :
    </p>
    <div style="margin:2px 0 10px 18px;">
      <div class="ct-val" style="display:inline-block;">${esc(otherDetails)}</div>
    </div>
    `
        : ''
    }
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      ${
        otherDetails.length <= 450
          ? `
      <p class="ct-no-indent">
        ૫. ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ની કલમ ૪૮૬ મુજબ અન્ય વ્યક્તિઓના જામીનદાર તરીકેની વિગતો નીચે મુજબ છે :
      </p>
      <div style="margin:2px 0 10px 18px;">
        ${
          otherDetails
            ? `<div class="ct-val" style="display:inline-block;">${esc(otherDetails)}</div>`
            : `<div class="ct-blank" style="width:100%;"></div><div class="ct-blank" style="width:100%;margin-top:6px;"></div>`
        }
      </div>
      `
          : ''
      }
      <p class="ct-no-indent">
        આમ, સદરહુ પુરસીસની વિગતો અમારી જાણ તથા માન્યતા મુજબ સાચી અને ખરી છે. સદરહુ પુરસીસ નામદાર કોર્ટના રેકર્ડ ઉપર લઈ રાખવા અમારી નમ્ર વિનંતી છે.
      </p>
    </div>

    <div class="ct-footer" style="margin-top:22px;align-items:flex-start;">
      <div class="ct-place-date">
        <div>સ્થળ :- ${lineField(d.place, 110)}</div>
        <div>તારીખ :- ${lineField(appDate, 110)}</div>
        <div style="margin-top:18px;font-weight:700;">IDENTIFIED BY ME</div>
        <div style="height:52px;"></div>
        <div style="border-top:1px solid #000;padding-top:4px;min-width:200px;">વકીલશ્રીની સહી</div>
      </div>
      <div class="ct-sign-box" style="text-align:center;min-width:230px;">
        <div style="height:52px;"></div>
        <div style="border-top:1px solid #000;padding-top:4px;">જામીનદારની સહી</div>
        <div style="margin-top:10px;text-align:left;">જામીનદારનું નામ :- ${lineField(d.surety_name, 140)}</div>
      </div>
    </div>
  </div>
</div>
`;
}
