import { esc } from '../../shared/helpers.js';
import {
  cleanStr,
  formatAddressParts,
  formatDateDDMMYYYY,
  getTodayDDMMYYYY,
  isInjuryCase,
  resolveClaimantAddressParts,
  resolveClaimantName,
  resolveVictimAddress,
} from './logic.js';

function dashOrVal(v, minW = 90) {
  const s = cleanStr(v);
  if (!s) return `<span class="hr-dash" style="min-width:${minW}px;">-</span>`;
  return `<strong class="hr-val">${esc(s)}</strong>`;
}

function dotBlankOrVal(v, minW = 80) {
  const s = cleanStr(v);
  if (!s) return `<span class="hr-dot-dash" style="min-width:${minW}px;">-</span>`;
  return `<strong class="hr-dot-val">${esc(s)}</strong>`;
}

export default function renderHitAndRunCompensation(data = {}) {
  const injury = isInjuryCase(data);
  const victimName = cleanStr(data.victim_name);
  const victimGuardian = cleanStr(data.victim_guardian_name);
  const victimGender = cleanStr(data.victim_gender);
  const victimAge = cleanStr(data.victim_age);
  const victimDob = formatDateDDMMYYYY(data.victim_dob);
  const victimOcc = cleanStr(data.victim_occupation);

  const vAddrParts = resolveVictimAddress(data);
  const victimAddrFull = formatAddressParts(
    vAddrParts.area,
    vAddrParts.village,
    vAddrParts.taluka,
    vAddrParts.district,
  );

  const claimantName = resolveClaimantName(data);
  const cAddrParts = resolveClaimantAddressParts(data);
  const claimantAddrFull = formatAddressParts(
    cAddrParts.area,
    cAddrParts.village,
    cAddrParts.taluka,
    cAddrParts.district,
  );

  const relation = injury ? '-' : cleanStr(data.applicant_relation);
  const aadhaar = cleanStr(data.aadhaar_no);
  const bankName = cleanStr(data.bank_name);
  const bankAcc = cleanStr(data.bank_account_no);
  const bankIfsc = cleanStr(data.bank_ifsc).toUpperCase();

  const accPlace = cleanStr(data.accident_place);
  const accDate = formatDateDDMMYYYY(data.accident_date);
  const accTime = cleanStr(data.accident_time);
  const accCombined = [accPlace, accDate, accTime].filter(Boolean).join(', ');

  const injuryNature = injury ? cleanStr(data.injury_type) : 'મૃત્યુ';
  const policeStation = cleanStr(data.police_station);
  const hospitalName = cleanStr(data.hospital_name);
  const hospitalAddr = cleanStr(data.hospital_address);
  const hospitalCombined = [hospitalName, hospitalAddr].filter(Boolean).join(', ');

  const cashlessBillText = injury
    ? cleanStr(data.hospital_bill_details) || 'હોસ્પિટલની બિલની વિગત સામેલ છે'
    : 'મરણ થયેલ છે';

  const otherInfo = cleanStr(data.other_info);
  const placeTaluka = cAddrParts.taluka || vAddrParts.taluka || '';
  const todayStr = getTodayDDMMYYYY();

  // Top paragraph 1 (Injury / self)
  const p1SelfHtml = injury
    ? `હું ${dotBlankOrVal(victimName, 210)} જે રહેવાસી ${dotBlankOrVal(victimAddrFull, 280)} મોટર વાહન દુર્ઘટનામાં થયેલ ગંભીર ઈજાઓ માટે વળતર માટે આવેદન કરૂ છુ. મને થયેલ ગંભીર ઈજાઓ બાબતની જરૂરી વિગતો નીચે આપેલ છે.`
    : `હું ${dashOrVal('', 200)} જે રહેવાસી ${dashOrVal('', 260)} મોટર વાહન દુર્ઘટનામાં થયેલ ગંભીર ઈજાઓ માટે વળતર માટે આવેદન કરૂ છુ. મને થયેલ ગંભીર ઈજાઓ બાબતની જરૂરી વિગતો નીચે આપેલ છે.`;

  // Top paragraph 2 (Death / legal representative)
  const p1RepHtml = injury
    ? `હું ${dashOrVal('', 145)} કે જે શ્રી ${dashOrVal('', 145)} નો ${dashOrVal('', 65)} રહેવાસી ${dashOrVal('', 220)} આથી અરજી કરીએ છીએ કે શ્રી ${dashOrVal('', 145)} નો અકસ્માત ${dashOrVal('', 140)} ખાતે જગ્યા પર મોટર વાહન દુર્ઘટનામાં મરણ/ઈજાગ્રસ્ત થયેલ છે તેમના મૃત્યુ/ઈજાઓ માટે વળતર મેળવવા હેતુ તેમના કાનૂની પ્રતિનિધિ તરીકે આવેદન કરૂ છુ. દુર્ઘટના સબંધિત માહિતી નીચે મુજબ છે.`
    : `હું ${dotBlankOrVal(claimantName, 145)} કે જે શ્રી ${dotBlankOrVal(victimName, 145)} નો ${dotBlankOrVal(relation, 60)} રહેવાસી ${dotBlankOrVal(claimantAddrFull, 220)} આથી અરજી કરીએ છીએ કે શ્રી ${dotBlankOrVal(victimName, 145)} નો અકસ્માત ${dotBlankOrVal(accPlace, 130)} ખાતે જગ્યા પર મોટર વાહન દુર્ઘટનામાં મરણ/ઈજાગ્રસ્ત થયેલ છે તેમના મૃત્યુ/ઈજાઓ માટે વળતર મેળવવા હેતુ તેમના કાનૂની પ્રતિનિધિ તરીકે આવેદન કરૂ છુ. દુર્ઘટના સબંધિત માહિતી નીચે મુજબ છે.`;

  // Page 4 Form IV undertaking text
  const form4Self = claimantName ? `<strong class="hr-val">${esc(claimantName)}</strong>` : '<span class="hr-dash" style="min-width:110px;"></span>';
  const form4Victim = victimName ? `<strong class="hr-val">${esc(victimName)}</strong>` : '<span class="hr-dash" style="min-width:110px;"></span>';

  return `
<style>
  @page { size: A4 portrait; margin: 13mm 16mm 13mm 16mm; }
  .hr-page {
    font-family: 'Noto Sans Gujarati', 'Noto Serif Gujarati', 'Shruti', sans-serif;
    font-size: 10.2pt;
    line-height: 1.5;
    color: #000;
    box-sizing: border-box;
    page-break-after: always;
  }
  .hr-page:last-child { page-break-after: auto; }
  .hr-title {
    text-align: center;
    font-weight: 700;
    font-size: 13pt;
    line-height: 1.5;
    margin: 0 0 8px 0;
  }
  .hr-para {
    margin: 0 0 6px 0;
    text-align: justify;
    font-size: 9.8pt;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
  .hr-or {
    text-align: center;
    font-weight: 700;
    margin: 4px 0;
    font-size: 10pt;
  }
  .hr-dot-val {
    font-weight: 700;
    border-bottom: 1.4px dotted #000;
    padding: 0 4px 1px 4px;
    overflow-wrap: anywhere;
  }
  .hr-dot-dash, .hr-dash {
    display: inline-block;
    text-align: center;
    border-bottom: 1.2px dotted #000;
    color: #111;
    line-height: 1.1;
    padding: 0 4px;
  }
  .hr-val { font-weight: 700; overflow-wrap: anywhere; }
  .hr-tbl {
    width: 100%;
    border-collapse: collapse;
    margin-top: 8px;
    table-layout: fixed;
  }
  .hr-tbl th, .hr-tbl td {
    border: 1px solid #000;
    padding: 5.5px 7px;
    vertical-align: top;
    font-size: 9.7pt;
    line-height: 1.4;
    overflow-wrap: anywhere;
  }
  .hr-tbl th {
    font-weight: 700;
    text-align: left;
    background: #fff;
  }
  .hr-col-sr { width: 7%; text-align: center; font-weight: 700; }
  .hr-col-lbl { width: 41%; }
  .hr-col-val { width: 52%; }
  .hr-tbl-f2 .hr-col-lbl { width: 53%; }
  .hr-tbl-f2 .hr-col-val { width: 40%; }
  .hr-tbl-f2 td { padding: 8px 8px; min-height: 36px; }
  .hr-sig-block {
    width: 38%;
    margin-left: auto;
    margin-top: 52px;
    text-align: center;
    font-weight: 700;
    font-size: 10.2pt;
  }
  .hr-sig-line {
    border-top: 1.8px solid #000;
    margin-bottom: 4px;
  }
  .hr-p3-sign {
    width: 100%;
    border-collapse: collapse;
    margin-top: 56px;
  }
  .hr-p3-sign td {
    border: none;
    vertical-align: bottom;
    font-weight: 700;
    font-size: 10.2pt;
    line-height: 1.9;
  }
  .hr-p4-body {
    margin-top: 26px;
    text-indent: 42px;
    text-align: justify;
    font-size: 10.8pt;
    line-height: 1.9;
    overflow-wrap: anywhere;
  }
</style>

<!-- PAGE 1: Form I (Rows 1–10) -->
<div class="hr-page">
  <div class="hr-title">
    ફોર્મ-૧<br/>
    {પેરા 20(1)}<br/>
    હિટ એન્ડ રન કેસમાં કમ્પેન્સેશન ફંડમાંથી વળતર મેળવવાનું અરજી ફોર્મ
  </div>

  <p class="hr-para">${p1SelfHtml}</p>
  <div class="hr-or">અથવા</div>
  <p class="hr-para">${p1RepHtml}</p>

  <table class="hr-tbl">
    <thead>
      <tr>
        <th class="hr-col-sr">ક્રમ</th>
        <th class="hr-col-lbl">વિગત</th>
        <th class="hr-col-val">&nbsp;</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="hr-col-sr">૧</td>
        <td class="hr-col-lbl">ઈજા પામેલ/મૃત વ્યક્તિનું નામ અને પિતાનુ નામ:-<br/>(પરિણિત મહિલા અથવા વિધવા હોય તો તેમના પતિનુ નામ)</td>
        <td class="hr-col-val">${esc(victimName)}${victimGuardian ? `<br/>${esc(victimGuardian)}` : ''}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૨</td>
        <td class="hr-col-lbl">ઈજા પામેલ/મૃત વ્યક્તિનું સરનામુ</td>
        <td class="hr-col-val">${esc(victimAddrFull)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૩</td>
        <td class="hr-col-lbl">ઉમર:-<br/>જન્મ તારીખ:-</td>
        <td class="hr-col-val">${esc(victimAge)}${victimDob ? `<br/>${esc(victimDob)}` : ''}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૪</td>
        <td class="hr-col-lbl">ઈજા પામેલ/મૃત વ્યક્તિનું લિંગ (સ્ત્રી/પુરુષ)</td>
        <td class="hr-col-val">${esc(victimGender)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૫</td>
        <td class="hr-col-lbl">ગંભીર ઈજાના કિસ્સામાં દાવેદારનો આધાર નંબર /<br/>ઈજાઓ પામેલ વ્યક્તિના કાનૂની પ્રતિનિધિના આધાર નંબર</td>
        <td class="hr-col-val">${esc(aadhaar)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૬</td>
        <td class="hr-col-lbl">ઈજા પામેલ/મૃત વ્યક્તિના કાનૂની પ્રતિનિધિના બેંક<br/>ખાતાના પાસબુકની નકલ</td>
        <td class="hr-col-val">${[bankName, bankAcc, bankIfsc].filter(Boolean).map((x) => esc(x)).join('<br/>')}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૭</td>
        <td class="hr-col-lbl">અકસ્માતનું સ્થળ, તારીખ અને સમય</td>
        <td class="hr-col-val">${esc(accCombined)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૮</td>
        <td class="hr-col-lbl">ઈજા પામેલ/મૃત વ્યક્તિનો વ્યવસાય</td>
        <td class="hr-col-val">${esc(victimOcc)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૯</td>
        <td class="hr-col-lbl">ઈજાઓની પ્રકૃતિ/ઈજાઓના પ્રકાર</td>
        <td class="hr-col-val">${esc(injuryNature)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૧૦</td>
        <td class="hr-col-lbl">જેના અધિકાર ક્ષેત્રમાં અકસ્માત થયો હતો તે પોલીસ<br/>સ્ટેશનનું નામ અને સરનામું અથવા રજી.થયેલ પો.સ્ટે.નું નામ</td>
        <td class="hr-col-val">${esc(policeStation)}</td>
      </tr>
    </tbody>
  </table>
</div>

<!-- PAGE 2: Form I (Rows 11–15) + Oath + Signature -->
<div class="hr-page">
  <table class="hr-tbl" style="margin-top:0;">
    <tbody>
      <tr>
        <td class="hr-col-sr">૧૧</td>
        <td class="hr-col-lbl">ઈજા પામેલ/મૃત વ્યક્તિની સારવાર કરેલ હોસ્પિટલ/મેડીકલ ઓફિસર/પ્રેકટીશનરનુ નામ અને સરનામું</td>
        <td class="hr-col-val">${esc(hospitalCombined)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૧૨</td>
        <td class="hr-col-lbl">દાવેદાર/ દાવેદારોના નામ અને સરનામુ</td>
        <td class="hr-col-val">${esc(claimantName)}${claimantAddrFull ? `<br/>${esc(claimantAddrFull)}` : ''}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૧૩</td>
        <td class="hr-col-lbl">મૃતક સાથેનો સબંધ</td>
        <td class="hr-col-val">${esc(relation)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૧૪</td>
        <td class="hr-col-lbl">મોટર વાહન અધિનિયમ-૧૬૨ હેઠળ ઘડવામાં આવેલી યોજના મુજબ કેશલેસ સારવાર પુરી પાડનાર હોસ્પિટલ બિલની નકલ</td>
        <td class="hr-col-val">${esc(cashlessBillText)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">૧૫</td>
        <td class="hr-col-lbl">દાવાના નિકાલ માટે જરૂરી અથવા મદદરૂપ ગણાતી અન્ય કોઈપણ માહિતી</td>
        <td class="hr-col-val">${esc(otherInfo)}</td>
      </tr>
    </tbody>
  </table>

  <p class="hr-para" style="margin-top:22px;">
    હું આથી શપથ લઉ છું અને ખાતરી આપુ છુ કે ઉપરોકત તમામ હકીકતો મારી જાણ અને માન્યતા પ્રમાણે સાચી છે.
  </p>

  <div class="hr-sig-block">
    <div class="hr-sig-line"></div>
    <div>${esc(claimantName)}</div>
  </div>

  <p style="margin-top:34px; font-weight:700; font-size:10pt;">• જે લાગુ ન પડતું હોય તે ચેકી નાખો.</p>
</div>

<!-- PAGE 3: Form II (Investigation Report — Claims Enquiry Officer) -->
<div class="hr-page">
  <div class="hr-title" style="margin-bottom:20px;">
    ફોર્મ-II<br/>
    [ફકરો 21 (2) (B)]<br/>
    દાવાઓની તપાસનો અહેવાલ દાવાઓની તપાસ અધિકારી દ્વારા દાવાઓના સમાધાન<br/>
    કમિશનરને સબમિટ કરવાનો રહેશે
  </div>

  <table class="hr-tbl hr-tbl-f2">
    <tbody>
      <tr>
        <td class="hr-col-sr">1.</td>
        <td class="hr-col-lbl">મૃત/ઈજાગ્રસ્ત વ્યક્તિનું નામ અને સરનામં :-</td>
        <td class="hr-col-val">${esc(victimName)}${victimAddrFull ? `, <br/>${esc(victimAddrFull)}` : ''}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">2.</td>
        <td class="hr-col-lbl">અકસ્માતનું સ્થળ, સમય અને તારીખ :-</td>
        <td class="hr-col-val">${esc(accCombined)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">3.</td>
        <td class="hr-col-lbl">જે પોલીસ સ્ટેશનમાં અકસ્માત નોંધાયો હતો તેની વિગતો :-</td>
        <td class="hr-col-val">${esc(policeStation)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">4.</td>
        <td class="hr-col-lbl">મૃત/ઈજાગ્રસ્તોની તપાસ કરનાર હોસ્પિટલ/<br/>મેડિકલ ઓફિસર/પ્રેકિટશનરની વિગતો :-</td>
        <td class="hr-col-val">${esc(hospitalCombined)}</td>
      </tr>
      <tr>
        <td class="hr-col-sr">5.</td>
        <td class="hr-col-lbl">સમન્સ અને તપાસ કરાયેલ વ્યક્તિઓની વિગતો :-</td>
        <td class="hr-col-val">&nbsp;</td>
      </tr>
      <tr>
        <td class="hr-col-sr">6.</td>
        <td class="hr-col-lbl">હિટ એન્ડ રન મોટર અકસ્માતમાં મૃત્યુ/ઈજાની હકીકત સ્થાપિત થઈ છે કે નહીં અને તે નિષ્કર્ષ પર આવવાનું કારણ :-</td>
        <td class="hr-col-val">&nbsp;</td>
      </tr>
      <tr>
        <td class="hr-col-sr">7.</td>
        <td class="hr-col-lbl">વળતરની ચુકવણી માટે લાયક દાવેદાર(ઓ)નું નામ અને સરનામું :-</td>
        <td class="hr-col-val">&nbsp;</td>
      </tr>
      <tr>
        <td class="hr-col-sr">8.</td>
        <td class="hr-col-lbl">પીડિતની કેશલેસ સારવાર પર ખર્ચવામાં આવેલ રકમ :-</td>
        <td class="hr-col-val">&nbsp;</td>
      </tr>
      <tr>
        <td class="hr-col-sr">9.</td>
        <td class="hr-col-lbl">દાવેદારને ચૂકવણી માટે ભલામણ કરેલ વળતરની રકમ. (એક કરતાં વધુ દાવેદારોના કિસ્સામાં દરેક દાવેદારની રકમ માટે પાત્ર છે અને તેના કારણો સ્પષ્ટ કરવાના રહેશે) :-</td>
        <td class="hr-col-val">&nbsp;</td>
      </tr>
      <tr>
        <td class="hr-col-sr">10.</td>
        <td class="hr-col-lbl">દાવાની પતાવટ માટે સંબંધિત અથવા ઉપયોગી કોઈપણ અન્ય માહિતી અથવા રેકોર્ડ્સ. :-</td>
        <td class="hr-col-val">&nbsp;</td>
      </tr>
    </tbody>
  </table>

  <table class="hr-p3-sign">
    <tr>
      <td style="width:55%; text-align:left;">
        <div>સીલ:</div>
        <div>તારીખ:</div>
      </td>
      <td style="width:45%; text-align:center;">
        <div class="hr-sig-line"></div>
        <div>સહી. હોદ્દી<br/>દાવાની તપાસ અધિકારી.</div>
      </td>
    </tr>
  </table>
</div>

<!-- PAGE 4: Form IV (Undertaking for Refund) -->
<div class="hr-page">
  <div class="hr-title" style="margin-bottom:14px;">
    ફોર્મ ૪<br/>
    [ફકરો ૨૦(૧)]<br/>
    દાવા રિફંડ માટે બાંહેધરી<br/>
    (ધી મોટર વ્હીકલસ એક્ટ, ૧૯૮૮ની કલમ ૧૬૧ હેઠળ)
  </div>

  <p class="hr-p4-body">
    હું/અમે ${form4Self} મૃતક/ઈજાગ્રસ્ત ${form4Victim} ના કાનૂની પ્રતિનિધિ(ઓ) તરીકે આથી બાંહેધરી આપું/આપીયે છીએ કે મને/અમને ${form4Victim} ના મૃત્યુ અથવા ગંભીર ઈજાના સંદર્ભમાં ધી મોટર વ્હીકલસ એક્ટ, ૧૯૮૮ની અન્ય જોગવાઈઓ અથવા તે સમયે અમલમાં હોય તેવા બીજા કોઈ અન્ય કાયદાની બીજી જોગવાઈઓ હેઠળ અન્યથા વળતર માટેના દાવાના બદલામાં અથવા ભરપાઈ તરીકે બીજી કોઈ વળતર કે રકમ આપવામાં આવશે તો હું/અમે ધી મોટર વ્હીકલસ એક્ટ, ૧૯૮૮ની કલમ ૧૬૧ હેઠળ આપવામાં આવેલ વળતરની રકમ મોટર વ્હિકલ એક્સિડન્ટ ફંડના હિટ એન્ડ રન કમ્પેન્સેશન ફંડમાં પરત કરીશું.
  </p>

  <table class="hr-p3-sign" style="margin-top:68px;">
    <tr>
      <td style="width:58%; text-align:left;">
        <div>સ્થળ : ${esc(placeTaluka)}</div>
        <div>તારીખ : ${esc(todayStr)}</div>
      </td>
      <td style="width:42%; text-align:center;">
        <div class="hr-sig-line"></div>
        <div>${esc(claimantName)}</div>
      </td>
    </tr>
  </table>
</div>`;
}
