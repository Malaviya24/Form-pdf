import { clean, esc } from '../../shared/helpers.js';

export default function renderGpProfessionTaxRegisterEntry(d = {}) {
  const area = clean(d.market_area);

  const dotField = (v, minWidthPx = 150) => {
    const s = clean(v);
    if (s) return `<span class="gp1-dot-val">${esc(s)}</span>`;
    return `<span class="gp1-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  return `
<style>
  .gp1-page {
    font-size: 11.2pt;
    line-height: 2.05;
    color: #000;
    padding: 58px 26px 0 26px;
  }
  .gp1-to {
    line-height: 2.25;
    margin-bottom: 34px;
    overflow-wrap: anywhere;
  }
  .gp1-subject {
    margin: 0 0 38px 98px;
    line-height: 1.85;
    overflow-wrap: anywhere;
  }
  .gp1-body {
    text-align: left;
    margin: 0 0 64px 0;
    line-height: 2.25;
    overflow-wrap: anywhere;
  }
  .gp1-dot-blank {
    display: inline-block;
    border-bottom: 1.3px dotted #000;
    height: 1em;
    vertical-align: baseline;
  }
  .gp1-dot-val {
    font-weight: 700;
    border-bottom: 1.3px dotted #000;
    padding: 0 5px;
    overflow-wrap: anywhere;
  }
  .gp1-foot {
    display: flex;
    justify-content: flex-end;
    margin-top: 28px;
    padding-right: 12px;
    break-inside: avoid;
  }
  .gp1-sig-box {
    min-width: 190px;
    text-align: center;
  }
  .gp1-sig-space {
    min-height: 54px;
  }
</style>

<div class="gp1-page">
  <div class="gp1-to">
    પ્રતિશ્રી,<br>
    મે, વ્યવસાય વેરા અધિકારીશ્રી,<br>
    ${dotField(d.panchayat_name, 200)},
  </div>

  <div class="gp1-subject">
    વિષય - વ્યવસાય વેરા રજીસ્ટરેધંધાની નોંધ કરવા બાબત.
  </div>

  <p class="gp1-body">
    સવિનય સાથે હું નીચે સહી કરનાર શ્રી ${dotField(d.name, 195)} રહે. ${dotField(area, 125)} ની નમ્ર વિનંતી કે ${dotField(area, 130)}માં ${dotField(d.business_start_period, 100)} માસ /વર્ષ થી ${dotField(d.business_name, 240)} ના નામથી ધંધો શરૂ કરેલ છે. તેનો વાર્ષિક ટર્ન ઓવર રૂ. ${dotField(d.annual_turnover_num, 145)} અંકે રૂપિયા ${dotField(d.annual_turnover_words, 205)} જેટલો થાય તેમ છે. તો સદર ધંધો વ્યવસાય વેરા રજીસ્ટરે નોંધ કરી આપવા વિનંતી છે.
  </p>

  <div class="gp1-foot">
    <div class="gp1-sig-box">
      <div class="gp1-sig-space"></div>
      <div>આપનો વિશ્વાસુ</div>
    </div>
  </div>
</div>
`;
}
