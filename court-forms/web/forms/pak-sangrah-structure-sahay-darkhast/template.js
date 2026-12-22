import { clean, esc } from '../../shared/helpers.js';

const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
const EN_TO_GU = (s) => String(s ?? '').replace(/\d/g, (ch) => GU_DIGITS[Number(ch)]);
const GU_TO_EN = (s) => String(s ?? '').replace(/[૦-૯]/g, (ch) => String(GU_DIGITS.indexOf(ch)));

function parseNum(v) {
  const s = GU_TO_EN(clean(v)).replace(/,/g, '').replace(/[^\d.-]/g, '');
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function formatIndian(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return '';
  const rounded = Math.round(n);
  const str = String(Math.abs(rounded));
  if (str.length <= 3) return str;
  const last3 = str.slice(-3);
  const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${rest},${last3}`;
}

function formatIndianGu(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return '';
  return EN_TO_GU(formatIndian(n));
}

function formatDateGu(v) {
  const s = clean(v);
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-');
    return EN_TO_GU(`${d}-${m}-${y}`);
  }
  return EN_TO_GU(s);
}

// Accurate Gujarati words converter for 0..99,99,99,999
const GU_0_99 = [
  'શૂન્ય', 'એક', 'બે', 'ત્રણ', 'ચાર', 'પાંચ', 'છ', 'સાત', 'આઠ', 'નવ',
  'દસ', 'અગિયાર', 'બાર', 'તેર', 'ચૌદ', 'પંદર', 'સોળ', 'સત્તર', 'અઢાર', 'ઓગણીસ',
  'વીસ', 'એકવીસ', 'બાવીસ', 'ત્રેવીસ', 'ચોવીસ', 'પચ્ચીસ', 'છવ્વીસ', 'સત્તાવીસ', 'અઠ્ઠાવીસ', 'ઓગણત્રીસ',
  'ત્રીસ', 'એકત્રીસ', 'બત્રીસ', 'તેત્રીસ', 'ચોત્રીસ', 'પાંત્રીસ', 'છત્રીસ', 'સડત્રીસ', 'આડત્રીસ', 'ઓગણચાળીસ',
  'ચાળીસ', 'એકતાળીસ', 'બેતાળીસ', 'ત્રેતાળીસ', 'ચુંમાળીસ', 'પિસ્તાળીસ', 'છેતાળીસ', 'સુડતાળીસ', 'અડતાળીસ', 'ઓગણપચાસ',
  'પચાસ', 'એકાવન', 'બાવન', 'ત્રેપન', 'ચોપન', 'પંચાવન', 'છપ્પન', 'સત્તાવન', 'અઠ્ઠાવન', 'ઓગણસાઠ',
  'સાઠ', 'એકસઠ', 'બાસઠ', 'ત્રેસઠ', 'ચોસઠ', 'પાંસઠ', 'છાસઠ', 'સડસઠ', 'અડસઠ', 'અગણોસિત્તેર',
  'સિત્તેર', 'એકોતેર', 'બોતેર', 'તોતેર', 'ચુમોતેર', 'પંચોતેર', 'છોતેર', 'સિત્યોતેર', 'ઇઠ્યોતેર', 'ઓગણએંસી',
  'એંસી', 'એક્યાસી', 'બ્યાસી', 'ત્યાસી', 'ચોર્યાસી', 'પંચ્યાસી', 'છ્યાસી', 'સિત્યાસી', 'ઇઠ્યાસી', 'નેવ્યાસી',
  'નેવું', 'એકાણું', 'બાણું', 'ત્રાણું', 'ચોરાણું', 'પંચાણું', 'છન્નું', 'સત્તાણું', 'અઠ્ઠાણું', 'નવ્વાણું',
];

function belowThousandGu(n) {
  const parts = [];
  if (n >= 100) {
    const h = Math.floor(n / 100);
    parts.push(h === 1 ? 'એકસો' : `${GU_0_99[h]}સો`);
    n %= 100;
  }
  if (n > 0) parts.push(GU_0_99[n]);
  return parts.join(' ');
}

function amountToGujaratiWords(n) {
  if (n === null || n === undefined || !Number.isFinite(n)) return '';
  let num = Math.round(Math.abs(n));
  if (num === 0) return 'શૂન્ય';
  const parts = [];
  const crore = Math.floor(num / 10000000);
  if (crore > 0) {
    parts.push(`${amountToGujaratiWords(crore)} કરોડ`);
    num %= 10000000;
  }
  const lakh = Math.floor(num / 100000);
  if (lakh > 0) {
    parts.push(`${GU_0_99[lakh]} લાખ`);
    num %= 100000;
  }
  const thousand = Math.floor(num / 1000);
  if (thousand > 0) {
    parts.push(`${GU_0_99[thousand]} હજાર`);
    num %= 1000;
  }
  if (num > 0) parts.push(belowThousandGu(num));
  return parts.join(' ');
}

export { amountToGujaratiWords };

export default function renderPakSangrahStructure(d = {}) {
  const schemeYear = EN_TO_GU(clean(d.scheme_year));
  const name = clean(d.name);
  const mobile = EN_TO_GU(clean(d.mobile));
  const age = EN_TO_GU(clean(d.age));
  const appNo = EN_TO_GU(clean(d.ikhedut_app_no));
  const caste = clean(d.caste);
  const farmerType = clean(d.farmer_type);
  const district = clean(d.district);
  const taluka = clean(d.taluka);
  const village = clean(d.village);
  const khataNo = EN_TO_GU(clean(d.khata_no));
  const landArea = EN_TO_GU(clean(d.land_area));
  const surveyNo = EN_TO_GU(clean(d.survey_no));

  const lenFt = parseNum(d.structure_length_ft);
  const widFt = parseNum(d.structure_width_ft);
  const explicitSq = parseNum(d.structure_sq_ft);
  const sqFt = explicitSq !== null ? explicitSq : lenFt !== null && widFt !== null ? lenFt * widFt : null;
  const heightFt = clean(d.structure_height_ft) ? EN_TO_GU(clean(d.structure_height_ft)) : '';
  const doors = clean(d.door_count) ? EN_TO_GU(clean(d.door_count)) : '';
  const windows = clean(d.window_count) ? EN_TO_GU(clean(d.window_count)) : '';
  const roofMaterial = clean(d.roof_material);

  const w1Name = clean(d.witness_1_name);
  const w1Village = clean(d.witness_1_village);
  const w2Name = clean(d.witness_2_name);
  const w2Village = clean(d.witness_2_village);

  const bankHolder = clean(d.bank_account_holder).toUpperCase();
  const bankName = clean(d.bank_name).toUpperCase();
  const bankBranch = clean(d.bank_branch).toUpperCase();
  const bankAcctNo = clean(d.bank_account_no).toUpperCase();
  const bankIfsc = clean(d.bank_ifsc).toUpperCase();
  const subsidyNum = parseNum(d.subsidy_amount);
  const subsidyDigitsGu = subsidyNum !== null ? formatIndianGu(subsidyNum) : '';
  const subsidyWordsGu = subsidyNum !== null && subsidyNum > 0 ? `${amountToGujaratiWords(subsidyNum)} પુરા` : '';

  // Cost rows 1-11
  const costDefs = [
    ['૧', 'સિમેન્ટ', d.cost_cement],
    ['૨', 'લોખંડ / સ્ટીલ-સળીયા', d.cost_steel],
    ['૩', 'ગેલ્વેનાઇઝ સીટ / પતરા / નળિયા', d.cost_roof_sheet],
    ['૪', 'ઇંટો', d.cost_bricks],
    ['૫', 'રેતી', d.cost_sand],
    ['૬', 'કપચી', d.cost_kapchi],
    ['૭', 'બારી / દરવાજા', d.cost_doors_windows],
    ['૮', 'કુલ મજુરી ખર્ચ', d.cost_labour],
    ['૯', `અન્ય - ${clean(d.cost_other_1_label)}`.trim(), d.cost_other_1_amount],
    ['૧૦', `અન્ય - ${clean(d.cost_other_2_label)}`.trim(), d.cost_other_2_amount],
    ['૧૧', `અન્ય - ${clean(d.cost_other_3_label)}`.trim(), d.cost_other_3_amount],
  ];
  let hasAnyCost = false;
  let totalCost = 0;
  const costRowsHtml = costDefs
    .map(([no, label, rawAmt]) => {
      const n = parseNum(rawAmt);
      if (n !== null) {
        hasAnyCost = true;
        totalCost += n;
      }
      const disp = n !== null ? formatIndianGu(n) : '';
      return `<tr><td class="ps-tc">${no}</td><td>${esc(label)}</td><td class="ps-tr ps-bold">${disp}</td></tr>`;
    })
    .join('');
  const totalCostGu = hasAnyCost ? formatIndianGu(totalCost) : '';
  const totalCostWords = hasAnyCost && totalCost > 0 ? amountToGujaratiWords(totalCost) : '';

  // Bill rows 1-17
  let hasAnyBill = false;
  let totalBills = 0;
  const billRowsHtml = Array.from({ length: 17 }, (_, i) => {
    const idx = i + 1;
    const desc = clean(d[`bill_${idx}_desc`]);
    const bno = EN_TO_GU(clean(d[`bill_${idx}_no`]));
    const bdt = formatDateGu(d[`bill_${idx}_date`]);
    const bAmt = parseNum(d[`bill_${idx}_amount`]);
    const dealer = clean(d[`bill_${idx}_dealer`]);
    if (bAmt !== null) {
      hasAnyBill = true;
      totalBills += bAmt;
    }
    return `
      <tr>
        <td class="ps-tc">${EN_TO_GU(idx)}</td>
        <td class="ps-wrap-cell">${esc(desc)}</td>
        <td class="ps-tc ps-wrap-cell">${esc(bno)}</td>
        <td class="ps-tc">${esc(bdt)}</td>
        <td class="ps-tr ps-bold">${bAmt !== null ? formatIndianGu(bAmt) : ''}</td>
        <td class="ps-wrap-cell">${esc(dealer)}</td>
      </tr>`;
  }).join('');
  const totalBillsGu = hasAnyBill ? formatIndianGu(totalBills) : '';

  const u = (v, minW = 80) =>
    clean(v)
      ? `<span class="ps-val">${esc(v)}</span>`
      : `<span class="ps-blank" style="min-width:${minW}px"></span>`;

  const dot = (v, minW = 80) =>
    clean(v)
      ? `<span class="ps-dot-val">${esc(v)}</span>`
      : `<span class="ps-dot-blank" style="min-width:${minW}px"></span>`;

  const fullLine = (lbl, val) => `
    <div class="ps-line-row">
      <span class="ps-line-lbl">${lbl}</span>
      <span class="ps-line-fill">${val ? `<strong>${esc(val)}</strong>` : ''}</span>
    </div>`;

  const tripleLoc = `
    <div class="ps-loc-row">
      <span class="ps-loc-item">ગામ : <span class="ps-loc-fill">${esc(village)}</span></span>
      <span class="ps-loc-item">તાલુકો : <span class="ps-loc-fill">${esc(taluka)}</span></span>
      <span class="ps-loc-item ps-loc-sm">જી. : <span class="ps-loc-fill">${esc(district)}</span></span>
    </div>`;

  const sigBlock = (labelTop = '') => `
    <div class="ps-sig-box">
      ${labelTop ? `<div class="ps-sig-top">${labelTop}</div>` : '<div class="ps-sig-space"></div>'}
      <div class="ps-sig-line">(${name ? esc(name) : '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'})</div>
    </div>`;

  // Page 11 checkbox ticks
  const isMarginal = farmerType === 'સીમાંત';
  const isSmall = farmerType === 'નાના';
  const isBig = farmerType === 'મોટા';
  const isSC = caste.includes('અ.જા.');
  const isST = caste.includes('અ.જ.જા.');
  const isOtherCaste = Boolean(caste) && !isSC && !isST;
  const chk = (on) => `<span class="ps-chk">${on ? '✓' : ''}</span>`;

  const checklistItems = [
    ['૧', 'સહાય દરખાસ્ત આડુ પત્રક', 'હા'],
    ['૨', 'સ્થળ ચકાસણી અહેવાલ અને સહાય મેળવવા માટે અરજીનો નમુનો', 'હા'],
    ['૩', 'ખેડૂત દ્વારા ઓનલાઇન કરેલ અસલ અરજી (ખેડુતની સહી સાથે)', 'હા'],
    ['૪', 'અરજી સાથે રજુ કરવાનું સંયુક્ત ખાતેદારનું બાંહેધરી /સંમતિ પત્રક (સહી સાથે)', 'હા'],
    ['૫', 'ભાગ-૨ ગ્રામસેવકનું પ્રમાણપત્ર (ગ્રામસેવકના સહી / સીક્કા સાથે)', 'હા'],
    ['૬', 'પુર્વ મંજૂરી પત્ર', 'હા'],
    ['૭', 'અરજીમાં દર્શાવેલ તાજેતરની અસલ ૮-અ અને જે સર્વે નંબરમાં પાક સંગ્રહ સ્ટ્રક્ચર બનાવેલ હોય તેની અસલ ૭-૧૨ ની નકલ', 'હા'],
    ['૮', 'ગ્રામસેવકની સહી સાથેના ખેડૂત-પાક સંગ્રહ સ્ટ્રક્ચરના પાયા લેવલના અને બાંધકામ પુર્ણ થયા બાદનો અક્ષાંશ અને રેખાંશ સાથેનો ફોટોગ્રાફ', 'હા'],
    ['૯', 'તલાટી કમ મંત્રીશ્રીનો દાખલો/ ખેડુતનું સ્વઘોષણા પત્રક', 'હા'],
    ['૧૦', 'જાતીનું પ્રમાણ પત્ર (અ.જા/અ.જ.જા) ની પ્રમાણિત નકલ (લાગુ પડતું હોય તો)', ''],
    ['૧૧', 'ખરીદીના બિલ અને સેલ્ફ ડીક્લેરેશન ખેડૂતની સહી સાથે', 'હા'],
    ['૧૨', 'સંમતિપત્રક અને કબુલાતનામું', 'હા'],
    ['૧૩', 'આધારકાર્ડ સ્વપ્રમાણિત', 'હા'],
    ['૧૪', 'બેન્ક પાસબુક અને કેન્સલ ચેકની નકલ સ્વપ્રમાણિત', 'હા'],
    ['૧૫', 'એડવાન્સ પહોંચ રેવન્યુ ટિકિટ સહિતની', 'હા'],
  ];

  const sizeText =
    lenFt !== null || widFt !== null
      ? `લંબાઈ : ${lenFt !== null ? EN_TO_GU(lenFt) : '___'} ફુટ, પહોળાઈ : ${widFt !== null ? EN_TO_GU(widFt) : '___'} ફુટ`
      : '';

  return `
<style>
  @page { size: A4 portrait; margin: 11mm 12mm 11mm 12mm; }
  @page landscapePage { size: A4 landscape; margin: 11mm 12mm 11mm 12mm; }

  .ps-page {
    font-size: 9.8pt;
    line-height: 1.5;
    color: #000;
    page-break-after: always;
    break-after: page;
  }
  .ps-page-landscape {
    page: landscapePage;
    font-size: 9.2pt;
    line-height: 1.42;
    color: #000;
    break-after: auto;
    page-break-after: auto;
  }
  .ps-title {
    text-align: center;
    font-size: 13pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 0 0 12px 0;
    line-height: 1.35;
  }
  .ps-title-sm {
    text-align: center;
    font-size: 11.4pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 0 0 10px 0;
    line-height: 1.35;
  }
  .ps-tbl {
    width: 100%;
    border-collapse: collapse;
    margin: 6px 0;
    font-size: 9.3pt;
  }
  .ps-tbl th, .ps-tbl td {
    border: 1px solid #000;
    padding: 5px 7px;
    vertical-align: middle;
    overflow-wrap: anywhere;
  }
  .ps-tbl th {
    font-weight: 700;
    text-align: center;
    background: #fff;
  }
  .ps-tc { text-align: center; }
  .ps-tr { text-align: right; }
  .ps-bold { font-weight: 700; }
  .ps-wrap-cell { overflow-wrap: anywhere; word-break: break-word; }

  .ps-line-row {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-bottom: 5px;
    font-size: 9.6pt;
  }
  .ps-line-lbl { white-space: nowrap; flex-shrink: 0; }
  .ps-line-fill {
    flex: 1;
    border-bottom: 1px dotted #000;
    min-height: 1.15em;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .ps-loc-row {
    display: flex;
    gap: 10px;
    margin-bottom: 6px;
    font-size: 9.6pt;
  }
  .ps-loc-item {
    flex: 1.2;
    display: flex;
    align-items: baseline;
    gap: 4px;
    min-width: 0;
  }
  .ps-loc-sm { flex: 0.9; }
  .ps-loc-fill {
    flex: 1;
    border-bottom: 1px dotted #000;
    font-weight: 700;
    padding: 0 4px;
    min-height: 1.15em;
    overflow-wrap: anywhere;
  }
  .ps-meta-inline {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 5px;
    font-size: 9.6pt;
  }
  .ps-val {
    font-weight: 700;
    border-bottom: 1px dotted #000;
    padding: 0 5px;
    overflow-wrap: anywhere;
  }
  .ps-blank {
    display: inline-block;
    border-bottom: 1px dotted #000;
    height: 0.95em;
    vertical-align: baseline;
  }
  .ps-dot-val {
    font-weight: 700;
    border-bottom: 1.2px dotted #000;
    padding: 0 5px;
    overflow-wrap: anywhere;
  }
  .ps-dot-blank {
    display: inline-block;
    border-bottom: 1.2px dotted #000;
    height: 0.95em;
    vertical-align: baseline;
  }
  .ps-body {
    text-indent: 42px;
    text-align: justify;
    line-height: 1.8;
    margin: 10px 0;
    font-size: 9.8pt;
    overflow-wrap: anywhere;
  }
  .ps-sig-box {
    width: 220px;
    text-align: center;
    margin-left: auto;
    break-inside: avoid;
  }
  .ps-sig-space { height: 50px; }
  .ps-sig-top { font-size: 9.5pt; font-weight: 700; margin-bottom: 44px; }
  .ps-sig-line {
    border-top: 1px solid #000;
    padding-top: 4px;
    font-weight: 700;
    font-size: 9.5pt;
    overflow-wrap: anywhere;
  }
  .ps-officers-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-top: 44px;
    font-weight: 700;
    font-size: 9.4pt;
    break-inside: avoid;
  }
  .ps-officers-3 {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 20px;
    margin-top: 48px;
    font-weight: 700;
    font-size: 9.5pt;
    break-inside: avoid;
  }
  .ps-photo-box {
    border: 1.2px solid #000;
    width: 100%;
    height: 620px;
    display: flex;
    flex-direction: column;
    margin: 8px 0 12px 0;
  }
  .ps-photo-half {
    flex: 1;
    border-bottom: 1.2px solid #000;
  }
  .ps-photo-half:last-child { border-bottom: none; }
  .ps-stamp-box {
    border: 1px solid #000;
    width: 96px;
    height: 54px;
    padding: 5px 7px;
    font-size: 8.6pt;
    line-height: 1.35;
    text-align: center;
  }
  .ps-chk {
    display: inline-flex;
    width: 18px;
    height: 16px;
    border: 1px solid #000;
    align-items: center;
    justify-content: center;
    font-size: 10pt;
    font-weight: 700;
    line-height: 1;
    vertical-align: middle;
  }
  .ps-type-line {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 6px;
    margin: 2px 0;
    white-space: nowrap;
  }
  .ps-bank-line {
    display: flex;
    gap: 4px;
    align-items: baseline;
    margin: 3px 0;
    font-size: 8.6pt;
  }
  .ps-bank-lbl { white-space: nowrap; flex-shrink: 0; }
  .ps-bank-val {
    flex: 1;
    border-bottom: 1px dotted #000;
    font-weight: 700;
    min-width: 0;
    overflow-wrap: anywhere;
  }
</style>

<!-- PAGE 1: CHECKLIST -->
<div class="ps-page">
  <div class="ps-title-sm">મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજનાની દરખાસ્ત રજુ કરતી વખતે સાધનિક કાગળો ક્રમ પ્રમાણે રજુ કરવાનું ચેક લીસ્ટ</div>
  <div class="ps-meta-inline">
    <span>યોજનાનું નામ : <strong>મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજના</strong></span>
    <span>વર્ષ : <strong>${esc(schemeYear)}</strong></span>
  </div>
  <div class="ps-meta-inline">
    <span>ઘટકનું નામ : <strong>પાક સંગ્રહ સ્ટ્રક્ચર</strong></span>
    <span>આઈ-ખેડુત પોર્ટલ આઈડી : <strong>${esc(appNo)}</strong></span>
  </div>
  <div style="display:flex; gap:14px; margin-bottom:5px;">
    <div style="flex:1.6;">${fullLine('અરજદારનું નામ :', name)}</div>
    <div style="flex:0.9;">${fullLine('મો.નંબર :', mobile)}</div>
  </div>
  ${tripleLoc}

  <table class="ps-tbl" style="margin-top:8px;">
    <thead>
      <tr>
        <th style="width:56px; white-space:nowrap;">અ.નં.</th>
        <th>વિગત</th>
        <th style="width:68px;">હા/ ના</th>
      </tr>
    </thead>
    <tbody>
      ${checklistItems
        .map(
          ([no, desc, yn]) => `
        <tr>
          <td class="ps-tc">${no}</td>
          <td style="padding:6px 8px; line-height:1.42;">${desc}</td>
          <td class="ps-tc ps-bold">${yn}</td>
        </tr>`,
        )
        .join('')}
      <tr><td class="ps-tc" style="height:24px;"></td><td></td><td></td></tr>
    </tbody>
  </table>

  <div style="text-align:right; font-weight:700; margin-top:70px; padding-right:16px;">ગ્રામ સેવક</div>
</div>

<!-- PAGE 2: SITE INSPECTION REPORT -->
<div class="ps-page">
  <div class="ps-title">પાક સંગ્રહ સ્ટ્રક્ચરનો સ્થળ ચકાસણી અહેવાલ</div>
  <table class="ps-tbl">
    <tbody>
      <tr>
        <td style="width:58%;">યોજના :- <strong>મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર</strong></td>
        <td>ઘટકનું નામ :- <strong>પાક સંગ્રહ સ્ટ્રક્ચર</strong></td>
      </tr>
      <tr>
        <td>અરજી ક્રમાંક :- <strong>${esc(appNo)}</strong></td>
        <td></td>
      </tr>
      <tr>
        <td>અરજદારનું નામ :- <strong>${esc(name)}</strong></td>
        <td>ગામ : <strong>${esc(village)}</strong></td>
      </tr>
      <tr>
        <td>તાલુકો : <strong>${esc(taluka)}</strong>, જી : <strong>${esc(district)}</strong></td>
        <td>મો.નંબર : <strong>${esc(mobile)}</strong></td>
      </tr>
      <tr>
        <td>જાતિ :- <strong>${esc(caste)}</strong></td>
        <td>ખેડૂતનો પ્રકાર :- <strong>${esc(farmerType)}</strong></td>
      </tr>
    </tbody>
  </table>

  <table class="ps-tbl" style="margin-top:10px;">
    <thead>
      <tr>
        <th style="width:58%; text-align:left;">વિગત</th>
        <th style="text-align:left;">સ્થળ ચકાસણી મુજબની વિગત</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>પાકસંગ્રહ સ્ટ્રક્ચરની સાઈઝ (લંબાઈXપહોળાઈ) ફૂટમાં</td>
        <td class="ps-bold">${esc(sizeText)}</td>
      </tr>
      <tr>
        <td>પાકસંગ્રહ સ્ટ્રક્ચર કેટલા ચોરસ ફૂટ નું બનાવેલ છે</td>
        <td class="ps-bold">${sqFt !== null ? `${EN_TO_GU(sqFt)} ચો.ફુટ` : ''}</td>
      </tr>
      <tr>
        <td>સ્ટ્રક્ચરનાં છતની મધ્યમોભથી ઉંચાઈ પ્લીન્થ લેવલથી ફૂટમાં</td>
        <td class="ps-bold">${heightFt ? `${heightFt} ફુટ` : ''}</td>
      </tr>
      <tr>
        <td>પાયો (ફાઉન્ડેશન)ની ઊંડાઈ જમીનથી ૨ ફૂટ છે કે કેમ?</td>
        <td class="ps-bold">હા</td>
      </tr>
      <tr>
        <td>દરવાજા અને બારીની સંખ્યા</td>
        <td class="ps-bold">${doors || windows ? `દરવાજા : ${doors} &nbsp; બારી : ${windows}` : ''}</td>
      </tr>
      <tr>
        <td>ફાઉન્ડેશનથી પ્લીન્થ સુધી તેમજ ફરતી દિવાલોમાં ચણતર કામ કરેલ છે હા / ના</td>
        <td class="ps-bold">હા</td>
      </tr>
      <tr>
        <td>ફ્લોરીંગમાં પીસીસી પાકું કરેલ છે હા/ના</td>
        <td class="ps-bold">હા</td>
      </tr>
      <tr>
        <td>છત કયા મટીરીયલ્સથી બનાવેલ છે ( કોરૂગેટેડ ગેલ્વેનાઈઝ શીટ / સિમેન્ટના પતરા / નળિયા / RCC )</td>
        <td class="ps-bold">${esc(roofMaterial)}</td>
      </tr>
      <tr>
        <td>ખેડૂતે પોતાના ખેતર ઉપરના અન્ય હયાત સ્ટ્રક્ચરની એક પાકી ભીંત સ્ટ્રક્ચર માટે ઉપયોગમાં લીધેલ છે હા / ના</td>
        <td class="ps-bold">ના</td>
      </tr>
      <tr>
        <td>અરજીમાં દર્શાવેલ જમીનના ખાતા નંબરના સર્વે નંબરની જમીનમાં સ્ટ્રક્ચર બનાવેલ છે હા / ના</td>
        <td class="ps-bold">હા</td>
      </tr>
    </tbody>
  </table>

  <div style="font-size:9.3pt; line-height:1.58; margin-top:8px;">
    <div>સદર ઘટકનો લાભ અગાઉ મેળવેલ છે કે કેમ : હા/ના : <strong>ના</strong></div>
    <div>તપાસાણી અધિકારીનો સ્પષ્ટ અભિપ્રાય :</div>
    <p style="text-indent:28px; margin:3px 0 4px 0; text-align:justify;">
      ખેડૂત દ્વારા ઉપરોક્ત વિગતે નવીન પાક સંગ્રહ બનાવેલ છે. જેની રૂબરૂ સ્થળ ચકાસણી કરતા “પાકસંગ્રહ સ્ટ્રક્ચર” કૃષિ ખેડુત કલ્યાણ અને સહકાર વિભાગ ના ઠરાવ ક્રમાંક :-ACD/KPS/e-file/2/2025/4327/K5 તા.૧૧/૦૫/૨૦૨૬ ની શરતો મુજબ જરૂરી ન્યુનતમ સ્પેશીફીકેશન મુજબ કામગીરી પૂર્ણ કરેલ હોઈ, સ્થળ ચકાસણી કમિટી દ્વારા સહાય ચુકવવા ભલામણ કરવામાં આવે છે.
    </p>
    <div>સ્થળ ચકાસણી કરતા પાક સંગ્રહ સ્ટ્રક્ચર નિયમાનુસાર યોગ્ય માલુમ પડેલ છે? : હા/ના : <strong>હા</strong></div>
    <div>યોગ્ય માલુમ પડેલ નથી તો તેના કારણો:- ૧)</div>
    <div style="padding-left:180px;">૨)</div>
  </div>

  <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-top:16px; gap:20px;">
    <div style="width:230px;">
      ${fullLine('તારીખ :', '')}
      ${fullLine('સ્થળ :', '')}
    </div>
    <div style="width:240px;">
      <div style="font-weight:700; margin-bottom:26px;">અરજદારની સહી:-</div>
      <div class="ps-sig-line" style="text-align:center;">(${name ? esc(name) : '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'})</div>
    </div>
  </div>

  <div class="ps-officers-row">
    <div>
      ગ્રામસેવક / વિસ્તરણ અધિકારી (ખેતી)<br>
      સેજો ${dot('', 110)} તાલુકો:- ${dot(taluka, 70)}
    </div>
    <div style="text-align:right;">મદદનીશ ઈજનેર (પંચાયત)</div>
  </div>
