import { clean, date, esc } from '../../shared/helpers.js';

export default function renderGpPropertySubdivisionAb(d = {}) {
  const appDate = date(d.date);

  const dotField = (v, minWidthPx = 110) => {
    const s = clean(v);
    if (s) return `<span class="gp3-dot-val">${esc(s)}</span>`;
    return `<span class="gp3-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  return `
<style>
  @page { size: A4; margin: 13mm 15mm 12mm 15mm; }
  .gp3-page {
    font-size: 10.2pt;
    line-height: 1.56;
    color: #000;
  }
  .gp3-title {
    text-align: center;
    font-size: 15.5pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 0 0 18px 0;
  }
  .gp3-hdr-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 18px;
    line-height: 1.65;
  }
  .gp3-hdr-left {
    width: 60%;
    overflow-wrap: anywhere;
  }
  .gp3-hdr-right {
    width: 36%;
    padding-top: 24px;
    overflow-wrap: anywhere;
  }
  .gp3-dot-blank {
    display: inline-block;
    border-bottom: 1.3px dotted #000;
    height: 0.95em;
    vertical-align: baseline;
  }
  .gp3-dot-val {
    font-weight: 700;
    border-bottom: 1.3px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .gp3-subject {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 0 0 22px 0;
    text-align: center;
    font-size: 10.4pt;
    overflow-wrap: anywhere;
  }
  .gp3-applicant {
    margin: 0 0 20px 0;
    line-height: 1.82;
    overflow-wrap: anywhere;
  }
  .gp3-app-row {
    margin-bottom: 2px;
    overflow-wrap: anywhere;
  }
  .gp3-body {
    text-indent: 58px;
    text-align: left;
    margin: 0 0 18px 0;
    line-height: 1.78;
    overflow-wrap: anywhere;
  }
  .gp3-sig-wrap {
    display: flex;
    justify-content: flex-end;
    margin: 8px 0 26px 0;
    break-inside: avoid;
  }
  .gp3-sig-box {
    width: 240px;
    text-align: center;
    font-weight: 700;
  }
  .gp3-sig-space {
    min-height: 44px;
  }
  .gp3-sig-line {
    border-bottom: 1.3px dotted #000;
    width: 100%;
    height: 1px;
  }
  .gp3-encl-title {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin-bottom: 4px;
  }
  .gp3-encl-list {
    line-height: 1.78;
    margin-bottom: 6px;
    overflow-wrap: anywhere;
  }
  .gp3-bottom-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    break-inside: avoid;
  }
  .gp3-bottom-left {
    width: 48%;
    line-height: 1.85;
  }
  .gp3-office-box {
    width: 48%;
    max-width: 265px;
    border: 1.6px solid #000;
    padding: 8px 12px 18px 12px;
    line-height: 1.8;
    break-inside: avoid;
  }
  .gp3-office-title {
    text-align: center;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    font-size: 11pt;
    margin-bottom: 6px;
  }
</style>

<div class="gp3-page">
  <div class="gp3-title">મિલ્કત નંબરમાં અ / બ કરવા માટેની અરજી</div>

  <div class="gp3-hdr-grid">
    <div class="gp3-hdr-left">
      <div>પ્રતિ</div>
      <div>તલાટી કમ મંત્રી શ્રી,</div>
      <div>${dotField(d.panchayat_name, 150)}.</div>
      <div>તા:- ${dotField(d.office_taluka, 80)}, જિ:- ${dotField(d.office_district, 70)}</div>
    </div>
    <div class="gp3-hdr-right">
      <div>તા:- ${dotField(appDate, 110)}</div>
      <div>મો. નંબર :- ${dotField(d.mobile, 105)}</div>
    </div>
  </div>

  <div class="gp3-subject">
    વિષય :- મિલ્કતની આકારણી નંબર ${dotField(d.property_assessment_no, 165)}માં અ / બ કરવા બાબત....
  </div>

  <div class="gp3-applicant">
    <div class="gp3-app-row">અરજદાર :- ${dotField(d.name, 360)}</div>
    <div class="gp3-app-row">રહે :- ${dotField(d.current_address, 185)} ગામ :- ${dotField(d.village, 145)}</div>
    <div class="gp3-app-row">તા:- ${dotField(d.taluka, 185)}, જિલ્લો:- ${dotField(d.district, 145)}</div>
  </div>

  <p class="gp3-body">
    સવિનય ઉપરોકત વિષય ના અનુસંધાને જણાવવાનું કે મોજે ગામ ${dotField(d.village, 100)}, તાલુકા ${dotField(d.taluka, 100)}, જિલ્લો:- ${dotField(d.district, 95)}ના મિલકત નંબર ${dotField(d.property_assessment_no, 100)} હાલમાં ${dotField(d.existing_owner_name, 165)} નામે ચાલે છે. સદર મિલકતમાં અમોએ ${dotField(d.new_construction_details, 130)} નવીન બાંધકામ કરેલ છે. જે પૈકીના બાંધકામને અ / બ કરી અને પૈકીની મિલ્કત ${dotField(d.transfer_to_name, 165)} નામે કરી આપવા વિનંતી છે. આ સાથે નીચે મુજબના કાગળો / આધારો / પુરાવાઓ સામેલ છે.. આભાર
  </p>

  <div class="gp3-sig-wrap">
    <div class="gp3-sig-box">
      <div>અરજદાર ની સહી</div>
      <div class="gp3-sig-space"></div>
      <div class="gp3-sig-line"></div>
    </div>
  </div>

  <div class="gp3-encl-title">બિડાણ/ આધાર/ પુરાવા</div>
  <div class="gp3-encl-list">
    <div>(૧) મિલ્કત ની આકારણી (અસલ)</div>
    <div>(૨) પંચાયતનું લ્હેણું ભરપાઈ થયેલ છે તેનો દાખલો (સદર મિલ્કત પૂરતુ)</div>
    <div>(૩) સંમતિ પત્રક (નોટરી નામફેરના કિસ્સામાં)</div>
  </div>

  <div class="gp3-bottom-grid">
    <div class="gp3-bottom-left">
      <div>(૪) અરજદાર નું આધાર કાર્ડ</div>
      <div>(૫) અન્ય</div>
    </div>
    <div class="gp3-office-box">
      <div class="gp3-office-title">કચેરી ના ઉપયોગ માટે.</div>
      <div>ઠરાવ નંબર :-</div>
      <div>તારીખ :-</div>
      <div>નિર્ણય:-</div>
    </div>
  </div>
</div>
`;
}
