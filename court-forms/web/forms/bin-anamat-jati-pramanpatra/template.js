import { clean, date, esc, field } from '../../shared/helpers.js';

const cellVal = (v) => {
  const c = clean(v);
  return c ? `<span style="font-weight:700;">${esc(c)}</span>` : '';
};

const openField = (v) => (clean(v) ? field(v, 10) : '');

export default function renderBinAnamatJatiPramanpatra(d = {}) {
  const formattedDate = date(d.date);

  const row1Parts = [];
  if (clean(d.name)) row1Parts.push(`<div>${cellVal(d.name)}</div>`);
  if (clean(d.current_address)) row1Parts.push(`<div>${cellVal(d.current_address)}</div>`);
  if (clean(d.mobile)) row1Parts.push(`<div>મો.: ${cellVal(d.mobile)}</div>`);
  const row1Html = row1Parts.join('');

  const casteRelParts = [clean(d.caste), clean(d.religion)].filter(Boolean);
  const row4Html = casteRelParts.length ? cellVal(casteRelParts.join(' / ')) : '';

  const row7Parts = [];
  if (clean(d.outside_native_state)) row7Parts.push(`<div>મૂળ વતનનું રાજ્ય: ${cellVal(d.outside_native_state)}</div>`);
  if (clean(d.gujarat_residence_years)) row7Parts.push(`<div>ગુજરાતમાં વસવાટ: ${cellVal(d.gujarat_residence_years)}</div>`);
  const row7Html = row7Parts.join('');

  return `
<style>
  .ba-code { font-size: 8.8pt; line-height: 1.25; margin-bottom: 2px; }
  .ba-res { font-size: 9.2pt; text-align: center; line-height: 1.35; margin-bottom: 4px; }
  .ba-head-grid { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 4px; }
  .ba-head-left { flex: 1; text-align: center; line-height: 1.4; padding-left: 70px; }
  .ba-photo-box {
    width: 102px;
    min-height: 112px;
    border: 1.4px solid #000;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10.5pt;
    flex-shrink: 0;
  }
  .ba-intro {
    text-align: justify;
    text-indent: 34px;
    line-height: 1.48;
    font-size: 10.3pt;
    margin: 4px 0 8px 0;
  }
  .ba-tbl { font-size: 10pt; line-height: 1.38; }
  .ba-tbl th, .ba-tbl td { padding: 3.5px 6px; vertical-align: top; }
  .ba-c-num { width: 6%; text-align: center; }
  .ba-c-lbl { width: 47%; }
  .ba-c-col { width: 3%; text-align: center; }
  .ba-c-val { width: 44%; }
  .ba-p2-pg { text-align: center; font-size: 10pt; margin-bottom: 2px; }
  .ba-title { text-align: center; font-weight: 700; font-size: 12pt; margin: 2px 0; }
  .ba-decl {
    text-align: justify;
    text-indent: 34px;
    line-height: 1.52;
    font-size: 10.5pt;
    margin: 8px 0 14px 0;
  }
  .ba-borderless, .ba-borderless td, .ba-borderless th { border: none !important; }
  .ba-ev-item { display: flex; gap: 10px; margin-bottom: 5px; line-height: 1.46; font-size: 10.2pt; }
  .ba-ev-num { width: 24px; flex-shrink: 0; }
  .ba-ev-txt { flex: 1; text-align: justify; }
</style>

<!-- PAGE 1 -->
<div class="ba-code">સ.મ.મુ.ગાં. (વાય-૫૬)-૨૦૦-૪-૧૯ (SIS-10)</div>
<div class="ba-res">
  (સામાજિક ન્યાય અને અધિકારીતા વિભાગના તા.૩૦-૫-૨૦૧૮ ના ઠરાવ ક્રમાંક: સશપ/૧૨૨૦૧૮/૨૧૮૯૨૧/અ નું બિડાણ)
</div>

<div class="ba-head-grid">
  <div class="ba-head-left">
    <div style="font-weight:700; font-size:11.5pt;">પરિશિષ્ટ – બ</div>
    <div style="font-size:10.5pt; margin-bottom:4px;">ગુજરાત રાજય</div>
    <div style="font-weight:700; font-size:12pt;">બિન અનામત વર્ગો માટે</div>
    <div style="font-weight:700; font-size:11.8pt;">પ્રમાણપત્ર મેળવવા અંગેનું અરજી પત્રક</div>
  </div>
  <div class="ba-photo-box">ફોટો</div>
</div>

<p class="ba-intro">
  મારી ${field(d.caste, 145)} જાતિનો સમાવેશ ગુજરાત રાજયના બિનઅનામત વર્ગોમાં એટલે કે અનુસૂચિત જાતિઓ, અનુસૂચિત જનજાતિઓ અને કેન્દ્ર સરકાર કે રાજય સરકાર હેઠળના અન્ય પછાત વર્ગો/ સામાજિક અને શૈક્ષણિક પછાત વર્ગો સિવાયના વર્ગોમાં થાય છે. મારે રાજય સરકારે ગુજરાતના બિનઅનામત વર્ગો માટે જાહેર કરેલ યોજનાઓનો લાભ મેળવવા માટે પ્રમાણપત્રની જરૂર છે. મારી વિગતો નીચે મુજબ છે.
</p>

<table class="ba-tbl">
  <tbody>
    <tr>
      <td class="ba-c-num">૧</td>
      <td class="ba-c-lbl">અરજદારનું પુરૂ નામ/સરનામું,<br/>ટેલિફોન (કોડ નંબર સાથે)/મોબાઇલ નંબર</td>
      <td class="ba-c-col">:</td>
      <td class="ba-c-val">${row1Html}</td>
    </tr>
    <tr>
      <td class="ba-c-num">૨</td>
      <td class="ba-c-lbl">અરજદારના પિતા/વાલીનું પુરૂ નામ</td>
      <td class="ba-c-col">:</td>
      <td class="ba-c-val">${cellVal(d.father_name)}</td>
    </tr>
    <tr>
      <td class="ba-c-num">૩</td>
      <td class="ba-c-lbl">અરજદારની માતાનું પુરૂ નામ</td>
      <td class="ba-c-col">:</td>
      <td class="ba-c-val">${cellVal(d.mother_name)}</td>
    </tr>
    <tr>
      <td class="ba-c-num">૪</td>
      <td class="ba-c-lbl">અરજદારની જાતિ/પેટા જાતિ તથા ધર્મ</td>
      <td class="ba-c-col">:</td>
      <td class="ba-c-val">${row4Html}</td>
    </tr>
    <tr>
      <td class="ba-c-num">૫</td>
      <td class="ba-c-lbl">
        <div>અરજદારનું વતન ગામ ${field(d.native_village, 95)}</div>
        <div>તા. ${field(d.native_taluka, 68)} જિ. ${field(d.native_district, 72)}</div>
      </td>
      <td class="ba-c-col">:</td>
      <td class="ba-c-val"></td>
    </tr>
    <tr>
      <td class="ba-c-num">૬</td>
      <td class="ba-c-lbl">
        <div>અરજદારના પિતાનું જન્મ સ્થળ${clean(d.father_birth_place) ? `: ${field(d.father_birth_place, 70)}` : ''}/અને મૂળ</div>
        <div>વતન તાલુકો:- ${openField(d.father_native_taluka)}</div>
        <div>જિલ્લો:- ${openField(d.father_native_district)}&nbsp;&nbsp;&nbsp;રાજય ${field(d.father_native_state, 75)}</div>
      </td>
      <td class="ba-c-col">:</td>
      <td class="ba-c-val"></td>
    </tr>
    <tr>
      <td class="ba-c-num">૭</td>
      <td class="ba-c-lbl">બહારના રાજયના હોય તો ગુજરાતમાં વસવાટની વિગતો (મૂળ વતનનું રાજય અને ગુજરાતમાં કેટલા વર્ષથી વસવાટ છે.)</td>
      <td class="ba-c-col">:</td>
      <td class="ba-c-val">${row7Html}</td>
    </tr>
    <tr>
      <td class="ba-c-num">૮</td>
      <td class="ba-c-lbl">અરજદારના પિતાની જાતિ/પેટા જાતિ અંગેની માહિતી</td>
      <td class="ba-c-col">:</td>
      <td class="ba-c-val">${cellVal(d.father_caste)}</td>
    </tr>
    <tr>
      <td class="ba-c-num">૯</td>
      <td class="ba-c-lbl">જાતિ પ્રમાણપત્ર મેળવવાનો હેતુ</td>
      <td class="ba-c-col">:</td>
      <td class="ba-c-val">${cellVal(d.purpose)}</td>
    </tr>
    <tr>
      <td class="ba-c-num">૧૦</td>
      <td class="ba-c-lbl">
        <div>જાતિ પ્રસ્થાપિત કરવાના સમર્થન માટે રજૂ કરેલા આધાર/પુરાવા, દસ્તાવેજ વગેરેની પ્રમાણિત નકલોની વિગત</div>
        <div>(૧) અરજદારનું એલ.સી.</div>
        <div>(૨) અરજદારના પિતાનું એલ.સી.</div>
        <div>(૩) રેશનકાર્ડ/ચૂંટણી કાર્ડ/આધાર કાર્ડ</div>
        <div>(૪) ${openField(d.doc_other_4)}</div>
      </td>
      <td class="ba-c-col">:</td>
      <td class="ba-c-val"></td>
    </tr>
  </tbody>
</table>

<!-- PAGE 2 -->
<div class="new-page">
  <div class="ba-p2-pg">૨</div>
  <div class="ba-res">
    (સામાજિક ન્યાય અને અધિકારીતા વિભાગના તા.૩૦-૫-૨૦૧૮ ના ઠરાવ ક્રમાંક: સશપ/૧૨૨૦૧૮/૨૧૮૯૨૧/અ નું બિડાણ)
  </div>
  <div class="ba-title">પરિશિષ્ટ - ક</div>
  <div class="ba-title" style="margin-bottom:6px;">બાહિધરી</div>

  <p class="ba-decl">
    હું આથી પ્રમાણિત કરૂ છું કે, હું અનુસૂચિત જાતિઓ, અનુસૂચિત જનજાતિઓ અથવા કેન્દ્ર સરકાર કે રાજય સરકાર હેઠળના અન્ય પછાત વર્ગો/સામાજિક અને શૈક્ષણિક પછાત વર્ગો પૈકીની જાતિઓનો નથી. તેમજ ઉપર દર્શાવેલ વિગતો મારી જાણકારી અને માન્યતા મુજબ સાચી છે. તેમજ મારો બિનઅનામત વર્ગમાં સમાવેશ થાય છે. મેં રજૂ કરેલ કોઈ પણ માહિતી ખોટી કે અપૂરતી માલુમ પડશે અથવા કોઈ અયોગ્યતા સરકારી યોજનાનો લાભ લેતા પહેલાં કે પછી માલૂમ પડશે તો તે અને પ્રવર્તમાન કાયદા અને/અથવા નિયમો હેઠળ મારી સામે પગલા લઇ શકાશે તે હું સમજું છું, અમોએ મેળવેલ બિનઅનામત વર્ગનું પ્રમાણપત્ર અધિકૃત સત્તાધિકારી દ્વારા કોઈપણ સમયે ચકાસણી કરવામાં આવે અને ખોટું સાબિત થાય તો મારો સરકારી યોજનાનો લીધેલ લાભ કોઈપણ જાતની જાણ કર્યા સિવાય અથવા નોટીસ આપ્યા સિવાય રદ થવા પાત્ર છે અને ભારતીય ફોજદારી ધારા હેઠળ ખોટું પ્રમાણપત્ર/વિગતો રજૂ કરવા બાબતે જે કાર્યવાહી હાથ ધરવામાં આવે તે મને બંધનકર્તા છે.
  </p>

  <table class="ba-borderless signature" style="font-size:10.5pt; line-height:1.65; margin-bottom:14px;">
    <tbody>
      <tr>
        <td style="width:48%; padding:0; vertical-align:bottom;">
          <div>સ્થળ: ${field(d.place, 125)}</div>
          <div style="margin-top:22px;">તારીખ: ${field(formattedDate, 120)}</div>
        </td>
        <td style="width:52%; padding:0;">
          <div style="margin-top:20px;">અરજદારની પુરી સહી:</div>
          <div style="margin-top:12px;">(નામ) .........................................</div>
          <div style="margin-top:24px;">પિતા/માતા/વાલીની પુરી સહી:</div>
          <div style="margin-top:12px;">(નામ) .........................................</div>
        </td>
      </tr>
    </tbody>
  </table>

  <div style="font-weight:700; font-size:10.5pt; margin-bottom:6px;">
    બિનઅનામત વર્ગનું પ્રમાણપત્ર મેળવવા રજૂ કરવાના થતા પુરાવા:-
  </div>
  <div class="ba-ev-item">
    <div class="ba-ev-num">૧.</div>
    <div class="ba-ev-txt">અરજદારનું શાળા છોડયાનું પ્રમાણપત્ર, સક્ષમ અધિકારીને જરૂર જણાય ત્યાં દાદા, પિતા, કાકા, ફોઈ પૈકી કોઈ એકનો જાતિ પુરવાર થાય તેવો દસ્તાવેજ માગી શકશે.</div>
  </div>
  <div class="ba-ev-item">
    <div class="ba-ev-num">૨.</div>
    <div class="ba-ev-txt"><strong>રહેઠાણના પુરાવા:</strong> રહેઠાણના પુરાવા તરીકે લાઈટબીલ, ટેલિફોન બીલ, રેશનકાર્ડ, ઘરવેરા બીલ, ચૂંટણી ઓળખકાર્ડ, આધાર કાર્ડ વગેરે આધારભૂત પૈકી કોઈપણ એકની નકલ.</div>
  </div>

  <div style="font-weight:700; font-size:10.5pt; margin:6px 0 4px 0;">ખાસ નોંધ:-</div>
  <div class="ba-ev-item">
    <div class="ba-ev-num">૧.</div>
    <div class="ba-ev-txt">અરજદારને ફોટા સાથે પ્રમાણપત્ર આપવાનું હોવાથી અરજદારે પાસપોર્ટ સાઈઝના બે ફોટા સાથે સ્વયં આવવાનું રહેશે.</div>
  </div>

  <div style="text-align:center; font-weight:700; font-size:11.5pt; margin:12px 0 6px 0;">
    ફક્ત કચેરીના ઉપયોગ સારૂ
  </div>

  <table class="ba-tbl" style="margin-bottom:26px;">
    <tbody>
      <tr>
        <td class="ba-c-num">૧</td>
        <td class="ba-c-lbl">પ્રમાણપત્ર માંગનાર અરજદારનું પુરૂ નામ</td>
        <td class="ba-c-col">:</td>
        <td class="ba-c-val"></td>
      </tr>
      <tr>
        <td class="ba-c-num">૨</td>
        <td class="ba-c-lbl">જાતિ/પેટા જાતિ (બિન અનામત વર્ગ)</td>
        <td class="ba-c-col">:</td>
        <td class="ba-c-val"></td>
      </tr>
      <tr>
        <td class="ba-c-num">૩</td>
        <td class="ba-c-lbl">પ્રમાણપત્ર આપેલ હોય તો નંબર/તારીખ</td>
        <td class="ba-c-col">:</td>
        <td class="ba-c-val"></td>
      </tr>
      <tr>
        <td class="ba-c-num">૪</td>
        <td class="ba-c-lbl">પ્રમાણપત્ર ન આપેલ હોય તો ટૂંકમાં કારણ તથા જવાબના પત્ર નંબર/તારીખ</td>
        <td class="ba-c-col">:</td>
        <td class="ba-c-val"></td>
      </tr>
    </tbody>
  </table>

  <table class="ba-borderless signature" style="font-size:10.2pt; line-height:1.5; margin-top:22px;">
    <tbody>
      <tr>
        <td style="width:54%; padding:24px 0 0 0; vertical-align:bottom;">તૈયાર કરનારનું પુરૂ નામ/પુરી સહી</td>
        <td style="width:46%; padding:24px 0 0 0;">
          <div>સક્ષમ અધિકારીનું પુરૂ નામ અને હોદ્દો</div>
          <div style="margin-top:24px;">અધિકારીની સહી અને સિક્કો</div>
        </td>
      </tr>
    </tbody>
  </table>
</div>
`;
}
