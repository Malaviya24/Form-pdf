import { clean, date, esc, field } from '../../shared/helpers.js';

const cellVal = (v) => {
  const c = clean(v);
  return c ? `<span style="font-weight:700;">${esc(c)}</span>` : '';
};

export default function renderEwsStateCertificate(d = {}) {
  const formattedDate = date(d.date);

  const addrParts = [];
  if (clean(d.current_address)) addrParts.push(`<div>(૧) ${cellVal(d.current_address)}</div>`);
  if (clean(d.permanent_address)) addrParts.push(`<div>(૨) ${cellVal(d.permanent_address)}</div>`);
  if (clean(d.mobile_no)) addrParts.push(`<div>મો.: ${cellVal(d.mobile_no)}</div>`);
  const row2Html = addrParts.join('');

  const nativeFilled =
    clean(d.native_village) || clean(d.native_taluka) || clean(d.native_district) || clean(d.native_state);
  const row5Html = nativeFilled
    ? `ગામ ${field(d.native_village, 45)} તા. ${field(d.native_taluka, 45)} જિ. ${field(d.native_district, 45)} રાજય ${field(d.native_state, 45)}`
    : `ગામ ${field('', 48)} તા. ${field('', 48)} જિ. ${field('', 48)} રાજય ${field('', 52)}`;

  const totalIncCell = clean(d.inc_total) || clean(d.total_family_annual_income);

  return `
<style>
  .ews-center { text-align: center; }
  .ews-borderless, .ews-borderless td, .ews-borderless th { border: none !important; }
  .ews-top-res { font-size: 9.2pt; text-align: center; line-height: 1.38; margin-bottom: 2px; }
  .ews-app-title { text-align: center; font-weight: 700; font-size: 11.5pt; margin: 2px 0 4px 0; line-height: 1.35; }
  .ews-intro { text-align: justify; line-height: 1.44; font-size: 10.5pt; margin: 0 0 8px 0; }
  .ews-photo-box {
    border: 1px solid #000;
    width: 118px;
    min-height: 76px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-left: auto;
    font-size: 10.5pt;
  }
  .ews-tbl { font-size: 10.2pt; line-height: 1.38; }
  .ews-tbl th, .ews-tbl td { padding: 3px 6px; vertical-align: top; }
  .ews-tbl .c-num { width: 6%; text-align: center; }
  .ews-tbl .c-lbl { width: 42%; }
  .ews-tbl .c-col { width: 3%; text-align: center; }
  .ews-tbl .c-val { width: 49%; }
  .ews-para { text-align: justify; line-height: 1.56; margin: 4px 0; }
  .ews-uline {
    display: inline-block;
    font-weight: 700;
    border-bottom: 1.2px solid #000;
    line-height: 1.38;
  }
  .ews-p3-list { line-height: 1.54; font-size: 10.6pt; }
  .ews-p3-row { display: flex; gap: 10px; margin-bottom: 5px; }
  .ews-p3-num { width: 28px; flex-shrink: 0; }
  .ews-p3-txt { flex: 1; text-align: justify; }
  .ews-aff-tbl th, .ews-aff-tbl td { padding: 3px 6px; line-height: 1.42; }
</style>

<!-- PAGE 1 -->
<div class="ews-top-res">
  (સામાજિક ન્યાય અને અધિકારીતા વિભાગના તા.૨૫/૦૧/૨૦૧૯ના ઠરાવ ક્રમાંક: ઇડબલ્યુએસ/૧૨૨૦૧૯/૪૫૯૦૩/અ નું બિડાણ)
</div>
<div class="ews-app-title">પરિશિષ્ટ–ક</div>
<p class="ews-intro">
  ગુજરાત રાજય સરકારની સેવાઓમાં / નોકરીઓમાં તથા શૈક્ષણિક સંસ્થાઓમાં પ્રવેશ માટે આર્થિક રીતે નબળા વર્ગોના ઉમેદવારો ( Economically Weaker Sections)એ અનામતનો લાભ મેળવવા સારૂ આર્થિક રીતે નબળા વર્ગ પૈકીના હોવા અંગેનું પાત્રતા પ્રમાણપત્ર મેળવવા માટે સામાજિક ન્યાય અને અધિકારીતા વિભાગના તા.૨૩/૧/૨૦૧૯ના ઠરાવ ક્રમાંક: ઇડબલ્યુએસ/૧૨૨૦૧૯/૪૫૯૦૩/અ થી નક્કી થયા મુજબનો અરજીનો નમૂનો
</p>

<table class="ews-borderless" style="margin-bottom:8px;">
  <tbody>
    <tr>
      <td style="width:65%; vertical-align:top; line-height:1.55; padding:0;">
        <div>પ્રતિ,</div>
        <div>શ્રી ${field(d.to_officer, 145)}</div>
        <div>${field(d.to_office_address_line1, 168)}</div>
        <div>${field(d.to_office_district, 168)}</div>
      </td>
      <td style="width:35%; vertical-align:top; padding:0;">
        <div class="ews-photo-box">ફોટો</div>
      </td>
    </tr>
  </tbody>
</table>

<table class="ews-tbl">
  <tbody>
    <tr>
      <td class="c-num">૧</td>
      <td class="c-lbl">અરજદારનું પૂરૂ નામ</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.name)}</td>
    </tr>
    <tr>
      <td class="c-num">૨</td>
      <td class="c-lbl">અરજદારનું પૂરૂ સરનામું ફોન અને મોબાઇલ નંબર સહિત:<br/>(૧) હાલનું<br/>(૨) કાયમી</td>
      <td class="c-col">:</td>
      <td class="c-val">${row2Html}</td>
    </tr>
    <tr>
      <td class="c-num">૩</td>
      <td class="c-lbl">અરજદારની જાતિ/પેટા જાતિ</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.caste_subcaste)}</td>
    </tr>
    <tr>
      <td class="c-num">૪</td>
      <td class="c-lbl">પ્રમાણપત્ર મેળવવાનો હેતુ</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.purpose)}</td>
    </tr>
    <tr>
      <td class="c-num">૫</td>
      <td class="c-lbl">અરજદારનું મૂળ વતન</td>
      <td class="c-col">:</td>
      <td class="c-val">${row5Html}</td>
    </tr>
    <tr>
      <td class="c-num">૬</td>
      <td class="c-lbl">અરજદારનો હાલનો વ્યવસાય</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.occupation)}</td>
    </tr>
    <tr>
      <td class="c-num">૭</td>
      <td class="c-lbl">અરજદારના વ્યવસાયનું, ખેતીના સ્થળનું સરનામુ (ટેલીફોન નંબર સહિત)</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.business_address)}</td>
    </tr>
    <tr>
      <td class="c-num">૮</td>
      <td class="c-lbl">અરજદારના પિતાનું નામ</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.father_name)}</td>
    </tr>
    <tr>
      <td class="c-num">૯</td>
      <td class="c-lbl">અરજદારના પિતાની જાતિ/પેટાજાતિ</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.father_caste)}</td>
    </tr>
    <tr>
      <td class="c-num">૧૦</td>
      <td class="c-lbl">અરજદારના પિતાનું વતન</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.father_native)}</td>
    </tr>
    <tr>
      <td class="c-num">૧૧</td>
      <td class="c-lbl">અરજદારના પિતાનો વ્યવસાય</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.father_occupation)}</td>
    </tr>
    <tr>
      <td class="c-num">૧૨</td>
      <td class="c-lbl">અરજદારના પિતાના વ્યવસાયનું તથા ખેતીના સ્થળનું સરનામું, (ટેલીફોન નંબર સહિત)</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.father_business_address)}</td>
    </tr>
    <tr>
      <td class="c-num">૧૩</td>
      <td class="c-lbl">અરજદારના માતાનું નામ</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.mother_name)}</td>
    </tr>
    <tr>
      <td class="c-num">૧૪</td>
      <td class="c-lbl">અરજદારના માતાનો વ્યવસાય</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.mother_occupation)}</td>
    </tr>
    <tr>
      <td class="c-num">૧૫</td>
      <td class="c-lbl">અરજદારના માતાના વ્યવસાયનું તથા ખેતીના સ્થળનું સરનામું, (ટેલીફોન નંબર સહિત)</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.mother_business_address)}</td>
    </tr>
    <tr>
      <td class="c-num">૧૬</td>
      <td class="c-lbl">અરજદારના પતિ/પત્નીનું નામ</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.spouse_name)}</td>
    </tr>
    <tr>
      <td class="c-num">૧૭</td>
      <td class="c-lbl">અરજદારના પતિ/પત્નીનો વ્યવસાય અને વ્યવસાયનું તથા ખેતીના સ્થળનું સરનામું, (ટેલીફોન નંબર સહિત)</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.spouse_occupation_address)}</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 2 -->
<div class="new-page"></div>

<table class="ews-tbl">
  <tbody>
    <tr>
      <td class="c-num">૧૮</td>
      <td class="c-lbl">અરજદારના માતાપિતાના ૧૮ વર્ષ કરતાં નાની વયના બાળકો એટલે કે અરજદારના ભાઇ-બહેનના નામો.</td>
      <td class="c-col"></td>
      <td class="c-val">${cellVal(d.minor_siblings_names)}</td>
    </tr>
    <tr>
      <td class="c-num">૨૦</td>
      <td class="c-lbl">અરજદારના માતાપિતાના ૧૮ વર્ષ કરતાં નાની વયના બાળકો એટલે કે અરજદારના ભાઇ-બહેનનો વ્યવસાય તથા ખેતીના સ્થળનુ સરનામું, (ટેલીફોન નંબર સહિત)</td>
      <td class="c-col"></td>
      <td class="c-val">${cellVal(d.minor_siblings_occupation_address)}</td>
    </tr>
    <tr>
      <td class="c-num">૨૧</td>
      <td class="c-lbl">અરજદારના ૧૮ વર્ષ કરતાં નાની વયના બાળકોના નામો.</td>
      <td class="c-col"></td>
      <td class="c-val">${cellVal(d.minor_children_names)}</td>
    </tr>
    <tr>
      <td class="c-num">૨૨</td>
      <td class="c-lbl">અરજદારના ૧૮ વર્ષ કરતાં નાની વયના બાળકોનો વ્યવસાય તથા ખેતીના સ્થળનું સરનામું, (ટેલીફોન નંબર સહિત)</td>
      <td class="c-col"></td>
      <td class="c-val">${cellVal(d.minor_children_occupation_address)}</td>
    </tr>
    <tr>
      <td class="c-num">૨૩</td>
      <td class="c-lbl">ગુજરાત રાજય બહારના હોય તો ગુજરાત રાજયમાં તા.૦૧/૦૪/૧૯૭૮ કે તે પહેલાંથી વસવાટ કરે છે કે કેમ તેની વિગત (મુળ વતનનું રાજય અને ગુજરાત રાજયમાં કેટલા વર્ષથી વસવાટ કરે છે.)</td>
      <td class="c-col"></td>
      <td class="c-val">${cellVal(d.outside_gujarat_details)}</td>
    </tr>
    <tr>
      <td class="c-num">૨૪</td>
      <td class="c-lbl">અરજદારના કુટુંબની બધા સ્ત્રોતોમાંથી થતી કુલ વાર્ષિક આવક (વાર્ષિક આવકના હેતુ માટે કુટુંબના તમામ સભ્યો, ભાઇ-બહેન તથા બાળકો સહિતની તમામ સ્ત્રોતમાંથી થતી આવક ભેગી દર્શાવવાની રહેશે) (આવક અંગેના આધારો અલગથી બિડાણ કરવા)</td>
      <td class="c-col">:</td>
      <td class="c-val">${cellVal(d.total_family_annual_income)}</td>
    </tr>
    <tr>
      <td class="c-num">૨૫</td>
      <td class="c-lbl">આર્થિક રીતે નબળા વર્ગનું પાત્રતા પ્રમાણપત્ર મેળવવા માટે રજૂ કરેલા આધાર/પુરાવા દસ્તાવેજ વગેરેની પ્રમાણિત નકલોની વિગત</td>
      <td class="c-col">:</td>
      <td class="c-val">
        <div>૧. ${cellVal(d.doc_1)}</div>
        <div>૨. ${cellVal(d.doc_2)}</div>
        <div>૩. ${cellVal(d.doc_3)}</div>
      </td>
    </tr>
  </tbody>
</table>

<div style="text-align:center; font-weight:700; margin:12px 0 4px 0;">બાંહેધરી :</div>
<p class="ews-para" style="font-size:10.3pt; line-height:1.48;">
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; હું આથી પ્રમાણિત કરૂ છું કે હું અનુસૂચિત જાતિઓ, અનુસુચિત જનજાતિઓ અને સામાજિક અને શૈક્ષણિક રીતે પછાત વર્ગો/અન્ય પછાત વર્ગો પૈકીની જાતિનો નથી. તેમજ ઉપર દર્શાવેલી વિગતો મારી જાણકારી અને માન્યતા મુજબ સાચી છે. તેમજ મારો આર્થિક રીતે નબળા વર્ગમાં સમાવેશ થાય છે. અને આર્થિક રીતે નબળા વર્ગના અનામતનો લાભ માટે હું હક્કદાર છું. મે રજૂ કરેલ કોઇ પણ માહિતી ખોટી કે અપૂરતી માલૂમ પડશે અથવા કોઇ અયોગ્યતા અનામતના લાભ પહેલાં કે પછી માલૂમ પડશે તે સંજોગોમાં મારી ઉમેદવારી/નિમણૂંક અથવા શૈક્ષણિક પ્રવેશ રદ થવાને પાત્ર છે તે, અને પ્રવર્તમાન કાયદા અને/અથવા નિયમો હેઠળ મારી સામે પગલા લઇ શકાશે તે હું સમજું છું. અમો મેળવેલ પાત્રતા પ્રમાણપત્ર અધિકૃત સત્તાધિકારી દ્વારા કોઇ પણ સમયે ચકાસણી કરવામાં આવે અને ખોટું સાબિત થાય તો મારો પ્રવેશ/ નિમણુંક કોઇપણ જાતની જાણ કર્યા સિવાય અથવા નોટીસ આપ્યા સિવાય રદ થવા પાત્ર છે અને ભારતીય ફોજદારી ધારા હેઠળ ખોટુ પ્રમાણપત્ર/ વિગતો રજૂ કરવા બાબતે જે કાર્યવાહી હાથ ધરવામાં આવે તે મને બંધનકર્તા છે.
</p>

<table class="ews-borderless signature" style="font-size:10.2pt; line-height:1.5; margin-top:24px;">
  <tbody>
    <tr>
      <td style="width:42%; padding:2px 0; vertical-align:bottom;">
        <div>તારીખ: ${field(formattedDate, 105)}</div>
        <div>સ્થળ: ${field(d.place, 110)}</div>
      </td>
      <td style="width:58%; padding:2px 0;">
        <div style="margin-top:20px;">(અરજદારની સહી- જ્યાં અરજદાર પુખ્ત વયનો હોય)</div>
        <div style="margin-top:24px;">(અરજદારના પિતા અથવા માતા અથવા વાલીની સહી જ્યાં અરજદાર સગીર હોય.)</div>
      </td>
    </tr>
  </tbody>
</table>

<p style="font-size:9.8pt; line-height:1.46; margin:10px 0 0 0; text-align:justify;">
  નોંધ : ગુજરાત સરકારના આર્થિક રીતે નબળા વર્ગોના માપદંડો અને નીતિ અંગેના ઠરાવ ક્રમાંક: ઇડબલ્યુએસ/ ૧૨૨૦૧૯/૪૫૯૦૩/અ તા.૨૩/૧/૨૦૧૯ અને ત્યારબાદ વખતોવખતના સુધારાની તમામ જોગવાઇ તથા નિયમો વાંચી તેમજ સમજીને તે મુજબની વિગતો ભરવાની રહેશે.
</p>

<!-- PAGE 3 -->
<div class="new-page"></div>
<div class="ews-center" style="margin:6px 0 12px 0;">
  <div><span class="ews-uline" style="font-size:11.5pt;">પરિશિષ્ટ-ક નું બિડાણ</span></div>
  <div style="margin-top:4px;"><span class="ews-uline" style="font-size:12pt;">આર્થિક રીતે નબળા વર્ગના (EWS) ના ઉમેદવારો/ વિદ્યાર્થીઓએ પાત્રતા પ્રમાણપત્ર</span></div>
  <div style="margin-top:2px;"><span class="ews-uline" style="font-size:12pt;">મેળવવા અંગે અરજી સાથે રજુ કરવાના પુરાવાઓ/આધારો</span></div>
</div>

<div style="margin-bottom:8px; font-weight:600;">પાત્રતા પ્રમાણપત્ર મેળવા રજૂ કરવાના થતા પુરાવા/આધાર -</div>

<div class="ews-p3-list">
  <div class="ews-p3-row"><div class="ews-p3-num">૧</div><div class="ews-p3-txt">અરજદારના શાળા છોડયાનું પ્રમાણપત્ર/બોનાફાઈડ સર્ટી તથા જરૂરી હોય ત્યાં પિતા,દાદા,કાકા, ફોઇ પૈકી કોઇ એકનું શાળા છોડયાનું પ્રમાણપત્ર</div></div>
  <div class="ews-p3-row"><div class="ews-p3-num">૨.</div><div class="ews-p3-txt">રહેઠાણના પુરાવા તરીકે રેશનકાર્ડ, આધારકાર્ડ, લાઇટબીલ, મ્યુનિસિપલ ટેક્ષ બીલ, ચુંટણી ઓળખકાર્ડ, પાનકાર્ડ, ડ્રાઇવીંગ લાયસન્સ અથવા રહેણાંક સાબિત કરતા અન્ય પુરાવા જેમા અરજદારના હાલના સરનામાનો ઉલ્લેખ હોય તે ગમે તે એક.</div></div>
  <div class="ews-p3-row"><div class="ews-p3-num">૩</div><div class="ews-p3-txt">અન્ય રાજયમાંથી સ્થળાંતરીત થયેલા કિસ્સામાં તા.૧/૪/૧૯૭૮ પહેલાના ગુજરાત રાજયમાં કાયમી વસવાટ હોવા અંગેના સરકારી રેકર્ડ આધારિત પુરાવા રજૂ કરવાના રહેશે.</div></div>
  <div class="ews-p3-row"><div class="ews-p3-num">૪.</div><div class="ews-p3-txt">અરજદાર પુખ્તવયના હોય તો તેમનું સ્વયંનું નિયત નમૂનાનું સોગંદનામું.</div></div>
  <div class="ews-p3-row"><div class="ews-p3-num">૫.</div><div class="ews-p3-txt">અરજદાર સગીર હોય તો તેના પિતાનું અને પિતા ન હોય તો માતાનુ નિયત નમૂનાનું સોગંદનામું.</div></div>
  <div class="ews-p3-row">
    <div class="ews-p3-num">૬.</div>
    <div class="ews-p3-txt">
      અરજદારના કુટુંબના તમામ સભ્યોની વાર્ષિક આવકના પુરાવા
      <div class="ews-p3-row" style="margin-top:4px;"><div class="ews-p3-num">(૧)</div><div class="ews-p3-txt">તમામ નોકરીયાતોના કિસ્સામાં તેમના કચેરીના વડાનુ આવક અંગેનુ તથા હોદ્દો તેમજ વર્ગ દર્શાવતું પ્રમાણપત્ર</div></div>
      <div class="ews-p3-row" style="margin-bottom:0;"><div class="ews-p3-num">(૨)</div><div class="ews-p3-txt">ધંધા/ વ્યવસાયના કિસ્સામાં ગણતરીમાં લેવાયે આગળના વર્ષના ઇન્કમટેક્ષ રીટર્નની નકલ</div></div>
    </div>
  </div>
  <div class="ews-p3-row"><div class="ews-p3-num">૭.</div><div class="ews-p3-txt">અરજદાર સ્વયં ખેતીની જમીન ધારણ કરતા હોય તો ૭/૧૨ ના ઉતારાની નકલ અને કુટુંબના અન્ય સભ્યો ખેતીની જમીન ધારણ કરતા હોય તો તે રજૂ કરવી તથા ખેતીની આવક દર્શાવતા આધાર રજૂ કરવા.</div></div>
  <div class="ews-p3-row"><div class="ews-p3-num">૮.</div><div class="ews-p3-txt">આવક અંગેના અન્ય સ્ત્રોતોની વિગતો હોય તો રજૂ કરવી</div></div>
  <div class="ews-p3-row"><div class="ews-p3-num">૯.</div><div class="ews-p3-txt">ઉપર્યુક્ત સિવાય અન્ય સ્ત્રોતમાંથી થતી આવક હોય તો તે અંગેના આધારો અલગથી રજૂ કરવા.</div></div>
  <div class="ews-p3-row"><div class="ews-p3-num">૧૦.</div><div class="ews-p3-txt">સક્ષમ અધિકારીઓ/અપીલ અધિકારીઓ જરૂરી જણાય તેવા વધારાના કે અન્ય આધારો પણ માંગી શકશે.</div></div>
</div>

<div style="margin-top:16px; padding-left:24px;">
  <span class="ews-uline">નોંધ :- વિદ્યાર્થી/ઉમેદવારને જે બાબત લાગુ પડતી હોય તેના પુરાવા રજૂ કરવાના રહેશે.</span>
</div>

<!-- PAGE 4 -->
<div class="new-page"></div>
<div class="ews-center" style="margin-bottom:2px;">
  <span class="ews-uline" style="font-size:10pt;">પરિશિષ્ટ-ક નું બિડાણ</span>
</div>
<div style="text-align:right; font-size:9.8pt; margin-bottom:6px;">
  (કાયદેસરના જરૂરી રકમના સ્ટેમ્પ પેપર સાથેનું સોગંદનામુ)
</div>
<div class="ews-center" style="margin-bottom:12px;">
  <span class="ews-uline" style="font-size:11.8pt;">આર્થિક રીતે નબળા વર્ગનું પાત્રતા પ્રમાણપત્ર મેળવવાનું સોગંદનામું</span>
</div>

<p class="ews-para" style="text-indent:36px;">
  આથી હું/અમે નીચે સહી કરનાર ${field(d.affidavit_deponent_name || d.name, 230)} ઉ.વ. આશરે ${field(d.affidavit_age, 75)} ધર્મ ${field(d.affidavit_religion, 65)} ધંધો ${field(d.affidavit_deponent_occupation, 95)} રહેવાસી ${field(d.current_address, 130)} સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક જાહેર કરૂ છું કે, હું/અમે અમારા પુત્ર / પુત્રી / પાલ્ય નામે ${field(d.ward_name, 190)} માટે આર્થિક રીતે નબળા વર્ગનું પ્રમાણપત્ર મેળવવા અંગે અરજી કરેલ છે. તે અરજીમાં મેં/અમોએ અમારા કુટુંબના તમામ સભ્યોની બધા જ સ્ત્રોતોમાંથી થતી આવકની જે વિગતો દર્શાવેલી છે, તે ખરી અને સાચી છે. ગુજરાત સરકારના સામાજિક ન્યાય અને અધિકારીતા વિભાગના ઠરાવ ક્રમાંક: ઇડબલ્યુએસ/૧૨૨૦૧૯/૪૫૯૦૩/અ તા.૨૩/૧/૨૦૧૯ થી જાહેર કર્યા મુજબ અમો આર્થિક રીતે નબળા વર્ગ પૈકીના છીએ.
</p>

<p class="ews-para" style="margin:6px 0 8px 0;">
  આર્થિક રીતે નબળા વર્ગો માટેના અનામત માટે નક્કી કરેલી કુટુંબની વ્યાખ્યા પ્રમાણે મારા/ અમારા કુટુંબના તમામ સભ્યોની તમામ સાધનોથી મળીને થતી વાર્ષિક નાણાંકીય કુલ આવક નીચે મુજબ છે
</p>

<table class="ews-aff-tbl" style="font-size:10.4pt;">
  <thead>
    <tr>
      <th style="width:10%; text-align:center;">ક્રમ</th>
      <th style="width:62%; text-align:center;">વિગત</th>
      <th style="width:28%; text-align:center;">અગાઉનું નાણાંકીય<br/>વર્ષ ${field(d.prev_fy_year, 55)}</th>
    </tr>
  </thead>
  <tbody>
    <tr><td style="text-align:center;">૧</td><td>પગારની આવક</td><td style="text-align:right;">${cellVal(d.inc_salary)}</td></tr>
    <tr><td style="text-align:center;">૨</td><td>વેપાર/ધંધાની આવક</td><td style="text-align:right;">${cellVal(d.inc_trade)}</td></tr>
    <tr><td style="text-align:center;">૩</td><td>વ્યવસાયની આવક</td><td style="text-align:right;">${cellVal(d.inc_profession)}</td></tr>
    <tr><td style="text-align:center;">૪</td><td>ખેતીની આવક</td><td style="text-align:right;">${cellVal(d.inc_agriculture)}</td></tr>
    <tr><td style="text-align:center;">૫</td><td>સ્થાવર મિલકતોમાંથી થતી આવક</td><td style="text-align:right;">${cellVal(d.inc_property)}</td></tr>
    <tr><td style="text-align:center;">૬</td><td>અન્ય સાધનો/સ્ત્રોત માંથી થતી આવક</td><td style="text-align:right;">${cellVal(d.inc_other)}</td></tr>
    <tr><td style="text-align:center;">૭</td><td>કુલ આવક</td><td style="text-align:right;">${cellVal(totalIncCell)}</td></tr>
  </tbody>
</table>

<p class="ews-para" style="text-indent:34px; margin-top:12px;">
  હું/અમે આથી પ્રમાણિત કરૂ છું કે ઉપર દર્શાવેલી વિગતો મારી/અમારી જાણકારી અને માન્યતા મુજબ સાચી છે. તેમજ મારો /અમારો આર્થિક રીતે નબળા વર્ગમાં સમાવેશ થાય છે.
</p>

<table class="ews-borderless signature" style="font-size:10.2pt; line-height:1.5; margin-top:24px;">
  <tbody>
    <tr>
      <td style="width:42%; padding:2px 0; vertical-align:bottom;">
        <div>તારીખ: ${field(formattedDate, 105)}</div>
        <div>સ્થળ: ${field(d.place, 110)}</div>
      </td>
      <td style="width:58%; padding:2px 0;">
        <div style="margin-top:20px;">(અરજદારની સહી- જ્યાં અરજદાર પુખ્ત વયનો હોય)</div>
        <div style="margin-top:24px;">(અરજદારના પિતા અથવા માતા અથવા વાલીની સહી જ્યાં અરજદાર સગીર હોય.)</div>
      </td>
    </tr>
  </tbody>
</table>
`;
}
