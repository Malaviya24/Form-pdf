import { date } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

export default function renderJailVakalatnamaSignatureReturnApp(d = {}) {
  const appDate = date(d.date);

  return `
${COURT_STYLES}
<div class="ct-page">
  <div style="border-bottom:1.2px solid #000;padding-bottom:8px;margin-bottom:10px;line-height:1.75;">
    <div><strong>એડવોકેટ (વકીલશ્રીનું નામ) :</strong> ${lineField(d.advocate_name, 220)}</div>
    <div><strong>સનદ નંબર :</strong> ${lineField(d.enrollment_no, 140)} &nbsp;|&nbsp; <strong>મોબાઇલ નંબર :</strong> ${lineField(d.advocate_mobile, 120)}</div>
    <div><strong>ઓફિસનું સરનામું :</strong> ${lineField(d.advocate_office_address, 330)}</div>
  </div>

  <div style="font-weight:700;margin-bottom:10px;line-height:1.75;">
    <div>પ્રતિ શ્રી,</div>
    <div>જેલ સુપ્રિન્ટેન્ડન્ટ સાહેબશ્રી,</div>
    <div>${lineField(d.jail_name, 220)} જેલ,</div>
    <div>મુ :- ${lineField(d.jail_village, 95)}, તા :- ${lineField(d.jail_taluka, 95)}, જિલ્લો : ${lineField(d.jail_district, 95)}</div>
  </div>

  <div style="font-weight:700;margin-bottom:10px;">
    વિષય : જેલમાં રહેલા આરોપી/કેદીની વકીલાતનામામાં સહી અથવા અંગૂઠાનું નિશાન કરાવી પરત મોકલવા બાબત.
  </div>

  <div class="ct-body">
    <p class="ct-no-indent">માનનીય સાહેબશ્રી,</p>
    <p>
      સવિનય જણાવવાનું કે, આપની જેલમાં નીચે જણાવેલ કાયદેસરના આરોપી/કેદી ન્યાયિક કસ્ટડી હેઠળ રાખવામાં આવેલ છે.
    </p>
    <div style="margin:4px 0 10px 0;"><strong>કેદીની વિગતો :</strong></div>
    <div style="margin:0 0 10px 14px;line-height:1.82;">
      <div>૧. આરોપી/કેદીનું પૂરું નામ : ${lineField(d.prisoner_name, 230)}</div>
      <div>૨. પિતાનું નામ : ${lineField(d.prisoner_father_name, 250)}</div>
      <div>૩. જેલમાં દાખલ થયાની વિગતો : ${lineField(d.jail_admission_details, 210)}</div>
      <div>૪. પોલીસ સ્ટેશનનું નામ : ${lineField(d.police_station_name, 230)}</div>
      <div>૫. ગુના રજીસ્ટર નંબર / FIR નંબર : ${lineField(d.fir_no, 210)}</div>
      <div>૬. લાગુ પડતી કાયદાની કલમો : ${lineField(d.applied_sections, 220)}</div>
      <div>૭. નામદાર કોર્ટનું નામ : ${lineField(d.court_name, 240)}</div>
    </div>

    <p>
      આ કામના આરોપી/કેદી તરફથી નામદાર કોર્ટમાં કાયદેસરની કાર્યવાહી કરવા તથા તેમનો બચાવ રજૂ કરવા માટે મને વકીલ તરીકે રોકવામાં આવેલ છે.
    </p>
    <p>
      ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ ની <strong>કલમ ૩૪૦</strong> મુજબ આરોપીને પોતાની પસંદગીના વકીલ મારફતે બચાવ કરવાનો કાયદેસર અધિકાર પ્રાપ્ત છે. તેમજ ભારતના બંધારણની કલમ ૨૨(૧) હેઠળ પણ કાયદાકીય સલાહ અને બચાવ માટે વકીલની મદદ મેળવવાનો અધિકાર આપવામાં આવેલ છે.
    </p>
  </div>

  <div class="ct-keep-together">
    <div class="ct-body">
      <p>
        આથી આપશ્રીને નમ્ર વિનંતી છે કે ઉપરોક્ત આરોપી/કેદીને સાથે મોકલવામાં આવેલ વકીલાતનામું બતાવી, તેમની સ્વેચ્છાથી વકીલાતનામા ઉપર સહી અથવા અંગૂઠાનું નિશાન કરાવી, જેલની સત્તાવાર પ્રક્રિયા પૂર્ણ કરી, મૂળ વકીલાતનામું નીચે જણાવેલ સરનામે પરત મોકલવા જરૂરી કાર્યવાહી કરવા મહેરબાની કરશો.
      </p>
      <p>
        આપની આ કાયદેસરની કાર્યવાહીથી આરોપીને નામદાર કોર્ટ સમક્ષ પોતાના બચાવ માટે વકીલની સેવા મેળવવામાં સરળતા રહેશે.
      </p>
    </div>

    <div class="ct-footer" style="margin-top:26px;align-items:flex-end;">
      <div class="ct-place-date">
        <div><strong>સ્થળ :</strong> ${lineField(d.place, 110)}</div>
        <div><strong>તારીખ :</strong> ${lineField(appDate, 110)}</div>
      </div>
      <div class="ct-sign-box" style="text-align:left;min-width:255px;">
        <div style="height:52px;"></div>
        <div>અરજદાર એડવોકેટની સહી :- <span class="ct-blank" style="min-width:110px"></span></div>
        <div style="margin-top:4px;">એડવોકેટનું નામ : ${lineField(d.advocate_name, 150)}</div>
        <div>સરનામું : ${lineField(d.advocate_office_address, 185)}</div>
      </div>
    </div>
  </div>

  <div style="margin-top:12px;border-top:1px solid #000;padding-top:8px;page-break-inside:avoid;">
    <div><strong>બિડાણ :</strong></div>
    <ol style="margin:4px 0 0 18px;padding:0;">
      <li>વકીલાતનામું – મૂળ નકલ.</li>
      <li>એડવોકેટના સનદની નકલ.</li>
      <li>જરૂરી હોય તો ઓળખપત્રની નકલ.</li>
    </ol>
  </div>
</div>
`;
}
