import { clean, esc } from '../../shared/helpers.js';

const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
const EN_TO_GU = (s) => String(s ?? '').replace(/\d/g, (ch) => GU_DIGITS[Number(ch)]);

function formatDateGu(v) {
  const s = clean(v);
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-');
    return EN_TO_GU(`${d}/${m}/${y}`);
  }
  return EN_TO_GU(s);
}

export default function renderSchoolGrCorrectionApp(d = {}) {
  const schoolName = clean(d.school_name);
  const district = clean(d.district);
  const taluka = clean(d.taluka);
  const name = clean(d.name);
  const address = clean(d.current_address);
  const relation = clean(d.relation_with_student);
  const appDate = formatDateGu(d.date);
  const studentName = clean(d.student_name);
  const birthPlace = clean(d.student_birth_place);
  const std = EN_TO_GU(clean(d.student_std));
  const division = clean(d.student_division);
  const firstAdm = clean(d.first_admission_details);
  const reqDob = formatDateGu(d.requested_dob);
  const grDob = formatDateGu(d.current_gr_dob);
  const corrected = clean(d.corrected_details);
  const reason = clean(d.correction_reason);
  const otherProof = clean(d.other_proof);
  const oldEntry = clean(d.affidavit_old_entry);
  const newEntry = clean(d.affidavit_new_entry);

  const dot = (v, minW = 70) =>
    clean(v)
      ? `<span class="sg-dot-val">${esc(v)}</span>`
      : `<span class="sg-dot-blank" style="min-width:${minW}px"></span>`;

  const stdDivText = std || division ? `ધોરણ ${std || '___'} &nbsp; વર્ગ ${esc(division) || '___'}` : '';

  const p2Checklist = [
    ['૧.', 'સોગંદનામું :', 'સામેલ છે.'],
    ['૨.', 'નિયત અરજીપત્રક :', 'સામેલ છે.'],
    ['૩.', 'જન્મ તારીખનો દાખલો :', 'સામેલ છે.'],
    ['૪.', 'જાહેર પરીક્ષા પાસ ન કર્યાનો દાખલો :', 'સામેલ છે.'],
  ];

  return `
<style>
  @page { size: A4 portrait; margin: 12mm 13mm 11mm 13mm; }
  .sg-page {
    font-size: 9.8pt;
    line-height: 1.5;
    color: #000;
    page-break-after: always;
    break-after: page;
  }
  .sg-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .sg-title {
    text-align: center;
    font-size: 13.5pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 0 0 10px 0;
    line-height: 1.35;
  }
  .sg-subtitle {
    text-align: center;
    font-size: 11.2pt;
    font-weight: 700;
    margin: -4px 0 14px 0;
  }
  .sg-school-bar {
    display: flex;
    gap: 12px;
    align-items: baseline;
    font-size: 9.6pt;
    font-weight: 700;
    margin: 0 0 10px 0;
  }
  .sg-school-item {
    display: flex;
    align-items: baseline;
    gap: 5px;
    min-width: 0;
  }
  .sg-school-fill {
    flex: 1;
    border-bottom: 1px dotted #000;
    font-weight: 700;
    text-align: center;
    min-height: 1.15em;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .sg-tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 9.3pt;
    margin: 0 0 14px 0;
  }
  .sg-tbl td, .sg-tbl th {
    border: 1px solid #000;
    padding: 5px 8px;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  .sg-tc { text-align: center; }
  .sg-bold { font-weight: 700; }
  .sg-dot-val {
    font-weight: 700;
    border-bottom: 1.1px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .sg-dot-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.92em;
    vertical-align: baseline;
  }
  .sg-line-row {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-bottom: 8px;
    font-size: 9.8pt;
  }
  .sg-line-lbl { white-space: nowrap; flex-shrink: 0; font-weight: 700; }
  .sg-line-fill {
    flex: 1;
    border-bottom: 1px dotted #000;
    min-height: 1.15em;
    padding: 0 4px;
  }
  .sg-sig-right {
    width: 255px;
    margin-left: auto;
    text-align: center;
    break-inside: avoid;
  }
  .sg-sig-line {
    border-top: 1px solid #000;
    padding-top: 4px;
    font-weight: 700;
    font-size: 9.6pt;
    overflow-wrap: anywhere;
  }
  .sg-note {
    font-size: 9.2pt;
    line-height: 1.52;
    display: flex;
    gap: 6px;
    margin-top: 6px;
  }
  .sg-note-lbl { font-weight: 700; white-space: nowrap; flex-shrink: 0; }
  .sg-body {
    text-indent: 38px;
    text-align: left;
    line-height: 1.9;
    font-size: 10.2pt;
    margin: 12px 0;
    overflow-wrap: anywhere;
  }
  .sg-aff-tbl {
    width: 100%;
    border-collapse: collapse;
    margin: 14px 0 14px 0;
    font-size: 9.8pt;
  }
  .sg-aff-tbl th, .sg-aff-tbl td {
    border: 1px solid #000;
    padding: 7px 10px;
    vertical-align: top;
    text-align: left;
    overflow-wrap: anywhere;
  }
  .sg-aff-dot td {
    border-top: 1px dotted #000;
    border-bottom: 1px dotted #000;
    height: 28px;
  }
  .sg-aff-dot-last td {
    border-top: 1px dotted #000;
    border-bottom: 1px solid #000;
    height: 28px;
  }
  .sg-photo-box {
    width: 35mm;
    height: 45mm;
    border: 1.2px solid #000;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10.5pt;
    flex-shrink: 0;
  }
  .sg-item-list {
    margin: 12px 0;
    padding-left: 0;
    list-style: none;
    line-height: 1.9;
    font-size: 10pt;
  }
  .sg-item-list li {
    display: flex;
    gap: 8px;
    margin-bottom: 5px;
    align-items: baseline;
  }
</style>

<!-- PAGE 1: MAIN APPLICATION FORM -->
<div class="sg-page">
  <div class="sg-title">જન્મતારીખ/નામ/અટક/જાતિ વિ. બદલવા માટે વિદ્યાર્થીએ ભરવાનું ફોર્મ</div>

  <div class="sg-school-bar">
    <div class="sg-school-item" style="flex:2.1;">
      <span style="white-space:nowrap;">હાઈસ્કૂલ / શાળાનું નામ :</span>
      <span class="sg-school-fill">${esc(schoolName)}</span>
    </div>
    <div class="sg-school-item" style="flex:1;">
      <span style="white-space:nowrap;">તાલુકો :</span>
      <span class="sg-school-fill">${esc(taluka)}</span>
    </div>
    <div class="sg-school-item" style="flex:1;">
      <span style="white-space:nowrap;">જિલ્લો :</span>
      <span class="sg-school-fill">${esc(district)}</span>
    </div>
  </div>

  <table class="sg-tbl">
    <tbody>
      <tr>
        <td class="sg-tc" style="width:36px;">૧.</td>
        <td style="width:43%;">અરજદારનું પૂરું નામ અને સરનામું :<br>(વિદ્યાર્થીના વાલી અરજદાર)</td>
        <td class="sg-bold" style="line-height:1.45;">
          ${esc(name)}${address ? `<br>${esc(address)}` : ''}
        </td>
      </tr>
      <tr>
        <td class="sg-tc">૨.</td>
        <td>અરજદારનો વિદ્યાર્થી સાથેનો સંબંધ :</td>
        <td class="sg-bold">${esc(relation)}</td>
      </tr>
      <tr>
        <td class="sg-tc">૩.</td>
        <td>અરજી કર્યા તારીખ :</td>
        <td class="sg-bold">${esc(appDate)}</td>
      </tr>
      <tr>
        <td class="sg-tc">૪.</td>
        <td>વિદ્યાર્થીનું પૂરું નામ :</td>
        <td class="sg-bold">${esc(studentName)}</td>
      </tr>
      <tr>
        <td class="sg-tc">૫.</td>
        <td>વિદ્યાર્થીનું જન્મસ્થળ, ગામ, તાલુકો, જિલ્લો :</td>
        <td class="sg-bold">${esc(birthPlace)}</td>
      </tr>
      <tr>
        <td class="sg-tc">૬.</td>
        <td>હાલ વિદ્યાર્થી કયા ધોરણમાં અભ્યાસ કરે છે.</td>
        <td class="sg-bold">${stdDivText}</td>
      </tr>
      <tr>
        <td class="sg-tc">૭.</td>
        <td>હાલની શાળાના જનરલ રજીસ્ટરમાં નોંધાયેલ છે કે કેમ ?</td>
        <td class="sg-bold">હા</td>
      </tr>
      <tr>
        <td class="sg-tc">૮.</td>
        <td>પ્રથમ પ્રવેશ સમયે પ્રમાણપત્રમાં જણાવેલ નામ, અટક, જાતિ વિ.</td>
        <td class="sg-bold">${esc(firstAdm)}</td>
      </tr>
      <tr>
        <td class="sg-tc">૯.</td>
        <td>સુધારો કરવા માટે અરજી કરી છે તે જન્મ તારીખ :</td>
        <td class="sg-bold">${esc(reqDob)}</td>
      </tr>
      <tr>
        <td class="sg-tc">૧૦.</td>
        <td>હાલની શાળામાં જી. આર.માં જણાવેલ જન્મ તારીખ :</td>
        <td class="sg-bold">${esc(grDob)}</td>
      </tr>
      <tr>
        <td class="sg-tc">૧૧.</td>
        <td>હવે પછી સુધારીને રાખવાનું જન્મ તારીખ, નામ, અટક, જાતિ</td>
        <td class="sg-bold">${esc(corrected)}</td>
      </tr>
      <tr>
        <td class="sg-tc">૧૨.</td>
        <td>જન્મ તારીખ, નામ, અટક, જાતિ સુધારવાનું કારણ :</td>
        <td class="sg-bold">${esc(reason)}</td>
      </tr>
      <tr>
        <td class="sg-tc">૧૩.</td>
        <td>મામલતદાર અથવા જવાબદાર સરકારી અધિકારીની સહી સાથેનો જન્મ તારીખ સાથેનો દાખલો</td>
        <td class="sg-bold">હા, જરૂરી પુરાવા ઉપલબ્ધ છે.</td>
      </tr>
      <tr>
        <td class="sg-tc" rowspan="2">૧૪.</td>
        <td colspan="2" style="line-height:1.58;">
          અરજીમાં પુરક ટેકા રૂપે નીચેની વિગતો સામેલ છે.<br>
          (અ) &nbsp;વિદ્યાર્થીના નજીકના સગા જાણતા હોય અને તે પછાત જાતિના હોય તો આચાર્યશ્રીનું પ્રમાણપત્ર<br>
          (બ) &nbsp;વિદ્યાર્થીના વાલી નોકરી કરતા હોય તો ત્યાં પછાત વર્ગના છે તે સંબંધી નોકરી કરતા હોય તો ચોક્કસ જાતિનો નિર્દેશ કરવો.<br>
          (ક) &nbsp;વિદ્યાર્થીની જાતિ દર્શાવતી જન્મ પત્રિકાની નકલ સામેલ રાખવી.<br>
          (ડ) &nbsp;વિદ્યાર્થીના વાલી-પિતા પછાત જ્ઞાતિના મતદાર તરીકે મતદાન કરતા હોય તો તે મતદાર યાદીની નકલ<br>
          (ઇ) &nbsp;વિદ્યાર્થી પછાત જાતિના છે તે હકીકત દર્શાવતું સ્થાનિક માનદ મેજીસ્ટ્રેટનું પ્રમાણપત્ર
        </td>
      </tr>
      <tr>
        <td colspan="2" style="padding:0;">
          <div style="display:flex; min-height:28px; align-items:stretch;">
            <div style="width:185px; padding:5px 8px; border-right:1px solid #000; flex-shrink:0;">(ઈ) અન્ય કોઈ પુરાવા હોય તો :</div>
            <div style="flex:1; padding:5px 8px; font-weight:700; overflow-wrap:anywhere;">${esc(otherProof)}</div>
          </div>
        </td>
      </tr>
    </tbody>
  </table>

  <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:20px; margin-top:26px;">
    <div style="width:225px;">
      <div class="sg-line-row"><span class="sg-line-lbl">તારીખ :-</span><span class="sg-line-fill"></span></div>
      <div class="sg-line-row"><span class="sg-line-lbl">સ્થળ :-</span><span class="sg-line-fill"></span></div>
    </div>
    <div class="sg-sig-right">
      <div style="height:36px;"></div>
      <div class="sg-sig-line">( ${name ? esc(name) : '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'} )</div>
    </div>
  </div>

  <div class="sg-note">
    <span class="sg-note-lbl">તા.ક. : (૧)</span>
    <span><strong>ઉપર દર્શાવ્યા પ્રમાણેના બધા જ પુરાવા રજુ કરવાની જરૂર નથી એક અગર જરૂર પડે તેથી વધુ પુરાવા રજુ કર્યા હશે તો ચાલશે.</strong></span>
  </div>
  <div class="sg-note">
    <span class="sg-note-lbl" style="visibility:hidden;">તા.ક. :</span>
    <span><strong>(૨) &nbsp;અમુક જાતિ પછાત વર્ગમાં સામેલ છે કે કેમ તે બાબતમાં સંશય હોય તો સમાજકલ્યાણ અધિકારીશ્રીનું પ્રમાણપત્ર મેળવવું આ જાતિ પછાત વર્ગમાં સામેલ છે એ બાબતનું પ્રમાણપત્ર જરૂરી છે.</strong></span>
  </div>

  <div class="sg-sig-right" style="margin-top:46px;">
    <div style="height:34px;"></div>
    <div class="sg-sig-line">આચાર્યની સહી</div>
  </div>
</div>

<!-- PAGE 2: AFFIDAVIT CHECKLIST + STUDENT DECL + PRINCIPAL CERTIFICATE -->
<div class="sg-page">
  <div class="sg-title" style="margin-top:6px;">એફીડેવીટની અસલ નકલ</div>

  <div style="margin:18px 0 26px 0; font-size:10.2pt; line-height:2.1;">
    ${p2Checklist
      .map(
        ([no, lbl, val]) => `
      <div style="display:flex; gap:10px; align-items:baseline;">
        <span style="width:24px; flex-shrink:0;">${no}</span>
        <span style="width:215px; flex-shrink:0;">${lbl}</span>
        <span style="flex:1; border-bottom:1.1px dotted #000; font-weight:700; padding:0 4px;">${val}</span>
      </div>`,
      )
      .join('')}
  </div>

  <div style="margin:24px 0 18px 0; font-size:10.2pt; display:flex; align-items:baseline; gap:10px;">
    <span style="white-space:nowrap;">પ્રતિ, સાહેબ</span>
    <span style="flex:1; border-bottom:1.1px dotted #000; font-weight:700; text-align:center; min-height:1.15em;">${esc(schoolName)}</span>
    <span style="white-space:nowrap;">હાઈસ્કૂલ / શાળા</span>
  </div>

  <p class="sg-body" style="margin:18px 0 32px 0;">
    જય ભારત સાથે જણાવવાનું કે આપની શાળામાં ધો. ${dot(std, 110)} માં ભણું છું અને સરકાર માન્ય જાહેર પરીક્ષા પાસ કરેલ નથી. તેની હું ખાત્રી આપું છું.
  </p>

  <div style="width:360px; margin:40px 0 60px auto;">
    <div style="display:flex; align-items:flex-end; gap:12px; margin-bottom:46px;">
      <span style="width:110px; font-weight:700; text-align:right; flex-shrink:0;">વિદ્યાર્થીની સહી</span>
      <span style="flex:1; border-bottom:1px solid #000; height:1px;"></span>
    </div>
    <div style="display:flex; align-items:flex-end; gap:12px;">
      <span style="width:110px; font-weight:700; text-align:right; flex-shrink:0;">વાલીની સહી</span>
      <span style="flex:1; border-bottom:1px solid #000; height:1px;"></span>
    </div>
  </div>

  <div class="sg-title" style="margin-top:26px;">આચાર્યશ્રીનું પ્રમાણપત્ર</div>

  <ul class="sg-item-list">
    <li><span style="width:22px; flex-shrink:0; font-weight:700;">૧.</span><span><strong>આથી પ્રમાણપત્ર આપવામાં આવે છે કે, મજકુર વિદ્યાર્થી આ શાળામાં ધોરણ ${dot(std, 95)} વર્ગ ${dot(division, 85)} માં અભ્યાસ કરે છે અને તેનું નામ શાળાના દફતર પર છે.</strong></span></li>
    <li><span style="width:22px; flex-shrink:0; font-weight:700;">૨.</span><span><strong>આથી પ્રમાણપત્ર આપવામાં આવે છે કે આ અરજી વિદ્યાર્થીના મા/બાપની છે અને અરજદારની સહીની ખાત્રી કરી છે.</strong></span></li>
    <li><span style="width:22px; flex-shrink:0; font-weight:700;">૩.</span><span><strong>અરજી સાથે રજૂ કરવામાંઆવેલ પુરાવા ઉપરથી મને ખાતરી થઈ છે કે જેથી તેણી માંગણી સ્વીકારવામાં આવે એવી ભલામણ છે.</strong></span></li>
    <li><span style="width:22px; flex-shrink:0; font-weight:700;">૪.</span><span><strong>આથી પ્રમાણપત્ર આપવામાં આવે છે કે અરજદારના જણાવ્યા મુજબ વિદ્યાર્થીએ કોઈપણ જાહેર પરીક્ષા પાસ કરેલ નથી.</strong></span></li>
  </ul>

  <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-top:68px; gap:20px;">
    <div style="width:225px;">
      <div class="sg-line-row"><span class="sg-line-lbl">સ્થળ :-</span><span class="sg-line-fill"></span></div>
      <div class="sg-line-row"><span class="sg-line-lbl">તારીખ :-</span><span class="sg-line-fill"></span></div>
    </div>
    <div class="sg-sig-right">
      <div style="height:36px;"></div>
      <div class="sg-sig-line">આચાર્ય</div>
    </div>
  </div>
</div>

<!-- PAGE 3: AFFIDAVIT (સોગંદનામું) -->
<div class="sg-page">
  <div class="sg-title" style="font-size:15pt; margin-top:6px;">સોગંદનામું</div>
  <div class="sg-subtitle">વિદ્યાર્થીના શાળાના જનરલ રજીસ્ટરમાં વિગતો સુધારવા અરજી સાથે રજૂ કરવાનું સોગંદનામું</div>

  <p style="font-size:10.3pt; line-height:1.9; margin:14px 0;">
    હું નીચે સહી કરનાર શ્રી/શ્રીમતી ${dot(name, 165)} , ઉંમર <strong>પુખ્ત</strong> , રહે. ${dot(address, 210)} , વિદ્યાર્થીના ${dot(relation, 50)} , આથી સોગંદપૂર્વક જાહેર કરું છું કે,
  </p>

  <p style="font-size:10.3pt; line-height:1.9; margin:12px 0;">
    ૧. &nbsp;મારા બાળકનું પૂરું નામ ${dot(studentName, 165)} છે. તે ${dot(schoolName, 175)} હાઈસ્કૂલ / શાળા, તા. ${dot(taluka, 65)} , જિ. ${dot(district, 65)} ખાતે ધોરણ ${dot(std, 38)} વર્ગ ${dot(division, 32)} માં અભ્યાસ કરે છે.
  </p>

  <p style="font-size:10.3pt; line-height:1.9; margin:12px 0;">
    ૨. &nbsp;મારા બાળકના શાળાના જનરલ રજીસ્ટરમાં નોંધાયેલ વિગતોમાં સુધારો કરાવવાનો હોવાથી જૂની તથા સુધારીને નોંધવાની સાચી વિગતો નીચે મુજબ છે.
  </p>

  <table class="sg-aff-tbl">
    <thead>
      <tr>
        <th style="width:50%;">જનરલ રજીસ્ટરમાં હાલ નોંધાયેલ વિગત</th>
        <th style="width:50%;">સુધારો કરીને નોંધવાની નવી વિગત</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="sg-bold" style="min-height:36px; height:38px;">${esc(oldEntry)}</td>
        <td class="sg-bold" style="min-height:36px; height:38px;">${esc(newEntry)}</td>
      </tr>
      <tr class="sg-aff-dot"><td></td><td></td></tr>
      <tr class="sg-aff-dot"><td></td><td></td></tr>
      <tr class="sg-aff-dot-last"><td></td><td></td></tr>
    </tbody>
  </table>

  <p style="font-size:10.3pt; line-height:1.85; margin:12px 0;">
    ૩. &nbsp;ઉપરોક્ત સુધારો કરાવવાનું કારણ ${dot(reason, 220)} છે.
  </p>
  <p style="font-size:10.3pt; line-height:1.85; margin:12px 0;">
    ૪. &nbsp;સુધારા માટે જરૂરી આધારભૂત પુરાવા અરજી સાથે રજૂ કરું છું. મારા બાળકના શાળાના જનરલ રજીસ્ટરમાં ઉપર દર્શાવેલ સાચી વિગતો મુજબ નિયમોનુસાર સુધારો કરવા વિનંતી છે.
  </p>
  <p style="font-size:10.3pt; line-height:1.85; margin:12px 0;">
    ૫. &nbsp;ઉપર જણાવેલ તમામ હકીકતો મારી જાણ અને માન્યતા મુજબ સાચી છે. કોઈ હકીકત છુપાવેલ નથી. આ સોગંદનામું શાળા તથા સંબંધિત સક્ષમ અધિકારી સમક્ષ રજૂ કરવા માટે કરું છું.
  </p>

  <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:18px; margin-top:48px; break-inside:avoid;">
    <div style="width:210px;">
      <div class="sg-line-row"><span class="sg-line-lbl">સ્થળ :</span><span class="sg-line-fill"></span></div>
      <div class="sg-line-row"><span class="sg-line-lbl">તારીખ :</span><span class="sg-line-fill"></span></div>
    </div>

    <div class="sg-photo-box">ફોટો</div>

    <div class="sg-sig-right" style="margin-left:0; width:235px;">
      <div style="height:40px;"></div>
      <div class="sg-sig-line" style="font-size:9pt;">( ${name ? esc(name) : '&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;'} )</div>
    </div>
  </div>
</div>
`;
}
