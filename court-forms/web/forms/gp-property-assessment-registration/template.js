import { clean, date, esc } from '../../shared/helpers.js';

export default function renderGpPropertyAssessmentRegistration(d = {}) {
  const appDate = date(d.date);

  const dotField = (v, minWidthPx = 110) => {
    const s = clean(v);
    if (s) return `<span class="gp9-dot-val">${esc(s)}</span>`;
    return `<span class="gp9-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const lineField = (v, minWidthPx = 90) => {
    const s = clean(v);
    if (s) return `<span class="gp9-line-val">${esc(s)}</span>`;
    return `<span class="gp9-line-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  return `
<style>
  @page { size: A4; margin: 13mm 15mm 12mm 15mm; }
  .gp9-page {
    font-size: 10.2pt;
    line-height: 1.62;
    color: #000;
  }
  .gp9-title-box {
    border: 1.6px solid #000;
    padding: 8px 16px;
    text-align: center;
    font-size: 14.5pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 0 0 18px 0;
  }
  .gp9-top-right {
    margin-left: 43%;
    margin-bottom: 10px;
    line-height: 1.85;
    overflow-wrap: anywhere;
  }
  .gp9-to {
    margin: 0 0 18px 0;
    line-height: 1.82;
    overflow-wrap: anywhere;
  }
  .gp9-dot-blank {
    display: inline-block;
    border-bottom: 1.3px dotted #000;
    height: 0.95em;
    vertical-align: baseline;
  }
  .gp9-dot-val {
    font-weight: 700;
    border-bottom: 1.3px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .gp9-line-blank {
    display: inline-block;
    border-bottom: 1.2px solid #000;
    height: 0.95em;
    vertical-align: baseline;
  }
  .gp9-line-val {
    font-weight: 700;
    border-bottom: 1.2px solid #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .gp9-subject {
    text-align: center;
    font-weight: 700;
    margin: 12px 0 24px 0;
    font-size: 10.6pt;
  }
  .gp9-body {
    text-indent: 40px;
    text-align: left;
    margin: 0 0 38px 0;
    line-height: 2.15;
    overflow-wrap: anywhere;
  }
  .gp9-mid-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 18px;
    margin-bottom: 34px;
    break-inside: avoid;
  }
  .gp9-encl {
    width: 60%;
    line-height: 1.78;
    font-size: 9.8pt;
    overflow-wrap: anywhere;
  }
  .gp9-sig-box {
    width: 36%;
    text-align: center;
    padding-top: 2px;
  }
  .gp9-sig-space {
    min-height: 54px;
  }
  .gp9-sig-line {
    border-bottom: 1.3px dotted #000;
    width: 100%;
    height: 1px;
  }
  .gp9-office-wrap {
    display: flex;
    justify-content: center;
    margin-top: 12px;
    break-inside: avoid;
  }
  .gp9-office-box {
    width: 56%;
    max-width: 300px;
    border: 1.6px solid #000;
    padding: 8px 14px 20px 14px;
    line-height: 1.85;
  }
  .gp9-office-title {
    text-align: center;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    font-size: 10.8pt;
    margin-bottom: 6px;
  }
</style>

<div class="gp9-page">
  <div class="gp9-title-box">આકારણી પત્રકે મિલકતની નોંધણી કરવા માટેની.અરજી</div>

  <div class="gp9-top-right">
    <div>અરજદારનું નામ:- ${dotField(d.name, 175)}</div>
    <div>સરનામું:- ${dotField(d.current_address, 210)}</div>
    <div>મોબાઈલ નં:- ${dotField(d.mobile, 195)}</div>
    <div>તારીખ:- ${dotField(appDate, 215)}</div>
  </div>

  <div class="gp9-to">
    પ્રતિશ્રી,<br>
    તલાટી કમ મંત્રી, .<br>
    ગ્રામ પંચાયત ${dotField(d.panchayat_name, 120)}
  </div>

  <div class="gp9-subject">વિષય:- આકારણી પત્રકે મિલકતની નોંધણી કરવા બાબત.</div>

  <p class="gp9-body">
    સવિનય ઉપરોકત વિષયના અનુસંધાને જણાવવાનું કે મોજે ગામ:- ${lineField(d.village, 95)} તા:-${lineField(d.office_taluka, 68)} જિ-${lineField(d.office_district, 56)} ના સર્વે નં. ${lineField(d.revenue_survey_no, 85)} ના ક્ષેત્રફળ (ચો.મી) ${lineField(d.plot_area, 72)} જમીનમાં ${lineField(d.construction_area_details, 95)} બાંધકામ કરેલ છે જે મિલકતની આકારણી પત્રકે નોંધણી કરવા અરજ છે.
  </p>

  <div class="gp9-mid-grid">
    <div class="gp9-encl">
      <div>બિડાણ:-</div>
      <div>૧.બાંધકામની પરવાનગી</div>
      <div>૨.નળ કનેક્શનની પાવતી</div>
      <div>૩.${dotField(d.deed_doc_type, 82)}દસ્તાવેજ ની નકલ.</div>
      <div>૪.અરજદારનું આધારકાર્ડ</div>
      <div>૫.૭/૧૨ ની નકલ</div>
      <div>૬.સહભાગીદારોની સંમતી(સંયુક્ત માલિકીના કિસ્સામાં)</div>
      <div>૭.અન્ય</div>
    </div>
    <div class="gp9-sig-box">
      <div>અરજદારની સહી</div>
      <div class="gp9-sig-space"></div>
      <div class="gp9-sig-line"></div>
    </div>
  </div>

  <div class="gp9-office-wrap">
    <div class="gp9-office-box">
      <div class="gp9-office-title">કચેરીના ઉપયોગ માટે</div>
      <div>ઠરાવ નંબર</div>
      <div>તારીખ:-</div>
      <div>નિર્ણય:-</div>
    </div>
  </div>
</div>
`;
}
