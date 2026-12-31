import { date } from '../../shared/helpers.js';
import { COURT_STYLES, lineField } from '../../shared/courtTemplateHelper.js';

export default function renderAccusedNoPassportAffidavit(d = {}) {
  const mudatDate = date(d.mudat_date);
  const appDate = date(d.date);

  return `
${COURT_STYLES}
<div class="ct-page">
  <div class="ct-court-line" style="margin-bottom:6px;">
    ${lineField(d.court_location, 100)} ના મહે. જ્યુડિશિયલ મેજિસ્ટ્રેટ ફર્સ્ટ ક્લાસ સાહેબની કોર્ટમાં,
    મુ : ${lineField(d.court_place, 100)}
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:6px 18px;font-weight:600;margin-bottom:8px;">
    <div>મુદ્દત તા. :- ${lineField(mudatDate, 95)}</div>
    <div>પો. સ્ટે. : ${lineField(d.police_station_name, 130)}</div>
    <div>ગુ. ર. નં. : ${lineField(d.fir_no, 120)}</div>
    <div>ક્રિ. કેસ નં. : ${lineField(d.criminal_case_no, 105)}</div>
  </div>
  <div class="ct-party-block" style="margin-bottom:8px;">
    <div class="ct-party-row">ફરિયાદી : ${lineField(d.complainant_name, 200)}</div>
    <div class="ct-vs">વિરુદ્ધ</div>
    <div class="ct-party-row">આરોપી : ${lineField(d.accused_name, 220)}</div>
  </div>

  <div style="text-align:center;font-weight:700;margin:8px 0 10px 0;">
    <div style="text-decoration:underline;text-underline-offset:3px;">બાબત :- પાસપોર્ટ ન હોવા અંગેનું સોગંદનામું</div>
    <div style="font-size:10pt;margin-top:2px;">ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ની કલમ ૩૩૩ અન્વયે.</div>
  </div>

  <div style="line-height:1.82;margin-bottom:8px;">
    <div>અમે નીચે સહી કરનાર,</div>
    <div>નામ : ${lineField(d.deponent_name, 260)}</div>
    <div>ઉંમર : ${lineField(d.deponent_age, 55)} વર્ષ, &nbsp; ધંધો : ${lineField(d.deponent_occupation, 150)}</div>
    <div>ધર્મ : ${lineField(d.deponent_religion, 105)}, &nbsp; રહે. ${lineField(d.deponent_address, 280)}</div>
    <div>આથી સોગંદપૂર્વક જાહેર કરીએ છીએ કે,</div>
  </div>

  <div class="ct-body">
    <p class="ct-no-indent">(૧) અમે ઉપરોક્ત કેસમાં આરોપી છીએ અને સદર કેસની હકીકતોથી સંપૂર્ણપણે વાકેફ છીએ.</p>
    <p class="ct-no-indent">(૨) અમારી પાસે ભારતીય પાસપોર્ટ કે કોઈપણ વિદેશી દેશનો પાસપોર્ટ નથી.</p>
    <p class="ct-no-indent">(૩) આજદિન સુધી અમોએ કોઈપણ પ્રકારનો પાસપોર્ટ મેળવેલ નથી તેમજ અમારી પાસે કોઈપણ દેશનો પાસપોર્ટ અસ્તિત્વમાં નથી.</p>
    <p class="ct-no-indent">(૪) આ સોગંદનામું અમો અમારી સ્વતંત્ર મરજીથી, કોઈપણ જાતના દબાણ, લાલચ કે ભય વિના, નામદાર કોર્ટ સમક્ષ રજૂ કરવા માટે કરી આપીએ છીએ.</p>
    <p class="ct-no-indent">(૫) આ સોગંદનામામાં દર્શાવેલ હકીકતો ખોટી પુરવાર થાય તો ભારતીય ન્યાય સંહિતા, ૨૦૨૩ની લાગુ પડતી કાયદાકીય જોગવાઈઓ અનુસાર થતી કાયદેસરની કાર્યવાહી માટે અમે જવાબદાર રહીશું.</p>

    <div style="page-break-before:always;break-before:page;"></div>
    <p class="ct-no-indent" style="font-weight:700;text-align:center;text-decoration:underline;margin-top:0;margin-bottom:8px;">ખરાઈ</p>
    <p>
      આથી અમે સોગંદપૂર્વક જાહેર કરીએ છીએ કે ઉપરોક્ત સોગંદનામાના પેરા નં. ૧ થી ૫માં જણાવેલ હકીકતો અમારી અંગત જાણ અને સમજ મુજબ સાચી અને ખરી છે. તેમાં કોઈપણ હકીકત ખોટી જણાવેલ નથી કે કોઈ મહત્ત્વની હકીકત છુપાવેલ નથી.
    </p>
  </div>

  <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:flex-end;gap:16px;page-break-inside:avoid;">
    <div style="line-height:1.95;font-weight:600;">
      <div>સ્થળ : ${lineField(d.place, 115)}</div>
      <div>તારીખ : ${lineField(appDate, 115)}</div>
    </div>
    <div style="text-align:center;min-width:210px;font-weight:600;">
      <div style="height:52px;"></div>
      <div style="border-top:1px solid #000;padding-top:4px;">સોગંદનામું કરનારની સહી</div>
    </div>
  </div>

  <div style="margin-top:18px;display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-top:1px dashed #000;padding-top:10px;page-break-inside:avoid;">
    <div style="line-height:1.7;font-weight:600;min-width:210px;">
      <div>સોગંદનામું કરનારની ઓળખ આપનાર</div>
      <div style="height:52px;"></div>
      <div style="border-top:1px solid #000;padding-top:4px;">એડવોકેટ</div>
    </div>
    <div style="text-align:center;line-height:1.7;font-weight:600;min-width:230px;">
      <div>મારી સમક્ષ સોગંદ લીધા / પ્રતિજ્ઞા કરી</div>
      <div style="height:52px;"></div>
      <div style="border-top:1px solid #000;padding-top:4px;">નોટરી / સક્ષમ અધિકારીની સહી અને સિક્કો</div>
    </div>
  </div>
</div>
`;
}
