import { esc } from '../../shared/helpers.js';
import {
  CHECKLIST_ITEMS,
  cleanStr,
  formatDateDDMMYYYY,
  getAssistanceAmount,
  getTodayDDMMYYYY,
  isDisabilityCase,
  parseHeirs,
  toGuDigits,
} from './logic.js';

function dotVal(v, minW = 90) {
  const s = cleanStr(v);
  if (!s) return `<span class="ka-blank" style="min-width:${minW}px;"></span>`;
  return `<strong class="ka-dot-val">${esc(s)}</strong>`;
}

function tickMark(active) {
  return active ? '✔' : '';
}

export default function renderKhedutAksamatVima(data = {}) {
  const disability = isDisabilityCase(data);
  const amt = getAssistanceAmount(data);
  const todayStr = getTodayDDMMYYYY();

  const name = cleanStr(data.name);
  const applicantAge = cleanStr(data.applicant_age);
  const mobile = cleanStr(data.mobile);
  const relation = cleanStr(data.applicant_relation);
  const district = cleanStr(data.district);
  const taluka = cleanStr(data.taluka);
  const village = cleanStr(data.village);

  const deceasedName = cleanStr(data.deceased_name);
  const deceasedAge = cleanStr(data.deceased_age);
  const deceasedAddr = cleanStr(data.deceased_address);
  const accidentDate = formatDateDDMMYYYY(data.accident_date);
  const deathDate = formatDateDDMMYYYY(data.death_date);
  const disabilityDetails = cleanStr(data.disability_details);
  const occupation = cleanStr(data.occupation);
  const policeRegNo = cleanStr(data.police_reg_no);
  const policeRegDate = formatDateDDMMYYYY(data.police_reg_date);

  const gender = cleanStr(data.gender);
  const marital = cleanStr(data.marital_status);

  const victimName = disability ? name : deceasedName;
  const victimAge = disability ? applicantAge : deceasedAge;
  const shortDetail = disability ? disabilityDetails : 'મૃત્યુ';

  const heirs = disability ? [] : parseHeirs(data.heirs);

  const witnesses = [
    { name: cleanStr(data.witness1_name), addr: cleanStr(data.witness1_address), age: cleanStr(data.witness1_age) },
    { name: cleanStr(data.witness2_name), addr: cleanStr(data.witness2_address), age: cleanStr(data.witness2_age) },
    { name: cleanStr(data.witness3_name), addr: cleanStr(data.witness3_address), age: cleanStr(data.witness3_age) },
  ];

  const bankName = cleanStr(data.bank_name);
  const holderName = cleanStr(data.account_holder_name);
  const accNo = cleanStr(data.bank_account_no);
  const branchName = cleanStr(data.bank_branch_name);
  const ifsc = cleanStr(data.bank_ifsc).toUpperCase();
  const holderAadhaar = cleanStr(data.account_holder_aadhaar);

  // Page 1 Heirs Table Rows
  const p1HeirsRowsHtml = disability
    ? `<tr><td colspan="4" style="text-align:center; font-weight:700;">---- Nill ----</td></tr>`
    : heirs.length > 0
      ? heirs
          .map(
            (h, idx) => `<tr>
              <td style="text-align:center;">${idx + 1}</td>
              <td style="text-align:center;">${esc(cleanStr(h.name))}</td>
              <td style="text-align:center;">${cleanStr(h.age) ? `${esc(cleanStr(h.age))} વર્ષ` : ''}</td>
              <td style="text-align:center;">${esc(cleanStr(h.relation))}</td>
            </tr>`,
          )
          .join('')
      : `<tr><td style="text-align:center;">1</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>`;

  // Page 2 Family Members Table (Death mode only)
  const p2HeirsBlockHtml = disability
    ? ''
    : `<table class="ka-tbl ka-mt">
        <thead>
          <tr>
            <th style="width:10%;">અ.નં.</th>
            <th style="width:40%;">નામ</th>
            <th style="width:18%;">ઉંમર</th>
            <th style="width:32%;">ગુજરનાર સાથેનો સંબંધ</th>
          </tr>
        </thead>
        <tbody>
          ${
            heirs.length > 0
              ? heirs
                  .map(
                    (h, idx) => `<tr>
                      <td style="text-align:center;">${idx + 1}</td>
                      <td style="text-align:center;">${esc(cleanStr(h.name))}</td>
                      <td style="text-align:center;">${cleanStr(h.age) ? `${esc(cleanStr(h.age))} વર્ષ` : ''}</td>
                      <td style="text-align:center;">${esc(cleanStr(h.relation))}</td>
                    </tr>`,
                  )
                  .join('')
              : `<tr><td style="text-align:center;">1</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>`
          }
        </tbody>
      </table>`;

  // Page 3 Other Heirs Consent Table (Death mode only)
  const p3HeirsConsentHtml = disability
    ? ''
    : `<div class="ka-subhead">ગુજરનાર અન્ય વારસદારોનું સંમતી પત્રક</div>
      <table class="ka-tbl">
        <thead>
          <tr>
            <th style="width:9%;">અ.નં.</th>
            <th style="width:36%;">નામ</th>
            <th style="width:20%;">સંબંધ</th>
            <th style="width:13%;">ઉંમર</th>
            <th style="width:22%;">સહી</th>
          </tr>
        </thead>
        <tbody>
          ${
            heirs.length > 0
              ? heirs
                  .map(
                    (h, idx) => `<tr>
                      <td style="text-align:center;">${idx + 1}</td>
                      <td style="text-align:center;">${esc(cleanStr(h.name))}</td>
                      <td style="text-align:center;">${esc(cleanStr(h.relation))}</td>
                      <td style="text-align:center;">${esc(cleanStr(h.age))}</td>
                      <td>&nbsp;</td>
                    </tr>`,
                  )
                  .join('')
              : `<tr><td style="text-align:center;">1</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>`
          }
        </tbody>
      </table>`;

  // Page 1 Intro Paragraph
  const p1IntroHtml = disability
    ? `હું/અમો નીચે સહી કરનાર શ્રી/શ્રીમતી ${dotVal(name, 200)} ગામ ${dotVal(village, 75)} તાલુકો ${dotVal(taluka, 70)} જીલ્લો ${dotVal(district, 70)} જાહેર કરુ છું/કરીયે છીએ કે તા. - ${dotVal(accidentDate, 75)} ના રોજ અકસ્માત થવાથી હું અથવા મારા માતા/પીતા/પતી/પત્ની/પુત્ર/પુત્રી કાયમી/અંશત/અપંગ થયેલા છે. આ સબબ હું/અમો સ્વર્ગસ્થના વારસદાર તરીકે ગુજરાત સામુહિક જુથ (જનતા) અકસ્માત વિમા દાવા (<strong style="text-decoration:underline;">યોજનાનું નામ ખેડુત ખાતેદાર જુથ જનતા અકસ્માત વિમા યોજના</strong>) ની સહાયની રકમ <span style="text-decoration:underline;">રૂ ${amt.digitsGu}/-</span> માટે અરજી કરું છું/કરીયે છીએ.`
    : `હું/અમો નીચે સહી કરનાર શ્રી/શ્રીમતી ${dotVal(name, 200)} ગામ ${dotVal(village, 75)} તાલુકો ${dotVal(taluka, 70)} જીલ્લો ${dotVal(district, 70)} જાહેર કરુ છું/કરીયે છીએ કે તા. - ${dotVal(accidentDate, 75)} ના રોજ અકસ્માત થવાથી હું અથવા મારા માતા/પીતા/પતી/પત્ની/પુત્ર/પુત્રી તા. - ${dotVal(deathDate, 75)}ના રોજ અવસાન પામેલ છે, આ સબબ હું/અમો સ્વર્ગસ્થના વારસદાર તરીકે ગુજરાત સામુહિક જુથ (જનતા) અકસ્માત વિમા દાવા (<strong style="text-decoration:underline;">યોજનાનું નામ ખેડુત ખાતેદાર જુથ જનતા અકસ્માત વિમા યોજના</strong>) ની સહાયની રકમ <span style="text-decoration:underline;">રૂ ${amt.digitsGu}/-</span> માટે અરજી કરું છું/કરીયે છીએ.`;

  // Page 2 Body Paragraphs
  const p2BodyHtml = disability
    ? `<p class="ka-para">
        આથી હું ${dotVal(name, 140)} ઉ.વ ${dotVal(applicantAge, 34)} (પુરૂ સરનામું ) ગામ : ${dotVal(village, 70)} તા : ${dotVal(taluka, 65)} જીલ્લો : ${dotVal(district, 65)} ધંધો ${dotVal(occupation, 90)} આજ રોજ લખી આપી જણાવું છું કે, અમો અરજદારનું તા. ${dotVal(accidentDate, 70)} ના રોજ અકસ્માત થયો હતો. આ બાબતે પોલીસ સ્ટેશનમાં રજીસ્ટર નં ${dotVal(policeRegNo, 65)} તા ${dotVal(policeRegDate, 70)} ના રોજ નોધાયો છે. અને અમો અરજદાર આ અકસ્માતના કારણે કાયમી ધોરણે વિકલાંગ થયા હતા.
      </p>
      <p class="ka-para">
        અમો અરજદાર ${dotVal(name, 140)} દાવેદાર તરીકે આ બાહેધરીપત્ર લખી આપી જણાવું છું કે સરકારશ્રી ની ખેડૂતખાતેદાર સામુહિક જૂથ ચૂકવવામાં અકસ્માત વીમાયોજના આકસ્મિક મૃત્યુ / અપંગતા સહાયયોજના હેઠળ કુલ રૂ. ${amt.digitsGu}/- આવશે તો તે રકમ મને મળેલ ગણાશે.
      </p>
      <p class="ka-para">
        આથી હું બાહેધરી આપું છું કે અમોને સામૂહિક જુથ અકસ્માત વિમાંયોજનાની અન્ય કોઇ યોજનાહેઠળ બીજી કોઇદાવાઅરજી કરેલ નથી કે કરીશ પણ નહિ જો શરતચૂકથી આ લાભ આયોજનામાં લેવાયેલ સાબિતથશે તો એક યોજનાની વળતરની રકમ હું પરતકરવા બાહેધરી આપું છું
      </p>
      <p class="ka-para">
        અમો અરજદાર ${dotVal(name, 140)} ની કાયમી અપંગતાનું કારણ કુદરતી કે આપઘાતથી થયેલ હશે અથવા દાવાસાથે રજૂકરેલા સાધાનીક કાગળોજો ઉપજાવી કાઢેલા જણાશે, અગર ખોટીમાહિતી રજૂકરેલહશે અથવા સામૂહિક જૂથ અકસ્માત યોજનાની અન્ય કોઇયોજના હેઠળ દાવારકમ મેળવેલ હશે તો ઉપરદર્શાવેલ સહાયરૂ. જે તે રકમ મળ્યાની તારીખાથી પ્રવર્તમાન ધોરણે ચક્રવૃદ્ધિ વ્યાજે અથવા સરકારશ્રી નક્કી કરેતે દરે ચકવૃદ્ધિ વ્યાજ સહિતથતી રકમ હું સરકાર શ્રી ને પરતકરવા / ભરવા આથી સંમતિ અને કબૂલાત આપું છું.
      </p>`
    : `<p class="ka-para">
        આથી હું ${dotVal(name, 140)} ઉ.વ ${dotVal(applicantAge, 34)} (પુરૂ સરનામું ) ગામ : ${dotVal(village, 70)} તા : ${dotVal(taluka, 65)} જીલ્લો : ${dotVal(district, 65)} આજ રોજ લખી આપી જણાવું છું કે (મૃતક) શ્રી/શ્રીમતી ${dotVal(deceasedName, 120)} ઉ.વ ${deceasedAge ? `<strong class="ka-dot-val">${esc(deceasedAge)} વર્ષ</strong>` : '<span class="ka-blank" style="min-width:45px;"></span>'} રહેવાસી ${dotVal(deceasedAddr, 160)} નું તા.${dotVal(deathDate, 70)} ના રોજ મુત્યુ નિપજેલ હતું. આ બાબતે પોલીસ સ્ટેશનમાં રજીસ્ટર નં ${dotVal(policeRegNo, 65)} તા ${dotVal(policeRegDate, 70)} ના રોજ નોધાયો છે. મ્રુતક સાથે અમો ${dotVal(relation, 65)} નો સંબધ ધરાવતા હતા. ગુજરાનારશ્રી ${dotVal(deceasedName, 120)}ના કુંટૂબના સભ્યોના નામ નીચે મુજબ છે.
      </p>
      ${p2HeirsBlockHtml}
      <p class="ka-para ka-mt">
        ગુજરનાર સ્વ ${dotVal(deceasedName, 120)} ના વારસદાર તરીકે /દાવેદાર તરીકે હું આ બાહેધરી પત્ર લખી આપી જણાવું છું કે ગુજરનારના કુટુંબીજનો ને સરકારશ્રીની ખેડૂત ખાતેદાર સામુહિક જૂથ ચૂકવવામાં અકસ્માત વીમા યોજના યોજના આકસ્મિક મૃત્યુ /અપંગતા સહાય યોજના હેઠળ કુલ રૂ. ${amt.digitsGu} આવશે તો મને તથા ઉપર દર્શાવેલ કુટુંબીજનોને મળેલ ગણાશે.
      </p>
      <p class="ka-para">
        આથી હું બાહેધરી આપું છું કે મને કે મૃતકના અન્ય કોઇ વારસદારે સામૂહિક જુથ અકસ્માત વિમાં યોજનાની અન્ય કોઇ યોજના હેઠળ બીજી કોઇ દાવા અરજી કરેલ નથી કે કરીશ પણ નહિ જો શરતચૂક થી આ લાભઆ યોજનામાં લેવાયેલ સાબિત થશે તો એક યોજનાની વળતરની રકમ હું પરત કરવા બાહેધરી આપું છું.
      </p>
      <p class="ka-para">
        ગુજરાનાર સ્વ ${dotVal(deceasedName, 120)} નું મૃત્યુ કુદરતી કે આપઘાતથી થયેલ હશે અથવા દાવા સાથે રજૂ કરેલા સાધાનીક કાગળો જો ઉપજાવી કાઢેલા જણાશે, અગર ખોટી માહિતી રજૂ કરેલ હશે અથવા સામૂહિક જૂથ અકસ્માત યોજનાની અન્ય કોઇ યોજના હેઠળ દાવા રકમ મેળવેલ હશે તો ઉપર દર્શાવેલ સહાય રૂ. જે તે રકમ મળ્યાની તારીખાથી પ્રવર્તમાન ધોરણે ચક્રવૃદ્ધિ વ્યાજે અથવા સરકારશ્રી નક્કી કરે તે દરે ચકવૃદ્ધિ વ્યાજ સહિત થતી રકમ હું સરકારશ્રી ને પરત કરવા /ભરવા આથી સંમતિ અને કબૂલાત આપું છું.
      </p>`;

  const checklistRowsHtml = CHECKLIST_ITEMS.map(
    (item, idx) => `<tr>
      <td style="text-align:center;">${toGuDigits(String(idx + 1))}</td>
      <td>${esc(item)}</td>
      <td style="text-align:center;">હા</td>
    </tr>`,
  ).join('');

  return `
<style>
  @page { size: A4 portrait; margin: 12mm 16mm 12mm 16mm; }
  .ka-page {
    font-family: 'Noto Sans Gujarati', 'Noto Serif Gujarati', 'Shruti', sans-serif;
    font-size: 9.8pt;
    line-height: 1.56;
    color: #000;
    box-sizing: border-box;
    page-break-after: always;
  }
  .ka-page:last-child { page-break-after: auto; }
  .ka-top-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 14px;
  }
  .ka-office-box {
    border: 1px solid #000;
    padding: 8px 14px;
    width: 54%;
    font-size: 9.8pt;
    line-height: 1.75;
  }
  .ka-photo-box {
    border: 1px solid #000;
    width: 35mm;
    height: 45mm;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 9.5pt;
    padding: 6px;
  }
  .ka-title {
    text-align: center;
    font-size: 11.4pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    line-height: 1.65;
    margin: 8px 0 12px 0;
  }
  .ka-title-lg {
    text-align: center;
    font-size: 13.5pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 4px 0 12px 0;
  }
  .ka-subhead {
    text-align: center;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    font-size: 10.6pt;
    margin: 14px 0 8px 0;
  }
  .ka-para {
    margin: 0 0 8px 0;
    text-align: justify;
    line-height: 1.68;
    overflow-wrap: anywhere;
  }
  .ka-indent { text-indent: 42px; }
  .ka-mt { margin-top: 10px; }
  .ka-dot-val {
    font-weight: 700;
    border-bottom: 1.2px dotted #000;
    padding: 0 4px 1px 4px;
    overflow-wrap: anywhere;
  }
  .ka-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.85em;
    vertical-align: baseline;
  }
  .ka-tbl {
    width: 100%;
    border-collapse: collapse;
    margin: 4px 0 10px 0;
    table-layout: fixed;
  }
  .ka-tbl th, .ka-tbl td {
    border: 1px solid #000;
    padding: 5px 7px;
    font-size: 9.6pt;
    line-height: 1.42;
    vertical-align: middle;
    overflow-wrap: anywhere;
  }
  .ka-tbl th { font-weight: 700; text-align: center; }
  .ka-sign-row {
    width: 100%;
    border-collapse: collapse;
    margin-top: 22px;
  }
  .ka-sign-row td {
    border: none;
    vertical-align: bottom;
    font-size: 10pt;
    font-weight: 700;
    line-height: 1.8;
  }
  .ka-sig-line {
    border-top: 1.8px solid #000;
    width: 92%;
    margin: 0 auto 4px auto;
  }
  .ka-stamp-bar {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 24px;
    margin-bottom: 14px;
  }
  .ka-stamp-box {
    border: 1px solid #000;
    padding: 10px 16px;
    font-weight: 700;
    font-size: 10pt;
  }
  .ka-cl-line {
    border-bottom: 1.2px dotted #000;
    padding-bottom: 2px;
    margin: 8px 0;
    font-size: 10.2pt;
    overflow-wrap: anywhere;
  }
</style>

<!-- PAGE 1: Application Form -->
<div class="ka-page">
  <div class="ka-top-row">
    <div class="ka-office-box">
      <div style="text-align:center;">કચેરીના ઉપયોગ માટે</div>
      <div style="text-align:center; text-decoration:underline;">જીલ્લા ખેતીવાડી અધિકારીશ્રીની કચેરી</div>
      <div>ઇનવર્ડ નબંર :-...................</div>
      <div>ઇનવર્ડ તારીખ :-......./......./૨૦__</div>
    </div>
    <div class="ka-photo-box">વારસદાર/અરજદારનો<br/>ફોટો</div>
  </div>

  <div class="ka-title">
    ખેડુત ખાતેદાર જુથ જનતા અકસ્માત વિમા યોજના હેઠળ મૃત્યુ પામેલ/કાયમી અપગંતાના કેસમાં વિમા<br/>
    સહાય માટેનું અરજી પત્રક
  </div>

  <p class="ka-para">${p1IntroHtml}</p>

  <div class="ka-subhead">મૃત્યુ પામેલ/અપંગ થયેલ વ્યક્તિ અંગેની માહીતી</div>
  <table class="ka-tbl">
    <tbody>
      <tr>
        <td style="width:7%; text-align:center;">(૧)</td>
        <td style="width:45%;">અવસાન પામનાર/ અપંગથયેલ વ્યક્તિ નું નામ (પિતા /પતિસાથે)</td>
        <td style="width:48%;">
          <div style="border-bottom:1px dotted #000; padding-bottom:2px; margin-bottom:3px;"><strong>${esc(victimName)}</strong></div>
          <div style="font-size:9.3pt;">પુરુષ(${tickMark(gender === 'પુરુષ')}) સ્ત્રી(${tickMark(gender === 'સ્ત્રી')}) પરણિત(${tickMark(marital === 'પરણિત')}) અપરણિત(${tickMark(marital === 'અપરણિત')}) વિધુર(${tickMark(marital === 'વિધુર')}) વિધવા(${tickMark(marital === 'વિધવા')})</div>
        </td>
      </tr>
      <tr>
        <td style="text-align:center;">(૨)</td>
        <td>અરજદારનું નામ (પિતા /પતિસાથે)</td>
        <td><strong>${esc(name)}</strong></td>
      </tr>
      <tr>
        <td style="text-align:center;">(૩)</td>
        <td>અરજદાર ફોન નં./મો..નં.</td>
        <td><strong>${esc(mobile)}</strong></td>
      </tr>
      <tr>
        <td style="text-align:center;">(૪)</td>
        <td>અવસાન પામનાર/ અપંગ થયેલ વ્યક્તિ ની ઉંમર</td>
        <td><strong>${victimAge ? `${esc(victimAge)} વર્ષ` : ''}</strong></td>
      </tr>
      <tr>
        <td style="text-align:center;">(૫)</td>
        <td>મૃત્યુ/શારીરિક અપંગતાની ટુંકમાં વિગત</td>
        <td><strong>${esc(shortDetail)}</strong></td>
      </tr>
    </tbody>
  </table>

  <div class="ka-subhead">મૃત્યુ પામેલ/અપંગ થયેલ વ્યક્તિના વારસદારો ની વિગત</div>
  <table class="ka-tbl">
    <thead>
      <tr>
        <th style="width:9%;">અ.નં.</th>
        <th style="width:36%;">નામ</th>
        <th style="width:13%;">ઉંમર</th>
        <th style="width:42%;">મૃત્યુ પામેલ / અપંગ થયેલ વ્યક્તિ સાથેનો સંબંધ</th>
      </tr>
    </thead>
    <tbody>
      ${p1HeirsRowsHtml}
    </tbody>
  </table>

  <table class="ka-sign-row" style="margin-top:34px;">
    <tr>
      <td style="width:58%; text-align:left;">
        <div>સ્થળ : ${esc(taluka)}</div>
        <div>તારીખ : ${esc(todayStr)}</div>
      </td>
      <td style="width:42%; text-align:center;">
        <div class="ka-sig-line"></div>
        <div>${esc(name)}</div>
      </td>
    </tr>
  </table>
</div>

<!-- PAGE 2: Indemnity Bond (Part 1) -->
<div class="ka-page">
  <div class="ka-stamp-bar">
    <div style="font-weight:700; font-size:11pt;">બાહેધરી પત્રક/ ઈન્ડેમ્નીટી બોન્ડ</div>
    <div class="ka-stamp-box">300/- નો સ્ટેમ્પ કરવો</div>
  </div>

  <div class="ka-subhead" style="margin:6px 0 14px 0;">(સ્ટેમ્પ પેપર ઉપર નોટરાઈઝ અથવા રજીસ્ટર કરાવીને અસલમાં મેળવવાનું ઈન્ડેમ્નીટી બોન્ડ)</div>

  ${p2BodyHtml}

  <p class="ka-para ka-indent">
    સરકારશ્રી જ્યારે આ રકમ મને પરત કરવા જણાશે તે વેળાએ રકમ પરત કરવામાં ન આવે તો અથવા પૂરેપૂરી રકમ પરત કરવામાં ન આવેતો સરકારશ્રી નક્કી કરે તે મુજબ કોઈ પણ જાતના વાંધા વચકા વગર મારી / મારા વારસદારો પાસે જે કાઈ સ્થાવર/જંગમ મિલકત આવેલ છે .તે તમામ મીલ્કતોને પ્રાપ્ત અને જપ્ત કરી શકશે તે અંગે હું બાહેધરી આપું છું તેજ પ્રમાણે આપવામાં આવેલ બાહેધરી ખાત અંગે મારા કોઈ વારસદાર તેમજ આ મીઈલાકાતાના ભાગીદારો વાંધો ઉઠવી શકશે નહિ, તેની બાહેધરી આપું છું અને ચૂકવવામાં આવેલ રૂ ${amt.digitsGu}/- તથા વખતોવખત મળતા વ્યાજની રકમ તથા તેવી તમામ રકમ પર થતી વ્યાજની રકમ પરત કરવા માટે કોઈપણ પૂર્વશરત વિઈના પરત કરવા બંધાઉં છું.
  </p>
</div>

<!-- PAGE 3: Indemnity Bond (Part 2) + Consent + Witnesses -->
<div class="ka-page">
  <p class="ka-para ka-indent">
    વધુમાં હું જાણું છું કે તકરારના મુદ્દે અર્ધન્યાયિક /ન્યાયિક કાર્યક્ષેત્ર /હકૂમત ફક્ત ગાંધીનગર મુકામે જ રહેશે તથા અરજદાર/મૃતક/વારસદાર યોજનાના લાભાર્થી હોવાથી સરકારશ્રીના સંબંધિત યોજનાના વિઈમાં પ્રસ્તાવકતી વિભાગની સંમતિ મેળવ્યા બાદ જ કાનૂની કાર્યવાહી કરી શકાશે તે ઉપરોક્ત હકીકતો મને કબૂલ છે અને તે અંગે હું ભવિષ્યમાં કોઈપણ વાંધા, તકરાર કે હરકત કરૂ તો તે આ બાહેધરી પત્રથી રદબાતલ હોઈને ચાલશે નહી.
  </p>
  <p class="ka-para ka-indent">
    આ ઈન્ડેમ્નીટી બોન્ડ આપેલ તે શુદ્ધ બુદ્ધિપૂર્વક સાચી સમજણ અને સભાનતા પૂર્વકની અમારી સંમતિથી આપેલ છે.
  </p>

  ${p3HeirsConsentHtml}

  <div class="ka-subhead">સાક્ષીઓની સહી તથા પૂરું નામ અને સરનામું</div>
  <table class="ka-tbl">
    <thead>
      <tr>
        <th style="width:9%;">અ.નં.</th>
        <th style="width:27%;">નામ</th>
        <th style="width:34%;">સરનામું</th>
        <th style="width:10%;">ઉંમર</th>
        <th style="width:20%;">સહી</th>
      </tr>
    </thead>
    <tbody>
      ${witnesses
        .map(
          (w, idx) => `<tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td style="text-align:center;">${esc(w.name)}</td>
            <td style="text-align:left;">${esc(w.addr)}</td>
            <td style="text-align:center;">${esc(w.age)}</td>
            <td>&nbsp;</td>
          </tr>`,
        )
        .join('')}
    </tbody>
  </table>

  <table class="ka-sign-row" style="margin-top:40px;">
    <tr>
      <td style="width:30%; text-align:left;">
        <div>સ્થળ : ${esc(taluka)}</div>
        <div>તારીખ : ${esc(todayStr)}</div>
      </td>
      <td style="width:30%; text-align:center;">
        <div class="ka-photo-box" style="margin:0 auto; font-size:8.8pt; font-weight:400;">પાસપોર્ટ સાઈઝ ફોટો અહિં<br/>ચોટાડી પ્રમાણીત કરવો</div>
      </td>
      <td style="width:40%; text-align:center;">
        <div class="ka-sig-line"></div>
        <div>${esc(name)}</div>
      </td>
    </tr>
  </table>
</div>

<!-- PAGE 4: Appendix 2 (Competent Authority Certificate) -->
<div class="ka-page">
  <div class="ka-title-lg">પરિશિષ્ટ-૨ (ફરજીયાત )</div>
  <div class="ka-title" style="text-decoration:none; margin-bottom:14px;">
    સરકારશ્રીના ઠરાવ ક્રમાંક જવાય-૧૦૨૦૧૧ ઓ-30 (M/DMS NO 186825)નું<br/>
    તા. ૦૧/૦૪/૨૦૧૩ મુજબનું સક્ષમ અધિકારીએ આપવાનું પ્રમાણપત્ર
  </div>

  <p class="ka-para">
    (૧) આથી પ્રમાણીત કરવામાં આવે છે કે શ્રી/શ્રીમતી ${dotVal(name, 190)} ગામ ${dotVal(village, 70)} તાલુકો ${dotVal(taluka, 70)} જીલ્લો ${dotVal(district, 70)} સામુહીક જૂથ જનતા અકસ્માત વિઈમાં યોજના હેઠળ અકસ્માત વિમા યોજના તરીકે (યોજનાના લાભાર્થી )આવરી લેવાયા છે ./હતા અને તે/ તેમનું અકસ્માતથી ${amt.wordsGu} રૂપીયા પુરા ને વિઈમાં રકમ પેટે રૂ.${amt.digitsGu}/- ચૂકવવા પાત્ર થાય છે/ ચૂકવવા પાત્ર થતા નથી (લાગુ પડતું હોય નહી તે સ્પષ્ટપાને છેકી નાખી ને ટુકી સહી કરવી.)
  </p>
  <p class="ka-para">
    (૨) આથી પ્રમાણિત કરવામાં આવે છે કે મૃતક/અપંગ ખેડુત ખાતેદાર ( )વારસદાર ખેડુત ખાતેદાર ( ) હતા / છે. (સમાવિષ્ટ યોજનાનું નામ)
  </p>
  <p class="ka-para">
    (૩) લાભાર્થી વારસદારે રજૂ કરેલ અરજી અન્વયે જરૂરી તપાસ કરવામાં આવેલ છે. અને લાભાર્થી આ યોજનાની શરતો મુજબ વિઈમાં દાવાની રકમ મેળવવા પાત્ર થાય છે/થતા નથી તેની ખાતરી કરવામાં આવેલ છે .આસાથે ઠરાવમાં જણાવ્યા મુજબની નીચે જણાવેલ દાવાના દસ્તાવેજો આ સાથે સામેલ છે.
  </p>
  <div style="margin:6px 0 10px 44px; line-height:1.8;">
    ૧.<br/>૨.<br/>૩.<br/>૪.<br/>૫.<br/>૬.<br/>૭.
  </div>
  <p class="ka-para">
    (૪) અરજદારે મારી રૂબરૂમાં તેના સહી /સિક્કા/અંગૂઠો કરી આપેલ છે તથા તેઓને મેં સદરહુ સરકારી ઠરાવની વિગતોથી અવગત કરેલ છે. તથા મૃતક/અરજદાર કાયમી અપંગતાના કિસ્સામાં નું ઓળખકાર્ડ નંબર........................ તારીખ............................. ના રોજ રીન્યુ થયેલ છે તથા....................તારીખ ના રોજ ઇસ્યુ થયેલ છે તથા આ સાથે ખરાઈ કરવામાં આવેલ છે. (અસંગઠિત શ્રમિક યોજના માટે ઓળખકાર્ડ વગર આ પ્રમાણપત્ર માન્ય રાખવામાં આવશે નહી )જરૂર હોય ત્યાં ઉમરના પુરાવાની જરૂરી ચકાસણી કરવામાં આવેલ છે .અને તેની આ નકલો આશાથે સામેલ છે.
  </p>

  <table class="ka-sign-row" style="margin-top:46px;">
    <tr>
      <td style="width:55%; text-align:left; font-weight:400;">
        <div>સ્થળ :</div>
        <div>તારીખ :</div>
      </td>
      <td style="width:45%; text-align:center; font-weight:400;">ઓફીસ સીલ નોડલ /સક્ષમઅધિકારીની</td>
    </tr>
  </table>
</div>

<!-- PAGE 5: Appendix 3 (Advance Receipt + Bank Details) -->
<div class="ka-page">
  <div class="ka-title-lg">પરિશિષ્ટ-૩ (ફરજીયાત)</div>
  <div class="ka-title" style="text-decoration:none; margin-bottom:14px;">
    સરકારશ્રીના ઠરાવ ઠરાવ ક્રમાંક જવાય-૧૦૨૦૧૧ ઓ-૩૦ (M/DMS NO 186825)નં<br/>
    તા. ૦૧/૦૪/૨૦૧૩ મુજબની એડવાન્સ રસીદ.
  </div>

  <p class="ka-para ka-indent">
    આથી હું નીચે સહી કરનાર શ્રી/શ્રીમતી ${dotVal(name, 160)} ગામ ${dotVal(village, 70)} તાલુકો ${dotVal(taluka, 70)} જીલ્લો ${dotVal(district, 70)} આથી પહોચ લખી આપું છું.કે મને ગુજરાત સરકારની સામુહીક જૂથ જનતા અકસ્માત વિઈમાં યોજના હેઠળ વિઈમાં કંપની /વીમા નિયામકની કચેરી, ગાંધીનગર તરફથી રૂ.${amt.digitsGu}/- અંકે રૂપિયા ${amt.wordsGu} પુરા મળેલ છે.
  </p>

  <table class="ka-sign-row" style="margin-top:48px;">
    <tr>
      <td style="width:55%; text-align:left; font-weight:400;">
        <div>સ્થળ : ${esc(taluka)}</div>
        <div>તારીખ : ${esc(todayStr)}</div>
      </td>
      <td style="width:45%; text-align:center;">
        <div>રેવન્યુ સ્ટેમ્પ ૧/- નો લગાવી સહી કરવી</div>
      </td>
    </tr>
  </table>

  <hr style="border:none; border-top:2px solid #000; margin:28px 0 24px 0;"/>

  <table class="ka-tbl">
    <tbody>
      <tr><td style="width:40%;"><strong>બેંકનું નામ</strong></td><td style="width:60%;">${esc(bankName)}</td></tr>
      <tr><td><strong>બેંક ખાતા ધારકનું નામ (અગ્રેજીમાં)</strong></td><td>${esc(holderName)}</td></tr>
      <tr><td><strong>બેંક ખાતા નંબર</strong></td><td>${esc(accNo)}</td></tr>
      <tr><td><strong>બેંક બ્રાંચનું નામ</strong></td><td>${esc(branchName)}</td></tr>
      <tr><td><strong>IFSC કોડ</strong></td><td>${esc(ifsc)}</td></tr>
      <tr><td><strong>બેંક ખાતા ધારકનું આધારકાર્ડ નંબર</strong></td><td>${esc(holderAadhaar)}</td></tr>
    </tbody>
  </table>

  <table class="ka-sign-row" style="margin-top:34px;">
    <tr>
      <td style="width:58%; text-align:left; font-weight:400;">
        <div>સ્થળ : ${esc(taluka)}</div>
        <div>તારીખ : ${esc(todayStr)}</div>
      </td>
      <td style="width:42%; text-align:center;">
        <div class="ka-sig-line"></div>
        <div>${esc(name)}</div>
      </td>
    </tr>
  </table>

  <div style="margin-top:26px; font-size:9.8pt; line-height:1.7;">
    <strong>નોધ :</strong> (૧) <span style="text-decoration:underline;">ઉપરોક્ત દર્શાવેલ વિગતોનો ઉપયોગ ફક્ત ગુજરાત સરકારશ્રીની ખેડૂત અકસ્માત વીમાયોજના માટે જ થશે.</span><br/>
    <span style="margin-left:42px;">(૨) <span style="text-decoration:underline;">સદર ફ્રોર્મ સાથે બેંક પાસબુક કેન્સલ ચેકની નકલ ફરજીયાત બીડવી.</span></span>
  </div>
</div>

<!-- PAGE 6: Document Checklist -->
<div class="ka-page">
  <div class="ka-title-lg">અકસ્માત જુથ વિમા યોજનાના અરજી પત્રકનું ચેકલિસ્ટ</div>
  <div class="ka-title" style="font-size:12pt; margin-bottom:16px;">
    જિલ્લા ખેતીવાડી અધિકારીશ્રીની કચેરી ${esc(district)} જિલ્લા પંચાયત
  </div>

  <div class="ka-cl-line">અરજદારનું નામ : <strong>${esc(name)}</strong></div>
  <div class="ka-cl-line">ગુજરનારનું નામ : <strong>${disability ? '-------' : esc(deceasedName)}</strong></div>
  <div class="ka-cl-line" style="display:flex; gap:14px;">
    <span style="flex:1;">ગામ : <strong>${esc(village)}</strong></span>
    <span style="flex:1;">તાલુકો : <strong>${esc(taluka)}</strong></span>
    <span style="flex:1;">તારીખ : <strong>${esc(todayStr)}</strong></span>
  </div>

  <table class="ka-tbl" style="margin-top:12px;">
    <thead>
      <tr>
        <th style="width:10%;">અ.નં</th>
        <th style="width:76%;">વિગત</th>
        <th style="width:14%;">સામેલ</th>
      </tr>
    </thead>
    <tbody>
      ${checklistRowsHtml}
    </tbody>
  </table>

  <p class="ka-para" style="margin-top:10px;">
    <strong>નોંધ :-</strong> અરજી પત્રક સાથે ઉપર દર્શાવેલ તમામ સાધનીક કાગળોની ખરી નકલ જોડવાની રેહશે,તથા તમામ સાધનીક સાગળો ઉપર દર્શાવેલ મુજબના ક્રમમાં ગોઠવવાના રેહશે.
  </p>

  <table class="ka-sign-row" style="margin-top:34px;">
    <tr>
      <td style="width:58%;">&nbsp;</td>
      <td style="width:42%; text-align:center;">
        <div class="ka-sig-line"></div>
        <div>${esc(name)}</div>
      </td>
    </tr>
  </table>
</div>`;
}