</div>

<!-- PAGE 3: APPLICATION LETTER -->
<div class="ps-page">
  <div class="ps-title">સહાય દરખાસ્ત મેળવવા અંગે અરજીનો નમુનો</div>
  <div style="width:56%; margin-left:auto; margin-top:14px;">
    ${fullLine('અરજદારનું નામ :', name)}
    ${fullLine('અરજી નંબર :', appNo)}
    ${tripleLoc}
    ${fullLine('મોબાઇલ નંબર :', mobile)}
    ${fullLine('તારીખ :', '')}
  </div>

  <div style="margin:24px 0 18px 0; line-height:1.7;">
    પ્રતિ,<br>
    જિલ્લા ખેતીવાડી અધિકારીશ્રી,<br>
    જિલ્લા પંચાયત, જી- ${dot(district, 80)} ,
  </div>

  <div style="text-align:center; font-weight:700; margin:18px 0;">
    વિષય : મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજના અંતર્ગત પાક સંગ્રહ સ્ટ્રક્ચર ઘટકમાં સહાય મેળવવા બાબત
  </div>

  <p class="ps-body">
    સવિનય ઉપરોક્ત વિષય અન્વયે જણાવવાનું કે હું નીચે સહી કરનાર શ્રી ${dot(name, 140)} , ગામ: ${dot(village, 70)} તા:- ${dot(taluka, 65)} જી.- ${dot(district, 65)} નો ${dot(caste, 95)} કેટેગરી નો ${dot(farmerType, 55)} ખેડુત ખાતેદાર છું. હું ખાતા નંબર ${dot(khataNo, 85)} થી ${dot(landArea, 65)} હે.આર.ચો.મી. જમીન ધરાવું છું. મેં તથા મારા સહ સહભાગીદારો દ્વારા મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજના અંતર્ગત પાક સંગ્રહ સ્ટ્રક્ચર સમાન હેતુ માટે આ યોજના કે સરકારશ્રીની કોઈ પણ અન્ય યોજના હેઠળ અગાઉ નિયત કરેલ સમય મર્યાદામાં સહાય લીધેલ નથી તેમજ સામેલ સંમતિ પત્રકમાં મારા સહભાગીદારોની સહિ અંગેની તેમને સંપુર્ણ જાણકારી રહેલી છે, તે અંગેની હું ખાત્રી આપું છું. યોજનાની શરતો અને બોલિયો મને કબુલ મંજુર છે જે પાલન કરવા હું બંધાયેલ છું. છતાં જો ગેરરીતી જણાશે તો મને મળેલ સહાય સરકારમાં પરત કરવા હું બાંહેધરી આપું છું. તો ઉપરોક્ત વિગતવાળા ઘટકની સહાયના સાધનિક કાગળો સહ દરખાસ્ત સામેલ છે જેની આગળની ઘટતી કાર્યવાહી કરી સહાય આપવા વિનંતી છે. હું મારા આધારકાર્ડનો ઉપયોગ કરવા સંમતિ આપું છું.
  </p>

  <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-top:75px;">
    <div style="font-weight:700; padding-bottom:10px;">સામેલ- જરૂરી સાધનિક કાગળો</div>
    ${sigBlock('')}
  </div>
