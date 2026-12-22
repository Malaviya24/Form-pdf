import { clean, date, esc } from '../../shared/helpers.js';

export default function renderMgvclElectricPoleShiftingApp(d = {}) {
  const appDate = date(d.date);

  const lineField = (v, minWidthPx = 95) => {
    const s = clean(v);
    if (s) return `<span class="mg24-line-val">${esc(s)}</span>`;
    return `<span class="mg24-line-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  return `
<style>
  @page { size: A4; margin: 22mm 22mm 18mm 22mm; }
  .mg24-page {
    font-size: 11.4pt;
    line-height: 1.78;
    color: #000;
  }
  .mg24-to {
    margin: 22px 0 38px 0;
    line-height: 2.25;
    overflow-wrap: anywhere;
  }
  .mg24-applicant {
    margin: 0 0 36px 0;
    line-height: 2.25;
    overflow-wrap: anywhere;
  }
  .mg24-subject {
    font-weight: 700;
    margin: 0 0 18px 0;
    line-height: 1.7;
  }
  .mg24-salutation {
    margin: 0 0 18px 0;
  }
  .mg24-para {
    margin: 0 0 18px 0;
    line-height: 1.82;
    text-align: left;
    overflow-wrap: anywhere;
  }
  .mg24-line-blank {
    display: inline-block;
    border-bottom: 1.1px solid #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .mg24-line-val {
    font-weight: 700;
    border-bottom: 1.1px solid #000;
    padding: 0 5px;
    overflow-wrap: anywhere;
  }
  .mg24-sig-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin: 26px 0 14px 0;
    gap: 24px;
    break-inside: avoid;
  }
  .mg24-date-line {
    margin: 0 0 40px 0;
  }
  .mg24-sig-right {
    padding-right: 115px;
    min-width: 140px;
  }
  .mg24-encl-title {
    font-weight: 700;
    margin: 0 0 10px 0;
  }
  .mg24-encl-list {
    margin: 0;
    padding-left: 34px;
    line-height: 1.8;
  }
</style>

<!-- PAGE 1 -->
<div class="mg24-page">
  <div class="mg24-to">
    <div>પ્રતિ, નાયબ ઇજનેરશ્રી,</div>
    <div>મધ્ય ગુજરાત વીજ કંપની લિમિટેડ (MGVCL),</div>
    <div>સબ ડિવિઝન કચેરી, ${lineField(d.mgvcl_subdivision, 112)}.</div>
  </div>

  <div class="mg24-applicant">
    <div><strong>અરજદારનું નામ:</strong> ${lineField(d.name, 220)}</div>
    <div><strong>સરનામું:</strong> ${lineField(d.current_address, 255)}</div>
  </div>

  <div class="mg24-subject">
    વિષય: ખેતીની જમીનની વચ્ચોવચ આવેલા વીજળીના થાંભલાઓને જમીનના શેઢે ખસેડવા બાબત.
  </div>

  <div class="mg24-salutation">માનનીય સાહેબશ્રી,</div>

  <p class="mg24-para">
    સવિનય જણાવવાનું કે હું નીચે સહી કરનાર અરજદારની માલિકીની ખેતીની જમીન ગામ ${lineField(d.village, 115)}, તાલુકો ${lineField(d.taluka, 92)}, જિલ્લો ${lineField(d.district, 78)} ખાતે આવેલી છે. જેનો સર્વે નંબર / બ્લોક નંબર ${lineField(d.survey_block_no, 115)} છે.
  </p>

  <p class="mg24-para">
    ઉક્ત ખેતીની જમીનની વચ્ચોવચ તમારી કંપનીના વીજળીના થાંભલાઓ ઊભા કરવામાં આવેલા છે. જેના કારણે ખેતીકામ કરવામાં, ટ્રેક્ટર તથા અન્ય ખેતીનાં સાધનોની અવરજવરમાં ભારે મુશ્કેલી અને અડચણ ઊભી થાય છે. વધુમાં જમીનનો યોગ્ય ઉપયોગ કરવામાં પણ અવરોધ ઊભો થાય છે.
  </p>

  <p class="mg24-para">
    આથી ખેતીની જમીનના હિતમાં તથા ખેતીકામની સુવિધાને ધ્યાનમાં રાખીને સ્થળ તપાસ કરી, હાલ જમીનની વચ્ચોવચ આવેલા વીજળીના થાંભલાઓને જમીનના શેઢા / બાજુના યોગ્ય સ્થાને ખસેડવાની કામગીરી કરવામાં આવે તેવી મારી વિનંતી છે.
  </p>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="mg24-page">
  <p class="mg24-para">
    આ બાબતે આપની કચેરી દ્વારા સ્થળ તપાસ કરી જરૂરી ટેકનિકલ કાર્યવાહી હાથ ધરવામાં આવે તથા થાંભલા ખસેડવા માટે લાગુ પડતી પ્રક્રિયા અને ખર્ચ અંગે લેખિત જાણ કરવામાં આવે.
  </p>

  <p class="mg24-para">
    એથી મારી અરજી ધ્યાને લઈ વહેલી તકે યોગ્ય કાર્યવાહી કરવા વિનંતી.
  </p>

  <div class="mg24-sig-row">
    <div>સ્થળ: ${lineField(d.place, 128)}</div>
    <div class="mg24-sig-right">આપનો વિશ્વાસુ</div>
  </div>

  <div class="mg24-date-line">તા :- ${lineField(appDate, 132)}</div>

  <div class="mg24-encl-title">બિડાણ:</div>
  <ol class="mg24-encl-list">
    <li>7/12 અને 8-A ની નકલ.</li>
    <li>આધારકાર્ડની નકલ.</li>
    <li>જમીનમાં આવેલા વીજ થાંભલાઓના ફોટોગ્રાફ.</li>
    <li>જમીનનો નકશો (ઉપલબ્ધ હોય તો).</li>
  </ol>
</div>
`;
}
