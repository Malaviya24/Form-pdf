import { clean, date, esc } from '../../shared/helpers.js';

export default function renderClosingPursisCourt(d = {}) {
  const appDate = date(d.date);
  const party = clean(d.represented_party);
  const advName = clean(d.advocate_name);

  const lineField = (v, minWidthPx = 150) => {
    const s = clean(v);
    if (s) return `<span class="cp-line-val">${esc(s)}</span>`;
    return `<span class="cp-line-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const dotField = (v, minWidthPx = 120) => {
    const s = clean(v);
    if (s) return `<span class="cp-dot-val">${esc(s)}</span>`;
    return `<span class="cp-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const plainVal = (v) => {
    const s = clean(v);
    return s ? `<span class="cp-val-bold">${esc(s)}</span>` : '';
  };

  return `
<style>
  .cp-page {
    font-size: 11pt;
    line-height: 1.85;
    color: #000;
    padding: 8px 6px 0 6px;
  }
  .cp-top-court {
    text-align: center;
    font-size: 11.4pt;
    font-weight: 700;
    line-height: 1.9;
    margin-bottom: 18px;
    overflow-wrap: anywhere;
  }
  .cp-line-blank {
    display: inline-block;
    border-bottom: 1.5px solid #000;
    height: 1em;
    vertical-align: baseline;
  }
  .cp-line-val {
    font-weight: 700;
    border-bottom: 1.5px solid #000;
    padding: 0 6px;
    overflow-wrap: anywhere;
  }
  .cp-dot-blank {
    display: inline-block;
    border-bottom: 1.3px dotted #000;
    height: 1em;
    vertical-align: baseline;
  }
  .cp-dot-val {
    font-weight: 700;
    border-bottom: 1.3px dotted #000;
    padding: 0 5px;
    overflow-wrap: anywhere;
  }
  .cp-val-bold {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .cp-case-no {
    display: flex;
    justify-content: flex-end;
    align-items: flex-start;
    margin-bottom: 24px;
    font-weight: 700;
    padding-right: 42px;
    overflow-wrap: anywhere;
  }
  .cp-parties {
    margin: 0 0 68px 0;
    font-weight: 700;
    line-height: 2.05;
    overflow-wrap: anywhere;
  }
  .cp-party-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 8px;
  }
  .cp-party-lbl {
    flex-shrink: 0;
    white-space: nowrap;
  }
  .cp-party-val {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .cp-vs {
    padding-left: 118px;
    margin: 4px 0 8px 0;
  }
  .cp-title {
    text-align: center;
    font-size: 13.5pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 0 0 28px 0;
  }
  .cp-para {
    text-indent: 52px;
    text-align: justify;
    margin: 0 0 54px 0;
    font-size: 11.4pt;
    line-height: 2.15;
    overflow-wrap: anywhere;
  }
  .cp-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 24px;
    margin-top: 145px;
    break-inside: avoid;
  }
  .cp-foot-left {
    width: 44%;
    font-weight: 700;
    line-height: 2.2;
    overflow-wrap: anywhere;
  }
  .cp-foot-left table {
    width: 100%;
    border-collapse: collapse;
  }
  .cp-foot-left td {
    border: none;
    padding: 4px 4px 4px 0;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  .cp-foot-right {
    width: 52%;
    text-align: center;
    font-weight: 700;
    line-height: 1.9;
    overflow-wrap: anywhere;
  }
  .cp-sig-space {
    min-height: 46px;
  }
  .cp-adv-name {
    min-height: 28px;
    overflow-wrap: anywhere;
  }
  .cp-adv-party {
    min-width: 68px;
    display: inline-block;
    padding: 0 6px;
    overflow-wrap: anywhere;
  }
</style>

<div class="cp-page">
  <div class="cp-top-court">
    ${lineField(d.court_place, 165)} મે. ${lineField(d.court_judge_title, 250)} સાહેબની કોર્ટમાં,
  </div>

  <div class="cp-case-no">
    <span>નંબર.:-${clean(d.case_number) ? ` ${plainVal(d.case_number)}` : ''}</span>
  </div>

  <div class="cp-parties">
    <div class="cp-party-row">
      <span class="cp-party-lbl">ફરીયાદી/ અરજદાર/ વાદી:-</span>
      <div class="cp-party-val">${plainVal(d.complainant_name)}</div>
    </div>
    <div class="cp-vs">વિ.</div>
    <div class="cp-party-row">
      <span class="cp-party-lbl">આરોપી/ સામાવાળા/ પ્રા.વાદી:-</span>
      <div class="cp-party-val">${plainVal(d.opponent_name)}</div>
    </div>
  </div>

  <div class="cp-title">ક્લોજીગ પુરસીસ</div>

  <p class="cp-para">
    અમો આ કામના ${dotField(party, 118)} તર્ફે વકીલીશ્રી આપ નામદાર કોર્ટને માનસર અરજ/પુરસીસ આપી જાહેર કરીએ છીએ કે,
  </p>

  <p class="cp-para">
    અમો આ કામના ${dotField(party, 128)} સદર કામે હાલ પુરતો વધુ કોઈ લેખીત મૌખીક પુરાવો આપવા માગતા નથી જે નામ.કોર્ટને પુરસીસ આપી જાહેર કરીએ છીએ.
  </p>

  <div class="cp-foot">
    <div class="cp-foot-left">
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
    <div class="cp-foot-right">
      <div class="cp-sig-space"></div>
      <div class="cp-adv-name">${advName ? esc(advName) : ''}</div>
      <div>(<span class="cp-adv-party">${party ? esc(party) : ''}</span>તર્ફે એડવોકેટ)</div>
    </div>
  </div>
</div>
`;
}
