import { clean, date, esc, field } from '../../shared/helpers.js';

const cellVal = (v) => (clean(v) ? `<span class="sebc-bold">${esc(clean(v))}</span>` : '');

const CHECKLIST_ROWS = [
  { num: '૧.', label: 'અરજીપત્રક &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;(પરિશિષ્ટ–૧/૩૯)', key: 'checklist_1_status' },
  { num: '૨.', label: 'નિયત કોર્ટ ફી સ્ટેમ્પ લગાવેલ છે ?', key: 'checklist_2_status' },
  { num: '૩.', label: 'અરજદારનો જવાબ &nbsp;&nbsp;&nbsp;(પરિશિષ્ટ–૨/૩૯)', key: 'checklist_3_status' },
  { num: '૪.', label: 'પંચનામું &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;(પરિશિષ્ટ–૩/૩૯)', key: 'checklist_4_status' },
  { num: '૫.', label: 'સોગંદનામું &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;(પરિશિષ્ટ–૪/૩૯)', key: 'checklist_5_status' },
  { num: '૬.', label: 'રહેઠાણનો પુરાવો', key: 'checklist_6_status' },
  { num: '૭.', label: 'રેશનકાર્ડ', key: 'checklist_7_status' },
  { num: '૮.', label: 'સ્કુલ લિવિંગ સર્ટીફીકેટ', key: 'checklist_8_status' },
  { num: '૯.', label: 'જ્ઞાતિ અંગેના અન્ય પુરાવા', key: 'checklist_9_status' },
  { num: '૧૦.', label: 'બાર–કોડ સ્ટીકર લગાવેલ છે?', key: 'checklist_10_status' },
];