</div>

<!-- PAGE 4: PHOTO SHEET -->
<div class="ps-page">
  <div class="ps-title">લાભાર્થી ખેડૂત અને ગ્રામસેવક સહિતનો પાક સંગ્રહ સ્ટ્રક્ચરનો ફોટો</div>
  ${fullLine('વર્ષ :', schemeYear)}
  ${fullLine('ખેડૂતનું નામ :', name)}
  ${tripleLoc}
  <div style="margin:6px 0 8px 0; font-size:9.6pt;">
    યોજના : <strong>મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજના.</strong> &nbsp;&nbsp; ઘટકનું નામ: <strong>પાક સંગ્રહ સ્ટ્રક્ચર</strong>
  </div>

  <div class="ps-photo-box">
    <div class="ps-photo-half"></div>
    <div class="ps-photo-half"></div>
  </div>

  <div style="font-size:9.3pt; line-height:1.68;">
    <div>સ્ટ્રક્ચર પૂર્ણ કર્યા લખાણ બાદ ખેડૂત અને ગ્રામસેવક સાથેનો અક્ષાંશ રેખાંશ સાથેનો ફોટોગ્રાફ</div>
    <div>મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજના અંતર્ગત</div>
    <div>ખેડુતનું નામ:- ${dot(name, 140)}</div>
    <div>ગામ :- ${dot(village, 75)} , તાલુકો :- ${dot(taluka, 70)} , જી. ${dot(district, 65)}</div>
    <div>યોજનાનું નામ:- મુખ્ય મંત્રી પાક સંગ્રહ સ્ટ્રક્ચર</div>
    <div>શાખા : ખેતીવાડી શાખા, જી.પં. ${dot(district, 70)}</div>
    <div>વર્ષ:- ${dot(schemeYear, 65)}</div>
  </div>
