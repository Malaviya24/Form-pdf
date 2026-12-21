import { clean, date, esc } from '../../shared/helpers.js';

export default function renderEdharaVarsaiEntryApplication(d = {}) {
  const appDate = date(d.date);

  const dotField = (v, minWidthPx = 95) => {
    const s = clean(v);
    if (s) return `<span class="ed16-dot-val">${esc(s)}</span>`;
    return `<span class="ed16-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const blankDots = (minWidthPx = 95) =>
    `<span class="ed16-dot-blank" style="min-width:${minWidthPx}px"></span>`;

  const cellVal = (v) => {
    const s = clean(v);
    return s ? `<span class="ed16-cell-val">${esc(s)}</span>` : '';
  };

  const gu3 = ['૧', '૨', '૩'];
  const existingRows = [1, 2, 3]
    .map(
      (n) => `
      <tr>
        <td class="ed16-c-num">${gu3[n - 1]}</td>
        <td>${cellVal(d[`existing_h${n}_name`])}</td>
        <td class="ed16-c-center">${cellVal(d[`existing_h${n}_khata_no`])}</td>
        <td class="ed16-c-center">${cellVal(d[`existing_h${n}_block_no`])}</td>
        <td class="ed16-c-center">${cellVal(d[`existing_h${n}_area`])}</td>
      </tr>`,
    )
    .join('');

  const gu5 = ['૧', '૨', '૩', '૪', '૫'];
  const varRows = [1, 2, 3, 4, 5, 6, 7]
    .map((n) => {
      if (n <= 5) {
        return `
      <tr>
        <td class="ed16-c-num">${gu5[n - 1]}</td>
        <td>${cellVal(d[`var_h${n}_name`])}</td>
        <td class="ed16-c-center">${cellVal(d[`var_h${n}_age`])}</td>
        <td class="ed16-c-center">${cellVal(d[`var_h${n}_block_no`])}</td>
        <td class="ed16-c-center">${cellVal(d[`var_h${n}_area`])}</td>
        <td>${cellVal(d[`var_h${n}_guardian`])}</td>
      </tr>`;
      }
      return `
      <tr>
        <td class="ed16-c-num"></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
      </tr>`;
    })
    .join('');

  const heirPairRows = [
    ['(૧)', '(૨)'],
    ['(૩)', '(૪)'],
    ['(૫)', '(૬)'],
    ['(૭)', '(૮)'],
  ]
    .map(
      ([l, r]) => `
      <div class="ed16-hp-row">
        <div class="ed16-hp-col">
          <span class="ed16-hp-num">${l}</span>
          <span class="ed16-hp-dots"></span>
        </div>
        <div class="ed16-hp-col">
          <span class="ed16-hp-num">${r}</span>
          <span class="ed16-hp-dots"></span>
        </div>
      </div>`,
    )
    .join('');

  const heirGridHeader = `
    <div class="ed16-hp-hdr">
      <div class="ed16-hp-col-hdr">
        <span style="width:32px;">અ.ન.</span>
        <span style="flex:1;">નામ</span>
        <span style="width:40px;">ઉમર</span>
        <span style="width:48px;">સગપણ</span>
      </div>
      <div class="ed16-hp-col-hdr">
        <span style="width:32px;">અ.ન.</span>
        <span style="flex:1;">નામ</span>
        <span style="width:40px;">ઉમર</span>
        <span style="width:48px;">સગપણ</span>
      </div>
    </div>`;

  return `
<style>
  @page { size: A4; margin: 11mm 14mm 10mm 14mm; }
  .ed16-p1 {
    font-size: 9.8pt;
    line-height: 1.5;
    color: #000;
  }
  .ed16-title {
    text-align: center;
    font-size: 12.6pt;
    font-weight: 700;
    margin: 0 0 12px 0;
  }
  .ed16-top-right {
    margin-left: 52%;
    margin-bottom: 6px;
    line-height: 1.65;
    overflow-wrap: anywhere;
  }
  .ed16-to {
    margin: 0 0 12px 0;
    line-height: 1.58;
    overflow-wrap: anywhere;
  }
  .ed16-subject {
    text-align: center;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 8px 0 12px 0;
    font-size: 10.2pt;
  }
  .ed16-body {
    text-indent: 82px;
    text-align: left;
    margin: 0 0 12px 0;
    line-height: 1.62;
    overflow-wrap: anywhere;
  }
  .ed16-body-sm {
    text-indent: 58px;
    text-align: left;
    margin: 12px 0 6px 0;
    line-height: 1.58;
    overflow-wrap: anywhere;
  }
  .ed16-dot-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .ed16-dot-val {
    font-weight: 700;
    border-bottom: 1.1px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .ed16-tbl-cap {
    margin: 4px 0 4px 0;
    font-size: 9.7pt;
  }
  .ed16-tbl {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin-bottom: 8px;
    font-size: 9.2pt;
  }
  .ed16-tbl th,
  .ed16-tbl td {
    border: 1px solid #000;
    padding: 4px 5px;
    vertical-align: top;
    overflow-wrap: anywhere;
    line-height: 1.38;
  }
  .ed16-tbl th {
    text-align: center;
    font-weight: 700;
  }
  .ed16-tbl tbody tr {
    height: 25px;
  }
  .ed16-c-num {
    text-align: center;
    width: 34px;
  }
  .ed16-c-center {
    text-align: center;
  }
  .ed16-cell-val {
    font-weight: 700;
  }
  .ed16-foot-p1 {
    margin-top: 14px;
    break-inside: avoid;
  }
  .ed16-encl-sig {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 16px;
    margin-top: 14px;
    line-height: 1.6;
  }
  .ed16-sig-p1 {
    white-space: nowrap;
    padding-bottom: 2px;
  }
  /* PAGE 2 */
  .ed16-p2 {
    font-size: 9pt;
    line-height: 1.48;
    color: #000;
  }
  .ed16-p2-title {
    text-align: center;
    font-size: 13pt;
    font-weight: 700;
    margin: 0 0 8px 0;
  }
  .ed16-p2-title-2 {
    text-align: center;
    font-size: 13pt;
    font-weight: 700;
    margin: 18px 0 6px 0;
  }
  .ed16-p2-para {
    text-indent: 42px;
    text-align: left;
    margin: 0 0 4px 0;
    line-height: 1.56;
  }
  .ed16-hp-hdr {
    display: flex;
    gap: 18px;
    margin: 4px 0 2px 0;
    font-weight: 700;
    font-size: 8.8pt;
  }
  .ed16-hp-col-hdr {
    flex: 1;
    display: flex;
    gap: 6px;
  }
  .ed16-hp-row {
    display: flex;
    gap: 18px;
    margin-bottom: 4px;
    line-height: 1.35;
  }
  .ed16-hp-col {
    flex: 1;
    display: flex;
    align-items: baseline;
    gap: 4px;
  }
  .ed16-hp-num {
    width: 24px;
    flex-shrink: 0;
  }
  .ed16-hp-dots {
    flex: 1;
    border-bottom: 1.1px dotted #000;
    height: 0.9em;
  }
  .ed16-sig-line-full {
    border-bottom: 1.1px dotted #000;
    height: 22px;
    width: 100%;
  }
  .ed16-sig-line-half {
    border-bottom: 1.1px dotted #000;
    height: 22px;
    width: 56%;
  }
  .ed16-panch-hdr {
    display: flex;
    justify-content: space-between;
    font-size: 8.9pt;
    font-weight: 700;
    margin: 2px 0 2px 0;
    padding-right: 90px;
  }
  .ed16-panch-row {
    line-height: 2;
    margin-bottom: 2px;
  }
  .ed16-talati-foot {
    margin-top: 32px;
    text-align: center;
    line-height: 1.9;
    break-inside: avoid;
  }
</style>

<!-- PAGE 1 -->
<div class="ed16-p1">
  <div class="ed16-title">વારસાઈ કરવાની હકક પત્રકે નોધ દાખલ કરવાની અરજીનો નમુનો.</div>

  <div class="ed16-top-right">
    <div>અરજદારનુનામ:- ${dotField(d.name, 145)}</div>
    <div>સરનામુ:- ${dotField(d.current_address, 178)}</div>
    <div>તારીખ:- ${dotField(appDate, 185)}</div>
    <div>ફોન ન:- ${dotField(d.mobile, 188)}</div>
  </div>

  <div class="ed16-to">
    પ્રતિશ્રી,<br>
    મામલતદારશ્રી,<br>
    ઈ–ધારા કેન્દ્ર ${dotField(d.edhara_centre_place, 92)}.
  </div>

  <div class="ed16-subject">વિષય:– હકક પત્રકે નોધ દાખલ કરવા અગે.</div>

  <p class="ed16-body">
    જય ભારત સાથે અમો ઉપર જણાવેલ અરજદારની ${dotField(d.taluka, 100)} તાલુકાના ${dotField(d.village, 110)} ગામની નીચેની વિગતેની ખેતીની જમીનના હકકમા ફેરફાર થતો હોય તે અગે ગામ નમુના ન.૬ હકક પત્રકે ફેરફાર નોધ દાખલ કરવાની અમારી માગણી છે.
  </p>

  <div class="ed16-tbl-cap">(૧) હાલના ખાતેદારની વિગત.</div>
  <table class="ed16-tbl">
    <colgroup>
      <col style="width:6%;">
      <col style="width:45%;">
      <col style="width:13%;">
      <col style="width:13%;">
      <col style="width:23%;">
    </colgroup>
    <thead>
      <tr>
        <th>ક્રમ</th>
        <th>નામ</th>
        <th>ખાતા ન</th>
        <th>બ્લોક ન</th>
        <th>ક્ષેત્રફળ</th>
      </tr>
    </thead>
    <tbody>
      ${existingRows}
    </tbody>
  </table>

  <p class="ed16-body-sm">
    ઉકત નામ પૈકી ક્રમ ન. ${dotField(d.deceased_serial_no, 62)} નુ અવસાન થતા તેમનુ નામ હકક પત્રકેથી કમી કરી/તેમની વારસાઈમા તેમની સીધી લીટીના વારસદારો નીચે જણાવેલ નામો દાખલ કરવાના થાય છે તેની વિગત નીચે મુજબ છે.
  </p>

  <table class="ed16-tbl">
    <colgroup>
      <col style="width:6%;">
      <col style="width:37%;">
      <col style="width:8%;">
      <col style="width:12%;">
      <col style="width:15%;">
      <col style="width:22%;">
    </colgroup>
    <thead>
      <tr>
        <th>ક્રમ</th>
        <th>નામ</th>
        <th>ઉમર</th>
        <th>બ્લોક ન</th>
        <th>ક્ષેત્રફળ</th>
        <th style="font-size:7pt; line-height:1.25;">સગીરના કિસ્સામા જેમને વાલી તરીકે નીમવામા આવેલ હોય તેની વિગત</th>
      </tr>
    </thead>
    <tbody>
      ${varRows}
    </tbody>
  </table>

  <div class="ed16-foot-p1">
    <div>આ હકક પત્રકની નોધ માટે નીચે મુજબના આધારો રજુ કરુ છુ.</div>
    <div class="ed16-encl-sig">
      <div>
        <div>બિડાણ:–</div>
        <div>(૧)ગામ નમુના ન.૭ તથા ૮અ</div>
        <div>(૨)જવાબ, પચનામુ,સોગદનામુ</div>
        <div>(૩) ચટણીકાર્ડ,મરણનો દાખલો</div>
      </div>
      <div class="ed16-sig-p1">અરજદારની સહી${blankDots(175)}</div>
    </div>
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="ed16-p2">
  <div class="ed16-p2-title">વારસદારો ના જવાબ</div>

  <p class="ed16-p2-para">
    આથી હુ ${blankDots(150)} તલાટી કમ મત્રી ${blankDots(85)} ગ્રામ પચાયતે રૂબરૂ ઉપસ્થિતિમા લખાવીએ છીએ કે મારા/અમારા પિતાશ્રી ${blankDots(150)} રહે ${blankDots(75)} તા. ${blankDots(62)} જી. ${blankDots(62)} તા. ${blankDots(62)} ના રોજ અથવા આશરે ${blankDots(38)} વષ ઉપર અવસાન પામેલ છે. અને તેઓ ${blankDots(75)} ગામે ખાતા ન ${blankDots(62)} થી ખેતી/ઘર/વાડાની જમીન ${blankDots(75)} ધારણ કરતા હતા.
  </p>
  <p class="ed16-p2-para" style="margin-bottom:6px;">
    હુ/અમો તેઓના કાયદેસર સીધી લીટીના વારસદારો છીએ. અમારા સિવાય અન્ય કોઈ કાયદેસરના વારસદારો નથી જેની અમો તલાટી કમ મત્રી પાસે રૂબરૂ કબુલાત કરીએ છીએ. સબબ અમારા નામ વારસાઈ પત્રકે દાખલ કરવા અમારો જવાબ છે.
  </p>

  ${heirGridHeader}
  ${heirPairRows}

  <p class="ed16-p2-para" style="margin-top:6px;">
    ઉપરોકત જવાબ અમારા લખાવ્યા મુજબનો સાચો અને બરાબર છે. જે વાચી સમજી સભળાવવામાં આવેલ છે. અનવયે અમોએ સહી અગુઠાનું નિશાન કય.
  </p>
  <div class="ed16-sig-line-full"></div>
  <div class="ed16-sig-line-full"></div>
  <div class="ed16-sig-line-full"></div>

  <div class="ed16-p2-title-2">પચનામુ</div>
  <div class="ed16-panch-hdr">
    <span>અ.ન.</span>
    <span style="flex:0.4;">નામ</span>
    <span>ઉમર</span>
    <span>ધધો</span>
    <span>રહેઠાણ</span>
  </div>
  <div class="ed16-panch-row">(૧)</div>
  <div class="ed16-panch-row">(૨)</div>

  <p class="ed16-p2-para" style="margin-top:8px;">
    આથી અમો ઉપર જણાવેલા પચો તલાટીકમમત્રી શ્રી ${blankDots(120)} ગ્રામ પચાયત તાલુકો ${blankDots(80)} જી ${blankDots(70)} રૂબરૂ હાજર થઈ લખાવીએ છીએ કે અમારા ગામના શ્રી ${blankDots(165)} તા. ${blankDots(68)} ના રોજ અથવા આશરે ${blankDots(42)} વષ ઉપર ગુજરી ગયેલ છે. તેઓ ${blankDots(85)} ગામે ખાતા ન. ${blankDots(70)} થી ખેતી/ઘર/વાડાની જમીન ધરાવતા હતા. તેઓના કાયદેસરના વારસદારો નીચે પ્રમાણે છે.
  </p>

  ${heirGridHeader}
  ${heirPairRows}

  <p class="ed16-p2-para" style="margin-top:8px;">
    ઉપરોકત વારસદારો તથા મરણ પામનારને પણ અમો જાતે ઓળખીએ છીએ. અને તેઓ સિવાય મરનારના કાયદેસરના કોઈ વારસદારો નથી. જેની અમોને જાણ છે.
  </p>
  <p class="ed16-p2-para" style="margin-bottom:8px;">
    ઉપરોકત પચકવાસ અમારા લખાવ્યા મુજબ સાચો તથા બરાબર છે. જે વાચી,સાભળી,સમજી તે મતલબની સહી કરેલ છે.
  </p>
  <div class="ed16-sig-line-half"></div>
  <div class="ed16-sig-line-half"></div>
  <div class="ed16-sig-line-half"></div>

  <div class="ed16-talati-foot">
    <div>તલાટી કમ મત્રી</div>
    <div>${blankDots(120)}ગ્રામ પચાયત</div>
  </div>
</div>
`;
}
