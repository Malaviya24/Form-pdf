import { esc } from '../../shared/helpers.js';
import {
  cleanStr,
  getTodayDDMMYYYY,
  hasMultipleOwners,
  isGovtLand,
} from './logic.js';

function dotVal(v, minW = 90) {
  const s = cleanStr(v);
  if (!s) return `<span class="kb-blank" style="min-width:${minW}px;"></span>`;
  return `<strong class="kb-dot-val">${esc(s)}</strong>`;
}

export default function renderKolsoPermissionApp(data = {}) {
  const name = cleanStr(data.name);
  const applicantAddr = cleanStr(data.applicant_address);
  const mobile = cleanStr(data.mobile);
  const district = cleanStr(data.district);
  const taluka = cleanStr(data.taluka);
  const village = cleanStr(data.village);
  const surveyNo = cleanStr(data.survey_no);
  const areaHectare = cleanStr(data.area_hectare);
  const govtLand = isGovtLand(data);
  const multiOwner = hasMultipleOwners(data);
  const todayStr = getTodayDDMMYYYY();

  const item5Text = multiOwner ? 'સંમતિ પત્રક સામેલ છે' : '----';
  const item9Text = govtLand ? 'પ્રકરણે સામેલ છે' : '----';
  const sigLines = Array.from({ length: 15 })
    .map(() => `<div class="kb-multi-sig-line"></div>`)
    .join('');

  const page2ConsentHtml = multiOwner
    ? `
<!-- PAGE 2: Co-owners Consent Letter (only when has_multiple_owners checked) -->
<div class="kb-page">
  <div class="kb-box-title-wrap">
    <div class="kb-box-title">સહકબ્જેદારોનું સંમતિપત્રક</div>
  </div>

  <p class="kb-p2-body">
    આથી અમો નીચે સહી કરનાર વ્યક્તિઓના નામે મોજે <strong>${esc(village)}</strong> તાલુકા <strong>${esc(taluka)}</strong> જીલ્લા <strong>${esc(district)}</strong>, સર્વે નંબર <strong>${esc(surveyNo)}</strong> ની જમીન આવેલ છે. અને અમો આ સહકબજેદાર છીએ. અમોની માલિકીની આ જમીનમાં આવેલ વૃક્ષો કાપવા અથવા કોલસો પાડવા અંગેની અરજી <strong>${esc(name)}</strong> નાઓએ કરેલ છે. જે બાબતે અમો બાકીના તમામ સહકબજેદાર સારી રીતે અવગત છીએ અને આ બાબતે અમો સંમતિ આપીએ છીએ. જેથી ભવિષ્યમાં અમોના પૈકી <strong>${esc(name)}</strong> નાઓને વૃક્ષો કાપવા અથવા કોલસો પાડવા માટે મંજૂરી આપવામાં આવે તો આ બાબતે અમો કોઈ તકરાર લઈશું નહિ એની ખાતરી લખી આપીએ છીએ. જે બદલ અમોએ આ નીચે સહીઓ કરેલ છે.
  </p>

  <table class="kb-p2-bottom">
    <tr>
      <td style="width:52%; vertical-align:top; font-size:11.2pt; line-height:1.9;">
        <div>સ્થળ : <strong>${esc(village)}</strong></div>
        <div>તારીખ : <strong>${esc(todayStr)}</strong></div>
      </td>
      <td style="width:48%; vertical-align:top;">
        ${sigLines}
      </td>
    </tr>
  </table>
</div>`
    : '';

  return `
<style>
  @page { size: A4 portrait; margin: 14mm 17mm 14mm 17mm; }
  .kb-page {
    font-family: 'Noto Sans Gujarati', 'Noto Serif Gujarati', 'Shruti', sans-serif;
    font-size: 10.6pt;
    line-height: 1.72;
    color: #000;
    box-sizing: border-box;
    page-break-after: always;
  }
  .kb-page:last-child { page-break-after: auto; }
  .kb-title {
    text-align: center;
    font-weight: 700;
    font-size: 13.5pt;
    margin: 2px 0 4px 0;
  }
  .kb-subtitle {
    text-align: center;
    font-size: 10.4pt;
    margin: 0 0 10px 0;
  }
  .kb-hr {
    border: none;
    border-top: 2px solid #000;
    margin: 0 0 16px 0;
  }
  .kb-dot-val {
    font-weight: 700;
    border-bottom: 1.2px dotted #000;
    padding: 0 8px 1px 8px;
    overflow-wrap: anywhere;
  }
  .kb-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.85em;
    vertical-align: baseline;
  }
  .kb-item {
    margin: 12px 0;
    overflow-wrap: anywhere;
  }
  .kb-sub-grid {
    width: 100%;
    border-collapse: collapse;
    margin: 6px 0 6px 26px;
  }
  .kb-sub-grid td {
    border: none;
    padding: 5px 8px 5px 0;
    font-size: 10.6pt;
    overflow-wrap: anywhere;
  }
  .kb-sign-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 40px;
  }
  .kb-sign-table td {
    border: none;
    vertical-align: bottom;
    font-size: 10.8pt;
    line-height: 1.9;
  }
  .kb-sig-line {
    border-top: 1.8px solid #000;
    width: 88%;
    margin: 42px auto 4px auto;
  }
  .kb-box-title-wrap {
    text-align: center;
    margin: 10px 0 28px 0;
  }
  .kb-box-title {
    display: inline-block;
    border: 1px solid #000;
    padding: 6px 32px;
    font-size: 15pt;
    font-weight: 700;
  }
  .kb-p2-body {
    text-indent: 52px;
    text-align: justify;
    font-size: 11.4pt;
    line-height: 2.05;
    margin: 0 0 24px 0;
    overflow-wrap: anywhere;
  }
  .kb-p2-bottom {
    width: 100%;
    border-collapse: collapse;
    margin-top: 12px;
  }
  .kb-p2-bottom td {
    border: none;
    padding: 0;
  }
  .kb-multi-sig-line {
    border-bottom: 1.2px dotted #000;
    height: 30px;
    width: 72%;
    margin-left: auto;
  }
</style>

<!-- PAGE 1: Main Application -->
<div class="kb-page">
  <div class="kb-title">લાકડામાંથી કોલસો બનાવવા પરવાનગી મેળવવા માટેની અરજીનો નમૂનો</div>
  <div class="kb-subtitle">(જુઓ ભા.વ.અ-૧૯૨૭ ની કલમ-૪૧ તથા મુંબઈ વન નિયમો-૧૯૫૧નો નિયમ ૮૮)</div>
  <hr class="kb-hr"/>

  <div style="line-height:1.95; margin-bottom:16px;">
    <strong>પ્રતિ,</strong><br/>
    <strong>નાયબ વન સંરક્ષકશ્રી</strong><br/>
    તા : ${dotVal(taluka, 110)} , જી : ${dotVal(district, 110)}
  </div>

  <div class="kb-item">(૧) અરજદાર નું નામ :- &nbsp;&nbsp; <strong>${esc(name)}</strong></div>

  <div class="kb-item">(૨) અરજદાર નું સરનામું :- &nbsp; <strong>${esc(applicantAddr)}${mobile ? `, મો.નં. : ${esc(mobile)}` : ''}</strong></div>

  <div class="kb-item">
    (૩) કોલસો જ્યાં બનાવવાનો છે તે સ્થળની વિગત:-
    <table class="kb-sub-grid">
      <tr>
        <td style="width:55%;">(૧) સર્વે નંબર:- <strong>${esc(surveyNo)}</strong></td>
        <td style="width:45%;">ક્ષેત્રફળ (હેક્ટર):- <strong>${esc(areaHectare)}</strong></td>
      </tr>
    </table>
    <table class="kb-sub-grid" style="margin-top:0;">
      <tr>
        <td style="width:40%;">(૨) ગામ:- <strong>${esc(village)}</strong></td>
        <td style="width:30%;">(૩) તાલુકો:- <strong>${esc(taluka)}</strong></td>
        <td style="width:30%;">(૪) જીલ્લો:- <strong>${esc(district)}</strong></td>
      </tr>
    </table>
  </div>

  <div class="kb-item">(૪) કોલસો જ્યાં બનાવવાનો છે તે જમીનના ૭/૧૨, ૮-અ તથા હક્ક પત્રક-નં.૬ ની નકલ. &nbsp; - <strong>ઉતારા સામેલ છે.</strong></div>

  <div class="kb-item">(૫) એક કરતાં વધુ ખાતેદાર હોય તો તેનું સહમતી પત્રક. &nbsp; - <strong>${item5Text}</strong></div>

  <div class="kb-item">(૬) વૃક્ષો ત્રણ વર્ષ જુના છે તે બદલનું તલાટી નું પ્રમાણપત્ર :- &nbsp; <strong>પ્રકરણે સામેલ છે</strong></div>

  <div class="kb-item">(૭) સર્વે નંબર સ્પષ્ટપણે દર્શાવતો ચર્તુદિશા સાથેનો પ્રમાણિત નકશો:- &nbsp; <strong>પ્રકરણે સામેલ છે</strong></div>

  <div class="kb-item">(૮) અરજદાર જમીન માલિક ન હોય તો જમીન માલિકનું કુલ મુખત્યારનામું:- &nbsp; <strong>----</strong></div>

  <div class="kb-item" style="display:flex; gap:10px; align-items:flex-end;">
    <div style="flex:0 0 64%;">(૯) ગૌચર / સરકારી પડતર/ડેમ વિસ્તાર કે અન્ય સરકારી જમીનના કિસ્સામાં સમક્ષ અધિકારીનો પરવાનગીની વિગત. (પ્રમાણિત નકલ બીડવી.) :</div>
    <div style="flex:1; padding-bottom:2px;">- <strong>${item9Text}</strong></div>
  </div>

  <p style="margin:18px 0 0 28px;">મને ઉપર દર્શાવેલ સ્થળે કોલસા બનાવવા મંજૂરી આપવા વિનંતી છે.</p>

  <table class="kb-sign-table">
    <tr>
      <td style="width:55%; text-align:left;">
        <div>સ્થળ:- <strong>${esc(village)}</strong></div>
        <div>તારીખ:- <strong>${esc(todayStr)}</strong></div>
      </td>
      <td style="width:45%; text-align:center;">
        <div>અરજદારની સહી</div>
        <div class="kb-sig-line"></div>
        <div><strong>${esc(name)}</strong></div>
      </td>
    </tr>
  </table>
</div>
${page2ConsentHtml}
<!-- FINAL PAGE: Tree Age Certificate -->
<div class="kb-page">
  <div class="kb-box-title-wrap">
    <div class="kb-box-title">પ્રમાણપત્ર</div>
  </div>

  <p class="kb-p2-body">
    આથી પ્રમાણપત્ર આપવામાં આવે છે કે મોજે <strong>${esc(village)}</strong> તા. <strong>${esc(taluka)}</strong> જી. <strong>${esc(district)}</strong> ના સર્વે નંબર <strong>${esc(surveyNo)}</strong> વાળી જમીન, જે કબ્જેદાર <strong>${esc(name)}${multiOwner ? ' વિગેરે' : ''}</strong> ની માલિકીની જે જમીન આવેલ છે તે જમીનમાં હાલ જે કોઈ વૃક્ષો આવેલા છે તે વૃક્ષો ની હાલની સ્થિતી જોતાં તે ૩ (ત્રણ) વર્ષ જૂના હોવાનું જણાય છે, અને કોલસો પાડવા માટે કાપણી કરવામાં આવે તો કોઈ હરકત સરખું જણાતું નથી. જેની ખાતરી બદલ આ પ્રમાણપત્ર લખી આપવામાં આવે છે.
  </p>

  <table class="kb-sign-table" style="margin-top:46px;">
    <tr>
      <td style="width:52%; text-align:left; font-size:11.2pt;">
        <div>સ્થળ : <strong>${esc(village)}</strong></div>
        <div>તારીખ : <strong>${esc(todayStr)}</strong></div>
      </td>
      <td style="width:48%; text-align:center; padding-top:48px;">
        <strong>(સક્ષમ અધિકારીનો સહિ/સિક્કો)</strong>
      </td>
    </tr>
  </table>
</div>`;
}
