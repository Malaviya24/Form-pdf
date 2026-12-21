import { clean, esc } from '../../shared/helpers.js';

export default function renderGpAssessmentNameChangePartition(d = {}) {
  const dotField = (v, minWidthPx = 85) => {
    const s = clean(v);
    if (s) return `<span class="gp22-dot-val">${esc(s)}</span>`;
    return `<span class="gp22-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const blankDots = (minWidthPx = 195) =>
    `<span class="gp22-dot-blank" style="min-width:${minWidthPx}px"></span>`;

  const gu3 = ['૧', '૨', '૩'];
  const gu4 = ['૧', '૨', '૩', '૪'];

  const buildPropRows = (prefix) =>
    [1, 2, 3]
      .map((n) => {
        const no = clean(d[`${prefix}_${n}_no`]);
        const desc = clean(d[`${prefix}_${n}_desc`]);
        const owner = clean(d[`${prefix}_${n}_owner`]);
        const hasAny = no || desc || owner;
        return `
        <tr>
          <td>${hasAny ? gu3[n - 1] : ''}</td>
          <td>${hasAny ? `<span class="gp22-cell-val">${esc(no)}</span>` : ''}</td>
          <td>${hasAny ? `<span class="gp22-cell-val">${esc(desc)}</span>` : ''}</td>
          <td>${hasAny ? `<span class="gp22-cell-val">${esc(owner)}</span>` : ''}</td>
        </tr>`;
      })
      .join('');

  const heirRows = [1, 2, 3, 4]
    .map((n) => {
      const name = clean(d[`heir_${n}_name`]);
      const age = clean(d[`heir_${n}_age`]);
      const rel = clean(d[`heir_${n}_relation`]);
      const hasAny = name || age || rel;
      return `
      <tr>
        <td>${hasAny ? gu4[n - 1] : ''}</td>
        <td>${hasAny ? `<span class="gp22-cell-val">${esc(name)}</span>` : ''}</td>
        <td>${hasAny ? `<span class="gp22-cell-val">${esc(age)}</span>` : ''}</td>
        <td>${hasAny ? `<span class="gp22-cell-val">${esc(rel)}</span>` : ''}</td>
      </tr>`;
    })
    .join('');

  return `
<style>
  @page { size: A4; margin: 12mm 16mm 10mm 16mm; }
  .gp22-wrap {
    font-size: 9.8pt;
    line-height: 1.5;
    color: #000;
  }
  .gp22-title {
    text-align: center;
    font-size: 13pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 0 0 14px 0;
  }
  .gp22-para {
    text-indent: 88px;
    text-align: left;
    margin: 0 0 4px 0;
    line-height: 1.56;
    overflow-wrap: anywhere;
  }
  .gp22-para-2 {
    text-indent: 42px;
    text-align: left;
    margin: 0 0 3px 0;
    line-height: 1.54;
    overflow-wrap: anywhere;
  }
  .gp22-para-gap {
    margin-top: 10px;
  }
  .gp22-dot-blank {
    display: inline-block;
    border-bottom: 1.1px dotted #000;
    height: 0.9em;
    vertical-align: baseline;
  }
  .gp22-dot-val {
    font-weight: 700;
    border-bottom: 1.1px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .gp22-tbl {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed;
    margin: 2px 0 10px 0;
    font-size: 9.5pt;
  }
  .gp22-tbl th,
  .gp22-tbl td {
    border: none;
    padding: 3px 4px;
    text-align: left;
    vertical-align: top;
    overflow-wrap: anywhere;
    line-height: 1.38;
  }
  .gp22-tbl th {
    font-weight: 700;
  }
  .gp22-tbl tbody tr {
    height: 22px;
  }
  .gp22-tbl-heirs tbody tr {
    height: 21px;
  }
  .gp22-cell-val {
    font-weight: 700;
  }
  .gp22-sig-wrap {
    margin-top: 6px;
    break-inside: avoid;
  }
  .gp22-sig-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 20px;
  }
  .gp22-place-date {
    line-height: 1.75;
  }
  .gp22-sig-col {
    width: 44%;
    line-height: 2.3;
  }
  .gp22-sig-row {
    display: flex;
    align-items: baseline;
    gap: 4px;
  }
  .gp22-sig-line {
    flex: 1;
    border-bottom: 1.1px dotted #000;
    height: 0.9em;
  }
  .gp22-witness {
    margin-top: 18px;
    white-space: nowrap;
  }
</style>

<!-- PAGE 1 -->
<div class="gp22-wrap">
  <div class="gp22-title">આકરણી દફતરે નામ ફેરફાર કરવા બાબત</div>

  <p class="gp22-para">
    આથી અમો નીચે સહી કરનાર${dotField(d.name, 200)} ઉ.વ. ${dotField(d.age, 54)} ધંધો${dotField(d.occupation, 68)}રહે ${dotField(d.village, 125)} તા. ${dotField(d.taluka, 88)} જી. ${dotField(d.district, 62)}ના તે આજ મારા ધર્મ પ્રમાણે સત્ય પ્રતિજ્ઞા કરીએ છીએ કે
  </p>
  <p class="gp22-para-2">
    મોજ${dotField(d.village, 125)} તા.${dotField(d.taluka, 92)} જી. ${dotField(d.district, 62)}ના ગ્રામ પંચાયત કચેરીના આકરણી દફતરે નીચે મુજબ નામ ચાલે છે.
  </p>

  <table class="gp22-tbl">
    <colgroup>
      <col style="width:10%;">
      <col style="width:17%;">
      <col style="width:30%;">
      <col style="width:43%;">
    </colgroup>
    <thead>
      <tr>
        <th>અ.નં.</th>
        <th>પ્રોપટી.નં.</th>
        <th>મિલ્કતનું વર્ણન</th>
        <th>માલિકનું નામ</th>
      </tr>
    </thead>
    <tbody>
      ${buildPropRows('old_prop')}
    </tbody>
  </table>

  <p class="gp22-para-2 gp22-para-gap">
    ઉપર મુજબનું નામ આકરણી દફતરે ચાલે છે. તે મિલ્કત અમારા પોતાની/પિતા/માતા/ભાઈ ${dotField(d.property_holder_name, 225)} નું અવસાન/હૈયાત છે. અને તેમના સીધી લીટીના વારસદાર નીચે મુજબ છે.
  </p>

  <table class="gp22-tbl gp22-tbl-heirs">
    <colgroup>
      <col style="width:12%;">
      <col style="width:40%;">
      <col style="width:13%;">
      <col style="width:35%;">
    </colgroup>
    <thead>
      <tr>
        <th>ક્રમ</th>
        <th>નામ</th>
        <th>ઉ.વ</th>
        <th>સબંધ</th>
      </tr>
    </thead>
    <tbody>
      ${heirRows}
    </tbody>
  </table>

  <p class="gp22-para-2 gp22-para-gap">
    ઉપર મુજબના અમો સીધી લીટીના વારસદાર છીએ. જેથી ઉપર મુજબની વિગત પ્રમાણે અમારા પિતાનું નામ કમી કરી/અમારા સાથે નીચે મુજબની ઘરમેળે વહેચણી કરેલ છે,
  </p>

  <table class="gp22-tbl">
    <colgroup>
      <col style="width:10%;">
      <col style="width:17%;">
      <col style="width:30%;">
      <col style="width:43%;">
    </colgroup>
    <thead>
      <tr>
        <th>અ.નં.</th>
        <th>પ્રોપટી.નં.</th>
        <th>મિલ્કતનું વર્ણન</th>
        <th>માલિકનું નામ</th>
      </tr>
    </thead>
    <tbody>
      ${buildPropRows('new_prop')}
    </tbody>
  </table>

  <p class="gp22-para-2 gp22-para-gap">
    ઉપર મુજબ આકરણી દફતરે નામ ફેરફાર કરવા અમારી સહમતિ છ તથા અન્ય વારસદારોન બીજી મિલકતમાં ભાગ આપેલ છે તે બદલ નીચે સહી કરેલ છે.
  </p>

  <div class="gp22-sig-wrap">
    <div class="gp22-sig-grid">
      <div class="gp22-place-date">
        <div>સ્થળ:-</div>
        <div>તારીખ:-</div>
      </div>
      <div class="gp22-sig-col">
        <div class="gp22-sig-row"><span>સહી.</span><span class="gp22-sig-line"></span></div>
        <div class="gp22-sig-row"><span>સહી.</span><span class="gp22-sig-line"></span></div>
        <div class="gp22-sig-row"><span>સહી.</span><span class="gp22-sig-line"></span></div>
        <div class="gp22-sig-row"><span>સહી.</span><span class="gp22-sig-line"></span></div>
      </div>
    </div>
    <div class="gp22-witness">સાક્ષીની સહી.${blankDots(205)}</div>
  </div>
</div>
`;
}
