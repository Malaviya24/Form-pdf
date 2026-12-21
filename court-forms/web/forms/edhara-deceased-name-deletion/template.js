import { clean, date, esc } from '../../shared/helpers.js';

export default function renderEdharaDeceasedNameDeletion(d = {}) {
  const appDate = date(d.date);
  const deathDate = date(d.date_of_death);

  const dotField = (v, minWidthPx = 95) => {
    const s = clean(v);
    if (s) return `<span class="ed17-dot-val">${esc(s)}</span>`;
    return `<span class="ed17-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const blankDots = (minWidthPx = 95) =>
    `<span class="ed17-dot-blank" style="min-width:${minWidthPx}px"></span>`;

  const cellVal = (v) => {
    const s = clean(v);
    return s ? `<span class="ed17-cell-val">${esc(s)}</span>` : '';
  };

  const gu6 = ['૧', '૨', '૩', '૪', '૫', '૬'];
  const existingRows = [1, 2, 3, 4, 5, 6]
    .map((n) => {
      const merged =
        n === 1
          ? `
        <td rowspan="6" class="ed17-c-center ed17-c-mid">${cellVal(d.existing_h1_khata_no)}</td>
        <td rowspan="6" class="ed17-c-center ed17-c-mid">${cellVal(d.existing_h1_block_no)}</td>
        <td rowspan="6" class="ed17-c-center ed17-c-mid">${cellVal(d.existing_h1_area)}</td>`
          : '';
      return `
      <tr>
        <td class="ed17-c-num">${gu6[n - 1]}</td>
        <td>${cellVal(d[`existing_h${n}_name`])}</td>${merged}
      </tr>`;
    })
    .join('');

  const addrVal = clean(d.current_address);
  const addrHtml = addrVal
    ? `સરનામુ. <span class="ed17-dot-val">${esc(addrVal)}</span>`
    : `સરનામુ.<span class="ed17-dot-blank" style="min-width:155px"></span><br><span class="ed17-dot-blank" style="min-width:205px"></span><br><span class="ed17-dot-blank" style="min-width:205px"></span>`;

  return `
<style>
  @page { size: A4; margin: 11mm 15mm 10mm 15mm; }
  .ed17-p1 {
    font-size: 9.8pt;
    line-height: 1.5;
    color: #000;
  }
  .ed17-title {
    text-align: center;
    font-size: 11.4pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 0 0 8px 0;
  }
  .ed17-top-right {
    margin-left: 60%;
    margin-bottom: 6px;
    line-height: 1.58;
    overflow-wrap: anywhere;
  }
  .ed17-to {
    margin: 0 0 12px 0;
    line-height: 1.52;
    overflow-wrap: anywhere;
  }
  .ed17-to-indent {
    padding-left: 42px;
  }
  .ed17-subject {
    text-align: center;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 8px 0 6px 0;
    font-size: 10pt;
  }
  .ed17-body {
    text-indent: 58px;
    text-align: left;
    margin: 0 0 8px 0;
    line-height: 1.58;
    overflow-wrap: anywhere;
  }
  .ed17-body-2 {
    text-indent: 58px;
    text-align: left;
    margin: 14px 0 4px 0;
    line-height: 1.58;
    overflow-wrap: anywhere;
  }
  .ed17-dot-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .ed17-dot-val {
    font-weight: 700;
    border-bottom: 1.1px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .ed17-tbl-cap {
    margin: 4px 0 2px 0;
    font-size: 9.6pt;
  }
  .ed17-tbl {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin-bottom: 8px;
    font-size: 9.2pt;
  }
  .ed17-tbl th,
  .ed17-tbl td {
    border: 1px solid #000;
    padding: 3px 5px;
    vertical-align: top;
    overflow-wrap: anywhere;
    line-height: 1.35;
  }
  .ed17-tbl th {
    text-align: center;
    font-weight: 700;
    padding: 4px 4px;
  }
  .ed17-tbl tbody tr {
    height: 22px;
  }
  .ed17-tbl-2 tbody tr {
    height: 27px;
  }
  .ed17-c-num {
    text-align: center;
  }
  .ed17-c-center {
    text-align: center;
  }
  .ed17-c-mid {
    vertical-align: middle !important;
  }
  .ed17-cell-val {
    font-weight: 700;
  }
  .ed17-foot-p1 {
    margin-top: 18px;
    break-inside: avoid;
  }
  .ed17-sig-p1 {
    text-align: right;
    margin: 22px 0 4px 0;
    white-space: nowrap;
  }
  .ed17-encl {
    line-height: 1.56;
  }
  .ed17-encl-list {
    padding-left: 16px;
  }
  /* PAGE 2 */
  .ed17-p2 {
    font-size: 9.4pt;
    line-height: 1.52;
    color: #000;
  }
  .ed17-p2-title {
    text-align: center;
    font-size: 12.6pt;
    font-weight: 700;
    margin: 0 0 14px 0;
  }
  .ed17-p2-title-2 {
    text-align: center;
    font-size: 12.6pt;
    font-weight: 700;
    margin: 24px 0 12px 0;
  }
  .ed17-p2-para {
    text-indent: 42px;
    text-align: left;
    margin: 0 0 4px 0;
    line-height: 1.62;
  }
  .ed17-p2-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-top: 10px;
    gap: 24px;
    break-inside: avoid;
  }
  .ed17-p2-place-date {
    line-height: 1.7;
  }
  .ed17-p2-sig-col {
    width: 42%;
  }
  .ed17-p2-sig-line {
    border-bottom: 1.1px dotted #000;
    height: 18px;
    margin-bottom: 4px;
  }
  .ed17-panch-hdr {
    display: flex;
    gap: 10px;
    font-size: 9.2pt;
    margin: 0 0 4px 0;
    padding-right: 110px;
  }
  .ed17-panch-row {
    line-height: 1.9;
    margin-bottom: 2px;
  }
  .ed17-talati-foot {
    margin-top: 26px;
    text-align: center;
    line-height: 1.9;
    break-inside: avoid;
  }
</style>

<!-- PAGE 1 -->
<div class="ed17-p1">
  <div class="ed17-title">ગુજરનારનુ નામ કમી કરવાની હકકપત્રકે નોધ દાખલ કરવાની અરજીની નમુનો</div>

  <div class="ed17-top-right">
    <div>નામ: ${dotField(d.name, 165)}</div>
    <div>${addrHtml}</div>
    <div>તારીખ: ${dotField(appDate, 160)}</div>
    <div>મો: ${dotField(d.mobile, 178)}</div>
  </div>

  <div class="ed17-to">
    <div>પ્રતિ શ્રી,</div>
    <div class="ed17-to-indent">
      મામલતદાર,<br>
      ઈ–ધારા કેન્દ્ર મામલતદાર કચેરી,<br>
      ${dotField(d.edhara_centre_place, 95)}.
    </div>
  </div>

  <div class="ed17-subject">વિષય:– હકકપત્રકે નોધ દાખલ કરવા અગ</div>

  <p class="ed17-body">
    જય ભારત સાથે અમો જણાવેલ અરજદારની ${dotField(d.taluka, 112)} તાલુકાના મોજે ${dotField(d.village, 105)} ગામની નીચેની વિગતોની ખેતીની જમીનના હકકમા ફેરફાર થતો હોય તે અગે ગામ નમુના ન.૬ હકકપત્રકે ફેરફાર નોધ દાખલ કરવાની અમારી માગણી છે.
  </p>

  <div class="ed17-tbl-cap">હાલના ૮અ પ્રમાણેના ખાતેદારની વિગત નીચે મુજબ</div>
  <table class="ed17-tbl">
    <colgroup>
      <col style="width:5%;">
      <col style="width:39%;">
      <col style="width:12%;">
      <col style="width:18%;">
      <col style="width:26%;">
    </colgroup>
    <thead>
      <tr>
        <th>ક્રમ</th>
        <th>નામ</th>
        <th>ખાતા ન</th>
        <th>બ્લોક ન/સરવે ન</th>
        <th>ક્ષેત્રફળ<br>હે.આર.ચો.મી</th>
      </tr>
    </thead>
    <tbody>
      ${existingRows}
    </tbody>
  </table>

  <p class="ed17-body-2">
    ઉપરોકત નામ પૈકી ક્રમ ન ${dotField(d.deceased_serial_no, 72)} વાળા અરજદાર ${dotField(deathDate, 108)} રોજ ગુજરી ગયેલ છે. પરતુ આ અગાઉ અમારા પિતા શ્રી ${dotField(d.earlier_deceased_father_name, 165)} ન અવસાન થતા અમારા વારસદારોના નામ દાખલ થઈ ગયેલ હોઈ નીચે જણાવેલ ગુજરનારનુ નામ કમી કરવાના થાય છે. તેની વિગત નીચે મુજબ છે.
  </p>

  <table class="ed17-tbl ed17-tbl-2">
    <colgroup>
      <col style="width:5%;">
      <col style="width:39%;">
      <col style="width:12%;">
      <col style="width:18%;">
      <col style="width:26%;">
    </colgroup>
    <thead>
      <tr>
        <th>ક્રમ</th>
        <th>નામ</th>
        <th>ખાતા ન</th>
        <th>બ્લોક ન/સરવે ન</th>
        <th>ક્ષેત્રફળ<br>હે.આર.ચો.મી</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="ed17-c-num">૧</td>
        <td>${cellVal(d.del_name)}</td>
        <td class="ed17-c-center">${cellVal(d.del_khata_no)}</td>
        <td class="ed17-c-center">${cellVal(d.del_block_no)}</td>
        <td class="ed17-c-center">${cellVal(d.del_area)}</td>
      </tr>
      <tr>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
      </tr>
      <tr>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
      </tr>
    </tbody>
  </table>

  <div class="ed17-foot-p1">
    <div>આ હકકપત્રકની નોધ ફેરફાર માટે નીચે જણાવ્યા મુજબના આધારો રજુ કરુ છુ.</div>
    <div class="ed17-sig-p1">અરજદારની સહી${blankDots(195)}</div>
    <div class="ed17-encl">
      <div>બિડાણ:–</div>
      <div class="ed17-encl-list">
        <div>૧.ગામનમુના ન.૭ તથા ૮અ</div>
        <div>૨.અરજી,જવાબ,પચનામુ(તલાટીકમમત્રી રૂબરૂ)</div>
        <div>૩.મરણનો દાખલો તથા પેઢીનામુ</div>
        <div>૪.સોગદનામુ</div>
      </div>
    </div>
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="ed17-p2">
  <div class="ed17-p2-title">અરજદારનો રૂબરૂ જવાબ</div>

  <p class="ed17-p2-para">
    આથી હુ નીચે સહી કરનાર શ્રી ${dotField(d.name, 160)} રહે. ${dotField(d.village, 112)} તા.${dotField(d.taluka, 88)}તે આજ રોજ ${blankDots(112)} ને તલાટી કમ મત્રી ${blankDots(105)} ગ્રામ પચાયત તા.${dotField(d.taluka, 88)} કચેરીમા હાજર થઈ પુછવાથી લખાવીએ છીએ કે
  </p>
  <p class="ed17-p2-para">
    મોજે ${dotField(d.village, 105)} તા.${dotField(d.taluka, 88)} ખાતા ન. ${dotField(d.existing_h1_khata_no, 75)} મા આવેલ બ્લોક ન.${dotField(d.existing_h1_block_no, 105)}વાળી ખેતીની જમીનનો અમારા ૧.${dotField(d.existing_h1_name, 195)} વિગેરે ના સયુકત નામ ચાલે છે. અગાઉ અમારા પિતાશ્રી ${dotField(d.earlier_deceased_father_name, 185)} ગુજરી જતા તા.${blankDots(92)}ના રોજ નોધ નંબર.${blankDots(88)}થી વારસાઈ કરતા ઉપર જણાવેલા અનુક્રમે નંબર ${blankDots(38)}થી ${blankDots(38)} વાળા વારસદારોના નામો વારસાઈ રૂહે દાખલ થઈ ગયેલ છે. જેથી અમારા મર્હુમ માતાશ્રી ${dotField(d.del_name, 180)} નુ નામ બ્લોક નંબર ${dotField(d.del_block_no, 110)} વાળી જમીનમાથી નામ કમી કરવા મારો જવાબ છે.
  </p>
  <p class="ed17-p2-para">
    ઉપર મુજબનો જવાબ અમારા વારસદારોના લખાવ્યા મુજબનો લખેલ હોવાથી જે અમોએ વાચી,વચાવી અને સમજીને આ નીચે સહીઓ કરેલ છે. જે અમો તથા અમારા વશ–વારસોને કબુલ મજુર છે.
  </p>

  <div class="ed17-p2-foot">
    <div class="ed17-p2-place-date">
      <div>સ્થળ:</div>
      <div>તારીખ:</div>
    </div>
    <div class="ed17-p2-sig-col">
      <div class="ed17-p2-sig-line"></div>
      <div class="ed17-p2-sig-line"></div>
      <div class="ed17-p2-sig-line"></div>
    </div>
  </div>

  <div class="ed17-p2-title-2">પચનામુ</div>

  <div class="ed17-panch-hdr">
    <span style="width:42px;">અ.ન.</span>
    <span style="flex:1;">નામ</span>
    <span style="width:48px;">ઉમર</span>
    <span style="width:48px;">ધધો</span>
    <span style="width:68px;">રહેઠાણ</span>
  </div>
  <div class="ed17-panch-row">(૧)</div>
  <div class="ed17-panch-row">(૨)</div>

  <p class="ed17-p2-para" style="margin-top:10px;">
    આથી અમો ઉપર જણાવેલા પચો તલાટીકમમત્રી શ્રી ${blankDots(120)}ગ્રામ પચાયત તાલુકો.${dotField(d.taluka, 88)}જી ${blankDots(92)} રૂબરૂ હાજર થઈ લખાવીએ છીએ કે
  </p>
  <p class="ed17-p2-para">
    મોજે ${dotField(d.village, 105)} તા.${dotField(d.taluka, 88)} ખાતા ન. ${dotField(d.existing_h1_khata_no, 75)} મા આવેલ બ્લોક ન.${dotField(d.existing_h1_block_no, 105)}વાળી ખેતીની જમીન ૧.${dotField(d.existing_h1_name, 195)} વિગેરે ના સયુકત નામ ચાલે છે. અગાઉ તેમના પિતાશ્રી ${dotField(d.earlier_deceased_father_name, 185)} ગુજરી જતા તા.${blankDots(92)}ના રોજ નોધ નંબર.${blankDots(88)}થી વારસાઈ કરતા ઉપર જણાવેલા અનુક્રમે નંબર ${blankDots(38)}થી ${blankDots(38)} વાળા વારસદારોના નામો વારસાઈ રૂહે દાખલ થઈ ગયેલ છે. જેથી તેમના મર્હુમ માતાશ્રી.${dotField(d.del_name, 170)} નુ નામ બ્લોક નંબર ${dotField(d.del_block_no, 110)} વાળી જમીનમાથી નામ કમી કરવા પચનામુ કરેલ છે
  </p>
  <p class="ed17-p2-para">
    ઉપરોકત પચકવાસ અમારા લખાવ્યા મુજબ સાચો તથા બરાબર છે. જે વાચી,સાભળી,સમજી તે મતલબની સહી કરેલ છે.
  </p>

  <div class="ed17-p2-foot" style="margin-top:14px;">
    <div class="ed17-p2-place-date">
      <div>સ્થળ:</div>
      <div>તારીખ:</div>
    </div>
    <div class="ed17-p2-sig-col">
      <div class="ed17-p2-sig-line"></div>
      <div class="ed17-p2-sig-line"></div>
      <div class="ed17-p2-sig-line"></div>
    </div>
  </div>

  <div class="ed17-talati-foot">
    <div>તલાટી કમ મત્રી</div>
    <div>${blankDots(112)}ગ્રામ પચાયત</div>
  </div>
</div>
`;
}
