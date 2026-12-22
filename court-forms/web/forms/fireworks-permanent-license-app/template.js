import { clean, esc } from '../../shared/helpers.js';
import { amountToGujaratiWords } from '../pak-sangrah-structure-sahay-darkhast/template.js';

const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
const EN_TO_GU = (s) => String(s ?? '').replace(/\d/g, (ch) => GU_DIGITS[Number(ch)]);
const GU_TO_EN = (s) => String(s ?? '').replace(/[૦-૯]/g, (ch) => String(GU_DIGITS.indexOf(ch)));

function formatDateGu(v) {
  const s = clean(v);
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-');
    return EN_TO_GU(`${d}/${m}/${y}`);
  }
  return EN_TO_GU(s);
}

function parsePositiveInt(v) {
  const s = GU_TO_EN(clean(v)).replace(/,/g, '').replace(/[^\d]/g, '');
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
}

const FEE_PER_YEAR = 600;

export default function renderFireworksPermanentLicense(d = {}) {
  const name = clean(d.name);
  const age = clean(d.age) ? EN_TO_GU(clean(d.age)) : '';
  const pincode = clean(d.pincode) ? EN_TO_GU(clean(d.pincode)) : '';
  const mobile = clean(d.mobile) ? EN_TO_GU(clean(d.mobile)) : '';
  const telephone = clean(d.telephone) ? EN_TO_GU(clean(d.telephone)) : '';
  const fax = clean(d.fax);
  const email = clean(d.email);
  const experience = clean(d.experience);
  const currentAddress = clean(d.current_address);

  const firmName = clean(d.firm_name);
  const shopPlaceDetails = clean(d.shop_place_details);
  const holderType = clean(d.license_holder_type);
  const district = clean(d.district);
  const taluka = clean(d.taluka);
  const village = clean(d.village);
  const policeStation = clean(d.police_station_name);
  const policeStationShort = policeStation.replace(/\s*પોલીસ\s*સ્ટેશન\s*$/u, '').trim();

  const factoryAttached = clean(d.factory_attached);
  const hasPrevLicense = clean(d.has_prev_license);
  const showPrev = hasPrevLicense === 'હા';
  const prevLicenseNo = showPrev ? clean(d.prev_license_no) : '';
  const prevFirmName = showPrev ? clean(d.prev_firm_name) : '';
  const prevBusinessAddress = showPrev ? clean(d.prev_business_address) : '';
  const prevCancelReason = showPrev ? clean(d.prev_cancel_reason) : '';

  const renewYearsRaw = clean(d.renew_years);
  const renewYearsNum = parsePositiveInt(renewYearsRaw);
  const renewYearsGu = renewYearsNum !== null ? EN_TO_GU(renewYearsNum) : '';

  const rawOverrideFee = parsePositiveInt(d.challan_fee_override);
  const feeAmount = rawOverrideFee !== null
    ? rawOverrideFee
    : renewYearsNum !== null
      ? renewYearsNum * FEE_PER_YEAR
      : null;
  const feeDigitsGu = feeAmount !== null ? `${EN_TO_GU(feeAmount)}/-` : '';
  const feeWordsGu = feeAmount !== null ? `${amountToGujaratiWords(feeAmount)} રૂપિયા પુરા` : '';

  const appDateRaw = clean(d.date);
  const appDateGu = formatDateGu(appDateRaw);
  const challanYearGu = /^\d{4}-\d{2}-\d{2}$/.test(appDateRaw)
    ? EN_TO_GU(appDateRaw.slice(0, 4))
    : '';

  const blank = (minW = 90) => `<span class="fw-blank" style="min-width:${minW}px"></span>`;
  const valOrBlank = (v, minW = 90, bold = true) =>
    v
      ? `<span class="fw-val${bold ? ' fw-bold' : ''}">${esc(v)}</span>`
      : blank(minW);
  const lineValOrBlank = (v, minW = 140) =>
    v
      ? `<span class="fw-dotfill fw-bold">${esc(v)}</span>`
      : `<span class="fw-dotfill" style="min-width:${minW}px">&nbsp;</span>`;

  const collectorHdr = () =>
    `<div class="fw-collector">કલેકટર કચેરી, ${valOrBlank(district, 75, true)}</div>`;

  const fullBizAddr = (() => {
    const parts = [];
    if (shopPlaceDetails) parts.push(shopPlaceDetails);
    if (village) parts.push(`ગામ ${village}`);
    if (taluka) parts.push(`તા. ${taluka}`);
    if (district) parts.push(`જી. ${district}`);
    return parts.join(', ');
  })();

  const prevNameAndAddrHtml = (() => {
    if (!prevFirmName && !prevBusinessAddress) {
      return `${lineValOrBlank('', 210)}<br/>${lineValOrBlank('', 210)}`;
    }
    return `${prevFirmName ? `<div class="fw-dotline fw-bold">${esc(prevFirmName)}</div>` : ''}${prevBusinessAddress ? `<div class="fw-dotline fw-bold">${esc(prevBusinessAddress)}</div>` : ''}`;
  })();

  const sigFooter = (placeText, dateText, alignRightGap = 24) => `
    <div class="fw-sig-footer" style="margin-top:${alignRightGap}px">
      <div class="fw-sig-left">
        <div>સ્થળ : ${placeText ? `<strong class="fw-val">${esc(placeText)}</strong>` : blank(110)}</div>
        <div>તારીખ : ${dateText ? `<strong class="fw-val">${esc(dateText)}</strong>` : blank(105)}</div>
      </div>
      <div class="fw-sig-right">
        <div class="fw-sig-space"></div>
        <div class="fw-sig-name">(${name ? esc(name) : '<span class="fw-blank" style="min-width:160px"></span>'})</div>
      </div>
    </div>`;

  const fwRows = [
    {
      desc: clean(d.fw_name_desc),
      cls: clean(d.fw_class),
      div: clean(d.fw_division),
      once: clean(d.fw_qty_at_once),
      monthly: clean(d.fw_qty_monthly),
    },
    {
      desc: clean(d.fw_2_name_desc),
      cls: clean(d.fw_2_class),
      div: clean(d.fw_2_division),
      once: clean(d.fw_2_qty_at_once),
      monthly: clean(d.fw_2_qty_monthly),
    },
    {
      desc: clean(d.fw_3_name_desc),
      cls: clean(d.fw_3_class),
      div: clean(d.fw_3_division),
      once: clean(d.fw_3_qty_at_once),
      monthly: clean(d.fw_3_qty_monthly),
    },
    {
      desc: clean(d.fw_4_name_desc),
      cls: clean(d.fw_4_class),
      div: clean(d.fw_4_division),
      once: clean(d.fw_4_qty_at_once),
      monthly: clean(d.fw_4_qty_monthly),
    },
  ];

  const fwRowsHtml = fwRows
    .map(
      (r, idx) => `
      <tr>
        <td class="fw-tc fw-wrap">${r.desc ? esc(r.desc) : EN_TO_GU(idx + 1)}</td>
        <td class="fw-tc fw-wrap">${esc(r.cls)}</td>
        <td class="fw-tc fw-wrap">${esc(r.div)}</td>
        <td class="fw-tc fw-wrap">${esc(r.once)}</td>
        <td class="fw-tc fw-wrap">${esc(r.monthly)}</td>
      </tr>`,
    )
    .join('');

  const nocRequestTableHtml = `
    <table class="fw-tbl fw-noc-tbl">
      <thead>
        <tr>
          <th style="width:9%">ક્રમ</th>
          <th style="width:36%">બાબત</th>
          <th style="width:55%">વિગત</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="fw-tc">૧.</td>
          <td>અરજદારનું નામ</td>
          <td class="fw-bold fw-wrap">${esc(name)}</td>
        </tr>
        <tr>
          <td class="fw-tc">૨.</td>
          <td>અરજદારનું કાયમી સરનામું</td>
          <td class="fw-bold fw-wrap">${esc(currentAddress)}</td>
        </tr>
        <tr>
          <td class="fw-tc">૩.</td>
          <td>અરજદારની ઉંમર</td>
          <td class="fw-bold">${esc(age)}</td>
        </tr>
        <tr>
          <td class="fw-tc">૪.</td>
          <td>અરજદારનો મોબાઈલ નંબર</td>
          <td class="fw-bold">${esc(mobile)}</td>
        </tr>
        <tr>
          <td class="fw-tc">૫.</td>
          <td>જે નામે ધંધો કરવાનો છે તે પેઢીનું નામ</td>
          <td class="fw-bold fw-wrap">${esc(firmName)}</td>
        </tr>
        <tr>
          <td class="fw-tc">૬.</td>
          <td>ધંધાનું સરનામુ</td>
          <td class="fw-bold fw-wrap" style="line-height:1.55">
            જી. ${esc(district)}<br/>
            તા. ${esc(taluka)}<br/>
            ગામ ${esc(village)}<br/>
            સ્થળની વિગત ${esc(shopPlaceDetails)}
          </td>
        </tr>
      </tbody>
    </table>`;

  const cutLine = () => `
    <div class="fw-cut">
      <span class="fw-cut-line"></span>
      <span class="fw-cut-lbl">અહીંથી કાપવું</span>
      <span class="fw-cut-line"></span>
    </div>`;

  const app2Copy = (copyLabel) => `
    <div class="fw-cert-half">
      <div class="fw-cert-top">
        <div class="fw-collector">કલેકટર કચેરી, ${valOrBlank(district, 75, true)}</div>
        <div class="fw-copy-tag">${copyLabel}</div>
      </div>
      <div class="fw-title-sm">પરિશિષ્ટ :- ૨/૫૮</div>
      <div class="fw-title-sm fw-underline">દારૂખાનાના વેચાણ માટે પરવાનાની માંગણી અંગે અરજદારે રજૂ કરવાનો<br/>થતો ચારિત્ર્ય અંગેનો દાખલો</div>
      <p class="fw-cert-body">
        આથી દાખલો આપવામાં આવે છે કે, શ્રી ${valOrBlank(name, 150)} રહે. ${valOrBlank(currentAddress, 210)} તા. ${valOrBlank(taluka, 65)} જિ. ${valOrBlank(district, 65)}ની સામે અત્રેના પોલીસ સ્ટેશનના રેકર્ડથી ખાત્રી કરતાં તેઓ સામે કોઈ ગુનો નોંધાયેલ નથી કે કોઈ ગુનામાં તેઓને કોઈ સજા કે દંડ થયેલ નથી. તેઓની ચાલચલગત સારી છે. તેઓને દારૂખાનાના વેચાણ માટે પરવાનો આપવામાં વાંધા સરખું નથી.
      </p>
      <div class="fw-cert-footer">
        <div class="fw-cert-dp">
          <div>સ્થળ &nbsp;&nbsp;&nbsp;: ${blank(110)}</div>
          <div>તારીખ &nbsp;: ${blank(110)}</div>
        </div>
        <div class="fw-cert-stamp">પો.સ.ઈ./પો.ઈ.ની સહી | સિક્કો</div>
      </div>
    </div>`;

  const app3Copy = (copyLabel) => `
    <div class="fw-cert-half">
      <div class="fw-cert-top">
        <div class="fw-collector">કલેકટર કચેરી, ${valOrBlank(district, 75, true)}</div>
        <div class="fw-copy-tag">${copyLabel}</div>
      </div>
      <div class="fw-title-sm">પરિશિષ્ટ :- ૩/૫૮</div>
      <div class="fw-title-sm fw-underline">દારૂખાનાના વેચાણ માટે પરવાનો આપવા અંગે સ્થાનિક સંસ્થાનું<br/>‘ના વાંધા પ્રમાણપત્ર’</div>
      <p class="fw-cert-body">
        આથી પ્રમાણપત્ર આપવામાં આવે છે કે શ્રી ${valOrBlank(name, 150)} રહે. ${valOrBlank(currentAddress, 210)} તા. ${valOrBlank(taluka, 65)} જિ. ${valOrBlank(district, 65)} ને ${valOrBlank(shopPlaceDetails, 120)} સ્થળે દારૂખાનાના વેચાણ માટે પરવાનો આપવામાં આવે તો અત્રેની નગરપાલિકા/ગ્રામ પંચાયતને કોઈ પણ પ્રકારનો વાંધો નથી.
      </p>
      <div class="fw-cert-footer">
        <div class="fw-cert-dp">
          <div>સ્થળ &nbsp;&nbsp;&nbsp;: ${blank(110)}</div>
          <div>તારીખ &nbsp;: ${blank(110)}</div>
        </div>
        <div class="fw-cert-stamp">(સ્થાનિક સત્તામંડળ સહી અને સિક્કો)</div>
      </div>
    </div>`;

  const challanBlock = () => `
    <div class="fw-challan">
      <div class="fw-ch-no">ચલણ નં. ${blank(115)} / ${challanYearGu ? esc(challanYearGu) : `૨૦${blank(24)}`}</div>
      <div class="fw-ch-title">${valOrBlank(district, 65, true)} જિલ્લા ખાતેની તિજોરી/પેટા તિજોરી/સ્ટેટ/રિઝર્વ બેંક ઓફ ઈન્ડિયામાં ભરેલી રોકડ રકમનું ચલણ</div>
      <table class="fw-ch-tbl">
        <tr>
          <th colspan="2" style="width:66%">નાણાં મોકલનારને ભરવાનું</th>
          <th style="width:34%">ખાતાના અમલદારે કે તિજોરીએ ભરવાનું</th>
        </tr>
        <tr>
          <td style="width:22%;font-size:8.6pt;line-height:1.35">જેના તરફથી નાણાં ભરવામાં આવ્યા હોય તે વ્યક્તિનું નામ (અથવા હોદ્દો) અને સરનામું</td>
          <td class="fw-bold fw-wrap" style="width:44%;font-size:9.2pt;vertical-align:top;line-height:1.4">
            ${name ? esc(name) : ''}${name && currentAddress ? '<br/>' : ''}${esc(currentAddress)}
          </td>
          <td style="padding:0;vertical-align:top">
            <div class="fw-ch-right-box">
              <div class="fw-ch-head">હિસાબનું સદર - OAS0070</div>
              <div class="fw-ch-sub">મંજૂર કર્યું</div>
              <div class="fw-ch-sub-end">મંજૂર કરનાર અધિકારીની સહી</div>
            </div>
          </td>
        </tr>
        <tr>
          <td colspan="2" style="padding:0;vertical-align:top">
            <table class="fw-ch-inner">
              <tr>
                <td style="width:76%;font-size:8.6pt">મોકલેલા ભરણની પૂરેપૂરી વિગત અને તે અંગેના હુકમ (કોઈ હોય તો)</td>
                <td class="fw-tc fw-bold" style="width:24%;font-size:8.8pt">રકમ</td>
              </tr>
              <tr>
                <td style="height:26mm;vertical-align:top;padding-top:8px">
                  ૧. કાયમી પરવાનાની ફી (વર્ષ - ${renewYearsGu ? esc(renewYearsGu) : blank(22)})
                </td>
                <td class="fw-tc fw-bold" style="vertical-align:top;padding-top:8px">
                  ${esc(feeDigitsGu)}
                </td>
              </tr>
              <tr>
                <td class="fw-tr fw-bold" style="padding-right:10px">કુલ</td>
                <td class="fw-tc fw-bold">${esc(feeDigitsGu)}</td>
              </tr>
            </table>
          </td>
          <td style="vertical-align:top;font-size:8.6pt;line-height:1.4">
            <div style="min-height:16mm">હોદ્દો:-</div>
            <div style="min-height:9mm">તારીખ:-</div>
            <div style="border-top:0.8px solid #000;padding-top:3px;font-size:8.2pt">
              નાણાં ભરવાનો હુકમ કરનાર અધિકારીની સહી તથા પૂરેપૂરો હોદ્દો
            </div>
          </td>
        </tr>
      </table>
      <div class="fw-ch-meta">
        <div>રૂ. ${feeDigitsGu ? `<strong>${esc(feeDigitsGu)}</strong>` : blank(70)}</div>
        <div>પૈ. ${blank(40)}</div>
        <div>મળ્યા</div>
        <div>તારીખ:- ${blank(65)}</div>
      </div>
      <div class="fw-ch-words">(શબ્દોમાં) ${feeWordsGu ? `<strong class="fw-val">${esc(feeWordsGu)}</strong>` : blank(210)}</div>
      <div class="fw-ch-signs">
        <span>ખજાનચી</span>
        <span>હિસાબનીશ</span>
        <span>તિજોરી અધિકારી/એજન્ટ</span>
      </div>
    </div>`;

  return `
<style>
  @page { size: A4 portrait; margin: 11mm 12mm 11mm 12mm; }
  .fw-page {
    font-size: 9.8pt;
    line-height: 1.48;
    color: #000;
    page-break-after: always;
    break-after: page;
  }
  .fw-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .fw-collector {
    font-size: 9.6pt;
    font-weight: 700;
    margin-bottom: 10px;
  }
  .fw-title {
    text-align: center;
    font-size: 11.8pt;
    font-weight: 700;
    margin: 0 0 2px 0;
  }
  .fw-title-sub {
    text-align: center;
    font-size: 11.2pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 0 0 12px 0;
  }
  .fw-title-sm {
    text-align: center;
    font-size: 10.6pt;
    font-weight: 700;
    margin: 0 0 4px 0;
    line-height: 1.38;
  }
  .fw-underline {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .fw-bold { font-weight: 700; }
  .fw-tc { text-align: center; }
  .fw-tr { text-align: right; }
  .fw-wrap { overflow-wrap: anywhere; word-break: break-word; }
  .fw-blank {
    display: inline-block;
    border-bottom: 1px dotted #000;
    height: 0.92em;
    vertical-align: baseline;
  }
  .fw-val {
    border-bottom: 1px dotted #000;
    padding: 0 3px;
    overflow-wrap: anywhere;
  }
  .fw-dotfill {
    display: inline-block;
    border-bottom: 1px dotted #000;
    min-width: 140px;
    padding: 0 4px;
    vertical-align: baseline;
    overflow-wrap: anywhere;
  }
  .fw-dotline {
    border-bottom: 1px dotted #000;
    padding: 1px 4px;
    overflow-wrap: anywhere;
  }
  .fw-p1-info {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0 14px 0;
    font-size: 9.8pt;
  }
  .fw-p1-info td {
    padding: 2px 4px;
    vertical-align: top;
  }
  .fw-p1-timeline {
    width: 68%;
    border-collapse: collapse;
    margin: 0;
    font-size: 9.6pt;
  }
  .fw-p1-timeline td {
    padding: 2px 6px;
  }
  .fw-bullet {
    margin: 10px 0 8px 0;
    font-size: 9.5pt;
    line-height: 1.5;
    text-align: justify;
  }
  .fw-docs-list {
    margin: 6px 0 0 22px;
    padding: 0;
    font-size: 9.6pt;
    line-height: 1.65;
  }
  .fw-intro {
    text-indent: 28px;
    text-align: justify;
    font-size: 9.6pt;
    line-height: 1.58;
    margin: 8px 0 10px 0;
  }
  .fw-item-list {
    font-size: 9.5pt;
    line-height: 1.55;
  }
  .fw-item-row {
    display: flex;
    gap: 8px;
    margin-bottom: 5px;
    align-items: flex-start;
  }
  .fw-item-no {
    width: 24px;
    flex-shrink: 0;
  }
  .fw-item-body {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .fw-p2-grid {
    margin: 4px 0 8px 54px;
    width: 82%;
    border-collapse: collapse;
    font-size: 9.4pt;
  }
  .fw-p2-grid td {
    padding: 2px 4px;
    vertical-align: top;
  }
  .fw-tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 9.3pt;
    margin-top: 6px;
  }
  .fw-tbl th, .fw-tbl td {
    border: 1px solid #000;
    padding: 5px 6px;
    vertical-align: middle;
  }
  .fw-tbl th {
    text-align: center;
    font-weight: 700;
  }
  .fw-noc-tbl td {
    vertical-align: top;
    padding: 5.5px 7px;
  }
  .fw-p3-tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 9.4pt;
    line-height: 1.48;
  }
  .fw-p3-tbl td {
    padding: 4px 4px;
    vertical-align: top;
  }
  .fw-p3-colon { width: 3%; text-align: center; }
  .fw-p3-val { width: 41%; }
  .fw-p3-lbl { width: 56%; }
  .fw-sig-footer {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 20px;
    font-size: 9.5pt;
    break-inside: avoid;
  }
  .fw-sig-left {
    line-height: 1.75;
  }
  .fw-sig-right {
    width: 245px;
    text-align: center;
  }
  .fw-sig-space {
    height: 36px;
  }
  .fw-sig-name {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .fw-notes {
    margin-top: 14px;
    font-size: 9.1pt;
    line-height: 1.48;
  }
  .fw-notes table {
    width: 100%;
    border-collapse: collapse;
  }
  .fw-notes td {
    padding: 2px 3px;
    vertical-align: top;
    text-align: justify;
  }
  .fw-chk-tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 9.5pt;
    line-height: 1.5;
  }
  .fw-chk-tbl td {
    padding: 3.5px 4px;
    vertical-align: top;
  }
  .fw-chk-no { width: 5%; }
  .fw-chk-lbl { width: 46%; }
  .fw-chk-col { width: 3%; text-align: center; }
  .fw-chk-val { width: 46%; overflow-wrap: anywhere; }
  .fw-bound-row {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin: 2px 0;
  }
  .fw-bound-lbl {
    width: 58px;
    text-align: right;
  }
  .fw-bound-line {
    width: 310px;
    border-bottom: 1px dotted #000;
  }
  .fw-noc-title {
    font-size: 10.6pt;
    font-weight: 700;
    line-height: 1.5;
    margin: 0 0 12px 0;
    text-align: justify;
  }
  .fw-decl-hdr {
    text-align: center;
    font-size: 11.2pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 14px 0 8px 0;
  }
  .fw-decl-body {
    text-indent: 30px;
    text-align: justify;
    font-size: 9.4pt;
    line-height: 1.58;
    margin: 0 0 14px 0;
    overflow-wrap: anywhere;
  }
  .fw-dual-page {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 266mm;
  }
  .fw-cert-half {
    padding: 6px 2px 10px 2px;
  }
  .fw-cert-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  .fw-cert-top .fw-collector {
    margin-bottom: 0;
  }
  .fw-copy-tag {
    font-size: 9.5pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .fw-cert-body {
    text-indent: 28px;
    text-align: justify;
    font-size: 9.7pt;
    line-height: 1.78;
    margin: 16px 0 28px 0;
    overflow-wrap: anywhere;
  }
  .fw-cert-footer {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 22px;
    font-size: 9.6pt;
  }
  .fw-cert-dp {
    line-height: 1.85;
  }
  .fw-cert-stamp {
    font-weight: 700;
    text-align: right;
  }
  .fw-cut {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 8px 0;
    font-size: 8.6pt;
    color: #111;
  }
  .fw-cut-line {
    flex: 1;
    border-top: 1.1px dashed #222;
  }
  .fw-cut-lbl {
    white-space: nowrap;
  }
  .fw-p12-note {
    font-size: 9.2pt;
    line-height: 1.48;
    margin-top: 16px;
    text-align: justify;
  }
  .fw-janseva {
    margin-top: 26px;
    text-align: center;
    font-size: 9.5pt;
    line-height: 1.55;
  }
  .fw-panch-hdr {
    display: grid;
    grid-template-columns: 36px 2.3fr 0.7fr 1.1fr 1fr;
    gap: 6px;
    font-size: 9.6pt;
    font-weight: 700;
    margin: 14px 0 6px 0;
  }
  .fw-panch-row {
    display: grid;
    grid-template-columns: 36px 1fr;
    margin: 10px 0;
    font-size: 9.6pt;
  }
  .fw-panch-body {
    text-indent: 34px;
    text-align: justify;
    font-size: 9.6pt;
    line-height: 1.72;
    margin: 10px 0;
    overflow-wrap: anywhere;
  }
  .fw-panch-bound {
    margin: 10px 0 12px 62px;
    font-size: 9.6pt;
    line-height: 1.95;
  }
  .fw-panch-bound-line {
    display: inline-block;
    width: 320px;
    border-bottom: 1px solid #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .fw-panch-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-top: 24px;
    font-size: 9.6pt;
    line-height: 2.0;
  }
  .fw-challan {
    font-size: 9pt;
    padding: 2px 0;
  }
  .fw-ch-no {
    text-align: center;
    font-weight: 700;
    font-size: 9.5pt;
    margin-bottom: 3px;
  }
  .fw-ch-title {
    text-align: center;
    font-weight: 700;
    font-size: 9.5pt;
    margin-bottom: 6px;
  }
  .fw-ch-tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.9pt;
  }
  .fw-ch-tbl th, .fw-ch-tbl td {
    border: 1px solid #000;
    padding: 4px 6px;
  }
  .fw-ch-tbl th {
    text-align: center;
    font-weight: 700;
  }
  .fw-ch-right-box {
    display: flex;
    flex-direction: column;
    min-height: 24mm;
  }
  .fw-ch-head {
    font-weight: 700;
    padding: 4px 6px;
    border-bottom: 0.8px solid #000;
    min-height: 10mm;
  }
  .fw-ch-sub {
    padding: 3px 6px;
    border-bottom: 0.8px solid #000;
    font-size: 8.4pt;
  }
  .fw-ch-sub-end {
    padding: 3px 6px;
    font-size: 8.2pt;
  }
  .fw-ch-inner {
    width: 100%;
    border-collapse: collapse;
  }
  .fw-ch-inner td {
    border: none;
    border-bottom: 0.8px solid #000;
    border-right: 0.8px solid #000;
    padding: 4px 6px;
  }
  .fw-ch-inner tr:last-child td {
    border-bottom: none;
  }
  .fw-ch-inner td:last-child {
    border-right: none;
  }
  .fw-ch-meta {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-top: 6px;
    font-size: 9pt;
    gap: 10px;
  }
  .fw-ch-words {
    margin-top: 4px;
    font-size: 9pt;
    overflow-wrap: anywhere;
  }
  .fw-ch-signs {
    display: flex;
    justify-content: space-around;
    margin-top: 22px;
    font-size: 9pt;
    font-weight: 700;
  }
  .fw-jawab-title {
    font-size: 10.6pt;
    font-weight: 700;
    line-height: 1.48;
    margin: 0 0 10px 0;
    text-align: justify;
  }
  .fw-jawab-list {
    font-size: 9.3pt;
    line-height: 1.5;
  }
  .fw-jawab-row {
    display: flex;
    gap: 8px;
    margin-bottom: 5px;
    align-items: flex-start;
  }
  .fw-jawab-no {
    width: 28px;
    flex-shrink: 0;
  }
  .fw-jawab-body {
    flex: 1;
    text-align: justify;
    overflow-wrap: anywhere;
  }
  .fw-jawab-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-top: 32px;
    padding: 0 18px 0 4px;
    font-size: 9.8pt;
    line-height: 2.0;
  }
</style>

<!-- PAGE 1 -->
<div class="fw-page">
  ${collectorHdr()}
  <div class="fw-title" style="margin-top:14px">મુદ્દા નં. ૫૮</div>
  <div class="fw-title-sub">દારૂખાનાના વેચાણનો કાયમી પરવાનો મેળવવા અંગે</div>

  <table class="fw-p1-info">
    <tr>
      <td style="width:5%">૧.</td>
      <td style="width:23%">જોગવાઈ</td>
      <td style="width:3%">:</td>
      <td>એક્સપ્લોઝીવ એક્ટ ૧૮૮૪ કલમ ૬ બી</td>
    </tr>
    <tr>
      <td>૨.</td>
      <td>અરજી કોને કરવી</td>
      <td>:</td>
      <td>જિલ્લા મેજીસ્ટ્રેટશ્રી, પરિશિષ્ટ-૧/૫૮ મુજબ</td>
    </tr>
    <tr>
      <td>૩.</td>
      <td>નિકાલ માટેના<br/>સત્તાધિકારી</td>
      <td>:</td>
      <td>અધિક જિલ્લા મેજીસ્ટ્રેટશ્રી</td>
    </tr>
    <tr>
      <td>૪.</td>
      <td>નિકાલની સમય મર્યાદા</td>
      <td></td>
      <td>
        <table class="fw-p1-timeline">
          <tr><td>અધિક જિલ્લા મેજીસ્ટ્રેટશ્રી</td><td class="fw-tr">૧૫ દિવસ</td></tr>
          <tr><td>પોલીસ અધિક્ષકશ્રી</td><td class="fw-tr">૧૦ દિવસ</td></tr>
          <tr><td>સબ ડિવિઝનલ મેજીસ્ટ્રેટશ્રી</td><td class="fw-tr">૧૦ દિવસ</td></tr>
          <tr><td>નાયબ પોલીસ અધિક્ષકશ્રી</td><td class="fw-tr">૫ દિવસ</td></tr>
          <tr><td>મામલતદારશ્રી</td><td class="fw-tr">૭ દિવસ</td></tr>
          <tr><td>સર્કલ ઓફિસરશ્રી</td><td class="fw-tr">૮ દિવસ</td></tr>
          <tr><td>પોલીસ સ્ટેશન</td><td class="fw-tr">૫ દિવસ</td></tr>
          <tr><td class="fw-tc fw-bold">કુલ....</td><td class="fw-tr fw-bold">૬૦ દિવસ</td></tr>
        </table>
      </td>
    </tr>
  </table>

  <div class="fw-bullet">
    <strong>➤ &nbsp;અરજદારશ્રીએ અરજીમાં સંપૂર્ણ વિગતો સ્પષ્ટ રીતે વાંચી શકાય તેવી રીતે ભરવાની રહેશે તેમજ અરજી સાથે માંગ્યા મુજબના તમામ પુરાવાઓની પ્રમાણિત નકલ બીડવાની રહેશે.</strong><br/>
    <span style="display:inline-block;padding-left:20px"><strong>આ ઉપરાંત અરજી સાથે આપેલ ચેકલીસ્ટમાં તમામ મુદ્દાઓના જવાબ અવશ્ય આપવાના રહેશે. જો એક પણ વિગત અધુરી હશે કે પુરાવા રજૂ કરેલ નહીં હોય તો અરજીપત્ર સ્વીકારવામાં આવશે નહીં.</strong></span>
  </div>

  <div class="fw-bold fw-underline" style="margin:12px 0 8px 0;font-size:9.8pt">
    અરજી સાથે નીચે મુજબના પુરાવાઓની પ્રમાણિત નકલો સામેલ કરવાની રહેશે.
  </div>
  <ol class="fw-docs-list">
    <li>ચારિત્ર્ય અંગેનો સ્થાનિક પોલીસનો દાખલો (પરિશિષ્ટ-૨/૫૮ મુજબ)</li>
    <li>સ્થાનિક સંસ્થા (નગર પાલિકા /ગ્રામ પંચાયતનું) “ના વાંધા પ્રમાણપત્ર” (પરિશિષ્ટ-૩/૫૮ મુજબ)</li>
    <li>સ્ક્રુટીની ફી રૂ. ૩૦૦ ચલણથી સ્ટેટ બેંક ઓફ ઇન્ડિયામાં જમા કરાવ્યાનું અસલ ચલણ</li>
    <li>ઉંમરનો પુરાવો (સ્કૂલ લીવીંગ સર્ટિફિકેટ અથવા જન્મનો દાખલો અથવા સિવિલ સર્જન દાખલો)</li>
    <li>રહેઠાણનો પુરાવો (નગરપાલિકા/ગ્રામ પંચાયત ટેક્સ બીલ, લાઈટ બીલ, ટેલીફોન બીલ, મતદાર ઓળખ કાર્ડની નકલ, ડ્રાઈવીંગ લાયસન્સ પૈકી ગમે તે એક)</li>
    <li>ધંધાના સ્થળની માલિકી અંગેના પુરાવા (પ્રોપર્ટી કાર્ડ, ટેક્સ બીલ, ૭/૧૨ ની નકલ)</li>
    <li>ભાડાની જગ્યા હોય તો ભાડા કરારની નકલ અને મકાન માલિકનો સંમતિ પત્ર.</li>
    <li>જગ્યાની સ્થળસ્થિતિનો માપ સાથેનો નકશો (ત્રણ નકલમાં)</li>
    <li>આગ, અકસ્માત સામે સાવચેતીના રાખેલ સાધનોની વિગત</li>
    <li>શોપ એક્ટનું લાયસન્સ</li>
  </ol>
</div>

<!-- PAGE 2 -->
<div class="fw-page">
  ${collectorHdr()}
  <div class="fw-title" style="margin-top:8px">મુદ્દા નં. ૧/૫૮</div>
  <div class="fw-title-sub">દારૂખાનાના વેચાણ/સંગ્રહ કરવા માટે પરવાનો મેળવવા અંગેનું અરજી પત્ર</div>

  <p class="fw-intro">
    હું (અરજી કરનારનું નામ) ${valOrBlank(name, 145)} દારૂખાનાનું વેચાણ/સંગ્રહ કરવા માટે (જે નામે પરવાનો જોઈએ હોય તે) ${valOrBlank(firmName, 120)} ના વતી પરવાનો મેળવવા માંગણી કરું છું. આથી નીચે હું સંપૂર્ણ વિગતો આપી જરૂરીયાત મુજબના અન્ય દસ્તાવેજી પુરાવા રજૂ કરુ છું.
  </p>

  <div class="fw-item-list">
    <div class="fw-item-row">
      <div class="fw-item-no">૧.</div>
      <div class="fw-item-body">
        નામ : ${lineValOrBlank(name, 260)}<br/>
        <span style="display:inline-block;padding-left:230px;font-size:8.6pt">(જુઓ નોંધ-૧)</span>
      </div>
    </div>
    <div class="fw-item-row">
      <div class="fw-item-no">૨.</div>
      <div class="fw-item-body">પરવાનો કઈ રૂએ જોઈએ છે : &nbsp;<strong>${holderType ? esc(holderType) : blank(120)}</strong></div>
    </div>
    <div class="fw-item-row">
      <div class="fw-item-no">૩.</div>
      <div class="fw-item-body">ઉંમર : ${valOrBlank(age, 55)} &nbsp;&nbsp;&nbsp;&nbsp; (જુઓ નોંધ-૨)</div>
    </div>
    <div class="fw-item-row">
      <div class="fw-item-no">૪.</div>
      <div class="fw-item-body">
        <div>સરનામું : ${lineValOrBlank(currentAddress, 390)}</div>
        <div style="margin-top:4px">
          પીનકોડ નં. ${valOrBlank(pincode, 65)} &nbsp;&nbsp; ટેલીફોન નં. ${valOrBlank(telephone, 65, false)} &nbsp;&nbsp; ફેક્સ નં. ${valOrBlank(fax, 65, false)}
        </div>
        <div style="margin-top:4px">
          મોબાઈલ નં. ${valOrBlank(mobile, 100)} &nbsp;&nbsp; ઈ-મેઈલ એડ્રેસ ${valOrBlank(email, 130, false)}
        </div>
      </div>
    </div>
    <div class="fw-item-row" style="margin-top:6px">
      <div class="fw-item-no">૫.</div>
      <div class="fw-item-body">
        <div>અરજદારની યોગ્યતા અને અનુભવ : ${lineValOrBlank(experience, 260)}</div>
        <div style="margin-top:5px;font-size:9.1pt">
          અરજદારે નોકરીમાં રાખેલ તાંત્રિક કર્મચારીઓની વિગત<br/>
          (કર્મચારી દીઠ વ્યક્તિગત માહિતી આપવી અને જરૂર જણાયે અલગ પત્રક સામેલ કરવું)
        </div>
      </div>
    </div>
    <div class="fw-item-row" style="margin-top:6px">
      <div class="fw-item-no">૬.</div>
      <div class="fw-item-body">
        <div>દારૂખાનાનું વેચાણ/સંગ્રહનું સ્થળ : (જુઓ નોંધ-૩)</div>
        <table class="fw-p2-grid">
          <tr>
            <td style="width:28%">રાજ્ય</td>
            <td style="width:6%">:-</td>
            <td class="fw-dotline fw-tc fw-bold">ગુજરાત</td>
          </tr>
          <tr>
            <td>જીલ્લો.</td>
            <td>:-</td>
            <td class="fw-dotline fw-tc fw-bold">${esc(district)}</td>
          </tr>
          <tr>
            <td>ગામ/નગર</td>
            <td>:-</td>
            <td class="fw-dotline fw-tc fw-bold">${esc(village)}</td>
          </tr>
          <tr>
            <td>પોલીસ સ્ટેશન</td>
            <td>:-</td>
            <td class="fw-dotline fw-tc fw-bold">${esc(policeStation)}</td>
          </tr>
          <tr>
            <td>મિલ્કતની વિગત</td>
            <td>:-</td>
            <td class="fw-dotline fw-tc fw-bold fw-wrap">${esc(shopPlaceDetails)}</td>
          </tr>
        </table>
      </div>
    </div>
    <div class="fw-item-row" style="margin-top:8px">
      <div class="fw-item-no">૭.</div>
      <div class="fw-item-body">
        <div>સંગ્રહ કરવા અને વેચાણ કરવા ધારેલ દારૂખાનાની વિગત</div>
        <table class="fw-tbl">
          <thead>
            <tr>
              <th rowspan="2" style="width:20%">નામ અને વર્ણન</th>
              <th rowspan="2" style="width:16%">વર્ગ</th>
              <th rowspan="2" style="width:26%">વિભાગ(જો કોઈ હોય તો)</th>
              <th colspan="2" style="width:38%">જથ્થો</th>
            </tr>
            <tr>
              <th style="width:20%">કોઈપણ એક સમયે</th>
              <th style="width:18%">મહિનામાં</th>
            </tr>
          </thead>
          <tbody>
            ${fwRowsHtml}
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<!-- PAGE 3 -->
<div class="fw-page">
  ${collectorHdr()}
  <table class="fw-p3-tbl" style="margin-top:16px">
    <tr>
      <td class="fw-p3-lbl">(૮) &nbsp;પરવાનાની માંગણીવાળું સ્થળ દારૂખાના ઉત્પાદનના કારખાના સાથે જોડાયેલ છે?</td>
      <td class="fw-p3-colon">:</td>
      <td class="fw-p3-val fw-bold">${factoryAttached ? esc(factoryAttached) : ''}</td>
    </tr>
    <tr>
      <td class="fw-p3-lbl">(૯) &nbsp;માંગણીવાળા સ્થળે અગાઉ પરવાનો આપવામાં આવેલ છે કે કેમ? જો હા તો</td>
      <td class="fw-p3-colon">:</td>
      <td class="fw-p3-val fw-bold">${hasPrevLicense ? esc(hasPrevLicense) : ''}</td>
    </tr>
    <tr>
      <td class="fw-p3-lbl" style="padding-left:28px">(૧) અગાઉનો પરવાનો નં.</td>
      <td class="fw-p3-colon">:</td>
      <td class="fw-p3-val fw-dotline fw-tc fw-bold fw-wrap">${esc(prevLicenseNo)}</td>
    </tr>
    <tr>
      <td class="fw-p3-lbl" style="padding-left:28px">(૨) અગાઉના પરવાનાનું નામ અને સરનામું</td>
      <td class="fw-p3-colon">:</td>
      <td class="fw-p3-val fw-tc fw-wrap">${prevNameAndAddrHtml}</td>
    </tr>
    <tr>
      <td class="fw-p3-lbl" style="padding-left:28px">(૩) પરવાનો રદ / રીન્યુ નહીં થવાનું કારણ</td>
      <td class="fw-p3-colon">:</td>
      <td class="fw-p3-val fw-dotline fw-tc fw-bold fw-wrap">${esc(prevCancelReason)}</td>
    </tr>
    <tr>
      <td class="fw-p3-lbl" style="padding-top:10px">(૧૦) પાછલા દસ વર્ષમાં અરજદારને ક્યારેય કોઈ ગુન્હો હેઠળ દોષિત ઠરાવેલ છે કે ફોજદારી કાર્યરીતિ અધિનિયમ ૧૯૭૩ ના પ્રકરણ-૮ હેઠળ બોન્ડ આપવા હુકમ થયેલ છે? જો હા તો વિગત આપવી.</td>
      <td class="fw-p3-colon" style="padding-top:10px">:</td>
      <td class="fw-p3-val" style="padding-top:10px">
        <div class="fw-dotline">&nbsp;</div>
        <div class="fw-dotline">&nbsp;</div>
      </td>
    </tr>
    <tr>
      <td class="fw-p3-lbl" style="padding-top:10px">(૧૧) (ક) પાછલા દસ વર્ષમાં અરજદારે એક્સપ્લોઝીવ એક્ટ ૧૮૮૪ હેઠળ કોઈ અન્ય પરવાનો ધારણ કરેલ હોય તો તેની વિગત</td>
      <td class="fw-p3-colon" style="padding-top:10px">:-</td>
      <td class="fw-p3-val fw-tc fw-wrap" style="padding-top:10px">${prevNameAndAddrHtml}</td>
    </tr>
    <tr>
      <td class="fw-p3-lbl" style="padding-left:34px">(ખ) કોઈ પરવાનો રદ/તાજો નહીં કરવામાં આવેલ?</td>
      <td class="fw-p3-colon">:-</td>
      <td class="fw-p3-val"><div class="fw-dotline">&nbsp;</div></td>
    </tr>
    <tr>
      <td class="fw-p3-lbl" style="padding-left:34px">(ગ) જો હા તો વિગતો આપવી</td>
      <td class="fw-p3-colon">:-</td>
      <td class="fw-p3-val"><div class="fw-dotline">&nbsp;</div></td>
    </tr>
    <tr>
      <td class="fw-p3-lbl" style="padding-top:10px">(૧૨) સૂચિત સુધારા/વધારાની કોઈ વિગત હોય તો તે</td>
      <td class="fw-p3-colon" style="padding-top:10px">:-</td>
      <td class="fw-p3-val" style="padding-top:10px"><div class="fw-dotline">&nbsp;</div></td>
    </tr>
  </table>

  ${sigFooter(taluka, appDateGu, 32)}

  <div class="fw-notes">
    <table>
      <tr>
        <td style="width:10%;font-weight:700">નોંધ:-</td>
        <td style="width:6%">(૧)</td>
        <td>જો કંપનીના નામે અરજી કરવામાં આવેલ હોય તો ડિરેક્ટરોના નામ સરનામા/ભાગીદારી પેઢી હોય તો ભાગીદારોના નામ સરનામા તથા સહીના નમુના અને કંપની / ભાગીદારી પેઢી /મંડળી વતી પરવાના સંબંધે પત્ર વ્યવહાર કરવા માટે અધિકૃત કરવામાં આવેલ વ્યક્તિનું નામ અને સહીનો નમુનો અલગ પત્રકમાં જણાવવી તે અરજી પત્ર સાથે જોડવું<br/>ઉપરોક્ત માહિતીમાં કોઈપણ ફેરફાર થયાની જાણ પરવાનો આપનાર/રીન્યુ કરનાર અધિકારીને તરત જ કરવાની રહેશે.</td>
      </tr>
      <tr>
        <td></td>
        <td>(૨)</td>
        <td>અરજદારે વ્યક્તિગત નામે પરવાનો માંગેલ હોય તો ઉંમરની વિગત જણાવવી</td>
      </tr>
      <tr>
        <td></td>
        <td>(૩)</td>
        <td>અરજીપત્ર સાથે સૂચિત વેચાણ/સંગ્રહ સ્થળનો સ્કેલમાપ મુજબનો સાઈટ પ્લાન રજૂ કરવો</td>
      </tr>
      <tr>
        <td></td>
        <td>(૧)</td>
        <td>(એપ્રોચ રોડ, આજુબાજુ આવેલ જમીનના હદ નિશાની અને સેફ્ટી ડિસ્ટન્સની વિગતો નકશામાં સ્પષ્ટ દર્શાવવી.)</td>
      </tr>
      <tr>
        <td></td>
        <td>(૨)</td>
        <td>અરજી પત્ર સાથે બાંધકામની વિગત દર્શાવતો નકશો રજૂ કરવો (બિલ્ડીંગનું માપ, વિદ્યુત વહનના પોઈન્ટની વિગત સાથે)</td>
      </tr>
    </table>
  </div>
</div>

<!-- PAGE 4 -->
<div class="fw-page">
  ${collectorHdr()}
  <div class="fw-title" style="margin:14px 0 10px 0">-: એકરાર :-</div>
  <p class="fw-intro" style="font-size:9.8pt;line-height:1.72">
    અમો અરજદાર અમારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આથી જણાવીએ છીએ કે, ઉપર અરજીમાં જણાવેલ તમામ વિગતો / હકીકત અમારી જાણ તથા માનવા મુજબ ખરી અને બરાબર છે. જો અરજીમાં જણાવેલ હકીકત ખોટી જણાય કે અમોએ જાણી બુઝીને ખોટી હકીકત / વિગત રજૂ કરેલ હોવાનું ધ્યાને આવે તો ખોટા દસ્તાવેજો રજૂ કરવા બદલ અમારી સામે કાયદેસરની કાર્યવાહી હાથ ધરી શકાશે. તેમજ ખોટી હકીકત રજૂ કરવી એ ફોજદારી ગુન્હો બને છે. તે હકીકત અમો સારી રીતે જાણીએ છીએ.
  </p>

  ${sigFooter(taluka, appDateGu, 18)}

  <div class="fw-title-sm" style="margin:36px 0 12px 0">
    આગ અકસ્માતની સાવચેતી માટે પરવાનાવાળા સ્થળ પર રાખવામાં આવેલ સાધનોની વિગત<br/>
    (ચેક લિસ્ટ મુદ્દા નંબર ૧૨)
  </div>

  <table class="fw-tbl">
    <thead>
      <tr>
        <th style="width:40%">સાધનોનું નામ</th>
        <th style="width:36%">ક્ષમતા / વિગત</th>
        <th style="width:24%">સાધનોની સંખ્યા</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="fw-tc">૧. ફાયર હોઝ રીલ (Fire Hose Reel) અને મોટર</td>
        <td class="fw-tc">પાણીનો છંટકાવ કરવા માટે પાઈપ સહિત</td>
        <td></td>
      </tr>
      <tr>
        <td class="fw-tc">૨. પાણીનાં ડ્રમ (Water Drum)</td>
        <td class="fw-tc">૨૦૦ લિટર ક્ષમતાવાળા</td>
        <td></td>
      </tr>
      <tr>
        <td class="fw-tc">૩. મોડ્યુલર ABC ડ્રાય કેમિકલ પાવડર ફાયર એક્સ્ટિંગ્વિશર</td>
        <td class="fw-tc">૫/૧૦ કિ.ગ્રા.</td>
        <td></td>
      </tr>
      <tr>
        <td class="fw-tc">૪. CO<sub>2</sub> પ્રકારનું ફાયર એક્સ્ટિંગ્વિશર</td>
        <td class="fw-tc">૪.૫ કિ.ગ્રા., BIS મંજૂર</td>
        <td></td>
      </tr>
      <tr>
        <td class="fw-tc">૫. ABC પ્રકારનું ફાયર એક્સ્ટિંગ્વિશર</td>
        <td class="fw-tc">૬ કિ.ગ્રા., BIS મંજૂર</td>
        <td></td>
      </tr>
      <tr>
        <td class="fw-tc">૬. રેતી ભરેલી લોખંડની ડોલ</td>
        <td class="fw-tc">આગ બુઝાવવા માટે</td>
        <td></td>
      </tr>
    </tbody>
  </table>

  ${sigFooter(taluka, appDateGu, 30)}
</div>

<!-- PAGE 5 -->
<div class="fw-page">
  ${collectorHdr()}
  <div class="fw-title" style="margin-top:8px">દારૂખાનાના વેચાણ/સંગ્રહ માટે લાયસન્સનું ચેકલીસ્ટ</div>
  <div class="fw-title-sub">(સર્કલ ઓફિસરે તપાસ કરી વિગતો ભરવી.)</div>

  <table class="fw-chk-tbl" style="margin-top:12px">
    <tr><td class="fw-chk-no">૧.</td><td class="fw-chk-lbl">અરજદારનું નામ</td><td class="fw-chk-col">:</td><td class="fw-chk-val fw-bold">${esc(name)}</td></tr>
    <tr><td class="fw-chk-no">૨.</td><td class="fw-chk-lbl">અરજદારની ઉંમર</td><td class="fw-chk-col">:</td><td class="fw-chk-val fw-bold">${esc(age)}</td></tr>
    <tr><td class="fw-chk-no">૩.</td><td class="fw-chk-lbl">(૧) ધંધાનું સરનામું</td><td class="fw-chk-col">:</td><td class="fw-chk-val fw-bold">${esc(fullBizAddr)}</td></tr>
    <tr><td></td><td class="fw-chk-lbl">(૨) રહેઠાણનું સરનામું</td><td class="fw-chk-col">:</td><td class="fw-chk-val fw-bold">${esc(currentAddress)}</td></tr>
    <tr><td class="fw-chk-no">૪.</td><td class="fw-chk-lbl">પ્લાનમાં જણાવ્યા મુજબની જગ્યા છે કે કેમ?<br/>સ્થળ જોવા બદલની સહી કરી પ્લાન પરત કરવો</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૫.</td><td class="fw-chk-lbl">જગ્યાની માલિકી કોની છે?<br/>ભાડુતી હોય તો મકાન માલિકની સંમતિ છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૬.</td><td class="fw-chk-lbl">કબજેદારમાં કોનું નામ ચાલે છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૭.</td><td class="fw-chk-lbl">ક્ષેત્રફળ કેટલા ચોરસ મીટર છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૮.</td><td class="fw-chk-lbl">ભાડાની જગ્યા હોય તો ભાડા કરાર કોના નામનો છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૯.</td><td class="fw-chk-lbl">જગ્યામાં આવવા જવા માટે પૂરતો રસ્તો છે કે કેમ?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૦.</td><td class="fw-chk-lbl">જગ્યાની ચતુ:સીમાની વિગત</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
  </table>
  <div style="margin:2px 0 8px 0;font-size:9.5pt">
    <div class="fw-bound-row"><span class="fw-bound-lbl">ઉત્તર :</span><span class="fw-bound-line"></span></div>
    <div class="fw-bound-row"><span class="fw-bound-lbl">દક્ષિણ :</span><span class="fw-bound-line"></span></div>
    <div class="fw-bound-row"><span class="fw-bound-lbl">પશ્ચિમ :</span><span class="fw-bound-line"></span></div>
    <div class="fw-bound-row"><span class="fw-bound-lbl">પૂર્વે :</span><span class="fw-bound-line"></span></div>
  </div>
  <table class="fw-chk-tbl">
    <tr><td class="fw-chk-no">૧૧.</td><td class="fw-chk-lbl">અરજદારની જગ્યા ઉપર બાંધકામ પાકું છે કે કાચું?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૨.</td><td class="fw-chk-lbl">બારી બારણાં કેટલાં છે?<br/>(ઇલેક્ટ્રિક વાયરીંગ કાચું છે કે પાકું?)</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૩.</td><td class="fw-chk-lbl">આજુબાજુ વાળાને વાંધો છે કે કેમ? તેમના જવાબો લેવા</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૪.</td><td class="fw-chk-lbl">સદરહુ વિસ્તાર રહેણાંકનો છે કે કેમ?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૫.</td><td class="fw-chk-lbl">અરજદાર હાલ શાનો ધંધો કરે છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૬.</td><td class="fw-chk-lbl">અરજદાર કેટલા પ્રમાણમાં દારૂખાનું વેચવા માંગે છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૭.</td><td class="fw-chk-lbl">સર્કલ ઓફિસરનો લાયસન્સ આપવા અંગે સ્પષ્ટ અભિપ્રાય</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૮.</td><td class="fw-chk-lbl">મામલતદારશ્રીનો લાયસન્સ આપવા અંગે સ્પષ્ટ અભિપ્રાય</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૯.</td><td class="fw-chk-lbl">સબ ડિવિઝનલ મેજીસ્ટ્રેટશ્રીનો અભિપ્રાય</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
  </table>
</div>

<!-- PAGE 6 -->
<div class="fw-page">
  ${collectorHdr()}
  <div class="fw-title" style="margin-top:8px">દારૂખાનાના વેચાણ/સંગ્રહ લાયસન્સનું ચેકલીસ્ટ :</div>
  <div class="fw-title-sub">(પો.સ.ઈ./પો.ઈ. એ તપાસ કરી વિગતો ભરવી)</div>

  <table class="fw-chk-tbl" style="margin-top:14px">
    <tr><td class="fw-chk-no">૧.</td><td class="fw-chk-lbl">અરજદારનું નામ</td><td class="fw-chk-col">:</td><td class="fw-chk-val fw-bold">${esc(name)}</td></tr>
    <tr><td class="fw-chk-no">૨.</td><td class="fw-chk-lbl">અરજદારની ઉંમર</td><td class="fw-chk-col">:</td><td class="fw-chk-val fw-bold">${esc(age)}</td></tr>
    <tr><td class="fw-chk-no">૩.</td><td class="fw-chk-lbl">(૧) ધંધાનું સરનામું</td><td class="fw-chk-col">:</td><td class="fw-chk-val fw-bold">${esc(fullBizAddr)}</td></tr>
    <tr><td></td><td class="fw-chk-lbl">(૨) રહેઠાણનું સરનામું</td><td class="fw-chk-col">:</td><td class="fw-chk-val fw-bold">${esc(currentAddress)}</td></tr>
    <tr><td class="fw-chk-no">૪.</td><td class="fw-chk-lbl">પ્લાનમાં જણાવ્યા મુજબની જગ્યા છે કે કેમ?<br/>સ્થળ જોવા બદલની સહી કરી પ્લાન પરત કરવો</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૫.</td><td class="fw-chk-lbl">(૧) દુકાનનું ક્ષેત્રફળ કેટલા ચોરસ મીટર છે</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td></td><td class="fw-chk-lbl">(૨) દુકાનની લંબાઈ અને પહોળાઈ</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૬.</td><td class="fw-chk-lbl">ભાડાની દુકાન હોય તો ભાડાની<br/>પહોંચ કોના નામની છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૭.</td><td class="fw-chk-lbl">દુકાન ભોયતળીએ આવેલ છે કે કેમ?<br/>તથા તેને સ્વતંત્ર દરવાજા છે કે કેમ?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૮.</td><td class="fw-chk-lbl">સદરહુ દુકાનની ૧૫ મીટરની અંદર<br/>બીજા કોઈ દુકાનદારને દારૂખાનાનું<br/>લાયસન્સ આપવામાં આવેલ છે કે કેમ?<br/>તથા ૧૫ મીટરની અંદર જલદી સળગી<br/>ઊઠે તેવા પદાર્થની દુકાન આવેલ છે કે કેમ?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૯.</td><td class="fw-chk-lbl">દિવાળીના તહેવારમાં આ દુકાનની<br/>૧૫ મીટરની અંદર બીજા કોઈ વેપારી<br/>દારૂખાનાનો ધંધો કરે છે કે કેમ?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૦.</td><td class="fw-chk-lbl">અરજદારની દુકાનની આજુબાજુ<br/>આવેલ દુકાનોની વિગતવાર માહિતી</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
  </table>
  <div style="margin:6px 0 0 0;font-size:9.5pt">
    <div class="fw-bound-row"><span class="fw-bound-lbl">ઉત્તરે :</span><span class="fw-bound-line"></span></div>
    <div class="fw-bound-row"><span class="fw-bound-lbl">દક્ષિણે :</span><span class="fw-bound-line"></span></div>
    <div class="fw-bound-row"><span class="fw-bound-lbl">પશ્ચિમે :</span><span class="fw-bound-line"></span></div>
    <div class="fw-bound-row"><span class="fw-bound-lbl">પૂર્વે :</span><span class="fw-bound-line"></span></div>
  </div>
</div>

<!-- PAGE 7 -->
<div class="fw-page">
  ${collectorHdr()}
  <table class="fw-chk-tbl" style="margin-top:14px">
    <tr>
      <td class="fw-chk-no">૧૧.</td>
      <td class="fw-chk-lbl">
        અરજદારની દુકાન પાકી છે કે કાચી?<br/>
        દુકાનની બનાવટ.<br/>
        <span style="display:inline-block;padding-left:22px;line-height:1.7">
          ૧. સિમેન્ટ કોંક્રીટની છે?<br/>
          ૨. લાકડાના પાટીયાની છે?<br/>
          ૩. પતરાની છે?<br/>
          ૪. ઈંટ ચૂના સિમેન્ટની છે?
        </span>
      </td>
      <td class="fw-chk-col">:</td>
      <td class="fw-chk-val"></td>
    </tr>
    <tr><td class="fw-chk-no">૧૨.</td><td class="fw-chk-lbl">દુકાનની છત શાની છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૩.</td><td class="fw-chk-lbl">લાકડાના માળીયા વગેરે દુકાનમાં છે કે કેમ?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૪.</td><td class="fw-chk-lbl">બારી બારણા કેટલા છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૫.</td><td class="fw-chk-lbl">આજુબાજુવાળાને વાંધો છે કે કેમ?<br/>તેમના જવાબો લેવા.</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૬.</td><td class="fw-chk-lbl">સદરહુ વિસ્તાર રહેણાંકનો છે કે બજારનો છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૭.</td><td class="fw-chk-lbl">અરજદાર હાલ શાનો ધંધો કરે છે?<br/>તથા તે દુકાનમાં દિવાળીની સીઝનમાં દારૂખાના સિવાય બીજો ધંધો કરવા માંગે છે કે કેમ?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૮.</td><td class="fw-chk-lbl">અરજદાર કેટલા પ્રમાણમાં દારૂખાનું<br/>રાખવા માંગે છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૧૯.</td><td class="fw-chk-lbl">અરજદારની ચાલચલગત કેવી છે?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૨૦.</td><td class="fw-chk-lbl">અન્ય વિગતો હોય તો જણાવવી?</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૨૧.</td><td class="fw-chk-lbl">પો.સ.ઈ./પો.ઈ.નો<br/>લાયસન્સ આપવા બાબતનો સ્પષ્ટ અભિપ્રાય</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૨૨.</td><td class="fw-chk-lbl">નાયબ પોલીસ અધિક્ષકશ્રીનો અભિપ્રાય</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
    <tr><td class="fw-chk-no">૨૩.</td><td class="fw-chk-lbl">પોલીસ અધિક્ષકશ્રીનો અભિપ્રાય</td><td class="fw-chk-col">:</td><td class="fw-chk-val"></td></tr>
  </table>
</div>

<!-- PAGE 8 -->
<div class="fw-page">
  <div class="fw-noc-title">
    દારૂખાના વેચાણ માટેનો કાયમી પરવાનો મેળવવા એક્સપ્લોઝીવ એક્ટ ૧૮૮૪ કલમ ૬ બીની જોગવાઈ મુજબ અરજી સાથે કોઈ ગુનામાં સંડોવણી ન હોવા બાબતે રજૂ કરવાના NOC મેળવવા માટે પો.ઈ.સાહેબશ્રીને રજૂ કરવાની અરજી.
  </div>
  <div style="font-size:9.8pt;line-height:1.7;margin:8px 0 12px 0">
    પ્રતિ<br/>
    પોલીસ ઇન્સપેક્ટર સાહેબશ્રી.<br/>
    ${valOrBlank(policeStationShort, 165)} <strong>પોલીસ સ્ટેશન</strong>
  </div>
  <p class="fw-intro" style="font-size:9.5pt">
    અમો અરજદાર નીચે બતાવેલ સરનામે રહીએ છીએ. અમો દારૂખાનાના વેચાણ માટેનો કાયમી પરવાનો મેળવવા માગીએ છીએ. અમોની અરજીની વિગત નીચે બતાવ્યા મુજબ છે. જે નિગાહે લઈ અમોને આ કામે આ સાથે સામેલ પરિશિષ્ટ-૨/૫૮- દારૂખાનાના વેચાણ માટે કાયમી પરવાનગી માંગણી અંગે અરજદારે રજૂ કરવાનો થતો ચારિત્ર્ય અંગેનો દાખલો કાઢી આપવા વિનંતી છે.
  </p>
  ${nocRequestTableHtml}
  <div class="fw-decl-hdr">સ્વઘોષણા</div>
  <p class="fw-decl-body">
    આથી હું નીચે સહી કરનાર ${valOrBlank(name, 145)}, આથી જાહેર કરીએ છીએ કે, અમોના ધ્વારા આપવામાં આવેલ માહિતી અને અરજી અનુસંધાને જોડેલ દસ્તાવેજ મારી જાણ અને માન્યતા મુજબ સાચા છે અને તેમાં કોઈ બાબત છુપાવેલ નથી.અને અમો આજ દિન સુધી કોઈપણ ગુનામાં સંડોવાયેલા નથી અને અમો જાણીએ છીએ તે મુજબ ખોટી માહિતી કે દસ્તાવેજ રજૂ કરવા એ કાયદા હેઠળ શિક્ષાને પાત્ર છે અને આવા સંજોગોમાં ખોટી માહિતી કે ખોટા દસ્તાવેજના આધારે મને મળેલ પ્રમાણપત્ર અને તેના આધારે મળેલા અન્ય તમામ પરવાના રદ થવાને પાત્ર છે અને આ અંગે મારો કોઈ હક કે દાવો રહેશે નહીં.
  </p>
  ${sigFooter(village, appDateGu, 14)}
</div>

<!-- PAGE 9 -->
<div class="fw-page">
  <div class="fw-dual-page">
    ${app2Copy('કચેરીની નકલ')}
    ${cutLine()}
    ${app2Copy('અરજદારની નકલ')}
  </div>
</div>

<!-- PAGE 10 -->
<div class="fw-page">
  <div class="fw-noc-title">
    દારૂખાના વેચાણ માટેનો કાયમી પરવાનો મેળવવા. એક્સપ્લોઝીવ એક્ટ ૧૮૮૪ કલમ ૬ બીની જોગવાઈ મુજબ અરજી સાથે રજૂ કરવાના સ્થાનિક સત્તામંડળના NOC મેળવવા માટે સ્થાનિક સત્તામંડળને રજૂ કરવાની અરજી.
  </div>
  <div style="font-size:9.8pt;line-height:1.7;margin:8px 0 12px 0">
    પ્રતિ<br/>
    તલાટી કમ મંત્રીશ્રી/ ચીફ ઓફીસર સાહેબશ્રી,<br/>
    ${blank(165)} (સ્થાનિક સત્તા મંડળનું નામ )
  </div>
  <p class="fw-intro" style="font-size:9.5pt">
    અમો અરજદાર નીચે બતાવેલ સરનામે રહીએ છીએ. અમો દારૂખાનાના વેચાણ માટેનો કાયમી પરવાનો મેળવવા માગીએ છીએ. અમોની અરજીની વિગત નીચે બતાવ્યા મુજબ છે. જે નિગાહે લઈ અમોને આ કામે આ સાથે સામેલ પરિશિષ્ટ-૩/૫૮- દારૂખાનાના વેચાણ માટે કાયમી પરવાનો આપવા અંગે સ્થાનિક સંસ્થાનું ‘ના વાંધા પ્રમાણપત્ર’ કાઢી આપવા વિનંતી છે.
  </p>
  ${nocRequestTableHtml}
  <div class="fw-decl-hdr">સ્વઘોષણા</div>
  <p class="fw-decl-body">
    આથી હું નીચે સહી કરનાર ${valOrBlank(name, 145)}, આથી જાહેર કરીએ છીએ કે, અમોના ધ્વારા આપવામાં આવેલ માહિતી અને અરજી અનુસંધાને જોડેલ દસ્તાવેજ મારી જાણ અને માન્યતા મુજબ સાચા છે અને તેમાં કોઈ બાબત છુપાવેલ નથી.. અમો ઉપર બતાવ્યા મુજબના સ્થળે અને અમારા જોખમે ફટાકડાનો કાયમી વેપાર કરવા માગીએ છીએ. તો અમોને આ બાબતે આપની કક્ષાએથી યોગ્ય ના વાંધા પ્રમાણપત્ર કાઢી આપવા વિનંતી છે. વધુમાં અમો જાણીએ છીએ તે મુજબ ખોટી માહિતી કે દસ્તાવેજ રજૂ કરવા એ કાયદા હેઠળ શિક્ષાને પાત્ર છે અને આવા સંજોગોમાં ખોટી માહિતી કે ખોટા દસ્તાવેજના આધારે મને મળેલ પ્રમાણપત્ર અને તેના આધારે મળેલા અન્ય તમામ પરવાના રદ થવાને પાત્ર છે અને આ અંગે મારો કોઈ હક કે દાવો રહેશે નહીં.
  </p>
  ${sigFooter(village, appDateGu, 14)}
</div>

<!-- PAGE 11 -->
<div class="fw-page">
  <div class="fw-dual-page">
    ${app3Copy('કચેરીની નકલ')}
    ${cutLine()}
    ${app3Copy('અરજદારની નકલ')}
  </div>
</div>

<!-- PAGE 12 -->
<div class="fw-page">
  ${collectorHdr()}
  <div class="fw-title" style="margin-top:10px">ચેકલીસ્ટ(મુદ્દા નં. ૫૮)</div>
  <div class="fw-title-sm">દારૂખાનાના વેચાણ માટે કાયમી પરવાનો મેળવવા બાબત<br/>(અરજદારે અરજી સાથે રજૂ કરવાનું રહેશે)</div>

  <table class="fw-tbl" style="margin-top:10px">
    <thead>
      <tr>
        <th style="width:9%">અ.નં.</th>
        <th style="width:62%">વિષય</th>
        <th style="width:16%">હા/ના/<br/>લાગુ પડતું<br/>નથી</th>
        <th style="width:13%">પાન<br/>નંબર</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="fw-tc">૧</td><td><div style="display:flex;justify-content:space-between"><span>અરજીપત્ર</span><span>(પરિશિષ્ટ-૧/૫૮)</span></div></td><td></td><td></td></tr>
      <tr><td class="fw-tc">૨</td><td>નિયત કોર્ટ ફી સ્ટેમ્પ લગાવેલ છે?</td><td></td><td></td></tr>
      <tr><td class="fw-tc">૩</td><td><div style="display:flex;justify-content:space-between"><span>ચારિત્ર્ય અંગે સ્થાનિક પોલીસનો દાખલો</span><span>(પરિશિષ્ટ-૨/૫૮)</span></div></td><td></td><td></td></tr>
      <tr><td class="fw-tc">૪</td><td><div style="display:flex;justify-content:space-between"><span>સ્થાનિક સંસ્થાનું “ના વાંધા પ્રમાણપત્ર”</span><span>(પરિશિષ્ટ-૩/૫૮)</span></div></td><td></td><td></td></tr>
      <tr><td class="fw-tc">૫</td><td>સ્ક્રુટીની ફીનું અસલ ચલણ</td><td></td><td></td></tr>
      <tr><td class="fw-tc">૬</td><td>ઉંમરના પુરાવાની પ્રમાણિત નકલ</td><td></td><td></td></tr>
      <tr><td class="fw-tc">૭</td><td>રહેઠાણના પુરાવાની પ્રમાણિત નકલ</td><td></td><td></td></tr>
      <tr><td class="fw-tc">૮</td><td>ધંધાના સ્થળની માલિકીનો પુરાવો</td><td></td><td></td></tr>
      <tr><td class="fw-tc">૯</td><td>ભાડાની જગ્યા હોય તો ભાડા કરારની પ્રમાણિત નકલ</td><td></td><td></td></tr>
      <tr><td class="fw-tc">૧૦</td><td>ધંધાની જગ્યાનો સ્થળસ્થિતિનો માપ સાથેનો નકશો (ત્રણ નકલમાં)</td><td></td><td></td></tr>
      <tr><td class="fw-tc">૧૧</td><td>શોપ એન્ડ એસ્ટાબ્લીશમેન્ટ એક્ટ મુજબનું સ્થાનિક સંસ્થાનું લાયસન્સ</td><td></td><td></td></tr>
      <tr><td class="fw-tc">૧૨</td><td>આગ/અકસ્માત સામે સાવચેતીના રાખેલ સાધનોની વિગત</td><td></td><td></td></tr>
      <tr><td class="fw-tc">૧૩</td><td>બાર-કોડ સ્ટીકર લગાવેલ છે?</td><td></td><td></td></tr>
    </tbody>
  </table>

  ${sigFooter('', '', 28)}

  <div class="fw-p12-note">
    <strong>નોંધ :</strong> ચેકલીસ્ટના કોલમ નં.૩ માં “હા/ના અથવા લાગુ પડતું નથી” તેમ સ્પષ્ટ દર્શાવવું. આ પૈકીનો એક પણ મુદ્દાની પૂર્તતા બાકી હશે તો અરજીપત્ર સ્વીકારવામાં આવશે નહીં જેની ખાસ નોંધ લેવી.
  </div>

  <div class="fw-janseva">
    <div>અરજી પત્ર સ્વીકાર્યું</div>
    <div style="margin-top:26px">${blank(210)}</div>
    <div>જન સેવા કેન્દ્ર પરના<br/>કર્મચારીની સહી / નામ / સિક્કો / તારીખ</div>
  </div>
</div>

<!-- PAGE 13 -->
<div class="fw-page">
  <div class="fw-title" style="font-size:13pt;margin:6px 0 10px 0">પંચકયાસ</div>
  <div class="fw-panch-hdr">
    <span></span>
    <span>નામ</span>
    <span>ઉંમર</span>
    <span>રહે.</span>
    <span>ધંધો</span>
  </div>
  <div class="fw-panch-row"><span>(૧)</span><span></span></div>
  <div class="fw-panch-row"><span>(૨)</span><span></span></div>

  <p class="fw-panch-body">
    આજ રોજ અમો રેવન્યુ તલાટી/ સર્કલ અધિકારી ${blank(105)} ની રૂબરૂમાં હાજર રહી પુછવાથી જણાવીએ છીએ કે શ્રી ${valOrBlank(name, 140)} રહે. ${valOrBlank(currentAddress, 210)} નાઓએ કાયમી દારૂખાનું વેચાણ કરવા પરવાનગી મેળવવા અરજી કરેલ છે જે કામે પંચનામું કરવા પંચો તરીકે રહેવા સ્વ ખુશી દર્શાવી લખાવીએ છીએ કે. તેઓની માંગણીવાળી જગ્યાની ચતુ:સીમા નીચે મુજબ છે.
  </p>

  <div class="fw-panch-bound">
    <div>ઉત્તર – &nbsp; <span class="fw-panch-bound-line"></span></div>
    <div>દક્ષિણ – <span class="fw-panch-bound-line"></span></div>
    <div>પશ્ચિમ – <span class="fw-panch-bound-line"></span></div>
    <div>પૂર્વે – &nbsp;&nbsp; <span class="fw-panch-bound-line"></span></div>
  </div>

  <p class="fw-panch-body">
    તેઓની જગ્યા/દુકાન કે જ્યાં વેપાર કરવા માંગે છે તેનું નામ ${valOrBlank(firmName, 115)}, સરનામું ${valOrBlank(fullBizAddr, 210)} સ્થળે આવેલ છે. તે જગ્યા ઉપરના ચતુર્દિશા વચ્ચે આવેલ છે. સદર જગ્યાના પ્લાન મુજબની જગ્યા છે/ નથી. સદર જગ્યાની માલિકી ${blank(150)} ની છે. અને કબજેદારમાં ${blank(190)} નામો ચાલે છે. દુકાનનો એરીયા આશરે ${blank(75)} ચો.મી. છે. સદર જગ્યા ભાડા કરારની છે/ નથી. ભાડા કરાર ${blank(175)} ના નામે કરેલ છે. જગ્યા ઉપરનું બાંધકામ કાચુ/ પાકુ છે. તેમજ ${blank(35)} બારી તથા ${blank(35)} બારણાં આવેલ છે. દારૂખાનાના વેચાણના કામે આજુબાજુ વાળાને વાંધો છે/ નથી. સદર જગ્યાનો વિસ્તાર રહેણાંકનો છે/નથી. અરજદારશ્રી હાલ ${blank(105)} નો ધંધો કરે છે. તેઓ ${blank(90)} ના પ્રમાણમાં દારૂખાનું વેચાણ કરવા માંગે છે. જગ્યાના સ્થળે ફાયર સેફ્ટીના કામે અગ્ની શામક યંત્રની સગવડ છે/ નથી તથા રેતી ભરેલી ડોલની સગવડ રાખવામાં આવેલ છે/નથી.
  </p>

  <p class="fw-panch-body">
    ઉપર મુજબનો જવાબ અમારા લખાવ્યા મુજબનો સાચો અને ખરો છે જે અમોએ કોઈપણ જાતના દબાણમાં કે ધાક-ધમકીમાં આવ્યા સિવાય લખાવેલ છે જે અમોએ વાંચી/ સાંભળી તે બદલ અમોએ નીચે સહી કરેલ છે.
  </p>

  <div class="fw-panch-foot">
    <div style="width:65%">
      <div>સ્થળ ::- ${blank(120)}</div>
      <div>તારીખ ::- ${blank(110)}</div>
      <div>પંચ ૧ ${blank(235)}</div>
      <div>પંચ ૨ ${blank(235)}</div>
    </div>
    <div style="width:28%;text-align:center;font-weight:700">રૂબરૂ</div>
  </div>
</div>

<!-- PAGE 14 -->
<div class="fw-page">
  <div class="fw-dual-page" style="min-height:262mm;justify-content:space-around">
    ${challanBlock()}
    ${cutLine()}
    ${challanBlock()}
  </div>
</div>

<!-- PAGE 15 -->
<div class="fw-page">
  <div class="fw-dual-page" style="min-height:262mm;justify-content:space-around">
    ${challanBlock()}
    ${cutLine()}
    ${challanBlock()}
  </div>
</div>

<!-- PAGE 16 -->
<div class="fw-page">
  <div class="fw-jawab-title">
    ભારત સરકારશ્રીના તારીખ ૧૬-૦૫-૨૦૨૫ના પત્ર નંબર એક્સપ્લોઝીવ/જનરલથી ઘડવામાં આવેલ એસ ઓ પી અન્વયે તથા ગૃહ વિભાગ, ગાંધીનગરના તારીખ ૯-૯-૨૦૨૫ થી મળેલ ચેકલીસ્ટની વિગતોની ખરાઈ બદલનો કાયમી ફટાકડા પરવાનેદારનો જવાબ
  </div>

  <p class="fw-intro" style="font-size:9.5pt;line-height:1.58">
    આથી હું નીચે સહી કરનાર ${valOrBlank(name, 145)} આજ રોજ મારી પરવાનામાં બતાવ્યા મુજબની જગ્યા પર હાજર રહી અમારો કાયમી ફટાકડા પરવાનો નંબર ${valOrBlank(prevLicenseNo, 145)} રીન્યુ કરવા/ નવીન કાયમી પરવાના માટે સંબંધે મારો જવાબ લખાવું છું કે ...
  </p>

  <div class="fw-jawab-list">
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૧)</div><div class="fw-jawab-body">અમોને કાયમી ફટાકડા પરવાનો નંબર ${valOrBlank(prevLicenseNo, 165)} થી આપવામાં આવેલ છે. /નવીન અરજી કરેલ છે.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૨)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાનું સ્થળ ${valOrBlank(shopPlaceDetails, 130)} દર્શાવેલ છે.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૩)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનો ની દુકાનનું માપ ${blank(95)} ચોરસ મીટર છે.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૪)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાન ભોંયતળીયાએ આવેલ ઈંટ સિમેન્ટથી ચણતર વાળી પાકી દુકાન છે. ફટાકડા વેચાણ બાદ વધતા ફટાકડા સ્ટોરેજ માટે લોખંડ ના ઘોડા, લોખંડની પેટીઓમાં ફટાકડા નો સંગ્રહ કરીએ છીએ અને તે પરવાનાવાળી દુકાનમાં જ રાખીએ છીએ. તે સિવાય અન્ય કોઈ જગ્યાએ અમે ફટાકડા નો સંગ્રહ કરીશું નહિ.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૫)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનની ઉપર રહેણાંકના કોઈ મકાન આવેલ નથી.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૬)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનની પાછળ કે આજુબાજુ માં ૨૫ મીટરના ક્ષેત્રફળમાં કોઈ રહેણાંકના મકાનો આવેલ નથી.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૭)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનમાં કોઈ પ્રસંગે આગ લાગે તેવા કિસ્સામાં પાણી ઉતારવા માટેની અને પાણી છાંટવા માટે ઉપયોગી પાઈપ ફિટીંગ ની વ્યવસ્થા કરેલ છે. આ માટે પાણી Fire Hose reel ઇન્સ્ટોલ કરેલ છે. અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનની અંદરના ભાગે Water Drum Of 200 Liters Capacity ની ${blank(70)} નંગ મુકેલ છે. તેના ફોટોગ્રાફ સ્વેચ્છાએ રજૂ કરું છું.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૮)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનની અંદરના ભાગે Modular ABC Dry chemical powder type fire extinguishers ની 10/5 કે.જી ની ${blank(70)} નંગ બોટલ, CO2 type fire extinguishers pf 4.5 kg capacity (BIS approved)ની ${blank(70)} નંગ બોટલ, અને ABC type fire extinguishers of 6 kg capacity (BIS approved) ની ${blank(70)} નંગ બોટલ ઇન્સ્ટોલ કરેલ છે, જેની હવે પછીની રીન્યુ તારીખ ${blank(85)} છે. તેના ફોટોગ્રાફ સ્વેચ્છાએ રજૂ કરું છું.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૯)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનની પ્રવેશ દ્વારના ભાગે રેતી ભરેલી લોખંડ ની બે ડોલ મુકેલ છે. તેના ફોટોગ્રાફ સ્વેચ્છાએ રજૂ કરું છું.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૧૦)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનમાં પ્રવેશવાના તથા બહાર નીકળવાના એમ બે દરવાજા મુકવામાં આવેલ છે. જેમાં બહાર નીકળવાના દરવાજા પાસે "" બહાર નીકળવાનો માર્ગ "" તે રીતે બોર્ડ લગાવવામાં આવેલ છે. તેના ફોટોગ્રાફ સ્વેચ્છાએ રજૂ કરું છું. અમો અમારી દુકાનમાં એક સાથે ચાર કે તેથી વધુ ગ્રાહકોને ફટાકડા ખરીદવા પ્રવેશ આપીશું નહિ.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૧૧)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનની અંદરના ભાગે "" ધુમ્રપાન ઉપર પ્રતિબંધ છે ""તે મુજબ નું બોર્ડ લગાવેલ છે.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૧૨)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનમાં જ ફટાકડાનું વેચાણ કરવામાં આવે છે. તે સિવાય અન્ય દુકાનમાં કે અન્ય સ્થળે આ પરવાના નો ઉપયોગ કરીને ફટાકડા નું વેચાણ અમો કરતા નથી. અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનમાં જ અમો ફટાકડા નો સંગ્રહ કરીએ છીએ. જેમાં દુકાનની અંદર જ પાછળના ભાગે અમો ફટાકડા નો સંગ્રહ કરીએ છીએ. ફટાકડા સંગ્રહ અને ફટાકડા વેચાણ બંને વચ્ચે ૩ મીટર નું અંતર રાખેલ છે. આ સિવાય બીજા કોઈ સ્થળે અમો ફટાકડાનો સંગ્રહ કરતા નથી.</div></div>
  </div>
</div>

<!-- PAGE 17 -->
<div class="fw-page">
  <div class="fw-jawab-list" style="margin-top:8px">
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૧૩)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનની બરોબર અડીને જ અન્ય દુકાનો આવેલ છે. અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનની ઉપર કે અડીને કોઈ સીડી કે લિફ્ટ આવેલ નથી.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૧૪)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનનું ઇલેક્ટ્રિક ફિટીંગ પાઈપ ફિટીંગ ની અંદર કરેલ છે. જેમાં અચાનક કોઈ સ્પાર્ક કે અન્ય ખામી ના થાય તે મુજબ ઇલેક્ટ્રિક ફિટીંગ કરેલ છે.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૧૫)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનની આજુબાજુ માં ૫૦ મીટર નજીકમાં કોઈ સુરક્ષિત કાર્ય સ્થળ આવેલ નથી. અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનની અંદર અમો ફટાકડા સિવાય બીજી કોઈ પણ ચીજ વસ્તુનું વેચાણ કરતા નથી. અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનથી ૧૫ મીટર નજીકમાં કોઈ રેડિયો,સેલફોન,રેડિયો ફ્રિકવન્સી સંબંધિત ઉપકરણ જેવી સંદેશાવ્યવહાર પ્રણાલી આવેલ નથી. અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનની આજુબાજુ ૧૫ મીટરના ક્ષેત્રફળ જગ્યામાં અન્ય કોઈ ફટાકડાની દુકાન આવેલ નથી.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૧૬)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનમાં 18 વરસ થી ઓછી ઉંમરના કોઈ કર્મચારી રાખેલ નથી કે માનસિક કે શારીરિક અસ્વસ્થ કર્મચારી રાખેલ નથી કે નશાકીય પદાર્થનું સેવન કરતા કોઈ કર્મચારી રાખેલ નથી.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૧૭)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ ફટાકડા વેચાણ પરવાના, માટે ફટાકડા વેચાણ માટે અમો, સરકારશ્રીએ પરવાનો આપેલ ફેક્ટરી / કંપની પાસેથી જ ખરીદી કરીએ છીએ. તે સિવાય અન્ય કોઈ પાસેથી અમો ફટાકડા ખરીદતા નથી. ફટાકડા ખરીદી અંગેના પાકા બિલો અમો મેળવીએ છીએ. ફટાકડા ખરીદ અને વેચાણ અંગેની વિગત દર્શાવતી સ્ટોક બુક અમો નિભાવીએ છીએ. જેની વિગતો અમો નિયમ નમુના નં ફોર્મ RE-૨ તથા RE-૩ માં રાખીએ છીએ.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૧૮)</div><div class="fw-jawab-body">ક્લોરેટ અને સેફ્ટી ફ્યુઝ ધરાવતા ફટાકડા અમો વેચાણ કરતા નથી. જો ક્લોરેટ , સેફ્ટી ફ્યુઝ વાળા ફટાકડા અમારી પાસે હોય તો તેવા સ્ટોક ને અમો અન્ય ફટાકડા થી અલગ રીતે દૂર રાખીએ છીએ. અમો અમારી દુકાનમાં ૧૨૫DB(AI) કે ૧૪૫ DB(PK) કે તેથી વધુ અવાજ કરતા ફટાકડા રાખતા નથી. અમો અમારા ફટાકડા વેચવાની દુકાનની આજુબાજુ ૧૨૫DB(AI) કે ૧૪૫ DB(PK) કે તેથી વધુ અવાજ કરતા ફટાકડા કે અન્ય કોઈપણ પ્રકારના ફટાકડા ફોડીને ફોડવા દેતા નથી. તે માટેની કાળજી રાખીએ છીએ.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૧૯)</div><div class="fw-jawab-body">અમોને આપવામાં આવેલ પરવાનાવાળી દુકાનમાં આકસ્મિક કોઈ બનાવ બને અને તેના કારણે કોઈ જાહેર જાનહાની કે માલ મિલકતની હાની થાય તો તેની સ્વૈચ્છિક જવાબદારી અમો સ્વીકારીએ છીએ</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૨૦)</div><div class="fw-jawab-body">${blank(130)} કે જેઓ દુકાનમાં ${blank(120)} તરીકે કામ કરે છે, તેઓને આગ લાગવાની ઘટના સમયે ફાયર ઇક્વિપમેન્ટનો ઉપયોગ કરવાની જાણકારી છે.</div></div>
    <div class="fw-jawab-row"><div class="fw-jawab-no">(૨૧)</div><div class="fw-jawab-body">અમો અમારી દુકાન ની આજુબાજુ કોઈ આકસ્મિક બનાવ ના બને તેની સાવચેતી રાખવા માટે ઇલાયદા સુરક્ષા ગાર્ડ ગોઠવનાર છીએ.</div></div>
  </div>

  <p class="fw-panch-body" style="margin-top:16px">
    ઉપર મુજબનો અમારો જવાબ અમોએ જાતે લખાવેલ છે. આ જવાબ અમોને મોટેથી બોલીને વાંચી સંભળાવેલ છે. આ જવાબમાં લખેલ તમામ વિગતો અમારા લખાવ્યા મુજબની હોવાની ખાતરી થવાથી કોઈપણ જાતના દાબ,દબાણ વગર સ્વેચ્છાએ અમોએ નીચે સહી કરેલ છે.
  </p>

  <div class="fw-jawab-foot">
    <div>
      <div>સ્થળ:- ${blank(105)}</div>
      <div>તારીખ:- ${blank(100)}</div>
    </div>
    <div style="font-weight:700;padding-right:34px">રૂબરૂ</div>
  </div>
</div>
`;
}
