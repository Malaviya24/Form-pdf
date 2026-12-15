import { clean, esc, field } from '../../shared/helpers.js';

export default function renderRationCardDuplicateForm9(d = {}) {
  const chosen = clean(d.duplicate_reason);
  const r1 = chosen === '1. નવું કાર્ડ પલળી (ભીંજાઇ) ગયું છે, તેથી ફાટી ગયુ છે.';
  const r2 = chosen === '2. નવું કાર્ડ અકસ્માતે ખોવાઇ / બળી ગયેલ છે.';
  const r3 = chosen === '3. અન્ય કારણોસર';

  return `
<style>
  .rc9-page {
    font-size: 10.3pt;
    line-height: 1.65;
    color: #000;
  }
  .rc9-num {
    text-align: center;
    font-size: 13pt;
    margin: 0 0 2px 0;
  }
  .rc9-title {
    text-align: center;
    font-size: 10.6pt;
    text-decoration: underline;
    margin: 0 0 8px 0;
  }
  .rc9-to {
    line-height: 1.65;
    margin-bottom: 10px;
  }
  .rc9-lines {
    line-height: 1.72;
    margin-bottom: 10px;
    overflow-wrap: anywhere;
  }
  .rc9-para {
    text-indent: 38px;
    text-align: left;
    margin: 6px 0;
    line-height: 1.68;
  }
  .rc9-reasons {
    margin: 4px 0 8px 34px;
    line-height: 1.72;
  }
  .rc9-tick {
    font-weight: 700;
    margin-left: 6px;
  }
  .rc9-sig-right {
    text-align: right;
    margin: 24px 0 8px 0;
    line-height: 1.72;
    break-inside: avoid;
  }
  .rc9-dash {
    border: 0;
    border-top: 1px dashed #000;
    margin: 8px 0;
  }
  .rc9-ekarar {
    text-align: center;
    margin: 4px 0;
  }
  .rc9-p2-hdr {
    text-align: center;
    font-weight: 700;
    font-size: 11.2pt;
    text-decoration: underline;
    margin-bottom: 4px;
  }
  .rc9-p2-list {
    margin: 12px 0 0 18px;
    line-height: 2;
    font-size: 10.3pt;
  }
  .rc9-box {
    display: inline-block;
    width: 24px;
    height: 13px;
    border: 1px solid #000;
    vertical-align: middle;
    margin: 0 12px 0 4px;
  }
  .rc9-p2-off {
    margin-left: 55%;
    margin-top: 40px;
    line-height: 1.65;
    font-size: 10pt;
  }
  .rc9-p2-notes {
    margin-top: 16px;
    line-height: 1.65;
    font-size: 10pt;
  }
  .rc9-fee-grid {
    display: grid;
    grid-template-columns: 140px 1fr;
    margin-left: 40px;
    line-height: 1.55;
  }
</style>

<!-- PAGE 1 -->
<div class="rc9-page">
  <div class="rc9-num">નમૂના નં: ૯</div>
  <div class="rc9-title">ડુપ્લીકેટ રેશનકાર્ડ મેળવવા માટેનું ફોર્મ (વિના મૂલ્યે)</div>

  <div class="rc9-to">
    પ્રતિ,<br>
    મામલતદારશ્રી/ઝોનલ ઓફીસરશ્રી<br>
    તાલુકો/ઝોન ${field(d.office_taluka, 145)}<br>
    જિલ્લો : ${field(d.district, 140)}
  </div>

  <div class="rc9-lines">
    <div>અરજદારનું નામ ${field(d.name, 330)}</div>
    <div>જૂના બારકોડેડ રેશનકાર્ડનો નંબર : ${field(d.ration_card_no, 250)}</div>
    <div>સરનામું : ઘર નં/ ઘરનું નામ ${field(d.house_no_name, 260)}</div>
    <div>શેરી/મોહલ્લો/ફળીયું/ઝોનલનું નામ : ${field(d.street_locality, 140)} &nbsp;ગામ/શહેરનું નામ : ${field(d.village, 130)}</div>
    <div>વોર્ડ નં: ${field(d.ward_no, 65)} &nbsp;પીન કોડ નં : ${field(d.pincode, 95)} &nbsp;મોબાઇલ નંબર ${field(d.mobile, 140)}</div>
    <div>ચૂંટણી ઓળખકાર્ડ નંબર ${field(d.voter_id_no, 160)} &nbsp;આધાર કાર્ડનો નંબર ${field(d.aadhaar_no, 150)}</div>
  </div>

  <div class="rc9-para">
    નીચે જણાવ્યા મુજબના કારણોસર મારે સદરહુ કાર્ડના બદલામાં નવું ડુપ્લીકેટ રેશનકાર્ડ જોઇએ છે. તો તે આપવા વિનંતી કરૂ છું. આ ડુપ્લીકેટ બારકોડેડ રેશનકાર્ડ માટે નિયમાનુસાર ફી ભરવા સહમત છું.
  </div>

  <div class="rc9-reasons">
    <div>1. નવું કાર્ડ પલળી (ભીંજાઇ) ગયું છે, તેથી ફાટી ગયુ છે.${r1 ? ' <span class="rc9-tick">(✓)</span>' : ''}</div>
    <div>2. નવું કાર્ડ અકસ્માતે ખોવાઇ / બળી ગયેલ છે.${r2 ? ' <span class="rc9-tick">(✓)</span>' : ''}</div>
    <div>3. અન્ય કારણોસર ${field(d.other_reason_details, 85)} (કારણ દર્શાવવું)${r3 ? ' <span class="rc9-tick">(✓)</span>' : ''}</div>
    <div style="margin-left:18px;">(લાગુ પડતા પર ટીક માર્ક કરવું.)</div>
  </div>

  <div style="margin-left:18px;">
    ઉપર મુજબની વિગતે કાર્ડ ન હોવાથી મને નવું ડુપ્લીકેટ બારકોડેડ રેશનકાર્ડ આપવા વિનંતી છે.
  </div>

  <div class="rc9-sig-right">
    <div>અરજદારની સહી / અંગૂઠાનું નિશાન..............................................</div>
    <div>અરજદારનું નામ ${field(d.name, 220)}</div>
  </div>

  <hr class="rc9-dash">

  <div class="rc9-ekarar">–: એકરાર :–</div>
  <div class="rc9-para">
    હું અરજદાર મારા ધર્મના સોગંદ ઉપર પ્રતિજ્ઞાપુર્વક એકરાર કરી આપી જણાવું છું કે ઉપર દર્શાવેલ વિગતો સાચી છે અને આ વિગતો જો ખોટી સાબિત ઠરશે તો હું સજાને પાત્ર થઇશ.
  </div>

  <div class="rc9-sig-right">
    <div>...............................................</div>
    <div>(અરજદારની સહી/અંગૂઠાનું નિશાન)</div>
    <div>નામ :- ${field(d.name, 200)}</div>
  </div>

  <hr class="rc9-dash">
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="rc9-page">
  <div class="rc9-p2-hdr">(કચેરીના ઉપયોગ માટે)</div>
  <hr class="rc9-dash" style="margin:2px 0 10px 0;">

  <div class="rc9-p2-list">
    <div>1. &nbsp;&nbsp;અરજી મંજૂર /નામંજૂર</div>
    <div>
      2. &nbsp;&nbsp;મંજૂર કરેલ કાર્ડનો પ્રકાર:- &nbsp;AAY <span class="rc9-box"></span> BPL <span class="rc9-box"></span> APL <span class="rc9-box"></span> APL2 <span class="rc9-box"></span>
    </div>
    <div>3. &nbsp;&nbsp;અરજી નામંજૂર કર્યાના કારણો</div>
  </div>

  <div class="rc9-p2-off">
    મામલતદાર/ઝોનલ અધિકારીની સહી<br>
    તારીખ :–<br>
    નામ ......................................
  </div>

  <div class="rc9-p2-notes">
    <div>નોંધ:-</div>
    <div style="margin-left:18px;">
      <div>1. અરજીનું ફોર્મ શહેરી વિસ્તારમાં ઝોનલ કચેરી/જનસેવા કેન્દ્ર/ATVTમાં મળશે અને તે ભરીને ઝોનલ કચેરી/જનસેવા કેન્દ્ર/ATVTમાં આપવાનું રહેશે, ફી અરજી સાથે રોકડેથી ભરવાની રહેશે.</div>
      <div>2. ફીનું ધોરણ</div>
      <div class="rc9-fee-grid">
        <div>APL 1</div><div>રૂ ૩૦/-</div>
        <div>APL 2</div><div>રૂ ૪૦/-</div>
        <div>BPL-AAY</div><div>રૂ ૫/-</div>
      </div>
      <div>3. અરજી મંજૂર કરવાની સતા મામલતદારશ્રી/ઝોનલ અધિકારીશ્રીને છે.</div>
      <div>4. ડુપ્લીકેટ રેશનકાર્ડ માટે કોઇ એફીડેવીટ રજુ કરવાની રહેશે નહિ.</div>
    </div>
  </div>
</div>
`;
}
