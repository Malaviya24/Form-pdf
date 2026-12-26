import { esc } from '../../shared/helpers.js';
import {
  cleanStr,
  combineAddressMobile,
  formatDateDDMMYYYY,
  formatIndianAmount,
  normalizePan,
  resolveDutyPayerName,
} from './logic.js';

function checkBox(checked) {
  return `<span class="es-chk${checked ? ' es-chk-on' : ''}">${checked ? '&#10003;' : ''}</span>`;
}

function charBoxes(value, count, boxClass = 'es-pan-cell') {
  const chars = String(value || '');
  return Array.from({ length: count })
    .map((_, i) => `<td class="${boxClass}">${esc(chars[i] || '')}</td>`)
    .join('');
}

export default function renderEStampingForm3(data = {}) {
  const dateStr = formatDateDDMMYYYY(data.date);
  const stampArticle = cleanStr(data.stamp_article);
  const regType = cleanStr(data.registration_type);
  const dutyAmtRaw = formatIndianAmount(data.stamp_duty_amount);
  const dutyAmtDisplay = dutyAmtRaw ? `${dutyAmtRaw}/-` : '';
  const dutyWords = cleanStr(data.stamp_duty_words);
  const stampDesc = cleanStr(data.stamp_purpose_desc);
  const consAmtRaw = formatIndianAmount(data.consideration_amount);
  const consAmtDisplay = consAmtRaw ? `${consAmtRaw}/-` : '';

  const p1Name = cleanStr(data.first_party_name);
  const p1AddrMob = combineAddressMobile(data.first_party_address, data.first_party_mobile);
  const p1Pan = normalizePan(data.first_party_pan);

  const p2Name = cleanStr(data.second_party_name);
  const p2AddrMob = combineAddressMobile(data.second_party_address, data.second_party_mobile);
  const p2Pan = normalizePan(data.second_party_pan);

  const dutyPayer = cleanStr(data.duty_payer);
  const payMode = cleanStr(data.payment_mode);
  const repName = cleanStr(data.representative_name);

  const receiptPayerName = resolveDutyPayerName(data);
  const receiptAmount = dutyAmtRaw ? `₹ ${dutyAmtRaw}/-` : '';

  return `
<style>
  @page { size: A4 portrait; margin: 9mm 11mm 9mm 11mm; }
  .es-page {
    font-family: 'Noto Sans Gujarati', 'Noto Serif Gujarati', 'Shruti', 'Noto Sans', sans-serif;
    font-size: 9.4pt;
    line-height: 1.38;
    color: #000;
    box-sizing: border-box;
    width: 100%;
  }
  .es-frame {
    border: 1.8px solid #000;
    width: 100%;
    box-sizing: border-box;
  }
  .es-tbl {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
  }
  .es-tbl td, .es-tbl th {
    border: 1px solid #000;
    padding: 4px 6px;
    vertical-align: middle;
    overflow-wrap: anywhere;
    font-size: 9.3pt;
  }
  .es-hdr-cell {
    background: #f5f5f5;
    padding: 7px 10px !important;
    border-bottom: 1.6px solid #000 !important;
  }
  .es-hdr-wrap {
    width: 100%;
    border-collapse: collapse;
  }
  .es-hdr-wrap > tbody > tr > td,
  .es-hdr-wrap > tr > td {
    border: none !important;
    padding: 0 !important;
    vertical-align: middle;
  }
  .es-title-gu {
    font-size: 13pt;
    font-weight: 700;
    text-align: center;
    letter-spacing: 0.1px;
  }
  .es-subtitle-en {
    font-size: 8.6pt;
    font-weight: 600;
    text-align: center;
    color: #111;
    margin-top: 2px;
  }
  .es-sec-hdr {
    background: #eaeaea;
    text-align: center;
    font-weight: 700;
    font-size: 10pt;
    padding: 4px 6px !important;
  }
  .es-lbl {
    font-weight: 600;
    white-space: nowrap;
  }
  .es-val {
    font-weight: 700;
    font-size: 9.8pt;
  }
  .es-chk {
    display: inline-block;
    width: 12px;
    height: 12px;
    border: 1.2px solid #000;
    text-align: center;
    line-height: 11px;
    font-size: 9.5pt;
    font-weight: 700;
    vertical-align: middle;
    margin-right: 4px;
    background: #fff;
  }
  .es-chk-on {
    background: #fff;
  }
  .es-chk-opt {
    display: inline-block;
    margin-right: 14px;
    white-space: nowrap;
    font-weight: 600;
    font-size: 9.2pt;
  }
  .es-desc-cell {
    vertical-align: top !important;
    padding: 6px 9px !important;
    height: 132px;
  }
  .es-desc-lines {
    background-image: repeating-linear-gradient(
      to bottom,
      transparent 0px,
      transparent 27px,
      #888 27px,
      #888 28px
    );
    min-height: 112px;
    line-height: 28px;
    font-weight: 700;
    font-size: 9.5pt;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .es-addr-cell {
    vertical-align: top !important;
    height: 44px;
    font-weight: 700;
    line-height: 1.42;
  }
  .es-pan-tbl {
    border-collapse: collapse;
    width: auto;
  }
  .es-pan-cell {
    width: 24px;
    height: 22px;
    border: 1px solid #000 !important;
    text-align: center;
    font-weight: 700;
    font-size: 9.8pt;
    padding: 0 !important;
    font-family: 'Noto Sans', Arial, sans-serif;
  }
  .es-off-box {
    width: 21px;
    height: 21px;
    border: 1px solid #000 !important;
    text-align: center;
    padding: 0 !important;
    background: #fff;
  }
  .es-off-grid {
    border-collapse: collapse;
  }
  .es-off-lbl {
    font-weight: 700;
    font-size: 8.3pt;
    font-family: 'Noto Sans', Arial, sans-serif;
    letter-spacing: 0.2px;
    white-space: nowrap;
  }
  .es-sig-cell {
    vertical-align: top !important;
    padding: 3px 6px !important;
    height: 42px;
    font-size: 8.2pt;
    color: #111;
  }
  .es-receipt-cell {
    padding: 8px 10px 9px 10px !important;
    vertical-align: top !important;
    border-top: 1.6px dashed #000 !important;
  }
  .es-receipt-inner {
    width: 100%;
    border-collapse: collapse;
  }
  .es-receipt-inner td {
    border: none !important;
    padding: 2px 0 !important;
    vertical-align: middle;
  }
  .es-blank-line {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    min-width: 170px;
    height: 0.9em;
    vertical-align: baseline;
  }
  .es-dot-val {
    font-weight: 700;
    border-bottom: 1.1px dotted #000;
    padding: 0 8px 1px 6px;
    display: inline-block;
    min-width: 170px;
    overflow-wrap: anywhere;
  }
  .es-seal {
    width: 66px;
    height: 66px;
    border: 1.2px solid #222;
    border-radius: 50%;
    margin-left: auto;
  }
</style>

<div class="es-page">
  <div class="es-frame">
    <table class="es-tbl">
      <!-- Generic ACC Header -->
      <tr>
        <td colspan="12" class="es-hdr-cell">
          <div class="es-title-gu">ઇ-સ્ટેમ્પીંગ અરજી પત્રક ફોર્મ નં. ૩ (નિયમ-૨૧)</div>
          <div class="es-subtitle-en">Authorised Collection Center (ACC) of SHCIL e-Stamping</div>
        </td>
      </tr>

      <!-- Row 1: Date & Stamp Article -->
      <tr>
        <td colspan="2" class="es-lbl">તારીખ</td>
        <td colspan="3" class="es-val">${esc(dateStr)}</td>
        <td colspan="3" class="es-lbl"># સ્ટેમ્પ આર્ટીકલ</td>
        <td colspan="4" class="es-val">${esc(stampArticle)}</td>
      </tr>

      <!-- Row 2: Registration Type -->
      <tr>
        <td colspan="12" style="padding: 6px 8px;">
          <span class="es-lbl" style="margin-right:16px;">#</span>
          <span class="es-chk-opt">${checkBox(regType === 'નોંધણી પાત્ર')} નોંધણી પાત્ર</span>
          <span class="es-chk-opt">${checkBox(regType === 'બિન નોંધણી પાત્ર')} બિન નોંધણી પાત્ર</span>
        </td>
      </tr>

      <!-- Row 3: Stamp Duty Amount -->
      <tr>
        <td colspan="3" class="es-lbl">સ્ટેમ્પ ડ્યુટીની રકમ</td>
        <td colspan="1" style="text-align:center; font-weight:700; font-size:10.5pt;">₹ *</td>
        <td colspan="3" class="es-val" style="font-size:10.5pt;">${esc(dutyAmtDisplay)}</td>
        <td colspan="5" class="es-val">${dutyWords ? esc(dutyWords) : ''}</td>
      </tr>

      <!-- Purpose / Property Description -->
      <tr>
        <td colspan="12" class="es-sec-hdr">*સ્ટેમ્પનો હેતુ / મિલ્કતનું વર્ણન</td>
      </tr>
      <tr>
        <td colspan="12" class="es-desc-cell">
          <div class="es-desc-lines">${esc(stampDesc)}</div>
        </td>
      </tr>

      <!-- Consideration Amount -->
      <tr>
        <td colspan="3" class="es-lbl">મિલકતની રકમ</td>
        <td colspan="1" style="text-align:center; font-weight:700; font-size:10.5pt;">₹</td>
        <td colspan="8" class="es-val">${esc(consAmtDisplay)}</td>
      </tr>

      <!-- First Party Details -->
      <tr>
        <td colspan="12" class="es-sec-hdr">પ્રથમ પક્ષકારની માહિતી</td>
      </tr>
      <tr>
        <td colspan="2" class="es-lbl">નામ *</td>
        <td colspan="10" class="es-val" style="height:28px;">${esc(p1Name)}</td>
      </tr>
      <tr>
        <td colspan="3" class="es-lbl" style="vertical-align:top; padding-top:8px;">સરનામું અને<br/>મોબાઈલ નંબર #</td>
        <td colspan="9" class="es-addr-cell">${esc(p1AddrMob)}</td>
      </tr>
      <tr>
        <td colspan="3" class="es-lbl">પાન નંબર</td>
        <td colspan="9" style="padding:5px 7px;">
          <table class="es-pan-tbl"><tr>${charBoxes(p1Pan, 10, 'es-pan-cell')}</tr></table>
        </td>
      </tr>

      <!-- Second Party Details -->
      <tr>
        <td colspan="12" class="es-sec-hdr">બીજા પક્ષકારની માહિતી</td>
      </tr>
      <tr>
        <td colspan="2" class="es-lbl">નામ *</td>
        <td colspan="10" class="es-val" style="height:28px;">${esc(p2Name)}</td>
      </tr>
      <tr>
        <td colspan="3" class="es-lbl" style="vertical-align:top; padding-top:8px;">સરનામું અને<br/>મોબાઈલ નંબર</td>
        <td colspan="9" class="es-addr-cell">${esc(p2AddrMob)}</td>
      </tr>
      <tr>
        <td colspan="3" class="es-lbl">પાન નંબર</td>
        <td colspan="9" style="padding:5px 7px;">
          <table class="es-pan-tbl"><tr>${charBoxes(p2Pan, 10, 'es-pan-cell')}</tr></table>
        </td>
      </tr>

      <!-- Stamp Duty Payment Details -->
      <tr>
        <td colspan="12" class="es-sec-hdr">સ્ટેમ્પ ડ્યુટીની ચૂકવણીની વિગત</td>
      </tr>
      <tr>
        <td colspan="5" class="es-lbl">સ્ટેમ્પ ડ્યુટીની ચૂકવણી કરનાર #</td>
        <td colspan="7">
          <span class="es-chk-opt">${checkBox(dutyPayer === 'પ્રથમ પક્ષકાર')} પ્રથમ પક્ષકાર</span>
          <span class="es-chk-opt">${checkBox(dutyPayer === 'બીજા પક્ષકાર')} બીજા પક્ષકાર</span>
        </td>
      </tr>
      <tr>
        <td colspan="5" class="es-lbl">ચૂકવણીનો પ્રકાર</td>
        <td colspan="7">
          <span class="es-chk-opt">${checkBox(payMode === 'કેશ')} કેશ</span>
          <span class="es-chk-opt">${checkBox(payMode === 'ચેક')} ચેક</span>
          <span class="es-chk-opt">${checkBox(payMode === 'ડિઝીટલ')} ડિઝીટલ</span>
        </td>
      </tr>

      <!-- Declaration & Signatures (no circled X) -->
      <tr>
        <td colspan="8" style="font-size:8.9pt; line-height:1.5; padding:7px 8px;">
          <div>ઉપર દર્શાવેલ તમામ માહિતી મારી જાણ મુજબની સંપૂર્ણ અને સાચી છે.</div>
          <div>સ્ટેમ્પનું પ્રિવ્યુ કોમ્પ્યુટર પર ચકાસણી કરવામાં આવેલ છે.</div>
        </td>
        <td colspan="4" class="es-sig-cell">સહી</td>
      </tr>
      <tr>
        <td colspan="3" class="es-lbl" style="font-size:9pt;">પક્ષકાર/પ્રતિનિધીનું નામ</td>
        <td colspan="5" class="es-val" style="height:36px;">${esc(repName)}</td>
        <td colspan="4" class="es-sig-cell" style="height:32px;">સહી</td>
      </tr>

      <!-- Office Use Only (kept blank) -->
      <tr>
        <td colspan="5" class="es-sec-hdr" style="text-align:left; padding-left:8px !important;">એ.સી.સી. / ઓફિસ ઉપયોગ માટે</td>
        <td colspan="7" style="padding:4px 7px;">
          <table class="es-hdr-wrap">
            <tr>
              <td class="es-lbl" style="font-size:8.6pt; padding-right:8px !important; white-space:nowrap;">કલર પેપર સ્ટેશનરી નંબર :-</td>
              <td style="text-align:right;"><table class="es-off-grid" style="margin-left:auto;"><tr>${charBoxes('', 8, 'es-off-box')}</tr></table></td>
            </tr>
          </table>
        </td>
      </tr>
      <tr>
        <td colspan="8" style="padding:5px 7px;">
          <table class="es-hdr-wrap">
            <tr>
              <td class="es-off-lbl" style="width:52px;">SUBIN-</td>
              <td><table class="es-off-grid"><tr>${charBoxes('', 14, 'es-off-box')}</tr></table></td>
            </tr>
          </table>
        </td>
        <td colspan="4" class="es-sig-cell" style="height:34px;">USER Signature</td>
      </tr>
      <tr>
        <td colspan="8" style="padding:5px 7px;">
          <table class="es-hdr-wrap">
            <tr>
              <td class="es-off-lbl" style="width:52px;">IN-GJ</td>
              <td><table class="es-off-grid"><tr>${charBoxes('', 14, 'es-off-box')}</tr></table></td>
            </tr>
          </table>
        </td>
        <td colspan="4" class="es-sig-cell" style="height:34px;">SUPERVISOR Signature</td>
      </tr>

      <!-- Bottom Receipt Strip -->
      <tr>
        <td colspan="12" class="es-receipt-cell">
          <div style="text-align:center; font-weight:700; font-size:9.8pt; margin-bottom:10px;">
            રસીદ : (આ સ્ટેમ્પ સર્ટીફીકેટ પુરાવા તરીકે માન્ય નથી)
          </div>
          <table class="es-receipt-inner">
            <tr>
              <td style="width:76%; vertical-align:middle;">
                <div style="margin-bottom:12px;">
                  <span class="es-lbl">સ્ટેમ્પ ડ્યુટી ચુકવનારનું નામ : </span>
                  ${receiptPayerName ? `<span class="es-dot-val">${esc(receiptPayerName)}</span>` : `<span class="es-blank-line"></span>`}
                </div>
                <div>
                  <span class="es-lbl">સ્ટેમ્પ ડ્યુટીની રકમ : </span>
                  ${receiptAmount ? `<span class="es-dot-val" style="min-width:120px;">${esc(receiptAmount)}</span>` : `<span class="es-blank-line" style="min-width:120px;"></span>`}
                </div>
              </td>
              <td style="width:24%; text-align:right; vertical-align:middle;">
                <div class="es-seal"></div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </div>
</div>
`;
}
