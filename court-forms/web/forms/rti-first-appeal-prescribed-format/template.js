import { clean, date, esc, field } from '../../shared/helpers.js';

export default function renderRtiFirstAppealPrescribedFormat(d = {}) {
  const rtiAppDate = date(d.rti_application_date);
  const expiryDate = date(d.thirty_days_expiry_date);
  const pioDecDate = date(d.pio_decision_date);
  const lastDate = date(d.appeal_last_date);
  const appDate = date(d.date);

  const ground = clean(d.appeal_ground);
  const isGroundA = ground.startsWith('(ક)');
  const isGroundB = ground.startsWith('(ખ)');

  const fmtDateOrSkel = (formatted, tailYear = '૨૦') =>
    formatted
      ? `<span class="rti-bold">${esc(formatted)}</span>`
      : `<span class="rti-date-skel">&nbsp;&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;/ ${tailYear}</span>`;

  return `
<style>
  .rti-page {
    font-size: 9.9pt;
    line-height: 1.54;
    color: #000;
  }
  .rti-bold {
    font-weight: 700;
    color: #000;
  }
  .rti-top-wrap {
    margin-bottom: 6px;
  }
  .rti-hdr {
    text-align: center;
    line-height: 1.35;
  }
  .rti-hdr-1 {
    font-size: 13pt;
    font-weight: 700;
  }
  .rti-hdr-2 {
    font-size: 9.5pt;
  }
  .rti-hdr-3 {
    font-size: 13pt;
    font-weight: 700;
  }
  .rti-office-row {
    display: flex;
    justify-content: flex-end;
    margin-top: 4px;
  }
  .rti-office-box {
    border: 1.4px dashed #000;
    width: 215px;
    font-size: 9.2pt;
    line-height: 1.5;
    padding: 3px 8px;
  }
  .rti-office-title {
    border-bottom: 1px dashed #000;
    padding-bottom: 2px;
    margin-bottom: 3px;
  }
  .rti-rule {
    border: 0;
    border-top: 1.5px solid #000;
    margin: 6px 0 10px 0;
  }
  .rti-to {
    line-height: 1.58;
    margin-bottom: 10px;
  }
  .rti-line-blank {
    display: inline-block;
    border-bottom: 1px solid #000;
    min-width: 190px;
    vertical-align: baseline;
  }
  .rti-intro {
    text-indent: 42px;
    margin: 4px 0 12px 0;
    line-height: 1.62;
    overflow-wrap: anywhere;
  }
  .rti-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 7px;
    line-height: 1.54;
  }
  .rti-num {
    width: 20px;
    flex-shrink: 0;
  }
  .rti-body {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .rti-sub-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-top: 4px;
    margin-bottom: 4px;
  }
  .rti-sub-num {
    width: 26px;
    flex-shrink: 0;
  }
  .rti-box-sm {
    border: 1px solid #000;
    min-height: 56px;
    padding: 6px 8px;
    margin: 6px 0 10px 30px;
    overflow-wrap: anywhere;
    line-height: 1.5;
  }
  .rti-box-lg {
    border: 1px solid #000;
    min-height: 185px;
    padding: 8px 10px;
    margin: 6px 0 12px 0;
    overflow-wrap: anywhere;
    line-height: 1.55;
  }
  .rti-date-skel {
    display: inline-block;
    letter-spacing: 0.4px;
  }
  .rti-foot-wrap {
    margin-top: 18px;
    break-inside: avoid;
    font-size: 9.8pt;
    line-height: 1.68;
  }
  .rti-contact-block {
    margin-left: 44%;
    overflow-wrap: anywhere;
  }
  .rti-place-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-top: 4px;
    gap: 16px;
  }
  .rti-place-left {
    width: 40%;
    line-height: 1.68;
    overflow-wrap: anywhere;
  }
  .rti-place-right {
    width: 56%;
    line-height: 1.68;
    overflow-wrap: anywhere;
  }
</style>

<!-- PAGE 1 -->
<div class="rti-page">
  <div class="rti-top-wrap">
    <div class="rti-hdr">
      <div class="rti-hdr-1">નમૂનો-ચ</div>
      <div class="rti-hdr-2">(જુઓ નિયમ ૬(૧))</div>
      <div class="rti-hdr-3">પ્રથમ અપીલનો નમૂનો</div>
    </div>
    <div class="rti-office-row">
      <div class="rti-office-box">
        <div class="rti-office-title">કચેરીના ઉપયોગ માટે</div>
        <div>આઇ. ડી. નં. &nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/</div>
        <div>તારીખ : &nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/</div>
      </div>
    </div>
  </div>

  <hr class="rti-rule">

  <div class="rti-to">
    પ્રતિ,<br>
    <span class="rti-bold">અપીલ સત્તાધિકારીશ્રી,</span><br>
    ${clean(d.appellate_officer_designation) ? field(d.appellate_officer_designation, 190) : '<span class="rti-line-blank"></span>'},<br>
    કલેકટર કચેરી, વડોદરા.
  </div>

  <div>શ્રીમાન,</div>
  <p class="rti-intro">
    મને કોઇ નિર્ણય મળ્યો ન હોવાથી / ${clean(d.pio_decision_ref) ? field(d.pio_decision_ref, 175) : '<span class="rti-line-blank" style="min-width:175px"></span>'} જાહેર માહિતી અધિકારીના નિર્ણયથી નારાજ હોવાથી હું, આથી આ અપીલ દાખલ કરું છું. મારા અરજીની વિગતો નીચે પ્રમાણે છે :-
  </p>

  <div class="rti-row">
    <span class="rti-num">૧.</span>
    <div class="rti-body">અપીલ કરનારનું નામ : ${clean(d.name) ? field(d.name, 220) : ''}</div>
  </div>

  <div class="rti-row">
    <span class="rti-num">૨.</span>
    <div class="rti-body">અપીલ કરનારનું પુરૂં સરનામું : ${clean(d.current_address) ? field(d.current_address, 240) : ''}</div>
  </div>

  <div class="rti-row">
    <span class="rti-num">૩.</span>
    <div class="rti-body">
      <div class="rti-sub-row">
        <span class="rti-sub-num">(ક)</span>
        <div class="rti-body">
          <div>જાહેર માહિતી અધિકારીશ્રીનું નામ : ${clean(d.pio_name) ? field(d.pio_name, 200) : ''}</div>
          <div style="margin-top:4px;">જાહેર માહિતી અધિકારીશ્રીનું સરનામું : ${clean(d.pio_address) ? field(d.pio_address, 220) : ''}</div>
        </div>
      </div>
      <div class="rti-sub-row">
        <span class="rti-sub-num">(ખ)</span>
        <div class="rti-body">વિભાગ / કચેરી અને સરનામું : ${clean(d.department_office_address) ? field(d.department_office_address, 220) : ''}</div>
      </div>
      <div class="rti-sub-row">
        <span class="rti-sub-num">(ગ)</span>
        <div class="rti-body">જે નિર્ણય સામે અપીલ કરી હોય તે નિર્ણયના ક્રમાંક અને તારીખ સહિત એવા નિર્ણયની વિગતો.</div>
      </div>
    </div>
  </div>

  <div class="rti-box-sm">${clean(d.decision_details) ? `<span class="rti-bold">${esc(clean(d.decision_details))}</span>` : ''}</div>

  <div class="rti-row">
    <span class="rti-num">૪.</span>
    <div class="rti-body">નમૂના-ક માં રજૂ કરેલી અરજીની તારીખ : ${fmtDateOrSkel(rtiAppDate, '૨૦')}</div>
  </div>

  <div class="rti-row">
    <span class="rti-num">૫.</span>
    <div class="rti-body">
      <div>માહિતીની વિગતો</div>
      <div class="rti-sub-row">
        <span class="rti-sub-num">(૧)</span>
        <div class="rti-body">માંગવામાં આવેલ માહિતી : ${clean(d.requested_information) ? field(d.requested_information, 220) : ''}</div>
      </div>
      <div class="rti-sub-row">
        <span class="rti-sub-num">(૨)</span>
        <div class="rti-body">જેના માટે માહિતી માંગવામાં આવતી હોય તેનો સમયગાળો.${clean(d.information_period) ? ' : ' + field(d.information_period, 160) : ''}</div>
      </div>
    </div>
  </div>

  <div class="rti-row">
    <span class="rti-num">૬.</span>
    <div class="rti-body">નમૂના-ક માં અરજી સાદર કર્યા પછી ત્રીસ દિવસ પૂરા થતા હોય તે તારીખ : ${fmtDateOrSkel(expiryDate, '૨૦')}</div>
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="rti-page">
  <div class="rti-row">
    <span class="rti-num">૭.</span>
    <div class="rti-body">
      <div>અપીલ માટેના કારણો :</div>
      <div class="rti-sub-row">
        <span class="rti-sub-num">(ક)</span>
        <div class="rti-body">નમૂના-ક માં અરજી સાદર કર્યાના ૩૦ દિવસની અંદર કોઇ નિર્ણય મળેલ નથી.${isGroundA ? ' <span class="rti-bold">(✓)</span>' : ''}</div>
      </div>
      <div class="rti-sub-row">
        <span class="rti-sub-num">(ખ)</span>
        <div class="rti-body">જાહેર માહિતી અધિકારીના તારીખ : ${fmtDateOrSkel(pioDecDate, '૨૦')} ના રોજના નિર્ણયથી નારાજ હોવાથી.${isGroundB ? ' <span class="rti-bold">(✓)</span>' : ''}</div>
      </div>
    </div>
  </div>

  <div class="rti-row">
    <span class="rti-num">૮.</span>
    <div class="rti-body">અપીલ માટેનું કારણ. કેસ ની સંક્ષિપ્ત હકીકતો.</div>
  </div>
  <div class="rti-box-lg">${clean(d.brief_facts) ? `<span class="rti-bold">${esc(clean(d.brief_facts))}</span>` : ''}</div>

  <div class="rti-row">
    <span class="rti-num">૯.</span>
    <div class="rti-body">અપીલ દાખલ કરવા માટેની છેલ્લી તારીખ : ${fmtDateOrSkel(lastDate, '૨૦')}</div>
  </div>

  <div class="rti-row">
    <span class="rti-num">૧૦.</span>
    <div class="rti-body">જેના માટે વિનંતી કરી હોય / દાદ માંગવામાં આવી હોય તે માહિતી.${clean(d.relief_sought) ? ' : ' + field(d.relief_sought, 220) : ''}</div>
  </div>

  <p class="rti-intro" style="text-indent:0; margin-top:10px;">
    હું આથી જણાવું છું કે ઉપર આપવામાં આવેલી માહિતી અને વિગતો મારી ઉત્તમ જાણ અને માન્યતા મુજબ સાચી છે.
  </p>

  <div class="rti-foot-wrap">
    <div class="rti-contact-block">
      <div>અપીલ કરનારનું નામ : ${clean(d.name) ? field(d.name, 165) : ''}</div>
      <div style="margin:12px 0 8px 0;">અપીલ કરનારની સહી : <span style="display:inline-block; min-width:190px; border-bottom:1px dotted #000;"></span></div>
      <div>તેનું કોઇ ઇ-મેઇલ એડ્રેસ હોય તો તે : ${clean(d.email) ? field(d.email, 150) : ''}</div>
    </div>
    <div class="rti-place-row">
      <div class="rti-place-left">
        <div>સ્થળ : ${clean(d.place) ? field(d.place, 115) : ''}</div>
        <div>તારીખ : ${fmtDateOrSkel(appDate, '૨૦૧')}</div>
      </div>
      <div class="rti-place-right">
        <div>ફોન નં. (કચેરી) : ${clean(d.office_phone) ? field(d.office_phone, 130) : ''}</div>
        <div>ફોન નં. (નિવાસ) : ${clean(d.residence_phone) ? field(d.residence_phone, 130) : ''}</div>
        <div>મોબાઇલ નં. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: ${clean(d.mobile) ? field(d.mobile, 130) : ''}</div>
      </div>
    </div>
  </div>
</div>
`;
}
