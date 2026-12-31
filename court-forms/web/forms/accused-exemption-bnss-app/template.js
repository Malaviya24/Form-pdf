import { clean, date } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

export default function renderAccusedExemptionBnssApp(d = {}) {
  const mudatDate = date(d.mudat_date);
  const appDate = date(d.date);
  const year = clean(d.criminal_case_year);
  const reason =
    d.absence_reason === 'અન્ય' ? clean(d.absence_reason_custom) : clean(d.absence_reason);

  return `
${COURT_STYLES}
<div class="ct-page">
  <div class="ct-court-line">
    ${lineField(d.court_location, 100)} ના મહે. જ્યુડિશિયલ મેજિસ્ટ્રેટ ફર્સ્ટ ક્લાસ સાહેબની કોર્ટમાં,
    મુ :- ${lineField(d.court_place, 100)}
  </div>
  <div style="font-weight:600;margin-bottom:8px;">
    <div>ફોજદારી કેસ નં. ${lineField(d.criminal_case_no, 90)} / ${year ? lineField(year, 55) : '<span class="ct-blank" style="min-width:55px"></span>'}</div>
    <div>મુદ્દત તારીખ :- ${lineField(mudatDate, 105)}</div>
  </div>
  <div class="ct-party-block" style="margin-bottom:10px;">
    <div class="ct-party-row">ફરિયાદી : ${lineField(d.complainant_name, 220)}</div>
    <div class="ct-vs">વિરુદ્ધ</div>
    <div class="ct-party-row">તહોમતદાર : ${lineField(d.accused_name, 220)}</div>
  </div>

  <div style="font-weight:700;margin-bottom:10px;">
    બાબત : ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ની કલમ ૨૨૮ તથા ૩૫૫ હેઠળ આજ રોજની વ્યક્તિગત હાજરીમાંથી મુક્તિ આપવા બાબતની અરજી.
  </div>

  <div class="ct-body">
    <p>સવિનય સહ ઉપરોક્ત કામના તહોમતદારના વકીલશ્રી તરફથી નામદાર કોર્ટ સમક્ષ નમ્ર અરજ છે કે,</p>
    <p>સદરહુ કેસની આજ રોજ નામદાર કોર્ટ સમક્ષ મુદત રાખવામાં આવેલ છે.</p>
    <p>
      પરંતુ તહોમતદારને ${lineField(reason, 185)} હોવાથી આજ રોજ નામદાર કોર્ટ સમક્ષ રૂબરૂ હાજર રહી શકે તેમ નથી.
    </p>
    <p>
      તહોમતદાર નામદાર કોર્ટની કાર્યવાહી પ્રત્યે સંપૂર્ણ આદર ધરાવે છે તથા કોર્ટની કાર્યવાહી ટાળવાનો કે કાર્યવાહીમાં વિલંબ કરવાનો કોઈ ઈરાદો ધરાવતા નથી.
    </p>
    <p>
      ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ની કલમ ૨૨૮ તથા ૩૫૫ની જોગવાઈઓ અનુસાર નામદાર કોર્ટને યોગ્ય કારણોસર તહોમતદારની વ્યક્તિગત હાજરીમાંથી મુક્તિ આપવાની સત્તા પ્રાપ્ત છે.
    </p>
    <p>તહોમતદારના વકીલશ્રી આજ રોજ નામદાર કોર્ટ સમક્ષ હાજર રહી સદરહુ કેસની કાર્યવાહી હાથ ધરવા માટે તૈયાર છે.</p>
    <p>
      વધુમાં, નામદાર કોર્ટ જ્યારે પણ રૂબરૂ હાજર રહેવા આદેશ કરશે ત્યારે તહોમતદાર અચૂક હાજર રહેશે તેવી ખાતરી અને બાંહેધરી આપવામાં આવે છે.
    </p>
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      <p class="ct-no-indent" style="font-weight:700;margin-top:8px;margin-bottom:4px;">પ્રાર્થના</p>
      <p>
        આથી નામદાર કોર્ટને નમ્ર પ્રાર્થના છે કે, ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ની કલમ ૨૨૮ તથા ૩૫૫ હેઠળ તહોમતદારની આજ રોજ પૂરતી વ્યક્તિગત ગેરહાજરી માફ કરી, તેમના વકીલ મારફતે હાજરી માન્ય રાખવા તથા હાજરી મુક્તિની અરજી મંજૂર કરવા હુકમ ફરમાવશો.
      </p>
      <p>નામદાર કોર્ટને જે અન્ય હુકમ ન્યાયોચિત જણાય તે કરવા મહેરબાની કરશો.</p>
    </div>

    <div class="ct-footer" style="margin-top:26px;align-items:flex-end;">
      <div class="ct-place-date">
        <div>સ્થળ : ${lineField(d.place, 110)}</div>
        <div>તારીખ : ${lineField(appDate, 110)}</div>
      </div>
      <div class="ct-sign-box" style="text-align:left;min-width:225px;">
        <div style="font-weight:700;">તહોમતદાર તરફે વકીલશ્રી</div>
        <div style="height:52px;"></div>
        <div>સહી : <span class="ct-blank" style="min-width:140px"></span></div>
        <div>નામ : ${lineField(d.advocate_name, 140)}</div>
        <div>એનરોલમેન્ટ નં. : ${lineField(d.enrollment_no, 105)}</div>
      </div>
    </div>
  </div>
</div>
`;
}
