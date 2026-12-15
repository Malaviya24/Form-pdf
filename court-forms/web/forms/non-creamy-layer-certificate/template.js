import { clean, date, esc, field } from '../../shared/helpers.js';

export default function renderNonCreamyLayerCertificate(d = {}) {
  const appDate = date(d.date);
  const dob = date(d.birth_date);
  const constPostDate = date(d.const_post_date);
  const govtParentDob = date(d.govt_parent_birth_date);
  const govtApptDate = date(d.govt_appointment_date);
  const govtPromoDate = date(d.govt_class1_promo_date);
  const intlFromDate = date(d.intl_org_from_date);
  const intlToDate = date(d.intl_org_to_date);
  const parentDeathDate = date(d.parent_death_date);
  const incapacityDate = date(d.incapacity_removal_date);
  const psuApptDate = date(d.psu_appointment_date);
  const pvtApptDate = date(d.pvt_appointment_date);
  const armedApptDate = date(d.armed_appointment_date);

  const openVal = (v) => (clean(v) ? ` <span class="filled">${esc(clean(v))}</span>` : '');
  const openBlank = (v, width = 120) =>
    clean(v) ? field(v, width) : `<span style="display:inline-block;min-width:${width}px;"></span>`;
  const solidLine = (v, width = 135) =>
    clean(v)
      ? `<span class="filled">${esc(clean(v))}</span>`
      : `<span class="ncl-solid-blank" style="min-width:${width}px;"></span>`;

  const panchGuardian = clean(d.panch_guardian_name) || clean(d.father_name);

  const dobAndPlace = [dob, clean(d.birth_place)].filter(Boolean).join(' / ');
  const religionCasteSub = [clean(d.religion), clean(d.caste), clean(d.subcaste)].filter(Boolean).join(' / ');
  const promoDateAge = [
    govtPromoDate,
    clean(d.govt_class1_promo_age) ? `${clean(d.govt_class1_promo_age)} વર્ષ` : '',
  ]
    .filter(Boolean)
    .join(' / ');

  const fyTableRows = [
    [1, 'પગારની આવક'],
    [2, 'વેપાર / ધંધાની આવક'],
    [3, 'વ્યવસાયની આવક'],
    [4, 'ખેતીની આવક'],
    [5, `વેલ્થ ટેક્ષ એકટ મુજબની સંપત્તિની કિંમત<br>(રૂ. ${field(d.wealth_tax_asset_value, 95)}) અને આવક`],
    [6, 'અન્ય સાધનો (સ્ત્રોત) માંથી થતી આવક'],
    [7, 'કુલ આવક'],
    [8, 'પ્રમાણપત્ર મેળવવા પાત્ર આવક'],
  ]
    .map(
      ([r, labelHtml]) => `
        <tr>
          <td class="ncl-fy-num">${['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮'][r - 1]}</td>
          <td>${labelHtml}</td>
          <td class="ncl-fy-val">${clean(d[`fy1_r${r}`]) ? `<span class="filled">${esc(clean(d[`fy1_r${r}`]))}</span>` : ''}</td>
          <td class="ncl-fy-val">${clean(d[`fy2_r${r}`]) ? `<span class="filled">${esc(clean(d[`fy2_r${r}`]))}</span>` : ''}</td>
          <td class="ncl-fy-val">${clean(d[`fy3_r${r}`]) ? `<span class="filled">${esc(clean(d[`fy3_r${r}`]))}</span>` : ''}</td>
        </tr>`,
    )
    .join('');

  return `
<style>
  .ncl-page {
    font-size: 10pt;
    line-height: 1.48;
  }
  .ncl-pfooter {
    text-align: center;
    margin-top: 10px;
    font-size: 10pt;
  }
  .ncl-ul { text-decoration: underline; }
  .ncl-b { font-weight: 700; }
  .ncl-center { text-align: center; }
  .ncl-stamp-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 6px;
  }
  .ncl-stamp-box {
    border: 1.5px solid #000;
    padding: 4px 16px;
    text-align: center;
    font-size: 9.5pt;
    line-height: 1.35;
  }
  .ncl-rule {
    border-top: 1.5px solid #000;
    margin: 8px 0 12px 0;
  }
  .ncl-li {
    display: flex;
    gap: 12px;
    margin-bottom: 6px;
    align-items: flex-start;
  }
  .ncl-li-num {
    width: 28px;
    flex-shrink: 0;
  }
  .ncl-li-txt {
    flex: 1;
    text-align: justify;
    overflow-wrap: anywhere;
  }
  .ncl-sublist {
    margin-top: 4px;
    margin-left: 16px;
  }
  .ncl-to-photo {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 14px;
    margin-bottom: 8px;
  }
  .ncl-to-left {
    width: 56%;
    line-height: 1.55;
  }
  .ncl-photo-box {
    width: 112px;
    height: 128px;
    border: 2px solid #000;
    outline: 1px solid #000;
    outline-offset: 2px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 18px;
    margin-top: 4px;
    flex-shrink: 0;
  }
  .ncl-field-row {
    display: flex;
    gap: 8px;
    margin-bottom: 7px;
    align-items: baseline;
  }
  .ncl-field-num {
    width: 28px;
    flex-shrink: 0;
  }
  .ncl-field-body {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .ncl-sec-row {
    display: flex;
    gap: 14px;
    margin-bottom: 5px;
    align-items: flex-start;
  }
  .ncl-sec-letter {
    width: 20px;
    font-weight: 700;
    flex-shrink: 0;
  }
  .ncl-sec-body {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .ncl-indent1 {
    margin-left: 22px;
    margin-top: 2px;
    margin-bottom: 2px;
    overflow-wrap: anywhere;
  }
  .ncl-indent2 {
    margin-left: 44px;
    margin-top: 1px;
    margin-bottom: 2px;
    overflow-wrap: anywhere;
  }
  .ncl-f1-note-grid {
    display: flex;
    gap: 12px;
    margin-top: 4px;
    align-items: flex-start;
  }
  .ncl-f1-note-left {
    width: 24%;
    font-size: 9pt;
    line-height: 1.38;
    border-right: 1px solid #000;
    padding-right: 8px;
  }
  .ncl-f1-note-right {
    flex: 1;
  }
  .ncl-solid-blank {
    display: inline-block;
    border-bottom: 1px solid #000;
    height: 1em;
    vertical-align: baseline;
  }
  .ncl-panch-table,
  .ncl-fy-table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0 10px 0;
  }
  .ncl-panch-table th,
  .ncl-panch-table td,
  .ncl-fy-table th,
  .ncl-fy-table td {
    border: 1px solid #000;
    padding: 4px 6px;
    font-weight: 400;
    vertical-align: middle;
  }
  .ncl-panch-table th,
  .ncl-fy-table th {
    text-align: center;
  }
  .ncl-fy-num {
    width: 34px;
    text-align: center;
  }
  .ncl-fy-val {
    width: 112px;
    text-align: right;
  }
  .ncl-sign-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin: 14px 0 14px 0;
    gap: 16px;
    break-inside: avoid;
  }
  .ncl-decl-para {
    text-indent: 36px;
    text-align: justify;
    line-height: 1.62;
    margin: 6px 0 10px 0;
  }
</style>

<!-- PAGE 1 -->
<div class="ncl-page">
  <div class="ncl-stamp-top">
    <div style="font-size:9pt;padding-top:14px;">કલેકટર કચેરી</div>
    <div class="ncl-stamp-box">કોર્ટ ફી સ્ટેમ્પ<br>રૂપિયા ૩.૦૦/-</div>
  </div>

  <div class="ncl-center ncl-b" style="font-size:12pt;margin-bottom:4px;">પરિશિષ્ટ.૩ નું બિડાણ</div>
  <div class="ncl-center" style="font-size:11.5pt;line-height:1.45;">
    સામાજિક અને શૈક્ષણિક રીતે પછાતવર્ગ (SEBC) ના ઉમેદવારોએ નોન ક્રિમીલેયર પ્રમાણપત્ર<br>
    મેળવવા અંગે અરજી સાથે રજુ કરવાના પુરાવાઓ
  </div>
  <div class="ncl-rule"></div>

  <div class="ncl-center ncl-b ncl-ul" style="margin-bottom:10px;">
    અરજી ફોર્મ સાથે નીચે મુજબના પુરાવાઓની પ્રમાણિત નકલો સામેલ કરવાની રહેશે.
  </div>

  <div class="ncl-li"><div class="ncl-li-num">૧.</div><div class="ncl-li-txt">અરજદારના પિતા અને પિતા ન હોય તો માતાનું નોન ક્રિમિલેયર અંગેનું સોગંદનામુ.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૨.</div><div class="ncl-li-txt">રહેઠાણના પુરાવા તરીકે રેશનકાર્ડ, લાઇટબીલ, મ્યુનિસિપલ ટેક્ષ બીલ, ચુંટણી ઓળખ કાર્ડ, પાનકાર્ડ, ડ્રાઇવીંગ લાયસન્સ અથવા રહેણાંક સાબિત કરતા અન્ય આધારભુત પુરાવા જેમા અરજદારના હાલના સરનામાનો ઉલ્લેખ હોય તે &nbsp;ગમે તે એક</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૩.</div><div class="ncl-li-txt">શાળા છોડયાનું અંગેનું પ્રમાણપત્ર (સ્કુલ લીવીંગ સર્ટીફીકેટ-L.C.)</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૪.</div><div class="ncl-li-txt">સામાજિક અને શૈક્ષણિક રીતે પછાતવર્ગની જાતિ અંગેના આધાર પુરાવાઓ.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૫.</div><div class="ncl-li-txt">અરજદારના પિતા/કાકા/ફોઇ નું શાળા છોડયા નું પ્રમાણપત્ર.</div></div>
  <div class="ncl-li">
    <div class="ncl-li-num">૬.</div>
    <div class="ncl-li-txt">
      <div>અરજદારના પિતા / માતાના છેલ્લા ત્રણ વર્ષના આવકના પુરાવા.</div>
      <div class="ncl-sublist">
        <div class="ncl-li"><div class="ncl-li-num">(૧)</div><div class="ncl-li-txt">સરકારી નોકરીયાતના કિસ્સામાં તેમના કચેરીના વડાનું આવક તથા હોદ્દો તેમજ વર્ગ દર્શાવતુ પ્રમાણપત્ર</div></div>
        <div class="ncl-li"><div class="ncl-li-num">(૨)</div><div class="ncl-li-txt">ધંધા / વ્યવસાયના કિસ્સામાં કરપાત્ર હોય તો છેલ્લા ત્રણ વર્ષના ઇન્કમટેક્ષ રીટર્નની નકલ.</div></div>
        <div class="ncl-li"><div class="ncl-li-num">(૩)</div><div class="ncl-li-txt">જાહેર સાહસો / ખાનગી સાહસો, બેન્ક, એલ.આઇ.સી., યુનિવર્સિટી વગેરે નોકરીના કિસ્સામાં તેમના કચેરીના વડાનું આવક દર્શાવતુ તેમજ હોદ્દો / વર્ગ દર્શાવતું પ્રમાણપત્ર.</div></div>
      </div>
    </div>
  </div>
  <div class="ncl-li"><div class="ncl-li-num">૭.</div><div class="ncl-li-txt">ખેતીની જમીન ધારણ કરનારે ૭/૧૨ ના ઉતારાની નકલ રજુ કરવી.</div></div>
  <div class="ncl-li">
    <div class="ncl-li-num">૮.</div>
    <div class="ncl-li-txt">
      <div>ધારણ કરેલ સંપત્તિની સંપત્તિવેરા ધારા હેઠળ (અ) ની કિંમત (અ) ( સરકાર દ્વારા અધિકૃત વેલ્યુઅર પાસેથી સંપત્તિ આકારણીનું પ્રમાણપત્ર / રીપોર્ટ)</div>
      <div class="ncl-sublist">
        <div class="ncl-li"><div class="ncl-li-num">(૧)</div><div class="ncl-li-txt">જરૂર જણાય તેવા જ કેસોમાં સક્ષમ અધિકારી આવુ પ્રમાણપત્ર / રીપોર્ટ માંગી શકાશે.</div></div>
      </div>
    </div>
  </div>

  <div class="ncl-li" style="margin-top:8px;">
    <div class="ncl-li-num" style="width:42px;"><b>નોંધ :</b></div>
    <div class="ncl-li-txt">
      <div class="ncl-li"><div class="ncl-li-num ncl-b">(૧)</div><div class="ncl-li-txt ncl-b ncl-ul">વિદ્યાર્થી / ઉમેદવારને જે બાબત લાગુ પડતી હોય તેના પુરાવા રજુ કરવાના રહેશે.</div></div>
      <div class="ncl-li"><div class="ncl-li-num ncl-b">(૨)</div><div class="ncl-li-txt ncl-b ncl-ul">અંગ્રેજી ઓ.બી.સી. પ્રમાણપત્ર મેળવવા માટે ફોર્મ અંગ્રેજીમાં ભરવું.</div></div>
      <div class="ncl-li"><div class="ncl-li-num ncl-b">(૩)</div><div class="ncl-li-txt ncl-b ncl-ul">અરજદારને ફોટા સહિતનું પ્રમાણપત્ર આપવાનુ હોવાથી અરજદારે રૂબરૂમાંજ આવવાનું રહેશે.</div></div>
    </div>
  </div>
</div>

<!-- PAGE 2 -->
<div class="new-page ncl-page">
  <div class="ncl-center" style="font-size:12pt;line-height:1.45;margin:10px 0 18px 0;">
    સામાજિક અને શૈક્ષણિક રીતે પછાતવર્ગ (SEBC) ના ઉમેદવારોએ નોન ક્રિમીલેયર<br>
    પ્રમાણપત્ર મેળવવા અંગે અરજી સાથે રજુ કરવાના પુરાવાઓ
  </div>

  <div class="ncl-li"><div class="ncl-li-num">૧.</div><div class="ncl-li-txt">અરજદારના પિતા અને પિતા ન હોય તો માતાનું નોન ક્રિમિલેયર અંગેનું સોગંદનામું.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૨.</div><div class="ncl-li-txt">રહેઠાણના પુરાવા તરીકે રેશનકાર્ડ, લાઇટબીલ, મ્યુનિસિપલ ટેક્ષ બીલ, ચૂંટણી ઓળખકાર્ડ, પાનકાર્ડ, ડ્રાઇવીંગ લાયસન્સ અથવા રહેણાંક સાબિત કરતા અન્ય આધારભૂત પુરાવા જેમાં અરજદારના હાલના સરનામાનો ઉલ્લેખ હોય તે ગમે તે એક.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૩.</div><div class="ncl-li-txt"><span class="ncl-ul">સામાજિક અને શૈક્ષણિક રીતે પછાતવર્ગની જાતિ અંગેના આધાર પુરાવાઓ.</span></div></div>
  <div class="ncl-li">
    <div class="ncl-li-num">૪.</div>
    <div class="ncl-li-txt">
      <div class="ncl-ul" style="margin-bottom:6px;">અરજદારના પિતા / માતાના છેલ્લા ત્રણ વર્ષના આવકના પુરાવા.</div>
      <div class="ncl-sublist">
        <div class="ncl-li"><div class="ncl-li-num">( ૧ )</div><div class="ncl-li-txt">સરકારી નોકરીયાતના કિસ્સામાં તેમના કચેરીના વડાનું આવક અંગેનુ તથા હોદ્દો તેમજ વર્ગ દર્શાવતું પ્રમાણપત્ર.</div></div>
        <div class="ncl-li"><div class="ncl-li-num">( ૨ )</div><div class="ncl-li-txt">ધંધા / વ્યવસાયના કિસ્સામાં કરપાત્ર હોય તો છેલ્લા ત્રણ વર્ષના ઈન્કમટેક્ષ રીટર્નની નકલ.</div></div>
        <div class="ncl-li"><div class="ncl-li-num">( ૩ )</div><div class="ncl-li-txt">જાહેર સાહસો / ખાનગી સાહસો, બેન્ક, એલ.આઇ.સી., યુનિવર્સીટી, વગેરે નોકરીના કિસ્સામાં તેમના કચેરીના વડાનું આવક દર્શાવતું તેમજ હોદ્દો / વર્ગ દર્શાવતું પ્રમાણપત્ર.</div></div>
      </div>
    </div>
  </div>
  <div class="ncl-li"><div class="ncl-li-num">૫.</div><div class="ncl-li-txt">ખેતીની જમીન ધારણ કરનારે ૭/૧૨ ના ઉતારાની નકલ રજૂ કરવી.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૬.</div><div class="ncl-li-txt">ધારણ કરેલ સંપત્તિની સંપત્તિવેરા ધારા હેઠળ (Wealth Tax Act) ની કિંમત (Valuation)<br>(સરકાર દ્વારા અધિકૃત વેલ્યુઅર પાસેથી સંપત્તિ આકારણીનું પ્રમાણપત્ર / રીપોર્ટ)</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૭.</div><div class="ncl-li-txt">આવક સંપત્તિ, સંપત્તિ વેરા અધિનિયમ હેઠળ આવરી લેવાયેલ હોય તો ત્રીસ લાખથી ઉપરની સંપત્તિ ધારણ કરતા હોય તો નોન ક્રિમિલેયર મળી શકશે નહિ. દરેક સંપત્તિ ધારણ કરનાર એ સરકાર માન્ય એપ્રુવલ વેલ્યુઅર પાસેથી મિલ્કતનું વેલ્યુએશન કરાવીને રજુ કરવાનું રહે છે.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૮.</div><div class="ncl-li-txt">પરણિત સ્ત્રીઓના કિસ્સામાં આવક અંગેનું સોગંદનામું પિતા અથવા માતાએ કરવાનું રહેશે. આવક અંગેના પુરાવા પિતા/માતાના રજુ કરવાના રહેશે.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૯.</div><div class="ncl-li-txt">શાળા કક્ષાએ ફોર્મ સ્વીકારતી વખતે આચાર્યશ્રીએ તથા જન સેવા કેન્દ્રમાં ફોર્મ સ્વીકારતી વખતે ઓપરેટશ્રીએ પુરતી ચકાસણી કરીને ફોર્મ સ્વીકારવાના રહેશે.</div></div>

  <div class="ncl-pfooter">૨</div>
</div>

<!-- PAGE 3 -->
<div class="new-page ncl-page">
  <div class="ncl-center ncl-b" style="font-size:13pt;margin-bottom:4px;">મુદ્દા નં. ૩૭</div>
  <div class="ncl-center ncl-b ncl-ul" style="font-size:11pt;margin-bottom:6px;">પરિશિષ્ટ.૩</div>
  <div class="ncl-center" style="line-height:1.45;">
    સામાજિક અને શૈક્ષણિક રીતે પછાત વર્ગના ઉમેદવારોએ ગુજરાત સરકારની સેવાઓમાં /<br>
    નોકરીઓમાં તથા શૈક્ષણિક સંસ્થાઓમાં પ્રવેશ માટે અનામતનો લાભ લેવા માટે “નોન ક્રિમીલેયર”<br>
    <b>(NON-CREAMY LAYER)</b> પ્રમાણપત્ર મેળવવા માટેની અરજીનો નમૂનો
  </div>
  <div class="ncl-rule" style="margin:6px 0 8px 0;"></div>

  <div class="ncl-to-photo">
    <div class="ncl-to-left">
      <div>પ્રતિ,</div>
      <div>મામલતદારશ્રી</div>
      <div>${field('', 205)}</div>
      <div>${field(d.office_taluka, 185)} તાલુકો</div>
      <div>જિલ્લો ${field(d.district, 185)}</div>
      <div>શ્રીમાન,</div>
    </div>
    <div class="ncl-photo-box">ફોટો</div>
  </div>

  <p style="text-indent:36px;text-align:justify;margin:2px 0 8px 0;line-height:1.48;">
    ગુજરાત સરકાર હેઠળની નોકરીઓમાં, શૈક્ષણિક સંસ્થાઓમાં પ્રવેશ વખતે સામાજિક અને શૈક્ષણિક રીતે પછાત વર્ગના ઉમેદવાર તરીકે અનામતનો લાભ મેળવવાના હેતુ માટે મને નોન ક્રિમીલેયર (NON-CREAMY LAYER) હોવાનું પ્રમાણપત્ર આપવા વિનંતી છે.
  </p>

  <div class="ncl-ul" style="margin-left:36px;margin-bottom:8px;">મારી / મારા પિતાની / કુટુંબની જરૂરી વિગતો નીચે પ્રમાણે છે.</div>

  <div class="ncl-field-row"><div class="ncl-field-num">(૧)</div><div class="ncl-field-body">અરજદારનું પુરુ નામ :${openVal(d.name)}</div></div>
  <div class="ncl-field-row"><div class="ncl-field-num">(૨)</div><div class="ncl-field-body">જન્મ તારીખ / જન્મ સ્થળ :${openVal(dobAndPlace)}</div></div>
  <div class="ncl-field-row">
    <div class="ncl-field-num">(૩)</div>
    <div class="ncl-field-body">
      <div>રહેઠાણનું પુરુ સરનામું :</div>
      <div class="ncl-indent1">(ક) &nbsp; હાલનું${openVal(d.current_address)}</div>
      <div class="ncl-indent1">(ખ) &nbsp; કાયમી${openVal(d.permanent_address)}</div>
      <div class="ncl-indent1">(ગ) &nbsp; ફોન નં. / મોબાઇલ નં.${openVal(d.mobile)}</div>
    </div>
  </div>
  <div class="ncl-field-row"><div class="ncl-field-num">(૪)</div><div class="ncl-field-body">ધર્મ / જાતિ / પેટાજાતિ${openVal(religionCasteSub)}</div></div>
  <div class="ncl-field-row"><div class="ncl-field-num">(૫)</div><div class="ncl-field-body">વ્યવસાય જૂથ :${openVal(d.occupation_group)}</div></div>
  <div class="ncl-field-row"><div class="ncl-field-num">(૬)</div><div class="ncl-field-body">પિતાનું પુરુ નામ :${openVal(d.father_name)}</div></div>
  <div class="ncl-field-row"><div class="ncl-field-num">(૭)</div><div class="ncl-field-body">માતાનું પુરુ નામ :${openVal(d.mother_name)}</div></div>
  <div class="ncl-field-row"><div class="ncl-field-num">(૮)</div><div class="ncl-field-body">પતિનું પુરુ નામ :${openVal(d.husband_name)}</div></div>
  <div class="ncl-field-row"><div class="ncl-field-num">(૯)</div><div class="ncl-field-body">માતા/પિતા/જીવનસાથીનો દરજજો (Status of Parent(s) / Spouse)</div></div>

  <div class="ncl-pfooter">3</div>
</div>

<!-- PAGE 4 -->
<div class="new-page ncl-page" style="font-size:9.6pt;line-height:1.38;">
  <div class="ncl-sec-row">
    <div class="ncl-sec-letter">A</div>
    <div class="ncl-sec-body">
      <div class="ncl-b">પિતા/માતાના બંધારણીય હોદ્દાઓ (Constitutional posts)</div>
      <div class="ncl-indent1">૧. &nbsp; હોદ્દો${openVal(d.const_post_designation)}</div>
      <div class="ncl-indent1">૨. &nbsp; હોદ્દો ધારણ કર્યા તારીખ :${openVal(constPostDate)}</div>
    </div>
  </div>

  <div class="ncl-sec-row">
    <div class="ncl-sec-letter">B</div>
    <div class="ncl-sec-body">
      <div><span class="ncl-b">૧. &nbsp; પિતા/માતાની સરકારી નોકરી (Government Service)</span></div>
      <div class="ncl-indent1">( ૧ ) જન્મ તારીખ${openVal(govtParentDob)}</div>
      <div class="ncl-indent1">( ૨ ) નોકરી અને કચેરી<br><span style="padding-left:28px;">(કેન્દ્ર / રાજ્ય સરકાર)</span>${openVal(d.govt_service_office)}</div>
      <div class="ncl-indent1">( ૩ ) હોદ્દો :-${openVal(d.govt_designation)}</div>
      <div class="ncl-indent1">( ૪ ) પગાર ધોરણ :-<br><span style="padding-left:28px;">(વર્ગીકરણ સહિત જો હોય તો)</span>${openVal(d.govt_pay_scale)}</div>
      <div class="ncl-indent1">( ૫ ) જે તે જગ્યા ઉપર નિમણૂંકની તારીખ${openVal(govtApptDate)}</div>
      <div class="ncl-indent1">( ૬ ) વર્ગ-૧ ની જગ્યામાં બઢતીની તારીખ અને તે સમયે ઉંમર<br><span style="padding-left:28px;">(જો લાગુ પડતું હોય તો)</span>${openVal(promoDateAge)}</div>

      <div style="margin-top:4px;"><span class="ncl-b">૨. &nbsp; પિતા/માતાની આંતરરાષ્ટ્રીય સંગઠનો (International Organization)</span> જેવા કે<br>
        <span class="ncl-b" style="padding-left:22px;">સંયુક્ત રાષ્ટ્રસંઘ (UNO), યુનિસેફ (Unicef)</span><br>
        <span style="padding-left:22px;">વિશ્વ આરોગ્ય સંગઠન <span class="ncl-b">(WHO)</span> વગેરેમાં નોકરી.</span>
      </div>
      <div class="ncl-indent1">( ૧ ) સંગઠનનું નામ :-${openVal(d.intl_org_name)}</div>
      <div class="ncl-indent1">( ૨ ) હોદ્દો :-${openVal(d.intl_org_designation)}</div>
      <div class="ncl-indent1">( ૩ ) નોકરીનો સમયગાળો<br><span style="padding-left:28px;">(તા. ${field(intlFromDate, 105)} થી તા. ${field(intlToDate, 105)} સુધી)</span></div>

      <div style="margin-top:4px;"><span class="ncl-b">૩. &nbsp; પિતા/માતાનું મૃત્યુ / કાયમી અશક્તતા (Death / Permanent Incapacitation)</span><br>
        <span style="padding-left:22px;">(લાગુ ન પડતું હોય તો છેકી નાંખો)</span>
      </div>
      <div class="ncl-indent1">( ૧ ) માતા અથવા પિતા બેમાંથી કોનુ મૃત્યુ થયું છે ?${openVal(d.deceased_parent)}<br><span style="padding-left:28px;">મૃત્યુની તારીખ :</span>${openVal(parentDeathDate)}</div>
      <div class="ncl-indent1">( ૨ ) અધિકારીને કાયમી અશક્તતાને કારણે નોકરીમાંથી દૂર કરાયા હોય તો તેની તારીખ${openVal(incapacityDate)}</div>
      <div class="ncl-indent1">( ૩ ) કાયમી અશક્તતાની વિગતો${openVal(d.incapacity_details)}</div>
    </div>
  </div>

  <div class="ncl-sec-row">
    <div class="ncl-sec-letter">C</div>
    <div class="ncl-sec-body">
      <div class="ncl-b">પિતા/માતાની જાહેર સાહસો/ખાનગી સાહસ વગેરેમાં નોકરી. (Employment in Public Sector / Private sector Undertakings etc.)</div>
      <div style="margin-top:2px;">૧. &nbsp; ( ૧ ) જાહેર સાહસ / સંસ્થાનું નામ :-${openVal(d.psu_org_name)}</div>
      <div class="ncl-indent1">( ૨ ) જે તે જગ્યા ઉપર નિમણૂંકની તારીખ :-${openVal(psuApptDate)}</div>
      <div class="ncl-indent1">( ૩ ) હોદ્દો :-${openVal(d.psu_designation)}</div>
      <div class="ncl-indent1">( ૪ ) પગાર ધોરણ :-${openVal(d.psu_pay_scale)}</div>
      <div class="ncl-indent1">( ૫ ) કુલ વાર્ષિક પગાર :-${openVal(d.psu_annual_salary)}</div>
      <div class="ncl-indent1">( ૬ ) કુટુંબની કુલ વાર્ષિક આવક :-${openVal(d.psu_family_income)}</div>
    </div>
  </div>

  <div class="ncl-pfooter">૪</div>
</div>

<!-- PAGE 5 -->
<div class="new-page ncl-page">
  <div class="ncl-sec-row">
    <div class="ncl-sec-letter"></div>
    <div class="ncl-sec-body">
      <div>૨. &nbsp; ( ૧ ) ખાનગી સાહસ / સંસ્થાનું નામ :-${openVal(d.pvt_org_name)}</div>
      <div class="ncl-indent1">( ૨ ) જે તે જગ્યા ઉપર નિમણૂંકની તારીખ :-${openVal(pvtApptDate)}</div>
      <div class="ncl-indent1">( ૩ ) હોદ્દો :-${openVal(d.pvt_designation)}</div>
      <div class="ncl-indent1">( ૪ ) પગાર ધોરણ :-${openVal(d.pvt_pay_scale)}</div>
      <div class="ncl-indent1">( ૫ ) કુલ વાર્ષિક પગાર :-${openVal(d.pvt_annual_salary)}</div>
      <div class="ncl-indent1">( ૬ ) કુટુંબની કુલ વાર્ષિક આવક :-${openVal(d.pvt_family_income)}</div>
    </div>
  </div>

  <div class="ncl-sec-row" style="margin-top:6px;">
    <div class="ncl-sec-letter">D</div>
    <div class="ncl-sec-body">
      <div class="ncl-b">પિતા/માતાની અર્ધ લશ્કરી દળો સહિત સશસ્ત્ર દળોમાં નોકરી (Armed Forces including Paramilitary Forces)</div>
      <div>(આમાં મુલ્કી જગ્યાઓ ધરાવતી વ્યક્તિનો સમાવેશ થતો નથી.)</div>
      <div class="ncl-indent1">( ૧ ) હોદ્દો :-${openVal(d.armed_designation)}</div>
      <div class="ncl-indent1">( ૨ ) પગાર ધોરણ :-${openVal(d.armed_pay_scale)}</div>
      <div class="ncl-indent1">( ૩ ) જગ્યા ઉપર નિમણૂંકની તારીખ :-${openVal(armedApptDate)}</div>
    </div>
  </div>

  <div class="ncl-sec-row" style="margin-top:6px;">
    <div class="ncl-sec-letter">E</div>
    <div class="ncl-sec-body">
      <div class="ncl-b">પિતા/માતાનો વ્યવસાયી વર્ગ (Professional Class)</div>
      <div>(ઉપરોક્ત (બી) અને (સી) અને (ડી) માં આવરી લીધેલ હોય તે સિવાય) અને વેપાર ધંધા અને ઉદ્યોગમાં રોકાયેલા વ્યક્તિઓ.</div>
      <div class="ncl-indent1">( ૧ ) વેપાર / ધંધો / ઉદ્યોગ :-<br><span style="padding-left:28px;">(વિગતો સ્પષ્ટ બતાવવી)</span>${openVal(d.prof_trade_details)}</div>
      <div class="ncl-indent1">( ૨ ) વ્યવસાય :-${openVal(d.prof_occupation_details)}</div>
      <div class="ncl-indent1" style="text-align:justify;">
        (જેવા કે વકીલ, ડોક્ટર, ચાર્ટડ એકાઉન્ટન્ટ, આર્કિટેક, આવકવેરા સલાહકાર, નાંણા સલાહકાર, સંચાલન સલાહકાર, દાંતના સર્જન, ઈજનેર, કોમ્પ્યુટર નિષ્ણાત, ફિલ્મ કલાકારો, ફિલ્મ ક્ષેત્રના અન્ય વ્યવસાયી વ્યક્તિઓ, લેખકો, નાટયકારો, રમતવીરો, વ્યવસાયી રમતવીરો, પ્રસાર માધ્યમક્ષેત્રે વ્યવસાયી વ્યક્તિઓ અથવા તેના જેવા દરજજાના અન્ય કોઈ વ્યવસાયોમાં રોકાયેલ વ્યક્તિઓ)
      </div>
    </div>
  </div>

  <div class="ncl-sec-row" style="margin-top:6px;">
    <div class="ncl-sec-letter">F</div>
    <div class="ncl-sec-body">
      <div class="ncl-b">મિલ્કત ધારણ કરનાર. (Property Owners)</div>
      <div><span class="ncl-b">F-1</span> &nbsp; ખેતી લાયક જમીન ધારણ કરનાર<br><span style="padding-left:34px;">(માતા, પિતા અને સગીર બાળકો સહિતની માલિકીની.)</span></div>
      <div class="ncl-indent1">( ૧ ) ગામનું નામ :-${openVal(d.agri_village_name)}</div>
      <div class="ncl-indent1">( ૨ ) જમીનનું ક્ષેત્રફળ (ચો.મી.) :-${openVal(d.agri_area_sqm)}</div>
      <div class="ncl-indent1">( ૩ ) (ક) સિંચિત વિસ્તાર (ચો.મી.)${openVal(d.agri_irrigated_area)}<br><span style="padding-left:44px;">(સિંચિત જમીનનો પ્રકાર)</span></div>
      <div class="ncl-indent2 ncl-b">(i)<span style="font-weight:400;">${openVal(d.agri_irrigated_type_i)}</span></div>
      <div class="ncl-indent2 ncl-b">(ii)<span style="font-weight:400;">${openVal(d.agri_irrigated_type_ii)}</span></div>
      <div class="ncl-indent2 ncl-b">(iii)<span style="font-weight:400;">${openVal(d.agri_irrigated_type_iii)}</span></div>
    </div>
  </div>

  <div class="ncl-pfooter">૫</div>
</div>

<!-- PAGE 6 -->
<div class="new-page ncl-page">
  <div class="ncl-sec-row">
    <div class="ncl-sec-letter"></div>
    <div class="ncl-sec-body">
      <div class="ncl-indent1">(ખ) બીન સિંચિત વિસ્તાર (ચો.મી.)${openVal(d.agri_unirrigated_area)}<br><span style="padding-left:30px;">(બીન સિંચિત જમીનનો પ્રકાર)</span></div>
      <div class="ncl-indent2 ncl-b">(i)<span style="font-weight:400;">${openVal(d.agri_unirrigated_type_i)}</span></div>
      <div class="ncl-indent2 ncl-b">(ii)<span style="font-weight:400;">${openVal(d.agri_unirrigated_type_ii)}</span></div>
      <div class="ncl-indent2 ncl-b">(iii)<span style="font-weight:400;">${openVal(d.agri_unirrigated_type_iii)}</span></div>

      <div class="ncl-f1-note-grid">
        <div class="ncl-f1-note-left">
          કોલમ (૪),(૫),(૬) મામલતદારશ્રી નીચેની કક્ષાના નહિ તેવા મેહસુલી અધિકારી દ્વારા પ્રમાણિત કરવાની રહેશે.
        </div>
        <div class="ncl-f1-note-right">
          <div class="ncl-li"><div class="ncl-li-num">( ૪ )</div><div class="ncl-li-txt">રાજ્યના ખેત જમીન ટોચ મર્યાદા કાયદા હેઠળ વૈધાનિક ટોચમર્યાદા સામે ધારણ કરેલ સિંચિત જમીનના વિસ્તારની ટકાવારી</div></div>
          <div class="ncl-li"><div class="ncl-li-num">( ૫ )</div><div class="ncl-li-txt">જો ધારણ કરેલ જમીન સિંચિત અને બિનસિંચિત એમ બંને પ્રકારની હોય તો રાજ્ય જમીન ટોચમર્યાદા કાયદા હેઠળ નિયત કરેલી રૂપાંતર પદ્ધતિના આધારે ધારણ કરેલ કુલ સિંચિત જમીન.</div></div>
          <div class="ncl-li"><div class="ncl-li-num">( ૬ )</div><div class="ncl-li-txt">કોલમ-૪ માં દર્શાવેલ વૈધાનિક ટોચ મર્યાદાના સંદર્ભમાં ધારણ કરેલ કુલ સિંચિત જમીનની ટકાવારી (કોલમ-૫ લક્ષમાં લીધા સહિત)</div></div>
        </div>
      </div>

      <div style="margin-top:6px;"><span class="ncl-b">F 2 &nbsp; વૃક્ષ બગીચા (Plantation)</span></div>
      <div class="ncl-indent1">૧ &nbsp; ( ૧ ) કોફી–ચા–રબર વગેરે${openVal(d.plantation_1_type)}</div>
      <div class="ncl-indent2">( ૨ ) સ્થળ :-${openVal(d.plantation_1_place)}</div>
      <div class="ncl-indent2">( ૩ ) વાવેતરનો વિસ્તાર :-${openVal(d.plantation_1_area)}</div>
      <div class="ncl-indent1">૨ &nbsp; ( ૧ ) ફળોના બગીચા :-${openVal(d.plantation_2_type)}</div>
      <div class="ncl-indent2">( ૨ ) સ્થળ :-${openVal(d.plantation_2_place)}</div>
      <div class="ncl-indent2">( ૩ ) વાવેતરનો વિસ્તાર :-${openVal(d.plantation_2_area)}</div>

      <div style="margin-top:6px;"><span class="ncl-b">F 3</span> &nbsp; શહેરી વિસ્તાર અને શહેરી સમુચ્ચયમાંના ખાલી જમીન અને અથવા મકાનો <span class="ncl-b">(Vacant land and / or buildings in urban areas or urban agglemeration)</span></div>
      <div class="ncl-indent1">( ૧ ) મિલકતનું સ્થળ${openVal(d.urban_prop_place)}</div>
      <div class="ncl-indent1">( ૨ ) મિલકતની વિગતો / વર્ણન${openVal(d.urban_prop_desc)}</div>
      <div class="ncl-indent1">( ૩ ) કયા ઉપયોગમાં લેવામાં આવે છે તે${openVal(d.urban_prop_use)}</div>
    </div>
  </div>

  <div class="ncl-sec-row" style="margin-top:6px;">
    <div class="ncl-sec-letter">G</div>
    <div class="ncl-sec-body">
      <div><span class="ncl-b">આવક / સંપત્તિ (Income / Wealth)</span></div>
      <div class="ncl-indent1">
        ( ૧ ) કુટુંબની તમામ સ્ત્રોતમાંથી થતી વાર્ષિક આવક (પગાર અને કૃષિ વિષયક જમીનમાંથી થતી આવક સિવાય)${openVal(d.other_annual_income)}
      </div>
    </div>
  </div>

  <div class="ncl-pfooter">૬</div>
</div>

<!-- PAGE 7 -->
<div class="new-page ncl-page">
  <div class="ncl-sec-row">
    <div class="ncl-sec-letter"></div>
    <div class="ncl-sec-body">
      <div class="ncl-indent1">( ૨ ) કરદાતા છે ? હા/ના જો હા તો છેલ્લા ૩ વર્ષના આવકવેરા પત્રક (Income tax return) ની નકલ રજૂ કરવી.${openVal(d.is_taxpayer)}</div>
      <div class="ncl-indent1" style="margin-top:6px;">
        ( ૩ ) સંપત્તિવેરા અધિનિયમ (Wealth Tax Act) હેઠળ જાહેર કરેલ કર મુક્તિ મર્યાદા કરતા વધારે સંપત્તિ ધરાવો છો કે કેમ ? હા/ના${openVal(d.wealth_tax_above_limit)}<br>
        (જો હા તો સરકાર દ્વારા અધિકૃત વેલ્યુઅર પાસેથી સંપત્તિ આકારણીનું પ્રમાણપત્ર / રીપોર્ટ)
      </div>
    </div>
  </div>

  <div class="ncl-sec-row" style="margin-top:10px;">
    <div class="ncl-sec-letter">H</div>
    <div class="ncl-sec-body"><span class="ncl-b">અન્ય જરૂરી વિગતો :- (Any other necessary information)</span>${openVal(d.other_necessary_info)}</div>
  </div>

  <div class="ncl-center ncl-ul" style="font-size:13pt;margin:16px 0 8px 0;">બાંહેધરી</div>

  <p class="ncl-decl-para">
    હું આથી પ્રમાણિત કરૂ છું કે ઉપર દર્શાવેલી વિગતો મારી જાણકારી અને માન્યતા મુજબ સાચી છે. તેમજ હું સામાજિક અને શૈક્ષણિક રીતે પછાતવર્ગો પૈકી ઉન્નત વર્ગની કક્ષામાં આવતો નથી. અને સામાજિક અને શૈક્ષણિક રીતે પછાતવર્ગોના અનામત લાભ માટે હકદાર છું. મેં રજુ કરેલ કોઈ પણ માહિતી ખોટી કે અપૂરતી માલુમ પડશે અથવા અનામતના લાભ પહેલાં કે પછી અયોગ્યતા માલુમ પડશે તો તે સંજોગોમાં મારી ઉમેદવારી/નિમણૂંક રદ થવાને પાત્ર છે. તે અને પ્રવર્તમાન કાયદા અને/અથવા નિયમો હેઠળ મારી સામે પગલાં લઈ શકશે તે હું સમજું છું. અમોએ મેળવેલ જાતિ પ્રમાણપત્ર અથવા નોન ક્રિમીલેયર પ્રમાણપત્ર અધિકૃત અધિકારી દ્વારા કોઈપણ સમયે ચકાસણી કરવામાં આવે અને ખોટુ સાબિત થાય તો મારો પ્રવેશ / નિમણૂંક કોઈપણ જાતની જાણ કર્યા સિવાય અથવા નોટિસ આપ્યા સિવાય રદ થવા પાત્ર છે, અને ભારતીય ફોજદારી ધારા હેઠળ ખોટુ પ્રમાણપત્ર / વિગતો રજૂ કરવા બાબતે જે કાર્યવાહી હાથ ધરવામાં આવે તે મને બંધનકર્તા રહેશે.
  </p>

  <div class="ncl-sign-grid">
    <div style="width:45%;line-height:2;">
      <div>સ્થળ :-${openVal(d.place)}</div>
      <div>તારીખ :-${openVal(appDate)}</div>
    </div>
    <div style="width:44%;line-height:2;">
      <div>આપનો વિશ્વાસુ</div>
      <div style="margin-top:24px;">ઉમેદવારની સહી /-</div>
      <div style="margin-top:24px;">પિતા અથવા માતાની સહી /-</div>
    </div>
  </div>

  <div style="margin-top:16px;text-align:justify;line-height:1.48;">
    <span class="ncl-ul">(નોંધ :-</span> ગુજરાત સરકારના ઉન્નત વર્ગને બાકાત રાખવા માટેના માપદંડો અને નીતિ અંગેના ઠરાવ ક્રમાંક સશપ/૧૧૯૪/ખા/૧૦૯/અ તા. ૧/૧૧/૯૫ અને ત્યારબાદ થયેલા વખતોવખતના સુધારાની તમામ જોગવાઈઓ તથા નિયમો વાંચી તેમજ સમજીને તે મુજબ વિગતો ભરવાની રહેશે.)
  </div>

  <div class="ncl-pfooter">૭</div>
</div>

<!-- PAGE 8 -->
<div class="new-page ncl-page">
  <div class="ncl-center ncl-b ncl-ul" style="font-size:12pt;margin-bottom:2px;">પરિશિષ્ટ.૩ નું બિડાણ</div>
  <div class="ncl-center ncl-ul" style="font-size:12pt;margin-bottom:8px;">પંચનામુ</div>

  <div class="ncl-li"><div class="ncl-li-num">(૧)</div><div class="ncl-li-txt">પંચનું પુરુ નામ${openVal(d.panch_1_name)}<br>ઉંમર${openVal(d.panch_1_age)}<br>ધંધો${openVal(d.panch_1_occupation)}<br>રહેવાસી${openVal(d.panch_1_address)}</div></div>
  <div class="ncl-li" style="margin-top:6px;"><div class="ncl-li-num">(૨)</div><div class="ncl-li-txt">પંચનું પુરુ નામ${openVal(d.panch_2_name)}<br>ઉંમર${openVal(d.panch_2_age)}<br>ધંધો${openVal(d.panch_2_occupation)}<br>રહેવાસી${openVal(d.panch_2_address)}</div></div>

  <p style="text-align:justify;line-height:1.58;margin:8px 0 6px 0;overflow-wrap:anywhere;">
    <span style="padding-left:42px;">આથી અમો નીચે સહી કરનાર પંચો રૂબરૂ પુછવાથી જાહેર કરી જણાવીએ છીએ કે ,</span><br>
    શ્રી/શ્રીમતી ${solidLine(panchGuardian, 380)} રહેવાસી<br>
    સરનામું ${solidLine(d.current_address, 430)} ને
    અમો જાતે ઓળખીએ છીએ તથા તેઓ આ સ્થળે છેલ્લા ${solidLine(d.residing_years, 100)} વર્ષથી રહે છે. અમો પંચો જણાવીએ છીએ કે તેઓનો વ્યવસાય / ધંધો / નોકરી ${solidLine(d.panch_parent_occupation, 250)} છે. તેઓએ તેમના પુત્ર / પુત્રી નામે ${solidLine(d.name, 330)} નો
    ઉન્નતવર્ગમાં સમાવેશ થતો નથી, તેવું પ્રમાણપત્ર મેળવવા માટે અરજી કરેલ છે.
  </p>

  <div class="ncl-center">તેમના માતા પિતાની વિગત નીચે મુજબ છે. અને તેમનો વ્યવસાય / નોકરી નીચે પ્રમાણે છે.</div>

  <table class="ncl-panch-table">
    <thead>
      <tr>
        <th style="width:44px;">અનુ.<br>નં.</th>
        <th>નામ</th>
        <th style="width:52px;">ઉંમર</th>
        <th style="width:82px;">સંબંધ</th>
        <th style="width:140px;">ધંધો /<br>વ્યવસાય / નોકરી</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="height:24px;text-align:center;">${clean(d.parent_row_1_name) ? '૧' : ''}</td>
        <td>${clean(d.parent_row_1_name) ? `<span class="filled">${esc(clean(d.parent_row_1_name))}</span>` : ''}</td>
        <td style="text-align:center;">${clean(d.parent_row_1_age) ? `<span class="filled">${esc(clean(d.parent_row_1_age))}</span>` : ''}</td>
        <td style="text-align:center;">${clean(d.parent_row_1_relation) ? `<span class="filled">${esc(clean(d.parent_row_1_relation))}</span>` : ''}</td>
        <td>${clean(d.parent_row_1_occupation) ? `<span class="filled">${esc(clean(d.parent_row_1_occupation))}</span>` : ''}</td>
      </tr>
      <tr>
        <td style="height:24px;text-align:center;">${clean(d.parent_row_2_name) ? '૨' : ''}</td>
        <td>${clean(d.parent_row_2_name) ? `<span class="filled">${esc(clean(d.parent_row_2_name))}</span>` : ''}</td>
        <td style="text-align:center;">${clean(d.parent_row_2_age) ? `<span class="filled">${esc(clean(d.parent_row_2_age))}</span>` : ''}</td>
        <td style="text-align:center;">${clean(d.parent_row_2_relation) ? `<span class="filled">${esc(clean(d.parent_row_2_relation))}</span>` : ''}</td>
        <td>${clean(d.parent_row_2_occupation) ? `<span class="filled">${esc(clean(d.parent_row_2_occupation))}</span>` : ''}</td>
      </tr>
    </tbody>
  </table>

  <div style="margin-left:36px;margin-bottom:6px;">ઉપર દર્શાવેલ વિગતો સાચી છે. જેની ખાતરી બદલ અમોએ નીચે સહી કરેલ છે.</div>
  <div style="display:flex;justify-content:space-between;margin:24px 12px 10px 36px;">
    <span>પંચોની સહી</span>
    <span>ઉમેદવારની સહી</span>
    <span>પિતા અથવા માતાની સહી</span>
  </div>
  <div style="margin-bottom:4px;">( ૧ )</div>
  <div style="margin-bottom:8px;">( ૨ )</div>

  <div style="display:flex;justify-content:space-between;margin:8px 0;">
    <div>તારીખ :${openVal(appDate)}</div>
    <div style="width:32%;">(રૂબરૂ)</div>
  </div>
  <div style="display:flex;justify-content:space-between;margin:22px 0 12px 0;">
    <div>સ્થળ :${openVal(d.place)}</div>
    <div style="width:42%;text-align:center;">તલાટીની સહી/નામ/સિક્કો</div>
  </div>

  <div style="text-align:justify;line-height:1.42;font-size:9.5pt;">
    નોંધ :- સરકારી પ્રાથમિક શાળાના આચાર્ય, સરકારી/ગ્રાન્ટ ઈન એઈડ માધ્યમિક શાળા / ઉચ્ચતર માધ્યમિક શાળાના આચાર્યોની રૂબરૂમાં પંચનામું કરાવેલ હોય તો તે પણ માન્ય ગણાશે.
  </div>

  <div class="ncl-pfooter">૮</div>
</div>

<!-- PAGE 9 -->
<div class="new-page ncl-page" style="font-size:9.8pt;line-height:1.45;">
  <div class="ncl-center ncl-b ncl-ul" style="font-size:11.5pt;margin-bottom:4px;">પરિશિષ્ટ.૩ નું બિડાણ</div>
  <div style="text-align:right;margin-bottom:4px;">(રૂ. ૨૦/- ના સ્ટેમ્પ પેપર સાથેનું સોગંદનામું)</div>
  <div class="ncl-center" style="font-size:13pt;margin-bottom:10px;">નોન ક્રિમીલેયર પ્રમાણપત્ર મેળવવાનું સોગંદનામું</div>

  <p style="text-align:justify;line-height:1.58;margin:0 0 8px 0;overflow-wrap:anywhere;">
    <span style="padding-left:36px;">આથી હું નીચે સહી કરનાર</span> ${solidLine(d.affidavit_deponent_name, 330)}
    ઉ.વ. આશરે ${solidLine(d.affidavit_deponent_age, 68)} ધર્મ ${solidLine(d.religion, 68)} જાતિ ${solidLine(d.caste, 76)} પેટાજાતિ ${solidLine(d.subcaste, 76)} ધંધો ${solidLine(d.affidavit_deponent_occupation, 92)}
    રહેવાસી ${solidLine(d.current_address, 200)} મારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપૂર્વક જાહેર કરૂ છું કે, અમે અમારા
    પુત્ર / પુત્રી / પાલ્ય નામે ${solidLine(d.name, 265)} માટે સામાજિક અને શૈક્ષણિક
    રીતે પછાતવર્ગના હોવાથી નોન ક્રિમિલેયર પ્રમાણપત્ર મેળવવા અંગે અરજી કરેલ છે. તે અરજીમાં અમો તથા અમારા પત્નીના તથા પતિના વ્યવસાય, હોદ્દો, વર્ગ, પગારની આવક, ખેતીની આવક, સંપત્તિની આવક જે દર્શાવેલી છે, તે ખરી અને સાચી છે. ભારત સરકારના ડીપાર્ટમેન્ટ ઓફ પર્સોનલ અને ટ્રેઇનીંગના ઠરાવ ક્રમાંક : ૯૩૬૦૧૨/૨૨/૯૩ ESTT (SCT), તા. ૮/૯/૯૩ તથા તા. ૧૪/૦૧/૦૪ ના પત્ર ક્રમાંક ૩૬૦૩૩/૫/૨૦૦૪ ESTT (Res.) થી તેમજ ગુજરાત સરકારના સમાજ કલ્યાણ વિભાગના ઠરાવ ક્રમાંક : સશપ/૧૧૯૪/ખા-૧૦૯/અ, તા. ૧/૧૧/૧૯૯૫ ની કોલમ નં.-૩ મુજબ તથા તા. ૨૧/૫/૦૫ ના પત્ર ક્રમાંક સશપ/૧૪૯૯/મં.૧૫/અ તેમજ ત્યારબાદના વખતોવખતના થયેલ અદ્યતન સુધારા અનુસાર અમારો સમાવેશ ઉન્નત વર્ગમાં થતો નથી.
  </p>

  <div class="ncl-li"><div class="ncl-li-num">૧.</div><div class="ncl-li-txt">અમો કે અમારાં પત્ની ભારત સરકારના કે રાજ્ય સરકારના સંવૈધાનિક હોદ્દા ધરાવીએ છીએ / હોદ્દો ધરાવતા નથી. <span class="ncl-ul">ભૂતકાળમાં</span> આવા સંવૈધાનિક હોદ્દાઓ ધરાવતા હતા / ધરાવતા ન હતા.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૨.</div><div class="ncl-li-txt">અમો કે અમારાં પત્ની ભારત સરકારમાં કે રાજ્ય સરકારમાં વર્ગ-૧ ની સીધી ભરતીના અધિકારી છીએ / નથી. ભૂતકાળમાં આવો હોદ્દા ધરાવતા હતા / ધરાવતા ન હતા. સદરહુ હોદ્દો ધારણ કરતા હોય અને અપંગ થયેલ નથી / અપંગ થયેલ છીએ. અમોને કે અમારા પત્નીને હોદ્દા પરથી દુર કરવામાં આવેલ છે / આવેલ નથી.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૩.</div><div class="ncl-li-txt">અમો કે અમારાં પત્ની ભારત સરકારમાં કે રાજ્ય સરકારમાં વર્ગ-૨ માં સીધી ભરતીના અધિકારી છીએ / સીધી ભરતીના અધિકારી નથી. ભૂતકાળમાં આવો હોદ્દા ધરાવતા હતા / ધરાવતા ન હતા. સદરહુ હોદ્દો ધારણ કરતા હોય અને અપંગ થયેલ નથી / અપંગ થયેલ છીએ. અમોને કે અમારા પત્નીને હોદ્દા પરથી દુર કરવામાં આવેલ છે / આવેલ નથી.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૪.</div><div class="ncl-li-txt">અમો કે અમારાં પત્ની ભારત સરકારમાં કે રાજ્ય સરકારમાં વર્ગ-૨ ના અધિકારી તરીકે જોડાયેલ છીએ / જોડાયેલ નથી. અમોને ૪૦ વર્ષની ઉંમર પહેલા વર્ગ-૧ માં બઢતી મળેલ છે / બઢતી મળેલ નથી.</div></div>

  <div class="ncl-pfooter">૯</div>
</div>

<!-- PAGE 10 -->
<div class="new-page ncl-page">
  <div class="ncl-li"><div class="ncl-li-num">૫.</div><div class="ncl-li-txt">અમો કે અમારાં પત્ની જાહેરક્ષેત્રોના ઉપક્રમો (PSU), ખાનગી ઉપક્રમો, એલ.આઇ.સી., બેન્ક, યુનિવર્સીટી વગેરેમાં ${field(d.affidavit_psu_post, 150)} હોદ્દો ધારણ કરીએ છીએ / ધારણ કરતા નથી. ભૂતકાળમાં આવો હોદ્દો ધરાવતા હતા / ધરાવતા ન હતા.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૬.</div><div class="ncl-li-txt">અમો કે અમારાં પત્ની વ્યવસાયે દાક્તર, વકીલ, ચાર્ટડ એકાઉન્ટન્ટ, આર્કિટેક, એન્જીનીયરીંગ, આવકર સલાહકાર, નાણાંકીય સલાહકાર, સંચાલન સલાહકાર, મિડીયા પ્રોફેશન વગેરે જેવા વ્યવસાયી વર્ગમાં (Professional Class) સમાવેશ પામીએ છીએ / વ્યવસાયી વર્ગમાં સમાવેશ પામતા નથી.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૭.</div><div class="ncl-li-txt">અમો કે અમારાં પત્ની વ્યાપાર ધંધામાં રોકાયેલ છીએ / રોકાયેલ નથી.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૮.</div><div class="ncl-li-txt">અમો કે અમારાં પત્ની મિલીટરી, નેવી, એરફોર્સમાં કર્નલ કે તેથી ઉપલી કક્ષામાં હોદ્દો ધારણ કરીએ છીએ / કરતાં નથી. ભૂતકાળમાં આવો હોદ્દો ધરાવતા હતા / ધરાવતા ન હતા.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૯.</div><div class="ncl-li-txt">અમો કે અમારાં પત્ની ખેત જમીન ટોચ મર્યાદા ધારાથી વધારે ખેતીની જમીન અથવા બાગ-બગીચા ધરાવીએ છીએ / ધરાવતા નથી.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૧૦.</div><div class="ncl-li-txt">અમો કે અમારાં પત્ની શહેરી વિસ્તારો કે શહેરી સમુચ્ચયોમાં ખાલી જમીન અને / અથવા મકાન ધરાવીએ છીએ / ધરાવતાં નથી.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૧૧.</div><div class="ncl-li-txt">અમારી સંપત્તિની કિંમત સંપત્તિવેરા ધારા હેઠળ (Wealth tax act) થી નિયત કરેલ મુક્તિ મર્યાદા કરતા વધુ નથી / વધુ છે.</div></div>
  <div class="ncl-li"><div class="ncl-li-num">૧૨.</div><div class="ncl-li-txt">અમારી પતિ પત્નીની તમામ સાધનોથી મળીને થતી છેલ્લા ત્રણ નાણાંકીય વર્ષની કુલ આવક નીચે મુજબ છે.</div></div>

  <table class="ncl-fy-table">
    <thead>
      <tr>
        <th class="ncl-fy-num">ક્રમ</th>
        <th>વિગત</th>
        <th class="ncl-fy-val">નાણાંકીય વર્ષ<br>${field(d.fy_year_1, 88)}</th>
        <th class="ncl-fy-val">નાણાંકીય વર્ષ<br>${field(d.fy_year_2, 88)}</th>
        <th class="ncl-fy-val">નાણાંકીય વર્ષ<br>${field(d.fy_year_3, 88)}</th>
      </tr>
    </thead>
    <tbody>
      ${fyTableRows}
    </tbody>
  </table>

  <div class="ncl-pfooter">૧૦</div>
</div>

<!-- PAGE 11 -->
<div class="new-page ncl-page">
  <p class="ncl-decl-para" style="margin-top:24px;">
    હું આથી પ્રમાણિત કરૂ છું કે ઉપર દર્શાવેલી વિગતો મારી જાણકારી અને માન્યતા મુજબ સાચી છે. તેમજ હું સામાજિક અને શૈક્ષણિક રીતે પછાતવર્ગો પૈકી ઉન્નત વર્ગની કક્ષામાં આવતો નથી. અને સામાજિક અને શૈક્ષણિક રીતે પછાતવર્ગોના અનામત લાભ માટે હક્કદાર છું. મેં રજુ કરેલ કોઈ પણ માહિતી ખોટી કે અપૂરતી માલુમ પડશે અથવા અનામતના લાભ પહેલાં કે પછી અયોગ્યતા માલુમ પડશે તો તે સંજોગોમાં મારી ઉમેદવારી / નિમણૂંક રદ થવાને પાત્ર છે. તે અને પ્રવર્તમાન કાયદા અને / અથવા નિયમો હેઠળ મારી સામે પગલાં લઈ શકશે તે હું સમજુ છું. અમોએ મેળવેલ જાતિ પ્રમાણપત્ર અથવા નોન ક્રિમિલેયર પ્રમાણપત્ર અધિકૃત અધિકારી દ્વારા કોઈપણ સમયે ચકાસણી કરવામાં આવે અને ખોટુ સાબિત થાય તો મારો પ્રવેશ / નિમણૂંક કોઈપણ જાતની જાણ કર્યા સિવાય અથવા નોટિસ આપ્યા સિવાય રદ થવા પાત્ર છે, અને ભારતીય ફોજદારી ધારા હેઠળ ખોટુ પ્રમાણપત્ર / વિગતો રજૂ કરવા બાબતે જે કાર્યવાહી હાથ ધરવામાં આવે તે મને બંધનકર્તા રહેશે.
  </p>

  <div class="ncl-sign-grid" style="margin-top:34px;">
    <div style="width:40%;line-height:2.2;">
      <div>તારીખ :-${openVal(appDate)}</div>
      <div>સ્થળ :-${openVal(d.place)}</div>
    </div>
    <div style="width:52%;line-height:2.2;padding-top:18px;">
      <div>(અરજદારના માતા/પિતા અથવા કુદરતી વાલીની સહી)</div>
      <div style="margin-top:26px;">(અરજદારની સહી)</div>
    </div>
  </div>

  <div class="ncl-li" style="margin-top:24px;">
    <div class="ncl-li-num" style="width:50px;">નોંધ :-</div>
    <div class="ncl-li-txt">
      <div class="ncl-li"><div class="ncl-li-num">( ૧ )</div><div class="ncl-li-txt">આ સોગંદનામુ અરજદારશ્રીના પિતા અને પિતા ન હોય તો માતાએ કરવું.</div></div>
      <div class="ncl-li"><div class="ncl-li-num">( ૨ )</div><div class="ncl-li-txt">આ સોગંદનામુ નમૂનારૂપ છે. સક્ષમ અધિકારી જરૂરી જણાય તો અરજદારની તેમજ સ્થાનિક પરિસ્થિતિને અનુરૂપ માહિતી માગી શકશે.</div></div>
      <div class="ncl-li"><div class="ncl-li-num">( ૩ )</div><div class="ncl-li-txt">નમૂનારૂપે સોગંદનામામાં લાગુ ન પડતી બાબતોનો ઉલ્લેખ ન કરવો.</div></div>
    </div>
  </div>

  <div class="ncl-pfooter" style="margin-top:180px;">૧૧</div>
</div>
`;
}