</div>

<!-- PAGE 5: BILL / VOUCHER SCHEDULE (1-17) -->
<div class="ps-page">
  <div class="ps-title">મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજનામાં થયેલ ખર્ચનું તારીજ</div>
  ${fullLine('ખેડૂતનું નામ :', name)}
  ${tripleLoc}

  <table class="ps-tbl" style="font-size:8.7pt; margin-top:8px;">
    <thead>
      <tr>
        <th style="width:32px;">ક્રમ</th>
        <th>બીલ/વાઉચરની વિગત</th>
        <th style="width:76px;">બીલ/વાઉચર નંબર</th>
        <th style="width:82px;">તારીખ</th>
        <th style="width:86px;">બીલ/વાઉચર ની કુલ રકમ (રૂ.)</th>
        <th style="width:155px;">ડીલર / વિક્રેતાનું નામ અને સરનામું</th>
      </tr>
    </thead>
    <tbody>
      ${billRowsHtml}
      <tr>
        <td colspan="4" class="ps-bold">કુલખર્ચ</td>
        <td class="ps-tr ps-bold">${totalBillsGu}</td>
        <td></td>
      </tr>
    </tbody>
  </table>

  <div style="font-size:9.3pt; margin-top:10px;">
    <strong>સામેલ:</strong>ઉપર મુજબના ક્રમસર બીલો/વાઉચરો આ સાથે સામેલ છે અને થયેલ ખર્ચ ની વિગતો સાચી છે જે બદલ નીચે સહી કરી આપુ છુ.
  </div>

  <div style="margin-top:16px;">${sigBlock('')}</div>

  <div style="font-size:9.3pt; margin-top:20px;">
    ર/- ઉપરોક્ત વિગતે તમામ બિલ આ સાથે સામેલ છે જે બરાબર છે સહાય ચુકવવા ભલામણ છે.
  </div>

  <div class="ps-officers-row" style="margin-top:36px;">
    <div>
      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;ગ્રામસેવક<br>
      સેજો ${dot('', 110)} તા:- ${dot(taluka, 65)}
    </div>
    <div style="text-align:center;">
      વિસ્તરણ અધિકારી (ખેતી)<br>
      તાલુકો:- ${dot(taluka, 65)}
    </div>
  </div>
