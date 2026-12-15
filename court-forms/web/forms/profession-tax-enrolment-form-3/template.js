import { clean, date, esc } from '../../shared/helpers.js';

const openAns = (v) =>
  clean(v) ? `<div class="pt3-ans">${esc(clean(v))}</div>` : '';

const inlineAns = (v) =>
  clean(v) ? ` <span class="pt3-inline-ans">${esc(clean(v))}</span>` : '';

const solidLineField = (v, width = 220) =>
  clean(v)
    ? `<span class="pt3-line-filled">${esc(clean(v))}</span>`
    : `<span class="pt3-line-blank" style="min-width:${width}px"></span>`;

function formatFullAddress(d) {
  const parts = [
    clean(d.address_building),
    clean(d.address_street),
    clean(d.address_local_body),
    clean(d.village),
    clean(d.taluka),
    clean(d.district),
  ].filter(Boolean);
  const pin = clean(d.pincode);
  if (!parts.length && !pin) return '';
  if (!parts.length) return pin;
  return pin ? `${parts.join(', ')} - ${pin}` : parts.join(', ');
}

export default function renderProfessionTaxForm3(d = {}) {
  const fullAddr = formatFullAddress(d);
  const appDate = date(d.date);

  const empRows = [1, 2, 3, 4]
    .map(
      (i) => `
      <tr class="pt3-emp-row">
        <td class="pt3-cell-ans">${openAns(d[`employer_${i}_details`])}</td>
        <td class="pt3-cell-ans pt3-num-cell">${openAns(d[`employer_${i}_salary`])}</td>
      </tr>`,
    )
    .join('');

  const otherPlaceRows = [1, 2, 3, 4, 5]
    .map(
      (i) => `
      <tr class="pt3-op-row">
        <td class="pt3-op-left">${openAns(d[`other_place_${i}_left`])}</td>
        <td class="pt3-op-right">${openAns(d[`other_place_${i}_right`])}</td>
      </tr>`,
    )
    .join('');

  return `
<style>
  .pt3-page {
    font-size: 9.8pt;
    line-height: 1.42;
    color: #000;
  }
  .pt3-ans {
    font-weight: 700;
    color: #000;
    overflow-wrap: anywhere;
    margin-top: 2px;
  }
  .pt3-inline-ans {
    font-weight: 700;
    color: #000;
    overflow-wrap: anywhere;
  }
  .pt3-line-filled {
    display: inline-block;
    font-weight: 700;
    border-bottom: 1px solid #000;
    padding: 0 6px;
    overflow-wrap: anywhere;
  }
  .pt3-line-blank {
    display: inline-block;
    border-bottom: 1px solid #000;
    height: 1.05em;
    vertical-align: baseline;
  }
  .pt3-title-box-wrap {
    text-align: center;
    margin-bottom: 3px;
  }
  .pt3-title-box {
    display: inline-block;
    border: 1.5px solid #000;
    padding: 4px 18px;
    font-weight: 700;
    font-size: 13pt;
    letter-spacing: 0.2px;
  }
  .pt3-main-title {
    text-align: center;
    font-weight: 700;
    font-size: 12pt;
    margin: 2px 0 6px 0;
  }
  .pt3-sub-en {
    text-align: center;
    font-weight: 700;
    font-size: 9.2pt;
    line-height: 1.38;
    margin: 0 0 6px 0;
  }
  .pt3-sub-gu {
    text-align: center;
    font-size: 9.2pt;
    line-height: 1.42;
    margin: 0 0 8px 0;
  }
  .pt3-hr {
    border: 0;
    border-top: 1px solid #8a8a8a;
    margin: 7px 0;
  }
  .pt3-hr-dark {
    border: 0;
    border-top: 1px solid #000;
    margin: 7px 0;
  }
  .pt3-rule-meta {
    text-align: center;
    font-size: 9.5pt;
    line-height: 1.48;
    margin: 6px 0 8px 0;
  }
  .pt3-p1-body {
    font-size: 9.6pt;
    line-height: 1.46;
    margin: 6px 0;
  }
  .pt3-indent {
    text-indent: 34px;
    margin: 0 0 6px 0;
  }
  .pt3-field-block {
    min-height: 54px;
    padding: 4px 0 8px 0;
    overflow-wrap: anywhere;
  }
  .pt3-addr-tbl {
    width: 100%;
    border-collapse: collapse;
    margin-top: 8px;
  }
  .pt3-addr-tbl td {
    border: 1px solid #000;
    padding: 6px 10px;
    vertical-align: top;
    height: 46px;
    font-size: 9.8pt;
  }
  .pt3-addr-tbl td.pt3-no-left {
    border-left: none;
    width: 35%;
  }
  .pt3-addr-tbl td.pt3-no-right {
    border-right: none;
  }
  .pt3-lbl-gu {
    display: block;
    font-size: 8.6pt;
    margin-top: 1px;
  }
  .pt3-p2-tbl {
    width: 100%;
    border-collapse: collapse;
  }
  .pt3-p2-tbl th,
  .pt3-p2-tbl td {
    border: 1px solid #000;
    padding: 6px 9px;
    vertical-align: top;
    font-size: 9.4pt;
    line-height: 1.38;
  }
  .pt3-p2-q {
    width: 50%;
  }
  .pt3-p2-emp-hdr {
    text-align: center;
    font-weight: 700;
    font-size: 8.8pt;
    vertical-align: middle !important;
  }
  .pt3-emp-row td {
    height: 36px;
  }
  .pt3-total-row td {
    height: 28px;
    vertical-align: middle;
  }
  .pt3-num-cell {
    text-align: right;
  }
  .pt3-note {
    font-size: 9.1pt;
    line-height: 1.45;
    margin-top: 10px;
  }
  .pt3-p3-top {
    font-size: 9.7pt;
    line-height: 1.46;
    margin-bottom: 6px;
  }
  .pt3-p3-sub {
    text-align: center;
    font-size: 9pt;
    margin: 2px 0 8px 0;
  }
  .pt3-st-rows {
    margin: 8px 0 8px 46px;
    line-height: 1.9;
  }
  .pt3-rev-hdr {
    text-align: center;
    font-weight: 700;
    font-size: 9.6pt;
    line-height: 1.45;
    margin: 8px 0;
  }
  .pt3-rev-block {
    min-height: 36px;
    padding: 3px 0 6px 0;
  }
  .pt3-sign-split {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin: 28px 0 12px 0;
    break-inside: avoid;
  }
  .pt3-sign-left {
    width: 48%;
    line-height: 2;
  }
  .pt3-sign-right {
    width: 44%;
    text-align: right;
  }
  .pt3-sign-line {
    display: inline-block;
    width: 245px;
    border-top: 1px solid #000;
    margin-bottom: 4px;
  }
  .pt3-docs-title {
    font-weight: 700;
    font-size: 9.8pt;
    margin: 10px 0 8px 0;
  }
  .pt3-docs-grid {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 6px;
    break-inside: avoid;
  }
  .pt3-docs-list {
    flex: 1;
    line-height: 1.72;
    padding-left: 6px;
    font-size: 9.1pt;
  }
  .pt3-docs-brace {
    display: flex;
    align-items: center;
    gap: 5px;
    width: 178px;
    flex-shrink: 0;
    font-weight: 700;
    font-size: 9pt;
  }
  .pt3-p4-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 10px;
  }
  .pt3-office-box-wrap {
    width: 215px;
  }
  .pt3-office-hdr {
    text-align: center;
    font-weight: 700;
    font-size: 9.4pt;
    line-height: 1.35;
    margin-bottom: 6px;
  }
  .pt3-office-tbl {
    width: 100%;
    border-collapse: collapse;
  }
  .pt3-office-tbl td {
    border: 1px solid #000;
    height: 18px;
    padding: 0;
  }
  .pt3-p4-tax {
    line-height: 1.85;
    font-size: 9.5pt;
    margin: 6px 0;
  }
  .pt3-p4-sig {
    text-align: right;
    font-size: 9.5pt;
    margin: 26px 0 10px 0;
  }
  .pt3-op-tbl {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0 18px 0;
  }
  .pt3-op-tbl td {
    border: 1px solid #000;
    padding: 5px 8px;
    vertical-align: top;
    height: 36px;
  }
  .pt3-op-left {
    width: 41%;
    border-left: none !important;
  }
  .pt3-op-right {
    width: 59%;
    border-right: none !important;
  }
  .pt3-ack-box {
    border: 1.5px dashed #000;
    padding: 10px 14px 12px 14px;
    break-inside: avoid;
  }
  .pt3-ack-title {
    text-align: center;
    font-weight: 700;
    font-style: italic;
    font-size: 11.5pt;
    line-height: 1.35;
  }
  .pt3-ack-sub {
    text-align: center;
    font-weight: 700;
    font-style: italic;
    font-size: 9pt;
    line-height: 1.38;
    margin: 3px 0 8px 0;
  }
  .pt3-ack-recv {
    text-align: justify;
    line-height: 1.65;
    font-size: 9.6pt;
    margin-bottom: 6px;
  }
  .pt3-ack-block {
    min-height: 44px;
    padding: 3px 0 6px 0;
  }
  .pt3-ack-addr {
    min-height: 68px;
    padding: 3px 0 8px 0;
  }
  .pt3-ack-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 26px;
    font-size: 9.6pt;
    line-height: 1.6;
  }
</style>

<!-- PAGE 1 -->
<div class="pt3-page">
  <div class="pt3-title-box-wrap">
    <div class="pt3-title-box">FORM - 3 &nbsp;&nbsp;&nbsp;&nbsp; નમુનો – ૩</div>
  </div>
  <div class="pt3-main-title">ધંધા રોજગાર વેરા પ્રમાણપત્ર અરજી</div>

  <div class="pt3-sub-en">
    Application for a Certificate of Enrolment / Revision of Certificate of Enrolment under sub-section(2)<br>
    of section 5 of the Gujarat State Tax on Profession, Traders, Callings and Employments Act, 1976.
  </div>
  <div class="pt3-sub-gu">
    ગુજરાત રાજય વ્યવસાય, વ્યાપાર ધંધા અને રોજગાર વેરા અધિનિયમ, ૧૯૭૬ની કલમ ૫ ની પેટા-કલમ (૨) હેઠળ નોંધણી /<br>
    પ્રમાણપત્ર સુધારવા માટે અરજી.
  </div>

  <hr class="pt3-hr">

  <div class="pt3-rule-meta">
    <em>[ See rule 4 - (1) ]</em><br>
    <strong>[ જુઓ નિયમ ૪ – (૧) ]</strong><br>
    <div style="margin-top:4px;">
      (PLEASE TYPE OR USE BLOCK LETTERS ONLY)<br>
      ( માત્ર મોટા અક્ષરોમાં ટાઈપ કરો અથવા તેનો ઉપયોગ કરો )
    </div>
  </div>

  <hr class="pt3-hr">

  <div class="pt3-p1-body">
    <p class="pt3-indent">I hereby apply or a certificate of enrolment under the Gujarat State Tax on Profession, Trades and Employments Act, 1976, as per Particulars given below :-</p>
    <p class="pt3-indent" style="font-size:9pt;">હું આથી, નીચે આપેલી વિગતો પ્રમાણે ગુજરાત રાજય વ્યવસાય, વ્યાપાર, ધંધા અને રોજગાર વેરા અધિનિયમ, ૧૯૭૬ હેઠળ નોંધણી પ્રમાણપત્ર / નોંધણી પ્રમાણપત્ર સુધારવા માટે અરજી કરૂં છું.</p>
  </div>

  <hr class="pt3-hr">

  <div class="pt3-field-block">
    <div>Name of the applicant :${inlineAns(d.name)}</div>
    <span class="pt3-lbl-gu">અરજદારનું નામ :</span>
  </div>

  <hr class="pt3-hr">

  <div class="pt3-field-block">
    <div>Profession/Trade/Calling${inlineAns(d.occupation)}</div>
    <span class="pt3-lbl-gu">વ્યવસાય / વ્યાપાર / ધંધો</span>
  </div>

  <table class="pt3-addr-tbl">
    <tr>
      <td rowspan="5" class="pt3-no-left">
        Address<span class="pt3-lbl-gu">સરનામું</span>
      </td>
      <td colspan="2" class="pt3-no-right">
        Building<span class="pt3-lbl-gu">મકાન</span>
        ${openAns(d.address_building)}
      </td>
    </tr>
    <tr>
      <td colspan="2" class="pt3-no-right">
        Street / Road<span class="pt3-lbl-gu">લત્તો / માર્ગ</span>
        ${openAns(d.address_street)}
      </td>
    </tr>
    <tr>
      <td colspan="2" class="pt3-no-right">
        Local Body<span class="pt3-lbl-gu">ગ્રામપંચાયત</span>
        ${openAns(d.address_local_body)}
      </td>
    </tr>
    <tr>
      <td style="width:32.5%;">
        Town / City<span class="pt3-lbl-gu">નગર / શહેર</span>
        ${openAns(d.village)}
      </td>
      <td class="pt3-no-right" style="width:32.5%;">
        Pin Code<span class="pt3-lbl-gu">પીનકોડ</span>
        ${openAns(d.pincode)}
      </td>
    </tr>
    <tr>
      <td>
        Taluka<span class="pt3-lbl-gu">તાલુકો</span>
        ${openAns(d.taluka)}
      </td>
      <td class="pt3-no-right">
        District<span class="pt3-lbl-gu">જિલ્લો</span>
        ${openAns(d.district)}
      </td>
    </tr>
  </table>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="pt3-page">
  <table class="pt3-p2-tbl">
    <tr>
      <td class="pt3-p2-q">
        *Period of standing in the Profession
        <span class="pt3-lbl-gu">*વ્યવસાયમાં સ્થાયી થયાની મુદત</span>
      </td>
      <td colspan="2">${openAns(d.standing_period)}</td>
    </tr>
    <tr>
      <td class="pt3-p2-q">
        *Annual turnover of all State / Purchases
        <span class="pt3-lbl-gu">*તમામ વેચાણ / ખરીદીની વાર્ષિક હેરફેર</span>
      </td>
      <td colspan="2">${openAns(d.annual_turnover)}</td>
    </tr>
    <tr>
      <td class="pt3-p2-q">
        *Number of workers in the factory
        <span class="pt3-lbl-gu">*કારખાનામાં કામદારોની સંખ્યા</span>
      </td>
      <td colspan="2">${openAns(d.factory_workers_count)}</td>
    </tr>
    <tr>
      <td class="pt3-p2-q">
        *Number of employees employed in the establishment
        <span class="pt3-lbl-gu">*સંસ્થામાં નોકરીએ રહેલા નોકરોની સંખ્યા</span>
      </td>
      <td colspan="2">${openAns(d.establishment_employees_count)}</td>
    </tr>
    <tr>
      <td class="pt3-p2-q">
        *Number of taxes, three wheeler of goods vehicles, trucks and buses for which permits under the motor Vehicles Act, 1939, are held.
        <span class="pt3-lbl-gu">*જેને માટે મોટરવાહન અધિનિયમ, ૧૯૩૯ હેઠળ પરમિટો ધરાવેલી હોય તે બસો, ટેક્ષીઓ, ટ્રકો અથવા ત્રણ પૈડાવાળા માલવાહકોની સંખ્યા.</span>
      </td>
      <td colspan="2">${openAns(d.motor_vehicles_count)}</td>
    </tr>
    <tr>
      <td class="pt3-p2-q">
        *If Co-operative Society, the profession trade or calling in which it is engaged and whether it is a State level or district level society.
        <span class="pt3-lbl-gu">*સહકારી મંડળી હોય તો કયા વ્યવસાય, વ્યાપાર અથવા ધંધામાં રોકાયેલ છે અને તે રાજય કક્ષાના અથવા જિલ્લા કક્ષાની મંડળી છે કે કેમ ?</span>
      </td>
      <td colspan="2">${openAns(d.coop_society_details)}</td>
    </tr>
    <tr>
      <td rowspan="6" class="pt3-p2-q" style="vertical-align:top;">
        <div>"If a person is simultaneously engaged in employment of more than one employer, please give details regarding name and address of each employer and monthly salary received from him"</div>
        <div style="margin-top:26px; font-size:8.6pt; line-height:1.42;">*કોઈ વ્યકિત વધારે કામે રાખનારની નોકરીમાં એકી સાથે કામ કરતી હોય તો દરેક કામે રાખનારનાં કામ તથા સરનામાં સંબંધી અને તેની પાસેથી મળતા માસિક પગારની નોંધ આપવી.</div>
      </td>
      <th class="pt3-p2-emp-hdr" style="width:31%;">દરેક કામે રાખનારનું<br>નામ અને સરનામું</th>
      <th class="pt3-p2-emp-hdr" style="width:19%;">દરેક કામે રાખનાર પાસેથી<br>મળતો માસિક પગાર</th>
    </tr>
    ${empRows}
    <tr class="pt3-total-row">
      <td>કુલ</td>
      <td class="pt3-num-cell">${openAns(d.total_multi_employer_salary)}</td>
    </tr>
  </table>

  <div class="pt3-note">
    <em>Note : If the space is not sufficient to include all details, Please give details on separate sheet and attach the same with application.</em><br>
    <span style="font-size:8.6pt;">નોંધ : તમામ વિગતોનો સમાવેશ કરવા માટે જગ્યા પુરતી ન હોય તો કાગળ પર વિગતો આપવી અને તે આ અરજી સાથે જોડવી.</span>
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 3 -->
<div class="pt3-page">
  <div class="pt3-p3-top">
    <p class="pt3-indent">Please fill names and addresses or other places of work if any in the State of Gujarat on the reverse of this form.</p>
    <div class="pt3-p3-sub">(ગુજરાત રાજયમાં કામના અન્ય સ્થળો હોય તો તેના પુરેપુરા નામ અને સરનામાં આ નમૂનાની પાછળ આપો)</div>
  </div>

  <hr class="pt3-hr">

  <div class="pt3-rev-block">
    <div>Total number of other places of work.${inlineAns(d.total_other_places)}</div>
    <span class="pt3-lbl-gu">કામના અન્ય સ્થળોની કુલ સંખ્યા.</span>
  </div>

  <hr class="pt3-hr">

  <div style="margin-top:8px;">
    If registered under the Gujarat Sales Tax Act, 1969 / Central Sales Tax Act, 1956 the number of Registration Certificate held :
    <div class="pt3-st-rows">
      <div>Gujarat Sales Tax Registration Certificate No. &nbsp;${solidLineField(d.gujarat_sales_tax_no, 235)}</div>
      <div>Central Sales Tax Registration Certificate No. &nbsp;${solidLineField(d.central_sales_tax_no, 235)}</div>
    </div>
  </div>

  <div style="font-size:8.9pt; margin-top:4px;">
    ગુજરાત વેચાણવેરા અધિનિયમ, ૧૯૬૯ / કેન્દ્રિય વેચાણવેરા, અધિનિયમ, ૧૯૫૬ હેઠળ રજીસ્ટર થયેલ હોય, તો ધરાવેલ રજિસ્ટ્રેશન પ્રમાણપત્રના નંબરો
    <div class="pt3-st-rows">
      <div>ગુજરાત વેચાણ વેરા રજિસ્ટ્રેશન પ્રમાણપત્રના નંબર &nbsp;${solidLineField(d.gujarat_sales_tax_no, 235)}</div>
      <div>કેન્દ્રિય વેચાણ વેરા રજિસ્ટ્રેશન પ્રમાણપત્રના નંબર &nbsp;${solidLineField(d.central_sales_tax_no, 235)}</div>
    </div>
  </div>

  <hr class="pt3-hr-dark">

  <div class="pt3-rev-hdr">
    (Please fill in this part, in case, the application is for revision of a certificate of enrolment.)<br>
    <span style="font-size:9pt;">(નોંધણી પ્રમાણપત્ર સુધારવા માટે અરજી હોય તે બાબતમાં, ભાગ ભરો.)</span>
  </div>

  <hr class="pt3-hr">

  <div class="pt3-rev-block">
    <div>Number of certificate of enrolment.${inlineAns(d.enrolment_cert_no)}</div>
    <span class="pt3-lbl-gu">નોંધણી પ્રમાણપત્રનો નંબર.</span>
  </div>

  <hr class="pt3-hr">

  <div class="pt3-rev-block">
    <div>Grounds on which revision is sought.${openAns(d.revision_grounds)}</div>
    <span class="pt3-lbl-gu">કયા કારણોસર સુધારવા માટે માંગણી કરી છે તે.</span>
  </div>

  <hr class="pt3-hr">

  <div style="margin:6px 0 10px 0;">
    The above statements are true to the best of knowledge and belief.<br>
    <span style="font-size:8.7pt;">ઉપરના નિવેદનો મારી ઉત્તોત્તમ જાણ અને માન્યતા પ્રમાણે ખરા છે.</span>
  </div>

  <div class="pt3-sign-split">
    <div class="pt3-sign-left">
      <div>સ્થળ - ${inlineAns(d.place)}</div>
      <div>તારીખ - ${solidLineField(appDate, 150)}</div>
    </div>
    <div class="pt3-sign-right">
      <span class="pt3-sign-line"></span>
    </div>
  </div>

  <hr class="pt3-hr">

  <div class="pt3-docs-title">નોંધણી માટે જરૂરી આધાર નીચે મુજબ રજૂ કરવા : -</div>

  <div class="pt3-docs-grid">
    <div class="pt3-docs-list">
      <div>૧.&nbsp;&nbsp; રેશનકાર્ડની ઝેરોક્ષ</div>
      <div>૨.&nbsp;&nbsp; ચૂંટણી કાર્ડ ઝેરોક્ષ</div>
      <div>૩.&nbsp;&nbsp; મતદાર કાર્ડ ની ઝેરોક્ષ</div>
      <div>૪.&nbsp;&nbsp; લાઈટ બિલ ની ઝેરોક્ષ</div>
    </div>
    <div class="pt3-docs-brace">
      <svg viewBox="0 0 24 88" width="20" height="72" aria-hidden="true">
        <path d="M4,4 C14,4 13,12 13,22 L13,34 C13,40 16,43 21,44 C16,45 13,48 13,54 L13,66 C13,76 14,84 4,84" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
      <span>રજિસ્ટ્રેશન કરવાના ડોકયુમેન્ટ્સ</span>
    </div>
  </div>

  <div class="pt3-docs-grid">
    <div class="pt3-docs-list">
      <div>૫.&nbsp;&nbsp; દુકાન માલિકીની હોય તો દસ્તાવેજ ની નકલ અને ભાડું આપતા હોય તો ભાડાની ચિઠ્ઠી અથવા ભાડા કરાર</div>
      <div>૬.&nbsp;&nbsp; જીએસટી પ્રમાણપત્ર</div>
      <div>૭.&nbsp;&nbsp; પાનકાર્ડ ની વિગત</div>
      <div>૮.&nbsp;&nbsp; ગુમાસ્તાધારા હેઠળ પ્રમાણપત્ર હોય તો તેની નકલ</div>
    </div>
    <div class="pt3-docs-brace" style="align-self:flex-end; margin-bottom:14px;">
      <svg viewBox="0 0 24 64" width="18" height="48" aria-hidden="true">
        <path d="M4,4 C14,4 13,10 13,18 L13,24 C13,29 16,31 21,32 C16,33 13,35 13,40 L13,46 C13,54 14,60 4,60" fill="none" stroke="#000" stroke-width="2.6" stroke-linecap="round"/>
      </svg>
      <span>પેઢીના ડોકયુમેન્ટ્સ</span>
    </div>
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 4 -->
<div class="pt3-page">
  <div class="pt3-p4-top">
    <div>
      Enrolment Certificate No.<br>
      <span style="font-size:8.8pt;">નોંધણી પ્રમાણપત્ર નંબર</span>
    </div>
    <div class="pt3-office-box-wrap">
      <div class="pt3-office-hdr">
        For office use only.<br>
        માત્ર કચેરીના ઉપયોગ માટે
      </div>
      <table class="pt3-office-tbl">
        <tr><td></td></tr>
        <tr><td></td></tr>
        <tr><td></td></tr>
      </table>
    </div>
  </div>

  <div class="pt3-p4-tax">
    <div>Amount of tax payable <span class="pt3-line-blank" style="min-width:195px"></span> &nbsp;Date by which to be paid <span class="pt3-line-blank" style="min-width:165px"></span></div>
    <div style="font-size:8.8pt;">ભરવા યોગ્ય વેરાની રકમ <span class="pt3-line-blank" style="min-width:185px"></span> &nbsp;કઈ તારીખ સુધી તે ભરવાનો છે તે <span class="pt3-line-blank" style="min-width:185px"></span></div>
  </div>

  <div class="pt3-p4-sig">
    Signature of the officer issuing the Certificate<br>
    <span style="font-size:8.8pt;">પ્રમાણપત્ર આપનાર અધિકારીની સહી</span>
  </div>

  <div style="margin:6px 0 10px 0; font-size:9.3pt;">
    *Please fill whichever is applicable.<br>
    * જે બાબત લાગુ પડતી હોય તે ભરો.
  </div>

  <div style="font-size:9.4pt;">
    Name and address of other places of work, if any in Gujarat State.<br>
    <span style="font-size:8.8pt;">ગુજરાત રાજયમાં કામના અન્ય સ્થળો હોય તો તેના નામ અને સરનામાં.</span>
  </div>

  <table class="pt3-op-tbl">
    ${otherPlaceRows}
  </table>

  <div class="pt3-ack-box">
    <div class="pt3-ack-title">
      Acknowledgment<br>
      પહોંચ
    </div>
    <div class="pt3-ack-sub">
      *( Particulars of Name Address to be filled in by the applicant)<br>
      (અરજદારે ભરવાના નામ અને સરનામાંની વિગતો)
    </div>

    <div class="pt3-ack-recv">
      Received &nbsp;&nbsp; an &nbsp;&nbsp; application &nbsp;&nbsp; for &nbsp;&nbsp; Enrolment &nbsp;&nbsp; in &nbsp;&nbsp; From &nbsp; - &nbsp; 3 &nbsp;&nbsp; From &nbsp; ${solidLineField(d.name, 220)} તરફથી નમુના–૩ પ્રમાણે નોંધણી માટે અરજી મળી.
    </div>

    <hr class="pt3-hr" style="margin:5px 0;">

    <div class="pt3-ack-block">
      <div>Name of the applicant :${inlineAns(d.name)}</div>
      <span class="pt3-lbl-gu">અરજદારનું નામ :</span>
    </div>

    <hr class="pt3-hr" style="margin:5px 0;">

    <div class="pt3-ack-addr">
      <div>Full Postal Address</div>
      <span class="pt3-lbl-gu">પુરેપુરૂં ટપાલનું સરનામું</span>
      ${openAns(fullAddr)}
    </div>

    <div class="pt3-ack-foot">
      <div>
        Receiving officer's Signature<br>
        <span style="font-size:8.7pt;">સ્વીકારનાર અધિકારીની સહી</span>
      </div>
      <div>
        Date <span class="pt3-line-blank" style="min-width:165px"></span><br>
        <span style="font-size:8.7pt;">તારીખ <span class="pt3-line-blank" style="min-width:160px"></span></span>
      </div>
    </div>
  </div>
</div>
`;
}
