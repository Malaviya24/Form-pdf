import { clean, date, esc } from '../../shared/helpers.js';

export default function renderExemptionAdjournmentApplication(d = {}) {
  const appDate = date(d.date);
  const party = clean(d.represented_party);
  const targetParty = clean(d.exempted_party) || party;

  const lineField = (v, minWidthPx = 120) => {
    const s = clean(v);
    if (s) return `<span class="eaa-line-val">${esc(s)}</span>`;
    return `<span class="eaa-line-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const plainVal = (v) => {
    const s = clean(v);
    return s ? `<span class="eaa-val-bold">${esc(s)}</span>` : '';
  };

  return `
<style>
  .eaa-page {
    font-size: 11pt;
    line-height: 1.9;
    color: #000;
    padding: 18px 6px 0 6px;
  }
  .eaa-top-court {
    font-size: 11.4pt;
    font-weight: 700;
    line-height: 1.95;
    margin-bottom: 18px;
    overflow-wrap: anywhere;
  }
  .eaa-case-no {
    display: flex;
    justify-content: flex-end;
    padding-right: 48px;
    margin-bottom: 24px;
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .eaa-line-blank {
    display: inline-block;
    border-bottom: 1.4px solid #000;
    height: 1em;
    vertical-align: baseline;
  }
  .eaa-line-val {
    font-weight: 700;
    border-bottom: 1.4px solid #000;
    padding: 0 5px;
    overflow-wrap: anywhere;
  }
  .eaa-val-bold {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .eaa-parties {
    margin: 0 0 48px 0;
    font-weight: 700;
    line-height: 2.05;
    overflow-wrap: anywhere;
  }
  .eaa-party-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 6px;
  }
  .eaa-party-lbl {
    flex-shrink: 0;
    white-space: nowrap;
  }
  .eaa-party-val {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .eaa-vs {
    padding-left: 120px;
    margin: 4px 0 6px 0;
  }
  .eaa-title {
    text-align: center;
    font-size: 13.5pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 0 0 32px 0;
  }
  .eaa-para {
    text-align: justify;
    margin: 0 0 28px 0;
    line-height: 2.15;
    overflow-wrap: anywhere;
  }
  .eaa-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 24px;
    margin-top: 135px;
    break-inside: avoid;
  }
  .eaa-foot-left {
    width: 44%;
    font-weight: 700;
    line-height: 2.2;
    overflow-wrap: anywhere;
  }
  .eaa-foot-left table {
    width: 100%;
    border-collapse: collapse;
  }
  .eaa-foot-left td {
    border: none;
    padding: 3px 4px 3px 0;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  .eaa-foot-right {
    width: 52%;
    text-align: center;
    font-weight: 700;
    line-height: 1.9;
    overflow-wrap: anywhere;
  }
  .eaa-sig-space {
    min-height: 54px;
  }
</style>

<div class="eaa-page">
  <div class="eaa-top-court">
    ${lineField(d.court_place, 175)}ના મહે. ${lineField(d.court_judge_title, 145)}સાહેબ ની કોર્ટમાં,
  </div>

  <div class="eaa-case-no">
    <span>નંબર :-${clean(d.case_number) ? ` ${plainVal(d.case_number)}` : ''}</span>
  </div>

  <div class="eaa-parties">
    <div class="eaa-party-row">
      <span class="eaa-party-lbl">ફરિયાદી / અરજદાર / વાદી :-</span>
      <div class="eaa-party-val">${plainVal(d.complainant_name)}</div>
    </div>
    <div class="eaa-vs">વિ.</div>
    <div class="eaa-party-row">
      <span class="eaa-party-lbl">આરોપી / સામાવાળા / પ્રા.વાદી :-</span>
      <div class="eaa-party-val">${plainVal(d.opponent_name)}</div>
    </div>
  </div>

  <div class="eaa-title">એકઝમ્પશન અરજી.</div>

  <p class="eaa-para">
    આ કામના ${lineField(party, 110)} તરફે વકીલ શ્રી ની આપ નામદાર કોર્ટ ને માનસર અરજ છે કે,
  </p>

  <p class="eaa-para">
    આ કામના ${lineField(targetParty, 110)} આજરોજ ${lineField(d.absence_reason, 138)} હોવાના કારણે આજરોજ નામદાર કોર્ટ માં હાજર રહી શકેલ નહી. જેથી ન્યાય ના વિશાળ હિતમા બીજી મુદ્દત આપવા મહે.કરશોજી. / ${lineField(targetParty, 102)} વતી અમારી હાજરી ઘણી આજરોજ પૂરતુ ${lineField(targetParty, 80)} નું એકઝમ્પશન મંજુર કરવા મે મેં.કરશોજી.
  </p>

  <div class="eaa-foot">
    <div class="eaa-foot-left">
      <table>
        <tr>
          <td style="width:42px;">મુ.</td>
          <td>${plainVal(d.place)}</td>
        </tr>
        <tr>
          <td>તા.</td>
          <td>${plainVal(appDate)}</td>
        </tr>
      </table>
    </div>
    <div class="eaa-foot-right">
      <div class="eaa-sig-space"></div>
      <div>(${lineField(party, 86)} તર્ફે એડવોકેટ શ્રી)</div>
    </div>
  </div>
</div>
`;
}