</div>

<!-- PAGE 6: SELF DECLARATION / COST TABLE -->
<div class="ps-page">
  <div class="ps-title">એકરારનામું (સેલ્ફ ડીકલેરેશન)</div>
  <p class="ps-body" style="line-height:1.72;">
    આથી હું ${dot(name, 145)} , ગામ : ${dot(village, 70)} , તાલુકો: ${dot(taluka, 65)} , જીલ્લો : ${dot(district, 65)} નો ખેડૂત ખાતેદાર છું. મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજનામાં પાક સંગ્રહ સ્ટ્રક્ચર બનાવવા માટે મને પૂર્વ મંજૂરી હુકમ મળેલ છે. જે અનુસંધાને મારી માલીકીના સર્વે નંબર ${dot(surveyNo, 50)} પર પાક સંગ્રહ સ્ટ્રક્ચર સરકારશ્રીના ઠરાવની જોગવાઈઓ, શરતો અને બોલીઓ અનુસાર બનાવેલ છે. પાક સંગ્રહ સ્ટ્રક્ચર બનાવાનો કુલ ખર્ચ રૂ. ${dot(totalCostGu, 95)} , અંકે રૂપીયા ${dot(totalCostWords, 190)} થયેલ છે. જે બરાબર છે જેનો હું એકરાર કરૂ છું. અને થયેલ ખર્ચ વિગત ખોટી જણાય તો સહાય પરત કરવાની અને સરકારશ્રીના અધિકારીશ્રી જે લેખિત આદેશ કરશે તે મુજબ ભરપાઈ કરીશ અથવા ન ભરી શકું તે સંજોગોમાં મહેસૂલ રાહે વસુલ કરવાની અથવા જે કાયદાકીય કાર્યવાહી કરવાનો નિર્ણય કરે તે સ્વીકારવાની અને તેમાં સંપૂર્ણ સહકારની હું બાંહેધરી આપુ છું
  </p>

  <div style="font-size:9.5pt; margin:8px 0 4px 0;">[મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજના - પાક સંગ્રહ સ્ટ્રક્ચર બનાવવા માટે થયેલ ખર્ચની વિગત]</div>

  <table class="ps-tbl" style="font-size:9.2pt;">
    <thead>
      <tr>
        <th style="width:56px; white-space:nowrap;">અ.નં</th>
        <th style="text-align:left;">વિગત</th>
        <th style="width:165px; text-align:left;">થયેલ ખર્ચ (રૂ.)</th>
      </tr>
    </thead>
    <tbody>
      ${costRowsHtml}
      <tr>
        <td colspan="2" class="ps-bold">પાક સંગ્રહ સ્ટ્રક્ચર બનાવવા માટે થયેલ કુલ ખર્ચ</td>
        <td class="ps-tr ps-bold">${totalCostGu}</td>
      </tr>
    </tbody>
  </table>

  <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-top:26px; gap:20px;">
    <div style="width:210px;">
      ${fullLine('સ્થળ :', village)}
      ${fullLine('તારીખ :', '')}
    </div>
    ${sigBlock('')}
  </div>

  <div style="margin-top:22px; font-size:9.5pt; line-height:1.9;">
    <div style="font-weight:700; margin-bottom:4px;">સાક્ષી :</div>
    <div style="display:flex; gap:18px; align-items:baseline;">
      <div style="flex:1.2;">૧. &nbsp; નામ : ${dot(w1Name, 175)}</div>
      <div style="flex:0.8;">સહી : ${dot('', 130)}</div>
    </div>
    <div style="padding-left:24px;">ગામ : ${dot(w1Village, 180)}</div>
    <div style="display:flex; gap:18px; align-items:baseline; margin-top:10px;">
      <div style="flex:1.2;">૨. &nbsp; નામ : ${dot(w2Name, 175)}</div>
      <div style="flex:0.8;">સહી : ${dot('', 130)}</div>
    </div>
    <div style="padding-left:24px;">ગામ : ${dot(w2Village, 180)}</div>
  </div>
