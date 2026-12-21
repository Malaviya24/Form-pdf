import { clean, date, esc } from '../../shared/helpers.js';

export default function renderGpIncomeCertificateTalati(d = {}) {
  const appDate = date(d.date);
  const fy = clean(d.financial_year);

  const dotField = (v, minWidthPx = 95) => {
    const s = clean(v);
    if (s) return `<span class="gp19-dot-val">${esc(s)}</span>`;
    return `<span class="gp19-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const yearHtml = fy
    ? `<span class="gp19-dot-val">${esc(fy)}</span>`
    : `<span class="gp19-fy-skel">૨૦&nbsp;&nbsp;/૨૦&nbsp;</span>`;

  return `
<style>
  @page { size: A4; margin: 22mm 22mm 18mm 22mm; }
  .gp19-wrap {
    font-size: 11.2pt;
    line-height: 1.9;
    color: #000;
  }
  .gp19-top-right {
    margin-left: 48%;
    text-align: right;
    line-height: 2.1;
    margin-bottom: 58px;
    overflow-wrap: anywhere;
  }
  .gp19-title {
    text-align: center;
    font-size: 16pt;
    font-weight: 700;
    margin: 0 0 26px 0;
  }
  .gp19-body {
    text-indent: 62px;
    text-align: left;
    line-height: 2.15;
    margin: 0 0 20px 0;
    overflow-wrap: anywhere;
  }
  .gp19-note {
    margin: 0 0 58px 0;
    padding-left: 16px;
    line-height: 1.85;
  }
  .gp19-dot-blank {
    display: inline-block;
    border-bottom: 1.2px dotted #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .gp19-dot-val {
    font-weight: 700;
    border-bottom: 1.2px dotted #000;
    padding: 0 5px;
    overflow-wrap: anywhere;
  }
  .gp19-fy-skel {
    font-weight: 400;
    padding: 0 2px;
  }
  .gp19-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 24px;
    break-inside: avoid;
    line-height: 1.95;
  }
  .gp19-foot-right {
    text-align: center;
    min-width: 220px;
  }
</style>

<!-- PAGE 1 -->
<div class="gp19-wrap">
  <div class="gp19-top-right">
    <div>${dotField(d.panchayat_name, 118)}ગ્રામ પંચાતય કચેરી</div>
    <div>તા.${dotField(d.taluka, 112)}જી.${dotField(d.district, 95)}</div>
    <div>તારીખ:-${dotField(appDate, 178)}</div>
  </div>

  <div class="gp19-title">-: આવકનો દાખલો :-</div>

  <p class="gp19-body">
    આથી દાખલો લખી આપવામાં આવે છે કે ${dotField(d.taluka, 102)}તાલુકાના ${dotField(d.village, 105)} ગામના શ્રી${dotField(d.name, 225)} રહે.${dotField(d.current_address, 128)} ની વર્ષ ${yearHtml} સુધીની કુલ વાર્ષિક આવક રૂપિયા ${dotField(d.annual_income_num, 132)}અંકે${dotField(d.annual_income_words, 260)}પુરા થાય છે.
  </p>

  <div class="gp19-note">
    ❖ સદર હું પ્રમાણપત્ર વૃધ્ધ સહાય, મુખ્યમંત્રી અમૃતમના લાભ પુરતું જ ઉપયોગમાં લેવાનું રહેશે.
  </div>

  <div class="gp19-foot">
    <div>
      <div>સ્થળ:-</div>
      <div>તારીખ:-</div>
    </div>
    <div class="gp19-foot-right">
      <div>તલાટી-કમ-મંત્રી</div>
      <div>${dotField(d.panchayat_name, 118)}ગ્રામપંચાયત</div>
    </div>
  </div>
</div>
`;
}
