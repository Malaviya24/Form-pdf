import { esc } from '../../shared/helpers.js';
import {
  CASTE_OPTIONS,
  cleanStr,
  formatAadhaarGrouped,
  formatDateDDMMYYYY,
  formatIndianAmount,
  resolveDeclarationIncome,
  resolveResidenceText,
  resolveSignerName,
} from './logic.js';

function dv(val, minW = 80) {
  const s = cleanStr(val);
  if (!s) return `<span class="vd-blank" style="min-width:${minW}px;"></span>`;
  return `<strong class="vd-val">${esc(s)}</strong>`;
}

function chk(on) {
  return `<span class="vd-chk">${on ? '&#10003;' : ''}</span>`;
}

export default function renderVahliDikriForm(data = {}) {
  const appDate = formatDateDDMMYYYY(data.app_date);
  const onlineAppNo = cleanStr(data.online_app_no);
  const district = cleanStr(data.district);
  const taluka = cleanStr(data.taluka);
  const village = cleanStr(data.village);
  const signPlace = cleanStr(data.sign_place);
  const signerName = resolveSignerName(data);

  const daughterName = cleanStr(data.daughter_name);
  const fatherName = cleanStr(data.father_name);
  const fatherDob = formatDateDDMMYYYY(data.father_dob);
  const fatherAge = cleanStr(data.father_age);
  const motherName = cleanStr(data.mother_name);
  const motherDob = formatDateDDMMYYYY(data.mother_dob);
  const motherAge = cleanStr(data.mother_age);
  const guardianName = cleanStr(data.guardian_name);
  const orphanageName = cleanStr(data.orphanage_name);
  const orphanageRegNo = cleanStr(data.orphanage_reg_no);

  const daughterAge = cleanStr(data.daughter_age);
  const daughterDob = formatDateDDMMYYYY(data.daughter_dob);

  const houseNo = cleanStr(data.house_no);
  const street = cleanStr(data.street);
  const wardNo = cleanStr(data.ward_no);
  const postOffice = cleanStr(data.post_office);
  const pincode = cleanStr(data.pincode);
  const mobile = cleanStr(data.mobile);
  const landline = cleanStr(data.landline);

  const resText = resolveResidenceText(data);
  const jointIncome = data.joint_annual_income ? formatIndianAmount(data.joint_annual_income) : '';
  const specialIncome = data.special_case_annual_income ? formatIndianAmount(data.special_case_annual_income) : '';
  const declIncome = resolveDeclarationIncome(data);

  const selectedCaste = cleanStr(data.caste_category);
  const casteHtml = CASTE_OPTIONS.map((opt) =>
    opt === selectedCaste
      ? `<strong class="vd-caste-sel">${esc(opt)}</strong>`
      : `<span>${esc(opt)}</span>`,
  ).join(' / ');

  const marriageRegNo = cleanStr(data.marriage_reg_no);
  const dAadhaar = formatAadhaarGrouped(data.daughter_aadhaar);
  const fAadhaar = formatAadhaarGrouped(data.father_aadhaar);
  const mAadhaar = formatAadhaarGrouped(data.mother_aadhaar);
  const gAadhaar = formatAadhaarGrouped(data.single_parent_guardian_aadhaar);
  const mainEarner = cleanStr(data.main_earner);

  const famNums = ['૧', '૨', '૩', '૪', '૫'];
  const familyRowsHtml = famNums
    .map((guNo, idx) => {
      const n = idx + 1;
      return `<tr>
        <td class="vd-tc">${guNo}</td>
        <td>${esc(cleanStr(data[`fam_${n}_name`]))}</td>
        <td>${esc(cleanStr(data[`fam_${n}_relation`]))}</td>
        <td>${esc(cleanStr(data[`fam_${n}_edu`]))}</td>
        <td class="vd-tc">${esc(formatDateDDMMYYYY(data[`fam_${n}_dob`]))}</td>
        <td class="vd-tc">${esc(cleanStr(data[`fam_${n}_age`]))}</td>
      </tr>`;
    })
    .join('');

  const childLabels = ['પ્રથમ', 'દ્વિતીય', 'તૃતીય'];
  const childRowsHtml = childLabels
    .map((lbl, idx) => {
      const n = idx + 1;
      return `<tr>
        <td class="vd-tc" style="font-weight:700;">${lbl}</td>
        <td>${esc(cleanStr(data[`child_${n}_name`]))}</td>
        <td class="vd-tc">${esc(cleanStr(data[`child_${n}_gender`]))}</td>
        <td class="vd-tc">${esc(formatDateDDMMYYYY(data[`child_${n}_dob`]))}</td>
        <td class="vd-tc">${esc(cleanStr(data[`child_${n}_age`]))}</td>
      </tr>`;
    })
    .join('');

  const checklistItems = [
    'લાભાર્થી દીકરીના જન્મનું પ્રમાણપત્ર.',
    'લાભાર્થી દીકરીનું આધારકાર્ડ.',
    'લાભાર્થી દીકરીના માતા-પિતાના આધારકાર્ડ,',
    'લાભાર્થી દીકરીના માતા-પિતાનું લગ્નનોંધણી પ્રમાણપત્ર.',
    'લાભાર્થી દીકરીના માતા-પિતાની અથવા એકલ માતા/પિતા/વાલી દ્વારા અરજીના કિસ્સામાં કુલ વાર્ષિક આવકનું પ્રમાણપત્ર (ગ્રામ પંચાયત તલાટી અથવા મામલતદાર અથવા તાલુકા વિકાસ અધિકારી અથવા ચીફ ઓફિસર દ્વારા આપવામાં આવેલ)',
    'લાભાર્થી દીકરી અથવા માતા/પિતાના બેંક ખાતાની પાસબુકની નકલ.',
    'રેશનકાર્ડ.',
    'નિયત નમુના મુજબ સ્વ-ઘોષણા.(અનુસૂચિ-૨)',
    'અનાથાલય/ સ્વૈચ્છિક સંસ્થા તરફથી અરજીના કિસ્સામાં સંસ્થાની નોંધણી સોસાયટી રજીસ્ટ્રેશન એક્ટ- ૧૮૬૦/ગુજરાત પબ્લીક ટ્રસ્ટ એક્ટ ૧૯૫૦ હેઠળ નોંધાયેલ હોવાના આધાર પુરાવાઓ.',
  ];
  const guDigits = ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
  const checklistHtml = checklistItems
    .map(
      (txt, i) => `<tr>
        <td class="vd-noborder" style="width:24px; vertical-align:top; padding:3px 0;">${guDigits[i]}.</td>
        <td class="vd-noborder" style="vertical-align:top; padding:3px 10px 3px 0; line-height:1.45;">${txt}</td>
        <td class="vd-noborder" style="width:42px; text-align:right; vertical-align:middle; padding:3px 0;">
          <span class="vd-chk-lg"></span>
        </td>
      </tr>`,
    )
    .join('');

  return `
<style>
  @page { size: A4 portrait; margin: 11mm 13mm 11mm 13mm; }
  .vd-page {
    font-family: 'Noto Sans Gujarati', 'Noto Serif Gujarati', 'Shruti', sans-serif;
    font-size: 9.7pt;
    line-height: 1.56;
    color: #000;
    background: #fff;
    box-sizing: border-box;
    page-break-after: always;
  }
  .vd-page:last-child { page-break-after: auto; }
  .vd-gr {
    text-align: center;
    font-size: 9.5pt;
    font-weight: 600;
    margin-bottom: 2px;
  }
  .vd-annex {
    text-align: center;
    font-size: 10.5pt;
    font-weight: 700;
    margin-bottom: 4px;
  }
  .vd-hdr-tbl {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 4px;
  }
  .vd-hdr-tbl td {
    border: none !important;
    padding: 0 !important;
    vertical-align: top;
  }
  .vd-photo-box {
    width: 35mm;
    height: 45mm;
    border: 1.4px solid #000;
    margin-left: auto;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 8.8pt;
    font-weight: 600;
    line-height: 1.35;
    padding: 4px;
    box-sizing: border-box;
  }
  .vd-title {
    text-align: center;
    font-size: 11.2pt;
    font-weight: 700;
    line-height: 1.42;
  }
  .vd-sub-title {
    text-align: center;
    font-size: 10.6pt;
    font-weight: 700;
    text-decoration: underline;
    margin: 5px 0 6px 0;
  }
  .vd-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.85em;
    vertical-align: baseline;
  }
  .vd-val {
    display: inline-block;
    line-height: 1.2;
    font-weight: 700;
    border-bottom: 1.1px dotted #000;
    padding: 0 5px 1px 5px;
    overflow-wrap: anywhere;
  }
  .vd-caste-sel {
    font-weight: 700;
    border: 1.2px solid #000;
    border-radius: 10px;
    padding: 0 5px;
    text-decoration: underline;
  }
  .vd-p {
    margin: 4px 0;
    overflow-wrap: anywhere;
  }
  .vd-item {
    margin: 5px 0;
    display: flex;
    gap: 5px;
    align-items: flex-start;
  }
  .vd-num {
    min-width: 22px;
    font-weight: 600;
    flex-shrink: 0;
  }
  .vd-body {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .vd-tbl {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0 12px 0;
    table-layout: fixed;
  }
  .vd-tbl th, .vd-tbl td {
    border: 1.1px solid #000;
    padding: 5px 6px;
    font-size: 9.4pt;
    color: #000;
    background: #fff;
    vertical-align: middle;
    overflow-wrap: anywhere;
  }
  .vd-tbl th {
    text-align: center;
    font-weight: 700;
  }
  .vd-tbl td {
    height: 28px;
  }
  .vd-tc { text-align: center; }
  .vd-noborder {
    border: none !important;
    background: #fff;
    font-size: 9.6pt;
    color: #000;
  }
  .vd-chk {
    display: inline-block;
    width: 14px;
    height: 14px;
    border: 1.2px solid #000;
    text-align: center;
    line-height: 13px;
    font-size: 10pt;
    font-weight: 700;
    vertical-align: middle;
    margin: 0 4px;
    background: #fff;
  }
  .vd-chk-lg {
    display: inline-block;
    width: 26px;
    height: 16px;
    border: 1.2px solid #000;
    background: #fff;
    vertical-align: middle;
  }
  .vd-sign-tbl {
    width: 100%;
    border-collapse: collapse;
    margin-top: 16px;
  }
  .vd-sign-tbl td {
    border: none !important;
    padding: 3px 0 !important;
    vertical-align: top;
    font-size: 9.7pt;
    color: #000;
  }
</style>

<!-- PAGE 1: અનુસૂચિ -૧ (Application Form) -->
<div class="vd-page">
  <div class="vd-gr">(તા.૨૦/૦૯/૨૦૨૨ના ઠરાવ ક્રમાંક:મસક/૧૩૨૦૧૯/૧૧૮૧/અ(પા.ફા.) સાથેનું બિડાણ)</div>
  <div class="vd-annex">અનુસૂચિ -૧</div>

  <table class="vd-hdr-tbl">
    <tr>
      <td style="width:22%; font-size:9.5pt; font-weight:600; padding-top:6px !important;">વિના મૂલ્યે</td>
      <td style="width:52%; text-align:center; padding-top:4px !important;">
        <div style="text-align:right; font-size:9.4pt; font-weight:600; margin-bottom:10px;">
          ઓનલાઈન અરજી ક્રમાંક: ${dv(onlineAppNo, 80)}
        </div>
        <div class="vd-title">કમિશ્નર, મહિલા અને બાળ વિકાસની કચેરી,</div>
        <div class="vd-title">ગુજરાત રાજ્ય, ગાંધીનગર</div>
        <div class="vd-title" style="margin-top:3px;">વહાલી દીકરી યોજના</div>
        <div class="vd-sub-title">અરજી પત્રક</div>
      </td>
      <td style="width:26%;">
        <div class="vd-photo-box">લાભાર્થી દીકરીનો<br/>તાજેતરનો<br/>પાસપોર્ટ સાઈઝનો<br/>ફોટો</div>
      </td>
    </tr>
  </table>

  <table class="vd-hdr-tbl" style="margin-top:2px;">
    <tr>
      <td style="width:55%; line-height:1.6;">
        <div>પ્રતિ,</div>
        <div>મહિલા અને બાળ અધિકારીશ્રી,</div>
        <div>${dv(district, 125)} જિલ્લો,</div>
      </td>
      <td style="width:45%; text-align:right; vertical-align:middle;">
        અરજી કર્યાની તારીખ: ${appDate ? dv(appDate, 90) : '<span class="vd-blank" style="min-width:95px;"></span>'}
      </td>
    </tr>
  </table>

  <p class="vd-p" style="text-indent:28px; margin:8px 0 10px 0;">
    હું નીચે સહી કરનાર ${dv(signerName, 200)} આથી મહિલા અને બાળ વિકાસ વિભાગની "વહાલી દીકરી યોજના" હેઠળ આર્થિક સહાય મેળવવા માટે અરજી કરું છું અને તે સંબંધમાં નીચેની વિગતો આપું છું. જે મારી જાણ મુજબ સંપૂર્ણ સાચી છે.
  </p>

  <div class="vd-item">
    <span class="vd-num">૧.</span>
    <div class="vd-body" style="line-height:1.8;">
      <div>લાભાર્થી દીકરીનું નામ ${dv(daughterName, 260)}</div>
      <div>પિતાનું નામ ${dv(fatherName, 175)} &nbsp; માતાનું નામ ${dv(motherName, 175)}</div>
      <div>વાલી/ગાર્ડિયનનું નામ ${dv(guardianName, 250)}</div>
      <div>અનાથાશ્રમ/સ્વૈચ્છિક સંસ્થાનું નામ ${dv(orphanageName, 220)}</div>
      <div>અનાથાશ્રમ/સ્વૈચ્છિક સંસ્થાનો નોંધણી ક્રમાંક ${dv(orphanageRegNo, 200)}</div>
    </div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૨.</span>
    <div class="vd-body">
      લાભાર્થી દીકરીની ઉંમર ${dv(daughterAge, 90)} &nbsp;&nbsp; જન્મ તારીખ: ${dv(daughterDob, 125)}
    </div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૩.</span>
    <div class="vd-body" style="line-height:1.82;">
      <div>પાકું સરનામું - ઘર નંબર ${dv(houseNo, 65)} &nbsp; શેરી: ${dv(street, 130)} &nbsp; વોર્ડ નં. ${dv(wardNo, 50)} &nbsp; ગામ ${dv(village, 110)}</div>
      <div>તાલુકો ${dv(taluka, 100)} &nbsp; જિલ્લો ${dv(district, 100)} &nbsp; પોસ્ટ ઓફીસ: ${dv(postOffice, 95)} &nbsp; પીનકોડ નંબર ${dv(pincode, 72)}</div>
    </div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૪.</span>
    <div class="vd-body">
      મોબાઈલ નંબર- ${dv(mobile, 130)} &nbsp;&nbsp; લેન્ડલાઈન નંબર ${dv(landline, 130)}
    </div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૫.</span>
    <div class="vd-body">
      લાભાર્થી દીકરીના માતા-પિતા ગુજરાત રાજ્યમાં કયારથી વસવાટ કરે છે?- ${resText ? dv(resText, 120) : 'કાયમી / <span class="vd-blank" style="min-width:55px;"></span> વર્ષથી'}
    </div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૬.</span>
    <div class="vd-body">
      <div>લાભાર્થી દીકરીના માતા અને પિતાની સંયુક્ત વાર્ષિક આવક રૂ. ${dv(jointIncome, 140)}</div>
      <div style="font-size:9pt;">(લાભાર્થી દીકરીના માતા અને પિતાની સંયુક્ત વાર્ષિક આવક ગણવાની રહેશે)</div>
    </div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૭.</span>
    <div class="vd-body">
      ખાસ કિસ્સામાં (૧) એકલ માતા/પિતા (૨) વાલી(ગાર્ડિયન)ની વાર્ષિક આવક:- ${dv(specialIncome, 130)}
    </div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૮.</span>
    <div class="vd-body">
      જ્ઞાતિ: ${casteHtml} (લાગુ ન પડતું હોય તે છેકી નાખવું)
    </div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૯.</span>
    <div class="vd-body">
      લગ્ન નોંધણી પ્રમાણપત્ર ક્રમાંક: ${dv(marriageRegNo, 220)}
    </div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૧૦.</span>
    <div class="vd-body">લાભાર્થી દીકરીનો આધાર નંબર ${dv(dAadhaar, 240)}</div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૧૧.</span>
    <div class="vd-body">લાભાર્થી દીકરીના પિતાનો આધાર નંબર ${dv(fAadhaar, 230)}</div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૧૨.</span>
    <div class="vd-body">લાભાર્થી દીકરીની માતાનો આધાર નંબર ${dv(mAadhaar, 230)}</div>
  </div>

  <div class="vd-item">
    <span class="vd-num">૧૩.</span>
    <div class="vd-body">એકલ માતા-પિતા કે વાલી(ગાર્ડિયન)નો આધાર નંબર ${dv(gAadhaar, 200)}</div>
  </div>
</div>

<!-- PAGE 2: ૧૪, ૧૫, એકરારનામું, ચેક લીસ્ટ -->
<div class="vd-page">
  <div class="vd-item" style="margin-top:4px;">
    <span class="vd-num">૧૪.</span>
    <div class="vd-body">
      <div>
        કુટુંબના મુખ્ય કમાવનાર વ્યક્તિ (લાગુ પડતુ હોય તે ટીક કરવુ) &nbsp; પિતા ${chk(mainEarner === 'પિતા')} &nbsp; માતા ${chk(mainEarner === 'માતા')}
      </div>
      <div style="font-size:9.3pt; margin-top:2px;">
        (કોલમ ૧૩ માં જાહેર કરેલ વાલીના મૃત્યુના કિસ્સામાં રૂ. ૧૦,૦૦૦/- નું વિમા કવચ લાભાર્થી દીકરીને મળવા પાત્ર છે)
      </div>
    </div>
  </div>

  <div class="vd-item" style="margin-top:10px;">
    <span class="vd-num">૧૫.</span>
    <div class="vd-body" style="font-weight:700;">કુટુંબના સભ્યોની વિગત -</div>
  </div>

  <table class="vd-tbl">
    <thead>
      <tr>
        <th style="width:7%;">ક્રમ</th>
        <th style="width:30%;">નામ</th>
        <th style="width:19%;">અરજદાર<br/>સાથેનું સગપણ</th>
        <th style="width:15%;">અભ્યાસ</th>
        <th style="width:18%;">જન્મ તારીખ</th>
        <th style="width:11%;">ઉમર</th>
      </tr>
      <tr>
        <th>૧</th>
        <th>૨</th>
        <th>૩</th>
        <th>૪</th>
        <th>૫</th>
        <th>૬</th>
      </tr>
    </thead>
    <tbody>
      ${familyRowsHtml}
    </tbody>
  </table>

  <div style="text-align:center; font-weight:700; font-size:10.5pt; margin:16px 0 6px 0;">એકરારનામું</div>

  <div class="vd-item">
    <span class="vd-num">(૧)</span>
    <div class="vd-body">
      આથી અમો નીચે સહી કરનાર મારા ધર્મ પ્રમાણે સોગંધ લઈ એકરાર કરીએ છીએ કે, ઉપરોક્ત હકીકત સંપુર્ણ સત્ય છે અને તેમાં કોઈ ફેરફાર ભવિષ્યમાં થશે તો તેની જાણ કરવા બાહેંધરી આપીએ છીએ. ખોટુ એકરારનામું કરવું તે ફોજદારી ગુનો બને છે તેની અમોને સમજ છે.
    </div>
  </div>
  <div class="vd-item">
    <span class="vd-num">(૨)</span>
    <div class="vd-body">
      અમો આ યોજનામાં ચકાંસણી, ચુકવણી તથા અન્ય યોજનાકીય હેતુ માટે આધાર નંબરનો ઉપયોગ કરવા સંમતિ આપીએ છીએ.
    </div>
  </div>

  <table class="vd-sign-tbl" style="margin-top:18px;">
    <tr>
      <td style="width:52%; line-height:1.95;">
        <div>સ્થળ ${dv(signPlace, 110)}</div>
        <div>તારીખ ${dv(appDate, 105)}</div>
      </td>
      <td style="width:48%; text-align:center; vertical-align:bottom;">
        <div style="height:28px;"></div>
        <div style="border-top:1.1px dotted #000; width:210px; margin:0 auto 3px auto;"></div>
        <div style="font-weight:600;">(અરજ કરનારની સહી)</div>
      </td>
    </tr>
  </table>

  <div style="text-align:center; font-weight:700; font-size:10.2pt; text-decoration:underline; margin:18px 0 10px 0;">
    અરજી સાથે નીચેના પુરાવા રજુ કરવાના રહેશે (ચેક લીસ્ટ)
  </div>

  <table style="width:100%; border-collapse:collapse;">
    <tbody>
      ${checklistHtml}
    </tbody>
  </table>
</div>

<!-- PAGE 3: અનુસૂચિ -૨ (Self-Declaration) -->
<div class="vd-page">
  <div class="vd-gr" style="margin-top:4px;">(તા.૨૦/૦૯/૨૦૨૨ના ઠરાવ ક્રમાંક:મસક/૧૩૨૦૧૯/૧૧૮૧/અ(પા.ફા.) સાથેનું બિડાણ)</div>
  <div class="vd-annex" style="text-decoration:underline; margin-top:4px;">અનુસૂચિ -૨</div>
  <div class="vd-title" style="margin:6px 0 14px 0;">વહાલી દીકરી યોજના અન્વયે સ્વ-ઘોષણા (Self-Declaration) નો નમૂનો</div>

  <p class="vd-p" style="text-indent:30px; line-height:2.05;">
    આથી અમો નીચે સહી કરનારા પતિ/વાલીનું નામ ${dv(fatherName || guardianName, 200)} ઉ.વ. ${dv(fatherAge, 55)}
    જન્મ તારીખ ${dv(fatherDob, 105)} &nbsp; પત્નીનું નામ : ${dv(motherName, 195)} ઉ.વ. ${dv(motherAge, 50)}
    જન્મ તારીખ ${dv(motherDob, 105)} છે. અમો ${dv(village, 130)} ગામ/શહેર, ${dv(taluka, 115)} તાલુકા,
    ${dv(district, 115)} જિલ્લાના રહેવાસી છીએ. અમો સ્વ-ઘોષણા કરી જાહેર કરીએ છીએ કે,
  </p>

  <div class="vd-item" style="margin-top:10px;">
    <span class="vd-num">(૧)</span>
    <div class="vd-body">અમો પતિ/પત્ની/બન્ને/વાલી મુળ ગુજરાત રાજ્યના વતની છીએ.</div>
  </div>
  <div class="vd-item">
    <span class="vd-num">(૨)</span>
    <div class="vd-body">અમારી સંયુક્ત/એકલ વાર્ષિક આવક રૂ. ${dv(declIncome, 130)} છે.</div>
  </div>
  <div class="vd-item">
    <span class="vd-num">(૩)</span>
    <div class="vd-body">વહાલી દીકરી યોજના હેઠળ અમોની/લાભાર્થી દીકરીને મળનાર સહાય અમોએ જે-તે સમયે ફોર્મમાં દર્શાવેલ આધાર સીડેડ બેંક ખાતામાં મળે તેના માટે અમો સંમત છીએ.</div>
  </div>
  <div class="vd-item">
    <span class="vd-num">(૪)</span>
    <div class="vd-body">અમો આ યોજના સંદર્ભે અમારા આધાર કાર્ડ અને અન્ય વિગતોનો ઉપયોગ કરવા ગુજરાત સરકારને સંમતિ આપીએ છીએ.</div>
  </div>
  <div class="vd-item" style="margin-bottom:4px;">
    <span class="vd-num">(૫)</span>
    <div class="vd-body">અમારા હયાત બાળકોની વિગત નીચે મુજબ છે.</div>
  </div>

  <table class="vd-tbl" style="margin-top:8px;">
    <thead>
      <tr>
        <th style="width:14%;">સંતાનનો<br/>ક્રમ</th>
        <th style="width:36%;">નામ</th>
        <th style="width:18%;">જાતિ<br/>(પુરૂષ/સ્ત્રી)</th>
        <th style="width:20%;">જન્મ તારીખ</th>
        <th style="width:12%;">ઉંમર<br/>વર્ષ</th>
      </tr>
    </thead>
    <tbody>
      ${childRowsHtml}
    </tbody>
  </table>

  <p class="vd-p" style="text-indent:30px; margin-top:16px; line-height:1.85;">
    અમારા દ્વારા આપવામાં આવેલ માહિતી અને અરજી અનુસંધાને જોડેલ દસ્તાવેજ મારી જાણ અને માન્યતા મુજબ સાચા છે અને તેમાં કોઈ બાબત છુપાવેલ નથી. હું એ જાણું છું કે, ખોટી માહિતી કે દસ્તાવેજ રજું કરવા એ કાયદા હેઠળ શિક્ષાને પાત્ર છે તદ્ઉપરાંત આવા સંજોગોમાં ખોટી માહિતી કે દસ્તાવેજના આધારે અમોને મળેલ લાભ રદ થવા પાત્ર છે.
  </p>

  <table class="vd-sign-tbl" style="margin-top:34px;">
    <tr>
      <td style="width:52%; line-height:2.2;">
        <div>સ્થળ ${dv(signPlace, 120)}</div>
        <div>તારીખ ${dv(appDate, 115)}</div>
      </td>
      <td style="width:48%; line-height:2.6;">
        <div>દીકરીના પિતા/વાલીની સહી <span class="vd-blank" style="min-width:110px;"></span></div>
        <div>દીકરીના માતાની સહી <span class="vd-blank" style="min-width:130px;"></span></div>
      </td>
    </tr>
  </table>
</div>
`;
}