</div>

<!-- PAGE 7: ADVANCE RECEIPT (blank subsidy & stamp box for handwriting as in official PDF) -->
<div class="ps-page">
  <div class="ps-title" style="margin-top:12px;">એડવાન્સ પાવતી</div>
  <p class="ps-body" style="line-height:2.05; margin-top:20px;">
    આથી હું નીચે કરનાર શ્રી ${dot(name, 165)} ગામ : ${dot(village, 70)} તાલુકો : ${dot(taluka, 65)} જી. ${dot(district, 65)} નો રહીશ છું. આથી પાવતી લખી આપુ છુ કે જિલ્લા ખેતીવાડી અધિકારીશ્રી જિલ્લા પંચાયત ${u(district, 65)} તરફથી મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજના હેઠળ પાક સંગ્રહ સ્ટ્રક્ચર ઘટકની સહાય રકમ રૂ ${dot('', 165)} /-અંકે રૂપિયા ${dot('', 280)} પુરા મળેલ છે. જે બદલ આ પહોંચ લખી આપવામાં આવે છે. જે ખરી અને બરાબર છે.
  </p>

  <div style="display:flex; justify-content:space-between; align-items:center; margin-top:68px; gap:20px;">
    <div style="width:230px;">
      ${fullLine('સ્થળ :', '')}
      ${fullLine('તારીખ :', '')}
    </div>
    <div style="padding-right:48px;">
      <div class="ps-stamp-box">રેવન્યુ ટિકિટ/<br>સહી</div>
    </div>
  </div>
</div>

<!-- PAGE 8: FARMER SURVEY NUMBER VERIFICATION CERTIFICATE -->
<div class="ps-page">
  <div class="ps-title" style="margin-top:12px;">ખેડુતનો સર્વે નંબર ખરાઈ અંગેનો દાખલો</div>
  <p class="ps-body" style="line-height:2.0; margin-top:18px;">
    આથી પ્રમાણપત્ર લખી આપવામાં આવે છે કે હું શ્રી ${dot(name, 165)} ગામ : ${dot(village, 70)} તાલુકો : ${dot(taluka, 65)} જીલ્લો : ${dot(district, 65)} નો રહીશ ખેડૂત ખાતેદાર છું, અને અમો અમારી માલિકીના ખાતા નંબર ${dot(khataNo, 95)} થી ${dot(landArea, 65)} હે.આર. જમીન ધરાવીએ છીએ. અને સને ${dot(schemeYear, 55)} ના વર્ષમાં ખાતા નંબર ${dot(khataNo, 95)} ના સર્વે નંબર ${dot(surveyNo, 50)} માં ${dot(sqFt !== null ? EN_TO_GU(sqFt) : '', 55)} ચો.ફૂટ નું પાક સંગ્રહ સ્ટ્રક્ચર બનાવેલ છે. જે અમારી માલિકીના સર્વે નંબર વાળી ઉપરોક્ત દર્શાવેલ જમીનમાં જ બનાવેલ છે, જે અંગે અમો ખાત્રી આપી રહ્યા છીએ, જો ભવિષ્યમાં આ સર્વે નંબર માં થયેલ બાંધકામ અંગે કોઈપણ જાતનો વિવાદ કે તકરાર પેદા થાય છે તો તે અંગે સઘળી જવાબદારી અમારી પોતાની રહેશે, અને તેવા સંજોગોમાં સહાય રકમ પરત કરવા માટે હું બંધાયેલ છું, જે બદલ આ દાખલો લખી આપવામાં આવે છે જે બરાબર છે.
  </p>

  <div style="text-align:right; font-weight:700; margin-top:52px; padding-right:58px;">ખેડુતની સહી</div>

  <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-top:26px; gap:20px;">
    <div style="width:220px;">
      ${fullLine('સ્થળ :', village)}
      ${fullLine('તારીખ :', '')}
    </div>
    ${sigBlock('')}
  </div>

  <div style="margin-top:28px;">સાક્ષીની સહી.:- ${dot('', 280)}</div>
