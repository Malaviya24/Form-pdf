import { clean, date, esc, field } from '../../shared/helpers.js';

const cellVal = (v) => (clean(v) ? `<span class="rc6a-bold">${esc(clean(v))}</span>` : '');

const P1_ROWS = [
  { label: 'નામ', oldKey: 'old_name', newKey: 'new_name' },
  { label: 'ઉંમર', oldKey: 'old_age', newKey: 'new_age' },
  { label: 'પિતા/ પતિના નામ', oldKey: 'old_father_husband_name', newKey: 'new_father_husband_name' },
  {
    label:
      'સરનામું &nbsp;&nbsp; પુરૂ &nbsp;&nbsp; સરનામુ:-<br>ઘરનં./નામ,<br>શેરી/મહોલ્લો/ફળીયું/સોસાયટીનું નામ, વોર્ડ નંબર, ગામ/શહેરનું નામ , તાલુકો , જિલ્લો, પીન કોડ નંબર',
    oldKey: 'old_address',
    newKey: 'new_address',
  },
  {
    label: 'ગેસ કનેકશન<br>ગેસ એજંન્સી નામ<br>ગામનું નામ<br>ગેસ કનેકશન નંબર',
    oldKey: 'old_gas_details',
    newKey: 'new_gas_details',
  },
  { label: 'કુટુંબના વડાનું નામ', oldKey: 'old_head_name', newKey: 'new_head_name' },
];

const GU_NUMS = ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯', '૧૦'];

export default function renderRationCardCorrectionForm6a(d = {}) {
  const appDate = date(d.date);
  const aadhaarVal = clean(d.applicant_aadhaar);
  const mobileVal = clean(d.mobile);

  let contactRowIdx = P1_ROWS.findIndex(
    (r) => clean(d[r.oldKey]) !== '' || clean(d[r.newKey]) !== '',
  );
  if (contactRowIdx === -1 && (aadhaarVal || mobileVal)) {
    contactRowIdx = 0;
  }

  const p1TableRows = P1_ROWS.map((row, idx) => {
    const showContact = idx === contactRowIdx;
    return `
      <tr>
        <td class="rc6a-lbl-cell">${row.label}</td>
        <td class="rc6a-val-cell">${cellVal(d[row.oldKey])}</td>
        <td class="rc6a-val-cell">${cellVal(d[row.newKey])}</td>
        <td class="rc6a-val-cell rc6a-center">${showContact ? cellVal(aadhaarVal) : ''}</td>
        <td class="rc6a-val-cell rc6a-center">${showContact ? cellVal(mobileVal) : ''}</td>
      </tr>`;
  }).join('');

  const p3Rows = GU_NUMS.map((guNum, idx) => {
    const i = idx + 1;
    return `
      <tr class="rc6a-p3-row">
        <td class="rc6a-center">${guNum}</td>
        <td class="rc6a-val-cell">${cellVal(d[`mem_${i}_old_name`])}</td>
        <td class="rc6a-val-cell rc6a-center">${cellVal(date(d[`mem_${i}_old_dob`]))}</td>
        <td class="rc6a-val-cell rc6a-center">${cellVal(d[`mem_${i}_old_gender`])}</td>
        <td class="rc6a-val-cell">${cellVal(d[`mem_${i}_old_relation`])}</td>
        <td class="rc6a-center rc6a-split-left">${guNum}</td>
        <td class="rc6a-val-cell">${cellVal(d[`mem_${i}_new_name`])}</td>
        <td class="rc6a-val-cell rc6a-center">${cellVal(date(d[`mem_${i}_new_dob`]))}</td>
        <td class="rc6a-val-cell rc6a-center">${cellVal(d[`mem_${i}_new_gender`])}</td>
        <td class="rc6a-val-cell">${cellVal(d[`mem_${i}_new_relation`])}</td>
        <td class="rc6a-val-cell rc6a-center">${cellVal(d[`mem_${i}_voter_id`])}</td>
        <td class="rc6a-val-cell rc6a-center">${cellVal(d[`mem_${i}_aadhaar`])}</td>
        <td class="rc6a-val-cell rc6a-center">${cellVal(d[`mem_${i}_mobile`])}</td>
      </tr>`;
  }).join('');

  return `
<style>
  @page rc6a_land {
    size: A4 landscape;
    margin: 10mm 11mm;
  }
  .rc6a-page {
    font-size: 9.8pt;
    line-height: 1.5;
    color: #000;
  }
  .rc6a-bold {
    font-weight: 700;
    color: #000;
  }
  .rc6a-center {
    text-align: center;
  }
  .rc6a-num {
    text-align: center;
    font-size: 10.8pt;
    margin-bottom: 2px;
  }
  .rc6a-title {
    text-align: center;
    font-size: 11pt;
    font-weight: 700;
    text-decoration: underline;
    margin-bottom: 3px;
  }
  .rc6a-subtitle {
    text-align: center;
    font-size: 10pt;
    text-decoration: underline;
    margin-bottom: 6px;
  }
  .rc6a-to {
    line-height: 1.52;
    margin-bottom: 4px;
  }
  .rc6a-intro {
    text-indent: 42px;
    text-align: left;
    margin: 0 0 2px 0;
    line-height: 1.55;
  }
  .rc6a-tick-note {
    margin: 0 0 6px 0;
  }
  .rc6a-bullet {
    margin: 2px 0 6px 8px;
  }
  .rc6a-tbl {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 6px;
  }
  .rc6a-tbl th,
  .rc6a-tbl td {
    border: 1px solid #000;
    padding: 3px 6px;
    vertical-align: top;
    font-size: 8.8pt;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }
  .rc6a-tbl th {
    font-weight: 700;
    text-align: center;
  }
  .rc6a-lbl-cell {
    font-size: 8.4pt !important;
  }
  .rc6a-val-cell {
    overflow-wrap: anywhere;
  }
  .rc6a-para {
    font-size: 9.4pt;
    line-height: 1.52;
    margin: 4px 0;
  }
  .rc6a-ekarar-hdr {
    text-align: center;
    font-size: 10pt;
    margin: 6px 0 2px 0;
  }
  .rc6a-sig-wrap {
    margin-top: 24px;
    break-inside: avoid;
  }
  .rc6a-sig-right {
    text-align: right;
    line-height: 1.35;
  }
  .rc6a-name-date-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-top: 6px;
  }
  .rc6a-dash-line {
    border: 0;
    border-top: 1px dashed #000;
    margin: 10px 0 4px 0;
  }
  .rc6a-back {
    text-align: right;
    font-size: 9.5pt;
  }
  .rc6a-p2-hdr {
    text-align: center;
    font-weight: 700;
    font-size: 11.5pt;
    text-decoration: underline;
    margin-bottom: 4px;
  }
  .rc6a-p2-list {
    margin: 18px 0 0 18px;
    line-height: 2.1;
    font-size: 10.4pt;
  }
  .rc6a-box {
    display: inline-block;
    width: 24px;
    height: 13px;
    border: 1px solid #000;
    vertical-align: middle;
    margin: 0 12px 0 4px;
  }
  .rc6a-p2-off {
    margin-left: 55%;
    margin-top: 42px;
    line-height: 1.65;
    font-size: 10pt;
  }
  .rc6a-p2-note {
    margin-top: 18px;
    font-size: 10pt;
  }
  .rc6a-land-page {
    page: rc6a_land;
    break-before: page;
    font-size: 9pt;
    line-height: 1.38;
    color: #000;
  }
  .rc6a-p3-title {
    text-align: center;
    font-weight: 700;
    font-size: 10.6pt;
    text-decoration: underline;
    margin: 0 0 10px 0;
  }
  .rc6a-p3-tbl {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
  }
  .rc6a-p3-tbl th,
  .rc6a-p3-tbl td {
    border: 1px solid #000;
    padding: 2px 3px;
    font-size: 7.5pt;
    line-height: 1.24;
    overflow-wrap: anywhere;
  }
  .rc6a-p3-tbl th {
    text-align: center;
    font-weight: 700;
    vertical-align: middle;
  }
  .rc6a-vth {
    height: 70px;
    vertical-align: middle !important;
    padding: 3px 2px !important;
  }
  .rc6a-vtxt {
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    display: inline-block;
    white-space: nowrap;
    line-height: 1.15;
  }
  .rc6a-split-left {
    border-left: 2px solid #000 !important;
  }
  .rc6a-p3-row td {
    height: 20px;
    vertical-align: middle;
  }
  .rc6a-p3-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 28px;
    font-size: 9.2pt;
    break-inside: avoid;
  }
  .rc6a-p3-foot-right {
    text-align: left;
    line-height: 1.55;
    width: 44%;
  }
</style>

<!-- PAGE 1 -->
<div class="rc6a-page">
  <div class="rc6a-num">નમૂના નં: ૬-અ</div>
  <div class="rc6a-title">બારકોડેડ રેશનકાર્ડમાં સુધારો કરાવવા બાબત (નામ અટકમાં સુધારો અને ક્લેરીકલ ભૂલ માટે)</div>
  <div class="rc6a-subtitle">અરજી ફોર્મ (વિના મુલ્યે)</div>

  <div class="rc6a-to">
    પ્રતિ,<br>
    મામલતદારશ્રી / ઝોનલ અધિકારીશ્રી,<br>
    તાલુકો / ઝોન / ${field(d.office_taluka, 145)} જિલ્લો ${field(d.district, 125)}
  </div>

  <p class="rc6a-intro">
    અમો અરજદારનું નામ${field(d.name, 250)} બારકોડેડ રેશનકાર્ડ નંબર${field(d.ration_card_no, 165)} ધરાવીએ છીએ. આ બારકોડેડ રેશનકાર્ડમાં નીચે મુજબની વિગતે સુધારો કરાવવાનો હોઇ તે મુજબ સુધારો કરી આપવા વિનંતી છે.
  </p>
  <div class="rc6a-tick-note">(જ્યાં લાગુ પડતું હોય ત્યાં ( ✓ ) કરવું.)</div>

  <div class="rc6a-bullet">• &nbsp;&nbsp;કાર્ડની વિગતમાં સુધારો (સુધારાની વિગતો નીચે રજૂ કરવી):-</div>

  <table class="rc6a-tbl">
    <thead>
      <tr>
        <th style="width:24%;"></th>
        <th style="width:22%;">હાલની વિગતો</th>
        <th style="width:22%;">સુધારાની વિગતો</th>
        <th style="width:16%;">આધાર નંબર</th>
        <th style="width:16%;">મોબાઇલ નંબર</th>
      </tr>
    </thead>
    <tbody>
      ${p1TableRows}
    </tbody>
  </table>

  <div class="rc6a-para">
    બીડાણ કરવાના પુરાવા: નામ, અટક, પિતા/ પતિના નામમાં સુધારા કરવા માટે ગેઝેટની સ્વયં પ્રમાણિત નકલ રજૂ કરવી.
  </div>
  <div class="rc6a-para" style="text-indent:36px;">
    ઉપર મુજબની વિગતે મારા અસલ રેશનકાર્ડમાં સુધારો કરી આપવા વિનંતી છે, આ સાથે મારૂ અસલ રેશનકાર્ડ રજૂ કરુ છું.
  </div>

  <div class="rc6a-ekarar-hdr">–: એકરાર :–</div>
  <div class="rc6a-para" style="text-indent:36px;">
    હું અરજદાર મારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આપી જણાવું છું કે, ઉપર દર્શાવેલ વિગતો સાચી છે અને આ વિગતો જો ખોટી સાબિત ઠરશે તો હું સજાને પાત્ર થઇશ.
  </div>

  <div class="rc6a-sig-wrap">
    <div class="rc6a-sig-right">
      .......................................<br>
      (અરજદારની સહી/અંગૂઠાનું નિશાન)
    </div>
    <div class="rc6a-name-date-row">
      <div>તારીખ:${field(appDate, 95)}</div>
      <div>નામ :- ${field(d.name, 195)}</div>
    </div>
  </div>

  <hr class="rc6a-dash-line">
  <div class="rc6a-back">પાછળ ................</div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="rc6a-page">
  <div class="rc6a-p2-hdr">(કચેરીના ઉપયોગ માટે)</div>
  <hr class="rc6a-dash-line" style="margin:2px 0 12px 0;">

  <div class="rc6a-p2-list">
    <div>1. &nbsp;&nbsp;અરજી મંજૂર /નામંજૂર</div>
    <div>
      2. &nbsp;&nbsp;મંજૂર કરેલ કાર્ડનો પ્રકાર:- &nbsp;AAY <span class="rc6a-box"></span> BPL <span class="rc6a-box"></span> APL <span class="rc6a-box"></span> APL2 <span class="rc6a-box"></span>
    </div>
    <div>3. &nbsp;&nbsp;અરજી નામંજૂર કર્યાના કારણો</div>
  </div>

  <div class="rc6a-p2-off">
    મામલતદાર/ઝોનલ અધિકારીની સહી<br>
    તારીખ :–<br>
    નામ ......................................
  </div>

  <div class="rc6a-p2-note">નોંધ :- સુધારા માટે કોઇ ફી ચુકવવાની રહેશે નહિ.</div>
</div>

<!-- PAGE 3 (LANDSCAPE) -->
<div class="rc6a-land-page">
  <div class="rc6a-p3-title">કુટુંબના સભ્યોની વિગતમાં ભૂલ છે. તેનો ક્રમ દર્શાવીને હવે પછી શું લખવાનું છે તેની વિગત આપવી.(નવું નામ ઉમેરી શકાશે નહી)</div>

  <table class="rc6a-p3-tbl">
    <thead>
      <tr>
        <th colspan="5">હાલની વિગતો</th>
        <th colspan="8" class="rc6a-split-left">સુધારેલ વિગતો</th>
      </tr>
      <tr>
        <th class="rc6a-vth" style="width:3%;"><span class="rc6a-vtxt">અ.નં</span></th>
        <th style="width:16.5%;">નામ</th>
        <th class="rc6a-vth" style="width:6.5%;"><span class="rc6a-vtxt">જન્મ તારીખ</span></th>
        <th class="rc6a-vth" style="width:4.5%;"><span class="rc6a-vtxt">સ્ત્રી/પુરૂષ</span></th>
        <th class="rc6a-vth" style="width:6.5%;"><span class="rc6a-vtxt">કુટુંબના મુખ્ય<br>વ્યક્તિ સાથે સંબંધ.</span></th>
        <th class="rc6a-vth rc6a-split-left" style="width:3%;"><span class="rc6a-vtxt">અ.નં</span></th>
        <th style="width:16%;">નામ</th>
        <th class="rc6a-vth" style="width:6.5%;"><span class="rc6a-vtxt">જન્મ તારીખ</span></th>
        <th class="rc6a-vth" style="width:5%;"><span class="rc6a-vtxt">સ્ત્રી /પુરૂષ /<br>ટ્રાન્સજેન્ડર</span></th>
        <th class="rc6a-vth" style="width:6.5%;"><span class="rc6a-vtxt">કુટુંબના મુખ્ય<br>વ્યક્તિ સાથે સંબંધ.</span></th>
        <th class="rc6a-vth" style="width:8.5%;"><span class="rc6a-vtxt">ચૂંટણી<br>ઓળખકાર્ડ નંબર</span></th>
        <th class="rc6a-vth" style="width:9.5%;"><span class="rc6a-vtxt">આધાર કાર્ડ નંબર</span></th>
        <th class="rc6a-vth" style="width:8%;"><span class="rc6a-vtxt">મોબાઇલ નંબર</span></th>
      </tr>
    </thead>
    <tbody>
      ${p3Rows}
    </tbody>
  </table>

  <div class="rc6a-p3-foot">
    <div>બારકોડેડ રેશનકાર્ડ નંબર: ${field(d.ration_card_no, 165)}</div>
    <div class="rc6a-p3-foot-right">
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
