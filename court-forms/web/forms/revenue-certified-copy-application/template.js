import { clean, date, esc, field } from '../../shared/helpers.js';

const cellVal = (v) => (clean(v) ? `<span class="rc38-bold">${esc(clean(v))}</span>` : '');

const CHECKLIST_ROWS = [
  { num: '૧', label: 'અરજી પત્ર (પરિશિષ્ટ–૧/૩૮)', key: 'checklist_1_status' },
  { num: '૨', label: 'નિયત કોર્ટ ફી સ્ટેમ્પ લગાવેલ છે ?', key: 'checklist_2_status' },
  { num: '૩', label: 'ડિપોઝીટની રકમ ભરેલ છે ?', key: 'checklist_3_status' },
  { num: '૪', label: 'મિલ્કતની માલિકીની પુરાવા', key: 'checklist_4_status' },
  { num: '૫', label: 'બાર-કોડ છે ?', key: 'checklist_5_status' },
];

export default function renderRevenueCertifiedCopyApplication(d = {}) {
  const appDate = date(d.date);
  const hasAddr = clean(d.current_address) !== '';
  const addrHtml = hasAddr
    ? `<span class="filled">${esc(clean(d.current_address))}</span>`
    : `<span class="blank" style="min-width:190px"></span><br><span class="blank" style="min-width:245px"></span><br><span class="blank" style="min-width:245px"></span>`;

  const attachRows = ['૧', '૨', '૩', '૪']
    .map((gu, idx) => {
      const val = clean(d[`attachment_${idx + 1}`]);
      return `<div>${gu}. ${val ? field(val, 220) : ''}</div>`;
    })
    .join('');

  const checklistRows = CHECKLIST_ROWS.map(
    (r) => `
      <tr>
        <td class="rc38-center">${r.num}</td>
        <td>${r.label}</td>
        <td class="rc38-center">${cellVal(d[r.key])}</td>
        <td></td>
      </tr>`,
  ).join('');

  return `
<style>
  .rc38-page {
    font-size: 10.6pt;
    line-height: 1.68;
    color: #000;
  }
  .rc38-bold {
    font-weight: 700;
    color: #000;
  }
  .rc38-center {
    text-align: center;
  }
  .rc38-p1-hdr {
    text-align: center;
    font-weight: 700;
    font-size: 12pt;
    text-decoration: underline;
    margin: 4px 0 18px 0;
    line-height: 1.55;
  }
  .rc38-kv {
    display: grid;
    grid-template-columns: 155px 22px 1fr;
    row-gap: 10px;
    margin-bottom: 18px;
  }
  .rc38-para {
    text-indent: 42px;
    text-align: left;
    margin: 8px 0 18px 0;
    line-height: 1.72;
  }
  .rc38-ul {
    text-decoration: underline;
    font-weight: 700;
    margin-bottom: 10px;
  }
  .rc38-p1-list {
    margin: 6px 0 0 0;
    line-height: 1.9;
  }
  .rc38-p2-hdr {
    text-align: center;
    margin: 0 0 14px 0;
    line-height: 1.5;
  }
  .rc38-p2-hdr-sub {
    font-size: 11.2pt;
    font-weight: 700;
  }
  .rc38-p2-top-right {
    margin-left: 44%;
    line-height: 1.65;
    margin-bottom: 10px;
    overflow-wrap: anywhere;
  }
  .rc38-to {
    line-height: 1.55;
    margin-bottom: 10px;
  }
  .rc38-subj {
    margin: 6px 0 8px 34%;
    font-weight: 700;
  }
  .rc38-p2-body {
    text-indent: 42px;
    margin: 6px 0 10px 0;
    line-height: 1.62;
  }
  .rc38-q-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 4px;
    line-height: 1.58;
  }
  .rc38-q-num {
    width: 20px;
    flex-shrink: 0;
  }
  .rc38-q-body {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .rc38-sub-list {
    margin: 2px 0 6px 32px;
  }
  .rc38-sub-row {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 4px;
    line-height: 1.55;
  }
  .rc38-foot-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 30px;
    break-inside: avoid;
  }
  .rc38-foot-left {
    line-height: 1.65;
  }
  .rc38-sig-right {
    text-align: right;
    line-height: 1.45;
  }
  .rc38-sig-lbl {
    white-space: nowrap;
  }
  .rc38-attach {
    margin-top: 12px;
    line-height: 1.55;
  }
  .rc38-p3-hdr {
    text-align: center;
    margin: 2px 0 20px 0;
    line-height: 1.5;
    font-size: 11pt;
  }
  .rc38-p3-tbl {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 18px;
  }
  .rc38-p3-tbl th,
  .rc38-p3-tbl td {
    border: 1px solid #000;
    padding: 4px 8px;
    font-size: 10.2pt;
    line-height: 1.42;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  .rc38-p3-tbl th {
    font-weight: 700;
    text-align: left;
  }
  .rc38-note-row {
    display: flex;
    align-items: flex-start;
    gap: 28px;
    margin-top: 18px;
    line-height: 1.62;
  }
  .rc38-note-lbl {
    flex-shrink: 0;
  }
  .rc38-p3-office {
    text-align: center;
    margin-top: 32px;
    line-height: 1.65;
    break-inside: avoid;
  }
</style>

<!-- PAGE 1 -->
<div class="rc38-page">
  <div class="rc38-p1-hdr">
    મુદા નં. ૩૮<br>
    નકલ માટેની અરજી નિકાલ કરવા બાબત
  </div>

  <div class="rc38-kv">
    <div>૧. જોગવાઇ</div><div>:</div><div>ગુજરાત જમીન મહેસુલ નિયમો –૧૯૭૨ ની જોગવાઇ મુજબ</div>
    <div>૨. અરજી કોને</div><div>:</div><div>જિલ્લા કલેકટરશ્રીને, પરિશિષ્ટ–૧/૩૮ મુજબ કરવી</div>
    <div>૩. ડિપોઝીટની રકમ</div><div>:</div><div>રૂા ૨૦/- રોકડમાં સિવિક સેન્ટરમાં ભરવી.</div>
    <div>૪. નિકાલની સમય</div><div>:</div><div>૧૫ દિવસ મર્યાદા</div>
  </div>

  <p class="rc38-para">
    અરજદારશ્રીએ અરજીમાં સંપૂર્ણ વિગતો સ્પષ્ટ રીતે વાંચી શકાય તેવી રીતે ભરવાની રહેશે. તેમજ અરજી સાથે માગ્યા મુજબના તમામ પુરાવાઓની પ્રમાણિત નકલ બીડવાની રહેશે. આ ઉપરાંત અરજી સાથે આપેલ ચેકલીસ્ટમાં તમામ મુદાઓના જવાબ અવશ્ય આપવાના રહેશે. જો એક પણ વિગત અધૂરી હશે કે પુરાવા રજુ કરેલ નહીં હોય તો અરજી પત્ર સ્વીકારવામાં આવશે નહી.
  </p>

  <div class="rc38-ul">અરજી ફોર્મ સાથે નીચે મુજબના જબનાં પુરાવાઓ સામેલ કરવાના રહેશે.</div>
  <div class="rc38-p1-list">
    <div>૧. રૂા ૨૦/- ડિપોઝીટ ભરેલ હોવા અંગેની પહોંચની ઝેરોક્ષ નકલ.</div>
    <div>૨. જેની નકલ જરૂરી હોય તે મિલ્કતની માલિકીના પુરાવા.</div>
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 2 -->
<div class="rc38-page" style="font-size:10.1pt; line-height:1.58;">
  <div class="rc38-p2-hdr">
    <div>પરિશિષ્ટ:- ૧/૩૮</div>
    <div class="rc38-p2-hdr-sub">પ્રમાણિત નકલો મેળવવા બાબતનું અરજીપત્ર</div>
  </div>

  <div class="rc38-p2-top-right">
    <div>અરજદારનું નામ : ${field(d.name, 190)}</div>
    <div>સરનામું : ${addrHtml}</div>
    <div>તારીખ : ${field(appDate, 175)}</div>
  </div>

  <div class="rc38-to">
    પ્રતિ,<br>
    સંબંધિત શાખાધિકારીશ્રી,<br>
    કલેકટર અને જિલ્લા મેજીસ્ટ્રેટશ્રીની કચેરી,<br>
    ${field(d.district, 165)}
  </div>

  <div class="rc38-subj">વિષય : પ્રમાણિત નકલો મેળવવા બાબત.</div>

  <p class="rc38-p2-body">
    ઉપરોકત વિષય અન્વયે સવિનય જણાવવાનું કે, નીચે જણાવેલ વિગતો ધ્યાને લઇ અમોએ માગ્યા મુજબની પ્રમાણિત નકલ આપવા વિનંતી છે. આ અંગે નિયમો મુજબ જે કાંઇ રકમ ભરવાની હશે તે અમો ભરવા સંમત છીએ.
  </p>

  <div class="rc38-q-row">
    <span class="rc38-q-num">૧.</span>
    <div class="rc38-q-body">
      <div>કઇ શાખાના હુકમથી / પત્રની નકલની જરૂર છે ? :</div>
      <div class="rc38-sub-list">
        <div class="rc38-sub-row">
          <span class="rc38-q-num">૧.</span>
          <div class="rc38-q-body">
            શેની નકલ જોઇએ છે : ${clean(d.copy_document_type) ? field(d.copy_document_type, 180) : ''}<br>
            (પત્ર, હુકમ, સનદ, પ્ર.પત્ર, અન્ય)
          </div>
        </div>
        <div class="rc38-sub-row">
          <span class="rc38-q-num">૨.</span>
          <div class="rc38-q-body">શાખા કચેરીનું નામ : ${clean(d.branch_office_name) ? field(d.branch_office_name, 190) : ''}</div>
        </div>
        <div class="rc38-sub-row">
          <span class="rc38-q-num">૩.</span>
          <div class="rc38-q-body">પત્ર/ હુકમ વિગેરે ના નંબર તારીખ : ${clean(d.order_number_date) ? field(d.order_number_date, 165) : ''}</div>
        </div>
        <div class="rc38-sub-row">
          <span class="rc38-q-num">૪.</span>
          <div class="rc38-q-body">
            સનદના કિસ્સામા ગામ દફતર રેકર્ડ, : ${clean(d.village_record_details) ? field(d.village_record_details, 155) : ''}<br>
            (ગામ/ સેકટર/ સર્વે નં./પ્લોટ નંબર)
          </div>
        </div>
      </div>
    </div>
  </div>

  <div class="rc38-q-row">
    <span class="rc38-q-num">૨.</span>
    <div class="rc38-q-body">નકલ કયા કામે જરૂર છે? તેની વિગત : ${clean(d.purpose) ? field(d.purpose, 200) : ''}</div>
  </div>

  <div class="rc38-q-row">
    <span class="rc38-q-num">૩.</span>
    <div class="rc38-q-body">
      શહેરી જમીનની ટોચમર્યાદા ધારા હેઠળની : તેમજ એગ્રી લેન્ડ સીલીંગ, ગણોતધારાની નકલ માટે અરજી કરેલ હોય તો તેના હીત સંબંધી પુરાવા (દા.ત ગામ ન.નં. ૭ / ૧૨ ના ઉતારાની નકલ, ફોર્મ ના હુકમની નકલ, પ્લોટ ફાળવણીના હુકમની નકલ વિગેરે)${clean(d.ulc_interest_proof) ? ' : ' + field(d.ulc_interest_proof, 190) : ''}
    </div>
  </div>

  <div class="rc38-foot-row">
    <div class="rc38-foot-left">
      <div>સ્થળ : ${clean(d.place) ? field(d.place, 120) : ''}</div>
      <div>તારીખ : ${appDate ? field(appDate, 120) : ''}</div>
    </div>
    <div class="rc38-sig-right">
      .............................................<br>
      <span class="rc38-sig-lbl">અરજદારની સહી / નામ / અંગુઠાનું નિશાન</span>
    </div>
  </div>

  <div class="rc38-attach">
    <div>બિડાણ :</div>
    ${attachRows}
  </div>
</div>

<div class="new-page"></div>

<!-- PAGE 3 -->
<div class="rc38-page" style="font-size:10.2pt; line-height:1.58;">
  <div class="rc38-p3-hdr">
    <div>(મુદા નં.૩૮)</div>
    <div>ચેકલીસ્ટ</div>
    <div>પ્રમાણિત નકલ મેળવવા બાબત.</div>
    <div>(અરજદારે અરજી સાથે રજુ કરવાનું રહેશે.)</div>
  </div>

  <table class="rc38-p3-tbl">
    <thead>
      <tr>
        <th style="width:9%;">અ.નં.</th>
        <th style="width:45%;">વિગત</th>
        <th style="width:28%;">હા/ના/લાગુપડતું નથી</th>
        <th style="width:18%;">પાન નંબર</th>
      </tr>
    </thead>
    <tbody>
      ${checklistRows}
    </tbody>
  </table>

  <div class="rc38-foot-row">
    <div class="rc38-foot-left">
      <div>સ્થળ : ${clean(d.place) ? field(d.place, 120) : ''}</div>
      <div>તારીખ : ${appDate ? field(appDate, 120) : ''}</div>
    </div>
    <div class="rc38-sig-right">
      .......................................<br>
      <span class="rc38-sig-lbl">અરજદારની સહી / નામ</span>
    </div>
  </div>

  <div class="rc38-note-row">
    <div class="rc38-note-lbl">નોંધ :</div>
    <div>
      ચેકલીસ્ટના કોલમ નં.૩ માં '' હા/ના અથવા લાગુ પડતા નથી'' તેમ સ્પષ્ટ દર્શાવવું તથા સામેલ કરેલ પુરાવા કયા પાન નંબર ઉપર છે તે પણ દર્શાવવું. આ પૈકીના એક પણ મુદાની પુર્તતા બાકી હશે તો અરજી પત્રક સ્વીકારવામાં આવશે નહી જેની ખાસ નોંધ લેવી.
    </div>
  </div>

  <div class="rc38-p3-office">
    <div class="rc38-bold">અરજીપત્રક સ્વીકાર્યું</div>
    <div style="margin-top:24px;">........................................................</div>
    <div>
      જન સેવા કેન્દ્ર ફરજ પરના<br>
      કર્મચારીની સહી / નામ / સિક્કો / તારીખ
    </div>
  </div>
</div>
`;
}