</div>

<!-- PAGE 9: TALATI CERTIFICATE -->
<div class="ps-page">
  <div class="ps-title" style="margin-top:12px;">તલાટીનો દાખલો</div>
  <p class="ps-body" style="line-height:2.0; margin-top:18px;">
    આથી પ્રમાણપત્ર લખી આપવામાં આવે છે કે શ્રી ${dot(name, 165)} ગામ : ${dot(village, 70)} તાલુકો : ${dot(taluka, 65)} જીલ્લો : ${dot(district, 65)} ના પોતે રહીશ ખેડૂત ખાતેદાર છે અને તેઓશ્રી તેમની માલિકીના ખાતા નંબર ${dot(khataNo, 95)} થી ${dot(landArea, 65)} હે.આર. જમીન ધરાવે છે. અને સને ${dot(schemeYear, 55)} ના વર્ષમાં ખાતા નંબર ${dot(khataNo, 95)} ના સર્વે નંબર ${dot(surveyNo, 50)} માં ${dot(sqFt !== null ? EN_TO_GU(sqFt) : '', 55)} ચો.ફૂટ નું પાક સંગ્રહ સ્ટ્રક્ચર બનાવેલ છે. તેઓશ્રી ${dot(caste, 100)} વર્ગના ${dot(farmerType, 55)} ખેડૂત છે. જે બદલ આ દાખલો લખી આપવામાં આવે છે જે બરાબર છે.
  </p>

  <div style="display:flex; justify-content:space-between; align-items:center; margin-top:68px; gap:20px;">
    <div style="width:230px;">
      ${fullLine('સ્થળ :', '')}
      ${fullLine('તારીખ :', '')}
    </div>
    <div style="font-weight:700; padding-right:24px;">તલાટી મંત્રીની સહી / સિક્કો</div>
  </div>
</div>

<!-- PAGE 10: UNDERTAKING (કબુલાતનામું) -->
<div class="ps-page">
  <div class="ps-title" style="margin-top:6px;">કબુલાતનામું</div>
  <p class="ps-body" style="line-height:1.82;">
    આથી હુ નીચે સહી કરનાર શ્રી/શ્રીમતી ${dot(name, 165)} ગામ ${dot(village, 70)} ઉ.વર્ષ ${dot(age, 35)} તાલુકો ${dot(taluka, 65)} જી. ${dot(district, 65)} નો રહીશ અને ખેડુત ખાતેદાર છું. અમો મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજના અંતર્ગત પાક સંગ્રહ સ્ટ્રક્ચરની સહાય અર્થે અરજી કરેલ હતી જે અન્વયે અમોને પૂર્વ મંજૂરી મળેલ હતી જેના આધારે અમોએ ઠરાવની જોગવાઈ, બોલીઓ અને શરતો મુજબ અમારી અરજીમાં દર્શાવેલ ખાતા નંબર ${dot(khataNo, 95)} ના ${dot(surveyNo, 48)} સર્વે નંબરમાં પાક સંગ્રહ સ્ટ્રક્ચર બનાવેલ છે. તેમજ મેં જે જમીનના ખાતામાં અરજી કરેલ છે તે જ ખાતાના ખેતીલાયક જમીનના સર્વે નંબરમાં જ ગોડાઉન બનાવેલ છે. હું જે સહાય લેવા માંગું છું તે મારૂ પોતાનું ખાતું છે અને મેં મારા જમીનના તેમજ સંયુક્ત ખાતેદારની સંમતિ સબબ સબંધકર્તાઓ તમામની મુક્ત સંમતિ અને તેઓની સહી / અંગુઠો જે તે ખાતેદારના જ મેળવેલ છે. આ તમામ પુરાવાના કોઈપણ ભાગ કે સહી ઉપજાવી કાઢેલ નથી. અને સદર બાબતે ભવિષ્યમાં જો કોઈ વિવાદ થાય તેવા સંજોગોમાં સઘળી જવાબદારી મારી પોતાની રહેશે તેમજ અન્ય કોઈની જવાબદારી રહેશે નહિ. પાક સંગ્રહ સ્ટ્રક્ચરનો ઉપયોગ ટ્યુબવેલ/કુવાની ઇલેક્ટ્રીક રૂમ તરીકે ઉપયોગ કરીશ નહી. આ પાક સંગ્રહ સ્ટ્રક્ચરનો ઉપયોગ ખેતીને લગત આનુષંગીક જણસ / સામગ્રીનો સંચય કરવા માટે કરીશ. આ પાક સંગ્રહ સ્ટ્રક્ચર હુ કોઈ ને હું ગીરો, બક્ષિશ, વેચાણ કે ભાડા પેટે આપીશ નહી.
  </p>
  <p class="ps-body" style="line-height:1.82;">
    અધિકૃત અધિકારી/ કર્મચારી જ્યારે જોવા માંગે ત્યારે હુ મારૂ પાકસંગ્રહ સ્ટ્રક્ચર બતાવીશ તથા માંગવામાં આવેલ માહિતી પૂરી પાડીશ. સદર પાક સંગ્રહ સ્ટ્રક્ચરની મને મળેલ સહાયની રકમ જો તે વેચાણ કે ગીરો આપુ અથવા ઉપરોક્ત તમામ બાબતો અને ઠરાવની શરતો અને બોલીઓનો ભંગ કરૂ તો સરકારશ્રી દ્વારા આ યોજના હેઠળ અપાયેલ સબસિડીની રકમ સરકારશ્રીના અધિકારીશ્રી જે લેખિત આદેશ કરશે તે મુજબ ભરપાઈ કરીશ અથવા ન ભરી શકું તે સંજોગોમાં મહેસૂલ રાહે વસુલ કરવાની અથવા જે કાયદાકીય કાર્યવાહી કરવાનો નિર્ણય કરે તે સ્વીકારવાની અને તેમાં સંપૂર્ણ સહકારની બાંહેધરી આપુ છું.
  </p>
  <p class="ps-body" style="line-height:1.82;">
    ઉપર જણાવેલ તમામ વિગતો મે જાતે વાંચી છે / અન્ય મારફતે વાંચી સાંભળેલ છે. તેમજ કોઈ રીતે માહિતી છુપાવી કે ખોટી વિગતો જાહેર કરવી તે ફોજદારી ગુનો બને છે તે બાબતે હું વાકેફ છું તથા ખોટી જાણકારી આપવી ગુનો બને છે. તે સંપૂર્ણ વિગતો જાણી સમજી નીચે સભાન અવસ્થામાં સહી કરવામાં આવી છે. જે ખરૂ અને બરાબર છે.
  </p>

  <div style="text-align:right; font-weight:700; margin-top:42px; padding-right:52px;">ખેડુતની સહી રૂબરૂ</div>

  <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-top:24px; gap:20px;">
    <div style="width:220px;">
      ${fullLine('સ્થળ :', village)}
      ${fullLine('તારીખ :', '')}
    </div>
    ${sigBlock('')}
  </div>
