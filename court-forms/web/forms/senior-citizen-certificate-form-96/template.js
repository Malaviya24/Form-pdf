import { clean, date, esc, field } from '../../shared/helpers.js';

const cellVal = (v) => (clean(v) ? `<span class="sr96-bold">${esc(clean(v))}</span>` : '');

const CHECKLIST_ROWS = [
  { num: '૧', label: 'અરજી પત્રક &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;(પરિશિષ્ટ–૧/૯૬.૧)', key: 'checklist_1_status' },
  { num: '૨', label: 'નિયત કોર્ટ ફી સ્ટેમ્પ લગાવેલ છે ?', key: 'checklist_2_status' },
  { num: '૩', label: 'રહેઠાણનો પુરાવો', key: 'checklist_3_status' },
  { num: '૪', label: 'બાર–કોડ સ્ટીકર લગાવેલ છે ?', key: 'checklist_4_status' },
];

export default function renderSeniorCitizenCertificateForm96(d = {}) {
  const appDate = date(d.date);
  const hasAddr = clean(d.current_address) !== '';
  const topAddrHtml = hasAddr
    ? `<span class="filled">${esc(clean(d.current_address))}</span>`
    : `<span class="blank" style="min-width:170px"></span><br><span class="blank" style="min-width:215px"></span>`;

  const checklistRows = CHECKLIST_ROWS.map(
    (r) => `
      <tr>
        <td class="sr96-center">${r.num}</td>
        <td>${r.label}</td>
        <td class="sr96-center">${cellVal(d[r.key])}</td>
        <td></td>
      </tr>`,
  ).join('');

  return `
<style>
  .sr96-page {
    font-size: 9.7pt;
    line-height: 1.54;
    color: #000;
  }
  .sr96-bold {
    font-weight: 700;
    color: #000;
  }
  .sr96-center {
    text-align: center;
  }
  .sr96-katcheri {
    font-size: 9pt;
    margin-bottom: 6px;
  }
  .sr96-hdr-ul {
    text-align: center;
    font-weight: 700;
    font-size: 11.4pt;
    text-decoration: underline;
    line-height: 1.48;
    margin: 2px 0 8px 0;
  }
  .sr96-kv-p1 {
    display: grid;
    grid-template-columns: 165px 18px 1fr;
    row-gap: 3px;
    margin-bottom: 10px;
    line-height: 1.46;
  }
  .sr96-time-row {
    display: flex;
    gap: 32px;
    align-items: baseline;
  }
  .sr96-arrow-para {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin: 6px 0 8px 0;
    line-height: 1.5;
  }
  .sr96-ul-sub {
    text-decoration: underline;
    margin: 4px 0 4px 20px;
  }
  .sr96-p1-list {
    margin: 0 0 8px 26px;
    line-height: 1.48;
  }
  .sr96-p1-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 2px;
  }
  .sr96-p1-num {
    width: 18px;
    flex-shrink: 0;
  }
  .sr96-chk-hdr {
    text-align: center;
    margin: 10px 0 4px 0;
    line-height: 1.4;
  }
  .sr96-p1-tbl {
    width: 100%;
    border-collapse: collapse;
    margin: 4px 0 10px 0;
  }
  .sr96-p1-tbl th,
  .sr96-p1-tbl td {
    border: 1px solid #000;
    padding: 3px 6px;
    font-size: 9.3pt;
    line-height: 1.38;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  .sr96-p1-tbl th {
    font-weight: 700;
    text-align: left;
  }
  .sr96-sig-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 28px;
    break-inside: avoid;
    line-height: 1.5;
  }
  .sr96-sig-right {
    text-align: center;
    width: 260px;
    line-height: 1.4;
  }
  .sr96-office-accept {
    text-align: center;
    margin-top: 18px;
    line-height: 1.52;
    break-inside: avoid;
  }
  .sr96-foot-right {
    text-align: right;
    font-size: 9pt;
    margin-top: 10px;
  }
  .sr96-top-boxes {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 2px;
  }
  .sr96-stamp-box {
    border: 1px solid #000;
    width: 82px;
    min-height: 36px;
    padding: 4px;
    text-align: center;
    font-size: 7.8pt;
    line-height: 1.35;
    margin-top: 10px;
  }
  .sr96-barcode-box {
    border: 1px solid #000;
    width: 148px;
    padding: 7px 6px;
    text-align: center;
    font-size: 8.8pt;
    line-height: 1.45;
  }
  .sr96-top-addr {
    margin: 6px 0 8px 44%;
    line-height: 1.6;
    overflow-wrap: anywhere;
  }
  .sr96-to {
    line-height: 1.56;
    margin-bottom: 8px;
  }
  .sr96-subj {
    text-align: center;
    font-weight: 700;
    font-size: 10.2pt;
    margin: 8px 0 6px 0;
  }
  .sr96-intro {
    text-indent: 40px;
    margin: 4px 0 10px 0;
    line-height: 1.58;
  }
  .sr96-kv-p2 {
    display: grid;
    grid-template-columns: 265px 18px 1fr;
    row-gap: 6px;
    margin: 4px 0 14px 20px;
    line-height: 1.5;
  }
  .sr96-kv-val {
    overflow-wrap: anywhere;
  }
  .sr96-ekarar {
    text-align: center;
    font-weight: 700;
    font-size: 10.5pt;
    margin: 10px 0 6px 0;
  }
  .sr96-decl {
    text-indent: 40px;
    line-height: 1.58;
    margin: 0 0 14px 0;
  }
</style>

<!-- PAGE 1 -->
<div class="sr96-page">
  <div class="sr96-katcheri">કલેકટર કચેરી</div>

  <div class="sr96-hdr-ul">
    મુદ્દા નં. ૯૬.૧<br>
    સીનીયર સીટીઝન હોવા અંગેનું પ્રમાણપત્ર મેળવવા અંગે.
  </div>

  <div class="sr96-kv-p1">
    <div>૧ &nbsp;&nbsp;જોગવાઇ</div><div>:</div><div>–</div>
    <div>૨ &nbsp;&nbsp;અરજી કોને કરવી</div><div>:</div><div>મામલતદારશ્રીને, પરિશિષ્ટ–૧/૯૬.૧ મુજબ</div>
    <div>૩ &nbsp;&nbsp;નિકાલ માટેના સતાધિકારી</div><div>:</div><div>મામલતદારશ્રી</div>
    <div>૪ &nbsp;&nbsp;નિકાલની સમય મર્યાદા</div><div>:</div>
    <div>
      <div class="sr96-time-row"><span>મામલતદારશ્રી</span><span style="text-decoration:underline;">૧ દિવસ</span></div>
      <div class="sr96-time-row"><span>કુલ..........</span><span>૧ દિવસ</span></div>
    </div>
  </div>

  <div class="sr96-arrow-para">
    <span>➢</span>
    <div>
      અરજદારશ્રીએ અરજીમાં સંપુર્ણ વિગતો સ્પષ્ટ રીતે વાંચી શકાય તેવી રીતે ભરવાની રહેશે. તેમજ અરજી સાથે માંગ્યા મુજબના તમામ પુરાવાઓની પ્રમાણિત નકલ બીડવાની રહેશે. આ ઉપરાંત અરજી સાથે આપેલ ચેકલીસ્ટમાં તમામ મુદ્દાઓના જવાબ અવશ્ય આપવાના રહેશે. જો એક પણ વિગત અધુરી હશે કે પુરાવા રજુ કરેલ નહીં હોય તો અરજીપત્રક સ્વીકારવામાં આવશે નહી.
    </div>
  </div>

  <div class="sr96-ul-sub">અરજી ફોર્મ સાથે નીચે મુજબના પુરાવાની પ્રમાણિત નકલો સામેલ કરવાની રહેશે.</div>
  <div class="sr96-p1-list">
    <div class="sr96-p1-item"><span class="sr96-p1-num">૧.</span><div>ઉંમર અંગેનો દાખલો (દા.ત. સ્કુલ લીવીંગ સર્ટીફીકેટ, જન્મનું પ્રમાણપત્ર અથવા સિવિલ સર્જનનો દાખલો)</div></div>
    <div class="sr96-p1-item"><span class="sr96-p1-num">૨.</span><div>રહેઠાણના પુરાવા (રેશનકાર્ડ, મતદાર ફોટો ઓળખકાર્ડ, ગ્રામ પંચાયત /મ્યુનિ. ટેક્ષ બીલ /લાઇટ બીલ /ટેલીફોન બીલ /વિ પૈકી એક)</div></div>
  </div>

  <div style="margin:6px 0 10px 0;">
    <span class="sr96-bold">અગત્યની નોંધ ::</span> અરજદારને ફોટા સાથે પ્રમાણપત્ર આપવાનું હોવાથી અરજદારે રૂબરૂમાંજ આવવાનું રહેશે.
  </div>

  <div class="sr96-chk-hdr">
    <div class="sr96-bold">ચેકલીસ્ટ</div>
    <div class="sr96-bold" style="font-size:11pt; text-decoration:underline;">સીનીયર સીઝીઝન અંગેનું પ્રમાણપત્ર મેળવવા બાબત</div>
    <div>(અરજદારે અરજી ફોર્મ સાથે રજુ કરવાનું રહેશે)</div>
  </div>

  <table class="sr96-p1-tbl">
    <thead>
      <tr>
        <th style="width:8%;">અ.નં.</th>
        <th style="width:52%;">વિગત</th>
        <th style="width:23%;">હા/ના/ લાગુ પડતું નથી.</th>
        <th style="width:17%;">પાન નંબર</th>
      </tr>
    </thead>
    <tbody>
      ${checklistRows}
    </tbody>
  </table>

  <div class="sr96-sig-row">
    <div>
      <div>સ્થળ &nbsp;&nbsp;: ${clean(d.place) ? field(d.place, 120) : ''}</div>
      <div>તારીખ : ${appDate ? field(appDate, 120) : ''}</div>
    </div>
    <div class="sr96-sig-right">
      ...................................................<br>
      અરજદારનું નામ/સહી/અંગુઠાનું નિશાન
    </div>
  </div>

  <div class="sr96-office-accept">
    અરજીપત્રક સ્વીકાર્યુ<br>
    <span style="display:inline-block; margin-top:22px;">..........................................</span><br>
    જન સેવા કેન્દ્ર ફરજ પરના<br>
    કર્મચારીની સહી / નામ / સિક્કો / તારીખ
  </div>

  <div class="sr96-foot-right">પાન નં. ૧/૨</div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="sr96-page">
  <div class="sr96-katcheri">કલેકટર કચેરી</div>

  <div class="sr96-top-boxes">
    <div class="sr96-stamp-box">કોર્ટ ફી સ્ટેમ્પ<br>રૂા. ૩/-</div>
    <div class="sr96-barcode-box">બાર–કોડ સ્ટીકર<br>માટેની જગ્યા</div>
  </div>

  <div class="sr96-hdr-ul" style="margin-top:0;">
    પરિશિષ્ટ:-૧/૯૬.૧<br>
    સીનીયર સીટીઝન હોવા અંગેનું પ્રમાણપત્ર મેળવવા માટેની અરજી
  </div>

  <div class="sr96-top-addr">
    <div>અરજદારનું નામ : ${field(d.name, 165)}</div>
    <div>સરનામું : ${topAddrHtml}</div>
    <div>તારીખ : ${field(appDate, 160)}</div>
  </div>

  <div class="sr96-to">
    પ્રતિ,<br>
    મામલતદારશ્રી,<br>
    ${field(d.office_taluka, 140)}તાલુકો.<br>
    જિલ્લો : ${field(d.district, 145)}
  </div>

  <div class="sr96-subj">વિષય:– સીનીયર સીટીઝન હોવા અંગેનું પ્રમાણપત્ર મેળવવા બાબત.</div>

  <p class="sr96-intro">
    ઉપર્યુકત વિષય પરત્વે જણાવવાનું કે, અમો ઉપરોકત દર્શાવિલ સરનામે રહીએ છીએ. અમો લોન માટે/શિષ્યવૃતિ/અન્ય ઉપયોગ સારું સીનીયર સીટીઝન હોવા અંગેનું પ્રમાણપત્ર લેવાની જરૂરીયાત ઉપસ્થિત થયેલ છે. મારી વિગતો નીચે મુજબ છે.
  </p>

  <div class="sr96-kv-p2">
    <div>૧. &nbsp;&nbsp;અરજદારનું નામ</div><div>:</div><div class="sr96-kv-val">${cellVal(d.name)}</div>
    <div>૨. &nbsp;&nbsp;રહેઠાણનું સરનામું</div><div>:</div><div class="sr96-kv-val">${cellVal(d.current_address)}</div>
    <div>૩. &nbsp;&nbsp;મૂળ વતનનું સરનામું</div><div>:</div><div class="sr96-kv-val">${cellVal(d.permanent_address)}</div>
    <div>૪. &nbsp;&nbsp;કયા હેતુસર પ્રમાણપત્રની જરૂર છે ?</div><div>:</div><div class="sr96-kv-val">${cellVal(d.purpose)}</div>
  </div>

  <div class="sr96-ekarar">–: એકરાર:–</div>
  <p class="sr96-decl">
    અમો અરજદાર અમારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આથી જણાવીએ છીએ કે, ઉપર અરજીમાં જણાવેલ તમામ વિગતો/હકીકત અમારી જાણ તેમજ માનવા મુજબ ખરી અને બરાબર છે. તેમજ અમારી તમામ સ્ત્રોતોમાંથી થતી કુલ આવક અમોએ જે દર્શાવી છે તે ખરી અને બરાબર છે. જો અરજીમાં જણાવેલ હકીકત ખોટી જણાય કે અમોએ જાણી બુઝીને ખોટી હકીકત/વિગત રજુ કરેલ હોવાનું ધ્યાને આવે તો ખોટા દસ્તાવેજો રજુ કરવા બદલ અમારી સામે કાયદેસરની કાર્યવાહી હાથ ધરી શકાશે. તેમજ ખોટી હકીકત રજુ કરવી તે ફોજદારી ગુન્હો બને છે. તે હકીકત અમો સારી રીતે જાણીએ છીએ.
  </p>

  <div class="sr96-sig-row" style="margin-top:28px;">
    <div>
      <div>સ્થળ &nbsp;&nbsp;: ${clean(d.place) ? field(d.place, 120) : ''}</div>
      <div>તારીખ : ${appDate ? field(appDate, 120) : ''}</div>
    </div>
    <div class="sr96-sig-right">
      .............................................<br>
      (અરજદારની સહી/નામ)
    </div>
  </div>

  <div class="sr96-foot-right" style="margin-top:18px;">પાન નં. ૨/૨</div>
</div>
`;
}
