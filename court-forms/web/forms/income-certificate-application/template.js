import { clean, date, esc, field } from '../../shared/helpers.js';

const cellVal = (v) => {
  const c = clean(v);
  return c ? `<span style="font-weight:700;">${esc(c)}</span>` : '';
};

const colonVal = (v, blankWidth = 220) => {
  const c = clean(v);
  return c
    ? `<span style="font-weight:700;">${esc(c)}</span>`
    : `<span class="inc-blank-spacer" style="min-width:${blankWidth}px;"></span>`;
};

export default function renderIncomeCertificate(d = {}) {
  const formattedDate = date(d.date);

  const familyRows = [1, 2, 3, 4, 5, 6, 7]
    .map(
      (n, idx) => `
    <tr>
      <td style="text-align:center;">${['૧', '૨', '૩', '૪', '૫', '૬', '૭'][idx]}</td>
      <td>${cellVal(d[`fm_${n}_name`])}</td>
      <td style="text-align:center;">${cellVal(d[`fm_${n}_relation`])}</td>
      <td style="text-align:center;">${cellVal(d[`fm_${n}_age`])}</td>
      <td>${cellVal(d[`fm_${n}_occupation`])}</td>
      <td style="text-align:right;">${cellVal(d[`fm_${n}_income`])}</td>
    </tr>`,
    )
    .join('');

  const panchRows = [1, 2]
    .map(
      (p, idx) => `
    <tr>
      <td style="width:7%;">${['૧', '૨'][idx]}</td>
      <td style="width:41%;">${cellVal(d[`panch_${p}_name`])}</td>
      <td style="width:12%;">${cellVal(d[`panch_${p}_age`])}</td>
      <td style="width:20%;">${cellVal(d[`panch_${p}_occupation`])}</td>
      <td style="width:20%;">${cellVal(d[`panch_${p}_income`])}</td>
    </tr>`,
    )
    .join('');

  const checklistItems = [
    ['૧', 'અરજી પત્રક &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; (પરિશિષ્ટ–૧/૩૬)', 1],
    ['૨', 'નિયત કોર્ટ ફી સ્ટેમ્પ લગાવેલ છે ?', 2],
    ['૩', 'કુટુંબના સભ્યોની વિગત દર્શાવતું પત્રક (પરિશિષ્ટ–૨/૩૬)', 3],
    ['૪', 'અરજદારનો જવાબ &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; (પરિશિષ્ટ–૩/૩૬)', 4],
    ['૫', 'પંચનામું &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; (પરિશિષ્ટ–૪/૩૬)', 5],
    ['૬', 'રહેઠાણનો પુરાવો', 6],
    ['૭', 'રેશનકાર્ડ', 7],
    ['૮', 'છેલ્લા માસનું લાઈટ બીલ', 8],
    ['૯', 'છેલ્લા માસનું ટેલીફોન બીલ– લેન્ડ લાઈન તથા મોબાઈલ ફોનનાં બીલ.', 9],
    ['૧૦', 'નોકરી કરતાં હો તો આવકનો પુરાવો', 10],
    ['૧૧', 'ધંધો/વ્યવસાયના પુરાવા', 11],
    ['૧૨', 'ધંધો/વ્યવસાયના આવકના છેલ્લા વર્ષના સરવૈયાની નકલ તથા ઈન્કમટેક્ષની નકલ.', 12],
    ['૧૩', 'બાર–કોડ સ્ટીકર લગાવેલ છે ?', 13],
    ['૧૪', 'સોગંદનામુ', 14],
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
  .inc-kicker { font-size: 9.5pt; margin-bottom: 2px; line-height: 1.3; }
  .inc-center { text-align: center; margin: 4px 0 8px 0; }
  .inc-uline {
    display: inline-block;
    font-weight: 700;
    font-size: 12.2pt;
    border-bottom: 1.4px solid #000;
    line-height: 1.42;
  }
  .inc-borderless, .inc-borderless td, .inc-borderless th { border: none !important; }
  .inc-meta td { padding: 2px 4px; line-height: 1.45; vertical-align: top; }
  .inc-bullet { margin: 10px 0 8px 0; text-align: justify; line-height: 1.48; }
  .inc-list { margin: 4px 0 10px 14px; line-height: 1.45; }
  .inc-list div { margin: 1.5px 0; }
  .inc-note { font-weight: 700; margin: 10px 0 22px 0; line-height: 1.45; }
  .inc-footer td { padding: 2px 0; font-size: 10.5pt; }
  .inc-barcode-box {
    border: 1px solid #000;
    width: 112px;
    text-align: center;
    padding: 5px 6px;
    font-size: 9.5pt;
    line-height: 1.35;
    margin-left: auto;
  }
  .inc-photo-box {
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
  .inc-stamp-box {
    border: 1px solid #000;
    width: 88px;
    text-align: center;
    padding: 4px 6px;
    font-size: 9pt;
    line-height: 1.3;
    margin: 4px auto 0 auto;
  }
  .inc-qa-tbl td {
    padding: 2.5px 4px;
    line-height: 1.46;
    vertical-align: top;
  }
  .inc-blank-spacer { display: inline-block; height: 1em; }
  .inc-sig-dots {
    display: inline-block;
    min-width: 195px;
    border-bottom: 1.2px dotted #000;
    height: 1em;
  }
  .inc-tbl-grid th, .inc-tbl-grid td {
    padding: 3px 6px;
    line-height: 1.4;
  }
  .inc-tbl-grid th {
    text-align: center;
    font-weight: 700;
  }
  .inc-p5-para {
    text-align: justify;
    line-height: 1.68;
    margin: 8px 0;
  }
  .inc-p6-para {
    text-align: justify;
    line-height: 1.66;
    margin: 6px 0;
  }
</style>

<!-- PAGE 1 -->
<div class="inc-kicker">કલેકટર કચેરી</div>
<div class="inc-center">
  <div><span class="inc-uline">મુદ્દા નં. ૩૬</span></div>
  <div style="margin-top:2px;"><span class="inc-uline">આવક અંગેનું પ્રમાણપત્ર મેળવવા બાબત.</span></div>
</div>

<table class="inc-borderless inc-meta">
  <tbody>
    <tr>
      <td style="width:5%;">૧</td>
      <td style="width:32%;">જોગવાઈ</td>
      <td style="width:3%;">:</td>
      <td>ગુજરાત સરકારના મજુર સમાજકલ્યાણ અને આદિજાતિ વિકાસ વિભાગ, અમદાવાદના તા.૫/૩/૧૯૮૦ ના ઠરાવ નં. બીસીઆર ૧૦૮૦–ડાયરી–૩૨૧–ર</td>
    </tr>
    <tr>
      <td>૨</td>
      <td>અરજી કોને કરવી</td>
      <td>:</td>
      <td>મામલતદારશ્રીને, પરિશિષ્ટ–૧/૩૬ મુજબ</td>
    </tr>
    <tr>
      <td>૩</td>
      <td>નિકાલ માટેના સત્તાધિકારી</td>
      <td>:</td>
      <td>કલેકટરશ્રી, જિલ્લા વિકાસ અધિકારીશ્રી,<br/>મદદનીશ/નાયબ કલેકટરશ્રી, નાયબ જિલ્લા અધિકારીશ્રી, મામલતદારશ્રી, જીલ્લા સમાજ કલ્યાણ અધિકારીશ્રી, સુધરાઈના ચીફ ઓફિસરશ્રી, સર્વે રાજયપત્રિત અધિકારીશ્રી, મહેસુલ ખાતાના ત્રીજા વર્ગના દરજજાથી નીચેના ન હોય તેવા નોન મીનીસ્ટ્રીયલ અધિકારીશ્રીઓ.</td>
    </tr>
    <tr>
      <td>૪</td>
      <td>નિકાલની સમય મર્યાદા</td>
      <td>:</td>
      <td>
        મામલતદારશ્રી &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; <span style="text-decoration:underline;">૧ દિવસ</span><br/>
        કુલ........... &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; ૧ દિવસ
      </td>
    </tr>
  </tbody>
</table>

<p class="inc-bullet">
  <span>&#10146;</span>&nbsp;&nbsp;અરજદારશ્રીએ અરજીમાં સંપૂર્ણ વિગતો સ્પષ્ટ રીતે વાંચી શકાય તેવી રીતે ભરવાની રહેશે. તેમજ અરજી સાથે માંગ્યા મુજબના તમામ પુરાવાઓની પ્રમાણિત નકલ બીડવાની રહેશે. આ ઉપરાંત અરજી સાથે આપેલ ચેકલીસ્ટમાં તમામ મુદ્દાઓના જવાબ અવશ્ય આપવાના રહેશે. જો એક પણ વિગત અધુરી હશે કે પુરાવા રજુ કરેલ નહીં હોય તો અરજીપત્રક સ્વીકારવામાં આવશે નહી.
</p>

<div style="font-weight:700; text-decoration:underline; margin-top:8px;">
  અરજી ફોર્મ સાથે નીચે મુજબના પુરાવાઓની પ્રમાણિત નકલો સામેલ કરવાની રહેશે.
</div>

<div class="inc-list">
  <div>૧. કુટુંબના સભ્યોની વિગતો દર્શાવતું પત્રક (પરિશિષ્ટ–૨/૩૬ મુજબ)</div>
  <div>૨. અરજદારનો તલાટી સમક્ષ રૂબરૂ જવાબ (પરિશિષ્ટ–૩/૩૬ મુજબ)</div>
  <div>૩. પંચનામું (પરિશિષ્ટ–૪/૩૬ મુજબ)</div>
  <div>૪. રહેઠાણ અંગેનું પુરાવો (મતદાર ફોટો ઓળખકાર્ડ/મ્યુનિસિપાલટી બીલ ગમે તે એક )</div>
  <div>૫. રેશનકાર્ડ</div>
  <div>૬. છેલ્લા માસનું ટેલીફોન બીલ–લેન્ડલાઈન સહિત મોબાઈલ ફોનનાં બીલોની વિગત આપવી.</div>
  <div>૭. છેલ્લા માસનું લાઈટ બીલ.</div>
  <div>૮. નોકરી કરતાં હોયતો આવકનો પુરાવો (દા.ત. પગાર સ્લીપ/ઇન્કમટેક્ષ રીટર્ન વિ.)</div>
  <div>૯. ધંધો/વ્યવસાયના પુરાવા (ગુમાસ્તાધારાનું સર્ટીફીકેટ/વેચાણવેરા નોંધણી સર્ટીફીકેટ)</div>
  <div>૧૦. ધંધો/વ્યવસાયના આવકના છેલ્લા વર્ષના સરવૈયાની નકલ તથા ઇન્કમટેક્ષની નકલ.</div>
  <div>૧૧. સોગંદનામુ</div>
</div>

<div class="inc-note">
  અગત્યની નોંધ :: અરજદારને ફોટા સાથે પ્રમાણપત્ર આપવાનું હોવાથી અરજદારે રૂબરૂમાંજ આવવાનું રહેશે.
</div>

<table class="inc-borderless inc-footer">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૧.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૧/૭</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 2 -->
<div class="new-page"></div>
<div class="inc-kicker">કલેકટર કચેરી</div>
<div class="inc-barcode-box">બાર–કોડ સ્ટીકર<br/>માટેની જગ્યા</div>

<div class="inc-center" style="margin-top:2px;">
  <div><span class="inc-uline">પરિશિષ્ટ:–૧/૩૬</span></div>
  <div style="margin-top:2px;"><span class="inc-uline">આવક અંગેનું પ્રમાણપત્ર મેળવવા માટેની અરજી</span></div>
</div>

<table class="inc-borderless" style="margin-top:4px;">
  <tbody>
    <tr>
      <td style="width:24%; padding:0;">
        <div class="inc-photo-box">અરજદારનો<br/>પાસપોર્ટ સાઇઝનો<br/>ફોટો</div>
      </td>
      <td style="width:22%; vertical-align:bottom; padding-bottom:2px;">
        <div class="inc-stamp-box">કોર્ટ ફી સ્ટેમ્પ<br/>રૂા. ૩/–</div>
      </td>
      <td style="width:54%; vertical-align:top; line-height:1.65;">
        <div>અરજદારનું નામ :${field(d.name, 165)}</div>
        <div>સરનામું :${field(d.present_address, 175)}</div>
        <div>તારીખ :${field(formattedDate, 165)}</div>
      </td>
    </tr>
  </tbody>
</table>

<div style="margin:6px 0 6px 0; line-height:1.42;">
  પ્રતિ,<br/>
  મામલતદારશ્રી,<br/>
  ${field(d.office_taluka, 155)}તાલુકો.
</div>

<div class="inc-center" style="margin:6px 0 8px 0;">
  <span class="inc-uline">વિષય:– આવક અંગેનું પ્રમાણપત્ર મેળવવા બાબત.</span>
</div>

<p style="text-indent: 34px; text-align: justify; line-height: 1.5; margin: 0 0 8px 0;">
  ઉપર્યુકત વિષય પરત્વે જણાવવાનું કે, અમો ઉપરોકત દર્શાવેલ સરનામે રહીએ છીએ. અમો લોન માટે/શિષ્યવૃત્તિ/અન્ય ઉપયોગ સારું આવકનો દાખલો લેવાની જરૂરીયાત ઉપસ્થિત થયેલ છે. મારી વિગતો નીચે મુજબ છે.
</p>

<table class="inc-borderless inc-qa-tbl">
  <tbody>
    <tr><td style="width:50%;">૧. &nbsp; અરજદારનું નામ</td><td style="width:3%;">:</td><td>${colonVal(d.name)}</td></tr>
    <tr><td>૨. &nbsp; રહેઠાણનું સરનામું</td><td>:</td><td>${colonVal(d.present_address)}</td></tr>
    <tr><td>૩. &nbsp; મૂળ વતનનું સરનામું</td><td>:</td><td>${colonVal(d.native_address)}</td></tr>
    <tr><td>૪. &nbsp; ધંધો/વ્યવસાયની વિગતો</td><td>:</td><td>${colonVal(d.occupation)}</td></tr>
    <tr><td>૫. &nbsp; ધંધો/વ્યવસાયનું સરનામું</td><td>:</td><td>${colonVal(d.business_address)}</td></tr>
    <tr><td>૬. &nbsp; કુટુંબના સભ્યોની વિગતો</td><td>:</td><td>${colonVal(d.family_members_summary)}</td></tr>
    <tr><td>૭. &nbsp; કુટુંબના કમાનાર સભ્યોની સંખ્યા</td><td>:</td><td>${colonVal(d.earning_members_count)}</td></tr>
    <tr><td>૮. &nbsp; કુટુંબની કુલ વાર્ષિક આવક (તમામ ધંધા અને વ્યવસાયમાંથી થતી તમામ કુલ આવક દર્શાવવી)</td><td>:</td><td>${colonVal(d.total_annual_income)}</td></tr>
    <tr><td>૯. &nbsp; ટેલીફોન નંબર ધરાવો છો? હા તો ટેલીફોન નંબર</td><td>:</td><td>${colonVal(d.phone_or_mobile)}</td></tr>
    <tr><td>૧૦. સરેરાશ વાર્ષિક ટેલીફોન બીલ</td><td>:</td><td>${colonVal(d.annual_telephone_bill)}</td></tr>
  </tbody>
</table>

<table class="inc-borderless inc-footer" style="margin-top:18px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૧.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૨/૭</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 3 -->
<div class="new-page"></div>
<div class="inc-kicker">કલેકટર કચેરી</div>

<table class="inc-borderless inc-qa-tbl" style="margin-top:20px;">
  <tbody>
    <tr><td style="width:50%;">૧૧. સરેરાશ વાર્ષિક વીજળી બીલ</td><td style="width:3%;">:</td><td>${colonVal(d.annual_electricity_bill)}</td></tr>
    <tr><td>૧૨. ટેલીવિઝન છે ?</td><td>:</td><td>${colonVal(d.has_tv)}</td></tr>
    <tr><td style="padding-left:68px;">ચેનલ કનેકશન છે ?</td><td></td><td>${colonVal(d.has_cable)}</td></tr>
    <tr><td style="padding-left:68px;">કેબલ ઓપરેટરને કેટલો ચાર્જ ચુકવો છો?</td><td></td><td>${colonVal(d.cable_charge)}</td></tr>
    <tr><td>૧૩. ઘરમાં સાધનો કેટલા છે ?<br/><span style="padding-left:24px;">(જેવા કે કાર/સ્કુટર/લ્યુના/રેફ્રીજરેટર/વોશીંગ મશીન)</span></td><td>:</td><td>${colonVal(d.household_appliances)}</td></tr>
    <tr><td>૧૪ કયા હેતુસર પ્રમાણપત્રની જરૂર છે ?</td><td>:</td><td>${colonVal(d.purpose)}</td></tr>
  </tbody>
</table>

<div style="text-align:center; font-weight:700; margin:34px 0 6px 0;">–: એકરાર:–</div>
<p style="text-align: justify; text-indent: 34px; line-height: 1.5; margin: 0 0 18px 0;">
  અમો અરજદાર અમારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આથી જણાવીએ છીએ કે, ઉપર અરજીમાં જણાવેલ તમામ વિગતો/હકીકત અમારી જાણ તેમજ માનવા મુજબ ખરી અને બરાબર છે. તેમજ અમારી તમામ સ્ત્રોતોમાંથી થતી કુલ આવક અમોએ જે દર્શાવી છે તે ખરી અને બરાબર છે. જો અરજીમાં જણાવેલ હકીકત ખોટી જણાય કે અમોએ જાણી બુઝીને ખોટી હકીકત/ વિગત રજુ કરેલ હોવાનું ધ્યાને આવે તો ખોટા દસ્તાવેજો રજુ કરવા બદલ અમારી સામે કાયદેસરની કાર્યવાહી હાથ ધરી શકાશે. તેમજ ખોટી હકીકત રજુ કરવી તે ફોજદારી ગુન્હો બને છે. તે હકીકત અમો સારી રીતે જાણીએ છીએ.
</p>

<table class="inc-borderless signature" style="line-height:1.5; margin-bottom:28px;">
  <tbody>
    <tr>
      <td style="width:52%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 120)}</div>
        <div>તારીખ : ${field(formattedDate, 120)}</div>
      </td>
      <td style="width:48%; text-align:center; vertical-align:bottom;">
        <div class="inc-sig-dots"></div>
        <div>(અરજદારની સહી/નામ)</div>
      </td>
    </tr>
  </tbody>
</table>

<table class="inc-borderless inc-footer" style="margin-top:60px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૧.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૩/૭</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 4 -->
<div class="new-page"></div>
<div class="inc-kicker">કલેકટર કચેરી</div>
<div class="inc-center" style="margin:12px 0 14px 0;">
  <div><span class="inc-uline">પરિશિષ્ટ:–૨/૩૬</span></div>
  <div style="margin-top:2px;"><span class="inc-uline">કુટુંબના સભ્યોની વિગતો દર્શાવતું પત્રક</span></div>
</div>

<table class="inc-tbl-grid">
  <thead>
    <tr>
      <th style="width:8%;">અ.નં.</th>
      <th style="width:30%;">નામ</th>
      <th style="width:20%;">અરજદાર સાથે સંબંધ</th>
      <th style="width:8%;">ઉ.વ.</th>
      <th style="width:17%;">ધંધો</th>
      <th style="width:17%;">વાર્ષિક આવક</th>
    </tr>
  </thead>
  <tbody>
    ${familyRows}
  </tbody>
</table>

<table class="inc-borderless signature" style="line-height:1.5; margin-top:28px;">
  <tbody>
    <tr>
      <td style="width:54%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 120)}</div>
        <div>તરીખ : ${field(formattedDate, 120)}</div>
      </td>
      <td style="width:46%; text-align:center; vertical-align:bottom;">
        <div class="inc-sig-dots"></div>
        <div>(અરજદારની સહી/નામ)</div>
      </td>
    </tr>
  </tbody>
</table>

<table class="inc-borderless inc-footer" style="margin-top:80px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૧.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૪/૭</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 5 -->
<div class="new-page"></div>
<div class="inc-kicker">કલેકટર કચેરી</div>
<div class="inc-center" style="margin:12px 0 8px 0;">
  <div><span class="inc-uline">પરિશિષ્ટ:–૩/૩૬</span></div>
  <div style="margin-top:2px;"><span class="inc-uline">અરજદારનો રૂબરૂ જવાબ</span></div>
</div>

<div style="line-height:1.68;">
  <div>હું નીચે સહી કરનાર</div>
  <div>શ્રી/શ્રીમતી/કુમારી ${field(d.name, 335)}</div>
  <div>ઉ.વ.આ. ${field(d.applicant_age, 85)} ધંધો ${field(d.occupation, 105)} રહેવાસી: ${field(d.present_address, 175)}</div>
</div>

<p class="inc-p5-para" style="text-indent:34px;">
  આજરોજ રૂબરૂ પુછવાથી બતાવુ છું કે, આવકનું પ્રમાણપત્ર મેળવવા માટે મેં અરજી કરેલ છે જેમાં મારી સહી છે. મારા કુટુંબમાં કુલ ${field(d.family_total_members, 75)} વ્યકિતઓ છે જે પૈકી કમાનાર વ્યકિતઓની સંખ્યા ${field(d.earning_members_count, 75)} છે.
</p>

<p class="inc-p5-para" style="text-indent:34px;">
  અમો ટેલીફોનનું જોડાણ ધરાવીએ છીએ જેનું માસિક બીલ રૂા. ${field(d.monthly_telephone_bill, 90)} ચુકવીએ છીએ. તેમજ અમો મોબાઇલ ફોન પણ ધરાવીએ છીએ અને તેનું માસિક બીલ રૂા. ${field(d.monthly_mobile_bill, 90)} ચુકવીએ છીએ. લાઈટબીલ માસિક રૂા. ${field(d.monthly_electricity_bill, 100)} ભરીએ છીએ. તેમજ ઘરમાં ટેલીવિઝન તેમજ કેબલ કનેકશન ${clean(d.has_cable) === 'હા' ? '<span class="filled">છે.</span>' : clean(d.has_cable) === 'ના' ? '<span class="filled">નથી.</span>' : 'છે/નથી.'} જેના માસિક રૂા. ${field(d.cable_charge, 95)} ચાર્જ ઓપરેટરને આપીએ છીએ.
</p>

<p class="inc-p5-para" style="text-indent:34px;">
  તેમજ ઘરમાં/ઘરના સભ્યો પાસે સ્કુટર,લ્યુના,મોટરસાઇકલ,ફ્રીજ,એરકંડીશનર, ઘરઘંટી, ગીઝર પણ છે.
</p>

<p class="inc-p5-para" style="text-indent:34px;">
  આ તમામ બાબતનો ${field(d.income_source_period, 115)} વાર્ષિક આવક રૂપિયા ${field(d.total_annual_income, 115)} છે.
</p>

<p class="inc-p5-para" style="text-indent:34px;">
  અમો મુળ ગુજરાત રાજયના વતની છીએ. અમો ઉપર બતાવેલ જવાબ મારા લખાવ્યા પ્રમાણે બરાબર છે જે વાંચી સમજીને સહી કરેલ છે.
</p>

<table class="inc-borderless signature" style="line-height:1.5; margin-top:12px;">
  <tbody>
    <tr>
      <td style="width:48%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 110)}</div>
        <div>તારીખ : ${field(formattedDate, 110)}</div>
      </td>
      <td style="width:52%; text-align:center; vertical-align:bottom;">
        <div class="inc-sig-dots" style="min-width:215px;"></div>
        <div>અરજદારનું નામ / સહી / અંગુઠાનું નિશાન</div>
      </td>
    </tr>
  </tbody>
</table>

<div style="text-align:center; margin-top:26px;" class="signature">
  <div>રૂબરૂ</div>
  <div style="margin-top:22px;"><span class="inc-sig-dots" style="min-width:230px;"></span></div>
  <div>તલાટીની સહી / નામ / સિક્કો</div>
</div>

<table class="inc-borderless inc-footer" style="margin-top:34px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૧.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૫/૭</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 6 -->
<div class="new-page"></div>
<div class="inc-kicker">કલેકટર કચેરી</div>
<div class="inc-center" style="margin:12px 0 8px 0;">
  <div><span class="inc-uline">પરિશિષ્ટ – ૪/૩૬</span></div>
  <div style="margin-top:2px;"><span class="inc-uline">પંચનામું</span></div>
</div>

<table class="inc-borderless" style="font-size:10.5pt; line-height:1.45; margin-bottom:8px;">
  <thead>
    <tr>
      <th style="width:7%; text-align:left;">અ.નં.</th>
      <th style="width:41%; text-align:left;">નામ</th>
      <th style="width:12%; text-align:left;">ઉ.વ.</th>
      <th style="width:20%; text-align:left;">ધંધો</th>
      <th style="width:20%; text-align:left;">વાર્ષિક આવક</th>
    </tr>
  </thead>
  <tbody>
    ${panchRows}
  </tbody>
</table>

<p class="inc-p6-para">
  અમો નીચે સહી કરનાર પંચો આજરોજ રૂબરૂ પુછવાથી લખાવીએ છીએ કે, તારીખ ${field(formattedDate, 120)} એ આવકના દાખલા મેળવવા માટે અરજી કરેલ છે. જે અંગેની તમામ બાબત અમોને પંચોમાં રહેવા ${field(d.panch_resident_details, 175)} જત જણાવીએ છીએ.
</p>

<p class="inc-p6-para" style="text-indent:34px;">
  અરજદાર ${field(d.name, 200)} નો જવાબ અમારી રૂબરૂમાં લેવામાં આવેલ છે. જેનો તેઓશ્રી તેમના કુટુંબ કુલ ${field(d.family_total_members, 70)} વ્યકિતઓ છે. તે પૈકી કમાનાર વ્યકિત ${field(d.earning_members_count, 70)} બતાવે છે. અને તેઓએ તેમના રહેઠાણ અંગેના પુરાવા તરીકે ${field(d.residence_proof_name, 130)} સુધરે છે.
</p>

<div style="line-height:1.65; margin:4px 0;">
  <div>૧. ટેલીફોન જોડાણ ધરાવે છે./નથી. હા તો આવક બાબતે ${field(d.monthly_telephone_bill, 95)} ચુકવેલ રકમ ${field(d.monthly_electricity_bill, 95)}</div>
  <div>૨. ટેલીવિઝન છે/નથી. જો હોય તો માસિક કેટલો ચાર્જ ${field(d.cable_charge, 105)} ચુકવે છે.</div>
</div>

<div style="line-height:1.58; margin:8px 0;">
  <div style="padding-left:34px;">તેમજ નીચે દર્શાવેલ સાધનો ધરાવે છે.</div>
  <div>( સ્કુટર/લ્યુના/મોટર સાયકલ/કાર/ફ્રીજ/ઘરઘંટી/ગીઝર વગેરે)</div>
  <div style="padding-left:34px;">તેઓએ તેમની વાર્ષિક આવક રૂપિયા ${field(d.total_annual_income, 155)} હોવાનું દર્શાવેલ છે.</div>
</div>

<p class="inc-p6-para" style="text-indent:34px;">
  ઉપરોકત બાબતે જવાબ અમારા પંચોના લખાવ્યા પ્રમાણે બરાબર છે. જે વાંચી સમજીને સહી કરેલ છે.
</p>

<table class="inc-borderless signature" style="line-height:1.5; margin-top:16px;">
  <tbody>
    <tr>
      <td style="width:45%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 105)}</div>
        <div>તારીખ : ${field(formattedDate, 105)}</div>
      </td>
      <td style="width:55%;">
        <div>૧. ......................................</div>
        <div>૨. ......................................</div>
      </td>
    </tr>
  </tbody>
</table>

<div style="text-align:center; margin-top:24px;" class="signature">
  <div>રૂબરૂ</div>
  <div style="margin-top:26px;"><span class="inc-sig-dots" style="min-width:230px;"></span></div>
  <div>તલાટીની સહી / નામ / સિક્કો</div>
</div>

<table class="inc-borderless inc-footer" style="margin-top:34px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૧.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૬/૭</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 7 -->
<div class="new-page"></div>
<div class="inc-kicker">કલેકટર કચેરી</div>
<div class="inc-center" style="margin:10px 0 4px 0;">
  <div><span class="inc-uline">ચેકલીસ્ટ( મુદ્દા.નં.૩૬)</span></div>
  <div style="margin-top:2px;"><span class="inc-uline">આવક અંગેનુ પ્રમાણપત્ર મેળવવા બાબત</span></div>
</div>
<div style="margin-bottom:4px;">(અરજદારે અરજી ફોર્મ સાથે રજુ કરવાનું રહેશે)</div>

<table class="inc-tbl-grid" style="font-size:10pt; line-height:1.3;">
  <thead>
    <tr>
      <th style="width:8%;">અ.નં.</th>
      <th style="width:58%;">વિગત</th>
      <th style="width:19%;">હા/ના/<br/>લાગુ પડતું નથી.</th>
      <th style="width:15%;">પાન નંબર</th>
    </tr>
  </thead>
  <tbody>
    ${checklistItems}
  </tbody>
</table>

<table class="inc-borderless signature" style="line-height:1.45; margin-top:10px;">
  <tbody>
    <tr>
      <td style="width:45%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 105)}</div>
        <div>તરીખ : ${field(formattedDate, 105)}</div>
      </td>
      <td style="width:55%; text-align:center; vertical-align:bottom;">
        <div class="inc-sig-dots" style="min-width:215px;"></div>
        <div>અરજદારનું નામ/સહી/અંગુઠાનું નિશાન</div>
      </td>
    </tr>
  </tbody>
</table>

<p style="text-align:justify; line-height:1.42; margin:8px 0 10px 0;">
  ખાસ નોંધ :– ચેકલીસ્ટના કોલમ માં &quot;હા/ના અથવા લાગુ પડતુ નથી.&quot; તેમ સ્પષ્ટ દર્શાવવું તથા સામેલ કરેલ પુરાવા કયા પાન નંબર ઉપર છે તે પણ દર્શાવવું. આ પૈકીના એક પણ મુદ્દાની પુર્તતા બાકી હશે તો અરજી પત્રક સ્વીકારવામાં આવશે નહી જેની ખાસ નોંધ લેવી.
</p>

<div style="text-align:center; line-height:1.42;" class="signature">
  <div>અરજીપત્રક સ્વીકાર્યુ</div>
  <div style="margin-top:14px;">............................................</div>
  <div>જન સેવા કેન્દ્ર ફરજ પરના</div>
  <div>કર્મચારીની સહી / નામ / સિક્કો / તારીખ</div>
</div>

<table class="inc-borderless inc-footer" style="margin-top:12px;">
  <tbody>
    <tr>
      <td style="text-align:left; font-size:8.5pt;">પ્ર. ૧.૦</td>
      <td style="text-align:right; padding-right:24px;">પાન નં. ૭/૭</td>
    </tr>
  </tbody>
</table>
`;
}
