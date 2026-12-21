import { clean, date, esc } from '../../shared/helpers.js';

export default function renderGpSamePersonCertificateTalati(d = {}) {
  const appDate = date(d.date);

  const dotField = (v, minWidthPx = 95) => {
    const s = clean(v);
    if (s) return `<span class="gp21-dot-val">${esc(s)}</span>`;
    return `<span class="gp21-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  return `
<style>
  @page { size: A4; margin: 18mm 20mm 16mm 20mm; }
  .gp21-wrap {
    font-size: 11pt;
    line-height: 1.9;
    color: #000;
  }
  .gp21-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 20px;
    margin-bottom: 10px;
  }
  .gp21-photo {
    width: 35mm;
    height: 45mm;
    border: 1.1px solid #000;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 10.5pt;
    flex-shrink: 0;
    box-sizing: border-box;
    text-align: center;
    line-height: 1.3;
  }
  .gp21-top-right {
    flex: 1;
    text-align: right;
    line-height: 2.15;
    overflow-wrap: anywhere;
  }
  .gp21-title {
    text-align: center;
    font-size: 16.5pt;
    font-weight: 700;
    margin: -18px 0 22px 0;
  }
  .gp21-body {
    text-indent: 145px;
    text-align: left;
    line-height: 2.25;
    margin: 0 0 64px 0;
    overflow-wrap: anywhere;
  }
  .gp21-dot-blank {
    display: inline-block;
    border-bottom: 1.2px dotted #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .gp21-dot-val {
    font-weight: 700;
    border-bottom: 1.2px dotted #000;
    padding: 0 5px;
    overflow-wrap: anywhere;
  }
  .gp21-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 24px;
    line-height: 1.95;
    break-inside: avoid;
  }
  .gp21-foot-right {
    text-align: center;
    min-width: 220px;
  }
</style>

<!-- PAGE 1 -->
<div class="gp21-wrap">
  <div class="gp21-top">
    <div class="gp21-photo">
      <div>ફોટો</div>
      <div>અહિ</div>
      <div>ચોટાળવો</div>
    </div>
    <div class="gp21-top-right">
      <div>${dotField(d.panchayat_name, 118)}ગ્રામ પંચાતય કચેરી</div>
      <div>તા.${dotField(d.taluka, 112)}જી.${dotField(d.district, 98)}</div>
      <div>તારીખ:-${dotField(appDate, 178)}</div>
    </div>
  </div>

  <div class="gp21-title">-: દાખલો :-</div>

  <p class="gp21-body">
    આથી દાખલો લખી આપવામાં આવે છે કે ${dotField(d.taluka, 108)}તાલુકાના ${dotField(d.village, 118)}ગામના રહીશ/ખાતેદારશ્રી ${dotField(d.name, 260)} અને શ્રી${dotField(d.alternate_name, 290)} એ બંને એક જ વ્યકિત છે. ${dotField(d.surname, 150)}એ તેમની અટક છે અને${dotField(d.caste, 165)} એ તેમની જ્ઞાતી છે. તેમનું આધાર કાર્ડ/એલ.સી/ઈલેકશન કાર્ડ પરથી ખાત્રી કરી દાખલો લખી આપવામાં આવે છે.
  </p>

  <div class="gp21-foot">
    <div>
      <div>સ્થળ:-</div>
      <div>તારીખ:-</div>
    </div>
    <div class="gp21-foot-right">
      <div>તલાટી-કમ-મંત્રી</div>
      <div>${dotField(d.panchayat_name, 118)}ગ્રામપંચાયત</div>
    </div>
  </div>
</div>
`;
}
