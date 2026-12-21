import { clean, date, esc } from '../../shared/helpers.js';

export default function renderGpNaConstructionPermission(d = {}) {
  const appDate = date(d.date);

  const dotField = (v, minWidthPx = 110) => {
    const s = clean(v);
    if (s) return `<span class="gp7-dot-val">${esc(s)}</span>`;
    return `<span class="gp7-dot-blank" style="min-width:${minWidthPx}px"></span>`;
  };

  return `
<style>
  @page { size: A4; margin: 13mm 15mm 11mm 15mm; }
  .gp7-page {
    font-size: 10pt;
    line-height: 1.54;
    color: #000;
  }
  .gp7-title {
    text-align: center;
    font-size: 15pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 0 0 16px 0;
  }
  .gp7-hdr-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 14px;
    line-height: 1.62;
  }
  .gp7-hdr-left {
    width: 60%;
    overflow-wrap: anywhere;
  }
  .gp7-hdr-right {
    width: 36%;
    padding-top: 22px;
    overflow-wrap: anywhere;
  }
  .gp7-dot-blank {
    display: inline-block;
    border-bottom: 1.3px dotted #000;
    height: 0.95em;
    vertical-align: baseline;
  }
  .gp7-dot-val {
    font-weight: 700;
    border-bottom: 1.3px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .gp7-subject {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin: 0 0 18px 0;
    text-align: center;
    font-size: 10.2pt;
    line-height: 1.7;
    overflow-wrap: anywhere;
  }
  .gp7-applicant {
    margin: 0 0 16px 0;
    line-height: 1.78;
    overflow-wrap: anywhere;
  }
  .gp7-app-row {
    margin-bottom: 2px;
    overflow-wrap: anywhere;
  }
  .gp7-body {
    text-indent: 56px;
    text-align: left;
    margin: 0 0 16px 0;
    line-height: 1.74;
    overflow-wrap: anywhere;
  }
  .gp7-sig-wrap {
    display: flex;
    justify-content: flex-end;
    margin: 8px 0 24px 0;
    break-inside: avoid;
  }
  .gp7-sig-box {
    width: 240px;
    text-align: center;
    font-weight: 700;
  }
  .gp7-sig-space {
    min-height: 44px;
  }
  .gp7-sig-line {
    border-bottom: 1.3px dotted #000;
    width: 100%;
    height: 1px;
  }
  .gp7-bottom-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 14px;
    break-inside: avoid;
  }
  .gp7-encl-col {
    width: 58%;
    line-height: 1.76;
    font-size: 9.7pt;
    overflow-wrap: anywhere;
  }
  .gp7-encl-title {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    margin-bottom: 4px;
    font-size: 10pt;
  }
  .gp7-office-box {
    width: 40%;
    max-width: 255px;
    border: 1.6px solid #000;
    padding: 10px 12px 48px 12px;
    margin-top: 22px;
    line-height: 1.85;
    break-inside: avoid;
  }
  .gp7-office-title {
    text-align: center;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 3px;
    font-size: 10.8pt;
    margin-bottom: 6px;
  }
</style>

<div class="gp7-page">
  <div class="gp7-title">બિનખેતીના બાંધકામની પરવાનગી મેળવવાની અરજી</div>

  <div class="gp7-hdr-grid">
    <div class="gp7-hdr-left">
      <div>પ્રતિ</div>
      <div>તલાટી કમ મંત્રી શ્રી,</div>
      <div>${dotField(d.panchayat_name, 150)}.</div>
      <div>તા:- ${dotField(d.office_taluka, 80)}, જિ:- ${dotField(d.office_district, 70)}</div>
    </div>
    <div class="gp7-hdr-right">
      <div>તા:- ${dotField(appDate, 110)}</div>
      <div>મો. નંબર :- ${dotField(d.mobile, 105)}</div>
    </div>
  </div>

  <div class="gp7-subject">
    વિષય :- મોજે ગામ ${dotField(d.village, 115)}ના રે.સર્વે.નંબર ${dotField(d.revenue_survey_no, 85)} પૈકી મકાન / દુકાન/<br>
    અન્ય ના બાંધકામ ની પરવાનગી બાબત...
  </div>

  <div class="gp7-applicant">
    <div class="gp7-app-row">અરજદાર :- ${dotField(d.name, 360)}</div>
    <div class="gp7-app-row">રહે :- ${dotField(d.current_address, 185)} ગામ :- ${dotField(d.village, 145)}</div>
    <div class="gp7-app-row">તા:- ${dotField(d.taluka, 185)}, જિલ્લો:- ${dotField(d.district, 145)}</div>
  </div>

  <p class="gp7-body">
    સવિનય ઉપરોકત વિષયના અનુસંધાને જણાવવાનું કે મોજે ગામ ${dotField(d.village, 95)}, તાલુકા ${dotField(d.taluka, 95)}, જિલ્લો :- ${dotField(d.district, 90)}ના રે.સર્વે નંબર ${dotField(d.revenue_survey_no, 90)} પૈકી ${dotField(d.plot_area, 95)} ચો. મી (ચો. ફૂટ) વાળા બિનખેતી ના ખુલ્લા / બાંધકામ વાળા જમીન માં દુકાન / મકાન / ગોડાઉન નું નવીન બાંધકામ કરવા / ફરી બાંધકામ કરવા પરવાનગી આપવા વિનંતી છે. આ સાથે નીચે મુજબના કાગળો / આધારો / પુરાવાઓ સામેલ છે.. આભાર
  </p>

  <div class="gp7-sig-wrap">
    <div class="gp7-sig-box">
      <div>અરજદાર ની સહી</div>
      <div class="gp7-sig-space"></div>
      <div class="gp7-sig-line"></div>
    </div>
  </div>

  <div class="gp7-bottom-grid">
    <div class="gp7-encl-col">
      <div class="gp7-encl-title">બિડાણ/ આધાર/ પુરાવા</div>
      <div>(૧) દસ્તાવેજ ની નકલ (નવીન બાંધકામના કિસ્સામાં)</div>
      <div>(૨) મિલ્કતની આકરણીની નકલ (ફરી બાંધકામ ના કિસ્સામાં)</div>
      <div>(૩) પંચાયતનું લ્હેણું ભરપાઈ થયેલ છે તેનો દાખલો<br>(ફરી બાંધકામના કિસ્સામાં, સદર મિલ્કત નંબર પૂરતું)</div>
      <div>(૪) અરજદાર નું આધાર કાર્ડ</div>
      <div>(૫) નળ કનેક્શનની પાવતી (નવીન બાંધકામ ના કિસ્સામાં)</div>
      <div>(૬) અન્ય</div>
    </div>
    <div class="gp7-office-box">
      <div class="gp7-office-title">કચેરીના ઉપયોગ માટે.</div>
      <div>ઠરાવ નંબર :-</div>
      <div>તારીખ :-</div>
      <div>નિર્ણય:-</div>
    </div>
  </div>
</div>
`;
}
