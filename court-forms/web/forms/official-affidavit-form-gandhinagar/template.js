import { clean, date, esc, field } from '../../shared/helpers.js';

export default function renderOfficialAffidavitGandhinagar(d = {}) {
  const appDate = date(d.date);
  const talukaVal = clean(d.taluka);
  const openVal = (v) => (clean(v) ? ` <span class="filled">${esc(clean(v))}</span>` : '');

  const langChoice = clean(d.affidavit_language);
  const langGu = langChoice === 'ગુજરાતી';
  const langEn = langChoice === 'અંગ્રેજી';

  const filledByChoice = clean(d.filled_by_self);
  const isSelf = filledByChoice === 'આ ફોર્મ મે. જાતે ભરેલું છે.';
  const isOther = filledByChoice === 'કોઈ અન્ય વ્યક્તિ પાસે ભરાવેલ છે.';

  const addrVal = clean(d.current_address);
  const addrBlock = addrVal
    ? field(addrVal, 450)
    : `${field('', 465)}<br>${field('', 465)}`;

  return `
<style>
  .aff-page {
    font-size: 10.3pt;
    line-height: 1.5;
  }
  .aff-mam-hdr {
    margin-bottom: 14px;
  }
  .aff-boxes-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 8px;
  }
  .aff-box {
    border: 1.5px solid #000;
    padding: 4px 12px;
    width: 148px;
    line-height: 1.38;
    font-size: 9.8pt;
  }
  .aff-title {
    text-align: center;
    font-weight: 700;
    font-size: 13pt;
    line-height: 1.42;
    margin-bottom: 8px;
  }
  .aff-to {
    line-height: 1.42;
    margin-bottom: 12px;
  }
  .aff-intro {
    text-indent: 42px;
    text-align: justify;
    margin: 0 0 12px 0;
    line-height: 1.56;
  }
  .aff-row {
    display: flex;
    gap: 10px;
    margin-bottom: 7px;
    align-items: flex-start;
  }
  .aff-num {
    width: 24px;
    flex-shrink: 0;
  }
  .aff-body {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .aff-name-grid {
    display: grid;
    grid-template-columns: 36% 24% 40%;
    row-gap: 5px;
    align-items: baseline;
  }
  .aff-addr-subgrid {
    display: grid;
    grid-template-columns: 38% 12% 50%;
    row-gap: 4px;
    margin-top: 4px;
    align-items: baseline;
  }
  .aff-lang-picked {
    font-weight: 700;
    text-decoration: underline;
    padding: 0 4px;
  }
  .aff-id-split {
    display: flex;
    justify-content: space-between;
    gap: 18px;
    align-items: flex-start;
  }
  .aff-id-left {
    width: 44%;
    line-height: 1.56;
    overflow-wrap: anywhere;
  }
  .aff-id-right {
    width: 52%;
    line-height: 1.56;
    overflow-wrap: anywhere;
  }
  .aff-sign-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin: 26px 0 18px 0;
    break-inside: avoid;
  }
  .aff-sign-left {
    width: 44%;
    line-height: 1.85;
  }
  .aff-sign-right {
    width: 44%;
    text-align: center;
    line-height: 1.55;
  }
  .aff-office-ack {
    text-align: center;
    line-height: 1.5;
    margin: 14px 0 16px 0;
    break-inside: avoid;
  }
  .aff-inst-list {
    margin: 6px 0 14px 0;
    line-height: 1.55;
  }
  .aff-inst-row {
    display: flex;
    gap: 10px;
    margin-bottom: 3px;
  }
  .aff-bullets {
    display: grid;
    grid-template-columns: 44% 56%;
    row-gap: 2px;
    margin: 4px 0 6px 28px;
  }
  .aff-cb-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin: 8px 0 8px 0;
    gap: 14px;
    break-inside: avoid;
  }
  .aff-cb {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    border: 1.2px solid #000;
    font-weight: 700;
    font-size: 11pt;
    vertical-align: middle;
    margin-right: 6px;
  }
</style>

<!-- PAGE 1 -->
<div class="aff-page">
  <div class="aff-mam-hdr">મામલતદાર કચેરી,${openVal(talukaVal)}</div>

  <div class="aff-boxes-row">
    <div class="aff-box">કોર્ટ ફી સ્ટેમ્પ<br>રૂા. ૩.૦૦/–</div>
    <div class="aff-box">બાર કોડ સ્ટીકર<br>માટેની જગ્યા</div>
  </div>

  <div class="aff-title">
    <div>મુદ્દા નં. ૮૨</div>
    <div>સોગંદનામું (એફીડેવીટ)</div>
  </div>

  <div class="aff-to">
    <div>પ્રતિ,</div>
    <div>એક્ઝીકયુટીવ મેજીસ્ટ્રેટશ્રી,</div>
    <div>જન સેવા કેન્દ્ર,</div>
    <div>મામલતદાર કચેરી,${openVal(talukaVal)}</div>
  </div>

  <p class="aff-intro">
    આથી અમો નીચે સહી કરનારનું સોગંદનામું કરવાનું હોઈ નીચે મુજબની વિગતો રજુ કરેલ છે. તેમને ફોટા સહિતનું સોગંદનામું કરી આપવા વિનંતી છે.
  </p>

  <div class="aff-row">
    <div class="aff-num">૧.</div>
    <div class="aff-body">
      <div class="aff-name-grid">
        <div>મારુ પુરું નામ</div>
        <div>:</div>
        <div>શ્રી/શ્રીમતી/કુ./ગં.સ્વ.</div>
        <div></div>
        <div>અટક</div>
        <div>: ${field(d.surname, 165)}</div>
        <div></div>
        <div>નામ</div>
        <div>: ${field(d.first_name, 165)}</div>
        <div></div>
        <div>પતિ/પિતાનું નામ</div>
        <div>: ${field(d.father_or_husband_name, 165)}</div>
      </div>
    </div>
  </div>

  <div class="aff-row" style="margin-top:8px;">
    <div class="aff-num">૨.</div>
    <div class="aff-body">
      <span style="display:inline-block;width:36%;">ઉંમર</span>
      <span>વર્ષ : ${field(d.age, 75)}</span>
    </div>
  </div>

  <div class="aff-row">
    <div class="aff-num">૩.</div>
    <div class="aff-body">
      <span style="display:inline-block;width:39%;">ધર્મ</span>
      <span>: ${field(d.religion, 95)}</span>
      <span style="display:inline-block;width:28px;"></span>
      <span>૪. &nbsp; જાતિ &nbsp; ${field(d.caste, 125)}</span>
    </div>
  </div>

  <div class="aff-row">
    <div class="aff-num">૫.</div>
    <div class="aff-body">
      <div><span style="display:inline-block;width:36%;">રહેઠાણનું સરનામું</span> :</div>
      <div style="margin-top:4px;line-height:1.7;">${addrBlock}</div>
      <div class="aff-addr-subgrid">
        <div style="text-align:right;padding-right:10px;">ગામ/શહેર</div>
        <div>:</div>
        <div>${field(d.village, 185)}</div>
        <div style="text-align:right;padding-right:10px;">તાલુકો</div>
        <div>:</div>
        <div>${field(d.taluka, 185)}</div>
        <div style="text-align:right;padding-right:10px;">જિલ્લો</div>
        <div>:</div>
        <div>${field(d.district, 185)}</div>
      </div>
    </div>
  </div>

  <div class="aff-row" style="margin-top:8px;">
    <div class="aff-num">૬.</div>
    <div class="aff-body">
      <div><span style="display:inline-block;width:36%;">વ્યવસાય</span> :</div>
      <div style="margin-top:4px;">${field(d.occupation, 220)}</div>
    </div>
  </div>

  <div class="aff-row" style="margin-top:8px;">
    <div class="aff-num">૭.</div>
    <div class="aff-body">સોગંદનામાનો હેતુ / પ્રકાર &nbsp; :${openVal(d.purpose)}</div>
  </div>

  <div class="aff-row">
    <div class="aff-num">૮.</div>
    <div class="aff-body">
      સોગંદનામાની ભાષા &nbsp;&nbsp; : &nbsp;
      ${langGu ? '<span class="aff-lang-picked">✓ ગુજરાતી</span>' : 'ગુજરાતી'} /
      ${langEn ? '<span class="aff-lang-picked">✓ અંગ્રેજી</span>' : 'અંગ્રેજી'}
    </div>
  </div>
</div>

<!-- PAGE 2 -->
<div class="new-page aff-page">
  <div class="aff-mam-hdr">મામલતદાર કચેરી,${openVal(talukaVal)}</div>

  <div class="aff-row" style="margin-top:12px;">
    <div class="aff-num">૯.</div>
    <div class="aff-body">
      <div><span style="display:inline-block;width:44%;">ઓળખનો પુરાવો</span> :</div>
      <div class="aff-id-split" style="margin-top:4px;">
        <div class="aff-id-left">
          <div>ફોટાવાળું અસલ ઓળખપત્ર</div>
          <div>ડ્રાઈવીંગ લાયસન્સ/પાસપોર્ટ/મતદાર કાર્ડ</div>
          <div>સરકારી ઓળખપત્ર/પાન કાર્ડ/${field(d.applicant_id_type, 72)}</div>
          <div>ઓળખપત્ર નં. ${field(d.applicant_id_number, 130)}</div>
        </div>
        <div class="aff-id-right">
          <div>અથવા &nbsp;&nbsp; સાક્ષી દ્વારા ઓળખાણ</div>
          <div style="padding-left:44px;">સાક્ષીનું નામ :${openVal(d.witness_name)}</div>
          <div style="padding-left:44px;">સાક્ષીનું સરનામું :${openVal(d.witness_address)}</div>
          <div style="padding-left:44px;margin-top:12px;">
            <div>સાક્ષીનું અસલ ઓળખપત્ર</div>
            <div>ડ્રાઈવીંગ લાયસન્સ/પાસપોર્ટ/મતદાર કાર્ડ</div>
            <div>સરકારી ઓળખપત્ર/પાન કાર્ડ/${field(d.witness_id_type, 72)}</div>
            <div>ઓળખપત્ર નં. ${field(d.witness_id_number, 130)}</div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="aff-sign-row">
    <div class="aff-sign-left">
      <div>સ્થળ :${openVal(d.place)}</div>
      <div>તારીખ :${openVal(appDate)}</div>
    </div>
    <div class="aff-sign-right">
      <div>${field('', 205)}</div>
      <div>અરજદારની સહી/નામ/અંગૂઠાનું નિશાન</div>
    </div>
  </div>

  <div class="aff-office-ack">
    <div>અરજીપત્રક સ્વીકાર્યું</div>
    <div style="margin-top:22px;">${field('', 120)}</div>
    <div>જન સેવા કેન્દ્ર ફરજ પરના કર્મચારીની</div>
    <div>સહી/નામ/સિક્કો/તારીખ</div>
  </div>

  <div>સોગંદનામાની કાર્યવાહી અંગે જરૂરી સૂચના.</div>
  <div class="aff-inst-list">
    <div class="aff-inst-row"><div class="aff-num">૧.</div><div>સોગંદનામું કરનાર વ્યક્તિએ જાતે હાજર રહેવું જરૂરી છે.</div></div>
    <div class="aff-inst-row"><div class="aff-num">૨.</div><div>૧૮ વર્ષ કે તેથી વધુ ઉંમરની વ્યક્તિ જ સોગંદનામું કરી શકશે.</div></div>
    <div class="aff-inst-row">
      <div class="aff-num">૩.</div>
      <div style="flex:1;">
        <div>ઓળખના પુરાવા તરીકે નીચેની યાદી પૈકી કોઈ એક પ્રકારનું ફોટાવાળું અસલ ઓળખપત્ર રજુ કરવું જરૂરી છે.</div>
        <div class="aff-bullets">
          <div>• &nbsp; ડ્રાઈવીંગ લાયસન્સ</div><div>• &nbsp; પાસ પોર્ટ</div>
          <div>• &nbsp; મતદાર કાર્ડ</div><div>• &nbsp; પાન કાર્ડ</div>
          <div style="grid-column:1 / -1;">• &nbsp; સરકારી નોકરી અંગેનું આઈડેન્ટીટી / ઓળખકાર્ડ</div>
          <div style="grid-column:1 / -1;">• &nbsp; સરકારી સંસ્થાઓ / અધિકૃત શૈક્ષણિક સંસ્થાએ ઈસ્યુ કરેલ આઈડેન્ટીટી / ઓળખકાર્ડ</div>
        </div>
      </div>
    </div>
    <div class="aff-inst-row"><div class="aff-num">૪.</div><div>ઉપર મુજબનું અરજીપત્રક સંપૂર્ણ ભરવું જરૂરી છે.</div></div>
  </div>

  <div class="aff-cb-grid">
    <div><span class="aff-cb">${isSelf ? '✓' : ''}</span> આ ફોર્મ મે. જાતે ભરેલું છે.</div>
    <div style="text-align:right;line-height:1.7;">
      <div>ફોર્મ નં. ${field('', 105)}</div>
      <div>નાગરિક ક્રમાંક ${field('', 105)}</div>
    </div>
  </div>

  <div class="aff-cb-grid" style="margin-top:6px;">
    <div style="width:42%;"><span class="aff-cb">${isOther ? '✓' : ''}</span> કોઈ અન્ય વ્યક્તિ પાસે ભરાવેલ છે.</div>
    <div style="flex:1;line-height:1.7;">
      <div>વ્યક્તિનું નામ :- ${field(d.helper_name, 195)}</div>
      <div>સંબંધ : - ${field(d.helper_relation, 225)}</div>
    </div>
  </div>

  <div style="margin-top:12px;">
    પ્ર.૫.૦ (નોંધ :- જરૂર જણાયે ફોર્મ ભરી આપનાર વ્યક્તિએ ના.મામલતદાર પાસે ઓળખ માટે જવું પડશે.)
  </div>
</div>
`;
}
