import { clean, date, esc, field, tick } from '../../shared/helpers.js';

export default function renderNaPermissionSection65(d = {}) {
  const appDate = date(d.date);
  const convOrderDate = date(d.conversion_order_date);

  const applicantName = clean(d.name);
  const applicantAddress = clean(d.current_address);
  const nameAndAddr =
    applicantName && applicantAddress
      ? `${applicantName}, ${applicantAddress}`
      : applicantName || applicantAddress;

  const dotTick = (selected, target, width = 165) =>
    field(tick(clean(selected) === target), width);

  const openInline = (v, width = 70) =>
    clean(v)
      ? field(v, width)
      : `<span style="display:inline-block;min-width:${width}px;"></span>`;

  const rowItem = (label, valueHtml) => `
    <div class="na-opt-row">
      <div class="na-opt-lbl">${label}</div>
      <div class="na-opt-val">${valueHtml}</div>
    </div>`;

  return `
<style>
  .na-page {
    font-size: 10pt;
    line-height: 1.46;
  }
  .na-title-center {
    text-align: center;
    font-weight: 700;
    font-size: 11pt;
    line-height: 1.4;
    margin-bottom: 14px;
  }
  .na-ul {
    text-decoration: underline;
  }
  .na-p1-sec {
    display: flex;
    gap: 12px;
    margin-bottom: 12px;
  }
  .na-p1-num {
    width: 24px;
    flex-shrink: 0;
  }
  .na-p1-body {
    flex: 1;
  }
  .na-p1-table {
    width: 100%;
    border-collapse: collapse;
    margin-top: 4px;
  }
  .na-p1-table th,
  .na-p1-table td {
    border: none;
    padding: 2px 6px 2px 0;
    text-align: left;
    vertical-align: top;
    font-weight: 400;
  }
  .na-p1-subrow {
    display: flex;
    gap: 10px;
    margin-top: 4px;
  }
  .na-p1-days-table {
    width: 72%;
    margin-left: 28px;
    border-collapse: collapse;
    margin-top: 2px;
    margin-bottom: 8px;
  }
  .na-p1-days-table td {
    border: none;
    padding: 1px 8px 1px 0;
    vertical-align: top;
  }
  .na-p1-note {
    text-indent: 36px;
    text-align: justify;
    margin-top: 14px;
    line-height: 1.55;
  }
  .na-app-sub {
    margin: 8px 0 10px 0;
  }
  .na-to {
    line-height: 1.4;
    margin-bottom: 10px;
  }
  .na-subj {
    margin-left: 22%;
    margin-bottom: 10px;
    line-height: 1.42;
  }
  .na-q-row {
    display: flex;
    gap: 10px;
    margin-bottom: 6px;
    align-items: flex-start;
  }
  .na-q-num {
    width: 34px;
    flex-shrink: 0;
  }
  .na-q-body {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .na-name-addr {
    display: flex;
    gap: 12px;
    align-items: flex-start;
  }
  .na-name-lbl {
    width: 44%;
    flex-shrink: 0;
  }
  .na-name-val {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .na-opt-list {
    margin-left: 34px;
    margin-bottom: 4px;
  }
  .na-opt-row {
    display: flex;
    align-items: baseline;
    gap: 10px;
    margin-bottom: 2px;
  }
  .na-opt-lbl {
    width: 52%;
    flex-shrink: 0;
  }
  .na-opt-val {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .na-split-row {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }
  .na-split-q {
    width: 58%;
    flex-shrink: 0;
  }
  .na-split-a {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .na-yn-rows {
    flex: 1;
  }
  .na-yn-row {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 2px;
  }
  .na-yn-lbl {
    width: 34px;
    flex-shrink: 0;
  }
  .na-decl {
    text-indent: 36px;
    text-align: justify;
    margin: 14px 0 16px 0;
    line-height: 1.5;
  }
  .na-sign-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin: 12px 0 18px 0;
    gap: 16px;
    break-inside: avoid;
  }
  .na-sign-left {
    width: 44%;
    line-height: 1.7;
  }
  .na-sign-right {
    width: 48%;
    line-height: 1.7;
  }
  .na-chk-list {
    margin-top: 8px;
  }
  .na-chk-item {
    display: flex;
    gap: 10px;
    margin-bottom: 6px;
    align-items: flex-start;
    break-inside: avoid;
  }
  .na-chk-num {
    width: 36px;
    flex-shrink: 0;
  }
  .na-chk-txt {
    flex: 1;
    text-align: justify;
    line-height: 1.42;
  }
</style>

<!-- PAGE 1 -->
<div class="na-page">
  <div class="na-title-center">
    <div>મુદ્દા નં–૧૬</div>
    <div>જમીનની બીનખેતી ઉપયોગ કરવાની પરવાનગી મેળવવા અંગે જોગવાઈ</div>
    <div>(જમીન મહેસુલ અધિનિયમની કલમ–૬૫ હેઠળ)</div>
  </div>

  <div class="na-p1-sec">
    <div class="na-p1-num">૧.</div>
    <div class="na-p1-body">
      જોગવાઈ:– ૧. સરકારશ્રીના મહેસૂલ વિભાગના ઠરાવ ક્રમાંક: બખપ/૧૦૦૬/૪૨૫/ક<br>
      <span style="padding-left:110px;">તા. ૧–૭–૨૦૦૮</span>
    </div>
  </div>

  <div class="na-p1-sec">
    <div class="na-p1-num">૨.</div>
    <div class="na-p1-body">
      <table class="na-p1-table">
        <tr>
          <td style="width:28%;">અરજી કોને કરવી :</td>
          <td style="width:28%;"><span class="na-ul">સક્ષમ અધિકારી</span></td>
          <td><span class="na-ul">આવરી લેવાયેલ વિસ્તાર</span></td>
        </tr>
        <tr>
          <td></td>
          <td>૧. કલેકટરશ્રી</td>
          <td>
            મહાનગરપાલિકા વિસ્તાર / શહેરી વિસ્તાર વિકાસ સત્તા મંડળ, વિસ્તાર વિકાસ સત્તા મંડળ, નોટીફાઈડ એરીયા અને કેન્ટોનમેન્ટ એરીયામાં સમાવિષ્ટ થતો વિસ્તાર તથા &quot;એ&quot; અને &quot;બી&quot; કક્ષાની નગરપાલિકા
          </td>
        </tr>
        <tr>
          <td></td>
          <td style="padding-top:8px;">૨. પ્રાંત અધિકારીશ્રી</td>
          <td style="padding-top:8px;">&quot;સી&quot; તથા &quot;ડી&quot; કક્ષાની નગરપાલિકા</td>
        </tr>
      </table>
    </div>
  </div>

  <div class="na-p1-sec">
    <div class="na-p1-num">૩.</div>
    <div class="na-p1-body">
      <div>નિકાલની સમય મર્યાદા: &nbsp; (૧) &nbsp; રહેણાંકના હેતુ માટે</div>
      <table class="na-p1-days-table">
        <tr><td style="width:45%;padding-left:28px;">કલેકરશ્રી</td><td>૧૦ દિવસ</td></tr>
        <tr><td style="padding-left:28px;">પ્રાંત અધિકારીશ્રી</td><td>૦૫ દિવસ</td></tr>
        <tr><td style="padding-left:28px;">મામલતદારશ્રી</td><td>૦૭ દિવસ</td></tr>
        <tr><td style="padding-left:28px;">તલાટી/ સર્કલ</td><td><span class="na-ul">૦૮ દિવસ</span></td></tr>
        <tr><td></td><td>૩૦ દિવસ</td></tr>
      </table>

      <div style="margin-top:8px;"><span style="padding-left:130px;">(૨) &nbsp; રહેણાંકના હેતુ માટે</span></div>
      <table class="na-p1-days-table">
        <tr><td style="width:45%;padding-left:28px;">કલેકરશ્રી</td><td>૧૫ દિવસ</td></tr>
        <tr><td style="padding-left:28px;">પ્રાંત અધિકારીશ્રી</td><td>૧૦ દિવસ</td></tr>
        <tr><td style="padding-left:28px;">મામલતદારશ્રી</td><td>૧૨ દિવસ</td></tr>
        <tr><td style="padding-left:28px;">તલાટી/ સર્કલ</td><td><span class="na-ul">૦૮ દિવસ</span></td></tr>
        <tr><td></td><td>૪૫ દિવસ</td></tr>
      </table>
    </div>
  </div>

  <p class="na-p1-note">
    અરજદારશ્રીએ અરજીમાં સંપૂર્ણ વિગતો સ્પષ્ટ રીતે વાંચી શકાય તેવી રીતે ભરવાની રહેશે. તેમજ અરજી સાથે માગ્યા મુજબના તમામ પુરાવાઓની પ્રમાણિત નકલ બીડવાની રહેશે. આ ઉપરાંત અરજી સાથે આપેલ ચેકલીસ્ટમાં તમામ મુદ્દાઓના જવાબ અવશ્ય આપવાના રહેશે જો એક પણ વિગત અધુરી હશે કે પુરાવા રજુ કરેલ નહીં હોય તો અરજી પત્રક સ્વીકારવામાં આવશે નહીં.
  </p>
</div>

<!-- PAGE 2 -->
<div class="new-page na-page">
  <div class="na-title-center" style="margin-bottom:8px;">
    <span class="na-ul">પરિશિષ્ટ–૧/૧૬</span>
  </div>
  <div class="na-app-sub">
    જમીન મહેસૂલ કાયદાની કલમ–૬૫ હેઠળ કરવાની થતી બિનખેતી પરવાનગી માટેની અરજીઓનો નમૂનો
  </div>

  <div class="na-to">
    <div>પ્રતિ,</div>
    <div>જિલ્લા કલેકટરશ્રી/ જિલ્લા વિકાસ અધિકારીશ્રી</div>
    <div>પ્રાંત અધિકારીશ્રી/ તાલુકા વિકાસ અધિકારીશ્રી</div>
  </div>

  <div class="na-subj">
    વિષય:– જમીન મહેૂલ કાયદાની કલમ–૬૫ હેઠળ બિનખેતી પરવાનગી આપવા બાબત.
  </div>

  <div class="na-q-row">
    <div class="na-q-num">(૧)</div>
    <div class="na-q-body na-name-addr">
      <div class="na-name-lbl">કબજેદારનું પુરૂ નામ અને સરનામું</div>
      <div class="na-name-val">
        : ${nameAndAddr ? field(nameAndAddr, 235) : `${field('', 235)}<br>${field('', 235)}<br>${field('', 235)}`}
      </div>
    </div>
  </div>

  <div class="na-q-row">
    <div class="na-q-num">(૨)</div>
    <div class="na-q-body">
      જે જમીન બિનખેતી ઉપયોગમાં લેવાની છે<br>તે જમીનની વિગત:
    </div>
  </div>
  <div class="na-opt-list">
    ${rowItem('(ક) &nbsp; ગામનું નામ', field(d.village, 200))}
    ${rowItem('(ખ) &nbsp; તાલુકો', field(d.taluka, 200))}
    ${rowItem('(ગ) &nbsp; જિલ્લો', field(d.district, 200))}
    ${rowItem('(ઘ) &nbsp; સર્વે નંબર', field(d.survey_number, 200))}
    ${rowItem('(ચ) &nbsp; બ્લોક નંબર', field(d.block_number, 200))}
    ${rowItem('(છ) &nbsp; સીટી સર્વે નંબર', field(d.city_survey_number, 200))}
    ${rowItem('(જ) &nbsp; ફાઈનલ પ્લોટ નંબર', field(d.final_plot_number, 200))}
    ${rowItem('(ઝ) &nbsp; ટી પી સ્કીમ નંબર', field(d.tp_scheme_number, 200))}
    ${rowItem('(ટ) &nbsp; જમીનનું ક્ષેત્રફળ (ચો.મી)', field(d.land_area_sqm, 200))}
    ${rowItem('(ઠ) &nbsp; હાલનો આકાર (ખેતી)', field(d.current_assessment, 200))}
  </div>

  <div class="na-q-row" style="margin-top:6px;">
    <div class="na-q-num">(૩)</div>
    <div class="na-q-body">
      જે જમીન બિનખેતી કરવાની છે તે કયા આવેલી છે તેની<br>વિગત દર્શાવવા ખાનામાં ટીક કરવી.
    </div>
  </div>
  <div class="na-opt-list">
    ${rowItem('(ક) &nbsp; મહાનગરપાલિકા વિસ્તાર', dotTick(d.land_area_category, 'મહાનગરપાલિકા વિસ્તાર', 175))}
    ${rowItem('(ખ) &nbsp; શહેરી વિસ્તાર વિકાસ સત્તા મંડળ', dotTick(d.land_area_category, 'શહેરી વિસ્તાર વિકાસ સત્તા મંડળ', 175))}
    ${rowItem('(ગ) &nbsp; નોટીફાઇડ એરીયા', dotTick(d.land_area_category, 'નોટીફાઇડ એરીયા', 175))}
    ${rowItem('(ઘ) &nbsp; કોન્ટોનમેન્ટ એરીયા', dotTick(d.land_area_category, 'કોન્ટોનમેન્ટ એરીયા', 175))}
    ${rowItem('(ચ) &nbsp; નગરપાલિકા વિસ્તાર', dotTick(d.land_area_category, 'નગરપાલિકા વિસ્તાર', 175))}
    ${rowItem('(છ) &nbsp; ૫૦૦૦થી ઓછી વસ્તીવાળો ગ્રામ્ય વિસ્તાર', dotTick(d.land_area_category, '૫૦૦૦થી ઓછી વસ્તીવાળો ગ્રામ્ય વિસ્તાર', 175))}
    ${rowItem('(જ) &nbsp; ઉપર જણાવેલ સિવાયનો ગ્રામ્ય વિસ્તાર', dotTick(d.land_area_category, 'ઉપર જણાવેલ સિવાયનો ગ્રામ્ય વિસ્તાર', 175))}
  </div>

  <div class="na-q-row" style="margin-top:6px;">
    <div class="na-q-num">(૪)</div>
    <div class="na-q-body">બિનખેતી પરવાનગી માગી હોય તેનો હેતુ</div>
  </div>
  <div class="na-opt-list">
    ${rowItem('(ક) &nbsp; રહેણાંક', dotTick(d.na_purpose_type, 'રહેણાંક', 165))}
    ${rowItem('(ખ) &nbsp; સખાવતી', dotTick(d.na_purpose_type, 'સખાવતી', 165))}
    ${rowItem('(ગ) &nbsp; શૈક્ષણિક', dotTick(d.na_purpose_type, 'શૈક્ષણિક', 165))}
    ${rowItem('(ઘ) &nbsp; ખનિજ, ઈંટઉત્પાદન અને અન્ય ઉદ્યોગ', dotTick(d.na_purpose_type, 'ખનિજ, ઈંટઉત્પાદન અને અન્ય ઉદ્યોગ', 165))}
  </div>
</div>

<!-- PAGE 3 -->
<div class="new-page na-page">
  <div class="na-opt-list">
    ${rowItem('(ચ) &nbsp; વાણિજય', dotTick(d.na_purpose_type, 'વાણિજય', 165))}
    ${rowItem('(છ) &nbsp; અન્ય', dotTick(d.na_purpose_type, 'અન્ય', 165))}
  </div>

  <div class="na-q-row" style="margin-top:8px;">
    <div class="na-q-num">(૫)</div>
    <div class="na-q-body">પ્રશ્ન હેઠળની જમીન કયા ઝોનમાં આવેલ છે ?</div>
  </div>
  <div class="na-opt-list">
    ${rowItem('(ક) &nbsp; રહેઠાણ', dotTick(d.land_zone, 'રહેઠાણ', 170))}
    ${rowItem('(ખ) &nbsp; ઉદ્યોગ', dotTick(d.land_zone, 'ઉદ્યોગ', 170))}
    ${rowItem('(ગ) &nbsp; વાણિજય', dotTick(d.land_zone, 'વાણિજય', 170))}
    ${rowItem('(ઘ) &nbsp; અન્ય', dotTick(d.land_zone, 'અન્ય', 170))}
  </div>

  <div class="na-q-row" style="margin-top:8px;">
    <div class="na-q-num">(૬)</div>
    <div class="na-q-body">
      <div>જમીન નજીક શું આવે છે?</div>
      <div class="na-opt-row" style="margin-top:4px;">
        <div class="na-opt-lbl" style="width:56%;">
          નેશનલ હાઈવે / રેલ્વે ટ્રેક / એરપોર્ટ/<br>
          પેટ્રોલીયમ નિયંત્રણ એરીયા / ફાયર બટ /<br>
          દરિયો / વોટરબોડીઝ
        </div>
        <div class="na-opt-val">${field(d.nearby_landmarks, 175)}</div>
      </div>
    </div>
  </div>

  <div class="na-q-row" style="margin-top:8px;">
    <div class="na-q-num">(૭)</div>
    <div class="na-q-body">
      <div>બિનખેતી પરવાનગી જો હંગામી ધોરણે કામ ચલાઉ માંગી હોય તો કેટલા સમય અને હેતુ માટે.</div>
      <div>(ક) &nbsp; સમય ${openInline(d.temp_days, 55)} દિવસ ${openInline(d.temp_months, 65)} માસ</div>
      <div>(ખ) &nbsp; ${field(d.temp_purpose, 165)}હેતુ</div>
    </div>
  </div>

  <div class="na-q-row" style="margin-top:8px;">
    <div class="na-q-num">(૮)</div>
    <div class="na-q-body">જમીનનો સત્તા પ્રકાર કયો છે ?</div>
  </div>
  <div class="na-opt-list">
    ${rowItem('(૧) &nbsp; નવી શરત', dotTick(d.land_tenure_type, 'નવી શરત', 170))}
    ${rowItem('(૨) &nbsp; પ્રતિબંધિત સત્તા પ્રકાર', dotTick(d.land_tenure_type, 'પ્રતિબંધિત સત્તા પ્રકાર', 170))}
    ${rowItem('(૩) &nbsp; જૂની શરત', dotTick(d.land_tenure_type, 'જૂની શરત', 170))}
    ${rowItem('(૪) &nbsp; ખેતી જમીન ટોચ મર્યાદા હેઠળની જમીન', dotTick(d.land_tenure_type, 'ખેતી જમીન ટોચ મર્યાદા હેઠળની જમીન', 170))}
    ${rowItem('(૫) &nbsp; ભુદાન હેઠળની જમીન', dotTick(d.land_tenure_type, 'ભુદાન હેઠળની જમીન', 170))}
    ${rowItem('(૬) &nbsp; અન્ય', dotTick(d.land_tenure_type, 'અન્ય', 170))}
  </div>

  <div class="na-q-row" style="margin-top:8px;">
    <div class="na-q-num">(૯)</div>
    <div class="na-q-body">
      <div>નવી શરતની / પ્રતિબંધિત સત્તા પ્રકારની જમીન હોય તેવા કિસ્સામાં</div>
      <div class="na-q-row" style="margin-top:2px;margin-bottom:2px;">
        <div class="na-q-num" style="width:28px;">(૧)</div>
        <div class="na-q-body">
          કલેકટરશ્રી ધ્વારા બિનખેતીના હેતુ માટે જુની શરતમાં<br>
          ફેરવવાનો હુકમ કરવામાં આવ્યો છે જો હા<br>
          તો તે હુકમનો નંબર${field(d.conversion_order_number, 130)},<br>
          તારીખ ${field(convOrderDate, 130)}
        </div>
      </div>
      <div class="na-q-row" style="margin-bottom:2px;">
        <div class="na-q-num" style="width:28px;">(૨)</div>
        <div class="na-q-body">પ્રિમિયમ ભર્યાની પહોંચની નકલ</div>
      </div>
    </div>
  </div>

  <div class="na-q-row na-split-row" style="margin-top:8px;">
    <div class="na-q-num">(૧૦)</div>
    <div class="na-split-q">જમીન સંપાદન બાબતમાં નોટીસ મળી છે? / કેસ ચાલે છે?</div>
    <div class="na-split-a">${field(d.land_acquisition_status, 145)}</div>
  </div>

  <div class="na-q-row na-split-row" style="margin-top:6px;">
    <div class="na-q-num">(૧૧)</div>
    <div class="na-split-q">
      પ્રશ્ન તળેની જમીન અગાઉ કોઇને વેચાણ કરી છે?<br>
      કુલમુખત્યારનામું પુરા અધિકારનું આપ્યુ છે. રેવન્યુ કોર્ટમાં /<br>
      સિવીલ કોર્ટ / અન્ય કોઇ કોર્ટમાં તકરાર ચાલે છે?
    </div>
    <div class="na-split-a">${field(d.prior_sale_poa_dispute, 145)}</div>
  </div>

  <div class="na-q-row" style="margin-top:8px;">
    <div class="na-q-num">(૧૨)</div>
    <div class="na-split-q" style="width:52%;">
      પ્રશ્ન હેઠળની જમીનના આ અગાઉ બિનખેતી<br>
      પરવાનગી મેળવવા માટે અરજી કરવામાં આવી હતી ?<br>
      જો હા તો તેની વિગતો રજુ કરવી.
    </div>
    <div class="na-yn-rows">
      <div class="na-yn-row"><div class="na-yn-lbl">હા</div><div>${dotTick(d.prior_na_applied, 'હા', 110)}</div></div>
      <div class="na-yn-row"><div class="na-yn-lbl">ના</div><div>${dotTick(d.prior_na_applied, 'ના', 110)}</div></div>
    </div>
  </div>
</div>

<!-- PAGE 4 -->
<div class="new-page na-page">
  <div class="na-q-row">
    <div class="na-q-num">(૧૩)</div>
    <div class="na-split-q" style="width:52%;">
      પ્રશ્ન હેઠળની જમીનમાં આ અરજી કરતા<br>
      પહેલાં બાંધકામ શરૂ કરવામાં આવ્યું છે ?
    </div>
    <div class="na-yn-rows">
      <div class="na-yn-row"><div class="na-yn-lbl">હા</div><div>${dotTick(d.construction_started_before, 'હા', 110)}</div></div>
      <div class="na-yn-row"><div class="na-yn-lbl">ના</div><div>${dotTick(d.construction_started_before, 'ના', 110)}</div></div>
    </div>
  </div>

  <div class="na-q-row na-split-row" style="margin-top:8px;">
    <div class="na-q-num">(૧૪)</div>
    <div class="na-split-q">
      પ્રશ્ન હેઠળની જમીનમાં અગાઉ શરતભંગનો કેસ ચાલેલ છે?/<br>
      દંડ ભરેલ છે?
    </div>
    <div class="na-split-a">${field(d.breach_condition_case, 145)}</div>
  </div>

  <div class="na-q-row na-split-row" style="margin-top:8px;">
    <div class="na-q-num">(૧૫)</div>
    <div class="na-split-q">
      પ્રશ્ન હેઠળની જમીનમાં દબાણ–બાંધકામ થયેલ છે?/<br>
      દબાણ–બાંધકામ દૂર કરવા / નિયમિત કરવા સત્તાધિકારીના આદેશ છે?
    </div>
    <div class="na-split-a">${field(d.encroachment_status, 145)}</div>
  </div>

  <p class="na-decl">
    ઉપરોકત એન.એ. પરમીશન મેળવવા માટેની અમોએ જે વિગતો આપેલ છે તે અમારી જાણ મુજબ સાચી છે. અને કોઇ હકીકત છુપાવી નથી તેની બાહેધરી સાથે આ સંદર્ભે સરકારશ્રીની જે કાંઇ શરતો હશે તેનું પાલન કરવા અમો બંધાયેલા છીએ.
  </p>

  <div class="na-sign-grid">
    <div class="na-sign-left">
      <div>સ્થળ &nbsp;&nbsp; ${field(d.place, 165)}</div>
      <div>તારીખ &nbsp; ${field(appDate, 165)}</div>
    </div>
    <div class="na-sign-right">
      <div style="margin-top:24px;">ખાતેદાર / કબજેદારની સહી</div>
      <div style="margin-top:6px;">
        અરજદારનું નામ:${applicantName ? field(applicantName, 175) : `${field('', 175)}<br>${field('', 255)}<br>${field('', 255)}`}
      </div>
    </div>
  </div>

  <div style="margin-top:16px;">
    સૂચના:– (૧) &nbsp; એક કરતાં વધુ કબજેદારોએ પુરા નામ આપવા તથા અરજીમાં સહી કરવી.
  </div>
</div>

<!-- PAGE 5 -->
<div class="new-page na-page">
  <div class="na-title-center" style="margin-bottom:12px;">
    <div><span class="na-ul">પરિશિષ્ટ– ૨/૧૬</span></div>
    <div><span class="na-ul">ચેકલીસ્ટ</span></div>
  </div>

  <div style="margin-bottom:10px;">
    બિનખેતી પરવાનગીની અરજી સાથે અરજદારે નીચે જણાવેલ પુરાવાઓની પ્રમાણિત નકલ સામેલ રાખવાની રહેશે.
  </div>

  <div class="na-chk-list">
    <div class="na-chk-item"><div class="na-chk-num">(૧)</div><div class="na-chk-txt">અરજદારે જે એન્ટ્રીથી જમીનનો માલિકી હકક પ્રાપ્ત કર્યો હોય તે સહિત મૂળથી ઉત્તરોત્તર તમામ ફેરફાર નોંધની પ્રમાણિત નકલો</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૨)</div><div class="na-chk-txt">ગામ નમુના નં–૭/૧૨ ની અઘતન પ્રમાણિત નકલ</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૩)</div><div class="na-chk-txt">ગામ નમુના નં–૮(અ) ની અઘતન પ્રમાણિત નકલ</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૪)</div><div class="na-chk-txt">પ્રિમિયમ પાત્ર જમીન હોય તો બિનખેતીના હેતુ માટે નવી શરતની જમીન જુની શરતમાં ફેરવવા માટેના કલેકટરશ્રીના હુકમની નકલ અને પ્રિમિયમ ભર્યાની પહોંચની નકલ</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૫)</div><div class="na-chk-txt">જે જમીન બિનખેતી કરવાની હોય તેની માપણી ફી ભર્યાના ચલણની નકલ</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૬)</div><div class="na-chk-txt">બોજો હોય તો તે કમી થયા અંગેના આધાર / પુરાવા (ધીરાણ કરનાર સંસ્થા/ બેન્કનું પ્રમાણપત્ર)</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૭)</div><div class="na-chk-txt">ટી.પી. અંતર્ગત ક્ષેત્રફળ ફાળવ્યા અંગે &quot; એફ&quot; ફોર્મની માપસાઈઝ ક્ષેત્રફળની વિગતો સાથે પ્રમાણિત નકલ</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૮)</div><div class="na-chk-txt">અર્બન/ એરીયા ડેવલપમેન્ટ ઓથોરીટી વિસ્તારમાં મુખ્ય કારોબારી અધિકારીશ્રી ધ્વારા અપાયેલ ઝોન અંગેનું પ્રમાણપત્ર</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૯)</div><div class="na-chk-txt">મંજૂર કરેલા લે–આઉટ પ્લાનની પ્રમાણિત થયેલ ૬–નકલો તથા મંજૂર કરતી વખતે રાખેલ શરતોની વિગત.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૦)</div><div class="na-chk-txt">આ જમીન સંપાદન ધારા તળે પ્રાપ્ત થવાનું ચાલે છે કે કેમ? આ જમીનની બાજુમાં હાઈવે / રેલ્વે / એરપોર્ટ આવેલ હોય તો લાગતા વળગતા અધિકારીના લીધેલ મંજુરીઓના નકલો શરતો સાથે</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૧)</div><div class="na-chk-txt">સીવીલ કોર્ટ / રેવન્યુ કોર્ટમાં કોઇ લીટીગેશન ચાલતા હોય તો તેના આધારોની નકલો.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૨)</div><div class="na-chk-txt">પુરા હકકનું કોઈને કુલમુખત્યારનેં નામ આપ્યું હોય તો તેની નકલ રજુ કરવી.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૩)</div><div class="na-chk-txt">જમીનની નજીકમાં નેશનલ હાઈવે / રેલ્વે ટ્રેક / એરપોર્ટ / પેટ્રોલીયમ નિયંત્રણ એરીયા / ફાયર બટ/ દરિયો / વોટર બોડીઝ / અભ્યારણ વિગેરે હોય તો તેના નિયંત્રણની વિગતો.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૪)</div><div class="na-chk-txt">સોલીડ વેસ્ટ ડીસ્પોઝલ સ્થળો નજીકમાં છે કે કેમ?</div></div>
  </div>
</div>

<!-- PAGE 6 -->
<div class="new-page na-page" style="font-size:9.6pt;line-height:1.36;">
  <div class="na-title-center" style="margin-bottom:6px;">
    <div><span class="na-ul">પરિશિષ્ટ– ૩/૧૬</span></div>
    <div><span class="na-ul">ચેકલીસ્ટ</span></div>
  </div>

  <div style="text-align:center;margin-bottom:4px;">બિનખેતી પરવાનગી મેળવવા ઈચ્છતા અરજદારે પાલન કરવાની શરતો :</div>
  <div style="text-align:center;margin-bottom:6px;">
    (બિનખેતી પરવાનગી આપનાર સક્ષમ સત્તાએ આ પરિશિષ્ટ બિનખેતીની પરવાનગી આપતા હુકમ સાથે અચૂક જોડવાન રહેશે.
  </div>

  <div class="na-chk-list">
    <div class="na-chk-item"><div class="na-chk-num">(૧)</div><div class="na-chk-txt">ડીસ્ટ્રીકટ ઈન્સ્પેકટર ઓફ લેન્ડ રેકર્ડસ ધ્વારા ઇસ્યુ કરાયેલ માપણી શીટ કે જેના ઉપર મૂળ ટિપ્પણની હદ પણ દર્શાવેલ હવી જોઈએ. રજૂ કરાયેલ પ્લાન તથા લે–આઉટ પ્લાન સક્ષમ કક્ષાએ મંજૂર કરાવેલ હોવો જોઈશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૨)</div><div class="na-chk-txt">બાંધકામ શરૂ કરતાં પહેલા બાંધકામના નકશા સક્ષમ અધિકારી પાસે મંજૂર કરાવવાના રહેશે, પરંતુ અરજદાર બિનખેતી પરવાનગી મેળવ્યા વગર આવા બાંધકામની રજા ચીઠ્ઠી મેળવી શકશે નહીં.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૩)</div><div class="na-chk-txt">શહેરી વિસ્તાર જયાં ટાઉન પ્લાનીંગ સ્કીમ મંજૂર થઈ ગઈ છે ત્યાં જી.ડી.સી.આર. અને ઝોનીના નિયમો અનુસાર બાંધકામ કરવાનું રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૪)</div><div class="na-chk-txt">મંજૂર થયેલ નકશા મુજબ આરોગ્ય અને સ્વાસ્થ્યની દ્રષ્ટિએ ગંદા પાણીના નિકાલની જોગવાઈ કરવાની રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૫)</div><div class="na-chk-txt">અરજદારે રીબન ડેવલપમેન્ટ રૂલ્સ નીચે જે તે રસ્તાનો પ્રકાર ધ્યાને લઈ રસ્તાના મધ્યબિંદુથી બાંધકામ વચ્ચે અંતર જાળવવાનું રહેશે અન્યથા અરજદારની જવાબદારી થશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૬)</div><div class="na-chk-txt">ઔધિગક હેતુ માટે મંજુરી માંગેલ હોય તો બાંધકામ કરતાં પહેલા જિલ્લા ઉદ્યોગ અધિકારીની જરૂરી મંજૂરી મેળવ્યા બાદ જ આગળની કાર્યવાહી કરવાની રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૭)</div><div class="na-chk-txt">ફલોર મીલ, સિનેમા /ટુરીંગ સિનેમા / થીયેટર માટે બિનખેતી પરવાનગીના કામે જિલ્લા મેજીસ્ટ્રેટની જરૂરી મંજૂરી મેળવી આગળની કાર્યવાહી કરવાની રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૮)</div><div class="na-chk-txt">પેટ્રોલ, ડીઝલ, કેરોસીન, સી.એન.જી., એલ.પી.જી.પંપ નાંખવા માટે બિનખેતી પરવાનગીના કામે બાંધકામ શરૂ કરતાં પહેલા જિલ્લા મેજીસ્ટ્રેટની જરૂરી મંજૂરી મેળવી આગળની કાર્યવાહી કરવાની રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૯)</div><div class="na-chk-txt">ઈન્ડીયન એક્ષપ્લોઝીવ એકટ અન્વયે મેંગેનીઝ, ફાયરવર્કસ, દારૂખાના માટે બિનખેતીની કાર્યવાહી કરતાં પહેલા જિલ્લા મેજીસ્ટુટની જરૂરી મંજૂરી મેળવી આગળની કાર્યવાહી કરવાની રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૦)</div><div class="na-chk-txt">સવાલવાળી જમીન જો જેલથી નજીક હોય તો ૧૮૪ મીટરનું અંતર છોડી બાંધકામ કરવાનું રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૧)</div><div class="na-chk-txt">સવાલવાળી જમીન જો રેલ્વે હદની નજીક હોય તો રેલ્વેની હદથી ૩૦ મીટર જગ્યા છોડી બાંધકામ કરવાનું રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૨)</div><div class="na-chk-txt">સવાલવાળી જમીન ઉપરથી અથવા બાજુમાંથી વિજળી ગ્રીડના તાર / હાઈટેન્શન પાવર અગર થાંભલા આવેલ હોય ત્યારે તે અન્વયે લાગુ પડતા નિયમોનું પાલન કરવા અને તે મુજબ બાંધકામ કરવાનું રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૩)</div><div class="na-chk-txt">બિનખેતી માગંવામાં આવી હોય તેવી જમીન જો એરોડ્રામ આસપાસના ૨૦ કી.મી.ની ત્રિજયામાં આવતી હોય ત્યારે બાંધકામની ઉંચાઈ તથા એરોડ્રામની દ્રષ્ટિએ જરૂરી એવું &quot;ના વાંધા પ્રમાણપત્ર&quot; સીવીલ અસવીએશન ખાતા પાસેથી મેળવવાન રહેશે અને સીવીલ એવીએશન ખાતાના નિયમોન પાલન કરવાન રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૪)</div><div class="na-chk-txt">ભારતીય વાયુસુનાના હવાઈ મથક તથા ઈન્સ્ટોલેશનથી ૯૦૦ મીટરની ત્રિજયા બહાર બાંધકામ કરવાનું રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૫)</div><div class="na-chk-txt">ઓ.એન.જી.સી.ના કુવા નજીકમાં આવેલ જમીનના કિસ્સામાં અરજદારે સબંધીત નિયમોનું પાલન કરવાનું રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૬)</div><div class="na-chk-txt">નર્મદા કેનાલ/ અન્ય સિંચાઈ કેનાલની નજીકમાં આવેલ જમીનની બાબતમાં અરજદારે સૂચિત બાંધકામ માટે જાળવવાના થતાં અંતર અંગેના નિયમોનું પાલન કરવાનું રહેશે.</div></div>
  </div>
</div>

<!-- PAGE 7 -->
<div class="new-page na-page">
  <div class="na-chk-list">
    <div class="na-chk-item"><div class="na-chk-num">(૧૭)</div><div class="na-chk-txt">અરજદારે / જયાં જરૂરી હોય ત્યાં કેન્દ્ર સરકાર કે રાજય સરકારના કાયદા નીચે રક્ષિત સ્મારક (PROTECTED MONUMENTS) તરીકે જાહેર કરેલ પ્રાચિન સ્મારકથી ૧૦૦ મીટર સુધીનું અંતર જાળવવાની પ્રવર્તમાન જોગવાઈઓનું પાલન કરવાનું રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૮)</div><div class="na-chk-txt">અરજદારે /જયાં જરૂરી હોય ત્યાં ભારતીય વન અધિનિયમ હેઠળ અનામત વન જમીન કે રક્ષિત વન તરીકે જાહેર કરેલ વન / જમીનથી જાળવવાના થતા અંતર બાબતની જોગવાઈઓનું પાલન કરવાનું રહેશે.</div></div>
    <div class="na-chk-item"><div class="na-chk-num">(૧૯)</div><div class="na-chk-txt">અરજદારે / જયાં જરૂરી હોય ત્યાં વન્ય જીવન સંરક્ષણ અધિનિયમ–૧૯૭૨ અન્વયે અભ્યારણ્ય અથવા રાષ્ટ્રીય ઉપવન તરીકે જાહેર કરેલ કોઈપણ વિસ્તારની હદથી જાળવવાના થતા અંતર બાબતની જોગવાઈઓનું પાલન કરવાનું રહેશે.</div></div>
  </div>

  <p class="na-p1-note" style="margin-top:16px;">
    અરજદારે ઉપરોક્ત સૂચનાઓનું ચુસ્તપણે પાલન કરવાનું રહેશે. જો તેમાં નિષ્ફળ જશે તો શરતભંગ ગણી સક્ષમ અધિકારી ધ્વારા કાયદેસરની કાર્યવાહી કરવામાં આવશે.
  </p>
</div>
`;
}
