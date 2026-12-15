import { clean, date, esc, field, tick } from '../../shared/helpers.js';

const cellVal = (v) => (clean(v) ? `<span class="rc2-bold">${esc(clean(v))}</span>` : '');

const GU_NUMS = ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯', '૧૦', '૧૧'];

const PATRAK_1_ROWS = [
  'કુટુંબ યાંત્રિક રીતે ચાલતું 3 કે 4 પૈડાનું વાહન ધરાવે છે ?',
  'કુટુંબ યાંત્રિક માછીમારીની બોટ ધરાવે છે ?',
  'કુટુંબ કોઇપણ સભ્ય સરકારી કર્મચારી છી ?',
  'કુટુંબનો કોઇપણ સભ્ય માસિક રૂ.૧૦,૦૦૦ થી વધુ આવક ધરાવે છે ?<br>(જો ના તો આવકા દાખલો રજૂ કરવો)',
  'કુટુંબનો કોઇપણ સભ્ય આવકવેરો કે વ્યવસાય વેરો ચૂકવે છે ?',
  'કુટુંબ પાંચ એકર કે તેથી વધુ, બે કે તેથી વધુ સિઝનમાં પાક લેતી પિયતવાળી જમીન ધારણ કરે છે ?<br>(જમીન ધરાવતા કુટુંબે ૭/૧૨ નો ઉતરો રજુ કરવો)',
  'કુટુંબ ૭.૫ એકર કે તેથી જમીન સાથે પિયત માટેનું સાધન કરે છે (જમીન અંગે ૭/૧૨ નો ઉતારો રજુ કરવો)',
  'કુટુંબના વડા તરીકે સગીર વ્યક્તિ છે,એટલે કે કુટુંબના કોઇપણ સભ્ય ૧૮ વર્ષ કે તેથી વધુ ઉંમરના નથી ?',
  'કુટુંબના પુખ્તવયના તમામ કમાતા સભ્યો અશક્ત છે ?',
  'કુટુંબના પુખ્તવયાના સભ્યો ગંભીર બીમારી ધરાવે છે.<br>(જો હા,તો કયા પ્રકારની ગંભીર બીમારી છે તેનું ડોકટરી સર્ટીફીકેટ રજુ કરવુ)',
  'કુટુંબના તમામ સભ્ય/સભ્યો ૬૫ વર્ષથી વધુ ઉંમર ધરાવે છે,?',
];

const PATRAK_2_ROWS = [
  'કુટુંબ ઘર/મકાન વિહોણું છે ?',
  'કુટુંબ પ્લાસ્ટીક કે પોલીથીનની દિવાલ અને છાપરાવાળુ મકાન/ઘર ધરાવે છે ?',
  'કુટુંબ ઘાસફુશ,વાંસ.છાણ, કાચી ઇટ કે લાકડાની દિવાલ અને ઘાસફુશ,વાંસ.છાણ કાચી ઇટ કે લાકડાની છતવાળુ એક ઓરડો કે તેથી ઓછુ મકાન/ઘર ધારણ કરે છે. ?',
  'કુટુંબનો કોઇપણ સ્ત્રોતમાંથી આવક ધરાવતું નથી.',
  'કુટુંબનો કોઇપણ સભ્ય (બાળક સહિત) ભીખારી,કચરો ઉપાડનાર,ઘરકામ કરનાર (જેઓને ખરેખર વળતર ચુકવામાં આવતું હોય) અને સફાઇ કામદાર/કચરો વાળનાર કે માળી તરીકેના કામમાં રોકાયેલ છે ?(જો હા તો વિગત આપવી)',
  'કુટુંબ પુખ્તવયના બધા કમાતા સભ્યો રોજમદાર છે કે અનિયમિત વળતજ મેળવે છે.?<br>(જો હા તો વિગત આપવી)',
  'કુટુંબના વડા તરીકે સગીર વ્યક્તિ છે,એટલે કે કુટુંબના કોઇપણ સભ્ય ૧૮ વર્ષ કે તેથી વધુ ઉંમરના નથી ?',
  'કુટુંબના વડા તરીકે સગીર વ્યક્તિ છે,એટલે કે કુટુંબના કોઇપણ સભ્ય ૧૮ વર્ષ કે તેથી વધુ ઉંમરના નથી ?',
  'કુટુંબના પુખ્તવયના તમામ કમાતા સભ્યો અશક્ત છે ?',
  'કુટુંબના પુખ્તવયાના સભ્યો ગંભીર બીમારી ધરાવે છે.<br>(જો હા,તો કયા પ્રકારની ગંભીર બીમારી છે તેનું ડોકટરી સર્ટીફીકેટ રજુ કરવુ)',
  'કુટુંબના તમામ સભ્ય/સભ્યો ૬૫ વર્ષથી વધુ ઉંમર ધરાવે છે,?',
];

