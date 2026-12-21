import { clean, date, esc } from '../../shared/helpers.js';

export default function renderGpPropertyEncumbranceRemoval(d = {}) {
  const appDate = date(d.date);

  const dotField = (v, minWidthPx = 110) => {
    const s = clean(v);
    if (s) return `<span class="gp2-dot-val">${esc(s)}</span>`;
    return `<span class="gp2-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  const fullDotRow = (v, minWidthPx = 180) => {
    const s = clean(v);
    if (s) return `<span class="gp2-dot-val">${esc(s)}</span>`;
    return `<span class="gp2-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  return `
<style>
  @page { size: A4; margin: 13mm 15mm 12mm 15mm; }
  .gp2-page {
    font-size: 10.2pt;
    line-height: 1.56;
    color: #000;
  }
  .gp2-title {
    text-align: center;
    font-size: 15.5pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 0 0 18px 0;
  }
  .gp2-hdr-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 18px;
    line-height: 1.65;
  }
  .gp2-hdr-left {
    width: 60%;
    overflow-wrap: anywhere;
  }
  .gp2-hdr-right {
    width: 36%;
    padding-top: 24px;
    overflow-wrap: anywhere;
  }
  .gp2-dot-blank {
    display: inline-block;
    border-bottom: 1.3px dotted #000;
    height: 0.95em;
    vertical-align: baseline;
  }
  .gp2-dot-val {
    font-weight: 700;
    border-bottom: 1.3px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .gp2-subject {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 0 0 22px 0;
    text-align: center;
    font-size: 10.4pt;
    overflow-wrap: anywhere;
  }
  .gp2-applicant {
    margin: 0 0 20px 0;
    line-height: 1.82;
    overflow-wrap: anywhere;
  }
  .gp2-app-row {
    margin-bottom: 2px;
    overflow-wrap: anywhere;
  }
  .gp2-body {
    text-indent: 58px;
    text-align: left;
    margin: 0 0 18px 0;
    line-height: 1.78;
    overflow-wrap: anywhere;
  }
  .gp2-sig-wrap {
    display: flex;
    justify-content: flex-end;
    margin: 8px 0 26px 0;
    break-inside: avoid;
  }
  .gp2-sig-box {
    width: 240px;
    text-align: center;
    font-weight: 700;
  }
  .gp2-sig-space {
    min-height: 44px;
  }
  .gp2-sig-line {
    border-bottom: 1.3px dotted #000;
    width: 100%;
    height: 1px;
  }
  .gp2-encl-title {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin-bottom: 4px;
  }
  .gp2-encl-list {
    line-height: 1.78;
    margin-bottom: 6px;
    overflow-wrap: anywhere;
  }
  .gp2-bottom-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    break-inside: avoid;
  }
  .gp2-bottom-left {
    width: 48%;
    line-height: 1.85;
  }
  .gp2-office-box {
    width: 48%;
    max-width: 265px;
    border: 1.6px solid #000;
    padding: 8px 12px 18px 12px;
    line-height: 1.8;
    break-inside: avoid;
  }
  .gp2-office-title {
    text-align: center;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    font-size: 11pt;
    margin-bottom: 6px;
  }
</style>

<div class="gp2-page">
  <div class="gp2-title">મિલ્કતની આકારણીમાં બોજો કમી કરવાની અરજી.</div>

  <div class="gp2-hdr-grid">
    <div class="gp2-hdr-left">
      <div>પ્રતિ</div>
      <div>તલાટી કમ મંત્રી શ્રી,</div>
      <div>${dotField(d.panchayat_name, 150)}.</div>
      <div>તા:- ${dotField(d.office_taluka, 80)}, જિ:- ${dotField(d.office_district, 70)}</div>
    </div>
    <div class="gp2-hdr-right">
      <div>તા:- ${clean(appDate) ? `<span class="gp2-dot-val">${esc(appDate)}</span>` : '<span class="gp2-dot-blank" style="min-width:110px"></span>'}</div>
      <div>મો. નંબર :- ${dotField(d.mobile, 105)}</div>
    </div>
  </div>

  <div class="gp2-subject">
    વિષય :- મિલ્કતની આકારણી નંબર ${dotField(d.property_assessment_no, 165)}માંથી બોજો કમી કરવા બાબત...
  </div>

  <div class="gp2-applicant">
    <div class="gp2-app-row">અરજદાર :- ${fullDotRow(d.name, 360)}</div>
    <div class="gp2-app-row">રહે :- ${dotField(d.current_address, 185)} ગામ :- ${dotField(d.village, 145)}</div>
    <div class="gp2-app-row">તા:- ${dotField(d.taluka, 185)}, જિલ્લો:- ${dotField(d.district, 145)}</div>
  </div>

  <p class="gp2-body">
    સવિનય ઉપરોકત વિષય ના અનુસંધાને જણાવવાનું કે મોજે ગામ ${dotField(d.village, 100)}, તાલુકા ${dotField(d.taluka, 100)}, જિલ્લો :- ${dotField(d.district, 95)}ના મિલકત નંબર ${dotField(d.property_assessment_no, 100)} અમો અરજદાર ના સ્વતંત્ર / સંયુક્ત નામે ચાલે છે. જે મિલકત ઉપર રૂ/- ${dotField(d.encumbrance_amount, 95)}નો ${dotField(d.encumbrance_institution, 120)} બેંક / મંડળી / સંસ્થા / સરકારી / અન્ય નો બોજો દાખલ કરવામાં આવેલ. જે મિલ્કત ઉપર નો બોજો ભરપાઈ થઈ ગયો હોય સદર મિલ્કત નંબર માંથી બોજો કમી કરવા વિનંતી છે. આ સાથે નીચે મુજબના કાગળો / આધારો / પુરાવાઓ સામેલ છે.. આભાર
  </p>

  <div class="gp2-sig-wrap">
    <div class="gp2-sig-box">
      <div>અરજદાર ની સહી</div>
      <div class="gp2-sig-space"></div>
      <div class="gp2-sig-line"></div>
    </div>
  </div>

  <div class="gp2-encl-title">બિડાણ/ આધાર/ પુરાવા</div>
  <div class="gp2-encl-list">
    <div>(૧) મિલ્કત ની આકારણી (અસલ)</div>
    <div>(૨) પંચાયતનું લ્હેણું ભરપાઈ થયેલ છે તેનો દાખલો (સદર મિલ્કત પૂરતુ)</div>
    <div>(૩) બેંક / મંડળી / સંસ્થા / સરકારી / અન્ય નો બોજો મુક્તિ કરવા અંગેનો દાખલો,</div>
  </div>

  <div class="gp2-bottom-grid">
    <div class="gp2-bottom-left">
      <div>(૪) અરજદાર નું આધાર કાર્ડ</div>
      <div>(૫) અન્ય</div>
    </div>
    <div class="gp2-office-box">
      <div class="gp2-office-title">કચેરી ના ઉપયોગ માટે.</div>
      <div>ઠરાવ નંબર :-</div>
      <div>તારીખ :-</div>
      <div>નિર્ણય:-</div>
    </div>
  </div>
</div>
`;
}
