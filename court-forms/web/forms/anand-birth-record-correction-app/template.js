import { clean, date, esc } from '../../shared/helpers.js';

export default function renderAnandBirthRecordCorrectionApp(d = {}) {
  const appDate = date(d.date);
  const birthDate = date(d.birth_date);
  const regDate = date(d.registration_date);
  const col2BirthDate = date(d.col2_1_birth_date);
  const col2RegDate = date(d.col2_2_reg_date);

  const dateStub20 = (val) =>
    val ? `<span class="ab25-val">${esc(val)}</span>` : `<span class="ab25-stub">&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;/૨૦&nbsp;&nbsp;&nbsp;</span>`;

  const dateStubBlank = (val) =>
    val ? `<span class="ab25-val">${esc(val)}</span>` : `<span class="ab25-stub">&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;</span>`;

  const dotField = (v, minWidthPx = 95) => {
    const s = clean(v);
    if (s) return `<span class="ab25-dot-val">${esc(s)}</span>`;
    return `<span class="ab25-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const inlineVal = (v) => {
    const s = clean(v);
    return s ? `<span class="ab25-cell-val">${esc(s)}</span>` : '';
  };

  const fatherWitness = clean(d.col1_3_father_name);
  const motherWitness = clean(d.col1_4_mother_name);
  const witnessLineHtml =
    !fatherWitness && !motherWitness
      ? `હું ઉપરોક્ત અરજી આપનાર બાળકના પિતા <span class="ab25-dot-blank" style="min-width:415px"></span><br>માતા <span class="ab25-dot-blank" style="min-width:390px"></span> ને સારી રીતે ઓળખું છું. અને તેઓની આપેલ અરજી બરાબર અને વ્યાજબી છે.`
      : `હું ઉપરોક્ત અરજી આપનાર બાળકના પિતા ${dotField(d.col1_3_father_name, 180)} માતા ${dotField(d.col1_4_mother_name, 180)} ને સારી રીતે ઓળખું છું. અને તેઓની આપેલ અરજી બરાબર અને વ્યાજબી છે.`;

  const rows = [
    ['(૧)', 'જન્મ તારીખ :', birthDate, col2BirthDate],
    ['(૨)', 'નોંધણી તારીખ :', regDate, col2RegDate],
    ['(૩)', 'બાળકના પિતાનું નામ :', d.col1_3_father_name, d.col2_3_father_name],
    ['(૪)', 'બાળકની માતાનું નામ :', d.col1_4_mother_name, d.col2_4_mother_name],
    ['(૫)', 'બાળકનું નામ :', d.col1_5_child_name, d.col2_5_child_name],
    ['(૬)', 'અટક :-', d.col1_6_surname, d.col2_6_surname],
    ['(૭)', 'જન્મ સ્થળ :-', d.col1_7_birth_place, d.col2_7_birth_place],
    ['(૮)', 'માતા-પિતાનું સરનામું :-', d.col1_8_parents_address, d.col2_8_parents_address],
  ]
    .map(
      ([num, label, v1, v2]) => `
      <div class="ab25-tbl-row">
        <div class="ab25-col1">
          <span class="ab25-lbl">${num} ${label}</span>
          <span class="ab25-ans">${inlineVal(v1)}</span>
        </div>
        <div class="ab25-col2">
          <span class="ab25-num">${num}</span>
          <span class="ab25-ans">${inlineVal(v2)}</span>
        </div>
      </div>`,
    )
    .join('');

  const proofRows = [1, 2, 3, 4]
    .map((n) => {
      const gu = ['(૧)', '(૨)', '(૩)', '(૪)'][n - 1];
      const val = clean(d[`proof_${n}`]);
      return `<div class="ab25-proof-row"><span class="ab25-num">${gu}</span><span>${val ? `<strong>${esc(val)}</strong>` : ''}</span></div>`;
    })
    .join('');

  return `
<style>
  @page { size: A4; margin: 11mm 14mm 10mm 14mm; }
  .ab25-wrap {
    font-size: 9.6pt;
    line-height: 1.46;
    color: #000;
  }
  .ab25-head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 4px;
  }
  /* Logo pending: leave seal area completely empty (do not trace blurry stamp) */
  .ab25-seal-empty {
    width: 66px;
    height: 66px;
    flex-shrink: 0;
  }
  .ab25-title-wrap {
    flex: 1;
    padding-top: 8px;
  }
  .ab25-title {
    font-size: 15.2pt;
    font-weight: 700;
    line-height: 1.25;
    margin: 0 0 6px 0;
  }
  .ab25-sub-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 14px;
    margin-bottom: 6px;
  }
  .ab25-to-col {
    flex: 1;
    line-height: 1.42;
    font-size: 9.3pt;
  }
  .ab25-corp-name {
    text-align: center;
    font-size: 12pt;
    font-weight: 700;
    margin: 0 0 4px 0;
  }
  .ab25-right-col {
    width: 225px;
    flex-shrink: 0;
  }
  .ab25-top-date {
    text-align: right;
    margin-bottom: 8px;
    font-size: 9.8pt;
  }
  .ab25-stamp-box {
    border: 1.15px solid #000;
    padding: 14px 12px;
    text-align: center;
    font-size: 9.4pt;
    line-height: 1.45;
  }
  .ab25-body {
    text-indent: 52px;
    text-align: left;
    margin: 10px 0 10px 0;
    line-height: 1.62;
    overflow-wrap: anywhere;
  }
  .ab25-stub {
    font-weight: 400;
    white-space: nowrap;
  }
  .ab25-val {
    font-weight: 700;
    padding: 0 3px;
  }
  .ab25-dot-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .ab25-dot-val {
    font-weight: 700;
    border-bottom: 1.1px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .ab25-tbl-hdr {
    display: flex;
    gap: 16px;
    margin: 6px 0 8px 0;
    font-weight: 700;
    font-size: 10pt;
  }
  .ab25-tbl-hdr > div {
    flex: 1;
    text-align: center;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
  .ab25-tbl-row {
    display: flex;
    gap: 16px;
    margin-bottom: 7px;
    min-height: 20px;
    align-items: flex-start;
  }
  .ab25-col1,
  .ab25-col2 {
    flex: 1;
    min-width: 0;
    display: flex;
    gap: 6px;
    align-items: baseline;
    overflow-wrap: anywhere;
  }
  .ab25-lbl {
    white-space: nowrap;
    flex-shrink: 0;
  }
  .ab25-num {
    width: 24px;
    flex-shrink: 0;
  }
  .ab25-ans {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .ab25-cell-val {
    font-weight: 700;
  }
  .ab25-encl-intro {
    text-indent: 42px;
    margin: 14px 0 6px 0;
    line-height: 1.56;
  }
  .ab25-proof-row {
    display: flex;
    gap: 8px;
    min-height: 21px;
    align-items: baseline;
    overflow-wrap: anywhere;
  }
  .ab25-notes {
    margin: 8px 0 0 0;
    font-size: 8.6pt;
    line-height: 1.48;
  }
  .ab25-note-row {
    display: flex;
    gap: 6px;
    margin-bottom: 2px;
    align-items: flex-start;
  }
  .ab25-note-lbl {
    font-weight: 700;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .ab25-note-hand {
    flex-shrink: 0;
    font-size: 9.5pt;
    line-height: 1.25;
  }
  .ab25-parent-sig {
    margin: 54px 0 18px auto;
    width: 265px;
    border-top: 1px solid #000;
    text-align: center;
    padding-top: 5px;
    font-weight: 700;
    font-size: 9.5pt;
    break-inside: avoid;
  }
  .ab25-witness-body {
    text-indent: 52px;
    line-height: 1.72;
    margin: 0 0 22px 0;
    overflow-wrap: anywhere;
    break-inside: avoid;
  }
  .ab25-bottom {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    font-size: 9.6pt;
    break-inside: avoid;
  }
  .ab25-bottom-sig {
    font-weight: 700;
  }
</style>

<!-- PAGE 1 -->
<div class="ab25-wrap">
  <div class="ab25-head">
    <div class="ab25-seal-empty" aria-label="logo pending"></div>
    <div class="ab25-title-wrap">
      <div class="ab25-title">જન્મની નોંધમાં સુધારા વધારા કરવાનું અરજી ફોર્મ</div>
    </div>
  </div>

  <div class="ab25-sub-row">
    <div class="ab25-to-col">
      <div class="ab25-corp-name">આણંદ મહાનગરપાલિકા</div>
      <div>પ્રતિ,</div>
      <div>મે.રજીસ્ટ્રાર સાહેબ,</div>
      <div>જન્મ–મરણ નોંધણી વિભાગ,</div>
      <div>મ્યુનિસિપલ લોકલ એરીયા,</div>
      <div>આણંદ નગરપાલિકા, આણંદ.</div>
    </div>
    <div class="ab25-right-col">
      <div class="ab25-top-date">તારીખ : ${dateStub20(appDate)}</div>
      <div class="ab25-stamp-box">
        ત્રણ રૂપિયાની કોર્ટ ફી<br>
        સ્ટેમ્પ અહીં ચોટાડવી.
      </div>
    </div>
  </div>

  <p class="ab25-body">
    સવિનય અરજ કે, મારા/મારી પુત્રી/પુત્રનો જન્મ તા. ${dateStub20(birthDate)} ના રોજ થયેલ છે. અને જેની નોંધણી આણંદ નગરપાલિકામાં સને ${dotField(d.birth_cert_year, 88)} ના જન્મપત્રકે તારીખ: ${dateStubBlank(regDate)} થી થયેલ છે. જેની કોલમ નં.૧ની મુળ નોંધમાં તે સાથે જણાવેલ કોલમ નં.૨ મુજબ સુધારો/વધારો કરવાનો છે. માટે મારી અરજી મુજબનો સુધારો/વધારો કરી આપવા વિનંતી છે.
  </p>

  <div class="ab25-tbl-hdr">
    <div>કોલમ નં. ૧</div>
    <div>કોલમ નં. ૨</div>
  </div>
  ${rows}

  <p class="ab25-encl-intro">
    ઉપરની મારી અરજી મુજબના સુધારા વધારા માટે નીચે જણાવેલ પુરાવા હું રજૂ કરૂં છું. તો મારી માંગણી મુજબનો જન્મની નોંધમાં સુધારો / વધારો કરી આપવા મહેરબાની કરશોજી.
  </p>
  ${proofRows}

  <div class="ab25-notes">
    <div class="ab25-note-row">
      <span class="ab25-note-lbl">નોંધ :-</span>
      <span class="ab25-note-hand">☞</span>
      <span>નં.૧/૧૨/૨૦૧૪ જી.એસ.(સીઆરએસ) ૪૧૫૪ મુજબ બાળકનું નામ એક વખત જન્મના દાખલામાં નોંધવામાં આવે તે પછી તેમાં ફેરફાર કરી શકાય નહીં. જ્યારે નામ નક્કી કરવામાં આવે ત્યારે નામ દાખલ કરાવવું.</span>
    </div>
    <div class="ab25-note-row">
      <span class="ab25-note-lbl" style="visibility:hidden;">નોંધ :-</span>
      <span class="ab25-note-hand">☞</span>
      <span>બાળકના નામમાં ભવિષ્યમાં ફેરફાર થઈ શકશે નહીં.</span>
    </div>
    <div class="ab25-note-row">
      <span class="ab25-note-lbl" style="visibility:hidden;">નોંધ :-</span>
      <span class="ab25-note-hand">☞</span>
      <span>જન્મના દફતર (Record)માં બાળકનું નામ લખાવતી વખતે બાળકનું નામ અંગ્રેજીમાં કેપિટલ અક્ષરોમાં લખવું.</span>
    </div>
  </div>

  <div class="ab25-parent-sig">જન્મેલા બાળકના માતા-પિતાની સહી</div>

  <p class="ab25-witness-body">
    ${witnessLineHtml}
  </p>

  <div class="ab25-bottom">
    <div>તારીખ : &nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;/૨૦&nbsp;&nbsp;&nbsp;</div>
    <div class="ab25-bottom-sig">ઓળખાણ આપનાર પ્રતિષ્ઠિત વ્યક્તિની સહી</div>
  </div>
</div>
`;
}
