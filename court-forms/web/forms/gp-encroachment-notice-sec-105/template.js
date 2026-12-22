import { clean, esc } from '../../shared/helpers.js';

export default function renderGpEncroachmentNoticeSec105(d = {}) {
  const dotField = (v, minWidthPx = 95) => {
    const s = clean(v);
    if (s) return `<span class="gp23-dot-val">${esc(s)}</span>`;
    return `<span class="gp23-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const details = clean(d.encroachment_details);

  return `
<style>
  @page { size: A4; margin: 22mm 20mm 18mm 20mm; }
  .gp23-wrap {
    font-size: 11pt;
    line-height: 1.68;
    color: #000;
  }
  .gp23-title {
    text-align: center;
    font-size: 15pt;
    font-weight: 700;
    margin: 0 0 6px 0;
  }
  .gp23-subtitle {
    text-align: center;
    font-size: 11pt;
    margin: 0 0 28px 0;
  }
  .gp23-to-line {
    margin: 0 0 18px 0;
    line-height: 1.85;
    overflow-wrap: anywhere;
  }
  .gp23-grid {
    display: flex;
    align-items: flex-start;
    gap: 18px;
    margin-bottom: 44px;
  }
  .gp23-margin-box {
    width: 49%;
    min-height: 235px;
    border: 1.15px solid #000;
    padding: 10px 12px;
    box-sizing: border-box;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font-size: 10.2pt;
    line-height: 1.6;
  }
  .gp23-body-col {
    flex: 1;
    min-width: 0;
  }
  .gp23-body-para {
    text-indent: 54px;
    text-align: justify;
    margin: 0;
    line-height: 1.72;
    font-size: 10.6pt;
  }
  .gp23-dot-blank {
    display: inline-block;
    border-bottom: 1.2px dotted #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .gp23-dot-val {
    font-weight: 700;
    border-bottom: 1.2px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .gp23-foot {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
    break-inside: avoid;
  }
  .gp23-sig-block {
    text-align: center;
    min-width: 195px;
    line-height: 1.9;
  }
</style>

<!-- PAGE 1 -->
<div class="gp23-wrap">
  <div class="gp23-title">દબાણ કરનારને નોટીસ</div>
  <div class="gp23-subtitle">ગુજરાત રાજયના પંચાયતના કાયદાની કલમ ૧૦૫ મુજબ</div>

  <div class="gp23-to-line">
    આથી તમો શ્રી ${dotField(d.encroacher_name, 265)} રહે ${dotField(d.encroacher_address, 145)}
  </div>

  <div class="gp23-grid">
    <div class="gp23-margin-box">${details ? `<strong>${esc(details)}</strong>` : ''}</div>
    <div class="gp23-body-col">
      <p class="gp23-body-para">
        આ નોટીસથી ખબર આપવામાં આવે છે કે મારજીનમાં જણાવ્યા પ્રમાણેનું આપે દબાણ કરી પંચાયત કાયદાનું ઉલંઘન કરેલું છે જેથી આ નોટીસમાં જણાવેલ જગ્યાનું દીન ૭ માં ખુલ્લું કરી પંચાયતને લેખીત ખબર આપવી અને જો ઉપરોકત સમય દરમ્યાન તમોએ કરેલ દબાણ ખુલ્લુ કરશો નહી તો તમારી સામે ગુજરાત રાજયના પંચાયત કાયદાની કલમ ૧૦૫ : ૧ : મુજબના પગલા લેવા પંચાયત તજવીજ કરશે અને કહેવાતું દબાણ તમારા ખર્ચ અને જોખમે ખુલ્લું કરાવશે તેની નોંધ લેશો.
      </p>
    </div>
  </div>

  <div class="gp23-foot">
    <div class="gp23-sig-block">
      <div>સરપંચ</div>
      <div>${dotField(d.panchayat_name, 92)}ગ્રામ પંચાયત</div>
    </div>
  </div>
</div>
`;
}
