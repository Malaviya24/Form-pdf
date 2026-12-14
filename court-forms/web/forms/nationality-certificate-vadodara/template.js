import { clean, field } from '../../shared/helpers.js';

export default function renderNationalityCertificateVadodara(d = {}) {
  const openField = (v) => (clean(v) ? field(v, 10) : '');

  return `
<style>
  .nat-page {
    font-size: 11pt;
    line-height: 1.62;
  }
  .nat-top-band {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 18px;
    gap: 16px;
  }
  .nat-stamp {
    width: 44%;
    padding-top: 2px;
  }
  .nat-right-meta {
    width: 48%;
    line-height: 1.55;
    overflow-wrap: anywhere;
  }
  .nat-phone {
    margin-top: 16px;
  }
  .nat-to {
    line-height: 1.44;
    margin-bottom: 14px;
  }
  .nat-subj {
    margin-left: 19%;
    margin-bottom: 14px;
    line-height: 1.5;
  }
  .nat-salute {
    margin-bottom: 6px;
  }
  .nat-para {
    text-indent: 52px;
    text-align: justify;
    line-height: 1.76;
    margin: 0 0 8px 0;
    overflow-wrap: anywhere;
  }
  .nat-docs-intro {
    margin: 4px 0 8px 0;
  }
  .nat-list {
    line-height: 1.68;
    margin-bottom: 18px;
  }
  .nat-li {
    display: flex;
    gap: 14px;
    margin-bottom: 4px;
    align-items: flex-start;
  }
  .nat-li-num {
    width: 28px;
    flex-shrink: 0;
  }
  .nat-li-txt {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .nat-sign-wrap {
    margin-left: auto;
    width: 34%;
    text-align: center;
    line-height: 2.1;
    margin-top: 10px;
    break-inside: avoid;
  }
  .nat-sign-brackets {
    display: inline-block;
    min-width: 145px;
    text-align: center;
  }
</style>

<div class="nat-page">
  <div class="nat-top-band">
    <div class="nat-stamp">રૂ.૩/– ની કોર્ટ ફી સ્ટેમ્પ</div>
    <div class="nat-right-meta">
      <div>અરજદારનું નામ : ${openField(d.name)}</div>
      <div>સરનામું : ${openField(d.current_address)}</div>
      <div class="nat-phone">ફોન નં. ${openField(d.mobile)}</div>
    </div>
  </div>

  <div class="nat-to">
    <div>પ્રતિ,</div>
    <div>મે.અધિક જિલ્લા મેજીસ્ટ્રેટ સાહેબ</div>
    <div>વડોદરા</div>
  </div>

  <div class="nat-subj">
    વિષય :–એજયુકેશન હેતુ માટે નેશનાલીટી સર્ટીફીકેટ મળવા બાબત...
  </div>

  <div class="nat-salute">મે.સાહેબ,</div>

  <p class="nat-para">
    ઉપરોકત વિષયના સંબેધમાં જયભારત સહજણાવવાનું કે હું નામે ${field(d.name, 145)} રહે.${field(d.current_address, 330)} વડોદરા છે.મારે મારા અભ્યાસ માટે ગુજરાત બહાર ${field(d.destination_place, 200)} જવાનું હોવાથી નેશનાલીટી પ્રમાણપત્રની જરૂરીયાત હોઈ તે અંગેનું પ્રમાણપત્ર આપવા વિનંતિ છે.
  </p>

  <div class="nat-docs-intro">આ સાથે નીચે મુજબના પુરાવાની પ્રમાણીત નકલો રજુ કરેલ છે.</div>

  <div class="nat-list">
    <div class="nat-li"><div class="nat-li-num">(૧)</div><div class="nat-li-txt">શાળા છોડયા બાબતના પ્રમાણપત્રની નકલ</div></div>
    <div class="nat-li"><div class="nat-li-num">(૨)</div><div class="nat-li-txt">ધો.૧૦ તથા ૧૨ની માર્કશીટની નકલ</div></div>
    <div class="nat-li"><div class="nat-li-num">(૩)</div><div class="nat-li-txt">જન્મનો દાખલો</div></div>
    <div class="nat-li"><div class="nat-li-num">(૪)</div><div class="nat-li-txt">રહેઠાણના પુરાવામાં રેશનકાર્ડ/ચુંટણી અંગેનુ ઓળખકાર્ડ/લાઈટબીલની નકલ</div></div>
    <div class="nat-li"><div class="nat-li-num">(૫)</div><div class="nat-li-txt">જે કોલેજમાં પ્રવેશ મેળવેલ હોય તે કોલેજની ફી જમા કરાવ્યાની પાવતી નકલ</div></div>
    <div class="nat-li"><div class="nat-li-num">(૬)</div><div class="nat-li-txt">ડોમીસાઈલ સર્ટીફીકેટની નકલ</div></div>
    <div class="nat-li"><div class="nat-li-num">(૭)</div><div class="nat-li-txt">પાસપોર્ટ સાઈઝના ૩(ત્રણ) ફોટા</div></div>
    <div class="nat-li"><div class="nat-li-num">(૮)</div><div class="nat-li-txt">ઓળખ અંગેના પુરાવા કોઈપણ બે (ચુંટણી કાર્ડ/ડ્રાઈવીંગ લાઈસન્સ/પાન કાર્ડ)</div></div>
  </div>

  <div class="nat-sign-wrap">
    <div>આપનો વિશ્વાસુ</div>
    <div>(<span class="nat-sign-brackets"></span>)</div>
  </div>
</div>
`;
}
