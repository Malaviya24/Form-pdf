import { clean, date, field } from '../../shared/helpers.js';

export default function renderApostilleDocumentVerification(d = {}) {
  const formattedDate = date(d.date);
  const nameVal = clean(d.name);
  const certVal = clean(d.cert_type);
  const openField = (v) => (clean(v) ? field(v, 10) : '');

  return `
<style>
  .apo-page { font-size: 11pt; line-height: 1.68; }
  .apo-stamp {
    font-size: 11pt;
    text-decoration: underline;
    margin-bottom: 10px;
  }
  .apo-right-meta {
    margin-left: 49%;
    line-height: 1.62;
    margin-bottom: 14px;
  }
  .apo-to {
    line-height: 1.48;
    margin-bottom: 12px;
  }
  .apo-subj {
    margin-left: 14%;
    margin-bottom: 12px;
    line-height: 1.55;
  }
  .apo-para {
    text-align: justify;
    text-indent: 42px;
    line-height: 1.78;
    margin: 0 0 12px 0;
  }
  .apo-list {
    line-height: 1.62;
    margin-bottom: 22px;
  }
  .apo-li {
    display: flex;
    gap: 8px;
    margin-bottom: 4px;
  }
  .apo-li-num {
    width: 28px;
    flex-shrink: 0;
  }
  .apo-li-txt {
    flex: 1;
    text-align: justify;
  }
  .apo-sign-wrap {
    margin-left: auto;
    width: 34%;
    text-align: center;
    line-height: 2.5;
    margin-top: 12px;
  }
  .apo-p2-head {
    text-align: center;
    line-height: 1.45;
    margin-bottom: 16px;
  }
  .apo-p2-head div {
    text-decoration: underline;
  }
  .apo-p2-right-meta {
    margin-left: 48%;
    line-height: 1.62;
    margin-bottom: 14px;
  }
  .apo-auth-details {
    line-height: 1.68;
    margin-top: 12px;
    margin-bottom: 24px;
  }
</style>

<!-- PAGE 1 -->
<div class="apo-page">
  <div class="apo-stamp">રૂ.૩/- ની કોર્ટ ફી સ્ટેમ્પ ચોટાડવી</div>

  <div class="apo-right-meta">
    ${
      nameVal
        ? `<div>અરજી કરનારનુ નામ : ${field(nameVal, 125)}</div>`
        : `<div>અરજી કરનારનુ નામ : ${field('', 125)}</div><div>${field('', 248)}</div>`
    }
    <div>રહે.${field(d.current_address, 222)}</div>
    <div>વડોદરા</div>
    <div>ફોન /મો.નં. ${openField(d.mobile)}</div>
    <div>તા. ${openField(formattedDate)}</div>
  </div>

  <div class="apo-to">
    <div>પ્રતિ,</div>
    <div>અધિક જિલ્લા મેજીસ્ટ્રેટશ્રી,</div>
    <div>વડોદરા.</div>
  </div>

  <div class="apo-subj">
    વિષય :- જન્મ, મૃત્યુ, લગ્ન, છુટાછેડા અથવા સોગંદનામુ વેરીફાઈ કરવા બાબત
  </div>

  <p class="apo-para">
    ઉપરોકત વિષય અન્વયે જણાવવાનુ કે, અમો અરજદારશ્રી ${field(d.name, 165)} હાલમાં ${field(d.present_stay_place, 225)} ખાતે રહીએ છીએ. અમારા જન્મ, મૃત્યુ, લગ્ન, છુટાછેડા અંગેનુ સોગંદનામુ તેઓને / અમારે ${field(d.embassy_name, 185)} એમ્બેસીમાં ${field(d.purpose, 185)} ના કામે રજુ કરવાનુ હોવાથી અમોને અમારો દાખલો વેરીફાઈ કરી આપવા વિનંતી છે. અરજી સાથે જન્મ, મૃત્યુ, લગ્ન, છુટાછેડા અથવા સોગંદનામા બે નકલમાં દાખલાઓ સાથે નીચે મુજબના પુરાવા સામેલ છે. ( દાખલા કે સોગંધનામા ૧૫ દિવસથી વધારે જુના ન હોવા જોઈએ તથા અરજી સાથે રાખેલ ડોકયુમેન્ટ સ્વપ્રમાણિત કરી મુકવા.)
  </p>

  <div class="apo-list">
    <div class="apo-li">
      <div class="apo-li-num">(૧)</div>
      <div class="apo-li-txt">ઓથોરીટી આપેલ હોય તેઓનું ચાલુ મહીનાનું લાઈટબીલ કે ટેલીફોન બીલ.</div>
    </div>
    <div class="apo-li">
      <div class="apo-li-num">(૨)</div>
      <div class="apo-li-txt">જો અરજદાર વિદેશમાં રહેતા હોય તો તેઓનો નિયત નમુનાનો ઓથોરીટી લેટર.</div>
    </div>
    <div class="apo-li">
      <div class="apo-li-num">(૩)</div>
      <div class="apo-li-txt">અરજદારનો રેસીડેન્સીયલ પુરાવા જેમ કે,લાઈટબીલ,ટેલીફોનબીલ, રેશનકાર્ડ, પાસપોર્ટની નકલ વગેરે.</div>
    </div>
    <div class="apo-li">
      <div class="apo-li-num">(૪)</div>
      <div class="apo-li-txt">અરજદારનો ઓળખનો પુરાવો જેમ કે, પાસપોર્ટની નકલ,વોટર આઈડી,આધારકાર્ડ, ડ્રાયવિંગ લાઈસન્સની નકલ વગેરે.</div>
    </div>
    <div class="apo-li">
      <div class="apo-li-num">(૫)</div>
      <div class="apo-li-txt">જન્મનો દાખલો તથા સ્કુલ લીવીગ સર્ટીફીકેટ</div>
    </div>
    <div class="apo-li">
      <div class="apo-li-num">(૬)</div>
      <div class="apo-li-txt">પાસપોર્ટની કોપી</div>
    </div>
    <div class="apo-li">
      <div class="apo-li-num">(૭)</div>
      <div class="apo-li-txt">જે તે એમ્બેસીના પત્રની કોપી (ડીમાન્ડ લેટર)</div>
    </div>
  </div>

  <div class="apo-sign-wrap signature">
    <div>આપનો વિશ્વાસુ</div>
    <div>(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</div>
  </div>
</div>

<!-- PAGE 2 -->
<div class="new-page apo-page">
  <div class="apo-p2-head">
    <div>પરિશિષ્ટ-૪</div>
    <div>ઓથોરીટી પત્ર</div>
  </div>

  <div class="apo-p2-right-meta">
    <div>નામ:- ${openField(d.name)}</div>
    <div>સરનામું:- ${openField(d.current_address)}</div>
    <div style="margin-top: 14px;">તારીખ:- ${openField(formattedDate)}</div>
  </div>

  <div class="apo-to">
    <div>પ્રતિ,</div>
    <div>અધિક જિલ્લા મેજીસ્ટ્રેટશ્રી</div>
    <div>વડોદરા</div>
  </div>

  <div class="apo-subj" style="margin-left: 11%;">
    વિષય:- ${field(certVal, 165)}${certVal ? ' ' : ''}પ્રમાણપત્ર પ્રમાણિત કરી આપવા બાબત
  </div>

  <div style="margin-bottom: 6px;">મે.સાહેબ શ્રી,</div>

  <p class="apo-para">
    સવિનય ઉપરોકત વિષય અન્વયે જણાવવાનું કે,મારું${certVal ? ' ' : ''}${field(certVal, 115)}નું પ્રમાણપત્ર મારે${clean(d.purpose) ? ' ' : ''}${field(d.purpose, 135)}ના હેતુ અર્થે ${field(d.embassy_name, 130)}${clean(d.embassy_name) ? ' ' : ''}એમ્બેસીમાં રજુ કરવાનું હોવાથી મારાથી રૂબરૂ આવી શકાય તેમ નથી.જેથી મારા વતી આવનાર શ્રી ${field(d.authority_person_name, 260)}મારા${clean(d.authority_relation) ? ' ' : ''}${field(d.authority_relation, 160)}${clean(d.authority_relation) ? ' ' : ''}છે. તેમને મારું ${field(certVal, 125)} પ્રમાણપત્ર પ્રમાણિત કરી આપવા હું મારી ઓથોરીટી લખી આપું છું. તેઓની વિગત નીચે મુજબ છે.
  </p>

  <div class="apo-auth-details">
    <div>નામ:- ${openField(d.authority_person_name)}</div>
    <div>સરનામું:- ${openField(d.authority_person_address)}</div>
    <div style="margin-top: 16px;">સંબંધ:- ${openField(d.authority_relation)}</div>
    <div>વ્યવસાય:- ${openField(d.authority_person_occupation)}</div>
  </div>

  <div class="apo-sign-wrap signature" style="width: 44%;">
    <div>આપનો વિશ્વાસુ,</div>
    <div>(.......................................)</div>
  </div>
</div>
`;
}
