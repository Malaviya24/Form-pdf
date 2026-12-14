import { clean, date, esc, field } from '../../shared/helpers.js';

function renderPinBoxes(v) {
  const digits = clean(v)
    .replace(/[૦-૯]/g, (d) => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d)))
    .replace(/\D/g, '')
    .slice(0, 6);
  const cells = [];
  for (let i = 0; i < 6; i++) {
    const ch = digits[i] || '';
    cells.push(`<span class="rc3-pin-cell">${ch ? esc(ch) : ''}</span>`);
  }
  return `<span class="rc3-pin-wrap">${cells.join('')}</span>`;
}

const cellVal = (v) => (clean(v) ? `<span class="rc3-bold">${esc(clean(v))}</span>` : '');

const GU_NUMS = ['૧', '૨', '૩'];

export default function renderRationCardNameAddition(d = {}) {
  const appDate = date(d.date);
  const topDateHtml = appDate
    ? `<span class="filled">${esc(appDate)}</span>`
    : `<span class="rc3-date-skel">&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;/૨૦૧</span>`;

  const memberRows = GU_NUMS.map((guNum, idx) => {
    const i = idx + 1;
    return `
      <tr class="rc3-mem-row">
        <td class="rc3-center">${guNum}</td>
        <td>${cellVal(d[`add_m${i}_name`])}</td>
        <td class="rc3-center">${cellVal(date(d[`add_m${i}_dob`]))}</td>
        <td class="rc3-center">${cellVal(d[`add_m${i}_gender`])}</td>
        <td>${cellVal(d[`add_m${i}_relation`])}</td>
        <td class="rc3-center">${cellVal(d[`add_m${i}_voter_id`])}</td>
        <td class="rc3-center">${cellVal(d[`add_m${i}_aadhaar`])}</td>
        <td class="rc3-center">${cellVal(d[`add_m${i}_mobile`])}</td>
      </tr>`;
  }).join('');

  return `
<style>
  @page rc3_a4 {
    size: A4;
    margin: 10mm 13mm;
  }
  .rc3-doc {
    page: rc3_a4;
    color: #000;
  }
  .rc3-page {
    font-size: 9.4pt;
    line-height: 1.44;
    color: #000;
  }
  .rc3-bold {
    font-weight: 700;
    color: #000;
  }
  .rc3-center {
    text-align: center;
  }
  .rc3-num {
    text-align: center;
    font-size: 10.6pt;
    margin: 0 0 1px 0;
  }
  .rc3-title {
    text-align: center;
    font-size: 10.6pt;
    text-decoration: underline;
    margin: 0 0 4px 0;
  }
  .rc3-date-right {
    text-align: right;
    font-size: 9.4pt;
    margin-bottom: 2px;
  }
  .rc3-to {
    line-height: 1.48;
    margin-bottom: 3px;
  }
  .rc3-name-sub {
    margin-left: 70px;
    font-size: 8.6pt;
    line-height: 1.15;
    margin-bottom: 4px;
  }
  .rc3-addr-lines {
    line-height: 1.62;
    overflow-wrap: anywhere;
  }
  .rc3-pin-wrap {
    display: inline-flex;
    vertical-align: middle;
    margin-left: 4px;
  }
  .rc3-pin-cell {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 19px;
    height: 19px;
    border: 1px solid #000;
    border-left: none;
    font-weight: 700;
    font-size: 9.2pt;
    line-height: 1;
  }
  .rc3-pin-cell:first-child {
    border-left: 1px solid #000;
  }
  .rc3-para {
    margin: 4px 0;
    line-height: 1.5;
    overflow-wrap: anywhere;
  }
  .rc3-bullet {
    margin: 3px 0 4px 20px;
  }
  .rc3-tbl {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin: 3px 0 6px 0;
  }
  .rc3-tbl th,
  .rc3-tbl td {
    border: 1px solid #000;
    padding: 3px 4px;
    font-size: 8.2pt;
    line-height: 1.28;
    overflow-wrap: anywhere;
  }
  .rc3-tbl th {
    font-weight: 400;
    text-align: center;
    vertical-align: middle;
  }
  .rc3-vth {
    height: 86px;
    padding: 3px 2px !important;
  }
  .rc3-vtxt {
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    display: inline-block;
    white-space: nowrap;
    line-height: 1.15;
  }
  .rc3-name-th {
    vertical-align: bottom !important;
    padding-bottom: 4px !important;
  }
  .rc3-mem-row td {
    height: 24px;
    vertical-align: middle;
  }
  .rc3-spec-hdr {
    text-decoration: underline;
    margin: 6px 0 2px 0;
  }
  .rc3-spec-sub {
    margin-left: 22px;
    line-height: 1.62;
  }
  .rc3-p2-notes-hdr {
    text-decoration: underline;
    margin-bottom: 4px;
  }
  .rc3-p2-notes {
    margin-left: 22px;
    line-height: 1.72;
    font-size: 10pt;
  }
  .rc3-p2-note-row {
    display: flex;
    gap: 10px;
    margin-bottom: 4px;
  }
  .rc3-p2-note-n {
    width: 18px;
    flex-shrink: 0;
  }
  .rc3-dash {
    border: 0;
    border-top: 1px dashed #000;
    margin: 14px 0 10px 0;
  }
  .rc3-ekarar {
    text-align: center;
    margin: 4px 0 6px 0;
    font-size: 10.4pt;
  }
  .rc3-sig-right {
    text-align: right;
    margin: 18px 0 6px 0;
    line-height: 1.65;
    break-inside: avoid;
  }
  .rc3-p3-hdr {
    text-align: center;
    font-weight: 700;
    font-size: 11pt;
    text-decoration: underline;
    margin-bottom: 4px;
  }
  .rc3-p3-list {
    margin: 14px 0 0 18px;
    line-height: 2;
    font-size: 10.2pt;
  }
  .rc3-box {
    display: inline-block;
    width: 24px;
    height: 13px;
    border: 1px solid #000;
    vertical-align: middle;
    margin: 0 12px 0 4px;
  }
  .rc3-p3-off {
    margin-left: 55%;
    margin-top: 22px;
    line-height: 1.65;
    font-size: 10pt;
  }
</style>

<div class="rc3-doc">
<!-- PAGE 1 -->
<div class="rc3-page">
  <div class="rc3-num">નમૂનો નં:- ૩</div>
  <div class="rc3-title">ચાલુ કૌટુંબિક બારકોડેડ રેશનકાર્ડમાં નામ ઉમેરવા માટેનું અરજી ફોર્મ (વિનામૂલ્યે)</div>

  <div class="rc3-date-right">તારીખ: ${topDateHtml}</div>

  <div class="rc3-to">
    પ્રતિ,<br>
    મામલતદારશ્રી/ઝોનલ અધિકારીશ્રી,<br>
    તાલુકો/ઝોન: ${field(d.office_taluka, 145)} જિલ્લો : ${field(d.district, 125)}<br>
    મારા નામે ${field(d.name, 260)}
  </div>
  <div class="rc3-name-sub">અટક &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; નામ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; પિતા/પતિનું નામ</div>

  <div class="rc3-addr-lines">
    <div>૧.૧ પુરૂ સરનામુ:– ઘરનં./નામ :– ${field(d.house_no_name, 250)}</div>
    <div>૧.૨ શેરી/મહોલ્લો/ફળીયું/સોસાયટીનું નામ:– ${field(d.street_locality, 225)}</div>
    <div>૧.૩ વોર્ડ નં :– ${field(d.ward_no, 85)} &nbsp; ૧.૪ ગામ/શહેરનું નામ . :– ${field(d.village, 175)}</div>
    <div>૧.૫ તાલુકો :– ${field(d.taluka, 85)} &nbsp; ૧.૬ જિલ્લો: ${field(d.district, 85)} &nbsp; ૧.૭ પીન કોડ નંબર :– ${renderPinBoxes(d.pincode)}</div>
    <div>૧.૮ ઇ-મેઇલ આઇડી : ${field(d.email, 130)} &nbsp; બારકોડેડ રેશનકાર્ડ નંબર ${field(d.ration_card_no, 165)}</div>
  </div>

  <div class="rc3-para">
    કુટુંબના ${field(d.family_members_count, 50)} સભ્યોસભ્યોનું રેશનકાર્ડ ધરાવીએ છીએ આ પત્રકમાં દર્શાવેલ સભ્યનો અમારા કુટુંબમાં ઉમેરો થયેલ હોઇ અમારા કાર્ડમાં નામ ઉમેરવા વિનંતી છે. અસલ કાર્ડ સામેલ છે.
  </div>

  <div class="rc3-bullet">• &nbsp;&nbsp;ઉમેરવાના નામોની વિગત નીચે મુજબ છે .</div>

  <table class="rc3-tbl">
    <thead>
      <tr>
        <th class="rc3-vth" style="width:4%;"><span class="rc3-vtxt">અ.નં</span></th>
        <th class="rc3-name-th" style="width:25%;">
          <div style="margin-bottom:26px;">નામ</div>
          <div style="font-size:7.6pt;">અટક &nbsp;&nbsp; નામ &nbsp;&nbsp; પિતા/પતિનું નામ</div>
        </th>
        <th class="rc3-vth" style="width:10%;"><span class="rc3-vtxt">જન્મ તારીખ</span></th>
        <th class="rc3-vth" style="width:8%;"><span class="rc3-vtxt">સ્ત્રી/પુરૂષ/ ટ્રાન્સજેન્ડર</span></th>
        <th class="rc3-vth" style="width:12%;"><span class="rc3-vtxt">કુટુંબના મુખ્ય મહિલા<br>સાથે સંબંધ.</span></th>
        <th class="rc3-vth" style="width:13%;"><span class="rc3-vtxt">ચૂંટણી ઓળખકાર્ડ નંબર</span></th>
        <th class="rc3-vth" style="width:15%;"><span class="rc3-vtxt">આધાર કાર્ડ નંબર</span></th>
        <th class="rc3-vth" style="width:13%;"><span class="rc3-vtxt">મોબાઇલ નંબર</span></th>
      </tr>
    </thead>
    <tbody>
      ${memberRows}
    </tbody>
  </table>

  <div class="rc3-spec-hdr">વિશેષ માહિતી (નોંધ 3 માટે) :</div>
  <div class="rc3-spec-sub">
    <div>અગાઉનું સરનામું :–</div>
    <div>૨.૧ પુરૂ સરનામુ:– ઘરનં./નામ :– ${field(d.prev_house_no_name, 200)}</div>
    <div>૨.૨ શેરી/મહોલ્લો/ફળીયું/સોસાયટીનું નામ:– ${field(d.prev_street_locality, 195)}</div>
    <div>૨.૩ વોર્ડ નં :– ${field(d.prev_ward_no, 85)} &nbsp; ૨.૪ ગામ/શહેરનું નામ . :– ${field(d.prev_village, 170)}</div>
    <div>૨.૫ તાલુકો :– ${field(d.prev_taluka, 85)} &nbsp; ૨.૬ જિલ્લો: ${field(d.prev_district, 85)} &nbsp; ૨.૭ પીન કોડ નંબર :– ${renderPinBoxes(d.prev_pincode)}</div>
    <div style="margin-top:2px;">• &nbsp;&nbsp;જે બારકોડેડ રેશનકાર્ડમાં નામ છે તે બારકોડેડ રેશનકાર્ડનો નંબર ${field(d.prev_ration_card_no, 165)} :–</div>
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="rc3-page" style="font-size:10.2pt; line-height:1.68;">
  <div class="rc3-p2-notes-hdr">નોંધ:–</div>
  <div class="rc3-p2-notes">
    <div class="rc3-p2-note-row">
      <div class="rc3-p2-note-n">1.</div>
      <div>કુટુંબના ૨૦ વર્ષથી વધુ ઉંમરના સભ્યોના ચૂંટણી ઓળખકાર્ડ આપવું ફરજિયાત છે.</div>
    </div>
    <div class="rc3-p2-note-row">
      <div class="rc3-p2-note-n">2.</div>
      <div>આધારકાર્ડ નંબર કે ચૂંટણી ઓળખકાર્ડ નંબર આપેલા હોય તે વ્યક્તિની જન્મ તારીખની વિગત આપવી મરજીયાત છે. તે સિવાય વ્યક્તિની જન્મ તારીખની વિગત આપવી.</div>
    </div>
    <div class="rc3-p2-note-row">
      <div class="rc3-p2-note-n">3.</div>
      <div>લગ્નના કારણે નામ ઉમેરવાનાં પ્રસંગે અગાઉ બારકોડેડ રેશનકાર્ડનો નંબર અને અગાઉના રહેણાંકની વિગત વિશેષ માહિતીમાં ફરજિયાત આપવાની રહેશે.</div>
    </div>
    <div class="rc3-p2-note-row">
      <div class="rc3-p2-note-n">4.</div>
      <div>તમામ પુરાવાની સ્વયં પ્રામાણીત ઝેરોક્ષ નકલ આપવાની ફરજીયાત છે. પરંતુ કોઇ એફીડેવીટ કરવાની રહેશે નહિ.</div>
    </div>
    <div class="rc3-p2-note-row">
      <div class="rc3-p2-note-n">5.</div>
      <div>નામ ઉમેરવા માટે કોઇ ફી ચુકવવાની રહેશે નહિ.</div>
    </div>
  </div>

  <hr class="rc3-dash">

  <div class="rc3-ekarar">–: એકરાર :–</div>
  <div class="rc3-para" style="text-indent:38px;">
    હું અરજદાર મારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આપી જણાવું છું કે ઉપર દર્શાવેલ વિગતો સાચી છે અને આ વિગતો જો ખોટી સાબિત ઠરશે તો હું સજાને પાત્ર થઇશ.
  </div>

  <div class="rc3-sig-right">
    <div>...............................................</div>
    <div>(અરજદારની સહી/અંગૂઠાનું નિશાન)</div>
    <div style="margin-top:8px;">નામ :– ${field(d.name, 175)}</div>
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 3 -->
<div class="rc3-page">
  <div class="rc3-p3-hdr">(કચેરીના ઉપયોગ માટે)</div>
  <hr class="rc3-dash" style="margin:2px 0 10px 0;">

  <div class="rc3-p3-list">
    <div>1. &nbsp;&nbsp;અરજી મંજૂર /નામંજૂર</div>
    <div>
      2. &nbsp;&nbsp;મંજૂર કરેલ કાર્ડનો પ્રકાર:- &nbsp;AAY <span class="rc3-box"></span> BPL <span class="rc3-box"></span> APL <span class="rc3-box"></span> APL2 <span class="rc3-box"></span>
    </div>
    <div>3. &nbsp;&nbsp;અરજી નામંજૂર કર્યાના કારણો</div>
  </div>

  <div class="rc3-p3-off">
    મામલતદાર/ઝોનલ અધિકારીની સહી<br>
    તારીખ :–<br>
    નામ ......................................
  </div>
</div>
</div>
`;
}
