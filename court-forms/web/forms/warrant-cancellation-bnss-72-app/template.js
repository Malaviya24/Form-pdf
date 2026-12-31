import { clean, date, esc } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

export default function renderWarrantCancellationBnss72App(d = {}) {
  const mudatDate = date(d.mudat_date);
  const warrantDate = date(d.warrant_issue_date);
  const appDate = date(d.date);
  const year = clean(d.case_year);
  const reason = clean(d.absence_reason);

  return `
${COURT_STYLES}
<div class="ct-page">
  <div class="ct-court-line" style="margin-bottom:6px;">
    ${lineField(d.court_location, 100)} ના મહે. જ્યુડિશિયલ મેજિસ્ટ્રેટ ફર્સ્ટ ક્લાસ સાહેબની કોર્ટમાં,
    મુ. : ${lineField(d.court_place, 100)}
  </div>
  <div style="font-weight:600;margin-bottom:8px;">
    <div>ફોજદારી કેસ નં. : ${lineField(d.criminal_case_no, 85)} / ${year ? lineField(year, 55) : '20<span class="ct-blank" style="min-width:45px"></span>'}</div>
    <div>મુદ્દત તારીખ : ${lineField(mudatDate, 105)}</div>
  </div>
  <div class="ct-party-block" style="margin-bottom:8px;">
    <div class="ct-party-row">ફરિયાદી : ${lineField(d.complainant_name, 200)}</div>
    <div class="ct-vs">વિરુદ્ધ</div>
    <div class="ct-party-row">તહોમતદાર : ${lineField(d.accused_name, 220)}</div>
  </div>

  <div style="font-weight:700;margin-bottom:8px;">
    બાબત : ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ની કલમ ૭૨(૨) અન્વયે વોરંટ રદ કરવા બાબતની અરજી.
  </div>

  <div class="ct-body">
    <p class="ct-no-indent" style="font-weight:600;">અરજદાર – તહોમતદાર તરફે નામદાર કોર્ટ સમક્ષ સાદર અરજ છે કે,</p>
    <p class="ct-no-indent">
      (૧) સદરહુ કામ નામદાર કોર્ટ સમક્ષ ચાલી રહેલ છે અને તેની મુદત તા. ${lineField(mudatDate, 100)} ના રોજ રાખવામાં આવેલ હતી.
    </p>
    <p class="ct-no-indent">
      (૨) સદરહુ મુદતના રોજ અરજદાર તહોમતદાર અનિવાર્ય તથા સંજોગવશાત કારણોસર નામદાર કોર્ટ સમક્ષ હાજર રહી શકેલ ન હતા, જેના પરિણામે નામદાર કોર્ટ દ્વારા અરજદાર વિરુદ્ધ વોરંટ ઇશ્યૂ કરવાનો હુકમ કરવામાં આવેલ છે.
    </p>
    <p class="ct-no-indent">
      (૩) અરજદારની ગેરહાજરીનું વાસ્તવિક કારણ નીચે મુજબ છે :
      ${reason ? `<span class="ct-val">${esc(reason)}</span>` : '<span class="ct-blank" style="width:100%;margin-top:4px;"></span>'}
    </p>
    <p class="ct-no-indent">
      (૪) અરજદારની ગેરહાજરી જાણીજોઈને કે ઇરાદાપૂર્વકની નહોતી તેમજ નામદાર કોર્ટની કાર્યવાહીથી બચવાનો કે ન્યાયિક પ્રક્રિયામાં અવરોધ ઊભો કરવાનો કોઈ બદઇરાદો ન હતો.
    </p>
    <p class="ct-no-indent">
      (૫) આજ રોજ અરજદાર તહોમતદાર સ્વેચ્છાએ નામદાર કોર્ટ સમક્ષ હાજર થયેલ છે અને કોર્ટની કાયદેસરની તમામ સૂચનાઓ તથા શરતોનું પાલન કરવા તૈયાર છે.
    </p>
    <p class="ct-no-indent">
      (૬) ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ની કલમ ૭૨(૨) મુજબ વોરંટ ઇશ્યૂ કરનાર નામદાર કોર્ટને તે વોરંટ રદ કરવાની કાયદેસરની સત્તા પ્રાપ્ત છે.
    </p>
    <p class="ct-no-indent">
      (૭) નામદાર સુપ્રીમ કોર્ટ દ્વારા <em>Tarsem Lal v. Directorate of Enforcement, Jalandhar Zonal Office, 2024 INSC 434</em> ના ચુકાદાના ફકરા નં. ૧૭ અને ૧૮માં વોરંટ રદ કરવાની સત્તા તથા આરોપીના વર્તન અને નિયમિત હાજરીની બાંહેધરીના મહત્ત્વ અંગે સ્પષ્ટતા કરવામાં આવેલ છે.
    </p>
    <p class="ct-no-indent">
      (૮) અરજદાર નામદાર કોર્ટને ખાતરી તથા બાંહેધરી આપે છે કે હવેથી સદરહુ કામની દરેક મુદતના રોજ નિયમિત અને સમયસર હાજર રહેશે તથા નામદાર કોર્ટની પૂર્વ પરવાનગી વિના ગેરહાજર રહેશે નહીં.
    </p>
    <p class="ct-no-indent">
      (૯) અરજદાર કાયદાનું માન રાખનાર છે અને ન્યાયિક પ્રક્રિયામાં સંપૂર્ણ સહકાર આપવા તૈયાર છે. જેથી અરજદારની ગેરહાજરીનાં કારણો તથા સંજોગોને ધ્યાને લઈ ન્યાયના વિશાળ હિતમાં વોરંટ રદ કરવું ન્યાયોચિત છે.
    </p>
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      <p class="ct-no-indent" style="font-weight:700;margin-top:8px;margin-bottom:4px;">પ્રાર્થના</p>
      <p class="ct-no-indent">આથી નામદાર કોર્ટને નમ્ર પ્રાર્થના છે કે,</p>
      <p class="ct-no-indent">
        (અ) સદરહુ કામમાં અરજદાર તહોમતદાર વિરુદ્ધ તા. ${lineField(warrantDate, 100)} ના રોજ ઇશ્યૂ કરવામાં આવેલ વોરંટ ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ની કલમ ૭૨(૨) અન્વયે રદ કરવાનો હુકમ કરવા મહેરબાની કરશો.
      </p>
      <p class="ct-no-indent">(બ) અરજદારની ગેરહાજરીનાં કારણો ગ્રાહ્ય રાખી ભવિષ્યમાં નિયમિત હાજર રહેવાની બાંહેધરી સ્વીકારવા મહેરબાની કરશો.</p>
      <p class="ct-no-indent">(ક) ન્યાયના હિતમાં નામદાર કોર્ટને યોગ્ય અને વાજબી જણાય તેવો અન્ય હુકમ કરવા મહેરબાની કરશો.</p>
    </div>

    <div class="ct-footer" style="margin-top:22px;align-items:flex-end;">
      <div class="ct-place-date">
        <div>સ્થળ : ${lineField(d.place, 110)}</div>
        <div>તારીખ : ${lineField(appDate, 110)}</div>
      </div>
      <div class="ct-sign-box" style="text-align:center;min-width:225px;">
        <div style="height:52px;"></div>
        <div style="border-top:1px solid #000;padding-top:4px;">અરજદાર – તહોમતદારની સહી</div>
        <div style="height:52px;"></div>
        <div style="border-top:1px solid #000;padding-top:4px;">અરજદારના વકીલશ્રી</div>
      </div>
    </div>
  </div>
</div>
`;
}
