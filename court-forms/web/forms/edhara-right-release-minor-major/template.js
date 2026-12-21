import { clean, date, esc } from '../../shared/helpers.js';

export default function renderEdharaRightReleaseMinorMajor(d = {}) {
  const appDate = date(d.date);

  const dotField = (v, minWidthPx = 95) => {
    const s = clean(v);
    if (s) return `<span class="ed18-dot-val">${esc(s)}</span>`;
    return `<span class="ed18-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const blankDots = (minWidthPx = 95) =>
    `<span class="ed18-dot-blank" style="min-width:${minWidthPx}px"></span>`;

  const spaceField = (v, minWidthPx = 36) => {
    const s = clean(v);
    if (s) return `<span class="ed18-space-val">${esc(s)}</span>`;
    return `<span class="ed18-space-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const cellVal = (v) => {
    const s = clean(v);
    return s ? `<span class="ed18-cell-val">${esc(s)}</span>` : '';
  };

  const existingRows = [1, 2, 3, 4, 5]
    .map(
      (n) => `
      <tr>
        <td class="ed18-c-num"></td>
        <td>${cellVal(d[`existing_h${n}_name`])}</td>
        <td class="ed18-c-center">${cellVal(d[`existing_h${n}_khata_no`])}</td>
        <td class="ed18-c-center">${cellVal(d[`existing_h${n}_block_no`])}</td>
        <td class="ed18-c-center">${cellVal(d[`existing_h${n}_area`])}</td>
      </tr>`,
    )
    .join('');

  return `
<style>
  @page { size: A4; margin: 12mm 16mm 10mm 16mm; }
  .ed18-p1 {
    font-size: 10pt;
    line-height: 1.5;
    color: #000;
  }
  .ed18-title {
    text-align: center;
    font-size: 12pt;
    font-weight: 700;
    margin: 0 0 14px 0;
  }
  .ed18-top-right {
    margin-left: 56%;
    margin-bottom: 4px;
    line-height: 1.55;
    overflow-wrap: anywhere;
  }
  .ed18-to {
    margin: 0 0 14px 0;
    line-height: 1.52;
    overflow-wrap: anywhere;
  }
  .ed18-subject {
    text-align: center;
    font-weight: 700;
    margin: 8px 0 12px 0;
    font-size: 10.2pt;
  }
  .ed18-body {
    text-indent: 52px;
    text-align: left;
    margin: 0 0 14px 0;
    line-height: 1.58;
    overflow-wrap: anywhere;
  }
  .ed18-dot-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .ed18-dot-val {
    font-weight: 700;
    border-bottom: 1.1px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .ed18-space-blank {
    display: inline-block;
    min-height: 0.9em;
  }
  .ed18-space-val {
    font-weight: 700;
    border-bottom: 1.1px dotted #000;
    padding: 0 5px;
    overflow-wrap: anywhere;
  }
  .ed18-tbl-cap {
    margin: 4px 0 3px 0;
    font-size: 9.8pt;
  }
  .ed18-tbl {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin-bottom: 12px;
    font-size: 9.4pt;
  }
  .ed18-tbl th,
  .ed18-tbl td {
    border: 1px solid #000;
    padding: 3px 5px;
    vertical-align: top;
    overflow-wrap: anywhere;
    line-height: 1.35;
  }
  .ed18-tbl th {
    text-align: center;
    font-weight: 700;
    padding: 4px 4px;
  }
  .ed18-tbl tbody tr {
    height: 22px;
  }
  .ed18-c-num {
    text-align: center;
  }
  .ed18-c-center {
    text-align: center;
  }
  .ed18-cell-val {
    font-weight: 700;
  }
  .ed18-clause {
    margin: 0 0 6px 0;
    line-height: 1.56;
    overflow-wrap: anywhere;
  }
  .ed18-foot-p1 {
    margin-top: 48px;
    break-inside: avoid;
  }
  .ed18-sig-p1 {
    text-align: right;
    margin: 0 0 4px 0;
    white-space: nowrap;
  }
  .ed18-encl {
    line-height: 1.56;
  }
  /* PAGE 2 */
  .ed18-p2 {
    font-size: 9.8pt;
    line-height: 1.5;
    color: #000;
  }
  .ed18-p2-title {
    text-align: center;
    font-size: 13.5pt;
    font-weight: 700;
    margin: 0 0 18px 0;
  }
  .ed18-p2-title-2 {
    text-align: center;
    font-size: 13.5pt;
    font-weight: 700;
    margin: 26px 0 8px 0;
  }
  .ed18-p2-para {
    text-indent: 84px;
    text-align: left;
    margin: 0 0 4px 0;
    line-height: 1.62;
  }
  .ed18-p2-para-2 {
    text-indent: 84px;
    text-align: left;
    margin: 10px 0 14px 0;
    line-height: 1.62;
  }
  .ed18-p2-para-tight {
    text-indent: 84px;
    text-align: left;
    margin: 0 0 2px 0;
    line-height: 1.58;
  }
  .ed18-sig-line-full {
    border-bottom: 1.1px dotted #000;
    height: 19px;
    width: 100%;
    margin-bottom: 2px;
  }
  .ed18-panch-hdr {
    display: flex;
    justify-content: space-between;
    font-size: 9.6pt;
    margin: 4px 0 70px 0;
    padding-right: 16px;
  }
  .ed18-panch-sig {
    margin-top: 6px;
    line-height: 1.85;
    break-inside: avoid;
  }
  .ed18-p2-bottom {
    margin-top: 14px;
    line-height: 1.75;
    break-inside: avoid;
  }
  .ed18-talati-lbl {
    text-align: center;
    padding-left: 110px;
    margin-top: 4px;
  }
</style>

<!-- PAGE 1 -->
<div class="ed18-p1">
  <div class="ed18-title">હકક કમી/ સગીર પુખ્તની હકકપત્રકે નોધ દાખલ કરવાની અરજીનો નમુનો</div>

  <div class="ed18-top-right">
    <div>અરજદારનુ નામ:–${dotField(d.name, 145)}</div>
    <div>સરનામુ:–${dotField(d.current_address, 180)}</div>
    <div>તાલુકો${dotField(d.taluka, 188)}</div>
    <div>જલ્લો.${dotField(d.district, 190)}</div>
    <div>તારીખ:–${dotField(appDate, 182)}</div>
    <div>મો.ન.${dotField(d.mobile, 192)}</div>
  </div>

  <div class="ed18-to">
    પ્રતિ શ્રી,<br>
    મામલતદારશ્રી,<br>
    ઈ–ધારા કેન્દ્ર,<br>
    ${dotField(d.edhara_centre_place, 128)}
  </div>

  <div class="ed18-subject">વિષય:– હકકપત્રકે નોધ દાખલ કરવા અગે.</div>

  <p class="ed18-body">
    જયભારત સાથે અમો ઉપર જણાવેલ અરજદારની ${dotField(d.taluka, 108)} તાલુકાના મોજે ${dotField(d.village, 102)} ગામની નીચેની વિગતોની ખેતીની જમીનમા હકકમા ફેરફાર થતો હોય તે અગે ગામ નમુના ન.૬ હકકપત્રકે ફેરફાર નોધ દાખલ કરવા અમારી માગણી છે.
  </p>

  <div class="ed18-tbl-cap">હાલના ખાતેદારની વિગત:</div>
  <table class="ed18-tbl">
    <colgroup>
      <col style="width:6%;">
      <col style="width:41%;">
      <col style="width:16%;">
      <col style="width:16%;">
      <col style="width:21%;">
    </colgroup>
    <thead>
      <tr>
        <th>ક્રમ</th>
        <th>નામ</th>
        <th>ખાતા ન.</th>
        <th>બલોક ન.</th>
        <th>ક્ષેત્રફળ</th>
      </tr>
    </thead>
    <tbody>
      ${existingRows}
    </tbody>
  </table>

  <p class="ed18-clause">
    (૧) ઉકત નામ પૈકી ક્રમ ન ${spaceField(d.relinquishing_serial_no, 36)} એ આ જમીનમા તેમનો હકક હિસ્સા ઉઠાવી લીધેલ હોઈ,જેથી તેઓના નામ હકકપત્રકેથી કમી કરવા વિનતી છે.
  </p>
  <p class="ed18-clause">
    (૨) ઉકત નામ પૈકી ક્રમ ન ${spaceField(d.minor_serial_no, 36)} સગીર વયના હોવાથી તેમના વાલી તરીકે${dotField(d.guardian_name, 195)}નુ નામ હતુ પરતુ હવે સગીર પુખ્ત વયના થયેલ હોઈ વાલી તરીકનુ નામ આ ખાતામાથી કમી કરવા વિનતી છે.
  </p>

  <div class="ed18-foot-p1">
    <div class="ed18-sig-p1">અરજદારની સહી${blankDots(195)}</div>
    <div class="ed18-encl">
      <div><strong>બિડાણ:–</strong></div>
      <div>(૧)ગામ નમુના ન.૭ તથા ૮અ</div>
      <div>(૨)જવાબ,પચનામુ,સોગદનામુ,</div>
      <div>(૩)ચટણી કાર્ડ,જન્મદાખલો.</div>
    </div>
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="ed18-p2">
  <div class="ed18-p2-title">અરજદારનો રૂબરૂ જવાબ</div>

  <p class="ed18-p2-para">
    હ શ્રી ${blankDots(335)} નીચે સહી કરનાર રહેવાસી ${blankDots(125)}તા.${blankDots(95)}ના રોજ ${blankDots(112)} તલાટી કમ મત્રીના રૂબરૂ હાજર થઈ પુછતા લખાવવુ છુ કે
  </p>
  <p class="ed18-p2-para">
    મોજે ${blankDots(118)} તા.${blankDots(100)}ના ખાતા ન.${blankDots(92)} સર્વે/બ્લોક ન.${blankDots(102)} ક્ષેત્રફળ ${blankDots(110)} વાળી જમીન હાલ રેકર્ડમા વારસાઈ હકકથી અમારા નામ ચાલે છે. પરતુ મે સદરહ જમીન માથી રાજીખુશીથી મારો પોતાનો હકક હિસ્સો (૧) ${blankDots(205)} ની તરફેણમા ઉઠાવી લીધેલ છે.જે અમારા વાલીવારસદારોને કબુલ મજુર છે.તેમા મારો કોઈપણ જાતનો વાધો નથી.જેથી રેકર્ડમાથી મારૂ નામ કમી કરવા મારો જવાબ છે.
  </p>
  <p class="ed18-p2-para-2">
    ઉપર મુજબનો જવાબ મારા લખાવ્યા મુજબ બરાબર અને સાચો છે.અને મે વાચી,વીચારી,સમજી,સાભળી જાતે નિર્ણયથી મારો હકકહિસ્સો ઉપર જણાવેલ જમીનમાથી જતો કરૂ છુ.
  </p>

  <div class="ed18-sig-line-full"></div>
  <div class="ed18-sig-line-full"></div>
  <div class="ed18-sig-line-full"></div>
  <div class="ed18-sig-line-full"></div>

  <div class="ed18-p2-title-2">પચનામુ</div>

  <div class="ed18-panch-hdr">
    <span>ક્રમ</span>
    <span style="flex:0.45;">નામ</span>
    <span>ઉ.વ</span>
    <span>ધધો</span>
    <span>રહેવાસી</span>
  </div>

  <p class="ed18-p2-para-tight">
    આથી અમો ઉપર જણાવેલ નામો વાળા પચો આજરોજ તલાટી કમ મત્રી રૂબરૂ પચાયત કચેરીએ હાજર થઈ પુછવાથી લખાવીએ છીએ કે
  </p>
  <p class="ed18-p2-para-tight">
    મોજે ${blankDots(102)} તા.${blankDots(88)} ના ખાતા ન.${blankDots(82)},બ્લોક ન.${blankDots(88)} ક્ષેત્રફળ ${blankDots(92)} વાળી જમીન માલીક શ્રી.${blankDots(185)}એ અમારી રૂબરૂમા તેમનો પ્રત્યક્ષ કબજો હકકહિસ્સો અને લાગભાગ વગર (૧) ${blankDots(165)} ની તરફેણમા ઉઠાવી લીધેલ છે.જે અમારા પચોના લખાવ્યા,જાણ્યા અને માનવા પ્રમાણે બરાબર છે.અને અમોને તેની જાણ છે.
  </p>
  <p class="ed18-p2-para-tight">
    ઉપર મુજબનો પચનામુ અમારા પચોના લખાવ્યા મુજબ બરાબર અને સાચો છે.અને અમાએ વાચી,વીચારી,સમજી,સાભળી જાતે નિર્ણયથી અમોએ ઉપર જણાવેલજમીનમાથી અરજદારજતો કરે છે જે અમારી રૂબરૂ કબુલ કરેલ છે જેથી અમોએ નીચે સહીઓ કરેલ છે.
  </p>

  <div class="ed18-panch-sig">
    <div><strong>પચોની સહી:–</strong></div>
    <div style="margin-top:12px;">(૧)${blankDots(195)}</div>
    <div>(૨)${blankDots(195)}</div>
  </div>

  <div class="ed18-p2-bottom">
    <div>તારીખ:–</div>
    <div>સ્થળ:–</div>
    <div class="ed18-talati-lbl">તલાટી કમ મત્રી</div>
  </div>
</div>
`;
}
