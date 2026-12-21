import { clean, date, esc } from '../../shared/helpers.js';

export default function renderGpPedhinamuPanchrojkam(d = {}) {
  const appDate = date(d.date);
  const affDate = date(d.affidavit_date);

  const dotField = (v, minWidthPx = 85) => {
    const s = clean(v);
    if (s) return `<span class="gp20-dot-val">${esc(s)}</span>`;
    return `<span class="gp20-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const blankDots = (minWidthPx = 120) =>
    `<span class="gp20-dot-blank" style="min-width:${minWidthPx}px"></span>`;

  return `
<style>
  @page { size: A4; margin: 10mm 16mm 9mm 16mm; }
  .gp20-wrap {
    font-size: 9.8pt;
    line-height: 1.48;
    color: #000;
  }
  .gp20-circular {
    font-size: 8.2pt;
    margin: 0 0 6px 0;
  }
  .gp20-hdr {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 10px;
  }
  .gp20-title-col {
    flex: 1;
    text-align: right;
    padding-right: 6px;
  }
  .gp20-title {
    font-size: 13.8pt;
    font-weight: 700;
    line-height: 1.3;
  }
  .gp20-office-col {
    width: 34%;
    font-size: 9.4pt;
    line-height: 1.65;
    overflow-wrap: anywhere;
  }
  .gp20-para {
    text-indent: 42px;
    text-align: left;
    margin: 0 0 10px 0;
    line-height: 1.54;
    overflow-wrap: anywhere;
  }
  .gp20-tree-label {
    text-align: center;
    font-size: 10.2pt;
    margin: 14px 0 3px 0;
  }
  .gp20-tree-box {
    border-top: 1.1px solid #000;
    border-left: 1.1px solid #000;
    border-right: 1.1px solid #000;
    height: 215px;
    margin: 0 2px 14px 2px;
    box-sizing: border-box;
  }
  .gp20-closing {
    text-indent: 42px;
    text-align: left;
    margin: 0 0 3px 0;
    line-height: 1.52;
    overflow-wrap: anywhere;
  }
  .gp20-final {
    text-indent: 42px;
    text-align: left;
    margin: 0 0 10px 0;
    line-height: 1.5;
  }
  .gp20-dot-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .gp20-dot-val {
    font-weight: 700;
    border-bottom: 1.1px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .gp20-sig-block {
    break-inside: avoid;
    margin-top: 8px;
  }
  .gp20-sig-row {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-bottom: 8px;
  }
  .gp20-sig-left {
    width: 44%;
    font-size: 9.4pt;
    line-height: 1.55;
  }
  .gp20-sig-line-row {
    display: flex;
    align-items: baseline;
    gap: 4px;
    margin-top: 2px;
  }
  .gp20-sig-line-full {
    flex: 1;
    border-bottom: 1.1px dotted #000;
    height: 0.95em;
  }
  .gp20-thumb-box {
    width: 82px;
    height: 44px;
    border: 1.2px solid #000;
    border-radius: 7px;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding-top: 4px;
    font-size: 7.4pt;
    flex-shrink: 0;
    box-sizing: border-box;
  }
  .gp20-aadhaar {
    flex: 1;
    display: flex;
    align-items: baseline;
    gap: 5px;
    font-size: 9.4pt;
    white-space: nowrap;
  }
  .gp20-aadhaar-line {
    flex: 1;
    border-bottom: 1.1px dotted #000;
    height: 0.9em;
  }
  .gp20-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 12px;
    line-height: 1.65;
    font-size: 9.6pt;
    break-inside: avoid;
  }
  .gp20-talati {
    padding-right: 78px;
  }
</style>

<!-- PAGE 1 -->
<div class="gp20-wrap">
  <div class="gp20-circular">પરિપત્ર ક્રમાંક-હકપ/૧૦૨૦૧૪/૭૫૬/જ તા:-૧૪/૦૫/૨૦૧૪ના અનુસંધાને...</div>

  <div class="gp20-hdr">
    <div class="gp20-title-col">
      <div class="gp20-title">-: પેઢીઆંબાનું પંચરોજ કામ :-</div>
    </div>
    <div class="gp20-office-col">
      <div>${dotField(d.panchayat_name, 88)}ગ્રામ પંચાયત</div>
      <div>તા.${dotField(d.taluka, 70)} જી.${dotField(d.district, 66)}</div>
      <div>તારીખ:- ${dotField(appDate, 128)}</div>
    </div>
  </div>

  <p class="gp20-para">
    આથી અમો ગામ ${dotField(d.village, 118)}પંચો આગેવાનો આજ રોજ પંચાયત કચેરીએ રૂબરૂ બોલાવતા હાજર થઈ લખાવીએ છીએ કે મોજે ${dotField(d.village, 118)} ગામના સ્વ. રહીશ શ્રી${dotField(d.deceased_name, 195)} જેઓ આશરે${dotField(d.years_since_death, 54)}વર્ષ પહેલા ગુજરી જતાં તેમનાં સિધી લીટીનાં વારસદારો નીચે મુજબના છે.
  </p>

  <div class="gp20-tree-label">સ્વ.</div>
  <div class="gp20-tree-box"></div>

  <p class="gp20-closing">
    ઉપર મુજબનાં કુલ ${dotField(d.heir_serial_from, 44)}થી ${dotField(d.heir_serial_to, 44)}વારસદારો ${dotField(d.deceased_name, 185)} ના સિધી લીટીનાં અને કાયદેસરના વારસદારો છે. આ પેઢીનામામાં અમો પંચોએ કોઈ સાચા વારસદારો છુપાવેલ નથી, કે કોઈ ખોટા વારસદારો દર્શાવેલ નથી. આ સિવાય અન્ય કોઈ વારસદારો નથી જે અમારી જાણ તથા માન્યતા પ્રમાણે બરાબર છે. અમોએ આ પેઢી આંબો સમજી વિચારીને લખાવેલ છે ખોટું બોલવું કે ખોટું લખાવવું એ ગુન્હો બને છે જે અમો પંચોને ખબર છે, તેમ જઆ પેઢીનામાં પરત્ત્વે ભવિષ્યમાં કોઈ વાદ-વિવાદ, કોર્ટ કચેરી તથા પોલીસ કેસ અંગેની કોઈ કાર્યવાહી કરવાની ઉભી થાયતો તે અંગેની સંપૂર્ણ જવાબદારી આ પેઢીનામુ લખાવનાર અમો પંચોની રહેશે. અરજદારશ્રીના સોગંદનામાંથી વકીલશ્રી ${dotField(d.affidavit_advocate_name, 165)}ની રૂબરૂમાં સી.નં.${dotField(d.affidavit_serial_no, 72)} બુકનં.${dotField(d.affidavit_book_no, 44)}પેજનં.${dotField(d.affidavit_page_no, 44)} થી તા:-${dotField(affDate, 86)}ના રોજ કરેલ કબુલાત પ્રમાણે આ પેઢી આંબો બરાબર છે.
  </p>
  <p class="gp20-final">
    આમ અમો પંચો સમજી વિચારીને, કોઈના પણ દબાણ વગર તેમજ સમજણ પૂર્વક લખાવી આ નીચે અમારી સહીઓ કરી આપીએ છીએ.
  </p>

  <div class="gp20-sig-block">
    <div class="gp20-sig-row">
      <div class="gp20-sig-left">
        <div><strong>-: અરજદારની સહી :-</strong></div>
        <div class="gp20-sig-line-row"><span class="gp20-sig-line-full"></span></div>
      </div>
      <div class="gp20-thumb-box">ડા.હા.અં.નિશાન</div>
      <div class="gp20-aadhaar"><span>આધાર નં.</span><span class="gp20-aadhaar-line"></span></div>
    </div>

    <div class="gp20-sig-row">
      <div class="gp20-sig-left">
        <div><strong>-: પંચોની સહી :-</strong></div>
        <div class="gp20-sig-line-row"><span>(૧)</span><span class="gp20-sig-line-full"></span></div>
      </div>
      <div class="gp20-thumb-box">ડા.હા.અં.નિશાન</div>
      <div class="gp20-aadhaar"><span>આધાર નં.</span><span class="gp20-aadhaar-line"></span></div>
    </div>

    <div class="gp20-sig-row">
      <div class="gp20-sig-left">
        <div class="gp20-sig-line-row"><span>(૨)</span><span class="gp20-sig-line-full"></span></div>
      </div>
      <div class="gp20-thumb-box">ડા.હા.અં.નિશાન</div>
      <div class="gp20-aadhaar"><span>આધાર નં.</span><span class="gp20-aadhaar-line"></span></div>
    </div>
  </div>

  <div class="gp20-foot">
    <div>
      <div>સ્થળ:-</div>
      <div>તારીખ:-</div>
    </div>
    <div class="gp20-talati">તલાટી-કમ-મંત્રી</div>
  </div>
</div>
`;
}
