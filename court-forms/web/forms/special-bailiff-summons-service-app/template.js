import { date } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

export default function renderSpecialBailiffSummonsServiceApp(d = {}) {
  const mudatDate = date(d.mudat_date);
  const appDate = date(d.date);

  return `
${COURT_STYLES}
<div class="ct-page">
  <div class="ct-court-line" style="margin-bottom:6px;">
    ${lineField(d.court_location, 100)} ના મહે. જ્યુડિશિયલ મેજિસ્ટ્રેટ ફર્સ્ટ ક્લાસ સાહેબની કોર્ટમાં,
    મુ. : ${lineField(d.court_place, 100)}
  </div>
  <div style="font-weight:600;margin-bottom:8px;">
    <div>ક્રિમી. કેસ નં. : ${lineField(d.criminal_case_no, 110)}</div>
    <div>મુદ્દત તા. :- ${lineField(mudatDate, 100)}</div>
  </div>
  <div class="ct-party-block" style="margin-bottom:8px;">
    <div class="ct-party-row">ફરિયાદી : ${lineField(d.complainant_name, 220)}</div>
    <div class="ct-vs">વિ.</div>
    <div class="ct-party-row">આરોપી : ${lineField(d.accused_name, 220)}</div>
  </div>

  <div style="font-weight:700;margin-bottom:8px;">
    બાબત : સ્પેશિયલ બેલીફ (Special Bailiff) ની નિમણૂક કરી સમન્સની બજવણી કરાવવા પરવાનગી મેળવવા બાબતની અરજી.
  </div>

  <div class="ct-body">
    <p class="ct-no-indent" style="font-weight:600;">
      આ કામના ફરિયાદી તરફે વિદ્વાન વકીલશ્રી આ નામદાર કોર્ટ સમક્ષ માનસરની નમ્ર અરજી કરીએ છીએ કે,
    </p>
    <p class="ct-no-indent">
      (1) આ કામના ફરિયાદીએ નામદાર કોર્ટ સમક્ષ ઉપરોક્ત નંબરની ફોજદારી ફરિયાદ દાખલ કરેલ છે, જે હાલ નામદાર કોર્ટ સમક્ષ પેન્ડિંગ છે.
    </p>
    <p class="ct-no-indent">
      (2) સદરહુ કેસમાં આરોપીને સમન્સની યોગ્ય તથા સમયસર બજવણી કરાવવાની હોય, તે માટે સ્પેશિયલ બેલીફની નિમણૂક કરવાની જરૂરિયાત ઊભી થયેલ છે.
    </p>
    <p class="ct-no-indent">
      (3) ભારતીય નાગરિક સુરક્ષા સંહિતા, 2023ની કલમ 64 તથા ગુજરાત સર્વિસ ઓફ સમન્સ રૂલ્સ, 2017ના નિયમ 3(એ) અને 4 અનુસાર નામદાર કોર્ટને સમન્સની બજવણી માટે નિયુક્ત અથવા લાઇસન્સ પ્રાપ્ત પ્રોસેસ સર્વરની મારફતે બજવણી કરાવવાની સત્તા રહેલી છે.
    </p>
    <p class="ct-no-indent">
      (4) સદરહુ કેસની કાર્યવાહી વિલંબિત ન થાય તથા આરોપીને સમન્સની કાયદેસર રીતે બજવણી થઈ શકે તે હેતુસર સ્પેશિયલ બેલીફ મારફતે સમન્સની બજવણી કરાવવી ન્યાયોચિત છે.
    </p>
    <p class="ct-no-indent">
      (5) નામદાર કોર્ટ દ્વારા નિયુક્ત કરવામાં આવનાર સ્પેશિયલ બેલીફ મારફતે સમન્સની બજવણી પ્રવર્તમાન કાયદા તથા નામદાર કોર્ટના આદેશ અનુસાર કરાવી, બજવણીનો રિપોર્ટ નામદાર કોર્ટ સમક્ષ રજૂ કરવા ફરિયાદી તૈયાર છે.
    </p>
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      <p class="ct-no-indent" style="font-weight:700;margin-top:8px;margin-bottom:4px;">પ્રાર્થના</p>
      <p class="ct-no-indent">આથી નામદાર કોર્ટને ફરિયાદી તરફે નમ્ર પ્રાર્થના છે કે,</p>
      <p class="ct-no-indent">
        (અ) આ કામના આરોપીને સમન્સની બજવણી કરાવવા માટે ભારતીય નાગરિક સુરક્ષા સંહિતા, 2023ની કલમ 63 તથા 64 તેમજ ગુજરાત સર્વિસ ઓફ સમન્સ રૂલ્સ, 2017ના નિયમ 3(એ) અને 4 અનુસાર સ્પેશિયલ બેલીફ / અધિકૃત પ્રોસેસ સર્વરની નિમણૂક કરી સમન્સની બજવણી કરાવવાનો હુકમ કરવા મહેરબાની કરશો.
      </p>
      <p class="ct-no-indent">(બ) નામદાર કોર્ટ યોગ્ય અને ન્યાયોચિત માને તેવો અન્ય હુકમ કરવા મહેરબાની કરશો.</p>
    </div>

    <div class="ct-footer" style="margin-top:22px;align-items:flex-end;">
      <div class="ct-place-date">
        <div>સ્થળ : ${lineField(d.place, 110)}</div>
        <div>તારીખ : ${lineField(appDate, 110)}</div>
      </div>
      <div class="ct-sign-box" style="text-align:center;min-width:225px;">
        <div style="height:52px;"></div>
        <div style="border-top:1px solid #000;padding-top:4px;">ફરિયાદી તરફે વકીલશ્રીની સહી</div>
      </div>
    </div>
  </div>
</div>
`;
}
