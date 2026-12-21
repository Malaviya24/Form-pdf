import { clean, date, esc } from '../../shared/helpers.js';

export default function renderExhibitMarkingApplication(d = {}) {
  const appDate = date(d.date);
  const party = clean(d.represented_party);
  const caseNo = clean(d.case_number);
  const exFrom = clean(d.exhibit_from);
  const exTo = clean(d.exhibit_to);

  const dotField = (v, minWidthPx = 90) => {
    const s = clean(v);
    if (s) return `<span class="ema-dot-val">${esc(s)}</span>`;
    return `<span class="ema-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const spaceField = (v, minWidthPx = 42) => {
    const s = clean(v);
    if (s) return `<span class="ema-val-bold">${esc(s)}</span>`;
    return `<span class="ema-gap-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const plainVal = (v) => {
    const s = clean(v);
    return s ? `<span class="ema-val-bold">${esc(s)}</span>` : '';
  };

  return `
<style>
  .ema-page {
    font-size: 11pt;
    line-height: 1.88;
    color: #000;
    padding: 46px 6px 0 6px;
  }
  .ema-top-court {
    font-size: 11pt;
    line-height: 1.95;
    margin-bottom: 14px;
    overflow-wrap: anywhere;
  }
  .ema-case-no {
    text-align: center;
    margin: 0 0 42px 0;
    font-size: 11pt;
    overflow-wrap: anywhere;
  }
  .ema-dot-blank {
    display: inline-block;
    border-bottom: 1.2px dotted #000;
    height: 1em;
    vertical-align: baseline;
  }
  .ema-dot-val {
    font-weight: 700;
    border-bottom: 1.2px dotted #000;
    padding: 0 5px;
    overflow-wrap: anywhere;
  }
  .ema-gap-blank {
    display: inline-block;
    min-height: 1em;
  }
  .ema-val-bold {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .ema-parties {
    margin: 0 0 38px 0;
    line-height: 2.05;
    overflow-wrap: anywhere;
  }
  .ema-party-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 4px;
  }
  .ema-party-lbl {
    flex-shrink: 0;
    white-space: nowrap;
  }
  .ema-party-val {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .ema-vs {
    margin: 4px 0 4px 0;
  }
  .ema-title {
    font-size: 14pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 0 0 32px 0;
  }
  .ema-para {
    text-align: justify;
    margin: 0 0 38px 0;
    line-height: 1.98;
    overflow-wrap: anywhere;
  }
  .ema-foot {
    margin-top: 28px;
    line-height: 2.15;
    break-inside: avoid;
  }
  .ema-foot table {
    width: 65%;
    border-collapse: collapse;
  }
  .ema-foot td {
    border: none;
    padding: 3px 4px 3px 0;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
</style>

<div class="ema-page">
  <div class="ema-top-court">
    ${dotField(d.court_place, 108)}ના મહેરબાન ${dotField(d.court_judge_title, 76)} જજ સાહેબની કોર્ટમાં, મુ ${dotField(d.court_station, 56)}
  </div>

  <div class="ema-case-no">
    કે.નંબર :- ${caseNo ? plainVal(caseNo) : '<span style="display:inline-block;min-width:22px;"></span>/20'}
  </div>

  <div class="ema-parties">
    <div class="ema-party-row">
      <span class="ema-party-lbl">ફરીયાદી :</span>
      <div class="ema-party-val">${plainVal(d.complainant_name)}</div>
    </div>
    <div class="ema-vs">વિરુધ્ધ</div>
    <div class="ema-party-row">
      <span class="ema-party-lbl">આરોપી :</span>
      <div class="ema-party-val">${plainVal(d.opponent_name)}</div>
    </div>
  </div>

  <div class="ema-title">દસ્તાવેજી પુરાવાને આંકે પાડવા માટેની અરજી.</div>

  <p class="ema-para">
    સદરહુ કામના ${dotField(party, 118)} તરફે નમ્રતા પૂર્વકની અરજ છે કે, આ કામના ${dotField(party, 130)} તરફે આજરોજ જુદા લીસ્ટથી નિશાની. ${spaceField(exFrom, 32)} / થી. ${spaceField(exTo, 36)} નિશાની / સુધી તમામ અસલ / પ્રમાણીક દસ્તાવેજી પુરાવા નામદાર કોર્ટમાં રજુ છે જે દસ્તાવેજી પુરાવા ને ધ્યાને લઇ તેને આંકે પાડવા ન્યાયના હિત માં મહેરબાન રહે હુકમ ફરમાશોજી.
  </p>

  <div class="ema-foot">
    <table>
      <tr>
        <td style="width:52px;">સ્થળ :</td>
        <td>${plainVal(d.place)}</td>
      </tr>
      <tr>
        <td>તા :</td>
        <td>${plainVal(appDate)}</td>
      </tr>
    </table>
  </div>
</div>
`;
}
