import { clean, date, esc, field } from '../../shared/helpers.js';

const solidField = (v, width = 140) =>
  clean(v)
    ? `<span class="rc8-solid-filled">${esc(clean(v))}</span>`
    : `<span class="rc8-solid-blank" style="min-width:${width}px"></span>`;

const REASONS = [
  '1. મારી બદલી થવાથી.',
  '2. વય નિવૃતિના કારણે વતનમાં જવાનું હોવાથી.',
  '3. વેપાર / કામ ધંધો બંધ કરવાથી.',
  '4. મુખ્ય વ્યક્તિ ગુજરી જવાથી વતનમાં પરત જવાનું હોવાથી.',
  '5. અન્ય કારણોસર.',
];

export default function renderRationCardCancellationForm8(d = {}) {
  const chosenReason = clean(d.cancellation_reason);
  const appDate = date(d.date);
  const certTaluka = clean(d.office_taluka) || clean(d.taluka);

  const reasonLines = REASONS.map((txt) => {
    const selected = chosenReason === txt;
    return `<div class="rc8-reason-item">${esc(txt)}${selected ? ' <span class="rc8-tick-mark">(✓)</span>' : ''}</div>`;
  }).join('');

  const memberRows = [1, 2, 3, 4, 5, 6]
    .map((i) => {
      const mName = clean(d[`member_${i}_name`]);
      const mAge = clean(d[`member_${i}_age`]);
      const mRel = clean(d[`member_${i}_relation`]);
      return `
      <tr class="rc8-mem-row">
        <td class="rc8-sr-cell">${i}.</td>
        <td class="rc8-val-cell">${mName ? esc(mName) : ''}</td>
        <td class="rc8-val-cell rc8-age-cell">${mAge ? esc(mAge) : ''}</td>
        <td class="rc8-val-cell">${mRel ? esc(mRel) : ''}</td>
      </tr>`;
    })
    .join('');

  return `
<style>
  .rc8-page {
    font-size: 10.6pt;
    line-height: 1.7;
    color: #000;
  }
  .rc8-form-num {
    text-align: center;
    font-size: 13pt;
    font-weight: 400;
    margin: 0 0 2px 0;
  }
  .rc8-main-title {
    text-align: center;
    font-size: 10.5pt;
    margin: 0 0 10px 0;
  }
  .rc8-to {
    line-height: 1.72;
    margin-bottom: 8px;
  }
  .rc8-item {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    margin-bottom: 8px;
  }
  .rc8-num {
    width: 26px;
    flex-shrink: 0;
  }
  .rc8-body {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .rc8-subline {
    margin-top: 2px;
  }
  .rc8-reasons-wrap {
    margin: 2px 0 4px 28px;
    line-height: 1.75;
  }
  .rc8-reason-item {
    overflow-wrap: anywhere;
  }
  .rc8-tick-mark {
    font-weight: 700;
    margin-left: 6px;
  }
  .rc8-reason-note {
    margin: 4px 0 6px 28px;
  }
  .rc8-sig-block {
    margin-top: 28px;
    break-inside: avoid;
  }
  .rc8-dots {
    letter-spacing: 1px;
  }
  .rc8-recv-sig {
    margin-left: 38%;
    margin-top: 10px;
  }
  .rc8-name-line-wrap {
    margin-top: 30px;
    text-align: right;
    padding-right: 40px;
  }
  .rc8-bottom-hr {
    border: 0;
    border-top: 1px solid #000;
    margin: 2px 0 24px 200px;
  }
  .rc8-note {
    margin-top: 10px;
    font-size: 10.3pt;
  }
  .rc8-back {
    text-align: right;
    margin-top: 16px;
  }
  .rc8-p2-wrap {
    font-size: 10.6pt;
    line-height: 1.75;
  }
  .rc8-p2-dash {
    text-align: center;
    letter-spacing: 0.5px;
    margin-bottom: 12px;
  }
  .rc8-p2-hdr {
    text-align: center;
    font-weight: 700;
    font-size: 13pt;
    text-decoration: underline;
    margin-bottom: 18px;
  }
  .rc8-p2-list {
    margin-left: 34px;
    line-height: 2;
  }
  .rc8-p2-off {
    margin-left: 52%;
    margin-top: 44px;
    line-height: 1.65;
  }
  .rc8-p3-wrap {
    font-size: 10.8pt;
    line-height: 1.62;
  }
  .rc8-appx {
    text-align: right;
    text-decoration: underline;
    font-size: 11.2pt;
    margin-bottom: 4px;
  }
  .rc8-cert-title {
    text-align: center;
    font-weight: 700;
    font-size: 12.2pt;
    text-decoration: underline;
    margin: 0 0 8px 0;
  }
  .rc8-cert-para {
    text-indent: 42px;
    text-align: left;
    line-height: 1.68;
    margin: 0 0 10px 0;
    overflow-wrap: anywhere;
  }
  .rc8-solid-filled {
    font-weight: 700;
    border-bottom: 1px solid #000;
    padding: 0 6px;
    overflow-wrap: anywhere;
  }
  .rc8-solid-blank {
    display: inline-block;
    border-bottom: 1px solid #000;
    height: 1.08em;
    vertical-align: baseline;
  }
  .rc8-tbl {
    width: 100%;
    border-collapse: collapse;
    margin-top: 6px;
  }
  .rc8-tbl th,
  .rc8-tbl td {
    border: 1px solid #000;
    padding: 3px 8px;
    font-size: 10.4pt;
    line-height: 1.38;
  }
  .rc8-tbl th {
    text-align: center;
    font-weight: 700;
  }
  .rc8-mem-row td {
    height: 23px;
    vertical-align: middle;
  }
  .rc8-sr-cell {
    text-align: center;
    width: 11%;
  }
  .rc8-val-cell {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .rc8-age-cell {
    text-align: center;
  }
  .rc8-cert-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-top: 38px;
    break-inside: avoid;
  }
  .rc8-cert-date {
    font-weight: 700;
    font-size: 10.4pt;
  }
  .rc8-cert-officer {
    text-align: center;
    font-weight: 700;
    font-size: 10.4pt;
    line-height: 1.5;
    width: 62%;
  }
</style>

<!-- PAGE 1 -->
<div class="rc8-page">
  <div class="rc8-form-num">નમૂના નં: ૮</div>
  <div class="rc8-main-title">કૌટુંબિક રેશનકાર્ડ રદ કરાવવા માટેનું અરજી ફોર્મ (વિનામૂલ્યે) (રાજ્ય બહાર સ્થળાંતરના કિસ્સામાં)</div>

  <div class="rc8-to">
    પ્રતિ,<br>
    મામલતદારશ્રી/ઝોનલ ઓફીસરશ્રી<br>
    તાલુકો/ઝોન ${field(d.office_taluka, 130)} જિલ્લો : ${field(d.district, 145)}
  </div>

  <div class="rc8-item">
    <div class="rc8-num">(૧)</div>
    <div class="rc8-body">
      <div>મારું કૌટુંબિક બારકોડેડ રેશનકાર્ડ નં. ${field(d.ration_card_no, 165)} છે, જેમાં ${field(d.family_members_count, 75)} સભ્યોનો સમાવેશ થાય છે. વધુ વિગતો નીચે મુજબ છે.</div>
      <div class="rc8-subline">કાર્ડ ધારકનું નામ : ${field(d.name, 330)}</div>
      <div class="rc8-subline">ગામ / વોર્ડ : ${field(d.village, 130)} તાલુકો ${field(d.taluka, 95)} જિલ્લો : ${field(d.district, 115)}</div>
      <div class="rc8-subline">વાજબી ભાવની દુકાનનું નામ : ${field(d.fps_shop_name, 285)}</div>
    </div>
  </div>

  <div class="rc8-item" style="margin-bottom:2px;">
    <div class="rc8-num">(૨)</div>
    <div class="rc8-body">
      <div>નીચેના કારણોસર આ બારકોડેડ રેશનકાર્ડ રદ કરીને મને પ્રમાણપત્ર આપવા વિનંતી કરું છું.</div>
      <div class="rc8-reasons-wrap">
        ${reasonLines}
      </div>
      <div class="rc8-reason-note">(જ્યાં લાગુ પડતું હોય ત્યાં ( ✓ ) કરવું.)</div>
    </div>
  </div>

  <div class="rc8-item">
    <div class="rc8-num">(૩)</div>
    <div class="rc8-body">આ સાથે અસલ રેશનકાર્ડ પરત કરું છું.</div>
  </div>

  <div class="rc8-sig-block">
    <div class="rc8-dots">...................................</div>
    <div>અરજદારની સહી / અંગૂઠાનું નિશાન</div>
    <div class="rc8-recv-sig">અરજીપત્ર સ્વીકારનારની સહી અને તારીખ</div>
    <div class="rc8-dots" style="margin-top:26px;">..............................</div>
    <div class="rc8-name-line-wrap">નામ.........................................</div>
    <hr class="rc8-bottom-hr">
  </div>

  <div class="rc8-note">નોંધ : રેશનકાર્ડ રદ કરાવવા માટે કોઈ ફી ચુકવવાની રહેશે નહિ.</div>
  <div class="rc8-back">પાછળ.................</div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="rc8-p2-wrap">
  <div class="rc8-p2-dash">----------------------------------------------------------------------------------------</div>
  <div class="rc8-p2-hdr">(કચેરીના ઉપયોગ માટે)</div>

  <div class="rc8-p2-list">
    <div>1. &nbsp;&nbsp;અરજી મંજૂર /નામંજૂર</div>
    <div>2. &nbsp;&nbsp;બારકોડેડ રેશનકાર્ડ રદ કર્યાના સર્ટીફીકેટ ઇસ્યુ કરેલ છે? (હા / ના)</div>
  </div>

  <div class="rc8-p2-off">
    મામલતદાર/ઝોનલ અધિકારીની સહી<br>
    તારીખ :–<br>
    નામ ......................................
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 3 -->
<div class="rc8-p3-wrap">
  <div class="rc8-appx">પરિશિષ્ટ – ૨</div>
  <div class="rc8-cert-title">Ration card Cancellation Certificate</div>

  <p class="rc8-cert-para">
    This is to Certify that pursuant to the application dtd: ${solidField(appDate, 145)} in form No. 8 by Shri /Smt /Miss ${solidField(d.name, 225)} residing at ${solidField(d.village, 235)} Taluka ${solidField(d.taluka, 130)} of ${solidField(d.district, 160)} District of Gujarat, Bar Coded Ration Card No. ${solidField(d.ration_card_no, 185)} consisting of following family details has been cancelled with immediate effect.
  </p>

  <table class="rc8-tbl">
    <thead>
      <tr>
        <th style="width:11%;">Sr. No.</th>
        <th style="width:44%;">Name</th>
        <th style="width:19%;">Age</th>
        <th style="width:26%;">Relations</th>
      </tr>
    </thead>
    <tbody>
      ${memberRows}
    </tbody>
  </table>

  <div class="rc8-cert-foot">
    <div class="rc8-cert-date">Date: &nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;/20</div>
    <div class="rc8-cert-officer">
      <div>Zonal Officer / Mamlatdar</div>
      <div>Taluka ${solidField(certTaluka, 105)} , Dist. ${solidField(d.district, 125)}</div>
      <div style="text-decoration:underline;">Gujarat State</div>
    </div>
  </div>
</div>
`;
}
