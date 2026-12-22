import { clean, esc } from '../../shared/helpers.js';

const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
const EN_TO_GU = (s) => String(s ?? '').replace(/\d/g, (ch) => GU_DIGITS[Number(ch)]);

function formatDateGu(v) {
  const s = clean(v);
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-');
    return EN_TO_GU(`${d}/${m}/${y}`);
  }
  return EN_TO_GU(s);
}

export default function renderTemporaryFireworksLicense(d = {}) {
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

  const appDateRaw = clean(d.date);
  const appDateGu = formatDateGu(appDateRaw);
  const challanYearGu = /^\d{4}-\d{2}-\d{2}$/.test(appDateRaw)
    ? EN_TO_GU(appDateRaw.slice(0, 4))
    : '';

  const blank = (minW = 90) => `<span class="tf-blank" style="min-width:${minW}px"></span>`;
  const valOrBlank = (v, minW = 90, bold = true) =>
    v
      ? `<span class="tf-val${bold ? ' tf-bold' : ''}">${esc(v)}</span>`
      : blank(minW);
  const lineValOrBlank = (v, minW = 140) =>
    v
      ? `<span class="tf-dotfill tf-bold">${esc(v)}</span>`
      : `<span class="tf-dotfill" style="min-width:${minW}px">&nbsp;</span>`;

  const collectorHdr = () =>
    `<div class="tf-collector">કલેકટર કચેરી, ${valOrBlank(district, 75, true)}</div>`;

  const fullBizAddr = (() => {
    const parts = [];
    if (shopPlaceDetails) parts.push(shopPlaceDetails);
    if (village) parts.push(`ગામ ${village}`);
    if (taluka) parts.push(`તા. ${taluka}`);
    if (district) parts.push(`જી. ${district}`);
    return parts.join(', ');
  })();

  const prevNameAndAddrHtml = (() => {
    if (!showPrev || (!prevFirmName && !prevBusinessAddress)) {
      return `${lineValOrBlank('', 210)}<br/>${lineValOrBlank('', 210)}`;
    }
    return `${prevFirmName ? `<div class="tf-dotline tf-bold">${esc(prevFirmName)}</div>` : ''}${prevBusinessAddress ? `<div class="tf-dotline tf-bold">${esc(prevBusinessAddress)}</div>` : ''}`;
  })();

  const sigFooter = (placeText, dateText, alignRightGap = 24) => `
    <div class="tf-sig-footer" style="margin-top:${alignRightGap}px">
      <div class="tf-sig-left">
        <div>સ્થળ : ${placeText ? `<strong class="tf-val">${esc(placeText)}</strong>` : blank(110)}</div>
        <div>તારીખ : ${dateText ? `<strong class="tf-val">${esc(dateText)}</strong>` : blank(105)}</div>
      </div>
      <div class="tf-sig-right">
        <div class="tf-sig-space"></div>
        <div class="tf-sig-name">(${name ? esc(name) : '<span class="tf-blank" style="min-width:160px"></span>'})</div>
      </div>
    </div>`;

  const nocRequestTableHtml = `
    <table class="tf-tbl tf-noc-tbl">
      <thead>
        <tr>
          <th style="width:9%">ક્રમ</th>
          <th style="width:36%">બાબત</th>
          <th style="width:55%">વિગત</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="tf-tc">૧.</td>
          <td>અરજદારનું નામ</td>
          <td class="tf-bold tf-wrap">${esc(name)}</td>
        </tr>
        <tr>
          <td class="tf-tc">૨.</td>
          <td>અરજદારનું કાયમી સરનામું</td>
          <td class="tf-bold tf-wrap">${esc(currentAddress)}</td>
        </tr>
        <tr>
          <td class="tf-tc">૩.</td>
          <td>અરજદારની ઉંમર</td>
          <td class="tf-bold">${esc(age)}</td>
        </tr>
        <tr>
          <td class="tf-tc">૪.</td>
          <td>અરજદારનો મોબાઈલ નંબર</td>
          <td class="tf-bold">${esc(mobile)}</td>
        </tr>
        <tr>
          <td class="tf-tc">૫.</td>
          <td>જે નામે ધંધો કરવાનો છે તે પેઢીનું નામ</td>
          <td class="tf-bold tf-wrap">${esc(firmName)}</td>
        </tr>
        <tr>
          <td class="tf-tc">૬.</td>
          <td>ધંધાનું સરનામુ</td>
          <td class="tf-bold tf-wrap" style="line-height:1.55">
            જી. ${esc(district)}<br/>
            તા. ${esc(taluka)}<br/>
            ગામ ${esc(village)}<br/>
            સ્થળની વિગત ${esc(shopPlaceDetails)}
          </td>
        </tr>
      </tbody>
    </table>`;

  const cutLine = () => `
    <div class="tf-cut">
      <span class="tf-cut-line"></span>
      <span class="tf-cut-lbl">અહીંથી કાપવું</span>
      <span class="tf-cut-line"></span>
    </div>`;

  const app2Copy = (copyLabel) => `
    <div class="tf-cert-half">
      <div class="tf-cert-top">
        <div class="tf-collector">કલેકટર કચેરી, ${valOrBlank(district, 75, true)}</div>
        <div class="tf-copy-tag">${copyLabel}</div>
      </div>
      <div class="tf-title-sm">પરિશિષ્ટ :- ૨/૫૬</div>
      <div class="tf-title-sm tf-underline">દારૂખાનાના વેચાણ માટે હંગામી પરવાનાની માંગણી અંગે અરજદારે રજૂ કરવાનો<br/>થતો ચારિત્ર્ય અંગેનો દાખલો</div>
      <p class="tf-cert-body">
        આથી દાખલો આપવામાં આવે છે કે, શ્રી ${valOrBlank(name, 145)} રહે. ${valOrBlank(currentAddress, 185)} તા. ${valOrBlank(taluka, 65)} જિ. ${valOrBlank(district, 65)}ની સામે અત્રેના પોલીસ સ્ટેશનના રેકર્ડથી ખાત્રી કરતાં તેઓ સામે કોઈ ગુનો નોંધાયેલ નથી કે કોઈ ગુનામાં તેઓને કોઈ સજા કે દંડ થયેલ નથી. તેઓની ચાલચલગત સારી છે. તેઓને દારૂખાનાના વેચાણ માટે હંગામી પરવાનો આપવામાં વાંધા સરખું નથી.
      </p>
      <div class="tf-cert-footer-seal">
        <div class="tf-cert-dp">
          <div>સ્થળ &nbsp;&nbsp;&nbsp;: ${blank(100)}</div>
          <div>તારીખ &nbsp;: ${blank(100)}</div>
        </div>
        <div class="tf-seal-circle">પો.સ્ટે.નું<br/>સીલ</div>
        <div class="tf-cert-stamp">( પો.ઈ.સહી | સિક્કો )</div>
      </div>
    </div>`;

  const app3Copy = (copyLabel) => `
    <div class="tf-cert-half">
      <div class="tf-cert-top">
        <div class="tf-collector">કલેકટર કચેરી, ${valOrBlank(district, 75, true)}</div>
        <div class="tf-copy-tag">${copyLabel}</div>
      </div>
      <div class="tf-title-sm">પરિશિષ્ટ :- ૩/૫૬</div>
      <div class="tf-title-sm tf-underline">દારૂખાનાના વેચાણ માટે હંગામી પરવાનો આપવા અંગે સ્થાનિક સંસ્થાનું<br/>‘ના વાંધા પ્રમાણપત્ર’</div>
      <p class="tf-cert-body">
        આથી પ્રમાણપત્ર આપવામાં આવે છે કે શ્રી ${valOrBlank(name, 145)} રહે. ${valOrBlank(currentAddress, 185)} તા. ${valOrBlank(taluka, 65)} જિ. ${valOrBlank(district, 65)} ને ${valOrBlank(shopPlaceDetails, 120)} સ્થળે દારૂખાનાના વેચાણ માટે હંગામી પરવાનો આપવામાં આવે તો અત્રેની નગરપાલિકા/ગ્રામ પંચાયતને કોઈ પણ પ્રકારનો વાંધો નથી.
      </p>
      <div class="tf-cert-footer-seal">
        <div class="tf-cert-dp">
          <div>સ્થળ &nbsp;&nbsp;&nbsp;: ${blank(100)}</div>
          <div>તારીખ &nbsp;: ${blank(100)}</div>
        </div>
        <div class="tf-seal-circle">સીલ</div>
        <div class="tf-cert-stamp">સહી અને સિક્કો</div>
      </div>
    </div>`;

  const challanBlock = () => `
    <div class="tf-challan">
      <div class="tf-ch-no">ચલણ નં. ${blank(115)} / ${challanYearGu ? esc(challanYearGu) : `૨૦${blank(24)}`}</div>
      <div class="tf-ch-title">${valOrBlank(district, 65, true)} જિલ્લા ખાતેની તિજોરી/પેટા તિજોરી/સ્ટેટ/રિઝર્વ બેંક ઓફ ઈન્ડિયામાં ભરેલી રોકડ રકમનું ચલણ</div>
      <table class="tf-ch-tbl">
        <tr>
          <th colspan="2" style="width:66%">નાણાં મોકલનારને ભરવાનું</th>
          <th style="width:34%">ખાતાના અમલદારે કે તિજોરીએ ભરવાનું</th>
        </tr>
        <tr>
          <td style="width:22%;font-size:8.6pt;line-height:1.35">જેના તરફથી નાણાં ભરવામાં આવ્યા હોય તે વ્યક્તિનું નામ (અથવા હોદ્દો) અને સરનામું</td>
          <td class="tf-bold tf-wrap" style="width:44%;font-size:9.2pt;vertical-align:top;line-height:1.4">
            ${name ? esc(name) : ''}${name && currentAddress ? '<br/>' : ''}${esc(currentAddress)}
          </td>
          <td style="padding:0;vertical-align:top">
            <div class="tf-ch-right-box">
              <div class="tf-ch-head">હિસાબનું સદર - OAS0070</div>
              <div class="tf-ch-sub">મંજૂર કર્યું</div>
              <div class="tf-ch-sub-end">મંજૂર કરનાર અધિકારીની સહી</div>
            </div>
          </td>
        </tr>
        <tr>
          <td colspan="2" style="padding:0;vertical-align:top">
            <table class="tf-ch-inner">
              <tr>
                <td style="width:76%;font-size:8.6pt">મોકલેલા ભરણની પૂરેપૂરી વિગત અને તે અંગેના હુકમ (કોઈ હોય તો)</td>
                <td class="tf-tc tf-bold" style="width:24%;font-size:8.8pt">રકમ</td>
              </tr>
              <tr>
                <td style="height:26mm;vertical-align:top;padding-top:8px;line-height:1.85">
                  ૧. હંગામી પરવાનાની ફી<br/>
                  ૨. સ્કુટીની પ્રોસેસિંગ ફી
                </td>
                <td class="tf-tc tf-bold" style="vertical-align:top;padding-top:8px;line-height:1.85">
                  ૬૦૦/-<br/>
                  ૩૦૦/-
                </td>
              </tr>
              <tr>
                <td class="tf-tr tf-bold" style="padding-right:10px">કુલ</td>
                <td class="tf-tc tf-bold">૯૦૦/-</td>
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
      <div class="tf-ch-meta">
        <div>રૂ. <strong>૯૦૦/-</strong></div>
        <div>પૈ. ${blank(40)}</div>
        <div>મળ્યા</div>
        <div>તારીખ:- ${blank(65)}</div>
      </div>
      <div class="tf-ch-words">(શબ્દોમાં) <strong>નવસો રૂપિયા પુરા</strong></div>
      <div class="tf-ch-signs">
        <span>ખજાનચી</span>
        <span>હિસાબનીશ</span>
        <span>તિજોરી અધિકારી/એજન્ટ</span>
      </div>
    </div>`;

  return `
<style>
  @page { size: A4 portrait; margin: 11mm 12mm 11mm 12mm; }
  .tf-page {
    font-size: 9.8pt;
    line-height: 1.48;
    color: #000;
    page-break-after: always;
    break-after: page;
  }
  .tf-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .tf-p2-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 4px;
  }
  .tf-collector {
    font-size: 9.6pt;
    font-weight: 700;
    margin-bottom: 8px;
  }
  .tf-stamp-box {
    border: 1px solid #000;
    width: 96px;
    padding: 6px 5px;
    text-align: center;
    font-size: 8.6pt;
    line-height: 1.35;
  }
  .tf-p2-head-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 6px;
  }
  .tf-p2-head-spacer {
    width: 35mm;
    flex-shrink: 0;
  }
  .tf-p2-titles {
    flex: 1;
    text-align: center;
    padding-top: 4px;
  }
  .tf-photo-box {
    width: 35mm;
    height: 45mm;
    border: 1px solid #000;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 5px;
    font-size: 8.5pt;
    line-height: 1.35;
    flex-shrink: 0;
  }
  .tf-title {
    text-align: center;
    font-size: 11.8pt;
    font-weight: 700;
    margin: 0 0 2px 0;
  }
  .tf-title-sub {
    text-align: center;
    font-size: 11.2pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 0 0 12px 0;
  }
  .tf-title-sm {
    text-align: center;
    font-size: 10.6pt;
    font-weight: 700;
    margin: 0 0 4px 0;
    line-height: 1.38;
  }
  .tf-underline {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .tf-bold { font-weight: 700; }
  .tf-tc { text-align: center; }
  .tf-tr { text-align: right; }
  .tf-wrap { overflow-wrap: anywhere; word-break: break-word; }
  .tf-blank {
    display: inline-block;
    border-bottom: 1px dotted #000;
    height: 0.92em;
    vertical-align: baseline;
  }
  .tf-val {
    border-bottom: 1px dotted #000;
    padding: 0 3px;
    overflow-wrap: anywhere;
  }
  .tf-dotfill {
    display: inline-block;
    border-bottom: 1px dotted #000;
    min-width: 140px;
    padding: 0 4px;
    vertical-align: baseline;
    overflow-wrap: anywhere;
  }
  .tf-dotline {
    border-bottom: 1px dotted #000;
    padding: 1px 4px;
    overflow-wrap: anywhere;
  }
  .tf-p1-info {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0 14px 0;
    font-size: 9.8pt;
  }
  .tf-p1-info td {
    padding: 3px 4px;
    vertical-align: top;
  }
  .tf-p1-timeline {
    width: 68%;
    border-collapse: collapse;
    margin: 0;
    font-size: 9.6pt;
  }
  .tf-p1-timeline td {
    padding: 2px 6px;
  }
  .tf-bullet {
    margin: 12px 0 8px 0;
    font-size: 9.5pt;
    line-height: 1.5;
    text-align: justify;
  }
  .tf-docs-list {
    margin: 6px 0 0 22px;
    padding: 0;
    font-size: 9.6pt;
    line-height: 1.65;
  }
  .tf-intro {
    text-indent: 28px;
    text-align: justify;
    font-size: 9.5pt;
    line-height: 1.55;
    margin: 6px 0 8px 0;
  }
  .tf-item-list {
    font-size: 9.4pt;
    line-height: 1.5;
  }
  .tf-item-row {
    display: flex;
    gap: 8px;
    margin-bottom: 4px;
    align-items: flex-start;
  }
  .tf-item-no {
    width: 24px;
    flex-shrink: 0;
  }
  .tf-item-body {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .tf-p2-grid {
    margin: 2px 0 6px 48px;
    width: 84%;
    border-collapse: collapse;
    font-size: 9.3pt;
  }
  .tf-p2-grid td {
    padding: 1.5px 4px;
    vertical-align: top;
  }
  .tf-tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 9.3pt;
    margin-top: 6px;
  }
  .tf-tbl th, .tf-tbl td {
    border: 1px solid #000;
    padding: 4.5px 6px;
    vertical-align: middle;
  }
  .tf-tbl th {
    text-align: center;
    font-weight: 700;
  }
  .tf-noc-tbl td {
    vertical-align: top;
    padding: 5.5px 7px;
  }
  .tf-p3-tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 9.4pt;
    line-height: 1.48;
  }
  .tf-p3-tbl td {
    padding: 4px 4px;
    vertical-align: top;
  }
  .tf-p3-colon { width: 3%; text-align: center; }
  .tf-p3-val { width: 41%; }
  .tf-p3-lbl { width: 56%; }
  .tf-sig-footer {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 20px;
    font-size: 9.5pt;
    break-inside: avoid;
  }
  .tf-sig-left {
    line-height: 1.75;
  }
  .tf-sig-right {
    width: 245px;
    text-align: center;
  }
  .tf-sig-space {
    height: 36px;
  }
  .tf-sig-name {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .tf-notes {
    margin-top: 14px;
    font-size: 9.1pt;
    line-height: 1.48;
  }
  .tf-notes table {
    width: 100%;
    border-collapse: collapse;
  }
  .tf-notes td {
    padding: 2px 3px;
    vertical-align: top;
    text-align: justify;
  }
  .tf-chk-tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 9.5pt;
    line-height: 1.5;
  }
  .tf-chk-tbl td {
    padding: 3.5px 4px;
    vertical-align: top;
  }
  .tf-chk-no { width: 5%; }
  .tf-chk-lbl { width: 46%; }
  .tf-chk-col { width: 3%; text-align: center; }
  .tf-chk-val { width: 46%; overflow-wrap: anywhere; }
  .tf-bound-row {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin: 2px 0;
  }
  .tf-bound-lbl {
    width: 72px;
    text-align: right;
  }
  .tf-bound-line {
    width: 300px;
    border-bottom: 1px dotted #000;
  }
  .tf-co-sign {
    margin: 56px 0 0 auto;
    width: 230px;
    border-top: 1px solid #000;
    padding-top: 5px;
    text-align: center;
    font-size: 9.6pt;
    line-height: 1.45;
  }
  .tf-noc-title {
    font-size: 10.4pt;
    font-weight: 700;
    line-height: 1.5;
    margin: 0 0 12px 0;
    text-align: justify;
  }
  .tf-decl-hdr {
    text-align: center;
    font-size: 11.2pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 14px 0 8px 0;
  }
  .tf-decl-body {
    text-indent: 30px;
    text-align: justify;
    font-size: 9.4pt;
    line-height: 1.58;
    margin: 0 0 14px 0;
    overflow-wrap: anywhere;
  }
  .tf-dual-page {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 266mm;
  }
  .tf-cert-half {
    padding: 6px 2px 10px 2px;
  }
  .tf-cert-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }
  .tf-cert-top .tf-collector {
    margin-bottom: 0;
  }
  .tf-copy-tag {
    font-size: 9.5pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .tf-cert-body {
    text-indent: 28px;
    text-align: justify;
    font-size: 9.7pt;
    line-height: 1.78;
    margin: 16px 0 22px 0;
    overflow-wrap: anywhere;
  }
  .tf-cert-footer-seal {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 16px;
    font-size: 9.6pt;
    gap: 12px;
  }
  .tf-cert-dp {
    line-height: 1.85;
  }
  .tf-seal-circle {
    width: 72px;
    height: 72px;
    border: 1.1px solid #000;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 8.8pt;
    line-height: 1.3;
    flex-shrink: 0;
  }
  .tf-cert-stamp {
    font-weight: 700;
    text-align: right;
  }
  .tf-cut {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 8px 0;
    font-size: 8.6pt;
    color: #111;
  }
  .tf-cut-line {
    flex: 1;
    border-top: 1.1px dashed #222;
  }
  .tf-cut-lbl {
    white-space: nowrap;
  }
  .tf-p12-note {
    font-size: 9.2pt;
    line-height: 1.48;
    margin-top: 16px;
    text-align: justify;
  }
  .tf-janseva {
    margin-top: 26px;
    text-align: center;
    font-size: 9.5pt;
    line-height: 1.55;
  }
  .tf-panch-hdr {
    display: grid;
    grid-template-columns: 36px 2.3fr 0.7fr 1.1fr 1fr;
    gap: 6px;
    font-size: 9.6pt;
    font-weight: 700;
    margin: 14px 0 6px 0;
  }
  .tf-panch-row {
    display: grid;
    grid-template-columns: 36px 1fr;
    margin: 10px 0;
    font-size: 9.6pt;
  }
  .tf-panch-body {
    text-indent: 34px;
    text-align: justify;
    font-size: 9.6pt;
    line-height: 1.72;
    margin: 10px 0;
    overflow-wrap: anywhere;
  }
  .tf-panch-bound {
    margin: 10px 0 12px 62px;
    font-size: 9.6pt;
    line-height: 1.95;
  }
  .tf-panch-bound-line {
    display: inline-block;
    width: 320px;
    border-bottom: 1px solid #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .tf-panch-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-top: 24px;
    font-size: 9.6pt;
    line-height: 2.0;
  }
  .tf-challan {
    font-size: 9pt;
    padding: 2px 0;
  }
  .tf-ch-no {
    text-align: center;
    font-weight: 700;
    font-size: 9.5pt;
    margin-bottom: 3px;
  }
  .tf-ch-title {
    text-align: center;
    font-weight: 700;
    font-size: 9.5pt;
    margin-bottom: 6px;
  }
  .tf-ch-tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.9pt;
  }
  .tf-ch-tbl th, .tf-ch-tbl td {
    border: 1px solid #000;
    padding: 4px 6px;
  }
  .tf-ch-tbl th {
    text-align: center;
    font-weight: 700;
  }
  .tf-ch-right-box {
    display: flex;
    flex-direction: column;
    min-height: 24mm;
  }
  .tf-ch-head {
    font-weight: 700;
    padding: 4px 6px;
    border-bottom: 0.8px solid #000;
    min-height: 10mm;
  }
  .tf-ch-sub {
    padding: 3px 6px;
    border-bottom: 0.8px solid #000;
    font-size: 8.4pt;
  }
  .tf-ch-sub-end {
    padding: 3px 6px;
    font-size: 8.2pt;
  }
  .tf-ch-inner {
    width: 100%;
    border-collapse: collapse;
  }
  .tf-ch-inner td {
    border: none;
    border-bottom: 0.8px solid #000;
    border-right: 0.8px solid #000;
    padding: 4px 6px;
  }
  .tf-ch-inner tr:last-child td {
    border-bottom: none;
  }
  .tf-ch-inner td:last-child {
    border-right: none;
  }
  .tf-ch-meta {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-top: 6px;
    font-size: 9pt;
    gap: 10px;
  }
  .tf-ch-words {
    margin-top: 4px;
    font-size: 9pt;
    overflow-wrap: anywhere;
  }
  .tf-ch-signs {
    display: flex;
    justify-content: space-around;
    margin-top: 22px;
    font-size: 9pt;
    font-weight: 700;
  }
</style>

<!-- PAGE 1 -->
<div class="tf-page">
  ${collectorHdr()}
  <div class="tf-title" style="margin-top:14px">મુદ્દા નં. ૫૬</div>
  <div class="tf-title-sub">દારૂખાનાના વેચાણ માટેનો હંગામી પરવાનો મેળવવા અંગે.</div>

  <table class="tf-p1-info">
    <tr>
      <td style="width:5%">૧.</td>
      <td style="width:23%">જોગવાઈ</td>
      <td style="width:3%">:</td>
      <td>એક્સપ્લોઝીવ એક્ટ ૧૮૮૪ કલમ ૬ બી જોગવાઈ એક્સપ્લોઝીવ રૂલ્સ ૧૯૮૩ નિયમ ૧૫૪, ૧૫૬</td>
    </tr>
    <tr>
      <td>૨.</td>
      <td>અરજી કોને કરવી</td>
      <td>:</td>
      <td>જિલ્લા મેજીસ્ટ્રેટશ્રી, પરિશિષ્ટ-૧/૫૬ મુજબ</td>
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
        <table class="tf-p1-timeline">
          <tr><td>અધિક જિલ્લા મેજીસ્ટ્રેટશ્રી</td><td class="tf-tr">૫ દિવસ</td></tr>
          <tr><td>મામલતદારશ્રી</td><td class="tf-tr">૪ દિવસ</td></tr>
          <tr><td>સર્કલ ઓફિસરશ્રી</td><td class="tf-tr">૭ દિવસ</td></tr>
          <tr><td>પોલીસ સ્ટેશન</td><td class="tf-tr">૫ દિવસ</td></tr>
          <tr><td class="tf-tc tf-bold">કુલ....</td><td class="tf-tr tf-bold">૨૧ દિવસ</td></tr>
        </table>
      </td>
    </tr>
  </table>

  <div class="tf-bullet">
    <strong>➤ &nbsp;અરજદારશ્રીએ અરજીમાં સંપૂર્ણ વિગતો સ્પષ્ટ રીતે વાંચી શકાય તેવી રીતે ભરવાની રહેશે તેમજ અરજી સાથે માંગ્યા મુજબના તમામ પુરાવાઓની પ્રમાણિત નકલ જોડવાની રહેશે.</strong><br/>
    <span style="display:inline-block;padding-left:20px"><strong>આ ઉપરાંત અરજી સાથે આપેલ ચેકલીસ્ટમાં તમામ મુદ્દાઓના જવાબ અવશ્ય આપવાના રહેશે. જો એક પણ વિગત અધુરી હશે કે પુરાવા રજૂ કરેલ નહીં હોય તો અરજીપત્ર સ્વીકારવામાં આવશે નહીં.</strong></span>
  </div>

  <div class="tf-bold tf-underline" style="margin:12px 0 8px 0;font-size:9.8pt">
    અરજી સાથે નીચે મુજબના પુરાવાઓની પ્રમાણિત નકલો સામેલ કરવાની રહેશે.
  </div>
  <ol class="tf-docs-list">
    <li>ચારિત્ર્ય અંગેનો સ્થાનિક પોલીસનો દાખલો (પરિશિષ્ટ-૨/૫૬ મુજબ)</li>
    <li>સ્થાનિક સંસ્થા/ નગર પાલિકા /ગ્રામ પંચાયતનું “ના વાંધા પ્રમાણપત્ર” (પરિશિષ્ટ-૩/૫૬ મુજબ)</li>
    <li>સ્કુટીની ફી રૂ. ૩૦૦/- ચલણથી સ્ટેટ બેંક ઓફ ઇન્ડિયામાં જમા કરાવ્યાનું અસલ ચલણ</li>
    <li>ઉંમરનો પુરાવો (સ્કૂલ લીવીંગ સર્ટિફિકેટ અથવા જન્મનો દાખલો અથવા સિવિલ સર્જન દાખલો)</li>
    <li>રહેઠાણનો પુરાવો (નગરપાલિકા/ગ્રામ પંચાયત ટેક્સ બીલ, લાઈટ બીલ, ટેલીફોન બીલ, મતદાર ઓળખ કાર્ડની નકલ, ડ્રાઈવીંગ લાયસન્સ પૈકી ગમે તે એક)</li>
    <li>ધંધાના સ્થળની માલિકી અંગેના પુરાવા (પ્રોપર્ટી કાર્ડ, ટેક્સ બીલ, ૭/૧૨ ની નકલ)</li>
    <li>ભાડાની જગ્યા હોય તો ભાડા કરારની નકલ.</li>
    <li>જગ્યાની સ્થળસ્થિતિનો માપ સાથેનો નકશો (ત્રણ નકલમાં)</li>
    <li>શોપ એક્ટનું લાયસન્સ</li>
    <li>આગ, અકસ્માત સામે સાવચેતીના રાખેલ સાધનોની વિગત</li>
  </ol>
</div>

<!-- PAGE 2 -->
<div class="tf-page">
  <div class="tf-p2-top">
    ${collectorHdr()}
    <div class="tf-stamp-box">કોર્ટ ફી સ્ટેમ્પ<br/>રૂ. ૩/-</div>
  </div>
  <div class="tf-p2-head-row">
    <div class="tf-p2-head-spacer"></div>
    <div class="tf-p2-titles">
      <div class="tf-title">પરિશિષ્ટ :- ૧/૫૬</div>
      <div class="tf-title-sub" style="margin-bottom:4px">દારૂખાનાનું વેચાણ કરવા માટે હંગામી પરવાનો મેળવવા અંગેનું અરજી પત્ર</div>
    </div>
    <div class="tf-photo-box">અરજદારનો<br/>પાસપોર્ટ<br/>સાઈઝનો<br/>ફોટોગ્રાફ<br/>સહી સાથે</div>
  </div>

  <p class="tf-intro">
    હું (અરજી કરનારનું નામ) ${valOrBlank(name, 135)} દારૂખાનાનું વેચાણ/સંગ્રહ કરવા માટે (જે નામે પરવાનો જોઈએ હોય તે) ${valOrBlank(firmName, 115)} ના વતી પરવાનો મેળવવા માંગણી કરું છું. આથી નીચે હું સંપૂર્ણ વિગતો આપી જરૂરીયાત મુજબના અન્ય દસ્તાવેજી પુરાવા રજૂ કરુ છું.
  </p>

  <div class="tf-item-list">
    <div class="tf-item-row">
      <div class="tf-item-no">૧.</div>
      <div class="tf-item-body">
        નામ : ${lineValOrBlank(name, 260)}<br/>
        <span style="display:inline-block;padding-left:230px;font-size:8.4pt">(જુઓ નોંધ-૧)</span>
      </div>
    </div>
    <div class="tf-item-row">
      <div class="tf-item-no">૨.</div>
      <div class="tf-item-body">પરવાનો કઈ કક્ષાએ જોઈએ છીએ : &nbsp;<strong>${holderType ? esc(holderType) : blank(120)}</strong></div>
    </div>
    <div class="tf-item-row">
      <div class="tf-item-no">૩.</div>
      <div class="tf-item-body">ઉંમર : ${valOrBlank(age, 55)} &nbsp;&nbsp;&nbsp;&nbsp; (જુઓ નોંધ-૨)</div>
    </div>
    <div class="tf-item-row">
      <div class="tf-item-no">૪.</div>
      <div class="tf-item-body">
        <div>સરનામું : ${lineValOrBlank(currentAddress, 390)}</div>
        <div style="margin-top:3px">
          પીનકોડ નં. ${valOrBlank(pincode, 65)} &nbsp;&nbsp; ટેલીફોન નં. ${valOrBlank(telephone, 65, false)} &nbsp;&nbsp; ફેક્સ નં. ${valOrBlank(fax, 65, false)}
        </div>
        <div style="margin-top:3px">
          મોબાઈલ નં. ${valOrBlank(mobile, 100)} &nbsp;&nbsp; ઈ-મેઈલ એડ્રેસ ${valOrBlank(email, 130, false)}
        </div>
      </div>
    </div>
    <div class="tf-item-row" style="margin-top:4px">
      <div class="tf-item-no">૫.</div>
      <div class="tf-item-body">
        <div>અરજદારની યોગ્યતા અને અનુભવ : ${lineValOrBlank(experience, 260)}</div>
        <div style="margin-top:4px;font-size:9pt">
          અરજદાર-નોકરીમાં રાખેલ વ્યક્તિ કે કામદારોની વિગત<br/>
          (કામદારી ફી વર્તારની માગણી આપવાની અને ઉપર જણાવેલ અલગ પત્રક સાથે જોડવું)
        </div>
      </div>
    </div>
    <div class="tf-item-row" style="margin-top:4px">
      <div class="tf-item-no">૬.</div>
      <div class="tf-item-body">
        <div style="display:flex;align-items:flex-start;gap:12px">
          <div style="width:180px;flex-shrink:0">દારૂખાનાનું વેચાણ/સંગ્રહનું સ્થળ :<br/>(જુઓ નોંધ-૩)</div>
          <table class="tf-p2-grid" style="margin:0;width:100%">
            <tr>
              <td style="width:28%">રાજ્ય</td>
              <td style="width:6%">:-</td>
              <td class="tf-dotline tf-tc tf-bold">ગુજરાત</td>
            </tr>
            <tr>
              <td>જીલ્લો.</td>
              <td>:-</td>
              <td class="tf-dotline tf-tc tf-bold">${esc(district)}</td>
            </tr>
            <tr>
              <td>તાલુકો.</td>
              <td>:-</td>
              <td class="tf-dotline tf-tc tf-bold">${esc(taluka)}</td>
            </tr>
            <tr>
              <td>ગામ/નગર</td>
              <td>:-</td>
              <td class="tf-dotline tf-tc tf-bold">${esc(village)}</td>
            </tr>
            <tr>
              <td>મિલ્કતનું સ્થળ</td>
              <td>:-</td>
              <td class="tf-dotline tf-tc tf-bold tf-wrap">${esc(shopPlaceDetails)}</td>
            </tr>
            <tr>
              <td>પોલીસ સ્ટેશન</td>
              <td>:-</td>
              <td class="tf-dotline tf-tc tf-bold">${esc(policeStation)}</td>
            </tr>
          </table>
        </div>
      </div>
    </div>
    <div class="tf-item-row" style="margin-top:6px">
      <div class="tf-item-no">૭.</div>
      <div class="tf-item-body">
        <div>સંગ્રહ કરવા અને વેચાણ કરવા ધારેલ દારૂખાનાની વિગત</div>
        <table class="tf-tbl">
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
            <tr>
              <td class="tf-tc tf-bold">૧</td>
              <td class="tf-tc tf-bold">વર્ગ - ૭</td>
              <td class="tf-tc tf-bold">સબડિવિઝન - ૨</td>
              <td class="tf-tc tf-bold">૨૫ kg</td>
              <td class="tf-tc tf-bold">-----</td>
            </tr>
            <tr><td class="tf-tc">૨</td><td></td><td></td><td></td><td></td></tr>
            <tr><td class="tf-tc">૩</td><td></td><td></td><td></td><td></td></tr>
            <tr><td class="tf-tc">૪</td><td></td><td></td><td></td><td></td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>

<!-- PAGE 3 -->
<div class="tf-page">
  ${collectorHdr()}
  <table class="tf-p3-tbl" style="margin-top:16px">
    <tr>
      <td class="tf-p3-lbl">(૮) &nbsp;પરવાનાની માંગણીવાળું સ્થળ દારૂખાના ઉત્પાદનના કારખાના સાથે જોડાયેલ છે?</td>
      <td class="tf-p3-colon">:</td>
      <td class="tf-p3-val tf-bold">${factoryAttached ? esc(factoryAttached) : ''}</td>
    </tr>
    <tr>
      <td class="tf-p3-lbl">(૯) &nbsp;માંગણીવાળા સ્થળે અગાઉ પરવાનો આપવામાં આવેલ છે કે કેમ? જો હા તો</td>
      <td class="tf-p3-colon">:</td>
      <td class="tf-p3-val tf-bold">${hasPrevLicense ? esc(hasPrevLicense) : ''}</td>
    </tr>
    <tr>
      <td class="tf-p3-lbl" style="padding-left:28px">(૧) અગાઉનો પરવાનો નં.</td>
      <td class="tf-p3-colon">:</td>
      <td class="tf-p3-val tf-dotline tf-tc tf-bold tf-wrap">${esc(prevLicenseNo)}</td>
    </tr>
    <tr>
      <td class="tf-p3-lbl" style="padding-left:28px">(૨) અગાઉના પરવાનાનું નામ અને સરનામું</td>
      <td class="tf-p3-colon">:</td>
      <td class="tf-p3-val tf-tc tf-wrap">${prevNameAndAddrHtml}</td>
    </tr>
    <tr>
      <td class="tf-p3-lbl" style="padding-left:28px">(૩) પરવાનો રદ / રીન્યુ નહીં થવાનું કારણ</td>
      <td class="tf-p3-colon">:</td>
      <td class="tf-p3-val tf-dotline tf-tc tf-bold tf-wrap">${esc(prevCancelReason)}</td>
    </tr>
    <tr>
      <td class="tf-p3-lbl" style="padding-top:10px">(૧૦) પાછલા દસ વર્ષમાં અરજદારને ક્યારેય કોઈ ગુન્હો હેઠળ દોષિત ઠરાવેલ છે કે ફોજદારી કાર્યરીતિ અધિનિયમ ૧૯૭૩ ના પ્રકરણ-૮ હેઠળ બોન્ડ આપવા હુકમ થયેલ છે? જો હા તો વિગત આપવી.</td>
      <td class="tf-p3-colon" style="padding-top:10px">:</td>
      <td class="tf-p3-val" style="padding-top:10px">
        <div class="tf-dotline">&nbsp;</div>
        <div class="tf-dotline">&nbsp;</div>
      </td>
    </tr>
    <tr>
      <td class="tf-p3-lbl" style="padding-top:10px">(૧૧) (ક) પાછલા દસ વર્ષમાં અરજદારે એક્સપ્લોઝીવ એક્ટ ૧૮૮૪ હેઠળ કોઈ અન્ય પરવાનો ધારણ કરેલ હોય તો તેની વિગત</td>
      <td class="tf-p3-colon" style="padding-top:10px">:-</td>
      <td class="tf-p3-val tf-tc tf-wrap" style="padding-top:10px">${prevNameAndAddrHtml}</td>
    </tr>
    <tr>
      <td class="tf-p3-lbl" style="padding-left:34px">(ખ) કોઈ પરવાનો રદ/તાજો નહીં કરવામાં આવેલ?</td>
      <td class="tf-p3-colon">:-</td>
      <td class="tf-p3-val"><div class="tf-dotline">&nbsp;</div></td>
    </tr>
    <tr>
      <td class="tf-p3-lbl" style="padding-left:34px">(ગ) જો હા તો વિગતો આપવી</td>
      <td class="tf-p3-colon">:-</td>
      <td class="tf-p3-val"><div class="tf-dotline">&nbsp;</div></td>
    </tr>
    <tr>
      <td class="tf-p3-lbl" style="padding-top:10px">(૧૨) સૂચિત સુધારા/વધારાની કોઈ વિગત હોય તો તે</td>
      <td class="tf-p3-colon" style="padding-top:10px">:-</td>
      <td class="tf-p3-val" style="padding-top:10px"><div class="tf-dotline">&nbsp;</div></td>
    </tr>
  </table>

  ${sigFooter(taluka, appDateGu, 32)}

  <div class="tf-notes">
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
        <td>(૩/૧)</td>
        <td>અરજીપત્ર સાથે સૂચિત વેચાણ/સંગ્રહ સ્થળનો સ્કેલમાપ મુજબનો સાઈટ પ્લાન રજૂ કરવો (એપ્રોચ રોડ, આજુબાજુ આવેલ જમીનના હદ નિશાની અને સેફ્ટી ડિસ્ટન્સની વિગતો નકશામાં સ્પષ્ટ દર્શાવવી.)</td>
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
<div class="tf-page">
  ${collectorHdr()}
  <div class="tf-title" style="margin:14px 0 10px 0">-: એકરાર :-</div>
  <p class="tf-intro" style="font-size:9.8pt;line-height:1.72">
    અમો અરજદાર અમારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આથી જણાવીએ છીએ કે, ઉપર અરજીમાં જણાવેલ તમામ વિગતો / હકીકત અમારી જાણ તથા માનવા મુજબ ખરી અને બરાબર છે. જો અરજીમાં જણાવેલ હકીકત ખોટી જણાય કે અમોએ જાણી બુઝીને ખોટી હકીકત / વિગત રજૂ કરેલ હોવાનું ધ્યાને આવે તો ખોટા દસ્તાવેજો રજૂ કરવા બદલ અમારી સામે કાયદેસરની કાર્યવાહી હાથ ધરી શકાશે. તેમજ ખોટી હકીકત રજૂ કરવી એ ફોજદારી ગુન્હો બને છે. તે હકીકત અમો સારી રીતે જાણીએ છીએ.
  </p>

  ${sigFooter(taluka, appDateGu, 18)}

  <div class="tf-title-sm" style="margin:36px 0 12px 0">
    દુકાનના સ્થળે રાખવાનાં ફાયર સેફ્ટીનાં સાધનોની યાદી<br/>
    (ચેકલિસ્ટ મુદ્દા નંબર-૧૨)
  </div>

  <table class="tf-tbl">
    <thead>
      <tr>
        <th style="width:40%">સાધનોનું નામ</th>
        <th style="width:36%">ક્ષમતા / વિગત</th>
        <th style="width:24%">સાધનોની સંખ્યા</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="tf-tc">૧. ફાયર હોઝ રીલ (Fire Hose Reel) અને મોટર</td>
        <td class="tf-tc">પાણીનો છંટકાવ કરવા માટે પાઈપ સહિત</td>
        <td></td>
      </tr>
      <tr>
        <td class="tf-tc">૨. પાણીનાં ડ્રમ (Water Drum)</td>
        <td class="tf-tc">૨૦૦ લિટર ક્ષમતાવાળા</td>
        <td></td>
      </tr>
      <tr>
        <td class="tf-tc">૩. મોડ્યુલર ABC ડ્રાય કેમિકલ પાવડર ફાયર એક્સ્ટિંગ્વિશર</td>
        <td class="tf-tc">૫/૧૦ કિ.ગ્રા.</td>
        <td></td>
      </tr>
      <tr>
        <td class="tf-tc">૪. CO<sub>2</sub> પ્રકારનું ફાયર એક્સ્ટિંગ્વિશર</td>
        <td class="tf-tc">૪.૫ કિ.ગ્રા., BIS મંજૂર</td>
        <td></td>
      </tr>
      <tr>
        <td class="tf-tc">૫. ABC પ્રકારનું ફાયર એક્સ્ટિંગ્વિશર</td>
        <td class="tf-tc">૬ કિ.ગ્રા., BIS મંજૂર</td>
        <td></td>
      </tr>
      <tr>
        <td class="tf-tc">૬. રેતી ભરેલી લોખંડની ડોલ</td>
        <td class="tf-tc">આગ બુઝાવવા માટે</td>
        <td></td>
      </tr>
    </tbody>
  </table>

  ${sigFooter(taluka, appDateGu, 30)}
</div>

<!-- PAGE 5 -->
<div class="tf-page">
  ${collectorHdr()}
  <div class="tf-title" style="margin-top:8px">દારૂખાનાના વેચાણ માટે હંગામી લાયસન્સનું ચેકલીસ્ટ</div>
  <div class="tf-title-sub">(સર્કલ ઓફિસરે તપાસ કરી વિગતો ભરવી.)</div>

  <table class="tf-chk-tbl" style="margin-top:12px">
    <tr><td class="tf-chk-no">૧.</td><td class="tf-chk-lbl">અરજદારનું નામ</td><td class="tf-chk-col">:</td><td class="tf-chk-val tf-bold">${esc(name)}</td></tr>
    <tr><td class="tf-chk-no">૨.</td><td class="tf-chk-lbl">અરજદારની ઉંમર</td><td class="tf-chk-col">:</td><td class="tf-chk-val tf-bold">${esc(age)}</td></tr>
    <tr><td class="tf-chk-no">૩.</td><td class="tf-chk-lbl">(૧) ધંધાનું સરનામું</td><td class="tf-chk-col">:</td><td class="tf-chk-val tf-bold">${esc(fullBizAddr)}</td></tr>
    <tr><td></td><td class="tf-chk-lbl">(૨) રહેઠાણનું સરનામું</td><td class="tf-chk-col">:</td><td class="tf-chk-val tf-bold">${esc(currentAddress)}</td></tr>
    <tr><td class="tf-chk-no">૪.</td><td class="tf-chk-lbl">પ્લાનમાં જણાવ્યા મુજબની જગ્યા છે કે કેમ?<br/>સ્થળ જોવા બદલની સહી કરી પ્લાન પરત કરવો</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૫.</td><td class="tf-chk-lbl">જગ્યાની માલિકી કોની છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૬.</td><td class="tf-chk-lbl">કબજેદારમાં કોનું નામ ચાલે છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૭.</td><td class="tf-chk-lbl">ક્ષેત્રફળ કેટલા ચોરસ મીટર છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૮.</td><td class="tf-chk-lbl">ભાડાની જગ્યા હોય તો ભાડા કરાર કોના નામનો છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૯.</td><td class="tf-chk-lbl">જગ્યામાં આવવા જવા માટે પૂરતો રસ્તો છે કે કેમ?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૦.</td><td class="tf-chk-lbl">જગ્યાની ચતુ:સીમાની વિગત</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
  </table>
  <div style="margin:2px 0 8px 0;font-size:9.5pt">
    <div class="tf-bound-row"><span class="tf-bound-lbl">ઉત્તર :</span><span class="tf-bound-line"></span></div>
    <div class="tf-bound-row"><span class="tf-bound-lbl">દક્ષિણ :</span><span class="tf-bound-line"></span></div>
    <div class="tf-bound-row"><span class="tf-bound-lbl">પશ્ચિમ :</span><span class="tf-bound-line"></span></div>
    <div class="tf-bound-row"><span class="tf-bound-lbl">પૂર્વે :</span><span class="tf-bound-line"></span></div>
  </div>
  <table class="tf-chk-tbl">
    <tr><td class="tf-chk-no">૧૧.</td><td class="tf-chk-lbl">જગ્યા ઉપર બાંધકામ પાકું છે કે કાચું?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૨.</td><td class="tf-chk-lbl">બારી બારણાં કેટલાં છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૩.</td><td class="tf-chk-lbl">આજુબાજુ વાળાને વાંધો છે કે કેમ? તેમના જવાબો લેવા</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૪.</td><td class="tf-chk-lbl">સદરહુ વિસ્તાર રહેણાંકનો છે કે કેમ?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૫.</td><td class="tf-chk-lbl">અરજદાર હાલ શાનો ધંધો કરે છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૬.</td><td class="tf-chk-lbl">અરજદાર કેટલા પ્રમાણમાં દારૂખાનું વેચવા માંગે છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૭.</td><td class="tf-chk-lbl">સર્કલ ઓફિસરનો લાયસન્સ આપવા અંગે સ્પષ્ટ અભિપ્રાય</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૮.</td><td class="tf-chk-lbl">મામલતદારશ્રીનો લાયસન્સ આપવા અંગે સ્પષ્ટ અભિપ્રાય</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
  </table>
  <div class="tf-co-sign">
    સર્કલ ઓફિસર,<br/>
    મામલતદાર,તા. ${taluka ? `<strong>${esc(taluka)}</strong>` : blank(70)}
  </div>
</div>

<!-- PAGE 6 -->
<div class="tf-page">
  ${collectorHdr()}
  <div class="tf-title" style="margin-top:8px">દારૂખાનાના વેચાણ માટે હંગામી લાયસન્સનું તપાસણી ફોર્મ :</div>
  <div class="tf-title-sub">પોલીસ ઈન્સ્પેક્ટર/પો.સ.ઈ.એ ભરવાનું ચેકલીસ્ટ</div>

  <table class="tf-chk-tbl" style="margin-top:14px">
    <tr><td class="tf-chk-no">૧.</td><td class="tf-chk-lbl">અરજદારનું નામ</td><td class="tf-chk-col">:</td><td class="tf-chk-val tf-bold">${esc(name)}</td></tr>
    <tr><td class="tf-chk-no">૨.</td><td class="tf-chk-lbl">અરજદારની ઉંમર</td><td class="tf-chk-col">:</td><td class="tf-chk-val tf-bold">${esc(age)}</td></tr>
    <tr><td class="tf-chk-no">૩.</td><td class="tf-chk-lbl">(૧) ધંધાનું સરનામું</td><td class="tf-chk-col">:</td><td class="tf-chk-val tf-bold">${esc(fullBizAddr)}</td></tr>
    <tr><td></td><td class="tf-chk-lbl">(૨) રહેઠાણનું સરનામું</td><td class="tf-chk-col">:</td><td class="tf-chk-val tf-bold">${esc(currentAddress)}</td></tr>
    <tr><td class="tf-chk-no">૪.</td><td class="tf-chk-lbl">મોકલેલ પ્લાનમાં જણાવ્યા મુજબની જગ્યા છે કે કેમ? પ્લાનમાં સ્થળ જોવા બદલની સહી પ્લાનમાં કરી પ્લાન પરત કરવો</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૫.</td><td class="tf-chk-lbl">(૧) દુકાનનું ક્ષેત્રફળ કેટલા ચોરસ મીટર છે</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td></td><td class="tf-chk-lbl">(૨) દુકાનની લંબાઈ અને પહોળાઈ</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૬.</td><td class="tf-chk-lbl">ભાડાની દુકાન હોય તો ભાડાની<br/>પહોંચ કોના નામની છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૭.</td><td class="tf-chk-lbl">દુકાન ભોયતળીએ આવેલ છે કે કેમ?<br/>તથા તેને સ્વતંત્ર દરવાજા છે કે કેમ?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૮.</td><td class="tf-chk-lbl">સદરહુ દુકાનની ૧૫ મીટરની અંદર<br/>બીજા કોઈ દુકાનદારને દારૂખાનાનું<br/>લાયસન્સ આપવામાં આવેલ છે કે કેમ?<br/>તથા ૧૫ મીટરની અંદર જલદી સળગી<br/>ઊઠે તેવા પદાર્થની દુકાન આવેલ છે કે કેમ?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૯.</td><td class="tf-chk-lbl">દિવાળીના તહેવારમાં આ દુકાનની<br/>૧૫ મીટરની અંદર બીજા કોઈ વેપારી<br/>દારૂખાનાનો ધંધો કરે છે કે કેમ?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૦.</td><td class="tf-chk-lbl">અરજદારની દુકાનની આજુબાજુ<br/>આવેલ દુકાનોની વિગતવાર માહિતી</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
  </table>
  <div style="margin:6px 0 0 0;font-size:9.5pt">
    <div class="tf-bound-row"><span class="tf-bound-lbl">(૧) ઉત્તરે :</span><span class="tf-bound-line"></span></div>
    <div class="tf-bound-row"><span class="tf-bound-lbl">(૨) દક્ષિણે :</span><span class="tf-bound-line"></span></div>
    <div class="tf-bound-row"><span class="tf-bound-lbl">(૩) પશ્ચિમે :</span><span class="tf-bound-line"></span></div>
    <div class="tf-bound-row"><span class="tf-bound-lbl">(૪) પૂર્વે :</span><span class="tf-bound-line"></span></div>
  </div>
</div>

<!-- PAGE 7 -->
<div class="tf-page">
  ${collectorHdr()}
  <table class="tf-chk-tbl" style="margin-top:14px">
    <tr>
      <td class="tf-chk-no">૧૧.</td>
      <td class="tf-chk-lbl">
        અરજદારની દુકાન પાકી છે કે કાચી?<br/>
        દુકાનની બનાવટ.<br/>
        <span style="display:inline-block;padding-left:22px;line-height:1.7">
          ૧. સિમેન્ટ કોંક્રીટની છે?<br/>
          ૨. લાકડાના પાટીયાની છે?<br/>
          ૩. પતરાની છે?<br/>
          ૪. ઈંટ ચૂના સિમેન્ટની છે?
        </span>
      </td>
      <td class="tf-chk-col">:</td>
      <td class="tf-chk-val"></td>
    </tr>
    <tr><td class="tf-chk-no">૧૨.</td><td class="tf-chk-lbl">દુકાનની છત શાની છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૩.</td><td class="tf-chk-lbl">લાકડાના માળીયા વગેરે દુકાનમાં છે કે કેમ?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૪.</td><td class="tf-chk-lbl">બારી બારણા કેટલા છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૫.</td><td class="tf-chk-lbl">આજુબાજુવાળાને વાંધો છે કે કેમ?<br/>તેમના જવાબો લેવા.</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૬.</td><td class="tf-chk-lbl">સદરહુ વિસ્તાર રહેણાંકનો છે કે બજારનો છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૭.</td><td class="tf-chk-lbl">અરજદાર હાલ શાનો ધંધો કરે છે?<br/>તથા તે દુકાનમાં દિવાળીની સીઝનમાં દારૂખાના સિવાય બીજો ધંધો કરવા માંગે છે કે કેમ?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૮.</td><td class="tf-chk-lbl">અરજદાર કેટલા પ્રમાણમાં દારૂખાનું<br/>રાખવા માંગે છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૧૯.</td><td class="tf-chk-lbl">અરજદારની ચાલચલગત કેવી છે?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૨૦.</td><td class="tf-chk-lbl">અન્ય વિગતો હોય તો જણાવવી?</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
    <tr><td class="tf-chk-no">૨૧.</td><td class="tf-chk-lbl">પોલીસ ઈન્સ્પેક્ટર/પો.સ.ઈ.નો<br/>લાયસન્સ આપવા બાબતનો સ્પષ્ટ અભિપ્રાય</td><td class="tf-chk-col">:</td><td class="tf-chk-val"></td></tr>
  </table>
</div>

<!-- PAGE 8 -->
<div class="tf-page">
  <div class="tf-noc-title">
    દારૂખાના વેચાણ માટેનો હંગામી પરવાનો મેળવવા. એક્સપ્લોઝીવ એક્ટ ૧૮૮૪ કલમ ૬બીની જોગવાઈ અને એક્સપ્લોઝીવ રૂલ્સ ૧૯૮૩ નિયમ ૧૫૪, ૧૫૬ મુજબ અરજી સાથે કોઈ ગુન્હામાં સંડોવણી ન હોવા બાબતે રજૂ કરવાના NOC મેળવવા માટે પો.ઈ.સાહેબશ્રીને રજૂ કરવાની અરજી.
  </div>
  <div style="font-size:9.8pt;line-height:1.7;margin:8px 0 12px 0">
    પ્રતિ<br/>
    પોલીસ ઇન્સપેક્ટર સાહેબશ્રી.<br/>
    ${valOrBlank(policeStationShort, 165)} <strong>પોલીસ સ્ટેશન</strong>
  </div>
  <p class="tf-intro" style="font-size:9.5pt">
    અમો અરજદાર નીચે બતાવેલ સરનામે રહીએ છીએ. અમો દારૂખાનાના વેચાણ માટેનો હંગામી પરવાનો મેળવવા માગીએ છીએ. અમોની અરજીની વિગત નીચે બતાવ્યા મુજબ છે. જે નિગાહે લઈ અમોને આ કામે આ સાથે સામેલ પરિશિષ્ટ-૨/૫૬- દારૂખાનાના વેચાણ માટે હંગામી પરવાનગી માંગણી અંગે અરજદારે રજૂ કરવાનો થતો ચારિત્ર્ય અંગેનો દાખલો કાઢી આપવા વિનંતી છે.
  </p>
  ${nocRequestTableHtml}
  <div class="tf-decl-hdr">સ્વઘોષણા</div>
  <p class="tf-decl-body">
    આથી હું નીચે સહી કરનાર ${valOrBlank(name, 145)}, આથી જાહેર કરીએ છીએ કે, અમોના ધ્વારા આપવામાં આવેલ માહિતી અને અરજી અનુસંધાને જોડેલ દસ્તાવેજ મારી જાણ અને માન્યતા મુજબ સાચા છે અને તેમાં કોઈ બાબત છુપાવેલ નથી.અને અમો આજ દિન સુધી કોઈપણ ગુનામાં સંડોવાયેલા નથી અને અમો જાણીએ છીએ તે મુજબ ખોટી માહિતી કે દસ્તાવેજ રજૂ કરવા એ કાયદા હેઠળ શિક્ષાને પાત્ર છે અને આવા સંજોગોમાં ખોટી માહિતી કે ખોટા દસ્તાવેજના આધારે મને મળેલ પ્રમાણપત્ર અને તેના આધારે મળેલા અન્ય તમામ પરવાના રદ થવાને પાત્ર છે અને આ અંગે મારો કોઈ હક કે દાવો રહેશે નહીં.
  </p>
  ${sigFooter(village, appDateGu, 14)}
</div>

<!-- PAGE 9 -->
<div class="tf-page">
  <div class="tf-dual-page">
    ${app2Copy('કચેરીની નકલ')}
    ${cutLine()}
    ${app2Copy('અરજદારની નકલ')}
  </div>
</div>

<!-- PAGE 10 -->
<div class="tf-page">
  <div class="tf-noc-title">
    દારૂખાના વેચાણ માટેનો હંગામી પરવાનો મેળવવા. એક્સપ્લોઝીવ એક્ટ ૧૮૮૪ કલમ ૬બીની જોગવાઈ અને એક્સપ્લોઝીવ રૂલ્સ ૧૯૮૩ નિયમ ૧૫૪, ૧૫૬ મુજબ અરજી સાથે રજૂ કરવાના સ્થાનિક સત્તામંડળના NOC મેળવવા માટે સ્થાનિક સત્તામંડળને રજૂ કરવાની અરજી.
  </div>
  <div style="font-size:9.8pt;line-height:1.7;margin:8px 0 12px 0">
    પ્રતિ<br/>
    તલાટી કમ મંત્રીશ્રી/ ચીફ ઓફીસર સાહેબશ્રી,<br/>
    ${blank(165)} (સ્થાનિક સત્તા મંડળનું નામ )
  </div>
  <p class="tf-intro" style="font-size:9.5pt">
    અમો અરજદાર નીચે બતાવેલ સરનામે રહીએ છીએ. અમો દારૂખાનાના વેચાણ માટેનો હંગામી પરવાનો મેળવવા માગીએ છીએ. અમોની અરજીની વિગત નીચે બતાવ્યા મુજબ છે. જે નિગાહે લઈ અમોને આ કામે આ સાથે સામેલ પરિશિષ્ટ-૩/૫૬- દારૂખાનાના વેચાણ માટે હંગામી પરવાનો આપવા અંગે સ્થાનિક સંસ્થાનું ‘ના વાંધા પ્રમાણપત્ર’ કાઢી આપવા વિનંતી છે.
  </p>
  ${nocRequestTableHtml}
  <div class="tf-decl-hdr">સ્વઘોષણા</div>
  <p class="tf-decl-body">
    આથી હું નીચે સહી કરનાર ${valOrBlank(name, 145)}, આથી જાહેર કરીએ છીએ કે, અમોના ધ્વારા આપવામાં આવેલ માહિતી અને અરજી અનુસંધાને જોડેલ દસ્તાવેજ મારી જાણ અને માન્યતા મુજબ સાચા છે અને તેમાં કોઈ બાબત છુપાવેલ નથી.. અમો ઉપર બતાવ્યા મુજબના સ્થળે અને અમારા જોખમે ફટાકડાનો હંગામી વેપાર કરવા માગીએ છીએ. તો અમોને આ બાબતે આપની કક્ષાએથી યોગ્ય ના વાંધા પ્રમાણપત્ર કાઢી આપવા વિનંતી છે. વધુમાં અમો જાણીએ છીએ તે મુજબ ખોટી માહિતી કે દસ્તાવેજ રજૂ કરવા એ કાયદા હેઠળ શિક્ષાને પાત્ર છે અને આવા સંજોગોમાં ખોટી માહિતી કે ખોટા દસ્તાવેજના આધારે મને મળેલ પ્રમાણપત્ર અને તેના આધારે મળેલા અન્ય તમામ પરવાના રદ થવાને પાત્ર છે અને આ અંગે મારો કોઈ હક કે દાવો રહેશે નહીં.
  </p>
  ${sigFooter(village, appDateGu, 14)}
</div>

<!-- PAGE 11 -->
<div class="tf-page">
  <div class="tf-dual-page">
    ${app3Copy('કચેરીની નકલ')}
    ${cutLine()}
    ${app3Copy('અરજદારની નકલ')}
  </div>
</div>

<!-- PAGE 12 -->
<div class="tf-page">
  ${collectorHdr()}
  <div class="tf-title" style="margin-top:10px">ચેકલીસ્ટ(મુદ્દા નં. ૫૬)</div>
  <div class="tf-title-sm">દારૂખાનાના વેચાણ માટેનો હંગામી પરવાનો મેળવવા બાબત<br/>(અરજદારે અરજી સાથે રજૂ કરવાનું રહેશે)</div>

  <table class="tf-tbl" style="margin-top:10px">
    <thead>
      <tr>
        <th style="width:9%">અ.નં.</th>
        <th style="width:62%">વિષય</th>
        <th style="width:16%">હા/ના/<br/>લાગુ પડતું<br/>નથી</th>
        <th style="width:13%">પાન<br/>નંબર</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="tf-tc">૧</td><td><div style="display:flex;justify-content:space-between"><span>અરજીપત્ર</span><span>(પરિશિષ્ટ-૧/૫૬)</span></div></td><td></td><td></td></tr>
      <tr><td class="tf-tc">૨</td><td>નિયત કોર્ટ ફી સ્ટેમ્પ લગાવેલ છે?</td><td></td><td></td></tr>
      <tr><td class="tf-tc">૩</td><td><div style="display:flex;justify-content:space-between"><span>ચારિત્ર્ય અંગે સ્થાનિક પોલીસનો દાખલો</span><span>(પરિશિષ્ટ-૨/૫૬)</span></div></td><td></td><td></td></tr>
      <tr><td class="tf-tc">૪</td><td><div style="display:flex;justify-content:space-between"><span>સ્થાનિક સંસ્થાનું “ના વાંધા પ્રમાણપત્ર”</span><span>(પરિશિષ્ટ-૩/૫૬)</span></div></td><td></td><td></td></tr>
      <tr><td class="tf-tc">૫</td><td>સ્કુટીની ફીનું અસલ ચલણ</td><td></td><td></td></tr>
      <tr><td class="tf-tc">૬</td><td>ઉંમરના પુરાવાની પ્રમાણિત નકલ</td><td></td><td></td></tr>
      <tr><td class="tf-tc">૭</td><td>રહેઠાણના પુરાવાની પ્રમાણિત નકલ</td><td></td><td></td></tr>
      <tr><td class="tf-tc">૮</td><td>ધંધાના સ્થળની માલિકીનો પુરાવો</td><td></td><td></td></tr>
      <tr><td class="tf-tc">૯</td><td>ભાડાની જગ્યા હોય તો ભાડા કરારની પ્રમાણિત નકલ</td><td></td><td></td></tr>
      <tr><td class="tf-tc">૧૦</td><td>ધંધાની જગ્યાનો સ્થળસ્થિતિનો માપ સાથેનો નકશો (ત્રણ નકલમાં)</td><td></td><td></td></tr>
      <tr><td class="tf-tc">૧૧</td><td>શોપ એન્ડ એસ્ટાબ્લીશમેન્ટ એક્ટ મુજબનું સ્થાનિક સંસ્થાનું લાયસન્સ</td><td></td><td></td></tr>
      <tr><td class="tf-tc">૧૨</td><td>આગ/અકસ્માત સામે સાવચેતીના રાખેલ સાધનોની વિગત</td><td></td><td></td></tr>
      <tr><td class="tf-tc">૧૩</td><td>બાર-કોડ સ્ટીકર લગાવેલ છે?</td><td></td><td></td></tr>
    </tbody>
  </table>

  ${sigFooter('', '', 28)}

  <div class="tf-p12-note">
    <strong>ખાસનોંધ :</strong> ચેકલીસ્ટના કોલમ નં.૩ માં “હા/ના અથવા લાગુ પડતું નથી” તેમ સ્પષ્ટ દર્શાવવું. આ પૈકીનો એક પણ મુદ્દાની પૂર્તતા બાકી હશે તો અરજીપત્ર સ્વીકારવામાં આવશે નહીં જેની ખાસ નોંધ લેવી.
  </div>

  <div class="tf-janseva">
    <div>અરજી પત્ર સ્વીકાર્યું</div>
    <div style="margin-top:26px">${blank(210)}</div>
    <div>જન સેવા કેન્દ્ર પરના<br/>કર્મચારીની સહી / નામ / સિક્કો / તારીખ</div>
  </div>
</div>

<!-- PAGE 13 -->
<div class="tf-page">
  <div class="tf-title" style="font-size:13pt;margin:6px 0 10px 0">પંચકયાસ</div>
  <div class="tf-panch-hdr">
    <span></span>
    <span>નામ</span>
    <span>ઉંમર</span>
    <span>રહે.</span>
    <span>ધંધો</span>
  </div>
  <div class="tf-panch-row"><span>(૧)</span><span></span></div>
  <div class="tf-panch-row"><span>(૨)</span><span></span></div>

  <p class="tf-panch-body">
    આજ રોજ અમો રેવન્યુ તલાટી/ સર્કલ અધિકારી ${blank(105)} ની રૂબરૂમાં હાજર રહી પુછવાથી જણાવીએ છીએ કે શ્રી ${valOrBlank(name, 140)} રહે. ${valOrBlank(currentAddress, 210)} નાઓએ હંગામી દારૂખાનું વેચાણ કરવા પરવાનગી મેળવવા અરજી કરેલ છે જે કામે પંચનામું કરવા પંચો તરીકે રહેવા સ્વ ખુશી દર્શાવી લખાવીએ છીએ કે. તેઓની માંગણીવાળી જગ્યાની ચતુ:સીમા નીચે મુજબ છે.
  </p>

  <div class="tf-panch-bound">
    <div>ઉત્તરે – &nbsp; <span class="tf-panch-bound-line"></span></div>
    <div>દક્ષિણે – <span class="tf-panch-bound-line"></span></div>
    <div>પશ્ચિમે – <span class="tf-panch-bound-line"></span></div>
    <div>પૂર્વે – &nbsp;&nbsp; <span class="tf-panch-bound-line"></span></div>
  </div>

  <p class="tf-panch-body">
    તેઓની જગ્યા/દુકાન કે જ્યાં વેપાર કરવા માંગે છે તેનું નામ ${valOrBlank(firmName, 115)}, સરનામું ${valOrBlank(fullBizAddr, 210)} સ્થળે આવેલ છે. તે જગ્યા ઉપરના ચતુર્દિશા વચ્ચે આવેલ છે. સદર જગ્યાના પ્લાન મુજબની જગ્યા છે/ નથી. સદર જગ્યાની માલિકી ${blank(150)} ની છે. અને કબજેદારમાં ${blank(190)} નામો ચાલે છે. દુકાનનો એરીયા આશરે ${blank(75)} ચો.મી. છે. સદર જગ્યા ભાડા કરારની છે/ નથી. ભાડા કરાર ${blank(175)} ના નામે કરેલ છે. જગ્યા ઉપરનું બાંધકામ કાચુ/ પાકુ છે. તેમજ ${blank(35)} બારી તથા ${blank(35)} બારણાં આવેલ છે. દારૂખાનાના વેચાણના કામે આજુબાજુ વાળાને વાંધો છે/ નથી. સદર જગ્યાનો વિસ્તાર રહેણાંકનો છે/નથી. અરજદારશ્રી હાલ ${blank(105)} નો ધંધો કરે છે. તેઓ ${blank(90)} ના પ્રમાણમાં દારૂખાનું વેચાણ કરવા માંગે છે. જગ્યાના સ્થળે ફાયર સેફ્ટીના કામે અગ્ની શામક યંત્રની સગવડ છે/ નથી તથા રેતી ભરેલી ડોલની સગવડ રાખવામાં આવેલ છે/નથી.
  </p>

  <p class="tf-panch-body">
    ઉપર મુજબનો જવાબ અમારા લખાવ્યા મુજબનો સાચો અને ખરો છે જે અમોએ કોઈપણ જાતના દબાણમાં કે ધાક-ધમકીમાં આવ્યા સિવાય લખાવેલ છે જે અમોએ વાંચી/ સાંભળી તે બદલ અમોએ નીચે સહી કરેલ છે.
  </p>

  <div class="tf-panch-foot">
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
<div class="tf-page">
  <div class="tf-dual-page" style="min-height:262mm;justify-content:space-around">
    ${challanBlock()}
    ${cutLine()}
    ${challanBlock()}
  </div>
</div>

<!-- PAGE 15 -->
<div class="tf-page">
  <div class="tf-dual-page" style="min-height:262mm;justify-content:space-around">
    ${challanBlock()}
    ${cutLine()}
    ${challanBlock()}
  </div>
</div>
`;
}