</div>

<!-- PAGE 11: LANDSCAPE PROPOSAL SUMMARY SHEET -->
<div class="ps-page-landscape">
  <table class="ps-tbl" style="font-size:8.6pt; margin-top:6px;">
    <tbody>
      <tr>
        <td colspan="9" style="font-size:13pt; font-weight:700; padding:6px 8px;">
          પાક સંગ્રહ સ્ટ્રક્ચર સહાયની દરખાસ્તનું પત્રક ${esc(schemeYear)}
        </td>
      </tr>
      <tr>
        <td colspan="9" style="padding:5px 8px;">
          યોજનાનું નામ : &nbsp; <strong>મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજના</strong>
        </td>
      </tr>
      <tr>
        <td colspan="9" style="padding:5px 8px;">
          ગામ : <strong>${esc(village)}</strong> &nbsp;&nbsp;&nbsp; તાલુકો : <strong>${esc(taluka)}</strong>, જીલ્લો : <strong>${esc(district)}</strong>
        </td>
      </tr>
      <tr style="font-weight:700; text-align:center;">
        <td style="width:50px; white-space:nowrap;">અ.નં.</td>
        <td style="width:115px;">લાભાર્થીનું નામ</td>
        <td style="width:74px;">ખાતા નંબર</td>
        <td style="width:62px;">સર્વે નંબર</td>
        <td style="width:118px;">પાક સંગ્રહ સ્ટ્રક્ચરની વિગત</td>
        <td style="width:92px;">સ્ટ્રક્ચર બાંધકામ માટે ખેડુત ધ્વારા કરેલ કુલ ખર્ચની રકમ રૂ. માં</td>
        <td style="width:86px;">સહાયની રકમ (રૂ.)</td>
        <td style="width:98px;">લાભાર્થીનો પ્રકાર</td>
        <td>બેન્કની વિગત પાસબુક પ્રમાણે (અંગ્રેજી કેપીટલ લેટરમાં)</td>
      </tr>
      <tr style="vertical-align:middle;">
        <td rowspan="2" class="ps-tc ps-bold">૧</td>
        <td rowspan="2" class="ps-bold ps-wrap-cell">${esc(name)}</td>
        <td rowspan="2" class="ps-tc ps-bold ps-wrap-cell">${esc(khataNo)}</td>
        <td rowspan="2" class="ps-tc ps-bold ps-wrap-cell">${esc(surveyNo)}</td>
        <td rowspan="2" style="line-height:1.5;">
          બાંધકામનો વિસ્તાર : ${sqFt !== null ? `<strong>${EN_TO_GU(sqFt)}</strong>` : '___'} ચો ફુટ<br><br>
          પ્લીંથ થી મધ્ય ઉંચાઈ (ફૂટમાં):<br>
          <strong>${heightFt ? `${heightFt} ફુટ` : ''}</strong>
        </td>
        <td class="ps-tc ps-bold" style="padding:10px 6px;">${totalCostGu}</td>
        <td class="ps-tc ps-bold" style="padding:10px 6px;">${subsidyDigitsGu}</td>
        <td style="padding:6px;">
          <div class="ps-type-line"><span>સિમાંત</span>${chk(isMarginal)}</div>
          <div class="ps-type-line"><span>નાના</span>${chk(isSmall)}</div>
          <div class="ps-type-line"><span>મોટા</span>${chk(isBig)}</div>
        </td>
        <td style="padding:6px;">
          <div class="ps-bank-line"><span class="ps-bank-lbl">NAME:</span><span class="ps-bank-val">${esc(bankHolder)}</span></div>
          <div class="ps-bank-line"><span class="ps-bank-lbl">BANK:</span><span class="ps-bank-val">${esc(bankName)}</span></div>
          <div class="ps-bank-line"><span class="ps-bank-lbl">BRANCH:</span><span class="ps-bank-val">${esc(bankBranch)}</span></div>
        </td>
      </tr>
      <tr style="vertical-align:middle;">
        <td class="ps-bold ps-wrap-cell" style="font-size:8.2pt; padding:8px 6px;">${esc(totalCostWords)}</td>
        <td class="ps-bold ps-wrap-cell" style="font-size:8.2pt; padding:8px 6px;">${esc(subsidyWordsGu)}</td>
        <td style="padding:6px;">
          <div class="ps-type-line"><span>અ.જા.</span>${chk(isSC)}</div>
          <div class="ps-type-line"><span>અ.જ.જા.</span>${chk(isST)}</div>
          <div class="ps-type-line"><span>અન્ય</span>${chk(isOtherCaste)}</div>
        </td>
        <td style="padding:6px;">
          <div class="ps-bank-line"><span class="ps-bank-lbl">A/C NO.:</span><span class="ps-bank-val">${esc(bankAcctNo)}</span></div>
          <div class="ps-bank-line"><span class="ps-bank-lbl">IFSC CODE:</span><span class="ps-bank-val">${esc(bankIfsc)}</span></div>
        </td>
      </tr>
      <tr>
        <td colspan="9" style="font-size:8.8pt; padding:7px 9px; line-height:1.5;">
          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;આથી પ્રમાણપત્ર આવે છે કે ઉક્ત વિગતે લાભાર્થી ધ્વારા સને <strong>${esc(schemeYear)}</strong>ના વર્ષમાં મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજના અંતર્ગત સરકારશ્રીના ઠરાવમાં દર્શાવેલ જરૂરી ન્યુનતમ સ્પેશિફિકેશન મુજબ તૈયાર કરવામાં આવેલ છે. જેના સાધનિક કાગળો અને બીલોની ચકાસણી કરવામાં આવેલ છે.
        </td>
      </tr>
    </tbody>
  </table>

  <div class="ps-officers-3">
    <div style="padding-left:36px;">
      ગ્રામ સેવક:-<br>
      સેજો:-
    </div>
    <div style="text-align:center;">
      વિસ્તરણ અધિકારી ખેતી<br>
      તા.: ${dot(taluka, 65)}
    </div>
    <div style="text-align:center; padding-right:28px;">
      જિલ્લા ખેતીવાડી અધિકારી<br>
      ${dot(district, 65)} જિલ્લા પંચાયત
    </div>
  </div>
</div>
`;
}
