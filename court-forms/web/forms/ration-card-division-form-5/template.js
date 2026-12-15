import { clean, date, esc, field, tick } from '../../shared/helpers.js';

const PATRAK_1_ROWS = [
  'કુટુંબ યાંત્રિક રીતે ચાલતું 3 કે 4 પૈડાનું વાહન ધરાવે છે ?',
  'કુટુંબ યાંત્રિક માછીમારીની બોટ ધરાવે છે ?',
  'કુટુંબ કોઇપણ સભ્ય સરકારી કર્મચારી છી ?',
  'કુટુંબનો કોઇપણ સભ્ય માસિક રૂ.૧૦,૦૦૦ થી વધુ આવક ધરાવે છે ?<br>(જો ના તો આવકા દાખલો રજૂ કરવો)',
  'કુટુંબનો કોઇપણ સભ્ય આવકવેરો કે વ્યવસાય વેરો ચૂકવે છે ?',
  'કુટુંબ પાંચ એકર કે તેથી વધુ, બે કે તેથી વધુ સિઝનમાં પાક લેતી પિયતવાળી જમીન ધારણ કરે છે ?<br>(જમીન ધરાવતા કુટુંબે ૭/૧૨ નો ઉતરો રજુ કરવો)',
  'કુટુંબ ૭.૫ એકર કે તેથી જમીન સાથે પિયત માટેનું સાધન કરે છે<br>(જમીન અંગે ૭/૧૨ નો ઉતારો રજુ કરવો)',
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

const GU_NUMS = ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯', '૧૦', '૧૧'];

function renderPatrakTable(rows, prefix, d) {
  return rows
    .map((htmlLabel, idx) => {
      const val = clean(d[`${prefix}_q${idx + 1}`]);
      return `
      <tr>
        <td class="rc5-p-num">${GU_NUMS[idx]}</td>
        <td>${htmlLabel}</td>
        <td class="rc5-p-ans">${val ? esc(val) : ''}</td>
      </tr>`;
    })
    .join('');
}

export default function renderRationCardDivisionForm5(d = {}) {
  const appDate = date(d.date);
  const topDateHtml = appDate
    ? `<span class="filled">${esc(appDate)}</span>`
    : `<span class="rc5-date-skel">&nbsp;&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;/૨૦</span>`;

  const resType = clean(d.residence_type);
  const resOwn = resType === 'માલિકીનું';
  const resRent = resType === 'ભાડાનું';
  const resSlum = resType === 'ઝૂંપડપટ્ટીનું';

  const lpgChoice = clean(d.has_lpg_connection);
  const lpgYes = lpgChoice === 'હા';
  const lpgNo = lpgChoice === 'ના';

  const sepRows = [1, 2, 3]
    .map((i) => {
      const mName = clean(d[`sep_member_${i}_name`]);
      const mSer = clean(d[`sep_member_${i}_serial_no`]);
      const hasAny = Boolean(mName || mSer);
      return `
      <tr class="rc5-sep-row">
        <td class="rc5-center rc5-bold">${hasAny ? GU_NUMS[i - 1] : ''}</td>
        <td class="rc5-bold">${mName ? esc(mName) : ''}</td>
        <td class="rc5-center rc5-bold">${mSer ? esc(mSer) : ''}</td>
      </tr>`;
    })
    .join('');

  return `
<style>
  @page rc5_a4 {
    size: A4;
    margin: 9mm 12mm;
  }
  .rc5-doc {
    page: rc5_a4;
    font-size: 8.9pt;
    line-height: 1.32;
    color: #000;
  }
  .rc5-bold {
    font-weight: 700;
    color: #000;
  }
  .rc5-center {
    text-align: center;
  }
  .rc5-hdr-wrap {
    position: relative;
    padding-right: 118px;
  }
  .rc5-photo-box {
    position: absolute;
    top: 2px;
    right: 0;
    width: 102px;
    height: 106px;
    border: 1.5px solid #000;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 8.6pt;
    line-height: 1.28;
    color: #1d4ed8;
    padding: 4px;
  }
  .rc5-form-no {
    text-align: center;
    font-size: 10.6pt;
    margin-bottom: 1px;
  }
  .rc5-main-title {
    text-align: center;
    font-size: 9.8pt;
    margin-bottom: 4px;
  }
  .rc5-to-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }
  .rc5-date-skel {
    letter-spacing: 0.4px;
  }
  .rc5-para {
    margin: 3px 0;
    line-height: 1.38;
    overflow-wrap: anywhere;
  }
  .rc5-sep-tbl {
    width: 100%;
    border-collapse: collapse;
    margin: 5px 0 8px 0;
  }
  .rc5-sep-tbl th,
  .rc5-sep-tbl td {
    border: 1px solid #000;
    padding: 2px 6px;
    font-size: 9pt;
    line-height: 1.3;
  }
  .rc5-sep-tbl th {
    font-weight: 400;
    text-align: left;
  }
  .rc5-sep-row td {
    height: 18px;
  }
  .rc5-res-line {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    margin: 4px 0;
  }
  .rc5-box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 46px;
    height: 16px;
    border: 1px solid #000;
    font-weight: 700;
    font-size: 10pt;
    vertical-align: middle;
  }
  .rc5-lpg-line {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 4px 0;
  }
  .rc5-lpg-tbl {
    border-collapse: collapse;
    width: 280px;
  }
  .rc5-lpg-tbl td {
    border: 1px solid #000;
    padding: 1px 6px;
    text-align: center;
    font-size: 9pt;
    height: 19px;
  }
  .rc5-bank {
    margin: 3px 0 5px 0;
    line-height: 1.44;
  }
  .rc5-bank-ind {
    margin-left: 18px;
  }
  .rc5-proofs {
    margin: 4px 0;
    line-height: 1.4;
  }
  .rc5-proof-item {
    margin-left: 18px;
  }
  .rc5-sig-right {
    text-align: right;
    margin: 22px 0 4px 0;
    line-height: 1.32;
    break-inside: avoid;
  }
  .rc5-ekarar-title {
    text-align: center;
    margin: 3px 0 1px 0;
  }
  .rc5-office-hdr {
    text-align: center;
    font-weight: 700;
    text-decoration: underline;
    font-size: 10pt;
    margin: 4px 0 2px 0;
  }
  .rc5-office-dots {
    letter-spacing: 0.6px;
    margin-bottom: 2px;
  }
  .rc5-card-boxes {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 3px;
  }
  .rc5-big-box {
    display: inline-block;
    width: 46px;
    height: 24px;
    border: 1px solid #000;
    vertical-align: middle;
  }
  .rc5-sm-box {
    display: inline-block;
    width: 44px;
    height: 15px;
    border: 1px solid #000;
    vertical-align: middle;
    margin: 0 18px 0 10px;
  }
  .rc5-off-sig {
    margin-left: 52%;
    margin-top: 28px;
    line-height: 1.38;
  }
  .rc5-notes {
    margin-top: 4px;
    line-height: 1.35;
    font-size: 8.7pt;
  }
  .rc5-fee-grid {
    display: grid;
    grid-template-columns: 110px 1fr;
    margin-left: 24px;
    line-height: 1.42;
  }
  .rc5-patrak-title {
    text-align: center;
    font-size: 10pt;
    line-height: 1.38;
    margin: 14px 0 4px 0;
  }
  .rc5-p-tbl {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 6px;
  }
  .rc5-p-tbl th,
  .rc5-p-tbl td {
    border: 1px solid #000;
    padding: 3px 6px;
    font-size: 8.8pt;
    line-height: 1.3;
    vertical-align: top;
  }
  .rc5-p-tbl th {
    text-align: center;
    font-weight: 400;
  }
  .rc5-p-num {
    width: 6%;
    text-align: center;
  }
  .rc5-p-ans {
    width: 24%;
    text-align: center;
    font-weight: 700;
    vertical-align: middle !important;
  }
  .rc5-patrak-decl {
    margin: 6px 0;
    break-inside: avoid;
  }
  .rc5-patrak-foot {
    margin-top: 8px;
    line-height: 1.65;
    break-inside: avoid;
  }
</style>

<div class="rc5-doc">
  <!-- PAGE 1 HEADER & APPLICATION -->
  <div class="rc5-hdr-wrap">
    <div class="rc5-photo-box">
      અરજદારનો<br>પાસપોર્ટ<br>સાઇઝ<br>નોફોટો
    </div>

    <div class="rc5-form-no">નમૂના નં.૫</div>
    <div class="rc5-main-title">નવું બારકોડેડ રેશનકાર્ડ વિભાજનથી મેળવવા માટેનું અરજી ફોર્મ (વિનામુલ્યે)</div>

    <div class="rc5-to-row">
      <div>પ્રતિ,</div>
      <div>તારીખ:- ${topDateHtml}</div>
    </div>
    <div>મામલતદારશ્રી/ઝોનલ ઓફીસરશ્રી,</div>
    <div>તાલુકો/ઝોન ${field(d.office_taluka, 130)}</div>
    <div>જિલ્લો ${field(d.district, 120)}</div>
  </div>

  <div class="rc5-para">
    હાલ અમો શ્રી ${field(d.living_with_head_name, 115)} સાથે રહિએ છીએ.અમારુ રેશનકાર્ડ શ્રી ${field(d.existing_card_holder_name, 115)} નામે બારકોડેડ રેશનકાર્ડ નં.${field(d.ration_card_no, 115)} ધરાવીએ છીએ કુટુંબમાં ${field(d.family_members_count, 36)} સભ્યો છે.તેમાંથી નીચે મુજબના સભ્યો ${field(d.division_reason, 115)} કારણોસર અલગ થયા છીએ.
  </div>

  <table class="rc5-sep-tbl">
    <thead>
      <tr>
        <th style="width:32%;">ક્રમ</th>
        <th style="width:33%;">સભ્યનું નામ</th>
        <th style="width:35%;">સભ્યનો ક્રમ નં</th>
      </tr>
    </thead>
    <tbody>
      ${sepRows}
    </tbody>
  </table>

  <div class="rc5-para" style="margin-bottom:2px;">
    ૧.અમો કુટુંબમાં અલગ થયેલ કુટુંબના સભ્યો સાથે નીચેના સરનામે નવા સ્થળે હાલ રહીએ છીએ.
  </div>
  <div class="rc5-para" style="margin-top:2px;">
    ૧.૧ સરનામું:- ${field(d.current_address, 310)}
  </div>

  <div class="rc5-res-line">
    <span>૧.૨ રહેઠાણનું સ્થળ</span>
    <span class="rc5-box">${tick(resOwn)}</span>
    <span>ભાડાનું</span>
    <span class="rc5-box">${tick(resRent)}</span>
    <span>ઝૂંપડપટ્ટીનું</span>
    <span class="rc5-box">${tick(resSlum)}</span>
  </div>

  <div class="rc5-lpg-line">
    <span>૩.૦ રાંધણગેસ કનેકશન ધરાવો છો કે કેમ ?</span>
    <table class="rc5-lpg-tbl">
      <tr>
        <td style="width:18%;">હા</td>
        <td style="width:32%; font-weight:700;">${tick(lpgYes)}</td>
        <td style="width:18%;">ના</td>
        <td style="width:32%; font-weight:700;">${tick(lpgNo)}</td>
      </tr>
    </table>
  </div>

  <div class="rc5-bank">
    <div>૪.૦ બેંક એકાઉન્ટની વિગત</div>
    <div class="rc5-bank-ind">બેંકનું નામ ${field(d.bank_name, 145)} અને એકાઉન્ટ નંબર ${field(d.bank_account_no, 145)}</div>
    <div class="rc5-bank-ind">આઇ.એફ.એસ. કોડ ${field(d.bank_ifsc, 160)}</div>
    <div class="rc5-bank-ind">બેંકનું સ્થળ ${field(d.bank_branch_place, 170)}</div>
  </div>

  <div class="rc5-proofs">
    <div style="text-decoration:underline;">બીડાણ કરવાના પુરાવા</div>
    <div class="rc5-proof-item">૧.અસલ રેશનકાર્ડે</div>
    <div class="rc5-proof-item">૨.રહેણાંકના પુરાવાની નકલ.</div>
    <div class="rc5-proof-item">૩.માલીકીના કિસ્સામાં આકારણીપત્રક/મિલકત વેરાની પહોંચ/પ્રોપટી કાર્ડની નકલ રજુ કરવી.</div>
    <div class="rc5-proof-item">૪.ભાડાના કિસ્સામાં ભાદા કરાર,મકાન માલિકની સંમતી તથા મિલકતનો પુરાવો રજૂ કરવો</div>
    <div class="rc5-proof-item">૫.ઝુંપડપટ્ટીનાં કિસ્સામાં આધારકાર્ડ કે ચૂંટણીકાર્ડની નકલા રજૂ કરવી</div>
    <div>નોંધ-તમામ પુરાવાની સ્વયં પ્રમાણીત ઝેરોક્ષ નકલ આપવાની ફરજીયાત છે પરંતુ કોઇ એફીડેવીડ કરવાની રહેશે નહિ</div>
  </div>

  <div class="rc5-sig-right">
    .........................................<br>
    (અરજદારની સહી/અંગુઠાનું નિશાણ)
  </div>

  <div class="rc5-ekarar-title">–:એકરાર:–</div>
  <div class="rc5-para" style="text-indent:36px; margin-top:2px;">
    હું અરજદાર મારા ધર્મના સોગંદ પર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આપી જણાવું છું કે ઉપર દર્શાવેલ વિગતો સાચી છે અને આ વિગતો જો ખોટી સાબિત ઠરશે તો હું સજાને પાત્ર થઇશ.
  </div>

  <div class="rc5-sig-right">
    .........................................<br>
    (અરજદારની સહી/અંગુઠાનું નિશાણ)<br>
    <div style="margin-top:2px;">નામ:- ${field(d.name, 145)}</div>
  </div>

  <!-- OFFICE USE SECTION -->
  <div class="rc5-office-hdr">(કચેરીના ઉપયોગ માટે)</div>
  <div class="rc5-office-dots">............................................................................................................................</div>
  <div>૧.અરજી મંજૂર/નામંજૂર</div>
  <div class="rc5-card-boxes">
    <span>૨.મંજૂર કરેલ કાર્ડનો પ્રકાર &nbsp; AAY</span>
    <span class="rc5-big-box"></span>
    <span>BPL</span>
    <span class="rc5-big-box"></span>
    <span>APL-1</span>
    <span class="rc5-big-box"></span>
    <span>APL-2</span>
    <span class="rc5-big-box"></span>
  </div>

  <div style="margin-top:6px;">
    :- <span class="rc5-sm-box"></span><span class="rc5-sm-box"></span><span class="rc5-sm-box"></span><span class="rc5-sm-box"></span>
  </div>
  <div style="margin-top:2px;">૩.અરજી નામંજૂર કર્યાના કારણો</div>

  <div class="rc5-off-sig">
    <strong>મામલતદાર/ઝોનલ અધિકારીની સહી</strong><br>
    <strong>તારીખ.................................</strong><br>
    <strong>નામ....................................</strong>
  </div>

  <div class="rc5-notes">
    <div>નોંધ :-</div>
    <div>૧. અરજીનું ફોર્મ શહેરી વિસ્તારમાં ઝોનલ કચેરી/જનસેવા કેન્દ્ર/ATVTમાં મળશે અને તે ભરીને ઝોનલ કચેરી/જનસેવા કેન્દ્ર/ATVTમાં આપવાનું રહેશે,ફી અરજી સાથે રોકડેથી ભરવાની રહેશે.</div>
    <div>૨. ફીનું ધોરણ</div>
    <div class="rc5-fee-grid">
      <div>APL 1</div><div>રૂ ૨૦/-</div>
      <div>APL 2</div><div>રૂ ૪૦/-</div>
      <div>BPL-AAY</div><div>નિ:શુલ્ક</div>
    </div>
    <div>૩.અરજી મંજુર કરવાની સતા મામલતદાશ્રી/ઝોનલ અધિકારીશ્રીને છે.</div>
  </div>

  <!-- PATRAK 1 (RURAL) -->
  <div class="new-page"></div>
  <div class="rc5-patrak-title">
    પત્રક-૧<br>
    ગ્રામ્ય વિસ્તારમાં બારકોડેડ રેશનકાર્ડ મેળવવા માટે અરજદાર આપવાની માહિતીનું પત્રક
  </div>

  <table class="rc5-p-tbl">
    <thead>
      <tr>
        <th class="rc5-p-num">ક્રમ</th>
        <th>વિગત</th>
        <th style="width:24%;">હા કે ના</th>
      </tr>
    </thead>
    <tbody>
      ${renderPatrakTable(PATRAK_1_ROWS, 'rural', d)}
    </tbody>
  </table>

  <div class="rc5-patrak-decl">
    <div class="rc5-center rc5-bold">એકરાર</div>
    <div class="rc5-para" style="text-indent:36px;">
      આથી હું પૂર્વક જાહેર કરુ છું કે,માહિતી પત્રકમાં આપેલ માહિતી અને પુરાવઓ સાચા અને ખરા છે.અને જો કોઇ માહિતી કે પુરાવા ખોટા જાહેર થશે તો માહિતી આધારે મેળવેલ બારકોડેડ રેશનકાર્ડ રદ કરવા માટે કાયદેસરની કાર્યવાહી કરી શકો છે તેની બાંહેધરી આપું છું.
    </div>
    <div class="rc5-patrak-foot">
      <div>તારીખ ${field(appDate, 110)}</div>
      <div style="text-align:center; margin-top:26px;">અરજદારશ્રીની સહી</div>
    </div>
  </div>

  <!-- PATRAK 2 (URBAN) -->
  <div class="new-page"></div>
  <div class="rc5-patrak-title">
    પત્રક-૨<br>
    શહેરી વિસ્તારમાં બારકોડેડ રેશનકાર્ડ મેળવવા માટે અરજદાર આપવાની માહિતીનું પત્રક
  </div>

  <table class="rc5-p-tbl">
    <thead>
      <tr>
        <th class="rc5-p-num">ક્રમ</th>
        <th>વિગત</th>
        <th style="width:24%;">હા કે ના</th>
      </tr>
    </thead>
    <tbody>
      ${renderPatrakTable(PATRAK_2_ROWS, 'urban', d)}
    </tbody>
  </table>

  <div class="rc5-patrak-decl">
    <div class="rc5-center rc5-bold" style="text-decoration:underline;">એકરાર</div>
    <div class="rc5-para" style="text-indent:36px;">
      આથી હું પૂર્વક જાહેર કરુ છું કે,માહિતી પત્રકમાં આપેલ માહિતી અને પુરાવઓ સાચા અને ખરા છે.અને જો કોઇ માહિતી કે પુરાવા ખોટા જાહેર થશે તો માહિતી આધારે મેળવેલ બારકોડેડ રેશનકાર્ડ રદ કરવા માટે કાયદેસરની કાર્યવાહી કરી શકો છે તેની બાંહેધરી આપું છું.
    </div>
    <div class="rc5-patrak-foot">
      <div>તારીખ ${field(appDate, 110)}</div>
      <div style="text-align:center; margin-top:26px;">અરજદારશ્રીની સહી</div>
    </div>
  </div>
</div>
`;
}
