import { clean, esc } from '../../shared/helpers.js';

const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
const EN_TO_GU = (s) => String(s ?? '').replace(/\d/g, (ch) => GU_DIGITS[Number(ch)]);
const SAFE_DATA_IMAGE_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

function formatDateGu(v) {
  const s = clean(v);
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-');
    return EN_TO_GU(`${d}/${m}/${y}`);
  }
  return EN_TO_GU(s);
}

function formatAmountGu(v) {
  const raw = clean(v).replace(/\s*\/-\s*$/, '').trim();
  if (!raw) return '';
  return EN_TO_GU(raw);
}

function parseSafePhotos(raw) {
  const list = Array.isArray(raw)
    ? raw
    : (() => {
        const s = String(raw ?? '').trim();
        if (!s) return [];
        try {
          const parsed = JSON.parse(s);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      })();
  return list
    .map((x) => {
      const s = String(x ?? '').trim();
      return SAFE_DATA_IMAGE_RE.test(s) ? s : '';
    })
    .filter(Boolean)
    .slice(0, 2);
}

export default function renderGeneralTransactionVoucher(d = {}) {
  const giverName = clean(d.giver_name);
  const giverAddress = clean(d.giver_address);
  const receiverName = clean(d.receiver_name);
  const receiverAddress = clean(d.receiver_address);
  const voucherDate = formatDateGu(d.voucher_date);
  const paymentMode = clean(d.payment_mode);
  const amount = formatAmountGu(d.amount);
  const amountWithSlash = amount ? `${amount}/-` : '';
  const amountWords = clean(d.amount_words);
  const workDescription = clean(d.work_description);
  const photos = parseSafePhotos(d.work_photos);

  const joinParty = (name, addr) => [name, addr].filter(Boolean).join(', ');
  const giverLine = joinParty(giverName, giverAddress);
  const receiverLine = joinParty(receiverName, receiverAddress);

  const blank = (minW = 90) => `<span class="gv-blank" style="min-width:${minW}px"></span>`;
  const inlineVal = (v, minW = 70, underline = false) =>
    v
      ? `<strong class="${underline ? 'gv-u' : ''}">${esc(v)}</strong>`
      : blank(minW);

  const photoBoxHtml = (src, alt) => `
    <div class="gv-photo-box">
      ${src ? `<img class="gv-photo-img" src="${src}" alt="${esc(alt)}" />` : ''}
    </div>`;

  return `
<style>
  @page { size: A4 portrait; margin: 11mm 12mm 11mm 12mm; }
  .gv-page {
    font-size: 10.5pt;
    line-height: 1.55;
    color: #000;
    page-break-after: always;
    break-after: page;
  }
  .gv-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .gv-box {
    border: 1.5px solid #000;
    padding: 14px 18px 18px 18px;
    background: #fff;
  }
  .gv-badge-wrap {
    text-align: center;
    margin-bottom: 6px;
  }
  .gv-badge {
    display: inline-block;
    border: 1.8px solid #000;
    padding: 4px 20px;
    font-size: 14pt;
    font-weight: 700;
    box-shadow: 2px 2px 0 #000;
  }
  .gv-date-row {
    text-align: right;
    font-size: 10.2pt;
    margin: 4px 0 6px 0;
  }
  .gv-date-fill {
    display: inline-block;
    min-width: 118px;
    border-bottom: 1.1px solid #000;
    text-align: center;
    font-weight: 700;
    padding: 0 6px;
    min-height: 1.3em;
  }
  .gv-party-line {
    font-size: 10.5pt;
    line-height: 1.58;
    margin-bottom: 5px;
    overflow-wrap: anywhere;
  }
  .gv-party-lbl {
    font-weight: 700;
  }
  .gv-tbl {
    width: 100%;
    border-collapse: collapse;
    margin-top: 12px;
    font-size: 10.1pt;
  }
  .gv-tbl th, .gv-tbl td {
    border: 1.2px solid #000;
    padding: 8px 10px;
    vertical-align: top;
  }
  .gv-tbl th {
    text-align: center;
    font-weight: 700;
    font-size: 10.2pt;
    padding: 6px 8px;
  }
  .gv-desc-body {
    text-align: justify;
    line-height: 1.7;
    margin-bottom: 6px;
  }
  .gv-work-hdr {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 6px 0 4px 0;
  }
  .gv-work-val {
    font-weight: 700;
    min-height: 82px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    line-height: 1.55;
  }
  .gv-amt-col {
    width: 22%;
    text-align: center;
    font-weight: 700;
    font-size: 10.5pt;
  }
  .gv-amt-main {
    min-height: 28px;
    padding-top: 14px;
    overflow-wrap: anywhere;
  }
  .gv-amt-vline {
    width: 1px;
    height: 105px;
    background: #000;
    margin: 12px auto 6px auto;
  }
  .gv-tot-row td {
    padding: 6px 10px;
    vertical-align: middle;
  }
  .gv-tot-inner {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    overflow-wrap: anywhere;
  }
  .gv-u {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .gv-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.92em;
    vertical-align: baseline;
  }
  .gv-sig-wrap {
    margin-left: auto;
    width: 205px;
    text-align: center;
    margin-top: 18px;
  }
  .gv-sig-space {
    height: 36px;
  }
  .gv-sig-line {
    border-top: 1.2px solid #000;
    padding-top: 4px;
    font-weight: 700;
    font-size: 10.2pt;
  }
  .gv-cut {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 14px 0;
    font-size: 9pt;
    color: #111;
  }
  .gv-cut-line {
    flex: 1;
    border-top: 1.1px dashed #222;
  }
  .gv-cut-lbl {
    white-space: nowrap;
  }
  .gv-receipt-body {
    text-indent: 36px;
    text-align: justify;
    font-size: 10.6pt;
    line-height: 1.85;
    margin: 22px 0 32px 0;
    overflow-wrap: anywhere;
  }
  .gv-receipt-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 20px;
    margin-top: 18px;
  }
  .gv-amt-box {
    border: 1.2px solid #000;
    width: 235px;
    padding: 8px 14px;
    text-align: center;
    font-weight: 700;
    font-size: 11pt;
    min-height: 38px;
    overflow-wrap: anywhere;
  }
  .gv-footnote {
    margin-top: 12px;
    font-size: 9.8pt;
    font-weight: 700;
  }
  .gv-p2-title {
    text-align: center;
    font-size: 14pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 4px 0 18px 0;
  }
  .gv-photo-box {
    width: 100%;
    height: 104mm;
    border: 1.4px solid #000;
    margin-bottom: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 6px;
    background: #fff;
    overflow: hidden;
  }
  .gv-photo-img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    display: block;
  }
  .gv-p2-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-top: 14px;
    gap: 16px;
  }
  .gv-p2-date {
    font-size: 10.4pt;
    padding-top: 2px;
  }
  .gv-p2-sigs {
    display: flex;
    gap: 26px;
  }
  .gv-p2-sigs .gv-sig-wrap {
    margin-top: 0;
    width: 185px;
  }
</style>

<!-- PAGE 1 -->
<div class="gv-page">
  <div class="gv-box">
    <div class="gv-badge-wrap"><span class="gv-badge">વાઉચર</span></div>
    <div class="gv-date-row">તા. <span class="gv-date-fill">${esc(voucherDate)}</span></div>
    <div class="gv-party-line"><span class="gv-party-lbl">લખાવી લેનાર :-</span> ${receiverLine ? `<strong>${esc(receiverLine)}</strong>` : blank(240)}</div>
    <div class="gv-party-line"><span class="gv-party-lbl">લખી આપનાર :-</span> ${giverLine ? `<strong>${esc(giverLine)}</strong>` : blank(240)}</div>

    <table class="gv-tbl">
      <thead>
        <tr>
          <th style="width:78%">બાબત</th>
          <th style="width:22%">રૂપિયા / પૈસા</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            <div class="gv-desc-body">
              આથી અમો આ વાઉચર લખી આપી ખાતરી આપીએ છીએ કે, અમોને નીચે બતાવેલ કામ/માલના અર્થે બાજુના કોલમમાં બતાવ્યા મુજબની રકમ અમોને ${inlineVal(paymentMode, 65)} મળેલ છે. જે બદલ અમોએ આ નીચે સહિ કરી આ વાઉચર આપેલ છે.
            </div>
            <div class="gv-work-hdr">કામ/માલની વિગત અને વર્ણન :-</div>
            <div class="gv-work-val">${esc(workDescription)}</div>
          </td>
          <td class="gv-amt-col">
            <div class="gv-amt-main">${esc(amountWithSlash)}</div>
            <div class="gv-amt-vline"></div>
          </td>
        </tr>
        <tr class="gv-tot-row">
          <td>
            <div class="gv-tot-inner">
              <span>અંકે રૂા. ${inlineVal(amountWords, 130)}</span>
              <span style="white-space:nowrap">મળ્યા છે. કુલ રૂા.</span>
            </div>
          </td>
          <td class="gv-amt-col" style="padding:6px 8px">${esc(amountWithSlash)}</td>
        </tr>
      </tbody>
    </table>

    <div class="gv-sig-wrap">
      <div class="gv-sig-space"></div>
      <div class="gv-sig-line">લખી આપનારની સહી</div>
    </div>
  </div>

  <div class="gv-cut">
    <span class="gv-cut-line"></span>
    <span class="gv-cut-lbl">✂ અહીંથી કટ કરવું ✂</span>
    <span class="gv-cut-line"></span>
  </div>

  <div class="gv-box">
    <div class="gv-badge-wrap"><span class="gv-badge">પહોંચ</span></div>
    <div class="gv-date-row">તા. <span class="gv-date-fill">${esc(voucherDate)}</span></div>
    <div class="gv-party-line"><span class="gv-party-lbl">પાવતી લખી આપનાર :-</span> ${giverLine ? `<strong>${esc(giverLine)}</strong>` : blank(240)}</div>
    <div class="gv-party-line"><span class="gv-party-lbl">પાવતી લખાવી લેનાર :-</span> ${receiverLine ? `<strong>${esc(receiverLine)}</strong>` : blank(240)}</div>

    <p class="gv-receipt-body">
      આપના તરફથી રૂ. ${inlineVal(amount, 85)} અંકે શબ્દોમાં ${inlineVal(amountWords, 130, true)} પુરા ${inlineVal(paymentMode, 60, true)} મળ્યા છે. જેની ખાતરી બદલ આ પહોંચ લખી આપવામાં આવે છે.
    </p>

    <div class="gv-receipt-foot">
      <div class="gv-amt-box">રૂ. ${amountWithSlash ? esc(amountWithSlash) : blank(120)}</div>
      <div class="gv-sig-wrap" style="margin-top:0">
        <div class="gv-sig-space"></div>
        <div class="gv-sig-line">લખી આપનારની સહી</div>
      </div>
    </div>
  </div>

  <div class="gv-footnote">સૂચના :- ૫૦૦૦/- થી ઉપરની લેવડ દેવડ માટે રૂ ૧/- ની ટીકીટ લગાડી ઉપર સહી કરવાની રહેશે.</div>
</div>

<!-- PAGE 2 -->
<div class="gv-page">
  <div class="gv-p2-title">કામ/માલ સમાનની વિગતનો ફોટોગ્રાફ્સ</div>
  ${photoBoxHtml(photos[0], 'કામ/માલનો ફોટો ૧')}
  ${photoBoxHtml(photos[1], 'કામ/માલનો ફોટો ૨')}

  <div class="gv-p2-foot">
    <div class="gv-p2-date">તારીખ: <span class="gv-date-fill" style="min-width:140px">${esc(voucherDate)}</span></div>
    <div class="gv-p2-sigs">
      <div class="gv-sig-wrap">
        <div class="gv-sig-space"></div>
        <div class="gv-sig-line">લખી આપનારની સહી</div>
      </div>
      <div class="gv-sig-wrap">
        <div class="gv-sig-space"></div>
        <div class="gv-sig-line">લખાવી લેનારની સહી</div>
      </div>
    </div>
  </div>
</div>
`;
}
