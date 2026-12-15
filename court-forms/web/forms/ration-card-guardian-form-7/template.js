import { clean, esc, date, field } from '../../shared/helpers.js';

const REASONS = [
  '1. વૃધ્ધાવસ્થાને કારણે અથવા અન્ય ગંભીર બિમારીના કારણે',
  '2. અન્ય કારણોસર',
  '3. પુખ્ત વ્યક્તિ સંજોગો વસાત હયાત ન હોય અને લાભાર્થીની ઉંમર ૧૫ વર્ષથી નીચે હોય',
];

export default function renderRationCardGuardianForm7(d = {}) {
  const appDate = date(d.date);
  const topDateHtml = appDate
    ? `<span class="filled">${esc(appDate)}</span>`
    : `<span class="rc7-date-skel">......./......./૨૦......</span>`;

  const topAddrVal = clean(d.current_address);
  const topAddrHtml = topAddrVal
    ? `સરનામું : ${field(topAddrVal, 210)}`
    : `સરનામું : ${field('', 220)}<br>${field('', 255)}`;

  const chosenReason = clean(d.biometric_exception_reason);
  const reasonLines = REASONS.map((txt) => {
    const selected = chosenReason === txt;
    return `<div>${esc(txt)}${selected ? ' <span class="rc7-tick">(✓)</span>' : ''}</div>`;
  }).join('');

  return `
<style>
  .rc7-page {
    font-size: 10.2pt;
    line-height: 1.58;
    color: #000;
  }
  .rc7-num {
    text-align: center;
    font-size: 11.4pt;
    margin: 0 0 2px 0;
  }
  .rc7-title {
    text-align: center;
    font-size: 11pt;
    text-decoration: underline;
    margin: 0 0 8px 0;
  }
  .rc7-top-right {
    margin-left: 44%;
    line-height: 1.68;
    margin-bottom: 4px;
    overflow-wrap: anywhere;
  }
  .rc7-date-line {
    text-align: right;
  }
  .rc7-to {
    line-height: 1.6;
    margin-bottom: 10px;
  }
  .rc7-bullet {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    margin: 4px 0 6px 14px;
  }
  .rc7-dot {
    width: 14px;
    flex-shrink: 0;
    font-size: 11pt;
  }
  .rc7-bbody {
    flex: 1;
    overflow-wrap: anywhere;
  }
  .rc7-reasons {
    margin: 2px 0 4px 28px;
    line-height: 1.65;
  }
  .rc7-tick {
    font-weight: 700;
    margin-left: 6px;
  }
  .rc7-guard-fields {
    margin-top: 4px;
    line-height: 1.68;
  }
  .rc7-sig-right {
    text-align: right;
    margin: 28px 0 8px 0;
    line-height: 1.5;
    break-inside: avoid;
  }
  .rc7-req-line {
    margin: 4px 0 10px 38px;
  }
  .rc7-hr {
    border: 0;
    border-top: 1px solid #000;
    margin: 4px 0 6px 0;
  }
  .rc7-note {
    font-size: 9.8pt;
  }
  .rc7-p2-hdr {
    text-align: center;
    font-weight: 700;
    font-size: 11.2pt;
    margin-bottom: 2px;
  }
  .rc7-p2-dash {
    text-align: center;
    letter-spacing: 0.4px;
    margin-bottom: 16px;
  }
  .rc7-p2-para {
    text-indent: 38px;
    text-align: justify;
    line-height: 1.72;
    margin: 0 0 2px 0;
  }
  .rc7-p2-b {
    line-height: 1.72;
    margin: 0;
  }
  .rc7-p2-off {
    margin-left: 55%;
    margin-top: 38px;
    line-height: 1.68;
    font-size: 10pt;
  }
</style>

<!-- PAGE 1 -->
<div class="rc7-page">
  <div class="rc7-num">નમૂના નં:- ૭</div>
  <div class="rc7-title">પાલક/ગાર્ડીયનની નિમણૂંક માટેનું અરજી ફોર્મ (વિના મૂલ્યે)</div>

  <div class="rc7-top-right">
    <div>અરજદારનું નામ : ${field(d.name, 190)}</div>
    <div>${topAddrHtml}</div>
    <div class="rc7-date-line">તારીખ : ${topDateHtml}</div>
  </div>

  <div class="rc7-to">
    પ્રતિ,<br>
    મામલતદારશ્રી/ઝોનલ ઓફીસરશ્રી<br>
    તાલુકો/ઝોન ${field(d.office_taluka, 130)}<br>
    જિલ્લો : ${field(d.district, 125)}
  </div>

  <div style="margin-bottom:4px;">સવિનય જણાવવાનું કે,</div>

  <div class="rc7-bullet">
    <div class="rc7-dot">•</div>
    <div class="rc7-bbody">
      અમો બારકોડેડ રેશનકાર્ડ નં : ${field(d.ration_card_no, 235)} ધરાવીએ છીએ.
    </div>
  </div>

  <div class="rc7-bullet">
    <div class="rc7-dot">•</div>
    <div class="rc7-bbody">
      <div>સરકારશ્રીની સૂચના મુજબ બારકોડેડ કાર્ડ/કુપન મેળવવા માટે અમારે બાયોમેટ્રીક આપવાના થાય છે. પરંતુ નીચેના કારણોસર અમો બાયોમેટ્રીક આપી શકીએ તેમ નથી.</div>
      <div class="rc7-reasons">
        ${reasonLines}
      </div>
    </div>
  </div>

  <div class="rc7-bullet">
    <div class="rc7-dot">•</div>
    <div class="rc7-bbody">
      <div>જેના વિકલ્પે અમારી દેખભાળ કરતાં નીચેની વિગતો ધરાવતાં ઇસમને પાલક/ગાર્ડીયન તરીકે નિમવા વિનંતી છે.</div>
      <div class="rc7-guard-fields">
        <div>પુરૂ નામ :- ${field(d.guardian_name, 265)} &nbsp;ઉંમર:- ${field(d.guardian_age, 60)}</div>
        <div>સરનામું:- ${field(d.guardian_address, 360)}</div>
        <div>બારકોડેડ રેશનકાર્ડ નંબર:- ${field(d.guardian_ration_card_no, 145)} ચૂંટણી ઓળખકાર્ડ નંબર:- ${field(d.guardian_voter_id_no, 125)}</div>
        <div>આધારકાર્ડ નંબર:- ${field(d.guardian_aadhaar_no, 235)}</div>
        <div>મોબાઇલ નંબર:- ${field(d.guardian_mobile, 235)}</div>
      </div>
    </div>
  </div>

  <div class="rc7-sig-right">
    ......................................................<br>
    પાલક/ગાર્ડીયનની સહી/અંગૂઠો &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  </div>

  <div class="rc7-req-line">
    ઉપરોક્ત વિગતોએ અમારા પાલક/ગાર્ડીયનનું નામ દાખલ કરવા જરૂરી કાર્યવાહી કરવા વિનંતી છે.
  </div>

  <div class="rc7-sig-right" style="margin-top:24px;">
    ......................................................<br>
    અરજદારની સહી/અંગૂઠો &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  </div>

  <hr class="rc7-hr">
  <div class="rc7-note">નોંધ : પાલક/ ગાર્ડીયનની નિમણુક માટે કોઇ ફી ચુકવવાની રહેશે નહિ.</div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="rc7-page">
  <div class="rc7-p2-hdr">–: કચેરીના ઉપયોગ માટે :–</div>
  <div class="rc7-p2-dash">-------------------------------------------------------------------------------------------</div>

  <p class="rc7-p2-para">
    ઉપરોક્ત વિગત અન્વયે બારકોડેડ રેશનકાર્ડ નં..................................માં શ્રી ......................... (પાલક/ગાર્ડીયન)નું નામ દાખલ કરવાની (અ)અરજી મંજુર કરવામાં આવે છે. તદ્દનુસાર પાલકની વિગતો ઓનલાઇન સિસ્ટમમાં દાખલ કરવી અને નવેસરથી કાર્ડ પ્રિન્ટ કરી આપવું અથવા
  </p>
  <p class="rc7-p2-b">(બ)અરજી નામંજૂર કરવામાં આવે છે. કારણો આપવા.</p>

  <div class="rc7-p2-off">
    ...............................................<br>
    મામલતદાર/ઝોનલ અધિકારીની સહી અને તારીખ<br>
    તાલુકો:......................., જિલ્લો:....................<br>
    તારીખ:....................
  </div>
</div>
`;
}
