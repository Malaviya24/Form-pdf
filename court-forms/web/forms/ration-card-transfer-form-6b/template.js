import { clean, date, esc, field, tick } from '../../shared/helpers.js';

const cellVal = (v) => (clean(v) ? `<span class="rc6b-bold">${esc(clean(v))}</span>` : '');
const GU_NUMS = ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯', '૧૦'];

export default function renderRationCardTransferForm6b(d = {}) {
  const appDate = date(d.date);
  const resType = clean(d.residence_type);
  const lpgChoice = clean(d.has_lpg_connection);

  const p3Rows = GU_NUMS.map((guNum, idx) => {
    const i = idx + 1;
    return `
      <tr class="rc6b-p3-row">
        <td class="rc6b-center">${guNum}</td>
        <td class="rc6b-val-cell">${cellVal(d[`mem_${i}_old_name`])}</td>
        <td class="rc6b-val-cell rc6b-center">${cellVal(date(d[`mem_${i}_old_dob`]))}</td>
        <td class="rc6b-val-cell rc6b-center">${cellVal(d[`mem_${i}_old_gender`])}</td>
        <td class="rc6b-val-cell">${cellVal(d[`mem_${i}_old_relation`])}</td>
        <td class="rc6b-center rc6b-split-left">${guNum}</td>
        <td class="rc6b-val-cell">${cellVal(d[`mem_${i}_new_name`])}</td>
        <td class="rc6b-val-cell rc6b-center">${cellVal(date(d[`mem_${i}_new_dob`]))}</td>
        <td class="rc6b-val-cell rc6b-center">${cellVal(d[`mem_${i}_new_gender`])}</td>
        <td class="rc6b-val-cell">${cellVal(d[`mem_${i}_new_relation`])}</td>
        <td class="rc6b-val-cell rc6b-center">${cellVal(d[`mem_${i}_voter_id`])}</td>
        <td class="rc6b-val-cell rc6b-center">${cellVal(d[`mem_${i}_aadhaar`])}</td>
        <td class="rc6b-val-cell rc6b-center">${cellVal(d[`mem_${i}_mobile`])}</td>
      </tr>`;
  }).join('');

  return `
<style>
  @page rc6b_land {
    size: A4 landscape;
    margin: 10mm 11mm;
  }
  .rc6b-page {
    font-size: 9.7pt;
    line-height: 1.54;
    color: #000;
  }
  .rc6b-bold {
    font-weight: 700;
    color: #000;
  }
  .rc6b-center {
    text-align: center;
  }
  .rc6b-ul {
    text-decoration: underline;
  }
  .rc6b-num {
    text-align: center;
    font-size: 10.6pt;
    margin-bottom: 2px;
  }
  .rc6b-title {
    text-align: center;
    font-size: 10.6pt;
    font-weight: 700;
    text-decoration: underline;
    margin-bottom: 3px;
  }
  .rc6b-subtitle {
    text-align: center;
    font-size: 10pt;
    text-decoration: underline;
    margin-bottom: 8px;
  }
  .rc6b-to {
    line-height: 1.55;
    margin-bottom: 8px;
  }
  .rc6b-intro {
    text-indent: 42px;
    text-align: left;
    margin: 0 0 6px 0;
    line-height: 1.6;
  }
  .rc6b-bullet {
    margin: 4px 0 3px 0;
    display: flex;
    align-items: baseline;
    gap: 8px;
  }
  .rc6b-bullet-dot {
    font-weight: 700;
    width: 14px;
    flex-shrink: 0;
  }
  .rc6b-sub {
    margin: 0 0 8px 22px;
    line-height: 1.66;
    overflow-wrap: anywhere;
  }
  .rc6b-res-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 4px 12px;
    margin-top: 2px;
  }
  .rc6b-res-opt {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .rc6b-box {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 14px;
    border: 1px solid #000;
    vertical-align: middle;
    font-weight: 700;
    font-size: 9pt;
    line-height: 1;
  }
  .rc6b-yn-wrap {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-left: 8px;
    vertical-align: middle;
  }
  .rc6b-yn {
    display: inline-table;
    border-collapse: collapse;
    vertical-align: middle;
  }
  .rc6b-yn td {
    border: 1px solid #000;
    height: 15px;
    padding: 0 5px;
    text-align: center;
    vertical-align: middle;
    font-size: 8.8pt;
    line-height: 1.1;
  }
  .rc6b-yn-chk {
    width: 20px;
    font-weight: 700;
  }
  .rc6b-proof-list {
    margin: 2px 0 6px 38px;
    line-height: 1.62;
  }
  .rc6b-para {
    font-size: 9.5pt;
    line-height: 1.56;
    margin: 4px 0;
  }
  .rc6b-ekarar-hdr {
    text-align: center;
    font-size: 10pt;
    text-decoration: underline;
    margin: 6px 0 4px 0;
  }
  .rc6b-sig-wrap {
    margin-top: 10px;
    break-inside: avoid;
  }
  .rc6b-sig-right {
    text-align: right;
    line-height: 1.45;
  }
  .rc6b-name-date-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-top: 8px;
  }
  .rc6b-back {
    text-align: right;
    font-size: 9.4pt;
    margin-top: 6px;
  }
  .rc6b-p2-hdr {
    text-align: center;
    font-weight: 700;
    font-size: 11.2pt;
    text-decoration: underline;
    margin-bottom: 4px;
  }
  .rc6b-dash-line {
    border: 0;
    border-top: 1px dashed #000;
    margin: 4px 0 14px 0;
  }
  .rc6b-p2-list {
    margin: 14px 0 0 18px;
    line-height: 2.05;
    font-size: 10.3pt;
  }
  .rc6b-p2-off {
    margin-left: 55%;
    margin-top: 24px;
    line-height: 1.65;
    font-size: 10pt;
  }
  .rc6b-land-page {
    page: rc6b_land;
    break-before: page;
    padding-top: 6px;
    font-size: 9pt;
    line-height: 1.38;
    color: #000;
  }
  .rc6b-p3-title {
    text-align: center;
    font-weight: 700;
    font-size: 10.6pt;
    text-decoration: underline;
    margin: 0 0 10px 0;
  }
  .rc6b-p3-tbl {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
  }
  .rc6b-p3-tbl th,
  .rc6b-p3-tbl td {
    border: 1px solid #000;
    padding: 2px 3px;
    font-size: 7.5pt;
    line-height: 1.24;
    overflow-wrap: anywhere;
  }
  .rc6b-p3-tbl th {
    text-align: center;
    font-weight: 700;
    vertical-align: middle;
  }
  .rc6b-vth {
    height: 70px;
    vertical-align: middle !important;
    padding: 3px 2px !important;
  }
  .rc6b-vtxt {
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    display: inline-block;
    white-space: nowrap;
    line-height: 1.15;
  }
  .rc6b-split-left {
    border-left: 2px solid #000 !important;
  }
  .rc6b-p3-row td {
    height: 20px;
    vertical-align: middle;
  }
  .rc6b-val-cell {
    overflow-wrap: anywhere;
  }
  .rc6b-p3-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 14px;
    font-size: 9.2pt;
    break-inside: avoid;
  }
  .rc6b-p3-foot-right {
    text-align: left;
    line-height: 1.55;
    width: 44%;
  }
</style>

<!-- PAGE 1 -->
<div class="rc6b-page">
  <div class="rc6b-num">નમૂના નં: ૬-બ</div>
  <div class="rc6b-title">બારકોડેડ રેશનકાર્ડમાં સુધારો કરાવવા બાબત (અન્ય તાલુકા/જીલ્લામાં સ્થળાંતરનાં કિસ્સામાં)</div>
  <div class="rc6b-subtitle">અરજી ફોર્મ (વિના મૂલ્યે)</div>

  <div class="rc6b-to">
    પ્રતિ,<br>
    મામલતદારશ્રી / ઝોનલ અધિકારીશ્રી,<br>
    તાલુકો / ઝોન / ${field(d.office_taluka, 145)} જીલ્લો ${field(d.district, 125)}
  </div>

  <p class="rc6b-intro">
    અમો અરજદાર નું નામ${field(d.name, 220)} નવો બારકોડેડ રેશનકાર્ડ નંબર${field(d.ration_card_no, 165)}છે. આ નવા બારકોડેડ રેશનકાર્ડમાં નીચે મુજબની વિગતે સુધારો કરાવવાનો હોઇ તે મુજબ સુધારો કરી આપવા વિનંતી છે.
  </p>

  <div class="rc6b-bullet">
    <span class="rc6b-bullet-dot">•</span>
    <span class="rc6b-ul">હાલનું રહેણાંકનું સરનામું (આધાર પૂરાવો રજૂ કરવો)</span>
  </div>
  <div class="rc6b-sub">
    <div>પુરૂ સરનામું : ઘર નં / નામ:-${field(d.house_no_name, 160)} શેરી/મહોલ્લો/ફળીયું :-${field(d.street_locality, 145)}</div>
    <div>ગામ / શહેરનું નામ:-${field(d.village, 130)} વોર્ડ નં:-${field(d.ward_no, 65)} પીન નંબર:-${field(d.pincode, 95)}</div>
    <div>મોબાઇલ નંબર:-${field(d.mobile, 155)} ઇ-મેઇલ:-${field(d.email, 195)}</div>
    <div class="rc6b-res-row">
      <span>રહેણાંકનું સ્થળ:-</span>
      <span class="rc6b-res-opt">માલિકીનું <span class="rc6b-box">${tick(resType === 'માલિકીનું')}</span></span>
      <span class="rc6b-res-opt">ભાડાનું <span class="rc6b-box">${tick(resType === 'ભાડાનું')}</span></span>
      <span class="rc6b-res-opt">ઝૂંપડપટ્ટીનું <span class="rc6b-box">${tick(resType === 'ઝૂંપડપટ્ટીનું')}</span></span>
    </div>
  </div>

  <div class="rc6b-bullet">
    <span class="rc6b-bullet-dot">•</span>
    <span>
      ગેસ કનેકશન ધરાવો છો કે કેમ ?
      <span class="rc6b-yn-wrap">
        <table class="rc6b-yn"><tr><td>હા</td><td class="rc6b-yn-chk">${tick(lpgChoice === 'હા')}</td></tr></table>
        <table class="rc6b-yn"><tr><td>ના</td><td class="rc6b-yn-chk">${tick(lpgChoice === 'ના')}</td></tr></table>
      </span>
    </span>
  </div>
  <div class="rc6b-sub">
    <div>ગેસ કનેકશન પ્રકાર:- ${field(d.lpg_connection_type, 150)}</div>
    <div>ગેસ કનેકશન નંબર:- ${field(d.lpg_consumer_no, 150)}</div>
    <div>ગેસ એજંન્સી નામ:- ${field(d.lpg_agency_name, 150)}</div>
  </div>

  <div class="rc6b-bullet">
    <span class="rc6b-bullet-dot">•</span>
    <span>બીડાણ કરવાના પુરાવા :-</span>
  </div>
  <div class="rc6b-proof-list">
    <div>1. માલિકીના કિસ્સામાં આકારણીપત્રક/મિલકત વેરાની પહોંચ/ પ્રોપર્ટી કાર્ડની નકલ રજૂ કરવી.</div>
    <div>2. ભાડાના કિસ્સામાં ભાડા કરાર, મકાન માલિકની સંમતિ તથા મિલકતનો પુરાવો રજૂ કરવો.</div>
    <div>3. ઝૂપડપટ્ટીનાં કિસ્સામાં આધારકાર્ડ કે ચૂંટણીકાર્ડની નકલ રજૂ કરવી.</div>
  </div>

  <div class="rc6b-para">
    નોંધ : તમામ પુરાવાની સ્વયં પ્રમાણિત ઝેરોક્ષ નકલ આપવાની ફરજીયાત છે. પરંતુ કોઇ એફીડેવીટ કરવાની રહેશે નહિ. સુધારા માટે કોઇ ફી ચુકવવાની રહેશે નહિ.
  </div>

  <div class="rc6b-para" style="text-indent:36px; margin-top:8px;">
    ઉપર મુજબની વિગતે મારા અસલ રેશનકાર્ડમાં સુધારો કરી આપવા વિનંતી છે, આ સાથે મારું અસલ રેશનકાર્ડ રજૂ કરૂ છું.
  </div>

  <div class="rc6b-ekarar-hdr">–: એકરાર :–</div>
  <div class="rc6b-para" style="text-indent:36px;">
    હું અરજદાર મારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આપી જણાવું છું કે ઉપર દર્શાવેલ વિગતો સાચી છે અને આ વિગતો જો ખોટી સાબિત ઠરશે તો હું સજાને પાત્ર થઇશ.
  </div>

  <div class="rc6b-sig-wrap">
    <div class="rc6b-sig-right">
      .......................................<br>
      (અરજદારની સહી/અંગૂઠાનું નિશાન)
    </div>
    <div class="rc6b-name-date-row">
      <div>તારીખ:${field(appDate, 95)}</div>
      <div>નામ :- ${field(d.name, 195)}</div>
    </div>
    <div class="rc6b-back">પાછળ .............</div>
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="rc6b-page">
  <div class="rc6b-p2-hdr">(કચેરીના ઉપયોગ માટે)</div>
  <hr class="rc6b-dash-line">

  <div class="rc6b-p2-list">
    <div>1. &nbsp;&nbsp;અરજી મંજૂર /નામંજૂર</div>
    <div>
      2. &nbsp;&nbsp;મંજૂર કરેલ કાર્ડનો પ્રકાર:- &nbsp;<span style="white-space:nowrap;">AAY <span class="rc6b-box"></span></span> &nbsp;<span style="white-space:nowrap;">BPL <span class="rc6b-box"></span></span> &nbsp;<span style="white-space:nowrap;">APL <span class="rc6b-box"></span></span> &nbsp;<span style="white-space:nowrap;">APL2 <span class="rc6b-box"></span></span>
    </div>
    <div>3. &nbsp;&nbsp;અરજી નામંજૂર કર્યાના કારણો</div>
  </div>

  <div class="rc6b-p2-off">
    મામલતદાર/ઝોનલ અધિકારીની સહી<br>
    તારીખ :–<br>
    નામ ......................................
  </div>
</div>

<!-- PAGE 3 (LANDSCAPE) -->
<div class="rc6b-land-page">
  <div class="rc6b-p3-title">કુટુંબના સભ્યોની વિગતમાં ભૂલ છે. તેનો ક્રમ દર્શાવીને હવે પછી શું લખવાનું છે તેની વિગત આપવી.(નવું નામ ઉમેરી શકાશે નહી)</div>

  <table class="rc6b-p3-tbl">
    <thead>
      <tr>
        <th colspan="5">હાલની વિગતો</th>
        <th colspan="8" class="rc6b-split-left">સુધારેલ વિગતો</th>
      </tr>
      <tr>
        <th class="rc6b-vth" style="width:3%;"><span class="rc6b-vtxt">અ.નં</span></th>
        <th style="width:16.5%;">નામ</th>
        <th class="rc6b-vth" style="width:6.5%;"><span class="rc6b-vtxt">જન્મ તારીખ</span></th>
        <th class="rc6b-vth" style="width:4.5%;"><span class="rc6b-vtxt">સ્ત્રી/પુરૂષ</span></th>
        <th class="rc6b-vth" style="width:6.5%;"><span class="rc6b-vtxt">કુટુંબના મુખ્ય<br>વ્યક્તિ સાથે સંબંધ.</span></th>
        <th class="rc6b-vth rc6b-split-left" style="width:3%;"><span class="rc6b-vtxt">અ.નં</span></th>
        <th style="width:16%;">નામ</th>
        <th class="rc6b-vth" style="width:6.5%;"><span class="rc6b-vtxt">જન્મ તારીખ</span></th>
        <th class="rc6b-vth" style="width:5%;"><span class="rc6b-vtxt">સ્ત્રી /પુરૂષ /<br>ટ્રાન્સજેન્ડર</span></th>
        <th class="rc6b-vth" style="width:6.5%;"><span class="rc6b-vtxt">કુટુંબના મુખ્ય<br>વ્યક્તિ સાથે સંબંધ.</span></th>
        <th class="rc6b-vth" style="width:8.5%;"><span class="rc6b-vtxt">ચૂંટણી<br>ઓળખકાર્ડ નંબર</span></th>
        <th class="rc6b-vth" style="width:9.5%;"><span class="rc6b-vtxt">આધાર કાર્ડ નંબર</span></th>
        <th class="rc6b-vth" style="width:8%;"><span class="rc6b-vtxt">મોબાઇલ નંબર</span></th>
      </tr>
    </thead>
    <tbody>
      ${p3Rows}
    </tbody>
  </table>

  <div class="rc6b-p3-foot">
    <div>બારકોડેડ રેશનકાર્ડ નંબર: ${field(d.ration_card_no, 165)}</div>
    <div class="rc6b-p3-foot-right">
      <div style="text-align:center; margin-bottom:4px;">
        .........................................<br>
        (અરજદારની સહી/અંગુઠાનું નિશાન)
      </div>
      <div>અરજદારનું નામ:- ${field(d.name, 200)}</div>
      <div>તારીખ:- ${field(appDate, 130)}</div>
    </div>
  </div>
</div>
`;
}
