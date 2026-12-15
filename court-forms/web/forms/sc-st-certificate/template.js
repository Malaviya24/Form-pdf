import { clean, date, esc, field } from '../../shared/helpers.js';

const docChoice = (v) => {
  const c = clean(v);
  return c ? `<span style="font-weight:700;">${esc(c)}</span>` : '';
};

export default function renderScStCertificate(d = {}) {
  const addrSummary = clean(d.present_address)
    ? [clean(d.present_address), clean(d.present_village_city), clean(d.present_taluka_district)]
        .filter(Boolean)
        .join(', ')
    : '';
  const formattedDate = date(d.date);

  return `
<style>
  .scst-top-kicker { font-size: 9.5pt; margin-bottom: 2px; line-height: 1.3; }
  .scst-title { text-align: center; margin: 2px 0 8px 0; }
  .scst-title-line {
    display: inline-block;
    font-weight: 700;
    font-size: 12.2pt;
    border-bottom: 1.4px solid #000;
    line-height: 1.4;
  }
  .scst-meta, .scst-meta td, .scst-footer-tbl, .scst-footer-tbl td, .scst-borderless, .scst-borderless td {
    border: none !important;
  }
  .scst-meta td {
    padding: 1.5px 4px;
    line-height: 1.45;
  }
  .scst-bullet {
    margin: 8px 0 8px 0;
    text-align: justify;
    line-height: 1.5;
  }
  .scst-p1-tbl {
    font-size: 10pt;
    line-height: 1.38;
  }
  .scst-p1-tbl th, .scst-p1-tbl td {
    padding: 2.5px 6px;
  }
  .scst-p1-tbl th {
    text-align: center;
    font-weight: 700;
  }
  .scst-imp-note {
    margin: 9px 0 18px 0;
    font-weight: 700;
    text-decoration: underline;
    line-height: 1.48;
  }
  .scst-footer-tbl {
    margin-top: 8px;
    line-height: 1.35;
  }
  .scst-footer-tbl td {
    padding: 2px 0;
  }
  .scst-p2-header td {
    padding: 0;
    vertical-align: top;
  }
  .scst-stamp-box {
    border: 1px solid #000;
    text-align: center;
    padding: 3px 6px;
    font-size: 9pt;
    line-height: 1.3;
    width: 90px;
    margin-left: auto;
  }
  .scst-photo-box {
    border: 1px solid #000;
    width: 90px;
    min-height: 92px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 4px;
    font-size: 9.5pt;
    line-height: 1.3;
  }
  .scst-line-item {
    margin: 2px 0;
    line-height: 1.66;
  }
  .scst-p2-tbl {
    margin: 5px 0;
    line-height: 1.32;
  }
  .scst-p2-tbl th, .scst-p2-tbl td {
    padding: 2px 6px;
  }
  .scst-p2-tbl th {
    text-align: center;
    font-weight: 700;
  }
  .scst-sig-dots {
    display: inline-block;
    min-width: 185px;
    border-bottom: 1.2px dotted #000;
    height: 1.9em;
  }
  .scst-ekrar-title {
    text-align: center;
    font-weight: 700;
    font-size: 11.5pt;
    margin: 4px 0 2px 0;
    line-height: 1.35;
  }
  .scst-ekrar-text {
    text-align: justify;
    text-indent: 32px;
    line-height: 1.36;
    margin: 0 0 6px 0;
  }
</style>

<!-- PAGE 1 -->
<div class="scst-top-kicker">કલેકટર કચેરી</div>

<div class="scst-title">
  <div><span class="scst-title-line">મુદ્દા .નં. ૪૦</span></div>
  <div style="margin-top:2px;"><span class="scst-title-line">અનુસુચિત જાતિ/અનુસુચિત જનજાતિ માટેનું પ્રમાણપત્ર મેળવવા બાબત</span></div>
</div>

<table class="scst-meta">
  <tbody>
    <tr>
      <td style="width:36%;">૧. જોગવાઈ</td>
      <td style="width:3%;">:</td>
      <td>(૧) ભારતના બંધારણ (અનુસુચિત જાતિ) હુકમ ૧૯૫૦<br/>(૨) ભારતના બંધારણ (અનુસુચિત જનજાતિ) હુકમ ૧૯૫૦</td>
    </tr>
    <tr>
      <td>૨ અરજી કોને કરવી</td>
      <td>:</td>
      <td>સંબંધિત મામલતદારશ્રી,ગ્રામ્ય વિસ્તાર માટે,<br/>ઝોનલ અધિકારીશ્રી શહેરી વિસ્તાર માટે<br/>પરિશિષ્ટ–૧/૪૦ મુજબ</td>
    </tr>
    <tr>
      <td>૩. નિકાલ માટેના સત્તાધિકારી</td>
      <td>:</td>
      <td>તાલુકા મામલતદારશ્રી,<br/>ઝોનલ અધિકારીશ્રી(શહેરી વિસ્તાર માટે)</td>
    </tr>
    <tr>
      <td>૪. નિકાલ માટેની સમય મર્યાદા</td>
      <td>:</td>
      <td>૧ દિવસ</td>
    </tr>
  </tbody>
</table>

<p class="scst-bullet">
  <span style="font-size:11pt;">&#10146;</span>&nbsp;&nbsp;અરજીમાં સંપુર્ણ વિગતો સ્પષ્ટ રીતે વાંચી શકાય તેવી રીતે ભરવાની રહેશે. તેમજ અરજી સાથે માંગ્યા મુજબના તમામ પુરાવાઓની પ્રમાણિત નકલ બીડવાની રહેશે. આ ઉપરાંત અરજી સાથે આપેલ ચેકલીસ્ટમાં તમામ મુદ્દાઓના જવાબ અવશ્ય આપવાના રહેશે. જો એક પણ વિગત અધુરી હશે કે પુરાવા રજુ કરેલ નહીં હોય તો અરજીપત્રક સ્વીકારવામાં આવશે નહીં.
</p>

<table class="scst-p1-tbl">
  <thead>
    <tr>
      <th style="width:6%;">અ.<br/>નં.</th>
      <th style="width:30%;">કયારે લાગુ પડે તે</th>
      <th style="width:46%;">બીડાણનું વર્ણન</th>
      <th style="width:18%;">અસલ/નકલ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align:center;">૧</td>
      <td>બધાને</td>
      <td>રેશનકાર્ડ</td>
      <td style="text-align:center;">અસલ</td>
    </tr>
    <tr>
      <td rowspan="8" style="text-align:center;">૨</td>
      <td rowspan="6">પોતાના મકાનમાં રહેતા હોય તો પોતાની માલિકીનો અને ભાડે રહેતા હોય તો મકાન માલિકનો મકાનની માલિકીનો પુરાવો</td>
      <td>રહેઠાણ અંગેનો પુરાવો,<br/>મિલકત/મકાનમાં ખરીદીનો દસ્તાવેજ અથવા</td>
      <td rowspan="6" style="text-align:center;">પ્રમાણિત નકલ</td>
    </tr>
    <tr><td>મ્યુ.કો./નગરપાલિકા/ગ્રામપંચાયતનું આકારણી<br/>બીલ અથવા</td></tr>
    <tr><td>મકાનનો એલોટમેન્ટ લેટર અથવા</td></tr>
    <tr><td>સોસાયટીનું શેર સર્ટીફીકેટ અથવા</td></tr>
    <tr><td>વિજળીનું બિલ (છેલ્લા મહીનાનું) અથવા</td></tr>
    <tr><td>ટેલીફોન બીલ/ મોબાઇલ ફોનનું બીલ<br/>(છેલ્લા મહીનાનું)</td></tr>
    <tr>
      <td>ભાડે રહેતા હોય તો</td>
      <td>ભાડા પહોંચ</td>
      <td style="text-align:center;">પ્રમાણિત નકલ</td>
    </tr>
    <tr>
      <td>સરકારી મકાનમાં રહેતા હોય તો</td>
      <td>મકાન ફાળવણી થયાનો ઓર્ડર</td>
      <td style="text-align:center;">પ્રમાણિત નકલ</td>
    </tr>
    <tr>
      <td style="text-align:center;">૩</td>
      <td>બધાને</td>
      <td>શાળા છોડયા અંગેનો દાખલો</td>
      <td style="text-align:center;">પ્રમાણિત નકલ</td>
    </tr>
    <tr>
      <td rowspan="2" style="text-align:center;">૪</td>
      <td rowspan="2">બધાને</td>
      <td>જાતિ અંગેનો દાખલો</td>
      <td rowspan="2" style="text-align:center;">પ્રમાણિત નકલ</td>
    </tr>
    <tr><td>જિલ્લા સમાજ કલ્યાણ અધિ. અથવા જિલ્લા પછાતવર્ગ અધિ. શ્રી દ્વારા આપવામાં આવેલ</td></tr>
  </tbody>
</table>

<div class="scst-imp-note">
  અગત્યની નોંધ : અરજદારને ફોટા સાથે પ્રમાણપત્ર આપવાનું હોવાથી અરજદારે રૂબરૂમાંજ આવવાનું રહેશે.
</div>

<table class="scst-footer-tbl">
  <tbody>
    <tr>
      <td style="text-align:left;">પ્ર. ૬.૧</td>
      <td style="text-align:right; padding-right:42px;">પાનનં. ૧/૨</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 2 -->
<div class="new-page"></div>

<div class="scst-top-kicker">કલેકટર કચેરી</div>

<table class="scst-borderless scst-p2-header">
  <tbody>
    <tr>
      <td style="width:10%;"></td>
      <td style="width:74%; text-align:center;">
        <div><span class="scst-title-line">પરિશિષ્ટ : ૧/૪૦</span></div>
        <div style="margin-top:2px;"><span class="scst-title-line">અનુસુચિત જાતિ/અનુસુચિત જનજાતિ માટેનું પ્રમાણપત્ર મેળવવાની અરજી</span></div>
      </td>
      <td style="width:16%;">
        <div class="scst-stamp-box">કોર્ટ ફી સ્ટેમ્પ<br/>રૂા. ૩-૦૦</div>
      </td>
    </tr>
  </tbody>
</table>

<table class="scst-borderless" style="margin-top:3px;">
  <tbody>
    <tr>
      <td style="width:42%; padding-left:14px;">
        <div class="scst-photo-box">અરજદારનો<br/>પાસપોર્ટ<br/>સાઇઝનો<br/>ફોટો</div>
      </td>
      <td style="width:58%; vertical-align:middle; line-height:1.5;">
        <div>નામ:&nbsp;${field(d.name, 175)}</div>
        <div>સરનામું:&nbsp;${
          clean(addrSummary)
            ? field(addrSummary, 165)
            : `${field('', 165)}</div><div>${field('', 222)}`
        }</div>
        <div>તારીખ :&nbsp;${field(formattedDate, 155)}</div>
      </td>
    </tr>
  </tbody>
</table>

<div style="margin:3px 0 3px 0; line-height:1.38;">
  પ્રતિ,<br/>
  મામલતદારશ્રી/ઝોનલ અધિકારીશ્રી<br/>
  ${field(d.office_taluka, 130)}તાલુકો
</div>

<div style="margin:3px 0 2px 0; line-height:1.4;">
  હું નીચેની વિગતે અનુસુચિત જાતિ/અનુસુચિત જન જાતિ માટેનું પ્રમાણ પત્ર આપવા આપને વિનંતી કરું છું.
</div>

<div class="scst-line-item">(૧) અરજદારનું નામ ${field(d.name, 330)}</div>
<div class="scst-line-item">(૨) હાલનું સરનામું : ${field(d.present_address, 115)} ગામ/શહેર&nbsp;${field(d.present_village_city, 75)}&nbsp;તાલુકો.જી.&nbsp;${field(d.present_taluka_district, 80)}</div>
<div class="scst-line-item">(૩) કાયમી સરનામું : ${field(d.permanent_address, 115)} ગામ/શહેર&nbsp;${field(d.permanent_village_city, 75)}&nbsp;તાલુકો.જી.&nbsp;${field(d.permanent_taluka_district, 80)}</div>
<div class="scst-line-item">(૪) મુળ વતન &nbsp;: ${field(d.native_place, 330)}</div>
<div class="scst-line-item">(૫) જાતિ/ પેટાજાતિ ${field(d.caste_subcaste, 330)}</div>
<div class="scst-line-item">(૬) કયા હેતુ માટે જરૂર છે? ${field(d.purpose, 305)}</div>
<div class="scst-line-item">(૭) અગાઉ કોઇ વખત જાતિનું પ્રમાણપત્ર મેળવેલ હોય તો તેની વિગત ${field(d.previous_certificate_details, 145)}</div>

<table class="scst-p2-tbl">
  <thead>
    <tr>
      <th style="width:9%;">અ.નં.</th>
      <th style="width:45%;">બીડાણનું વર્ણન</th>
      <th style="width:20%;">અસલ/નકલ</th>
      <th style="width:26%;">હા/ના/લાગુ પડતુ નથી</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td style="text-align:center;">૧</td>
      <td>રેશનકાર્ડ</td>
      <td style="text-align:center;">પ્રમાણિત નકલ</td>
      <td style="text-align:center;">${docChoice(d.doc_ration_card)}</td>
    </tr>
    <tr>
      <td style="text-align:center;">૨</td>
      <td>રહેઠાણનો પુરાવો</td>
      <td style="text-align:center;">પ્રમાણિત નકલ</td>
      <td style="text-align:center;">${docChoice(d.doc_residence_proof)}</td>
    </tr>
    <tr>
      <td style="text-align:center;">૩</td>
      <td>શાળા છોડયા અંગેનો દાખલો</td>
      <td style="text-align:center;">પ્રમાણિત નકલ</td>
      <td style="text-align:center;">${docChoice(d.doc_school_leaving)}</td>
    </tr>
    <tr>
      <td style="text-align:center;">૪</td>
      <td>જાતિ અંગેનો દાખલો</td>
      <td style="text-align:center;">પ્રમાણિત નકલ</td>
      <td style="text-align:center;">${docChoice(d.doc_caste_proof)}</td>
    </tr>
    <tr>
      <td style="text-align:center;">૫</td>
      <td>પિતાનુ શાળા છોડયાનું પ્રમાણપત્ર</td>
      <td style="text-align:center;">પ્રમાણિત નકલ</td>
      <td style="text-align:center;">${docChoice(d.doc_father_school_leaving)}</td>
    </tr>
  </tbody>
</table>

<div style="margin:3px 0 2px 0; line-height:1.4;">
  ઉપર જણાવ્યા પ્રમાણે મેં દર્શાવેલ વિગત સંપુર્ણ સાચી છે. તેની ખાત્રી આપું છું.
</div>

<table class="scst-borderless signature" style="line-height:1.38;">
  <tbody>
    <tr>
      <td style="width:52%;">
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 120)}</div>
        <div>તારીખ : ${field(formattedDate, 120)}</div>
      </td>
      <td style="width:48%; text-align:center; vertical-align:bottom;">
        <div class="scst-sig-dots"></div>
        <div>અરજદારની સહી /નામ</div>
      </td>
    </tr>
  </tbody>
</table>

<div class="scst-ekrar-title">-: એકરાર :-</div>
<p class="scst-ekrar-text">
  અમો અરજદાર અમારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક એકરાર કરી આથી જણાવીએ છીએ કે, ઉપર અરજીમાં જણાવેલ તમામ વિગતો / હકીકત અમારી જાણ તેમજ માનવા મુજબ ખરી અને બરાબર છે. જો અરજીમાં જણાવેલ હકીકત ખોટી જણાય કે અમોએ જાણી બુઝીને ખોટી હકીકત / વિગત રજુ કરેલ હોવાનું ધ્યાને આવે તો ખોટા દસ્તાવેજો રજુ કરવા બદલ અમારી સામે કાયદેસરની કાર્યવાહી હાથ ધરી શકાશે. તેમજ ખોટી હકીકત રજુ કરવી તે ફોજદારી ગુન્હો બને છે. તે હકીકત અમો સારી રીતે જાણીએ છીએ.
</p>

<table class="scst-borderless signature" style="line-height:1.38;">
  <tbody>
    <tr>
      <td style="width:50%;">
        <div class="scst-sig-dots" style="min-width:215px;"></div>
        <div style="padding-left:18px;">(અરજદારની સહી / અંગુઠાનું નિશાન)</div>
        <div>સ્થળ &nbsp;&nbsp;: ${field(d.place, 120)}</div>
        <div>તારીખ : ${field(formattedDate, 120)}</div>
      </td>
      <td style="width:50%;">
        <div class="scst-sig-dots" style="min-width:215px;"></div>
        <div style="padding-left:28px;">અરજીપત્ર સ્વીકારનારની સહી</div>
        <div>નામ : .................................</div>
        <div>તારીખ : ............. સમય : ............</div>
      </td>
    </tr>
  </tbody>
</table>

<table class="scst-footer-tbl">
  <tbody>
    <tr>
      <td style="text-align:left;">પ્ર. ૬.૧</td>
      <td style="text-align:right; padding-right:42px;">પાનનં. ૨/૨</td>
    </tr>
  </tbody>
</table>
`;
}