export default function renderSebcCertificateForm39(d = {}) {
  const appDate = date(d.date);
  const affDate = date(d.affidavit_date);
  const lcDate = date(d.lc_issue_date);
  const p5LcDate = date(d.affidavit_lc_date);
  const p5SignDate = date(d.affidavit_sign_date);

  const casteClean = clean(d.caste);
  const subCasteClean = clean(d.sub_caste);
  const casteDisplay = casteClean
    ? subCasteClean
      ? `${casteClean} (${subCasteClean})`
      : casteClean
    : subCasteClean;

  const hasAddr = clean(d.current_address) !== '';
  const topAddrHtml = hasAddr
    ? `<span class="filled">${esc(clean(d.current_address))}</span>`
    : `<span class="blank" style="min-width:140px"></span><br><span class="blank" style="min-width:185px"></span><br><span class="blank" style="min-width:185px"></span>`;

  const checklistRows = CHECKLIST_ROWS.map(
    (r) => `
      <tr>
        <td class="sebc-center">${r.num}</td>
        <td>${r.label}</td>
        <td class="sebc-center">${cellVal(d[r.key])}</td>
        <td></td>
      </tr>`,
  ).join('');

  const pageFooter = (num) => `
    <div class="sebc-foot">
      <span>પ્ર. ૧.૦</span>
      <span>પાન નં. ${num}/૬</span>
    </div>`;

  return `
<style>
  .sebc-page {
    font-size: 9.7pt;
    line-height: 1.54;
    color: #000;
  }
  .sebc-bold {
    font-weight: 700;
    color: #000;
  }
  .sebc-center {
    text-align: center;
  }
  .sebc-katcheri {
    font-size: 9pt;
    margin-bottom: 10px;
  }
  .sebc-top-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 2px;
  }
  .sebc-barcode-box {
    border: 1px solid #000;
    width: 155px;
    padding: 8px 6px;
    text-align: center;
    font-size: 8.8pt;
    line-height: 1.45;
  }
  .sebc-hdr-ul {
    text-align: center;
    font-weight: 700;
    font-size: 11.4pt;
    text-decoration: underline;
    line-height: 1.48;
    margin: 2px 0 10px 0;
  }
  .sebc-kv-p1 {
    display: grid;
    grid-template-columns: 160px 18px 1fr;
    row-gap: 5px;
    margin-bottom: 16px;
    line-height: 1.48;
  }
  .sebc-arrow-para {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin: 8px 0 14px 0;
    line-height: 1.56;
  }
  .sebc-ul-sub {
    font-weight: 700;
    font-size: 10.6pt;
    text-decoration: underline;
    margin: 6px 0 6px 0;
  }
  .sebc-p1-list {
    margin: 0 0 14px 12px;
    line-height: 1.54;
  }
  .sebc-p1-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 3px;
  }
  .sebc-p1-num {
    width: 18px;
    flex-shrink: 0;
  }
  .sebc-p2-top-boxes {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 20px;
    margin-bottom: 6px;
  }
  .sebc-photo-box {
    border: 1px solid #000;
    width: 27mm;
    min-height: 35mm;
    padding: 5px 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 8.6pt;
    line-height: 1.38;
    flex-shrink: 0;
  }
  .sebc-stamp-box {
    border: 1px solid #000;
    width: 82px;
    min-height: 38px;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 7.8pt;
    line-height: 1.35;
    margin-top: 40px;
    flex-shrink: 0;
  }
  .sebc-p2-name-addr {
    flex: 1;
    min-width: 0;
    font-size: 9.2pt;
    line-height: 1.55;
    overflow-wrap: anywhere;
  }
  .sebc-to {
    line-height: 1.48;
    margin: 2px 0 6px 0;
    font-size: 9.4pt;
  }
  .sebc-subj {
    text-align: center;
    font-weight: 700;
    text-decoration: underline;
    font-size: 10.2pt;
    margin: 4px 0;
  }
  .sebc-intro {
    text-indent: 38px;
    margin: 2px 0 6px 0;
    line-height: 1.48;
  }
  .sebc-kv-p2 {
    display: grid;
    grid-template-columns: 270px 16px 1fr;
    row-gap: 2px;
    margin: 4px 0 8px 0;
    font-size: 9.3pt;
    line-height: 1.46;
  }
  .sebc-kv-val {
    overflow-wrap: anywhere;
  }
  .sebc-sig-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 24px;
    break-inside: avoid;
    font-size: 9.3pt;
    line-height: 1.5;
  }
  .sebc-sig-right {
    text-align: center;
    width: 245px;
    line-height: 1.4;
  }
  .sebc-ekarar {
    text-align: center;
    font-weight: 700;
    font-size: 10.5pt;
    margin: 10px 0 4px 0;
  }
  .sebc-para {
    margin: 4px 0 8px 0;
    line-height: 1.56;
    overflow-wrap: anywhere;
  }
  .sebc-indent {
    text-indent: 40px;
  }
  .sebc-ru {
    text-align: center;
    margin-top: 26px;
    line-height: 1.45;
    break-inside: avoid;
  }
  .sebc-witness-tbl {
    width: 100%;
    border-collapse: collapse;
    margin: 6px 0 12px 0;
  }
  .sebc-witness-tbl th,
  .sebc-witness-tbl td {
    border: none !important;
    padding: 3px 4px;
    text-align: left;
    font-size: 9.6pt;
    vertical-align: top;
  }
  .sebc-circle-sig {
    margin-left: 44%;
    margin-top: 34px;
    text-align: center;
    line-height: 1.4;
    break-inside: avoid;
  }
  .sebc-p6-tbl {
    width: 100%;
    border-collapse: collapse;
    margin: 4px 0 12px 0;
  }
  .sebc-p6-tbl th,
  .sebc-p6-tbl td {
    border: 1px solid #000;
    padding: 3px 6px;
    font-size: 9.3pt;
    line-height: 1.38;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  .sebc-p6-tbl th {
    font-weight: 700;
    text-align: left;
  }
  .sebc-note-row {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    margin-top: 10px;
    font-size: 9.4pt;
    line-height: 1.55;
  }
  .sebc-office-accept {
    text-align: center;
    margin-top: 22px;
    line-height: 1.55;
    break-inside: avoid;
  }
  .sebc-foot {
    display: flex;
    justify-content: space-between;
    font-size: 8.6pt;
    margin-top: 18px;
    padding-top: 4px;
    color: #000;
  }
</style>

<!-- PAGE 1 -->
<div class="sebc-page">
  <div class="sebc-katcheri">કલેકટર કચેરી</div>

  <div class="sebc-hdr-ul">
    મુદા નં. ૩૯<br>
    સામાજીક અને શૈક્ષણિક રીતે પછાત વર્ગનું પ્રમાણપત્ર મેળવવા બાબત.
  </div>

  <div class="sebc-kv-p1">
    <div>૧. જોગવાઇ</div><div>:</div><div>મજુર સમાજકલ્યાણ અને આદિવાસી વિકાસ વિભાગના તા. ૧–૪–૭૮ ના ઠરાવ મુજબ</div>
    <div>૨. અરજી કોને કરવી</div><div>:</div><div>મામલતદારશ્રી / તાલુકા વિકાસ અધિકારીશ્રી /જિલ્લા સમાજ કલ્યાણ અધિકારીશ્રી, પરિશિષ્ટ– ૧/૩૯ મુજબ.</div>
    <div>૩. નિકાલ માટેના સતાધિકારી</div><div>:</div><div>કલેકટરશ્રી/ જિલ્લા વિકાસ અધિકારી/ મદદનીશ કલેકટર/ નાયબ કલેકટર /નાયબ જિલ્લા વિકાસ અધિકારી/ મામલતદારશ્રી/ તાલુકા વિકાસ અધિકારી/જિલ્લાસમાજકલ્યાણ અધિકારીશ્રી/નાયબ મામલતદારશ્રી</div>
    <div>૪. નિકાલ માટેની સમય મર્યાદા</div><div>:</div><div>મામલતદારશ્રી/ તાલુકા વિકાસ અધિકારીશ્રી/ સમાજ કલ્યાણ અધિકારીશ્રી– ૭ દિવસ</div>
  </div>

  <div class="sebc-arrow-para">
    <span>➢</span>
    <div>
      અરજદારશ્રીએ અરજીમાં સંપુર્ણ વિગતો સ્પષ્ટ રીતે વાંચી શકાય તેવી રીતે ભરવાની રહેશે. તેમજ અરજી સાથે માંગ્યા મુજબના તમામ પુરાવાઓની પ્રમાણિત નકલ બીડવાની રહેશે. આ ઉપરાંત અરજી સાથે આપેલ ચેકલીસ્ટમાં તમામ મુદ્દાઓના જવાબ અવશ્ય આપવાના રહેશે. જો એકપણ વિગત અધુરી હશે કે પુરાવા રજુ કરેલ નહીં હોય તો અરજીપત્રક સ્વીકારવામાં આવશે નહી.
    </div>
  </div>

  <div class="sebc-ul-sub">અરજી સાથે નીચે મુજબ નાં પુરાવાઓની પ્રમાણિત નકલો સામેલ કરવાની રહેશે.</div>
  <div class="sebc-p1-list">
    <div class="sebc-p1-item"><span class="sebc-p1-num">૧.</span><div>અરજદારનો જવાબ (પરિશિષ્ટ–૨/૩૯ મુજબ)</div></div>
    <div class="sebc-p1-item"><span class="sebc-p1-num">૨.</span><div>પંચનામું (પરિશિષ્ટ–૩/૩૯ મુજબ)</div></div>
    <div class="sebc-p1-item"><span class="sebc-p1-num">૩.</span><div>સોગંદનામું(પરિશિષ્ટ–૪/૩૯)</div></div>
    <div class="sebc-p1-item"><span class="sebc-p1-num">૪.</span><div>રહેઠાણનો પુરાવો (ટેલીફોન બીલ/ લાઇટબીલ/ મ્યુનિ.ટેક્ષ બીલ /ડ્રાઇવીંગ લાયસન્સ/પાન કાર્ડ / મતદાર ફોટો ઓળખપત્ર પૈકી ગમે તે એક)</div></div>
    <div class="sebc-p1-item"><span class="sebc-p1-num">૫.</span><div>રેશનકાર્ડ</div></div>
    <div class="sebc-p1-item"><span class="sebc-p1-num">૬.</span><div>સ્કુલ લિવિંગ સર્ટીફીકેટ</div></div>
    <div class="sebc-p1-item"><span class="sebc-p1-num">૭.</span><div>જ્ઞાતિ અંગેના અન્ય પુરાવા (રજીસ્ટર્ડ થયેલ સમાજના પ્રમુખ /મંત્રીશ્રીનો દાખલો/ ધારાસભ્ય, સંસદસભ્યનો દાખલો, માતા–પિતાનો જાતિનો દાખલો, વિ.)</div></div>
  </div>

  <div class="sebc-para" style="margin-top:12px;">
    <span class="sebc-bold">અગત્યની નોંધ ::</span> અરજદારને ફોટા સાથે પ્રમાણપત્ર આપવાનું હોવાથી અરજદારે રૂબરૂમાં જ આવવાનું રહેશે.
  </div>

  ${pageFooter('૧')}
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="sebc-page" style="font-size:9.3pt; line-height:1.48;">
  <div class="sebc-top-bar">
    <div class="sebc-katcheri" style="margin:0;">કલેકટર કચેરી</div>
    <div class="sebc-barcode-box">બાર–કોડ સ્ટીકર<br>માટેની જગ્યા</div>
  </div>

  <div class="sebc-hdr-ul" style="margin:2px 0 6px 0; font-size:10.8pt;">
    પરિશિષ્ટ:- ૧/૩૯<br>
    સામાજીક અને શૈક્ષણિક રીતે પછાત વર્ગનું પ્રમાણપત્ર મેળવવાની અરજી
  </div>

  <div class="sebc-p2-top-boxes">
    <div class="sebc-photo-box">
      અરજદારનો<br>પાસપોર્ટ<br>સાઇઝનો<br>ફોટો
    </div>
    <div class="sebc-stamp-box">
      કોર્ટ ફી સ્ટેમ્પ<br>રૂા. ૩/-
    </div>
    <div class="sebc-p2-name-addr">
      <div>નામ : ${field(d.name, 145)}</div>
      <div>સરનામું : ${topAddrHtml}</div>
    </div>
  </div>

  <div class="sebc-to">
    પ્રતિ,<br>
    મામલતદારશ્રી,<br>
    ${field(d.office_taluka, 145)}તાલુકો
  </div>

  <div class="sebc-subj">વિષય :- સામાજીક અને શૈક્ષણિક રીતે પછાત વર્ગનું પ્રમાણપત્ર મેળવવા બાબત.</div>

  <p class="sebc-intro">
    ઉપર્યુકત બાબતે જણાવવાનું કે અમારી જ્ઞાતિનો સરકારશ્રીની સામાજીક અને શૈક્ષણિક રીતે પછાતવર્ગની યાદીમાં સમાવેશ કરવામાં આવે છે. મારી અન્ય વિગતો નીચે મુજબ છે.
  </p>

  <div class="sebc-kv-p2">
    <div>૧. અરજદારનું નામ</div><div>:</div><div class="sebc-kv-val">${cellVal(d.name)}</div>
    <div>૨. અરજદારના પિતા નું નામ</div><div>:</div><div class="sebc-kv-val">${cellVal(d.father_name)}</div>
    <div>૩. હાલનું સરનામું</div><div>:</div><div class="sebc-kv-val">${cellVal(d.current_address)}</div>
    <div>૪. મુળ વતનનું નામ</div><div>:</div><div class="sebc-kv-val">${cellVal(d.native_place)}</div>
    <div>૫. ઉંમર</div><div>:</div><div class="sebc-kv-val">${cellVal(d.age)}</div>
    <div>૬. ધંધો / વ્યવસાયની વિગતો</div><div>:</div><div class="sebc-kv-val">${cellVal(d.occupation)}</div>
    <div>૭. ધંધો/ વ્યવસાયનું સરનામું</div><div>:</div><div class="sebc-kv-val">${cellVal(d.occupation_address)}</div>
    <div>૮. સ્કુલ લિવિંગ સર્ટીફીકેટ મુજબ જ્ઞાતિ તથા પેટાજ્ઞાતિ</div><div>:</div><div class="sebc-kv-val">${cellVal(casteDisplay)}</div>
    <div>૯. વાર્ષિક આવક</div><div>:</div><div class="sebc-kv-val">${cellVal(d.annual_income)}</div>
    <div>૧૦. કયા હેતુ માટે પ્રમાણપત્ર જોઇએ છે.</div><div>:</div><div class="sebc-kv-val">${cellVal(d.purpose)}</div>
  </div>

  <p class="sebc-intro" style="margin-bottom:4px;">
    ઉપર્યુકત વિગતો ધ્યાને લઇ મને સામાજીક અને શૈક્ષણિક રીતે પછાતવર્ગનું પ્રમાણપત્ર આપવા વિનંતી છે.
  </p>

  <div class="sebc-sig-row">
    <div>
      <div>સ્થળ &nbsp;&nbsp;: ${clean(d.place) ? field(d.place, 115) : ''}</div>
      <div>તારીખ : ${appDate ? field(appDate, 115) : ''}</div>
    </div>
    <div class="sebc-sig-right">
      .......................................<br>
      અરજદારની સહી/ નામ
    </div>
  </div>

  <div class="sebc-ekarar">–: એકરાર :–</div>
  <p class="sebc-para" style="font-size:9pt; line-height:1.48; margin:2px 0 6px 0;">
    અમો અરજદાર અમારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આથી જણાવીએ છીએ કે, ઉપર અરજીમાં જણાવેલ તમામ વિગતો / હકીકત અમારી જાણ તેમજ માનવા મુજબ ખરી અને બરાબર છે. જો અરજીમાં જણાવેલ હકીકત ખોટી જણાય કે અમોએ જાણી બુઝી ને ખોટી હકીકત / વિગત રજુ કરેલ હોવાનું ધ્યાને આવે તો ખોટા દસ્તાવેજો રજુ કરવા બદલ અમારી સામે કાયદેસરની કાર્યવાહી હાથ ધરી શકાશે. તેમજ ખોટી હકીકત રજુ કરવી તે ફોજદારી ગુન્હો બને છે. તે હકીકત અમો સારી રીતે જાણીએ છીએ.
  </p>

  <div class="sebc-sig-row">
    <div>
      <div>સ્થળ &nbsp;&nbsp;: ${clean(d.place) ? field(d.place, 115) : ''}</div>
      <div>તારીખ : ${appDate ? field(appDate, 115) : ''}</div>
    </div>
    <div class="sebc-sig-right">
      .......................................<br>
      અરજદારની સહી /નામ
    </div>
  </div>

  ${pageFooter('૨')}
</div>

<div class="new-page"></div>

<!-- PAGE 3 -->
<div class="sebc-page">
  <div class="sebc-katcheri">કલેકટર કચેરી</div>

  <div class="sebc-hdr-ul">
    પરિશિષ્ટ:- ૨/૩૯<br>
    અરજદારનો રૂબરૂ જવાબ
  </div>

  <p class="sebc-para sebc-indent">
    હું નીચે સહી કરનાર ${field(d.name, 260)} ઉ.વ.આ. ${field(d.age, 75)} ધંધો ${field(d.occupation, 130)} રહેવાસી ${field(d.current_address, 250)} તે આજરોજ આપની રૂબરૂ હાજર થઇ પુછવાથી લખાવું છું કે,
  </p>

  <p class="sebc-para sebc-indent">
    મેં સામાજીક અને શૈક્ષણિક રીતે પછાત વર્ગનું પ્રમાણપત્ર મેળવવા માટે અરજી કરેલ છે જે અમોને બતાવેલ છે. તેમાં મેં સહી કરેલ છે જે હકીકત સાચી છે.
  </p>

  <p class="sebc-para sebc-indent">
    સરકારશ્રીના ઠરાવ મુજબ અમો સામાજીક અને શૈક્ષણિક રીતે પછાત વર્ગની જ્ઞાતિઓ પૈકી ${field(d.caste, 145)}જ્ઞાતિ અને સમુહના છીએ. અમારી જ્ઞાતિ ${field(d.caste, 120)} પેટા જ્ઞાતિ ${field(d.sub_caste, 120)} છે. જે હકીકત સાચી છે. જે બાબતે અમોએ તા.${field(affDate, 105)}ના રોજ એફીડેવીટ કરેલ છે. તેમજ જ્ઞાતિના પુરાવા તરીકે અમોએ અમારું ${field(d.school_name, 195)}શાળા છોડયા અંગેનું પ્રમાણપત્ર જી. આર. નં. ${field(d.lc_gr_no, 115)}તા.${field(lcDate, 105)}નું રજુ કરેલ છે.
  </p>

  <p class="sebc-para sebc-indent">
    અમો ${field(d.gujarat_residence_years, 130)}વર્ષથી ગુજરાત રાજ્યના વતની હોઇ આ દાખલો મેળવવા અમોએ અરજી કરેલ છે.
  </p>

  <p class="sebc-para sebc-indent">
    ઉપર લખાવેલ જવાબ મારા લખાવ્યા મુજબ બરાબર છે. જે વાંચી સમજીને સહી કરેલ છે. ખોટી એફીડેવીટ કરવી તે ગુન્હાને પાત્ર છે તેની અમોને જાણ છે.
  </p>

  <div class="sebc-sig-row" style="margin-top:16px;">
    <div>
      <div>સ્થળ &nbsp;&nbsp;: ${clean(d.place) ? field(d.place, 120) : ''}</div>
      <div>તારીખ : ${appDate ? field(appDate, 120) : ''}</div>
    </div>
    <div class="sebc-sig-right">
      .......................................<br>
      અરજદારની સહી /નામ
    </div>
  </div>

  <div class="sebc-ru">
    રૂબરૂ<br>
    <span style="display:inline-block; margin-top:22px;">.......................................</span><br>
    તલાટી ની સહી /નામ/ સિક્કો
  </div>

  ${pageFooter('૩')}
</div>

<div class="new-page"></div>

<!-- PAGE 4 -->
<div class="sebc-page" style="font-size:9.4pt; line-height:1.52;">
  <div class="sebc-katcheri">કલેકટર કચેરી</div>

  <div class="sebc-hdr-ul">
    પરિશિષ્ટ–૩/૩૯<br>
    પંચનામું
  </div>

  <table class="sebc-witness-tbl">
    <thead>
      <tr>
        <th style="width:12%;">અ.નં.</th>
        <th style="width:22%;">નામ</th>
        <th style="width:14%;">ઉ.વ</th>
        <th style="width:20%;">ધંધો</th>
        <th style="width:32%;">રહેવાસી</th>
      </tr>
    </thead>
    <tbody>
      <tr><td>૧.</td><td></td><td></td><td></td><td></td></tr>
      <tr><td>૨.</td><td></td><td></td><td></td><td></td></tr>
    </tbody>
  </table>

  <p class="sebc-para sebc-indent">
    અમો પંચો આજરોજ રૂબરૂ બોલાવવાથી પુછવાથી લખાવીએ છીએ કે, શ્રી ${field(d.name, 195)} રહેવાસી ${field(d.current_address, 250)}એ સામાજીક અને શૈક્ષણિક રીતે પછાત વર્ગનું પ્રમાણપત્ર મેળવવા અરજી કરેલ છે. જે અમોને બતાવવામાં આવી અને તેની તપાસ અંગે ${field('', 165)}કરતા લખાવીએ છીએ કે, અરજદાર ${field(d.name, 185)} એ અરજી કર્યાનું અમારી રૂબરૂમાં કબુલ કરેલ છે. તેઓની અરજીમાં સહી છે. તેમ જણાવેલ છે. તે અમોને પુછતા તા. ${field(affDate, 105)} ના રોજ કરેલ એફીડેવીટ પણ તેઓએ કરેલ છે. જે અમોને બતાવવામાં આવેલ છે. તેમજ શાળા છોડયા અંગેનું શાળા ${field(d.school_name, 180)}નું તા. ${field(lcDate, 105)} રજીસ્ટર નં. ${field(d.lc_gr_no, 105)} જે રજુ કરેલ છે અને અરજદારના રહીશ હોવા અંગેના પણ તેઓએ પુરાવા રજુ કરેલ છે, જેથી સરકારશ્રી અમારી રૂબરૂમાં કરાવવા આવેલ છે. તેમજ તેમનો જવાબ પણ રૂબરૂમાં લેવામાં આવેલ છે. તેઓએ તેમની જ્ઞાતિ ${field(d.caste, 115)} પેટા જ્ઞાતિ ${field(d.sub_caste, 115)} દર્શાવેલ છે. જેથી બક્ષીપંચનો દાખલો આપવા તેઓએ વિનંતી કરેલ છે.
  </p>

  <div class="sebc-sig-row" style="margin-top:12px;">
    <div>
      <div>સ્થળ &nbsp;&nbsp;: ${clean(d.place) ? field(d.place, 120) : ''}</div>
      <div>તારીખ : ${appDate ? field(appDate, 120) : ''}</div>
    </div>
    <div style="width:270px; line-height:1.9;">
      <div>.....................................................</div>
      <div>.....................................................</div>
    </div>
  </div>

  <div class="sebc-ru" style="margin-top:22px;">
    રૂબરૂ<br>
    <span style="display:inline-block; margin-top:22px;">...............................</span><br>
    તલાટી ની સહી /નામ /સિક્કો
  </div>

  <div class="sebc-para" style="margin-top:10px;">
    ઉપરોકત પંચનામામાં જણાવેલ વિગતોની મેં જાતે ચકાસણી કરેલ છે. જે બરાબર માલુમ પડેલ છે.
  </div>

  <div class="sebc-circle-sig">
    ..................................................<br>
    સર્કલ ઓફિસર ની સહી /નામ / સિક્કો
  </div>

  ${pageFooter('૪')}
</div>

<div class="new-page"></div>

<!-- PAGE 5 -->
<div class="sebc-page">
  <div class="sebc-katcheri">કલેકટર કચેરી</div>

  <div class="sebc-hdr-ul" style="margin-bottom:2px;">
    પરિશિષ્ટ :-૪/૩૯<br>
    સોગંદનામું
  </div>
  <div class="sebc-center" style="margin-bottom:12px;">(નોટરી / એક્ઝિક્યુટીવ મેજીસ્ટ્રેટ સમક્ષ, ૨૦ રૂા.ના સ્ટેમ્પ પેપર ઉપર)</div>

  <p class="sebc-para sebc-indent">
    હું નીચે સહી કરનાર શ્રી/ શ્રીમતી/કુમારી ${field(d.affidavit_deponent_name, 220)} ઉ.વ.આ. ${field(d.affidavit_deponent_age, 70)} ધંધો : ${field(d.affidavit_deponent_occupation, 125)} રહેવાસી ${field(d.affidavit_deponent_address, 250)} ધર્મના સોગંદપૂર્વક જણાવું છું કે,
  </p>

  <div class="sebc-p1-list" style="margin-left:8px;">
    <div class="sebc-p1-item">
      <span class="sebc-p1-num">૧.</span>
      <div>ગુજરાત સરકારશ્રી સમાજ કલ્યાણ અને આદિવાસી વિકાસ ના વિભાગના તા. ૧–૪–૭૮ ના ઠરાવ ક્રમાંક બીસીઆર/ ૧૦૭૮/૧૩૭૩૪ અન્વયે અમો બક્ષીપંચમાં સમાવિષ્ટ જ્ઞાતિ અને પૈકી ${field(d.affidavit_caste_category, 175)}જ્ઞાતિવર્ગ સમક્ષના છીએ.</div>
    </div>
    <div class="sebc-p1-item">
      <span class="sebc-p1-num">૨.</span>
      <div>
        અમોએ અમારું શાળા છોડયા અંગેનું પ્રમાણપત્રને<br>
        શાળા નું નામ ${field(d.affidavit_school_name, 215)} તા.${field(p5LcDate, 115)}<br>
        અન્વયે અમારી જ્ઞાતિ ${field(d.affidavit_school_caste, 145)}દર્શાવિલ છે જે સાચી છે.
      </div>
    </div>
    <div class="sebc-p1-item">
      <span class="sebc-p1-num">૩.</span>
      <div>અમો મુળ ગુજરાતના વતની છીએ અને ${field(d.affidavit_residing_since, 170)} થી ગુજરાત રાજ્યમાં વસવાટ કરીએ છીએ.</div>
    </div>
    <div class="sebc-p1-item">
      <span class="sebc-p1-num">૪.</span>
      <div>
        અમોએ સરકારશ્રીના બક્ષીપંચની જ્ઞાતિ પૈકી મળવાપાત્ર લાભો મેળવવા માટે આ એફીડેવીટ કરેલ છે.<br>
        ખોટી એફીડેવીટ કરવી તે ગુનાને પાત્ર છે તેની અમોને જાણ છે.
      </div>
    </div>
  </div>

  <div class="sebc-sig-row" style="margin-top:16px;">
    <div>
      <div>સ્થળ &nbsp;&nbsp;: ${clean(d.affidavit_place) ? field(d.affidavit_place, 120) : ''}</div>
      <div>તારીખ : ${p5SignDate ? field(p5SignDate, 120) : ''}</div>
    </div>
    <div class="sebc-sig-right">
      .......................................<br>
      અરજદારનું નામ/ સહી
    </div>
  </div>

  <div class="sebc-ru" style="margin-top:20px;">
    રૂબરૂ<br>
    .......................................<br>
    નોટરી / એક્ઝીક્યુટીવ મેજીસ્ટ્રેટ
  </div>

  ${pageFooter('૫')}
</div>

<div class="new-page"></div>

<!-- PAGE 6 -->
<div class="sebc-page">
  <div class="sebc-katcheri">કલેકટર કચેરી</div>

  <div class="sebc-hdr-ul" style="margin-bottom:2px;">
    ચેકલીસ્ટ (મુદા નં.૩૯)<br>
    સામાજીક અને શૈક્ષણિક રીતે પછાત વર્ગનું પ્રમાણપત્ર મેળવવા બાબત
  </div>
  <div style="margin-bottom:6px;">(અરજદારે અરજી સાથે રજુ કરવાનું રહેશે)</div>

  <table class="sebc-p6-tbl">
    <thead>
      <tr>
        <th style="width:9%;">અ. નં.</th>
        <th style="width:50%;">વિગત</th>
        <th style="width:23%;">હા/ના/ લાગુ પડતું નથી</th>
        <th style="width:18%;">પાના નંબર</th>
      </tr>
    </thead>
    <tbody>
      ${checklistRows}
    </tbody>
  </table>

  <div class="sebc-sig-row" style="margin-top:12px;">
    <div>
      <div>સ્થળ &nbsp;&nbsp;: ${clean(d.place) ? field(d.place, 120) : ''}</div>
      <div>તારીખ : ${appDate ? field(appDate, 120) : ''}</div>
    </div>
    <div class="sebc-sig-right">
      .......................................<br>
      અરજદારનું નામ /સહી
    </div>
  </div>

  <div class="sebc-note-row">
    <div style="flex-shrink:0;">ખાસ નોંધ :</div>
    <div>
      ચેકલીસ્ટના કોલમ માં '' હા/ના અથવા લાથગુ પડતું નથી '' તેમ સ્પષ્ટ દર્શાવવું તથા સામેલ કરેલ પુરાવા કયા પાન નંબર ઉપર છે તે પણ દર્શાવવું. આ પૈકીના એકપણ મુદ્દાની પુર્તતા બાકી હશે તો અરજીપત્રક સ્વીકારવામાં આવશે નહીં જેની ખાસ નોંધ લેવી.
    </div>
  </div>

  <div class="sebc-office-accept">
    અરજી પત્રક સ્વીકાર્યુ<br>
    <span style="display:inline-block; margin-top:22px;">..........................................</span><br>
    જન સેવા કેન્દ્ર ફરજ પરના<br>
    કર્મચારીની સહી / નામ / સિક્કો / તારીખ
  </div>

  ${pageFooter('૬')}
</div>
`;
}
