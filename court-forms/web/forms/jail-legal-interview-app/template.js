import { date } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

export default function renderJailLegalInterviewApp(d = {}) {
  const appDate = date(d.date);

  return `
${COURT_STYLES}
<style>
  .jli-page {
    font-size: 11pt;
    line-height: 1.88;
  }
  .jli-page p {
    margin: 0 0 10px 0;
  }
  .jli-list {
    margin: 4px 0 8px 18px;
    padding: 0;
  }
  .jli-list li {
    margin-bottom: 3px;
  }
</style>
<div class="ct-page jli-page">
  <div style="font-weight:700;margin-bottom:8px;">
    પ્રતિ, માનનીય જેલ અધિક્ષકશ્રી, ${lineField(d.jail_name, 160)} જેલ, જિલ્લો : ${lineField(d.jail_district, 110)}.
  </div>

  <div style="border:1px solid #000;padding:8px 10px;margin-bottom:10px;line-height:1.75;">
    <div style="font-weight:700;margin-bottom:2px;">અરજદાર (વકીલની વિગતો):</div>
    <div>
      એડવોકેટ : ${lineField(d.advocate_name, 150)} &nbsp;|&nbsp;
      એનરોલમેન્ટ નંબર : ${lineField(d.enrollment_no, 110)} &nbsp;|&nbsp;
      મોબાઇલ નંબર : ${lineField(d.advocate_mobile, 105)}
    </div>
    <div>સરનામું : ${lineField(d.advocate_address, 340)}</div>
  </div>

  <div style="font-weight:700;margin-bottom:10px;">
    વિષય : આપની જેલમાં ન્યાયિક/પૂર્વ-ન્યાયિક કસ્ટડીમાં રહેલા આરોપી/કેદી સાથે તેના કેસની કાયદાકીય ચર્ચા, બચાવની તૈયારી તથા જરૂરી કાનૂની સલાહ આપવા માટે વકીલની મુલાકાત (Legal Interview) મંજૂર કરવા બાબત.
  </div>

  <div class="ct-body">
    <p>સવિનય જણાવવાનું કે,</p>
    <p>
      મારા અસીલ શ્રી ${lineField(d.prisoner_name, 190)} આપની જેલમાં હાલ કેદી/આરોપી તરીકે બંધ છે.
      તેઓના કાયદાકીય હિતોનું રક્ષણ કરવા તથા તેમના કેસમાં કાયદેસર બચાવની કાર્યવાહી કરવા માટે મેં વકીલ તરીકે તેમની તરફેણમાં વકીલાત સ્વીકારેલ છે.
    </p>
    <p class="ct-no-indent">મારા અસીલ વિરુદ્ધ નીચે મુજબનો ગુનો/કેસ નોંધાયેલ છે.</p>
    <div style="margin:2px 0 10px 16px;line-height:1.8;">
      <div>(અ) પોલીસ સ્ટેશનનું નામ : ${lineField(d.police_station_name, 200)}</div>
      <div>(બ) FIR / ગુનો રજીસ્ટર નંબર : ${lineField(d.fir_no, 180)}</div>
      <div>(ક) કેસ નંબર : ${lineField(d.case_no, 210)}</div>
      <div>(ડ) લાગુ પડતી કાયદાકીય કલમો : ${lineField(d.applied_sections, 200)}</div>
      <div>(ઇ) કેસની કોર્ટ : ${lineField(d.court_name, 220)}</div>
    </div>

    <p>
      મારા અસીલને તેમના કેસની હકીકતો, પોલીસ તપાસ, પુરાવાઓ, કાયદાકીય બચાવ, જામીન અરજી, ચાર્જશીટ તથા ટ્રાયલ સંબંધિત બાબતો અંગે કાયદાકીય માર્ગદર્શન આપવું જરૂરી છે. આ માટે રૂબરૂ મુલાકાત અનિવાર્ય છે.
    </p>
    <p>
      ભારતીય બંધારણની કલમ ૨૧ તથા કલમ ૨૨(૧) હેઠળ વ્યક્તિને ન્યાયસંગત પ્રક્રિયા તથા પોતાની પસંદગીના વકીલ મારફતે કાયદાકીય બચાવ મેળવવાનો અધિકાર પ્રાપ્ત છે.
    </p>
    <p>
      Prisons Act, 1894 ની કલમ 40 મુજબ અંડરટ્રાયલ કેદીને તેના લાયકાત ધરાવતા કાયદાકીય સલાહકાર સાથે ન્યાયના હિતમાં મુલાકાત કરવાની યોગ્ય સુવિધા પૂરી પાડવાની જોગવાઈ છે.
    </p>
    <p>
      વધુમાં, Gujarat Prisons (Facilities of Interviews, Communications etc.) to Prisoners Rules, 1973 ના નિયમ 2 તથા નિયમ 3 મુજબ કેદીને તેના કાયદાકીય સલાહકાર (Legal Advisor) સાથે મુલાકાતની સુવિધા આપવામાં આવે છે.
    </p>
    <p>
      ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ ની કલમ ૩૮ મુજબ ધરપકડ કરાયેલ વ્યક્તિને પોલીસ દ્વારા પૂછપરછ દરમિયાન પોતાની પસંદગીના વકીલને મળવાનો અધિકાર છે. આ જોગવાઈ આરોપીના કાયદાકીય બચાવના અધિકારનું મહત્વ દર્શાવે છે.
    </p>
    <p>
      આથી, ન્યાયના હિતમાં તથા મારા અસીલના બંધારણીય અને કાયદાકીય અધિકારોના રક્ષણ માટે જેલના લાગુ નિયમો અને સુરક્ષા વ્યવસ્થાને આધીન મને મારા અસીલ સાથે વકીલ તરીકે રૂબરૂ મુલાકાત કરવાની મંજૂરી આપવી જરૂરી છે.
    </p>

    <p class="ct-no-indent" style="font-weight:700;margin-top:8px;">આથી નમ્ર અરજ છે કે,</p>
    <div style="margin:2px 0 8px 12px;">
      <div>(1) આપની જેલમાં બંધ મારા અસીલ શ્રી ${lineField(d.prisoner_name, 190)} સાથે વકીલ તરીકે રૂબરૂ કાયદાકીય મુલાકાત કરવાની મંજૂરી આપવામાં આવે.</div>
      <div>(2) કેસ સંબંધિત કાયદાકીય ચર્ચા, બચાવની તૈયારી, દસ્તાવેજોની સમજણ તથા જરૂરી કાનૂની સલાહ આપવા માટે યોગ્ય સમય ફાળવવામાં આવે.</div>
      <div>(3) મુલાકાત જેલના નિયત નિયમો અને સુરક્ષા વ્યવસ્થાને આધીન રાખીને શક્ય હોય ત્યાં સુધી અન્ય વ્યક્તિઓની સાંભળવાની પહોંચથી બહાર (Out of Hearing) રાખવામાં આવે, જેથી વકીલ-અસીલ વચ્ચેની કાયદાકીય ચર્ચાની ગોપનીયતા જળવાઈ રહે.</div>
      <div>(4) મુલાકાત માટે જરૂરી નોંધણી, ઓળખપત્ર તથા અન્ય ઔપચારિકતાઓ પૂર્ણ કરવા માટેની કાર્યવાહી કરવાની તક આપવામાં આવે.</div>
      <div>(5) જો કોઈ કાયદાકીય અથવા વહીવટી કારણસર મુલાકાતની મંજૂરી આપવામાં ન આવતી હોય તો તે અંગેનું ચોક્કસ કારણ લેખિતમાં જણાવવામાં આવે.</div>
    </div>
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      <p>આપશ્રી ન્યાયના હિતમાં મારી આ અરજીનો હકારાત્મક વિચાર કરી વહેલી તકે મુલાકાતની મંજૂરી આપશો તેવી નમ્ર વિનંતી છે.</p>
    </div>

    <div class="ct-footer" style="margin-top:26px;align-items:flex-end;">
      <div class="ct-place-date">
        <div>સ્થળ : ${lineField(d.place, 110)}</div>
        <div>તારીખ : ${lineField(appDate, 110)}</div>
      </div>
      <div class="ct-sign-box" style="text-align:left;min-width:235px;">
        <div style="height:52px;"></div>
        <div style="font-weight:700;margin-bottom:6px;">અરજદારની સહી : <span class="ct-blank" style="min-width:110px"></span></div>
        <div>એડવોકેટ : ${lineField(d.advocate_name, 140)}</div>
        <div>એનરોલમેન્ટ નં. : ${lineField(d.enrollment_no, 110)}</div>
        <div>મોબાઇલ નં. : ${lineField(d.advocate_mobile, 110)}</div>
      </div>
    </div>
  </div>

  <div style="margin-top:14px;border-top:1px solid #000;padding-top:8px;page-break-inside:avoid;">
    <div style="font-weight:700;">બિડાણ :</div>
    <ol class="jli-list">
      <li>વકીલનું સનદ / ઓળખપત્રની નકલ.</li>
      <li>વકીલાતનામું અથવા અસીલની સંમતિ/અધિકૃતતા.</li>
      <li>FIR અથવા કેસની વિગતોની નકલ (ઉપલબ્ધ હોય તો).</li>
      <li>કેદીની ઓળખ અને જેલમાં કસ્ટડીની વિગતો (ઉપલબ્ધ હોય તો).</li>
    </ol>
  </div>
</div>
`;
}
