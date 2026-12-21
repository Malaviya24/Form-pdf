import { clean, date, esc } from '../../shared/helpers.js';

export default function renderRtiApplicationFormK(d = {}) {
  const mode = clean(d.fee_payment_mode);
  const isCash = mode.startsWith('*(૧)');
  const isDD = mode.startsWith('*(૨)');
  const isStamp = mode.startsWith('*(૩)');
  const isChallan = mode.startsWith('*(૪)');
  const isBpl = mode.startsWith('*(૬)');

  const ddFavour = clean(d.fee_dd_favour_type);
  const isFavourGovt = isDD && ddFavour.startsWith('*(૧)');
  const isFavourOther = isDD && ddFavour.startsWith('*(૨)');

  const stampType = isStamp ? clean(d.fee_stamp_type) : '';

  const appDate = date(d.date);
  const cashDate = isCash ? date(d.fee_cash_date) : '';
  const ddDate = isDD ? date(d.fee_dd_date) : '';
  const challanDate = isChallan ? date(d.fee_challan_date) : '';
  const bplDate = isBpl ? date(d.bpl_date) : '';

  const dotField = (v, minWidthPx = 90) => {
    const s = clean(v);
    if (s) return `<span class="rtik-val">${esc(s)}</span>`;
    return `<span class="rtik-dots" style="min-width:${minWidthPx}px"></span>`;
  };

  const plainOrBlank = (v) => {
    const s = clean(v);
    return s ? `<span class="rtik-val-plain">${esc(s)}</span>` : '';
  };

  const stampLabel = (txt) =>
    stampType === txt ? `<span class="rtik-bold">${txt}</span>` : txt;

  return `
<style>
  .rtik-page {
    font-size: 9.8pt;
    line-height: 1.56;
    color: #000;
  }
  .rtik-bold {
    font-weight: 700;
  }
  .rtik-hdr {
    text-align: center;
    line-height: 1.38;
    margin-bottom: 10px;
  }
  .rtik-hdr-1 {
    font-size: 11.5pt;
    font-weight: 700;
  }
  .rtik-hdr-2 {
    font-size: 10.5pt;
    font-weight: 700;
  }
  .rtik-hdr-3 {
    font-size: 11pt;
    font-weight: 700;
    margin-top: 2px;
  }
  .rtik-to {
    line-height: 1.6;
    margin-bottom: 16px;
    overflow-wrap: anywhere;
  }
  .rtik-dots {
    display: inline-block;
    border-bottom: 1.2px dotted #000;
    height: 1em;
    vertical-align: baseline;
  }
  .rtik-val {
    font-weight: 700;
    border-bottom: 1.2px dotted #000;
    padding: 0 3px;
    overflow-wrap: anywhere;
  }
  .rtik-val-plain {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .rtik-intro {
    text-indent: 42px;
    margin: 0 0 12px 0;
    line-height: 1.62;
    font-size: 9.75pt;
    text-align: justify;
  }
  .rtik-items-table {
    width: 100%;
    border-collapse: collapse;
    margin: 0 0 8px 0;
  }
  .rtik-items-table td {
    border: none;
    padding: 2px 4px 5px 0;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  .rtik-item3-wrap {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin: 4px 0 14px 0;
  }
  .rtik-item3-left {
    width: 62%;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .rtik-item3-right {
    width: 38%;
    min-width: 0;
    text-align: center;
    overflow-wrap: anywhere;
  }
  .rtik-info-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin: 6px 0;
    min-height: 22px;
  }
  .rtik-info-num {
    width: 24px;
    flex-shrink: 0;
  }
  .rtik-info-body {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
    line-height: 1.48;
  }
  .rtik-para {
    margin: 0 0 12px 0;
    line-height: 1.68;
    overflow-wrap: anywhere;
  }
  .rtik-fee-row {
    display: flex;
    align-items: flex-start;
    gap: 4px;
    margin: 0 0 10px 0;
    line-height: 1.65;
  }
  .rtik-fee-num {
    flex-shrink: 0;
    white-space: nowrap;
  }
  .rtik-fee-body {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .rtik-dd-table {
    width: 90%;
    margin: 8px auto 12px auto;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 9.1pt;
    line-height: 1.38;
  }
  .rtik-dd-table th,
  .rtik-dd-table td {
    border: 1.2px solid #000;
    padding: 5px 5px;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  .rtik-dd-table th {
    text-align: center;
    font-weight: 700;
  }
  .rtik-dd-data td {
    height: 112px;
    font-size: 9.1pt;
    line-height: 1.42;
  }
  .rtik-p2-para {
    margin: 0 0 22px 0;
    line-height: 1.72;
    overflow-wrap: anywhere;
  }
  .rtik-decl-row {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    margin: 0 0 16px 0;
    line-height: 1.68;
  }
  .rtik-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-top: 28px;
    gap: 16px;
    break-inside: avoid;
    font-size: 9.8pt;
    line-height: 1.78;
  }
  .rtik-foot-left {
    width: 44%;
    overflow-wrap: anywhere;
  }
  .rtik-foot-left table {
    width: 100%;
    border-collapse: collapse;
  }
  .rtik-foot-left td {
    border: none;
    padding: 1px 2px 3px 0;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  .rtik-foot-right {
    width: 50%;
    overflow-wrap: anywhere;
  }
  .rtik-sig-line {
    font-weight: 700;
    min-height: 38px;
    margin-bottom: 4px;
  }
  .rtik-footnote {
    margin-top: 280px;
    font-size: 9.8pt;
    font-weight: 700;
    break-inside: avoid;
  }
</style>

<!-- PAGE 1 -->
<div class="rtik-page">
  <div class="rtik-hdr">
    <div class="rtik-hdr-1">નમૂનો–ક</div>
    <div class="rtik-hdr-2">(જુઓ નિયમ–૩(૧) )</div>
    <div class="rtik-hdr-3">માહિતી મેળવવા માટેની અરજીનો નમૂનો</div>
  </div>

  <div class="rtik-to">
    પ્રતિ,<br>
    જાહેર માહિતી અધિકારી,<br>
    ${dotField(d.pio_office_name, 165)}<br>
    (જાહેર સત્તામંડળ / વિભાગ / કચેરીનું નામ)<br>
    સરનામુ:${dotField(d.pio_address, 185)}
  </div>

  <p class="rtik-intro">
    હું, માહિતીનો અધિકાર અધિનિયમ, ૨૦૦૫ હેઠળ આપની પાસેથી નીચેની માહિતી મેળવવા માંગું છું. તેની વિગતો નીચે મુજબ છે.
  </p>

  <table class="rtik-items-table">
    <tr>
      <td style="width:26px;">૧.</td>
      <td style="width:155px;">અરજદારનું નામ</td>
      <td style="width:14px;">:</td>
      <td>${plainOrBlank(d.name)}</td>
    </tr>
    <tr>
      <td>૨.</td>
      <td>અરજદારનું પૂરુ સરનામુ</td>
      <td>:</td>
      <td>${plainOrBlank(d.current_address)}</td>
    </tr>
  </table>

  <div class="rtik-item3-wrap">
    <div class="rtik-item3-left">
      <div style="display:flex; gap:10px; margin-bottom:4px;">
        <span style="width:16px; flex-shrink:0;">૩.</span>
        <span class="rtik-bold">જરૂરી માહિતીની ચોક્કસ બાબતો / વિગતો (ટૂંકમાં):</span>
      </div>
      <div style="padding-left:38px;">
        <div class="rtik-info-row">
          <span class="rtik-info-num">(૧)</span>
          <div class="rtik-info-body">${plainOrBlank(d.requested_info_1)}</div>
        </div>
        <div class="rtik-info-row">
          <span class="rtik-info-num">(૨)</span>
          <div class="rtik-info-body">${plainOrBlank(d.requested_info_2)}</div>
        </div>
        <div class="rtik-info-row">
          <span class="rtik-info-num">(૩)</span>
          <div class="rtik-info-body">${plainOrBlank(d.requested_info_3)}</div>
        </div>
      </div>
    </div>
    <div class="rtik-item3-right">
      <div class="rtik-bold" style="margin-bottom:6px;">જરૂરી માહિતીનો ચોક્કસ<br>સમયગાળો:</div>
      <div style="text-align:center; padding:4px 4px; line-height:1.48;">${plainOrBlank(d.information_period)}</div>
    </div>
  </div>

  <div class="rtik-fee-row">
    <span class="rtik-fee-num">૪.*(૧)</span>
    <div class="rtik-fee-body">
      મેં ${dotField(isCash ? d.fee_cash_office : '', 95)} વિભાગ / કચેરીમાં તારીખ: ${dotField(cashDate, 72)} ના રોજ પહોંચ ક્રમાંક: ${dotField(isCash ? d.fee_cash_receipt_no : '', 95)} થી
      <span style="${clean(isCash ? d.fee_cash_amount_num : '') ? '' : 'white-space:nowrap;'}">રૂા. ${dotField(isCash ? d.fee_cash_amount_num : '', 62)}</span> શબ્દોમાં રૂપિયા ${dotField(isCash ? d.fee_cash_amount_words : '', 140)} ની અરજી ફી ચુકવેલી છે.
    </div>
  </div>

  <div class="rtik-fee-row" style="margin-bottom:4px;">
    <span class="rtik-fee-num" style="padding-left:14px;">*(૨)</span>
    <div class="rtik-fee-body">
      હું, આ સાથે અરજી ફી પેટે ક્રોસ કરેલ ડિમાન્ડ ડ્રાફ્ટ / પે ઓર્ડર / ભારતીય પોસ્ટલ ઓર્ડરનું બિડાણ કરું છું. તેની વિગતો નીચે મુજબ છે.
    </div>
  </div>

  <table class="rtik-dd-table">
    <colgroup>
      <col style="width:21%;">
      <col style="width:16%;">
      <col style="width:20%;">
      <col style="width:32%;">
      <col style="width:11%;">
    </colgroup>
    <thead>
      <tr>
        <th>ડિમાન્ડ ડ્રાફ્ટ / પે ઓર્ડર / ભારતીય પોસ્ટલ ઓર્ડરનો નંબર</th>
        <th>તારીખ</th>
        <th>બેંક / પોસ્ટ ઓફિસ નું નામ અને સ્થળ</th>
        <th>કોની તરફેણમાં</th>
        <th>રકમ<br>રૂપિયા</th>
      </tr>
    </thead>
    <tbody>
      <tr class="rtik-dd-data">
        <td style="text-align:center;">${plainOrBlank(isDD ? d.fee_dd_number : '')}</td>
        <td style="text-align:center; white-space:nowrap;">${plainOrBlank(ddDate)}</td>
        <td>${plainOrBlank(isDD ? d.fee_dd_bank_place : '')}</td>
        <td>
          <div style="margin-bottom:4px;">*(૧) ${isFavourGovt ? '<span class="rtik-bold">‘ગુજરાત સરકાર’</span>' : '‘ગુજરાત સરકાર’'}</div>
          <div style="text-align:center; margin-bottom:4px;">અથવા</div>
          <div>*(૨)${dotField(isFavourOther ? d.fee_dd_favour_other : '', 95)}</div>
          <div style="font-size:8.4pt; line-height:1.3; margin-top:2px;">(સરકારી વિભાગ/ કચેરી સિવાયના જાહેર સત્તામંડળનું નામ નિર્દિષ્ટ કરવું)</div>
        </td>
        <td style="text-align:center;">${plainOrBlank(isDD ? d.fee_dd_amount : '')}</td>
      </tr>
    </tbody>
  </table>

  <div class="rtik-fee-row" style="margin-top:8px;">
    <span class="rtik-fee-num" style="padding-left:14px;">*(૩)</span>
    <div class="rtik-fee-body">
      આ અરજી ઉપર રૂા. ${dotField(isStamp ? d.fee_stamp_amount : '', 100)} ની ${stampLabel('નોન જ્યુડિશિયલ સ્ટેમ્પ')} / ${stampLabel('કોર્ટ ફી સ્ટેમ્પ')} / ${stampLabel('રેવન્યુ સ્ટેમ્પ')} ચોટાડેલ છે.
    </div>
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="rtik-page">
  <div class="rtik-fee-row" style="margin-bottom:22px;">
    <span class="rtik-fee-num">*(૪)</span>
    <div class="rtik-fee-body">
      મેં તારીખ ${dotField(challanDate, 95)} ના ચલનથી ${dotField(isChallan ? d.fee_challan_bank_details : '', 145)} (બેંક, શાખા, સ્થળનું નામ જણાવવું) ખાતે અરજી ફી ભરેલ છે, જે આ સાથે અસલમાં બીડેલ છે.
    </div>
  </div>

  <div class="rtik-fee-row" style="margin-bottom:22px;">
    <span class="rtik-fee-num">*(૫)</span>
    <div class="rtik-fee-body">
      મેં રૂા.૨૦/– ના નોન જ્યુડિશિયલ સ્ટેમ્પ પેપર/ જ્યુડિશિયલ સ્ટેમ્પ પેપર પર અરજી કરી હોવાથી અલગથી ફી ભરેલ નથી.
    </div>
  </div>

  <div class="rtik-fee-row" style="margin-bottom:24px;">
    <span class="rtik-fee-num">*(૬)</span>
    <div class="rtik-fee-body">
      હું, આથી, જાહેર કરું છું કે હું તારીખ ${dotField(bplDate, 88)} ના રોજ ગરીબી રેખા હેઠળના કુટુંબનો છું અને મેં આ સાથે ગરીબી રેખા હેઠળના કુટુંબના કાર્ડની પ્રમાણિત નકલ / ખરી નકલ અથવા ગરીબી રેખા હેઠળના કુટુંબના પ્રમાણપત્રની પ્રમાણિત નકલ / ખરી નકલ બિડેલ છે. તેથી મેં અરજી ફી ભરી નથી.
    </div>
  </div>

  <div class="rtik-decl-row">
    <span class="rtik-bold" style="width:18px; flex-shrink:0;">૫.</span>
    <div>હું, આથી, જાહેર કરું છું કે હું ભારતનો નાગરિક છું.</div>
  </div>

  <div class="rtik-decl-row">
    <span class="rtik-bold" style="width:18px; flex-shrink:0;">૬.</span>
    <div>હું, આથી, જાહેર કરું છું કે ઉપરની વિગતો મારી જાણ અને માન્યતા અનુસાર સાચી છે.</div>
  </div>

  <div class="rtik-foot">
    <div class="rtik-foot-left">
      <table>
        <tr>
          <td style="width:52px;">તારીખ</td>
          <td style="width:12px;">:</td>
          <td>${plainOrBlank(appDate)}</td>
        </tr>
        <tr>
          <td>સ્થળ</td>
          <td>:</td>
          <td>${plainOrBlank(d.place)}</td>
        </tr>
      </table>
    </div>
    <div class="rtik-foot-right">
      <div class="rtik-sig-line">અરજદારની સહી:</div>
      <div>ટેલીફોન નં.</div>
      <div>(કચેરી): ${dotField(d.office_phone, 105)}</div>
      <div>(નિવાસ): ${dotField(d.residence_phone, 105)}</div>
      <div>મોબાઈલ નં. (હોય તો) :${dotField(d.mobile, 95)}</div>
    </div>
  </div>

  <div class="rtik-footnote">*લાગુ પડતુ ન હોય તે છેકી નાંખવું.</div>
</div>
`;
}
