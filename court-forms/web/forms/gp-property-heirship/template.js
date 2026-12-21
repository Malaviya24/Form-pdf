import { clean, date, esc } from '../../shared/helpers.js';

export default function renderGpPropertyHeirship(d = {}) {
  const appDate = date(d.date);
  const dodDate = date(d.date_of_death);

  const dotField = (v, minWidthPx = 110) => {
    const s = clean(v);
    if (s) return `<span class="gp8-dot-val">${esc(s)}</span>`;
    return `<span class="gp8-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const cellVal = (v) => {
    const s = clean(v);
    return s ? `<span class="gp8-heir-val">${esc(s)}</span>` : '';
  };

  const guNums = ['(૧)', '(૨)', '(૩)', '(૪)'];
  const heirRows = [1, 2, 3, 4]
    .map(
      (n) => `
      <tr>
        <td class="gp8-heir-num">${guNums[n - 1]}</td>
        <td class="gp8-heir-name">${cellVal(d[`heir_${n}_name`])}</td>
        <td class="gp8-heir-age">${cellVal(d[`heir_${n}_age`])}</td>
        <td class="gp8-heir-rel">${cellVal(d[`heir_${n}_relation`])}</td>
      </tr>`,
    )
    .join('');

  return `
<style>
  @page { size: A4; margin: 12mm 15mm 10mm 15mm; }
  .gp8-page {
    font-size: 9.8pt;
    line-height: 1.5;
    color: #000;
  }
  .gp8-title {
    text-align: center;
    font-size: 15pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 0 0 12px 0;
  }
  .gp8-hdr-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 12px;
    line-height: 1.58;
  }
  .gp8-hdr-left {
    width: 60%;
    overflow-wrap: anywhere;
  }
  .gp8-hdr-right {
    width: 36%;
    padding-top: 20px;
    overflow-wrap: anywhere;
  }
  .gp8-dot-blank {
    display: inline-block;
    border-bottom: 1.3px dotted #000;
    height: 0.95em;
    vertical-align: baseline;
  }
  .gp8-dot-val {
    font-weight: 700;
    border-bottom: 1.3px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .gp8-subject {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 0 0 14px 0;
    text-align: center;
    font-size: 10.1pt;
    overflow-wrap: anywhere;
  }
  .gp8-applicant {
    margin: 0 0 12px 0;
    line-height: 1.72;
    overflow-wrap: anywhere;
  }
  .gp8-app-row {
    margin-bottom: 1px;
    overflow-wrap: anywhere;
  }
  .gp8-body {
    text-indent: 52px;
    text-align: left;
    margin: 0 0 8px 0;
    line-height: 1.66;
    overflow-wrap: anywhere;
  }
  .gp8-heir-table {
    width: 100%;
    border-collapse: collapse;
    margin: 4px 0 8px 0;
    table-layout: fixed;
  }
  .gp8-heir-table th,
  .gp8-heir-table td {
    border: none;
    padding: 4px 6px;
    vertical-align: top;
    overflow-wrap: anywhere;
    line-height: 1.45;
  }
  .gp8-heir-table th {
    font-weight: 700;
    text-align: left;
    padding-bottom: 4px;
  }
  .gp8-heir-num {
    width: 42px;
    font-weight: 700;
    white-space: nowrap;
  }
  .gp8-heir-name {
    width: 50%;
  }
  .gp8-heir-age {
    width: 14%;
  }
  .gp8-heir-rel {
    width: 28%;
  }
  .gp8-heir-val {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .gp8-heir-table tr {
    height: 27px;
  }
  .gp8-after-heirs {
    margin: 4px 0 8px 0;
    line-height: 1.62;
    overflow-wrap: anywhere;
  }
  .gp8-sig-wrap {
    display: flex;
    justify-content: flex-end;
    margin: 6px 0 14px 0;
    break-inside: avoid;
  }
  .gp8-sig-box {
    width: 235px;
    text-align: center;
    font-weight: 700;
  }
  .gp8-sig-space {
    min-height: 38px;
  }
  .gp8-sig-line {
    border-bottom: 1.3px dotted #000;
    width: 100%;
    height: 1px;
  }
  .gp8-bottom-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 14px;
    break-inside: avoid;
  }
  .gp8-encl-col {
    width: 54%;
    line-height: 1.7;
    font-size: 9.6pt;
    overflow-wrap: anywhere;
  }
  .gp8-encl-title {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin-bottom: 3px;
    font-size: 9.9pt;
  }
  .gp8-office-box {
    width: 44%;
    max-width: 265px;
    border: 1.6px solid #000;
    padding: 8px 12px 30px 12px;
    margin-top: 8px;
    line-height: 1.82;
    break-inside: avoid;
  }
  .gp8-office-title {
    text-align: center;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    font-size: 10.8pt;
    margin-bottom: 6px;
  }
</style>

<div class="gp8-page">
  <div class="gp8-title">મિલ્કત નંબરમાં વારસાઈ કરવા માટે ની અરજી</div>

  <div class="gp8-hdr-grid">
    <div class="gp8-hdr-left">
      <div>પ્રતિ</div>
      <div>તલાટી કમ મંત્રી શ્રી,</div>
      <div>${dotField(d.panchayat_name, 150)}.</div>
      <div>તા:- ${dotField(d.office_taluka, 80)}, જિ:- ${dotField(d.office_district, 70)}</div>
    </div>
    <div class="gp8-hdr-right">
      <div>તા:- ${dotField(appDate, 110)}</div>
      <div>મો. નંબર :- ${dotField(d.mobile, 105)}</div>
    </div>
  </div>

  <div class="gp8-subject">
    વિષય :- મિલ્કતની આકારણી નંબર ${dotField(d.property_assessment_no, 165)}માં વારસાઈ કરવા બાબત...
  </div>

  <div class="gp8-applicant">
    <div class="gp8-app-row">અરજદાર :- ${dotField(d.name, 360)}</div>
    <div class="gp8-app-row">રહે :- ${dotField(d.current_address, 185)} ગામ :- ${dotField(d.village, 145)}</div>
    <div class="gp8-app-row">તા:- ${dotField(d.taluka, 185)}, જિલ્લો:- ${dotField(d.district, 145)}</div>
  </div>

  <p class="gp8-body">
    સવિનય ઉપરોકત વિષયના અનુસંધાને જણાવવાનું કે મોજે ગામ ${dotField(d.village, 95)}, તાલુકા ${dotField(d.taluka, 95)}, જિલ્લો :- ${dotField(d.district, 90)}ના મિલકત નંબર ${dotField(d.property_assessment_no, 95)} હાલમાં ${dotField(d.existing_owner_name, 155)}ના સ્વતંત્ર / સંયુક્ત નામે ચાલે છે. પરંતુ સદર મિલકત ના માલીક શ્રી/ શ્રીમાન / શ્રીમતી ${dotField(d.deceased_owner_name, 165)}નું તા:- ${dotField(dodDate, 95)} ના રોજ અવસાન થયેલ છે. જેથી તેમના સ્થાને અમો સીધી લીટીના વારસદારો ના નામ દાખલ કરી આપવા વિનંતી છે.
  </p>

  <table class="gp8-heir-table">
    <thead>
      <tr>
        <th class="gp8-heir-num"></th>
        <th class="gp8-heir-name">વારસદારોને નામ</th>
        <th class="gp8-heir-age">ઉંમર.</th>
        <th class="gp8-heir-rel">સગપણ</th>
      </tr>
    </thead>
    <tbody>
      ${heirRows}
    </tbody>
  </table>

  <p class="gp8-after-heirs">
    ઉપરોકત વારસદારો સિવાય અન્ય કોઈ વારસદાર દાખલ કરવાનો રહેતો નથી.આ સાથે નીચે મુજબના કાગળો / આધારો / પુરાવાઓ સામેલ છે.. આભાર
  </p>

  <div class="gp8-sig-wrap">
    <div class="gp8-sig-box">
      <div>અરજદાર ની સહી</div>
      <div class="gp8-sig-space"></div>
      <div class="gp8-sig-line"></div>
    </div>
  </div>

  <div class="gp8-bottom-grid">
    <div class="gp8-encl-col">
      <div class="gp8-encl-title">બિડાણ/ આધાર/ પુરાવા</div>
      <div>(૧) મિલ્કત ની આકારણી (અસલ)</div>
      <div>(૨) પેઢીનામું (અસલ)</div>
      <div>(૩) મરણ નો દાખલો (નોટરી ખરી નકલ)</div>
      <div>(૪) અરજદાર નું આધાર કાર્ડ</div>
      <div>(૫) વારસદાર નું સોગંદનામું</div>
      <div>(૬) અન્ય</div>
    </div>
    <div class="gp8-office-box">
      <div class="gp8-office-title">કચેરીના ઉપયોગ માટે.</div>
      <div>ઠરાવ નંબર :-</div>
      <div>તારીખ :-</div>
      <div>નિર્ણય:-</div>
    </div>
  </div>
</div>
`;
}
