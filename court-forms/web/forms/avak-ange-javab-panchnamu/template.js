import { esc } from '../../shared/helpers.js';
import {
  cleanStr,
  formatIndianAmount,
  getCurrentFinancialYearGu,
  isPanchEnabled,
  normalizeAsciiDigits,
  resolveOccupation,
} from './logic.js';

function valOrBlank(v, minW = 70) {
  const s = cleanStr(v);
  if (!s) return `<span class="ajp-blank" style="min-width:${minW}px;"></span>`;
  return `<strong class="ajp-val">${esc(s)}</strong>`;
}

function numOrBlank(v, minW = 36) {
  const s = cleanStr(v);
  if (!s) return `<span class="ajp-blank" style="min-width:${minW}px;"></span>`;
  return `<strong class="ajp-val">${esc(normalizeAsciiDigits(s))}</strong>`;
}

export default function renderAvakAngeJavabPanchnamu(data = {}) {
  const name = cleanStr(data.name);
  const village = cleanStr(data.village);
  const taluka = cleanStr(data.taluka);
  const district = cleanStr(data.district);
  const occupation = resolveOccupation(data);
  const totalMembers = cleanStr(data.total_members);
  const earningMembers = cleanStr(data.earning_members);
  const formattedIncome = formatIndianAmount(data.annual_income);
  const incomeWords = cleanStr(data.annual_income_words);
  const financialYear = cleanStr(data.financial_year) || getCurrentFinancialYearGu();

  const showPanchValues = isPanchEnabled(data);
  const p1Name = showPanchValues ? cleanStr(data.panch1_name) : '';
  const p1Age = showPanchValues ? normalizeAsciiDigits(cleanStr(data.panch1_age)) : '';
  const p1Addr = showPanchValues ? cleanStr(data.panch1_address) : '';
  const p2Name = showPanchValues ? cleanStr(data.panch2_name) : '';
  const p2Age = showPanchValues ? normalizeAsciiDigits(cleanStr(data.panch2_age)) : '';
  const p2Addr = showPanchValues ? cleanStr(data.panch2_address) : '';

  const incomeHtml = formattedIncome
    ? `<strong class="ajp-val">${esc(formattedIncome)}/-</strong>`
    : `<span class="ajp-blank" style="min-width:85px;"></span>/-`;

  const signerNameHtml = name
    ? `<strong class="ajp-sign-name">(${esc(name)})</strong>`
    : `<span class="ajp-sign-name ajp-sign-name-empty">( &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; )</span>`;

  return `
<style>
  @page { size: A4 portrait; margin: 16mm 18mm 14mm 18mm; }
  .ajp-page {
    font-family: 'Noto Sans Gujarati', 'Noto Serif Gujarati', 'Shruti', sans-serif;
    font-size: 11.2pt;
    line-height: 1.72;
    color: #000;
    box-sizing: border-box;
    padding: 0 2px;
  }
  .ajp-heading {
    text-align: center;
    font-size: 16pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    text-decoration-thickness: 1.6px;
    margin: 2px 0 16px 0;
  }
  .ajp-heading-2 {
    margin-top: 26px;
    margin-bottom: 14px;
  }
  .ajp-para {
    margin: 0 0 9px 0;
    text-indent: 46px;
    text-align: justify;
    overflow-wrap: anywhere;
  }
  .ajp-val {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .ajp-blank {
    display: inline-block;
    border-bottom: 1px dotted #333;
    height: 0.85em;
    vertical-align: baseline;
  }
  .ajp-rubaru {
    text-align: center;
    font-size: 11pt;
    margin: 16px 0 8px 0;
  }
  .ajp-sign-table {
    width: 100%;
    border-collapse: collapse;
    margin: 4px 0 12px 0;
    table-layout: fixed;
  }
  .ajp-sign-table td {
    border: none;
    vertical-align: bottom;
    padding: 0;
    font-size: 10.8pt;
    line-height: 1.8;
    overflow-wrap: anywhere;
  }
  .ajp-sign-left {
    width: 34%;
    text-align: left;
  }
  .ajp-sign-meta {
    white-space: nowrap;
  }
  .ajp-sign-mid {
    width: 32%;
    text-align: center;
    padding-bottom: 2px;
  }
  .ajp-sign-right {
    width: 34%;
    text-align: center;
  }
  .ajp-sign-line {
    width: 92%;
    margin: 0 auto 3px auto;
    border-top: 1.8px solid #000;
  }
  .ajp-sign-name {
    display: block;
    font-weight: 700;
    font-size: 10.8pt;
    overflow-wrap: anywhere;
  }
  .ajp-sign-name-empty {
    font-weight: 400;
  }
  .ajp-panch-table {
    width: 100%;
    border-collapse: collapse;
    margin: 0 0 18px 0;
    table-layout: fixed;
  }
  .ajp-panch-table th,
  .ajp-panch-table td {
    border: 1px solid #000;
    padding: 5.5px 7px;
    font-size: 10.6pt;
    line-height: 1.45;
    vertical-align: middle;
    overflow-wrap: anywhere;
  }
  .ajp-panch-table th {
    font-weight: 700;
    text-align: center;
    padding: 6px 6px;
  }
  .ajp-panch-table td {
    height: 30px;
    text-align: center;
  }
  .ajp-panch-dots-row {
    text-align: left;
    padding-left: 12px !important;
    white-space: nowrap;
    line-height: 2.15;
  }
  .ajp-dot-sig {
    display: inline-block;
    border-bottom: 1.4px dotted #000;
    width: 145px;
    vertical-align: baseline;
    margin-left: 4px;
  }
</style>

<div class="ajp-page">
  <div class="ajp-heading">આવક અંગેનો અરજદારનો જવાબ</div>

  <p class="ajp-para">
    આથી હું નીચે સહી કરનાર ${valOrBlank(name, 130)}, ${valOrBlank(village, 70)}, તા. ${valOrBlank(taluka, 65)}, જી. ${valOrBlank(district, 65)}, ધંધો ${valOrBlank(occupation, 55)} ઉ.વ.આ. <strong>પુખ્ત</strong> આજરોજ રૂબરૂ પુછવાથી લખાવું છું કે, આવકનું પ્રમાણપત્ર મેળવવા માટે મેં અરજી કરેલ છે જેમાં મારી સહી કરેલ છે.
  </p>

  <p class="ajp-para">
    મારા કુટુંબમાં કુલ ${numOrBlank(totalMembers, 28)} સભ્યો છે. જે પૈકી કમાનારા સભ્યોની સંખ્યા ${numOrBlank(earningMembers, 28)} છે. અમારા પરિવારના મુખ્ય વ્યવસાય ${valOrBlank(occupation, 55)} છે અને પરિવારના તમામ સ્ત્રોતમાંથી આવક સને <strong>${esc(financialYear)}</strong>ના વર્ષની વાર્ષિક આવક ${incomeHtml} અંગે રૂપિયા ${valOrBlank(incomeWords, 100)} પુરાની છે.
  </p>

  <p class="ajp-para">
    અમે મુળ ગુજરાત રાજયના વતની છીએ. અમે ઉપર બતાવેલ જવાબ મારે લખાવ્યા પ્રમાણે બરાબર છે જે અમોએ વાંચી સમજીને સહી કરેલ છે.
  </p>

  <div class="ajp-rubaru">રૂબરૂ</div>

  <table class="ajp-sign-table">
    <tr>
      <td class="ajp-sign-left">
        <div class="${village ? '' : 'ajp-sign-meta'}">સ્થળ :- ${valOrBlank(village, 78)}</div>
        <div class="ajp-sign-meta">તારીખ :- <span class="ajp-blank" style="min-width:78px;"></span></div>
      </td>
      <td class="ajp-sign-mid">તલાટીની સહી / નામ / સિક્કો</td>
      <td class="ajp-sign-right">
        <div class="ajp-sign-line"></div>
        ${signerNameHtml}
      </td>
    </tr>
  </table>

  <div class="ajp-heading ajp-heading-2">આવક અંગેનું પંચનામું</div>

  <table class="ajp-panch-table">
    <thead>
      <tr>
        <th style="width:9%;">અ.નં</th>
        <th style="width:43%;">પંચોના નામ</th>
        <th style="width:14%;">ઉ.વ.</th>
        <th style="width:34%;">રહેવાસી</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>૧.</td>
        <td>${esc(p1Name)}</td>
        <td>${esc(p1Age)}</td>
        <td>${esc(p1Addr)}</td>
      </tr>
      <tr>
        <td>૨.</td>
        <td>${esc(p2Name)}</td>
        <td>${esc(p2Age)}</td>
        <td>${esc(p2Addr)}</td>
      </tr>
    </tbody>
  </table>

  <p class="ajp-para">
    અમો નીચે સહી કરનાર પંચો આજશેજ રૂબરૂ પુછવાથી લખાવીએ છીએ કે, ${valOrBlank(name, 130)} એ આવકના દાખલા મેળવવા માટે અરજી કરેલ છે. જે અંગેની તમામ બાબત અમને બતાવી પંચોમાં રહેવા જણાવતા પંચો તરીકે રહેવા સ્વ-ખુશી દર્શાવી જાત જણાવીએ છીએ.
  </p>

  <p class="ajp-para">
    અરજદાર ${valOrBlank(name, 130)} નો જવાબ અમારી રૂબરૂમાં લેવામાં આવેલ છે. તેઓશ્રીના કુટુંબમાં કુલ ${numOrBlank(totalMembers, 28)} વ્યક્તિ છે જે પૈકી કમાનાર વ્યક્તિની સંખ્યા ${numOrBlank(earningMembers, 28)} છે. તેઓશ્રીએ તેમના રેશનકાર્ડની નકલ રજુ કરેલ છે.
  </p>

  <p class="ajp-para">
    અરજદારના પરિવારનો મુખ્ય વ્યવસાય ${valOrBlank(occupation, 55)} છે. અને પરિવારના આવકની તમામ સ્ત્રોતમાંથી થતી સને <strong>${esc(financialYear)}</strong> વર્ષની વાર્ષિક આવક ${incomeHtml} અંકે રૂપિયા ${valOrBlank(incomeWords, 100)} પુરાની છે. અમો પંચોની જાણ મુજબ અરજદારની રજુ કરેલ વિગતો સાચી હોઇ અને તે સારી રીતે જાણતા હોઇ પંચો તરીકે આ નીચે સહીઓ કરેલ છે.
  </p>

  <div class="ajp-rubaru">રૂબરૂ</div>

  <table class="ajp-sign-table" style="margin-top:8px;">
    <tr>
      <td class="ajp-sign-left">
        <div class="${village ? '' : 'ajp-sign-meta'}">સ્થળ :- ${valOrBlank(village, 78)}</div>
        <div class="ajp-sign-meta">તારીખ :- <span class="ajp-blank" style="min-width:78px;"></span></div>
      </td>
      <td class="ajp-sign-mid">તલાટીની સહી / નામ / સિક્કો</td>
      <td class="ajp-panch-dots-row" style="width:34%;">
        <div>પંચ ૧<span class="ajp-dot-sig"></span></div>
        <div>પંચ ૨<span class="ajp-dot-sig"></span></div>
      </td>
    </tr>
  </table>
</div>`;
}