function renderPatrakRows(rows, prefix, d) {
  return rows
    .map((htmlLabel, idx) => {
      const val = clean(d[`${prefix}_q${idx + 1}`]);
      return `
      <tr>
        <td class="rc2-p-num">${GU_NUMS[idx]}</td>
        <td>${htmlLabel}</td>
        <td class="rc2-p-ans">${val ? esc(val) : ''}</td>
      </tr>`;
    })
    .join('');
}

export default function renderRationCardNewForm2(d = {}) {
  const appDate = date(d.date);
  const topDateHtml = appDate
    ? `<span class="filled">${esc(appDate)}</span>`
    : `<span class="rc2-date-skel">&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;/૨૦</span>`;

  const resType = clean(d.residence_type);
  const resOwn = resType === 'માલિકીનું';
  const resRent = resType === 'ભાડાનું';
  const resSlum = resType === 'ઝૂંપડપટ્ટીનું';

  const cs = clean(d.card_status_reason);
  const noCardTick = cs === 'અમો હાલમાં રેશનકાર્ડ ધરાવતા નથી' || cs === 'બંને લાગુ પડે છે';
  const migratedTick = cs === 'સ્થળાંતર કરેલ છે.' || cs === 'બંને લાગુ પડે છે';

  const lpgChoice = clean(d.has_lpg_connection);
  const lpgYes = lpgChoice === 'હા';
  const lpgNo = lpgChoice === 'ના';

  const memberRows = Array.from({ length: 10 }, (_, idx) => {
    const i = idx + 1;
    return `
      <tr class="rc2-mem-row">
        <td class="rc2-center">${GU_NUMS[idx]}</td>
        <td>${cellVal(d[`m${i}_name`])}</td>
        <td class="rc2-center">${cellVal(date(d[`m${i}_dob`]))}</td>
        <td class="rc2-center">${cellVal(d[`m${i}_gender`])}</td>
        <td>${cellVal(d[`m${i}_relation`])}</td>
        <td class="rc2-center">${cellVal(d[`m${i}_voter_id`])}</td>
        <td class="rc2-center">${cellVal(d[`m${i}_aadhaar`])}</td>
        <td class="rc2-center">${cellVal(d[`m${i}_mobile`])}</td>
      </tr>`;
  }).join('');

  return `
<style>
  @page rc2_port {
    size: A4 portrait;
    margin: 10mm 13mm;
  }
  @page rc2_land {
    size: A4 landscape;
    margin: 9mm 11mm;
  }
  .rc2-port-sec {
    page: rc2_port;
    font-size: 9.4pt;
    line-height: 1.44;
    color: #000;
  }
  .rc2-land-sec {
    page: rc2_land;
    font-size: 9.2pt;
    line-height: 1.38;
    color: #000;
  }
  .rc2-bold {
    font-weight: 700;
    color: #000;
  }
  .rc2-center {
    text-align: center;
  }
  .rc2-hdr-wrap {
    position: relative;
    padding-right: 122px;
  }
  .rc2-photo-box {
    position: absolute;
    top: 0;
    right: 0;
    width: 112px;
    height: 98px;
    border: 1px solid #000;
  }
  .rc2-num {
    text-align: center;
    font-size: 10.6pt;
    margin-bottom: 1px;
  }
  .rc2-title {
    text-align: center;
    font-size: 10pt;
    margin-bottom: 4px;
  }
  .rc2-to-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  .rc2-lines {
    line-height: 1.56;
    overflow-wrap: anywhere;
  }
  .rc2-res-line {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin: 5px 0 4px 0;
  }
  .rc2-box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 56px;
    height: 16px;
    border: 1px solid #000;
    font-weight: 700;
    vertical-align: middle;
  }
  .rc2-status-tbl {
    width: 100%;
    border-collapse: collapse;
    margin: 3px 0 5px 0;
  }
  .rc2-status-tbl td {
    border: 1px solid #000;
    padding: 2px 6px;
    font-size: 9.2pt;
    height: 20px;
  }
  .rc2-bank {
    margin: 4px 0;
    line-height: 1.52;
  }
  .rc2-bank-ind {
    margin-left: 20px;
  }
  .rc2-lpg-line {
    display: flex;
    align-items: center;
    gap: 16px;
    margin: 4px 0 8px 0;
  }
  .rc2-lpg-tbl {
    border-collapse: collapse;
    width: 310px;
  }
  .rc2-lpg-tbl td {
    border: 1px solid #000;
    padding: 1px 6px;
    text-align: center;
    font-size: 9.2pt;
    height: 20px;
  }
  .rc2-sig-right {
    text-align: right;
    margin: 24px 0 6px 0;
    line-height: 1.4;
    break-inside: avoid;
  }
  .rc2-dots {
    letter-spacing: 0.7px;
    margin: 6px 0;
  }
  .rc2-p1-foot {
    text-align: center;
    margin-top: 6px;
  }
  .rc2-mem-tbl {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin-bottom: 10px;
  }
  .rc2-mem-tbl th,
  .rc2-mem-tbl td {
    border: 1px solid #000;
    padding: 2px 4px;
    font-size: 8.2pt;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  .rc2-mem-tbl th {
    text-align: center;
    vertical-align: middle;
  }
  .rc2-vth {
    height: 82px;
    font-weight: 400;
    padding: 3px 2px !important;
  }
  .rc2-vtxt {
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    display: inline-block;
    white-space: nowrap;
    line-height: 1.15;
  }
  .rc2-mem-row td {
    height: 22px;
    vertical-align: middle;
  }
  .rc2-proofs {
    font-size: 8.9pt;
    line-height: 1.45;
    margin-top: 4px;
  }
  .rc2-office-hdr {
    text-align: center;
    font-weight: 700;
    text-decoration: underline;
    font-size: 10.6pt;
    margin-bottom: 2px;
  }
  .rc2-card-boxes {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin: 4px 0;
  }
  .rc2-big-box {
    display: inline-block;
    width: 52px;
    height: 19px;
    border: 1px solid #000;
    vertical-align: middle;
  }
  .rc2-off-sig {
    margin-left: 55%;
    margin-top: 34px;
    line-height: 1.5;
  }
  .rc2-notes {
    margin-top: 10px;
    line-height: 1.52;
    font-size: 9.3pt;
  }
  .rc2-fee-grid {
    display: grid;
    grid-template-columns: 120px 1fr;
    margin-left: 24px;
    line-height: 1.48;
  }
  .rc2-patrak-title {
    text-align: center;
    font-size: 10pt;
    line-height: 1.4;
    margin: 4px 0 6px 0;
  }
  .rc2-p-tbl {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 8px;
  }
  .rc2-p-tbl th,
  .rc2-p-tbl td {
    border: 1px solid #000;
    padding: 3px 6px;
    font-size: 8.9pt;
    line-height: 1.32;
    vertical-align: top;
  }
  .rc2-p-tbl th {
    text-align: center;
    font-weight: 400;
  }
  .rc2-p-num {
    width: 6%;
    text-align: center;
  }
  .rc2-p-ans {
    width: 24%;
    text-align: center;
    font-weight: 700;
    vertical-align: middle !important;
  }
  .rc2-patrak-decl {
    margin-top: 8px;
    break-inside: avoid;
  }
  .rc2-patrak-foot {
    display: flex;
    justify-content: space-between;
    margin-top: 34px;
    break-inside: avoid;
  }
</style>

<!-- PAGE 1 (PORTRAIT) -->
<div class="rc2-port-sec">
  <div class="rc2-hdr-wrap">
    <div class="rc2-photo-box"></div>
    <div class="rc2-num">નમૂના નં.૨</div>
    <div class="rc2-title">નવું બારકોડેડ રેશનકાર્ડ મેળવવા માટેનું અરજી ફોર્મ (વિનામુલ્યે)</div>

    <div class="rc2-to-row">
      <div>પ્રતિ,</div>
      <div>તારીખ:- ${topDateHtml}</div>
    </div>
    <div>મામલતદારશ્રી/ઝોનલ ઓફીસરશ્રી,</div>
    <div>તાલુકો/ઝોન ${field(d.office_taluka, 130)} &nbsp; જિલ્લો ${field(d.district, 120)}</div>
    <div>અમો/અરજદારનું પુરૂ નામ ${field(d.name, 240)}</div>
    <div>હું મારા કુટુંબના સભ્યો સાથે નીચેના સર્નામે રહુ છું.</div>
  </div>

  <div class="rc2-lines">
    <div>૧.૧ પુરુ સરનામુ – ઘરનં./નામ ${field(d.house_no_name, 235)}</div>
    <div>૧.૨ શેરી/મહોલ્લો/ફળીયુ/સોસાયટીનું નામ ${field(d.street_locality, 200)}</div>
    <div>૧.૩ વોર્ડ નં ${field(d.ward_no, 85)} &nbsp; ૧.૪ ગામ/શહેરનું નામ ${field(d.village, 185)}</div>
    <div>૧.૫ તાલુકો ${field(d.taluka, 85)} &nbsp; ૧.૬ જિલ્લો ${field(d.district, 95)} &nbsp; ૧.૭ પીન કોડ નંબર ${field(d.pincode, 90)}</div>
    <div>૧.૮ મોબાઇલ નંબર ${field(d.mobile, 195)}</div>
  </div>

  <div class="rc2-res-line">
    <span>૧.૯ રહેઠાણનું સ્થળ</span>
    <span class="rc2-box">${tick(resOwn)}</span>
    <span>ભાડાનું</span>
    <span class="rc2-box">${tick(resRent)}</span>
    <span>ઝૂંપડપટ્ટીનું</span>
    <span class="rc2-box">${tick(resSlum)}</span>
  </div>

  <table class="rc2-status-tbl">
    <tr>
      <td style="width:34%;">અમો હાલમાં રેશનકાર્ડ ધરાવતા નથી</td>
      <td class="rc2-center rc2-bold" style="width:16%;">${tick(noCardTick)}</td>
      <td style="width:34%;">સ્થળાંતર કરેલ છે.</td>
      <td class="rc2-center rc2-bold" style="width:16%;">${tick(migratedTick)}</td>
    </tr>
  </table>

  <div style="margin:4px 0; overflow-wrap:anywhere;">
    ${field(d.new_card_reason, 180)} કારણોસર નવું કાર્ડ આપવા વિનંતી છે.કુટુંબના સભ્યોની વિગત સામેલ પત્રકમા રજૂ કરુ છું.
  </div>

  <div class="rc2-bank">
    <div>૨.૦ બેંક એકાઉન્ટની વિગત</div>
    <div class="rc2-bank-ind">બેંકનું નામ ${field(d.bank_name, 145)} અને એકાઉન્ટ નંબર ${field(d.bank_account_no, 145)}</div>
    <div class="rc2-bank-ind">આઇ.એફ.એસ. કોડ ${field(d.bank_ifsc, 160)}</div>
    <div class="rc2-bank-ind">બેંકનું સ્થળ ${field(d.bank_branch_place, 175)}</div>
  </div>

  <div class="rc2-lpg-line">
    <span>૩.૦ ગેસ કનેકશન ધરાવો છો કે કેમ ?</span>
    <table class="rc2-lpg-tbl">
      <tr>
        <td style="width:20%;">હા</td>
        <td class="rc2-bold" style="width:30%;">${tick(lpgYes)}</td>
        <td style="width:20%;">ના</td>
        <td class="rc2-bold" style="width:30%;">${tick(lpgNo)}</td>
      </tr>
    </table>
  </div>

  <div class="rc2-sig-right">
    ............................................<br>
    (અરજદારની સહી/અંગૂઠાનું નિશાન)
  </div>

  <div class="rc2-dots rc2-center">...................................................................................................</div>

  <div style="text-indent:36px; margin:6px 0;">
    હું અરજદાર મારા ધર્મના સોગંદ પર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આપી જણાવું છું કે ઉપર દર્શાવેલ વિગતો સાચી છે અને આ વિગતો જો ખોટી સાબિત ઠરશે તો હું સજાને પાત્ર થઇશ.
  </div>

  <div class="rc2-sig-right">
    ............................................<br>
    (અરજદારની સહી/અંગૂઠાનું નિશાન)
  </div>

  <div class="rc2-dots rc2-center" style="margin-top:16px;">...................................................................................................</div>
  <div class="rc2-p1-foot">::-૧-::</div>
  <div style="text-align:right; margin-right:64px;">(પાછળ જુઓ)</div>
</div>

<!-- PAGE 2 (LANDSCAPE) -->
<div class="rc2-land-sec">
  <table class="rc2-mem-tbl">
    <thead>
      <tr>
        <th colspan="8" style="font-size:10.4pt; font-weight:700; padding:4px;">નવા બારકોડેડ રેશનકાર્ડ માટે કુટુંબના સભ્યોની વિગતો</th>
      </tr>
      <tr>
        <th style="width:4%; vertical-align:top; padding-top:6px; font-weight:400;">અ.ન.</th>
        <th style="width:26%; vertical-align:top; padding-top:6px; font-weight:400;">
          <div>નામ</div>
          <div style="margin-top:2px;">અટક &nbsp;&nbsp;&nbsp; નામ &nbsp;&nbsp;&nbsp; પિતા/પતિનું નામ</div>
        </th>
        <th class="rc2-vth" style="width:9.5%;"><span class="rc2-vtxt">જન્મ તારીખ</span></th>
        <th class="rc2-vth" style="width:9.5%;"><span class="rc2-vtxt">સ્ત્રી/પુરૂષ/ટ્રાન્સજે<br>ન્ડર</span></th>
        <th class="rc2-vth" style="width:12%;"><span class="rc2-vtxt">કુટુંબના મુખ્ય<br>મહિલા સાથે સંબંધ</span></th>
        <th class="rc2-vth" style="width:13%;"><span class="rc2-vtxt">ચૂંટણી ઓળખકાર્ડ<br>નંબર</span></th>
        <th class="rc2-vth" style="width:14.5%;"><span class="rc2-vtxt">આધાર કાર્ડ નંબર</span></th>
        <th class="rc2-vth" style="width:11.5%;"><span class="rc2-vtxt">મોબાઇલ નંબર</span></th>
      </tr>
    </thead>
    <tbody>
      ${memberRows}
    </tbody>
  </table>

  <div class="rc2-sig-right" style="margin-top:22px;">
    ........................................<br>
    (અરજદારની સહી/અંગૂઠાનું નિશાન)
  </div>

  <div class="rc2-proofs">
    <div style="font-weight:700; text-decoration:underline;">બીડાણ કરવાના પૂરાવા :</div>
    <div>૧.ચૂંટણી ઓળખકાર્ડની ઝેરોક્ષ.૨૦ વર્ષથી ઉપરના સભ્યોએ ચૂંટણી ઓળખકાર્ડ આપવું ફરજીયાત છે.</div>
    <div>૨.રહેણાંકના પુરાવાની નકલ.</div>
    <div>૩.માલિકીના કિસ્સામાં આકારણીપત્રક/મિલકત વેરાની પહોંચ/પ્રોપર્ટી કાર્ડની નકલ રજૂ કરવી.</div>
    <div>૪.ભાડાના કિસ્સામાં ભાડા કરાર,મકાન માલિકની સંમતી તથા મિલકતનો પુરાવો રજૂ કરવો.</div>
    <div>૫.ઝુંપડપટ્ટીનાં કિસ્સામાં આધારકાર્ડ કે ચૂંટણીકાર્ડની નકલા રજૂ કરવી.</div>
    <div>૬.જે સભ્યના આધારકાર્ડ ન6બર – મોબાઇલ નંબર અને બેંક એકાઉન્ટ નંબર હોય તો તેની વિગત આપવી.</div>
    <div>નોંધ-તમામ પુરાવાની સ્વયં પ્રમાણીત ઝેરોક્ષ નકલ આપવાની ફરજીયાત છે પરંતુ કોઇ એફીડેવીડ કરવાની રહેશે નહિ.</div>
  </div>
</div>

<!-- PAGES 3–5 (PORTRAIT) -->
<div class="rc2-port-sec">
  <!-- PAGE 3: OFFICE USE & NOTES -->
  <div class="rc2-office-hdr">(કચેરીના ઉપયોગ માટે)</div>
  <div class="rc2-dots rc2-center">............................................................................................................................</div>
  <div>૧.અરજી મંજૂર/નામંજૂર</div>
  <div class="rc2-card-boxes">
    <span>૨.મંજૂર કરેલ કાર્ડનો પ્રકાર :- &nbsp; AAY</span>
    <span class="rc2-big-box"></span>
    <span>BPL</span>
    <span class="rc2-big-box"></span>
    <span>APL-1</span>
    <span class="rc2-big-box"></span>
    <span>APL-2</span>
    <span class="rc2-big-box"></span>
  </div>
  <div>૩.અરજી નામંજૂર કર્યાના કારણો</div>

  <div class="rc2-off-sig">
    <strong>મામલતદાર/ઝોનલ અધિકારીની સહી</strong><br>
    <strong>તારીખ.................................</strong><br>
    <strong>નામ....................................</strong>
  </div>

  <div class="rc2-notes">
    <div>નોંધ :-</div>
    <div>૧. અરજીનું ફોર્મ શહેરી વિસ્તારમાં ઝોનલ કચેરી/જનસેવા કેન્દ્ર/ATVTમાં મળશે અને તે ભરીને ઝોનલ કચેરી/જનસેવા કેન્દ્ર/ATVTમાં આપવાનું રહેશે,ફી અરજી સાથે રોકડેથી ભરવાની રહેશે.</div>
    <div>૨. ફીનું ધોરણ</div>
    <div class="rc2-fee-grid">
      <div>APL 1</div><div>રૂ ૨૦/-</div>
      <div>APL 2</div><div>રૂ ૪૦/-</div>
      <div>BPL-AAY</div><div>નિ:શુલ્ક</div>
    </div>
    <div>૩.અરજી મંજુર કરવાની સતા મામલતદાશ્રી/ઝોનલ અધિકારીશ્રીને છે.</div>
  </div>

  <!-- PAGE 4: PATRAK 1 (RURAL) -->
  <div class="new-page"></div>
  <div class="rc2-patrak-title">
    પત્રક-૧<br>
    ગ્રામ્ય વિસ્તારમાં બારકોડેડ રેશનકાર્ડ મેળવવા માટે અરજદાર આપવાની માહિતીનું પત્રક
  </div>
  <table class="rc2-p-tbl">
    <thead>
      <tr>
        <th class="rc2-p-num">ક્રમ</th>
        <th>વિગત</th>
        <th style="width:24%;">હા કે ના</th>
      </tr>
    </thead>
    <tbody>
      ${renderPatrakRows(PATRAK_1_ROWS, 'rural', d)}
    </tbody>
  </table>
  <div class="rc2-patrak-decl">
    <div class="rc2-center rc2-bold">એકરાર</div>
    <div style="text-indent:36px;">
      આથી હું પૂર્વક જાહેર કરુ છું કે,માહિતી પત્રકમાં આપેલ માહિતી અને પુરાવઓ સાચા અને ખરા છે.અને જો કોઇ માહિતી કે પુરાવા ખોટા જાહેર થશે તો માહિતી આધારે મેળવેલ બારકોડેડ રેશનકાર્ડ રદ કરવા માટે કાયદેસરની કાર્યવાહી કરી શકો છે તેની બાંહેધરી આપું છું.
    </div>
    <div class="rc2-patrak-foot">
      <div>તારીખ ${field(appDate, 110)}</div>
      <div>અરજદારશ્રીની સહી</div>
    </div>
  </div>

  <!-- PAGE 5: PATRAK 2 (URBAN) -->
  <div class="new-page"></div>
  <div class="rc2-patrak-title">
    પત્રક-૨<br>
    શહેરી વિસ્તારમાં બારકોડેડ રેશનકાર્ડ મેળવવા માટે અરજદાર આપવાની માહિતીનું પત્રક
  </div>
  <table class="rc2-p-tbl">
    <thead>
      <tr>
        <th class="rc2-p-num">ક્રમ</th>
        <th>વિગત</th>
        <th style="width:24%;">હા કે ના</th>
      </tr>
    </thead>
    <tbody>
      ${renderPatrakRows(PATRAK_2_ROWS, 'urban', d)}
    </tbody>
  </table>
  <div class="rc2-patrak-decl">
    <div class="rc2-center rc2-bold">એકરાર</div>
    <div style="text-indent:36px;">
      આથી હું પૂર્વક જાહેર કરુ છું કે,માહિતી પત્રકમાં આપેલ માહિતી અને પુરાવઓ સાચા અને ખરા છે.અને જો કોઇ માહિતી કે પુરાવા ખોટા જાહેર થશે તો માહિતી આધારે મેળવેલ બારકોડેડ રેશનકાર્ડ રદ કરવા માટે કાયદેસરની કાર્યવાહી કરી શકો છે તેની બાંહેધરી આપું છું.
    </div>
    <div class="rc2-patrak-foot">
      <div>તારીખ ${field(appDate, 110)}</div>
      <div>અરજદારશ્રીની સહી</div>
    </div>
  </div>
</div>
`;
}
