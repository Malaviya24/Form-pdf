import { clean, date, esc, field } from '../../shared/helpers.js';

const cellVal = (v) => {
  const c = clean(v);
  return c ? `<span style="font-weight:700;">${esc(c)}</span>` : '';
};

const colonVal = (v, blankWidth = 175) => {
  const c = clean(v);
  return c
    ? `<span style="font-weight:700;">${esc(c)}</span>`
    : `<span class="dom-blank-spacer" style="min-width:${blankWidth}px;"></span>`;
};

const qAns = (v) => {
  const c = clean(v);
  return c ? `<span style="font-weight:700;">${esc(c)}</span>` : '';
};

export default function renderDomicileCertificate(d = {}) {
  const formattedDate = date(d.date);
  const q1Combined = [clean(d.name), clean(d.present_address)].filter(Boolean).join(', ');
  const q2aCombined = [clean(d.birth_place), date(d.birth_date)].filter(Boolean).join(', ');
  const ageOccupation = [clean(d.age), clean(d.occupation)].filter(Boolean).join(', ');

  const panchRows = [1, 2]
    .map(
      (p, idx) => `
    <tr>
      <td style="width:9%;">(${['૧', '૨'][idx]})</td>
      <td style="width:32%;">${cellVal(d[`panch_${p}_name`])}</td>
      <td style="width:14%;">${cellVal(d[`panch_${p}_age`])}</td>
      <td style="width:20%;">${cellVal(d[`panch_${p}_occupation`])}</td>
      <td style="width:25%;">${cellVal(d[`panch_${p}_residence`])}</td>
    </tr>`,
    )
    .join('');

  const checklistRows = [
    ['૧', 'અરજીપત્ર &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; (પરિશિષ્ટ–૧/૪૨)', 1],
    ['૨', 'નિયત કોર્ટ ફી સ્ટેમ્પ લગાવેલ છે?', 2],
    ['૩', 'અરજદારનો તલાટી રૂબરૂ જવાબ &nbsp; (પરિશિષ્ટ–૨/૪૨)', 3],
    ['૪', 'પંચનામું &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; (પરિશિષ્ટ–૩/૪૨)', 4],
    ['૫', 'સોગંદનામું &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; (પરિશિષ્ટ–૪/૪૨)', 5],
    ['૬', 'રહેઠાણના પુરાવા', 6],
    ['૭', 'રેશનકાર્ડ', 7],
    ['૮', 'જન્મ અંગેનો પુરાવો', 8],
    ['૯', 'છેલ્લા ૧૦ વર્ષના રહેઠાણના પુરાવા', 9],
    ['૧૦', 'ગુજરાત રાજયમાં ધારણ કરેલ સ્થાવર મિલકતનું પ્રમાણપત્ર.', 10],
    ['૧૧', 'ધોરણ : ૧ થી અત્યાર સુધી કરેલ અભ્યાસના પુરાવા.', 11],
    ['૧૨', 'તમારા પિતા/વાલી કયાં અને કયારથી નોકરી, ધંધો, વ્યવસાય કરે છે તેનો દાખલો', 12],
    ['૧૩', 'સારી ચાલચલગત અંગેનો દાખલો.', 13],
    ['૧૪', 'કોઈ ગુનામાં સંડોવાયેલા નથી તે અંગેનો તમારા વિસ્તારના પોલીસ સ્ટેશનનો દાખલો. (અસલમાં રજુ કરવો)', 14],
    ['૧૫', 'બાર–કોડ સ્ટીકર લગાવેલ છે?', 15],
  ]
    .map(
      ([guNum, labelHtml, keyNum]) => `
    <tr>
      <td style="text-align:center;">${guNum}</td>
      <td>${labelHtml}</td>
      <td style="text-align:center;">${cellVal(d[`chk_${keyNum}`])}</td>
      <td style="text-align:center;"></td>
    </tr>`,
    )
    .join('');

  return `
<style>
  .dom-kicker { font-size: 9.5pt; margin-bottom: 2px; line-height: 1.3; }
  .dom-center { text-align: center; margin: 4px 0 8px 0; }
  .dom-uline {
    display: inline-block;
    font-weight: 700;
    font-size: 12pt;
    border-bottom: 1.4px solid #000;
    line-height: 1.4;
  }
  .dom-borderless, .dom-borderless td, .dom-borderless th { border: none !important; }
  .dom-meta td { padding: 2px 4px; line-height: 1.42; vertical-align: top; }
  .dom-bullet { margin: 8px 0 8px 0; text-align: justify; line-height: 1.46; }
  .dom-list { margin: 4px 0 8px 14px; line-height: 1.4; }
  .dom-list div { margin: 1px 0; }
  .dom-note { font-weight: 700; margin: 8px 0 18px 0; line-height: 1.45; }
  .dom-footer td { padding: 2px 0; font-size: 10.5pt; }
  .dom-barcode-box {
    border: 1px solid #000;
    width: 112px;
    text-align: center;
    padding: 5px 6px;
    font-size: 9.5pt;
    line-height: 1.35;
    margin-left: auto;
  }
  .dom-photo-box {
    border: 1px solid #000;
    width: 96px;
    min-height: 108px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 6px;
    font-size: 9.8pt;
    line-height: 1.35;
  }
  .dom-stamp-box {
    border: 1px solid #000;
    width: 88px;
    text-align: center;
    padding: 4px 6px;
    font-size: 9pt;
    line-height: 1.3;
    margin: 4px auto 0 auto;
  }
  .dom-sig-dots {
    display: inline-block;
    min-width: 195px;
    border-bottom: 1.2px dotted #000;
    height: 2.1em;
  }
  .dom-q-tbl {
    font-size: 10.2pt;
    line-height: 1.38;
  }
  .dom-q-tbl td, .dom-q-tbl th {
    padding: 2px 4px;
    vertical-align: top;
  }
  .dom-para {
    text-align: justify;
    line-height: 1.66;
    margin: 6px 0;
  }
  .dom-blank-spacer { display: inline-block; height: 1em; }
  .dom-chk-tbl th, .dom-chk-tbl td {
    padding: 2.5px 6px;
    line-height: 1.3;
  }
  .dom-chk-tbl th {
    text-align: center;
    font-weight: 700;
  }
</style>

<!-- PAGE 1 -->
<div class="dom-kicker">કલેકટર કચેરી</div>
<div class="dom-center">
  <div><span class="dom-uline">મુદ્દા નં.૪૨</span></div>
  <div style="margin-top:2px;"><span class="dom-uline">ડોમીસાઇલ સર્ટીફીકેટ ઈસ્યુ કરવા બાબતે.</span></div>
</div>

<table class="dom-borderless dom-meta">
  <tbody>
    <tr>
      <td style="width:36%;">૧. જોગવાઈ</td>
      <td style="width:3%;">:</td>
      <td>સામાન્ય વહીવટ વિભાગના તા. ૧૧–૬–૬૪, ૧૨–૬–૬૪ તથા ૨૨–૪–૬૪ ના ઠરાવની જોગવાઈ મુજબ.</td>
    </tr>
    <tr>
      <td>૨ અરજી કોને કરવી</td>
      <td>:</td>
      <td>પોલીસ કમિશ્નરની હકુમત સિવાયના વિસ્તાર માટે મામલતદારશ્રીને,<br/>પરિશિષ્ટ–૨/૪૨ મુજબ</td>
    </tr>
    <tr>
      <td>૩. નિકાલ માટેના<br/><span style="padding-left:18px;">સત્તાધિકારી</span></td>
      <td>:</td>
      <td>મામલતદારશ્રી</td>
    </tr>
    <tr>
      <td>૪. નિકાલ માટેની<br/><span style="padding-left:18px;">સમય મર્યાદા</span></td>
      <td>:</td>
      <td>મામલતદારશ્રી &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ૧ દિવસ</td>
    </tr>
  </tbody>
</table>

<p class="dom-bullet">
  <span>&#10146;</span>&nbsp;&nbsp;અરજદારશ્રીએ અરજીમાં સંપૂર્ણ વિગતો સ્પષ્ટ રીતે વાંચી શકાય તેવી રીતે ભરવાની રહેશે. તેમજ અરજી સાથે માંગ્યા મુજબના તમામ પુરાવાઓની પ્રમાણિત નકલ બીડવાની રહેશે. આ ઉપરાંત અરજી સાથે આપેલ ચેકલીસ્ટમાં તમામ મુદ્દાઓના જવાબ અવશ્ય આપવાના રહેશે. જો એક પણ વિગત અધુરી હશે કે પુરાવા રજુ કરેલ નહીં હોય તો અરજીપત્રક સ્વીકારવામાં આવશે નહી.
</p>

<div style="font-weight:700; text-decoration:underline; margin-top:6px;">
  અરજી સાથે નીચે મુજબનાં પુરાવાઓની પ્રમાણિત નકલો સામેલ કરવાની રહેશે.
</div>

<div class="dom-list">
  <div>૧. અરજદારનો તલાટી રૂબરૂ જવાબ(પરિશિષ્ટ–૨/૪૨ મુજબ)</div>
  <div>૨. પંચનામું (પરિશિષ્ટ–૩/૪૨ મુજબ)</div>
  <div>૩. સોગંદનામું (પરિશિષ્ટ–૪/૪૨ મુજબ)</div>
  <div>૪. રહેઠાણના પુરાવા (ગ્રામ પંચાયત /મ્યુનિ. ટેક્ષ બીલ /લાઈટ બીલ /ટેલીફોન બીલ /વિ પૈકી એક)</div>
  <div>૫. રેશનકાર્ડ</div>
  <div>૬. જન્મ અંગેનો પુરાવો (સ્કુલ લીવીંગ સર્ટી અને જન્મ પ્રમાણપત્ર)</div>
  <div>૭. છેલ્લા ૧૦ વર્ષના રહેઠાણના પુરાવા(અભ્યાસ /નોકરી /મતદાર યાદી /પાન કાર્ડ/વિ.)</div>
  <div>૮. ગુજરાત રાજયમાં ધારણ કરેલ સ્થાવર મિલકતનું પ્રમાણપત્ર.</div>
  <div>૯. ધોરણ : ૧ થી અત્યાર સુધી કરેલ અભ્યાસના પુરાવા.</div>
  <div>૧૦.તમારા પિતા/વાલી કયાં અને કયારથી નોકરી, ધંધો, વ્યવસાય કરે છે તેનો દાખલો</div>
  <div>૧૧.સારી ચાલચલગત અંગેનો દાખલો.</div>
  <div>૧૨.કોઈ ગુનામાં સંડોવાયેલા નથી તે અંગેનો તમારા વિસ્તારના પોલીસ સ્ટેશનનો દાખલો. (અસલમાં રજુ કરવો)</div>
  <div>૧૩.ઉપરોકત રજુ કરેલ દસ્તાવેજોનો ખરાઈ માટે અસલ દસ્તાવેજોની માંગણી કર્યેથી રજુ કરવાના રહેશે.</div>
</div>

<div class="dom-note">
  અગત્યની નોંધ:: અરજદારને ફોટા સાથે પ્રમાણપત્ર આપવાનું હોવાથી અરજદારે રૂબરૂમાં જ આવવાનું રહેશે.
</div>

<table class="dom-borderless dom-footer">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૫.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૧/૮</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 2 -->
<div class="new-page"></div>
<div class="dom-kicker">કલેકટર કચેરી</div>
<div class="dom-barcode-box">બાર–કોડ સ્ટીકર<br/>માટેની જગ્યા</div>

<div class="dom-center" style="margin-top:2px;">
  <div><span class="dom-uline">પરિશિષ્ટ–૧/૪૨</span></div>
  <div style="margin-top:2px;"><span class="dom-uline">ડોમીસાઇલ સર્ટીફીકેટ મેળવવાની અરજી</span></div>
</div>

<table class="dom-borderless" style="margin-top:4px;">
  <tbody>
    <tr>
      <td style="width:24%; padding:0;">
        <div class="dom-photo-box">અરજદારનો<br/>પાસપોર્ટ<br/>સાઈઝનો ફોટો</div>
      </td>
      <td style="width:22%; vertical-align:bottom; padding-bottom:4px;">
        <div class="dom-stamp-box">કોર્ટ ફી સ્ટેમ્પ<br/>રૂા. ૩/–</div>
      </td>
      <td style="width:54%; vertical-align:top; line-height:1.68;">
        <div>નામ &nbsp;&nbsp;: ${field(d.name, 165)}</div>
        <div>સરનામુ : ${field(d.present_address, 165)}</div>
        <div>તારીખ : ${field(formattedDate, 165)}</div>
      </td>
    </tr>
  </tbody>
</table>

<div style="margin:6px 0 8px 0; line-height:1.42;">
  પ્રતિ,<br/>
  મામલતદારશ્રી,<br/>
  ${field(d.office_taluka, 130)}તાલુકો.
</div>

<div class="dom-center" style="margin:8px 0 8px 0;">
  <span class="dom-uline">વિષય :– ડોમીસાઈલ પ્રમાણપત્ર આપવા બાબત</span>
</div>

<p class="dom-para" style="text-indent:34px;">
  ઉપર્યુકત વિષય અન્વયે જણાવવાનું કે હું છેલ્લા ${field(d.staying_years, 95)} વર્ષથી ${field(d.staying_place_in, 110)}માં તા.${field(date(d.staying_since_date), 95)} થી ${field(d.staying_at_area, 120)} ખાતે રહું છું. મારી તમામ વિગતો આ સાથે સામેલ પરિશિષ્ટ–ર વસવાટ હક્ક પ્રશ્નાવલીમાં સામેલ છે. જે વિગતો ધ્યાને લઈ મને પ્રમાણપત્ર આપવા વિનંતી છે.
</p>

<table class="dom-borderless signature" style="line-height:1.5; margin:12px 0 18px 0;">
  <tbody>
    <tr>
      <td style="width:52%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 115)}</div>
        <div>તારીખ : ${field(formattedDate, 115)}</div>
      </td>
      <td style="width:48%; text-align:center; vertical-align:bottom;">
        <div class="dom-sig-dots"></div>
        <div>(અરજદારનું નામ/સહી)</div>
      </td>
    </tr>
  </tbody>
</table>

<div style="text-align:center; font-weight:700; margin:12px 0 4px 0;">–:એકરાર:–</div>
<p style="text-align: justify; line-height: 1.5; margin: 0 0 18px 0;">
  અમો અરજદાર અમારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આથી જણાવીએ છીએ કે, ઉપર અરજીમાં જણાવેલ તમામ વિગતો / હકીકત અમારી જાણ તેમજ માનવા મુજબ ખરી અને બરાબર છે. જો અરજીમાં જણાવેલ હકીકત ખોટી જણાય કે અમોએ જાણી બુઝીને ખોટી હકીકત / વિગત રજુ કરેલ હોવાનું ધ્યાને આવે તો ખોટા દસ્તાવેજો રજુ કરવા બદલ અમારી સામે કાયદેસરની કાર્યવાહી હાથ ધરી શકાશે. તેમજ ખોટી હકીકત રજુ કરવી તે ફોજદારી ગુન્હો બને છે. તે હકીકત અમો સારી રીતે જાણીએ છીએ.
</p>

<table class="dom-borderless signature" style="line-height:1.5;">
  <tbody>
    <tr>
      <td style="width:52%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 115)}</div>
        <div>તારીખ : ${field(formattedDate, 115)}</div>
      </td>
      <td style="width:48%; text-align:center; vertical-align:bottom;">
        <div class="dom-sig-dots"></div>
        <div>(અરજદારની સહી/નામ)</div>
      </td>
    </tr>
  </tbody>
</table>

<table class="dom-borderless dom-footer" style="margin-top:26px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૫.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૨/૮</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 3 -->
<div class="new-page"></div>
<div class="dom-kicker">કલેકટર કચેરી</div>
<div class="dom-center" style="margin:6px 0 6px 0;">
  <div><span class="dom-uline">ભાગ–૨</span></div>
  <div style="margin-top:2px;"><span class="dom-uline">વસવાટ હક્ક પ્રશ્નાવલી</span></div>
</div>

<p style="line-height:1.4; margin:4px 0 6px 0; font-size:10.4pt;">
  રાજકીય અને સંપર્ક ગણ વિભાગના તા. ૨૭મી સપ્ટેમ્બર–૧૯૫૦ ના સરકારી ઠરાવ નં ૧૫૩૬ / ૩૪ અને સામાન્ય વહીવટ વિભાગના તા.૫મી ઓગષ્ટ–૧૯૬૪ના સરકારી ઠરાવ નં આર ટી આર–૧૨૧૩–ક મુજબ
</p>

<table class="dom-borderless dom-q-tbl">
  <thead>
    <tr>
      <th style="width:7%;"></th>
      <th style="width:7%;"></th>
      <th style="width:52%; text-align:center; font-weight:400;">પ્રશ્ન<br/>(૧)</th>
      <th style="width:34%; text-align:center; font-weight:400;">ઉત્તર<br/>(૨)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>(૧)</td>
      <td></td>
      <td>તમારુ નામ અને સરનામુ શું છે?</td>
      <td>${qAns(q1Combined)}</td>
    </tr>
    <tr>
      <td>(૨)</td>
      <td>(ક)</td>
      <td>તમારો જન્મ કયાં અને કયારે થયો હતો ?</td>
      <td>${qAns(q2aCombined)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ખ)</td>
      <td>તમે શિક્ષણ કયાં લીધું હતું ?</td>
      <td>${qAns(d.q2_b_education)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ગ)</td>
      <td>તમે તમારા વતનમાં કયારે ગયા છો ગયા હો તો કેટલી વખત ગયા હતા અને તે દરેક પ્રસંગે કેટલા સમય માટે રહયા. તમે વતનની છેલ્લી મુલાકાત કયારે અથવા ના લીધી હો તો કયા કારણસર ત્યાં જઈ શકયા ન હોતા.</td>
      <td>${qAns(d.q2_c_native_visits)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ઘ)</td>
      <td>ભારત બહાર રહેવા માટે પાસપોર્ટ અને વિઝાનો નંબર અને તારીખ તથા તે ઈસ્યુ કરનાર અધિકારીશ્રીની વિગત આપો. બીજા દેશોના પાસપોર્ટ કે અન્ય પ્રવાસ દસ્તાવેજો કોઈપણ સમયે મેળવ્યા હોય તો તેની વિગત દર્શાવવી.</td>
      <td>${qAns(d.q2_d_passport_visa)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ચ)</td>
      <td>તમે પરણિત છો ? એમ હોય તો તમારા પત્ની કોઈવાર તમારા વતન જાય છે તમે ગયા હોય તો કેટલી વાર અને દરેક પ્રસંગે કેટલા સમય માટે.</td>
      <td>${qAns(d.q2_ch_married_visits)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(છ)</td>
      <td>તમારે કેટલા બાળકો છે ? તેમણે કયાં શિક્ષણ લીધુ હતું અથવા તે કયાં શિક્ષણ લઈ રહયા છે ? અને તેઓ શું કરે છે ?</td>
      <td>${qAns(d.q2_chh_children)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(જ)</td>
      <td>તમે અને તમારું કુટુંબ ગુજરાત રાજયમાં કેટલા વર્ષથી વસ્યા છો?</td>
      <td>${qAns(d.q2_j_gujarat_years)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ઝ)</td>
      <td>તમે કે તમારી પત્ની વતનમાં કે ગુજરાત રાજયની બહાર અન્યત્ર કોઈ મિલ્કત ધરાવો છો ? તેમ હોય તો કયાં અને તે કેવા પ્રકારની અને કેટલી કિંમતની છે ?</td>
      <td>${qAns(d.q2_jh_outside_property)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ટ)</td>
      <td>તમે કે તમારા પત્ની કે તમે બન્ને ગુજરાત રાજયમાં કયારેય પણ કોઈ સ્થાવર મિલ્કત ધરાવતા હતા ? તેમ હોય તો કેવા પ્રકારની અને કેટલી કિંમતની ?</td>
      <td>${qAns(d.q2_t_gujarat_property)}</td>
    </tr>
    <tr>
      <td>(૩)</td>
      <td>(ક)</td>
      <td>તમારા પતિનો જન્મ કયાં અને કયારે થયો હતો ?</td>
      <td>${qAns(d.q3_a_father_birth)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ખ)</td>
      <td>તે કયો ધંધો–વ્યવસાય કરતા હતા અથવા હાલ કરે છે ?</td>
      <td>${qAns(d.q3_b_father_occupation)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ગ)</td>
      <td>તમારા જન્મ સમયે તેમનું ઘર કે રહેઠાણનું કાયમી સ્થળ કયાં હતું ?</td>
      <td>${qAns(d.q3_c_father_residence_at_birth)}</td>
    </tr>
  </tbody>
</table>

<table class="dom-borderless dom-footer" style="margin-top:8px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૫.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન ન. ૩/૮</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 4 -->
<div class="new-page"></div>
<div class="dom-kicker">કલેકટર કચેરી</div>

<table class="dom-borderless dom-q-tbl" style="margin-top:6px;">
  <tbody>
    <tr>
      <td style="width:7%;"></td>
      <td style="width:7%;">(ઘ)</td>
      <td style="width:52%;">તમે પુખ્તવયના થયા ત્યારે તે કયાં હતા ? તે હયાત છે? ન હોય તો તે કયાં અને કયારે મૃત્યુ પામ્યા?</td>
      <td style="width:34%;">${qAns(d.q3_d_father_alive_or_death)}</td>
    </tr>
    <tr>
      <td>૧.</td>
      <td></td>
      <td>તમારા પિતા કયારેય ગુજરાત રાજયમાં હતા ? તેમ હોય તો,</td>
      <td>${qAns(d.q3_1_father_in_gujarat)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ક)</td>
      <td>તેમણે કયાં શિક્ષણ લીધુ હતું ?</td>
      <td>${qAns(d.q3_1_a_father_education)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ખ)</td>
      <td>તે કઈ હેસીયતથી ગુજરાત રાજયમાં આવ્યા હતા કે કાયમી વસવાટ કરતા હતા?</td>
      <td>${qAns(d.q3_1_b_father_capacity)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ગ)</td>
      <td>તે ગુજરાત રાજયની બહાર ગયા હોય તો કેટલીવાર ગયેલા અથવા ગયા છે અને દરેક પ્રસંગે કેટલા સમય માટે ગયેલા?</td>
      <td>${qAns(d.q3_1_c_father_outside)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ઘ)</td>
      <td>તમારા પિતા હયાત હોય તો તે કયાં છે અને શું કરે છે? તે નિવૃત્ત થયા છે ? નિવૃત્ત થયા હોય તો નિવૃત્ત પછી તે કેટલો સમય ગુજરાત રાજયમાં રહયા હતા ?</td>
      <td>${qAns(d.q3_1_d_father_current_retired)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ચ)</td>
      <td>તમારા પિતા મૃત્યુ પામ્યા હોય તો મૃત્યુ પહેલા તે નિવૃત્ત થયા હતા ?</td>
      <td>${qAns(d.q3_1_ch_father_retired_before_death)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(છ)</td>
      <td>તમારા પિતા કે માતાની ગુજરાત રાજયમાં કે અન્યત્ર સ્થાવર મિલ્કત કેટલી હતી ?</td>
      <td>${qAns(d.q3_1_chh_parents_property)}</td>
    </tr>
    <tr>
      <td>(૪)</td>
      <td></td>
      <td>તમારે કોઈ ભાઈ કે બહેન છે અથવા હોય તો કેટલા? તેઓએ શિક્ષણ કયાં સુધી લીધુ અથવા લઈ રહયા છે ? તેઓ અત્યારે શું કરે છે? તેમનામાંથી કોઈ મૃત્યુ પામ્યા હતા? તો તે કયારે પામ્યા હતા? અને તેમનો વ્યવસાય કયો હતો ?</td>
      <td>${qAns(d.q4_siblings)}</td>
    </tr>
    <tr>
      <td>(૫)</td>
      <td></td>
      <td>કોઈ સ્થળની કોઈ કચેરીમાં તમારી નિમણૂંક હેતુસર અથવા તેમનું કોઈ નિયુકત અર્પણ કરતા કે તે સ્થળના અન્ય અધિકારીની નિમણૂંક કરવાના હેતુસર?</td>
      <td>${qAns(d.q5_office_appointment)}</td>
    </tr>
    <tr>
      <td>(૬)</td>
      <td>(ક)</td>
      <td>કયા હેતુસર વસવાટ હકકના પ્રમાણપત્રની જરૂર છે ?</td>
      <td>: ${colonVal(d.purpose)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ખ)</td>
      <td>૧. તમે કયો ધર્મ પાળો છો ?</td>
      <td>: ${colonVal(d.religion)}</td>
    </tr>
    <tr>
      <td></td>
      <td></td>
      <td>૨. તમે અનુ. જાતિના કે અનુસુચિત આદિજાતિના અથવા રાજય સરકાર પછાતવર્ગ તરીકે વર્ગીકૃત કરેલ કોમના સભ્ય છો ? હા કે નામાં જવાબ આપો</td>
      <td>: ${colonVal(d.is_sc_st_obc)}</td>
    </tr>
    <tr>
      <td></td>
      <td></td>
      <td>૩. ઉપર–૨ નો જવાબ "હા" માં હોય તો તેની વિગતો</td>
      <td>: ${colonVal(d.caste_details)}</td>
    </tr>
    <tr>
      <td></td>
      <td>(ગ)</td>
      <td>તમે અગાઉ કયારે વસવાટ હક્કના પ્રમાણપત્ર માટે અરજી કરી હતી અને કરી હોય તો કયારે ?</td>
      <td>: ${colonVal(d.previous_domicile_application)}</td>
    </tr>
  </tbody>
</table>

<table class="dom-borderless signature" style="line-height:1.45; margin-top:8px;">
  <tbody>
    <tr>
      <td style="width:52%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 115)}</div>
        <div>તારીખ : ${field(formattedDate, 115)}</div>
      </td>
      <td style="width:48%; text-align:center; vertical-align:bottom;">
        <div class="dom-sig-dots"></div>
        <div>(અરજદારનું નામ/સહી)</div>
      </td>
    </tr>
  </tbody>
</table>

<div style="margin-top:6px; line-height:1.38; font-size:10.2pt;">
  <strong>ખાસ નોંધ :</strong><br/>
  <span style="display:inline-block; padding-left:48px;">
    <strong>અરજદારે ઉપર નિયત કરેલા પ્રશ્નોના કે તેમાંના કોઈપણ પ્રશ્નના આપેલા ઉત્તરો ખોટા જણાશે તો તે દ્વારા મેળવેલ પ્રવેશ કે લાભનો તરત અંત લાવવામાં આવશે.</strong>
  </span>
</div>

<table class="dom-borderless dom-footer" style="margin-top:8px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૫.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૪/૮</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 5 -->
<div class="new-page"></div>
<div class="dom-kicker">કલેકટર કચેરી</div>
<div class="dom-center" style="margin:12px 0 8px 0;">
  <div><span class="dom-uline">પરિશિષ્ટ :– ૨/૪૨</span></div>
  <div style="margin-top:2px;"><span class="dom-uline">અરજદારનો રૂબરૂ જવાબ</span></div>
</div>

<p class="dom-para">
  હું નીચે સહી કરનાર શ્રી ${field(d.name, 200)} ઉ.વ. ${field(d.age, 55)} ધંધો ${field(d.occupation, 90)} રહેવાસી ${field(d.present_address, 175)} તે આજ રોજ તલાટીશ્રી ${field(d.talati_area, 115)} રૂબરૂ હાજર થઈ લખાવું છું કે,
</p>

<p class="dom-para" style="text-indent:34px;">
  હું ઉપરોકત સરનામે છેલ્લા ${field(d.staying_years, 70)} વર્ષથી મારા કુટુંબ સાથે રહું છું. મારો પ્રાથમિક અભ્યાસ ${field(d.primary_school, 175)} સ્કુલમાં તથા માધ્યમિક અભ્યાસ ${field(d.secondary_school, 175)} સ્કુલમાં કરેલ છે. ધોરણ–૧૧ અને ૧૨ નો અભ્યાસ ${field(d.higher_sec_school, 175)} સ્કુલમાં કરેલ છે. અગાઉ અમો ${field(d.previous_place, 155)} મુકામે ${field(d.previous_place_years, 70)} વર્ષથી રહેતા હતા. મારો જન્મ ${field(d.birth_place, 165)} મુકામે થયેલ છે. અરજી સાથે અભ્યાસના પ્રમાણપત્રો, સોગંદનામું, રેશનકાર્ડની નકલ વગેરે સામેલ છે. એમ કુલ ${field(d.total_gujarat_years, 75)} વર્ષથી ${field(d.p5_village_taluka, 115)} તથા ${field(d.p5_district, 115)} ગુજરાતમાં રહીએ છીએ. અને વસવાટ કરીએ છીએ. મારે ${field(d.purpose, 165)} ના કામે ડોમીસાઈલ સર્ટીફીકેટ જરૂરીયાત હોઈ તે આપવા માટે મારો જવાબ છે.
</p>

<p class="dom-para">
  ઉપરોકત મુજબનો જવાબ મારા લખાવ્યા પ્રમાણે બરાબર અને ખરો છે જે વાંચી સમજી આ નીચે સહી કરેલ છે.
</p>

<table class="dom-borderless signature" style="line-height:1.5; margin-top:16px;">
  <tbody>
    <tr>
      <td style="width:52%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 115)}</div>
        <div>તારીખ : ${field(formattedDate, 115)}</div>
      </td>
      <td style="width:48%; text-align:center; vertical-align:bottom;">
        <div class="dom-sig-dots"></div>
        <div>(અરજદારનું નામ/સહી)</div>
      </td>
    </tr>
  </tbody>
</table>

<div style="text-align:center; margin-top:24px;" class="signature">
  <div>રૂબરૂ</div>
  <div style="margin-top:22px;"><span class="dom-sig-dots" style="min-width:225px;"></span></div>
  <div>તલાટીની સહી / નામ / સિક્કો</div>
</div>

<table class="dom-borderless dom-footer" style="margin-top:46px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૫.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૫/૮</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 6 -->
<div class="new-page"></div>
<div class="dom-kicker">કલેકટર કચેરી</div>
<div class="dom-center" style="margin:12px 0 8px 0;">
  <div><span class="dom-uline">પરિશિષ્ટ :– ૩/૪૨</span></div>
  <div style="margin-top:2px;"><span class="dom-uline">પંચનામું</span></div>
</div>

<table class="dom-borderless" style="font-size:10.5pt; line-height:1.45; margin-bottom:8px;">
  <thead>
    <tr>
      <th style="width:9%; text-align:left;">અ.નં.</th>
      <th style="width:32%; text-align:left;">નામ</th>
      <th style="width:14%; text-align:left;">ઉંમર</th>
      <th style="width:20%; text-align:left;">ધંધો</th>
      <th style="width:25%; text-align:left;">રહેવાસી</th>
    </tr>
  </thead>
  <tbody>
    ${panchRows}
  </tbody>
</table>

<p class="dom-para" style="text-indent:34px;">
  અમો પંચોએ આજરોજ રૂબરૂ હાજર થઈ પુછવાથી લખાવીએ છીએ કે શ્રી ${field(d.name, 195)} ની વય વસવાટ અંગેનું પ્રમાણપત્ર મેળવવા અંગે એફીડેવીટ સહીત અરજી કરેલ છે.
</p>

<p class="dom-para" style="text-indent:34px;">
  તેઓનો જવાબ અમારી રૂબરૂમાં લેવામાં આવેલ છે. તેઓએ રજુ કરેલ પુરાવા જોતાં છેલ્લા ${field(d.staying_years, 70)} વર્ષથી ${field(d.present_address, 180)} સરનામે રહે છે. તેમનું મુળ વતન ${field(d.native_village, 95)} તા. ${field(d.native_taluka, 90)} જિલ્લો ${field(d.native_district, 95)} છે. તેઓએ રહેઠાણ અંગેના પુરાવા નીચે મુજબના રજુ કરેલ છે.
</p>

<div style="line-height:1.58; margin:4px 0 6px 0;">
  <div>(૧) &nbsp; ${field(d.proof_1, 220)}</div>
  <div>(૨) &nbsp; ${field(d.proof_2, 220)}</div>
  <div>(૩) &nbsp; ${field(d.proof_3, 220)}</div>
  <div>(૪) &nbsp; ${field(d.proof_4, 220)}</div>
  <div>(૫) &nbsp; ${field(d.proof_5, 220)}</div>
  <div style="padding-left:34px; margin-top:4px;">અરજદારનું જન્મ સ્થળ ${field(d.birth_place, 120)} તા. ${field(d.birth_taluka, 95)} જિ. ${field(d.birth_district, 95)}</div>
  <div style="padding-left:34px;">જન્મ તારીખ ${field(date(d.birth_date), 120)} છે.</div>
  <div style="padding-left:34px;">અરજદાર છેલ્લા દસ વર્ષથી ${field(d.ten_year_residence_place, 175)} સ્થળે રહેતા હોવાનું જણાઈ આવેલ છે.</div>
</div>

<p class="dom-para">
  ઉપરોકત રજુ કરેલ પુરાવાઓની ચકાસણી કરતા તેઓ ${field(d.staying_at_area, 175)} રહેતા હોવાનું જણાઈ આવેલ છે. આમ તેઓને પ્રમાણપત્ર આપવામાં આવે તો વાંધા સરખુ નથી.
</p>

<table class="dom-borderless signature" style="line-height:1.5; margin-top:12px;">
  <tbody>
    <tr>
      <td style="width:52%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 110)}</div>
        <div>તારીખ : ${field(formattedDate, 110)}</div>
      </td>
      <td style="width:48%;">
        <div class="dom-sig-dots" style="min-width:210px;"></div><br/>
        <div class="dom-sig-dots" style="min-width:210px; margin-top:6px;"></div>
      </td>
    </tr>
  </tbody>
</table>

<div style="text-align:center; margin-top:18px;" class="signature">
  <div>રૂબરૂ</div>
  <div style="margin-top:20px;"><span class="dom-sig-dots" style="min-width:225px;"></span></div>
  <div>તલાટીની સહી /નામ / સિક્કો</div>
</div>

<table class="dom-borderless dom-footer" style="margin-top:26px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૫.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૬/૮</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 7 -->
<div class="new-page"></div>
<div class="dom-kicker">કલેકટર કચેરી</div>
<div class="dom-center" style="margin:12px 0 8px 0;">
  <div><span class="dom-uline">પરિશિષ્ટ – ૪/૪૨</span></div>
  <div style="margin-top:2px;"><span class="dom-uline">સોગંદનામું</span></div>
</div>

<p class="dom-para" style="text-indent:34px;">
  અમો સહી કરનાર શ્રી/શ્રીમતી ${field(d.name, 200)} ઉ.વ. આ. ધંધો ${field(ageOccupation, 125)} રહેવાસી ${field(d.present_address, 170)} તે ધર્મના સોગંદપૂર્વક જણાવીએ છીએ કે,
</p>

<p class="dom-para" style="text-indent:34px;">
  હું ઉપરોકત દર્શાવેલ સરનામે સ્થળે રહું છું. મારો જન્મ ${field(d.birth_place, 130)} ગામે તા.${field(date(d.birth_date), 110)} ના રોજ થયો છે. મારુ મુળ વતન મારા બાપદાદા વખતથી ${field(d.ancestral_state, 110)} રાજયમાં આવે છે. પરંતુ અમો છેલ્લા ${field(d.staying_years, 85)} વર્ષથી ${field(d.staying_place_in, 120)}માં ઉપર દર્શાવ્યા મુજબના સ્થળે રહીએ છીએ તેમજ અમોએ ધો.${field(d.edu_from_std, 55)} થી ${field(d.edu_to_std, 60)} ધોરણ સુધી શિક્ષણ પણ ${field(d.school_place, 130)}માં ${field(d.school_name, 140)} સ્કુલ / શાળામાં લીધેલ છે.
</p>

<p class="dom-para" style="text-indent:34px;">
  અમારૂ ટેક્ષનું બીલ પણ છેલ્લા ઘણા વર્ષથી અમારા નામે આવે છે. મતદારયાદીમાં પણ નામ દાખલ કરવામાં આવેલ છે. છેલ્લા છેલ્લા દસ વર્ષ ઉપરના સમયથી અમો અરજદાર ગુજરાત રાજયમાં રહેતા હોઈ દાખલો કઢાવવા માટે આ એફીડેવીટની જરૂરીયાત ઉપસ્થિત થવા પામેલ છે. અમારી પત્ની પણ ${field(d.spouse_native_state, 105)} રાજયની વતની છે / અમો અપરણિત છે /.
</p>

<p class="dom-para" style="text-indent:34px;">
  અમો ${field(d.property_place, 135)} ખાતે સ્થાવર / જંગમ મિલકત પણ ધારણ કરીએ છીએ. મારા પિતાશ્રી ${field(d.father_job_place, 135)} નોકરી કરતા હતા. જેઓ હાલ નોકરીમાં ચાલુ ${field(
    clean(d.father_job_status).replace(/^ચાલુ(?:[\s,:-]+|$)/u, '').trim(),
    90,
  )} છે/નિવૃત છે.
</p>

<p class="dom-para" style="text-indent:34px;">
  અમોએ ઉપર દર્શાવેલ તમામ વિગતો સાચી છે. જે કોઈપણ વિગત ખોટી જણાય તો દાખલાનો અંત આવશે. અને ખોટું એફીડેવીટ કરવું તે ગુનો છે તે હું જાણું છું.
</p>

<table class="dom-borderless signature" style="line-height:1.5; margin-top:16px;">
  <tbody>
    <tr>
      <td style="width:52%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 110)}</div>
        <div>તારીખ : ${field(formattedDate, 110)}</div>
      </td>
      <td style="width:48%; text-align:center;">
        <div>આપનો ..........................</div>
        <div style="margin-top:26px;"><span class="dom-sig-dots" style="min-width:190px;"></span></div>
        <div>મેજીસ્ટ્રેટ / નોટરીની સહી</div>
      </td>
    </tr>
  </tbody>
</table>

<table class="dom-borderless dom-footer" style="margin-top:56px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૫.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૭/૮</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 8 -->
<div class="new-page"></div>
<div class="dom-kicker">કલેકટર કચેરી</div>
<div class="dom-center" style="margin:6px 0 4px 0;">
  <div><span class="dom-uline">ચેકલીસ્ટ(મુદ્દા.નં.૪૨)</span></div>
  <div style="margin-top:2px;"><span class="dom-uline">વય–વસવાટ હક્ક અંગેનું પ્રમાણપત્ર મેળવવા બાબત(ડોમીસાઈલ)</span></div>
</div>
<div style="line-height:1.35; margin-bottom:4px;">
  <strong>પોલીસ કમિશ્નરશ્રીની હુકુમત સિવાયના વિસ્તાર માટે</strong><br/>
  (અરજદારે અરજી સાથે રજુ કરવાનું રહેશે)
</div>

<table class="dom-chk-tbl" style="font-size:9.8pt;">
  <thead>
    <tr>
      <th style="width:7%;">અ.નં</th>
      <th style="width:60%;">વિગત</th>
      <th style="width:19%;">હા/ના/<br/>લાગુ પડતું નથી</th>
      <th style="width:14%;">પાન નંબર</th>
    </tr>
  </thead>
  <tbody>
    ${checklistRows}
  </tbody>
</table>

<table class="dom-borderless signature" style="line-height:1.4; margin-top:8px;">
  <tbody>
    <tr>
      <td style="width:45%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 105)}</div>
        <div>તારીખ : ${field(formattedDate, 105)}</div>
      </td>
      <td style="width:55%; text-align:center; vertical-align:bottom;">
        <div class="dom-sig-dots" style="min-width:210px;"></div>
        <div>અરજદારની સહી / નામ</div>
      </td>
    </tr>
  </tbody>
</table>

<div style="margin:6px 0 6px 0; line-height:1.35; font-size:10pt;">
  <strong>ખાસનોંધ : સદરહુ ચેકલીસ્ટમાં તમામ મુદ્દાઓ પરત્વેનો જવાબ હા/ના અથવા લાગુ પડતું નથી તેમજ સામેલ રાખેલ પુરાવા કયા પાના નંબર ઉપર સામેલ રાખેલ છે તે અવશ્ય દર્શાવવાના રહેશે. આમાં એક પણ મુદ્દાની પુર્તતા બાકી હશે તો અરજી પત્રક સ્વીકારવામાં આવશે નહી. જેની ખાસ નોંધ લેવી.</strong>
</div>

<div style="text-align:center; line-height:1.35; font-size:10.2pt;" class="signature">
  <div>અરજી પત્ર સ્વીકાર્યુ</div>
  <div style="margin-top:24px;">............................................</div>
  <div>જન સેવા કેન્દ્ર ફરજ પરની</div>
  <div>કર્મચારીની સહી / નામ / સિક્કો / તારીખ</div>
</div>

<table class="dom-borderless dom-footer" style="margin-top:6px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૫.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન ન. ૮/૮</td>
    </tr>
  </tbody>
</table>
`;
}
