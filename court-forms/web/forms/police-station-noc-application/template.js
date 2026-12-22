import { clean, esc } from '../../shared/helpers.js';

const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
const EN_TO_GU = (s) => String(s ?? '').replace(/\d/g, (ch) => GU_DIGITS[Number(ch)]);

export default function renderPoliceStationNocApp(d = {}) {
  const name = clean(d.name);
  const age = EN_TO_GU(clean(d.age));
  const mobile = EN_TO_GU(clean(d.mobile));
  const address = clean(d.current_address);
  const policeStation = clean(d.police_station_name);
  const purpose = clean(d.purpose);

  const blank = (minW = 110) => `<span class="pn-blank" style="min-width:${minW}px"></span>`;
  const valOrBlank = (v, minW = 110) =>
    v ? `<strong class="pn-inline-val">${esc(v)}</strong>` : blank(minW);

  const certBlock = (copyLabel) => `
    <div class="pn-cert">
      <div class="pn-copy-tag">${copyLabel}</div>
      <div class="pn-cert-box">પ્રમાણપત્ર</div>
      <p class="pn-cert-body">
        આથી પ્રમાણપત્ર આપવામાં આવે છે કે, ${valOrBlank(name, 165)}, સરનામું: ${valOrBlank(address, 260)} જેઓએ કોઈ ગુન્હામાં સંડોવણી ના હોવાના મતલબના પ્રમાણપત્રની માંગણી કરેલ છે. જે કામે અત્રેની કચેરીના રેકર્ડથી ખાતરી કરતા <strong>શ્રી ${valOrBlank(name, 165)}</strong> કોઈ ગુન્હામાં સંડોવણી હોવાનું જણાતું નથી, જેની ખાતરી બદલ આ પ્રમાણપત્ર આપવામાં આવે છે.
      </p>
      <div class="pn-note"><strong>નોંધ:- આ પ્રમાણપત્ર માત્ર પ્રમાણપત્ર મેળવવાના હેતુ સિવાય અન્ય કોઈ ઉપયોગમાં લઈ શકાશે નહીં.</strong></div>
      <div class="pn-cert-footer">
        <div class="pn-date-place">
          <div>તારીખ:- ${blank(120)}</div>
          <div>સ્થળ:- ${blank(125)}</div>
        </div>
        <div class="pn-stamp-label">(પો. સ્ટેશન - સહી સિક્કો)</div>
      </div>
    </div>`;

  return `
<style>
  @page { size: A4 portrait; margin: 12mm 13mm 12mm 13mm; }
  .pn-page {
    font-size: 10.2pt;
    line-height: 1.55;
    color: #000;
    page-break-after: always;
    break-after: page;
  }
  .pn-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .pn-title {
    text-align: center;
    font-size: 12pt;
    font-weight: 700;
    padding-bottom: 10px;
    border-bottom: 1.2px solid #000;
    margin: 0 0 12px 0;
  }
  .pn-hdr-block {
    width: 60%;
    margin-left: auto;
    font-size: 10pt;
    line-height: 1.75;
  }
  .pn-hdr-row {
    display: flex;
    gap: 8px;
    align-items: flex-end;
    margin-bottom: 4px;
  }
  .pn-hdr-lbl {
    width: 98px;
    flex-shrink: 0;
    font-weight: 700;
  }
  .pn-hdr-fill {
    flex: 1;
    border-bottom: 1.1px dotted #000;
    min-height: 1.25em;
    padding: 0 4px;
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .pn-to {
    margin: 8px 0 14px 0;
    line-height: 1.65;
    font-size: 10.2pt;
  }
  .pn-body {
    text-indent: 40px;
    text-align: justify;
    line-height: 1.85;
    margin: 12px 0;
    overflow-wrap: anywhere;
  }
  .pn-sec-hdr {
    text-align: center;
    font-weight: 700;
    font-size: 11.2pt;
    margin: 18px 0 10px 0;
  }
  .pn-sec-hdr-u {
    text-align: center;
    font-weight: 700;
    font-size: 12pt;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 34px 0 14px 0;
  }
  .pn-tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 10pt;
  }
  .pn-tbl th, .pn-tbl td {
    border: 1px solid #000;
    padding: 7px 10px;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  .pn-tbl th {
    text-align: center;
    font-weight: 700;
  }
  .pn-tc { text-align: center; }
  .pn-bold { font-weight: 700; }
  .pn-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.92em;
    vertical-align: baseline;
  }
  .pn-inline-val {
    overflow-wrap: anywhere;
  }
  .pn-p1-footer {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 38px;
    gap: 20px;
    break-inside: avoid;
  }
  .pn-date-place {
    line-height: 2.0;
    font-size: 10pt;
  }
  .pn-sig-wrap {
    width: 260px;
    text-align: center;
  }
  .pn-sig-line {
    border-top: 1.2px dotted #000;
    padding-top: 5px;
    font-weight: 700;
    font-size: 10.2pt;
    overflow-wrap: anywhere;
  }
  .pn-p2 {
    display: flex;
    flex-direction: column;
    min-height: 270mm;
    justify-content: space-between;
  }
  .pn-cert {
    padding: 6px 0;
  }
  .pn-copy-tag {
    text-align: right;
    font-weight: 700;
    font-size: 10.2pt;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin-bottom: 12px;
  }
  .pn-cert-box {
    width: 155px;
    margin: 0 auto 22px auto;
    border: 1.2px solid #000;
    padding: 8px 16px;
    text-align: center;
    font-size: 12.2pt;
    font-weight: 700;
  }
  .pn-cert-body {
    text-indent: 42px;
    text-align: justify;
    line-height: 1.95;
    font-size: 10.5pt;
    margin: 12px 0 18px 0;
    overflow-wrap: anywhere;
  }
  .pn-note {
    font-size: 10pt;
    margin: 14px 0 26px 0;
    line-height: 1.5;
  }
  .pn-cert-footer {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 24px;
    gap: 20px;
    break-inside: avoid;
  }
  .pn-stamp-label {
    font-weight: 700;
    font-size: 10.4pt;
    padding-bottom: 6px;
  }
  .pn-cut-line {
    border-top: 1.4px dashed #000;
    margin: 14px 0;
  }
</style>

<!-- PAGE 1: APPLICATION + DETAILS TABLE + SELF-DECLARATION -->
<div class="pn-page">
  <div class="pn-title">કોઈ ગુન્હામાં સંડોવણી ના હોવાના મતલબનું પ્રમાણપત્ર મેળવવા માટે પો.ઈ. સાહેબશ્રીને રજૂ કરવાની અરજી.</div>

  <div class="pn-hdr-block">
    <div class="pn-hdr-row"><span class="pn-hdr-lbl">અરજદારનું નામ:</span><span class="pn-hdr-fill">${esc(name)}</span></div>
    <div class="pn-hdr-row"><span class="pn-hdr-lbl">સરનામું:</span><span class="pn-hdr-fill">${esc(address)}</span></div>
    <div class="pn-hdr-row"><span class="pn-hdr-lbl">મોબાઇલ નંબર:</span><span class="pn-hdr-fill">${esc(mobile)}</span></div>
    <div class="pn-hdr-row"><span class="pn-hdr-lbl">તારીખ:</span><span class="pn-hdr-fill"></span></div>
  </div>

  <div class="pn-to">
    પ્રતિ,<br>
    પોલીસ ઈન્સ્પેક્ટર સાહેબશ્રી,<br>
    ${policeStation ? `<strong>${esc(policeStation)}</strong>` : blank(155)} પોલીસ સ્ટેશન.
  </div>

  <p class="pn-body">
    અમો અરજદાર નીચે બતાવેલ સરનામે રહીએ છીએ. અમોની વિગત નીચે મુજબની છે. અમોને કોઈ ગુન્હામાં સંડોવણી ના હોવાના મતલબના પ્રમાણપત્રની જરૂરિયાત હોઈ અમોને તે મતલબનું પ્રમાણપત્ર કાઢી આપવા વિનંતી છે.
  </p>

  <div class="pn-sec-hdr">-: અરજદારની વિગત :-</div>

  <table class="pn-tbl">
    <thead>
      <tr>
        <th style="width:48px;">ક્રમ</th>
        <th style="width:38%;">બાબત</th>
        <th>વિગત</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="pn-tc">૧.</td>
        <td>અરજદારનું નામ</td>
        <td class="pn-bold">${esc(name)}</td>
      </tr>
      <tr>
        <td class="pn-tc">૨.</td>
        <td>અરજદારનું કાયમી સરનામું</td>
        <td class="pn-bold">${esc(address)}</td>
      </tr>
      <tr>
        <td class="pn-tc">૩.</td>
        <td>અરજદારની ઉંમર</td>
        <td class="pn-bold">${age ? `${esc(age)} વર્ષ` : ''}</td>
      </tr>
      <tr>
        <td class="pn-tc">૪.</td>
        <td>અરજદારનો મોબાઇલ નંબર</td>
        <td class="pn-bold">${esc(mobile)}</td>
      </tr>
      <tr>
        <td class="pn-tc">૫.</td>
        <td>પ્રમાણપત્ર મેળવવાનો હેતુ</td>
        <td class="pn-bold">${esc(purpose)}</td>
      </tr>
    </tbody>
  </table>

  <div class="pn-sec-hdr-u">સ્વઘોષણા</div>

  <p class="pn-body">
    આથી હું નીચે સહી કરનાર ${valOrBlank(name, 165)}, આથી જાહેર કરીએ છીએ કે, અમોના દ્વારા આપવામાં આવેલ માહિતી અને અરજી અનુસંધાને જોડેલ દસ્તાવેજ મારી જાણ અને માન્યતા મુજબ સાચા છે અને તેમાં કોઈ બાબત છુપાવેલ નથી. અને અમો આજ દિન સુધી કોઈપણ ગુન્હામાં સંડોવાયેલા નથી અને અમો જાણીએ છીએ તે મુજબ ખોટી માહિતી કે દસ્તાવેજ રજૂ કરવા એ કાયદા હેઠળ શિક્ષાને પાત્ર છે અને આવા સંજોગોમાં ખોટી માહિતી કે ખોટા દસ્તાવેજના આધારે મને મળેલ પ્રમાણપત્ર અને તેના આધારે મળેલા અન્ય તમામ પરવાના રદ થવાને પાત્ર છે અને આ અંગે મારો કોઈ હક કે દાવો રહેશે નહીં.
  </p>

  <div class="pn-p1-footer">
    <div class="pn-date-place">
      <div>સ્થળ:- ${blank(120)}</div>
      <div>તારીખ:- ${blank(115)}</div>
    </div>
    <div class="pn-sig-wrap">
      <div style="height:36px;"></div>
      <div class="pn-sig-line">(${name ? esc(name) : '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'})</div>
    </div>
  </div>
</div>

<!-- PAGE 2: DUAL CERTIFICATES (કચેરીની કોપી + અરજદારની કોપી) -->
<div class="pn-page">
  <div class="pn-p2">
    ${certBlock('કચેરીની કોપી')}
    <div class="pn-cut-line"></div>
    ${certBlock('અરજદારની કોપી')}
  </div>
</div>
`;
}
