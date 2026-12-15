import { clean, date, esc, field, tick } from '../../shared/helpers.js';

const cv = (v) => {
  const c = clean(v);
  return c ? `<span style="font-weight:700;">${esc(c)}</span>` : '';
};

export default function renderEws10PercentIncomeAssetForm(d = {}) {
  const formattedDate = date(d.date);

  const nameBlock = [clean(d.name), clean(d.aadhaar_number) ? `આધાર નં.: ${clean(d.aadhaar_number)}` : '']
    .filter(Boolean)
    .map((s) => `<div>${cv(s)}</div>`)
    .join('');

  const addrBlock = [
    clean(d.current_address) ? `<div>(૧) ${cv(d.current_address)}</div>` : '',
    clean(d.permanent_address) ? `<div>(૨) ${cv(d.permanent_address)}</div>` : '',
    clean(d.mobile) ? `<div>(૩) ${cv(d.mobile)}</div>` : '',
  ].join('');

  const dobPlaceBlock = [
    clean(d.birth_date) ? `<div>જન્મ તારીખ: ${cv(date(d.birth_date))}</div>` : '',
    clean(d.birth_place) ? `<div>જન્મ સ્થળ: ${cv(d.birth_place)}</div>` : '',
  ].join('');

  const relCasteBlock = [clean(d.religion), clean(d.caste_subcaste)].filter(Boolean).join(' / ');

  const renderFamCells = (nameVal, prefix) => `
    <td>${cv(nameVal)}</td>
    <td style="text-align:center;">${cv(d[`${prefix}_age`])}</td>
    <td>${cv(d[`${prefix}_occupation`])}</td>
    <td>${cv(d[`${prefix}_work_address`])}</td>
    <td>${cv(d[`${prefix}_annual_income`])}</td>
    <td>${cv(d[`${prefix}_remark`])}</td>
  `;

  const renderEmpRow = (idx, guNum) => `
    <tr>
      <td style="text-align:center;">(${guNum})</td>
      <td>${cv(d[`emp_${idx}_name`])}</td>
      <td>${cv(d[`emp_${idx}_relation`])}</td>
      <td>${cv(d[`emp_${idx}_org_details`])}</td>
      <td>${cv(d[`emp_${idx}_designation`])}</td>
      <td>${cv(d[`emp_${idx}_annual_income`])}</td>
    </tr>
  `;

  const renderAgriRow = (idx, guNum) => `
    <tr>
      <td style="text-align:center;">(${guNum})</td>
      <td>${cv(d[`agri_${idx}_name`])}</td>
      <td>${cv(d[`agri_${idx}_relation`])}</td>
      <td>${cv(d[`agri_${idx}_place`])}</td>
      <td>${cv(d[`agri_${idx}_area_acres`])}</td>
      <td>${cv(d[`agri_${idx}_annual_income`])}</td>
    </tr>
  `;

  const plotAreaType = clean(d.plot_area_type);
  const isMuni = plotAreaType === 'નગરપાલિકા અથવા મહા નગરપાલિકા વિસ્તાર';
  const isNonMuni = plotAreaType === 'નગરપાલિકા અથવા મહાનગરપાલિકા સિવાયનો વિસ્તાર';

  const row11_4Val = [clean(d.flat1_owner_name), clean(d.flat1_owner_relation)]
    .filter(Boolean)
    .join(' — ');

  return `
<style>
  .e10-res { font-size: 9pt; text-align: center; line-height: 1.35; margin-bottom: 2px; }
  .e10-annex { font-size: 10pt; font-weight: 700; text-align: center; margin-bottom: 4px; }
  .e10-main-title { text-align: center; font-weight: 700; font-size: 11.2pt; line-height: 1.42; margin-bottom: 2px; }
  .e10-sub { text-align: center; font-size: 9.8pt; line-height: 1.35; margin-bottom: 6px; }
  .e10-borderless, .e10-borderless td, .e10-borderless th { border: none !important; }
  .e10-photo {
    width: 100px;
    min-height: 92px;
    border: 1.5px solid #000;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-left: auto;
    font-size: 10pt;
  }
  .e10-intro { text-align: justify; line-height: 1.48; font-size: 10pt; margin: 4px 0 8px 0; text-indent: 34px; }
  .e10-tbl { font-size: 9.4pt; line-height: 1.35; }
  .e10-tbl th, .e10-tbl td { padding: 3px 5px; vertical-align: top; }
  .e10-c-no { width: 5.5%; text-align: center; }
  .e10-c-lbl { width: 41.5%; }
  .e10-c-col { width: 3%; text-align: center; }
  .e10-c-val { width: 50%; }
  .e10-pgnum { text-align: center; font-size: 9pt; margin-top: 6px; }
  .e10-cb {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 15px;
    height: 12px;
    border: 1px solid #000;
    font-size: 9pt;
    font-weight: 700;
    line-height: 1;
    vertical-align: middle;
  }
  .e10-para { text-align: justify; text-indent: 34px; line-height: 1.55; font-size: 10.2pt; margin: 6px 0; }
  .e10-li { display: flex; gap: 10px; margin-bottom: 6px; font-size: 10pt; line-height: 1.45; }
  .e10-li-n { width: 28px; flex-shrink: 0; }
  .e10-li-t { flex: 1; text-align: justify; }
</style>

<!-- PAGE 1 -->
<div class="e10-res">
  સામાજિક ન્યાય અને અધિકારીતા વિભાગના તા.૧૧/૨/૨૦૧૯ના ઠરાવ ક્રમાંક:ઇ.ડબલ્યુ.એસ./૧૨૨૦૧૯/૪૫૯૦૩/અ સાથેનું બિડાણ
</div>
<div class="e10-annex">Annexure – II (A)</div>
<div class="e10-main-title">
  ભારત સરકાર હેઠળની સેવાઓમાં/ નોકરીઓમાં તથા શૈક્ષણિક પ્રવેશ માટે આર્થિક રીતે<br/>
  નબળા વર્ગના ઉમેદવારોએ અનામતનો લાભ લેવા માટે આવક અને અસ્કયામત (Income<br/>
  and Asset) પ્રમાણપત્ર મેળવવા માટેના અરજીપત્રકનો નમૂનો
</div>
<div class="e10-sub" style="text-decoration:underline; font-weight:700;">
  ફક્ત ભારત સરકાર હેઠળના અનામતના હેતુ માટે જ
</div>
<div class="e10-sub">
  (કેન્દ્ર સરકારની અનુસુચિત જાતિ, અનુસુચિત જનજાતિ અને અન્ય પછાત વર્ગની યાદી ધ્યાને લેવાની રહેશે.)
</div>

<table class="e10-borderless" style="margin-bottom:4px;">
  <tbody>
    <tr>
      <td style="width:65%; padding:0; font-size:10pt; line-height:1.55;">
        <div>પ્રતિ</div>
        <div>${field(d.to_officer, 155)}</div>
        <div>${field(d.office_taluka, 155)}</div>
        <div>${field(d.district, 155)}</div>
      </td>
      <td style="width:35%; padding:0;">
        <div class="e10-photo">ફોટો</div>
      </td>
    </tr>
  </tbody>
</table>

<div style="font-size:10pt; margin-bottom:2px;">શ્રીમાન,</div>
<p class="e10-intro">
  ભારત સરકાર હેઠળની નોકરીઓમાં નિમણૂંક માટે અને શૈક્ષણિક સંસ્થાઓમાં પ્રવેશ મેળવતી વખતે આર્થિક રીતે નબળા વર્ગના ઉમેદવાર તરીકે અનામતનો લાભ મેળવવાના હેતુ માટે મને આર્થિક રીતે નબળા વર્ગમાં હોવા અંગે આવક અને અસ્કયામત (Income and Asset) પ્રમાણપત્ર આપવા વિનંતી છે. મારી તથા મારા કુટુંબની જરૂરી વિગતો નીચે પ્રમાણે છે.
</p>

<table class="e10-tbl">
  <tbody>
    <tr>
      <td class="e10-c-no">૧</td>
      <td class="e10-c-lbl">અરજદારનું પૂરું નામ<br/>(આધાર નંબર સહિત)</td>
      <td class="e10-c-col">:</td>
      <td class="e10-c-val">${nameBlock}</td>
    </tr>
    <tr>
      <td class="e10-c-no">૨</td>
      <td class="e10-c-lbl">
        <div>અરજદારનું પુરૂ સરનામું</div>
        <div>(૧) હાલનું</div>
        <div>(૨) કાયમી</div>
        <div>(૩) ટેલીફોન / મોબાઇલ નંબર</div>
      </td>
      <td class="e10-c-col">:</td>
      <td class="e10-c-val">${addrBlock}</td>
    </tr>
    <tr>
      <td class="e10-c-no">૩</td>
      <td class="e10-c-lbl">અરજદારની જન્મ તારીખ તથા જન્મ સ્થળ</td>
      <td class="e10-c-col">:</td>
      <td class="e10-c-val">${dobPlaceBlock}</td>
    </tr>
    <tr>
      <td class="e10-c-no">૪</td>
      <td class="e10-c-lbl">અરજદારનું મુળ વતન</td>
      <td class="e10-c-col">:</td>
      <td class="e10-c-val">${cv(d.native_place)}</td>
    </tr>
    <tr>
      <td class="e10-c-no">૫</td>
      <td class="e10-c-lbl">ધર્મ / જાતિ / પેટાજાતિ</td>
      <td class="e10-c-col">:</td>
      <td class="e10-c-val">${cv(relCasteBlock)}</td>
    </tr>
    <tr>
      <td class="e10-c-no">૬</td>
      <td class="e10-c-lbl">પ્રમાણપત્ર મેળવવાનો હેતુ</td>
      <td class="e10-c-col">:</td>
      <td class="e10-c-val">${cv(d.purpose)}</td>
    </tr>
  </tbody>
</table>

<!-- PAGE 2 -->
<div class="new-page">
  <table class="e10-tbl">
    <tbody>
      <tr>
        <td class="e10-c-no">૭</td>
        <td class="e10-c-lbl">કુટુંબના બધા સભ્યોની સંખ્યા</td>
        <td class="e10-c-col"></td>
        <td class="e10-c-val">${cv(d.family_total_members)}</td>
      </tr>
      <tr>
        <td class="e10-c-no">૮</td>
        <td colspan="3" style="padding:0;">
          <div style="padding:3px 5px; border-bottom:1px solid #000;">અરજદારના કુટુંબના સભ્યોના ધંધા/વ્યવસાયની વિગત</div>
          <table class="e10-tbl" style="font-size:8.6pt; border-collapse:collapse;">
            <thead>
              <tr>
                <th rowspan="2" style="width:5%; border-top:none; border-left:none;">અ.નં.</th>
                <th rowspan="2" style="width:20%; border-top:none;">કુટુંબના સભ્યોની વિગત</th>
                <th rowspan="2" style="width:17%; border-top:none;">નામ</th>
                <th rowspan="2" style="width:7%; border-top:none;">ઉમર વર્ષ</th>
                <th rowspan="2" style="width:14%; border-top:none;">વ્યવસાય/ધંધો</th>
                <th colspan="2" style="width:27%; border-top:none;">વ્યવસાય/ધંધાનું</th>
                <th rowspan="2" style="width:10%; border-top:none; border-right:none;">નોંધ</th>
              </tr>
              <tr>
                <th style="width:16%;">સરનામું</th>
                <th style="width:11%;">વાર્ષિક આવક</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style="text-align:center; border-left:none;">૧</td>
                <td>અરજદાર</td>
                ${renderFamCells(d.name, 'applicant')}
              </tr>
              <tr>
                <td style="text-align:center; border-left:none;">૨</td>
                <td>અરજદારના પિતા</td>
                ${renderFamCells(d.father_name, 'father')}
              </tr>
              <tr>
                <td style="text-align:center; border-left:none;">૩</td>
                <td>અરજદારના માતા</td>
                ${renderFamCells(d.mother_name, 'mother')}
              </tr>
              <tr>
                <td style="text-align:center; border-left:none;">૪</td>
                <td>અરજદારના પતિ/પત્ની (જે લાગુ પડતું હોય તે)</td>
                ${renderFamCells(d.spouse_name, 'spouse')}
              </tr>
              <tr>
                <td rowspan="3" style="text-align:center; border-left:none;">૫</td>
                <td rowspan="3">અરજદારના ૧૮ વર્ષથી નાની વયના તમામ ભાઈ-બહેનની વિગત<br/>(૧)<br/>(૨)<br/>(૩)</td>
                ${renderFamCells(d.sibling_1_name, 'sibling_1')}
              </tr>
              <tr>${renderFamCells(d.sibling_2_name, 'sibling_2')}</tr>
              <tr>${renderFamCells(d.sibling_3_name, 'sibling_3')}</tr>
              <tr>
                <td rowspan="3" style="text-align:center; border-left:none; border-bottom:none;">૬</td>
                <td rowspan="3" style="border-bottom:none;">અરજદારના ૧૮ વર્ષથી નાની વયના તમામ સંતાનોની વિગત<br/>(૧)<br/>(૨)<br/>(૩)</td>
                ${renderFamCells(d.child_1_name, 'child_1')}
              </tr>
              <tr>${renderFamCells(d.child_2_name, 'child_2')}</tr>
              <tr>${renderFamCells(d.child_3_name, 'child_3')}</tr>
            </tbody>
          </table>
        </td>
      </tr>
      <tr>
        <td class="e10-c-no">૯</td>
        <td colspan="3" style="padding:0;">
          <div style="padding:3px 5px; border-bottom:1px solid #000;">અરજદાર અને /અથવા કુટુંબના સભ્યોની ખાનગી/સરકારી કે અર્ધ સરકારી સંસ્થામાં નોકરીની વિગત</div>
          <table class="e10-tbl" style="font-size:8.8pt;">
            <thead>
              <tr>
                <th style="width:6%; border-top:none; border-left:none;">અ.નં.</th>
                <th style="width:20%; border-top:none;">અરજદાર તથા કુટુંબના સભ્યોના નામ</th>
                <th style="width:15%; border-top:none;">અરજદાર સાથેનો સબંધ</th>
                <th style="width:29%; border-top:none;">નોકરી જ્યાં હોય, તે સંસ્થાનું નામ સરનામું ટેલીફોન નંબર</th>
                <th style="width:15%; border-top:none;">હોદ્દો (લાગુ પડે ત્યાં)</th>
                <th style="width:15%; border-top:none; border-right:none;">વાર્ષિક આવક રૂ.</th>
              </tr>
            </thead>
            <tbody>
              ${renderEmpRow(1, '૧')}
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
  <div class="e10-pgnum">3</div>
</div>

<!-- PAGE 3 -->
<div class="new-page">
  <table class="e10-tbl">
    <tbody>
      <tr>
        <td class="e10-c-no"></td>
        <td colspan="3" style="padding:0;">
          <table class="e10-tbl" style="font-size:8.8pt;">
            <colgroup>
              <col style="width:6%;"/><col style="width:20%;"/><col style="width:15%;"/><col style="width:29%;"/><col style="width:15%;"/><col style="width:15%;"/>
            </colgroup>
            <tbody>
              ${renderEmpRow(2, '૨')}
              ${renderEmpRow(3, '૩')}
              ${renderEmpRow(4, '૪')}
              <tr>
                <td colspan="6" style="border-left:none; border-right:none; border-bottom:none;">
                  (ઉક્ત આવક અંગેના જરૂરી આધારો અલગથી સામેલ કરવા )
                </td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
      <tr>
        <td class="e10-c-no">૧૦</td>
        <td colspan="3" style="padding:0;">
          <div style="padding:3px 5px; border-bottom:1px solid #000;">
            અરજદાર અને અથવા કુટુંબના સભ્યો પૈકી ખેતીની જમીન (Agricultural Land) ધારણ કરતા હોય તો તેની વિગત
          </div>
          <table class="e10-tbl" style="font-size:8.8pt;">
            <thead>
              <tr>
                <th style="width:6%; border-top:none; border-left:none;">અ.નં.</th>
                <th style="width:22%; border-top:none;">અરજદાર અને તેના કુટુંબના સભ્યોના નામ</th>
                <th style="width:16%; border-top:none;">અરજદાર સાથેનો સબંધ</th>
                <th style="width:22%; border-top:none;">ખેતીનું સ્થળ</th>
                <th style="width:16%; border-top:none;">ક્ષેત્રફળ (એકરમાં)</th>
                <th style="width:18%; border-top:none; border-right:none;">ખેતીમાંથી થતી વાર્ષિક આવક રૂ.</th>
              </tr>
            </thead>
            <tbody>
              ${renderAgriRow(1, '૧')}
              ${renderAgriRow(2, '૨')}
              ${renderAgriRow(3, '૩')}
              ${renderAgriRow(4, '૪')}
              <tr>
                <td colspan="6" style="border-left:none; border-right:none; border-bottom:none;">
                  ( (i) એક થી વધુ સ્થળોએ ખેતીની જમીન (Agricultural Land) ધરાવતા હોય તો તેની વિગત પણ દર્શાવવાની રહેશે. (ii) ખેતીની જમીન અંગે ૭/૧૨ના તથા ૮-અના ઉતારાની નકલ સામેલ કરવાની રહેશે.)
                </td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
      <tr>
        <td class="e10-c-no">૧૧</td>
        <td colspan="3" style="padding:0;">
          <div style="padding:3px 5px; border-bottom:1px solid #000;">
            અરજદાર અને/અથવા તેમના કુટુંબના સભ્યોના રહેણાંકના ફ્લેટની વિગત
          </div>
          <table class="e10-tbl" style="font-size:9.2pt;">
            <tbody>
              <tr>
                <td style="width:6%; text-align:center; border-top:none; border-left:none;">(૧)</td>
                <td style="width:28%; border-top:none;">અરજદાર અને / અથવા તેના કુટુંબના સભ્યોની માલીકીના રહેણાંકના ફ્લેટ</td>
                <td style="width:66%; border-top:none; border-right:none;">${cv(d.flat1_owned)}</td>
              </tr>
              <tr>
                <td style="text-align:center; border-left:none;">(૨)</td>
                <td>સ્થળ તથા સરનામું</td>
                <td style="border-right:none;">${cv(d.flat1_address)}</td>
              </tr>
              <tr>
                <td style="text-align:center; border-left:none;">(૩)</td>
                <td>ક્ષેત્રફળ (ચો. ફુટમાં દર્શાવવું)</td>
                <td style="border-right:none;">${cv(d.flat1_area_sqft)}</td>
              </tr>
              <tr>
                <td style="text-align:center; border-left:none; border-bottom:none;">(૪)</td>
                <td style="border-bottom:none;">માલીકી ધરાવનાર સભ્યનું નામ અને અરજદાર સાથે તેનો સબંધ</td>
                <td style="border-right:none; border-bottom:none;">${cv(row11_4Val)}</td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
  <div class="e10-pgnum">4</div>
</div>

<!-- PAGE 4 -->
<div class="new-page">
  <table class="e10-tbl">
    <tbody>
      <tr>
        <td style="width:5.5%;"></td>
        <td style="width:5.5%; text-align:center;">(૫)</td>
        <td style="padding:0;">
          <div style="padding:3px 5px; border-bottom:1px solid #000;">
            એક થી વધુ સ્થળોએ અરજદાર કે તેના કુટુંબીજન ફ્લેટ ધરાવતા હોય તો તેની વિગત
          </div>
          <table class="e10-tbl" style="font-size:9.2pt;">
            <tbody>
              <tr>
                <td style="width:6%; text-align:center; border-top:none; border-left:none;">(૧)</td>
                <td style="width:26%; border-top:none;">માલીકી ધરાવનારનું નામ</td>
                <td style="border-top:none; border-right:none;">${cv(d.flat2_owner_name)}</td>
              </tr>
              <tr>
                <td style="text-align:center; border-left:none;">(૨)</td>
                <td>અરજદાર સાથે સબંધ</td>
                <td style="border-right:none;">${cv(d.flat2_owner_relation)}</td>
              </tr>
              <tr>
                <td style="text-align:center; border-left:none;">(૩)</td>
                <td>ફ્લેટનુ સ્થળ તથા સરનામું</td>
                <td style="border-right:none;">${cv(d.flat2_address)}</td>
              </tr>
              <tr>
                <td style="text-align:center; border-left:none; border-bottom:none;">(૪)</td>
                <td style="border-bottom:none;">ક્ષેત્રફળ (ચો.ફુટમાં દર્શાવવાનું રહેશે)</td>
                <td style="border-right:none; border-bottom:none;">${cv(d.flat2_area_sqft)}</td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
      <tr>
        <td class="e10-c-no">૧૨</td>
        <td colspan="2" style="padding:0;">
          <div style="padding:3px 5px; border-bottom:1px solid #000;">
            અરજદાર અને અથવા તેના કુટુંબીજનોની સ્વમાલીકી/રહેણાંકના પ્લોટ ધરાવતા હોય તો તેની વિગત
          </div>
          <table class="e10-tbl" style="font-size:9.2pt;">
            <tbody>
              <tr>
                <td style="width:6%; text-align:center; border-top:none; border-left:none;">(૧)</td>
                <td style="width:26%; border-top:none;">રહેણાંક પ્લોટની માલીકી ધરાવતા કુટુંબના સભ્યનું નામ</td>
                <td style="border-top:none; border-right:none;">${cv(d.plot_owner_name)}</td>
              </tr>
              <tr>
                <td style="text-align:center; border-left:none;">(૨)</td>
                <td>અરજદાર સાથે તેનો સબંધ</td>
                <td style="border-right:none;">${cv(d.plot_owner_relation)}</td>
              </tr>
              <tr>
                <td style="text-align:center; border-left:none;">(૩)</td>
                <td>રહેણાંકના પ્લોટનો વિસ્તાર (લાગુ પડતું હોય ત્યાં √ કરવું )</td>
                <td style="border-right:none; line-height:1.75;">
                  <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span>(૧) નગરપાલિકા અથવા મહા નગરપાલિકા વિસ્તાર</span>
                    <span class="e10-cb">${tick(isMuni)}</span>
                  </div>
                  <div style="display:flex; justify-content:space-between; align-items:center;">
                    <span>(૨) નગરપાલિકા અથવા મહાનગરપાલિકા સિવાયનો વિસ્તાર</span>
                    <span class="e10-cb">${tick(isNonMuni)}</span>
                  </div>
                </td>
              </tr>
              <tr>
                <td style="text-align:center; border-left:none;">(૪)</td>
                <td>પ્લોટનું સ્થળ તથા સરનામું</td>
                <td style="border-right:none;">${cv(d.plot_address)}</td>
              </tr>
              <tr>
                <td style="text-align:center; border-left:none; border-bottom:none;">(૫)</td>
                <td style="border-bottom:none;">પ્લોટનું ક્ષેત્રફળ (ચો.વારમાં દર્શાવવું)</td>
                <td style="border-right:none; border-bottom:none;">${cv(d.plot_area_sqyd)}</td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
      <tr>
        <td class="e10-c-no">૧૩</td>
        <td colspan="2" style="padding:0;">
          <div style="padding:3px 5px; border-bottom:1px solid #000;">
            અરજદાર અને/અથવા તેના કુટુંબના સભ્યોની નોકરી/ ધંધા/વ્યવસાય/ખેતી (Agricultural Land) સિવાયના અન્ય સ્ત્રોતોમાંથી થતી આવકની વિગત
          </div>
          <table class="e10-tbl" style="font-size:9.2pt;">
            <tbody>
              <tr>
                <td style="width:6%; text-align:center; border-top:none; border-left:none; border-bottom:none;">(૧)</td>
                <td style="width:26%; border-top:none; border-bottom:none;">કુટુંબના સભ્યનું નામ</td>
                <td style="border-top:none; border-right:none; border-bottom:none;">${cv(d.other_income_member_name)}</td>
              </tr>
            </tbody>
          </table>
        </td>
      </tr>
    </tbody>
  </table>
  <div class="e10-pgnum">5</div>
</div>

<!-- PAGE 5 -->
<div class="new-page">
  <table class="e10-tbl" style="margin-bottom:14px;">
    <tbody>
      <tr>
        <td style="width:5.5%;"></td>
        <td style="width:6%; text-align:center;">(૨)</td>
        <td style="width:27%;">આવકના અન્ય સ્ત્રોતોની વિગત (ઉ.ત. ભાડાની/ શેર ડીબેન્ચર/ દલાલી/ વ્યાજ વગેરેની આવક)</td>
        <td style="width:61.5%;">${cv(d.other_income_source)}</td>
      </tr>
      <tr>
        <td></td>
        <td style="text-align:center;">(૩)</td>
        <td>અન્ય સ્ત્રોતમાંથી થતી આવક</td>
        <td>રૂ. ${field(d.other_income_amount, 115)}</td>
      </tr>
      <tr>
        <td class="e10-c-no">૧૪</td>
        <td colspan="2">એકંદરે અરજદાર તથા તેના કુટુંબના તમામ સભ્યોની તમામ સ્ત્રોતોમાંથી થતી કુલ આવક ( ઉક્ત કોલમ નં. ૯,૧૦ તથા ૧૩નો સરવાળો)</td>
        <td>રૂ. ${field(d.total_family_income, 115)}</td>
      </tr>
    </tbody>
  </table>

  <div style="text-align:center; font-size:10.5pt; margin-bottom:8px;">: બાંહેધરી :</div>
  <p class="e10-para">
    હું આથી પ્રમાણિત કરું છું કે હું અનુસૂચિત જાતિઓ, અનુસૂચિત જનજાતિઓ અને સામાજિક અને શૈક્ષણિક રીતે પછાત વર્ગો / અન્ય પછાત વર્ગો(ભારત સરકાર હેઠળની યાદી) પૈકીની જાતિનો નથી. તેમજ ઉપર દર્શાવેલી વિગતો મારી જાણકારી અને માન્યતા મુજબ સાચી છે. તેમજ મારો આર્થિક રીતે નબળા વર્ગમાં સમાવેશ થાય છે અને આર્થિક રીતે નબળા વર્ગના અનામતના લાભ માટે હું હક્કદાર છું. મેં રજૂ કરેલ કોઇ પણ માહિતી ખોટી, અપૂરતી કે છુપાવેલી માલૂમ પડશે અથવા કોઇ અયોગ્યતા અનામતના લાભ પહેલા કે પછી માલુમ પડશે તો તે સંજોગોમાં મારી ઉમેદવારી/નિમણૂંક અથવા શૈક્ષણિક પ્રવેશ રદ થવાને પાત્ર છે તે, અને જે તે સમયે પ્રવર્તમાન કાયદા અને/અથવા નિયમો હેઠળ મારી સામે પગલા લઇ શકાશે તે હું સમજું છું. અમો મેળવેલ પાત્રતા પ્રમાણપત્ર અધિકૃત સત્તાધિકારી દ્વારા કોઇ પણ સમયે ચકાસણી કરવામાં આવે અને ખોટું સાબિત થાય તો મારો પ્રવેશ/ નિમણૂંક કોઇપણ જાતની જાણ કર્યા સિવાય અથવા નોટીસ આપ્યા સિવાય રદ થવા પાત્ર છે અને ભારતીય ફોજદારી ધારા હેઠળ ખોટું પ્રમાણપત્ર/ વિગતો રજૂ કરવા બાબતે જે કાર્યવાહી હાથ ધરવામાં આવે તે મને બંધનકર્તા છે.
  </p>

  <table class="e10-borderless signature" style="font-size:10pt; margin-top:28px; line-height:1.8;">
    <tbody>
      <tr>
        <td style="width:45%; padding:0; vertical-align:bottom;">
          <div>તારીખ: ${clean(formattedDate) ? field(formattedDate, 95) : ''}</div>
          <div>સ્થળ: ${clean(d.place) ? field(d.place, 95) : ''}</div>
        </td>
        <td style="width:55%; padding:18px 0 0 0; text-align:center;">
          <div>(અરજદારની સહી જ્યાં અરજદાર પુખ્ત વયનો હોય)</div>
          <div style="margin-top:24px;">(અરજદારના પિતા અથવા માતા અથવા વાલીની સહી</div>
          <div>જ્યાં અરજદાર સગીર હોય)</div>
        </td>
      </tr>
    </tbody>
  </table>
</div>

<!-- PAGE 6 -->
<div class="new-page">
  <div style="display:flex; gap:10px; font-size:10.5pt; line-height:1.72;">
    <div style="width:48px; flex-shrink:0;">નોંધ :</div>
    <div style="flex:1; text-align:justify;">
      ભારત સરકારના આર્થિક રીતે નબળા વર્ગોના માપદંડો અને નીતિ અંગેના ઠરાવ ક્રમાંક: મીનીસ્ટ્રી ઓફ પર્સોનલ, પબ્લીક ગ્રીવન્સીસ એન્ડ પેન્શન ડીપાર્ટમેન્ટ ઓફ પર્સોનલ ઓફ ટ્રેનીંગના ઓ. એમ. નં. એફ.નં.-૩૬૦૩૯/૧/૨૦૧૯ Estt (Res) તા.૧૯/૧/૨૦૧૯ અને તા.૩૧/૧/૨૦૧૯ અને ત્યારબાદ વખતોવખતના સુધારાની તમામ જોગવાઇ તથા નિયમો વાંચી તેમજ સમજીને તે મુજબની વિગતો ભરવાની રહેશે. આવક અને અસ્કયામત પ્રમાણપત્ર આપનાર સક્ષમ સત્તાધિકારી આવું પ્રમાણપત્ર આપવા માટે જરૂરી વધારે કે અન્ય માહિતી માંગી શકશે.
    </div>
  </div>
  <div class="e10-pgnum" style="margin-top:520px;">7</div>
</div>

<!-- PAGE 7 -->
<div class="new-page">
  <div class="e10-res">
    સામાજિક ન્યાય અને અધિકારીતા વિભાગના તા.૧૧/૨/૨૦૧૯ના ઠરાવ ક્રમાંક:ઇ.ડબલ્યુ.એસ./૧૨૨૦૧૯/૪૫૯૦૩/અ સાથેનું બિડાણ
  </div>
  <div class="e10-annex" style="margin-bottom:10px;">Annexure –II (B)</div>
  <p style="text-align:justify; text-indent:42px; font-size:10.2pt; line-height:1.65; margin:0 0 12px 0;">
    આર્થિક રીતે નબળા વર્ગના (EWS ) ના ઉમેદવારોએ પાત્રતા પ્રમાણપત્ર મેળવવા અંગે અરજી સાથે રજૂ કરવાના પુરાવાઓ/આધારો
  </p>

  <div class="e10-li"><div class="e10-li-n">(૧)</div><div class="e10-li-t">અરજદારની જાતિ પુરવાર થાય તે માટે અરજદારનું શાળા છોડ્યાનું પ્રમાણપત્ર / બોનાફાઇડ સર્ટી તથા જરૂરી હોય ત્યાં પિતા, દાદા, કાકા, ફોઇ વગેરે પૈકી કોઇ એકનું શાળા છોડ્યાનું પ્રમાણપત્ર.</div></div>
  <div class="e10-li"><div class="e10-li-n">(૨)</div><div class="e10-li-t">અરજદારની જાતિ પુરવાર થાય તેવા અન્ય કોઇ સરકારી રેકર્ડ આધારીત પુરાવાઓ જેવા કે જમીન/ મકાન/ પ્લોટના દસ્તાવેજ વગેરે</div></div>
  <div class="e10-li"><div class="e10-li-n">(૩)</div><div class="e10-li-t">રહેઠાણના પુરાવા તરીકે રેશનકાર્ડ, આધારકાર્ડ, લાઇટ બીલ, મ્યુનિસિપલ ટેક્ષ બીલ, ચુંટણી ઓળખકાર્ડ, પાનકાર્ડ, ડ્રાઇવીંગ લાયસન્સ અથવા રહેણાંક સાબિત કરતા અન્ય પુરાવા જેમા અરજદારના હાલના સરનામાનો ઉલ્લેખ હોય તે પૈકી ગમે તે એક.</div></div>
  <div class="e10-li"><div class="e10-li-n">(૪)</div><div class="e10-li-t">અરજદાર પુખ્તવયના હોય તો તેમનું સ્વયંનું નિયત નમૂનાનું સોગંદનામું</div></div>
  <div class="e10-li"><div class="e10-li-n">(૫)</div><div class="e10-li-t">અરજદાર સગીર હોય તો તેના પિતાનું અને પિતા ન હોય તો માતા / વાલીનું નિયત નમૂનાનું સોગંદનામું</div></div>
  <div class="e10-li"><div class="e10-li-n">(૬)</div><div class="e10-li-t">અરજદારના કુટુંબના તમામ સભ્યોની તમામ સ્ત્રોતોમાંથી થતી કુલ વાર્ષિક આવક અંગેના પુરાવા</div></div>
  <div class="e10-li"><div class="e10-li-n">(૭)</div><div class="e10-li-t">અરજદાર તથા તેમના કુટુંબીજનો ખેતીની જમીન ધારણ કરતા હોય તો તે અંગે તમામ સભ્યોની જમીન અંગે ૭/૧૨ તથા ૮-અના ઉતારાની નકલ.</div></div>
  <div class="e10-li"><div class="e10-li-n">(૮)</div><div class="e10-li-t">રહેણાંકના હેતુ માટેની જમીન/પ્લોટ માટે સનદ/આકારણી/દસ્તાવેજ અથવા અન્ય મહેસુલી આધાર</div></div>
  <div class="e10-li"><div class="e10-li-n">(૯)</div><div class="e10-li-t">રહેણાંકના ફ્લેટ/મકાન અંગે દસ્તાવેજ અથવા ફાળવણી હુકમ અથવા અન્ય મહેસુલી આધાર</div></div>
  <div class="e10-li"><div class="e10-li-n">(૧૦)</div><div class="e10-li-t">સક્ષમ સત્તાધિકારીઓ /અપીલ અધિકારીઓ જરૂરી જણાય તેવા વધારાના કે અન્ય આધારો પણ માંગી શકશે.</div></div>

  <div style="font-size:9.8pt; margin-top:12px;">નોંધ :- વિદ્યાર્થી/ઉમેદવારને જે બાબત લાગુ પડતી હોય તેના પુરાવા રજુ કરવાના રહેશે.</div>
</div>

<!-- PAGE 8 -->
<div class="new-page">
  <div class="e10-res">
    સામાજિક ન્યાય અને અધિકારીતા વિભાગના તા.૧૧/૨/૨૦૧૯ના ઠરાવ ક્રમાંક:ઇ.ડબલ્યુ.એસ./૧૨૨૦૧૯/૪૫૯૦૩/અ સાથેનું બિડાણ
  </div>
  <div class="e10-annex">Annexure –II (C)</div>
  <div style="text-align:center; font-size:10.5pt; font-weight:700; margin-bottom:4px;">સોગંદનામું</div>
  <div style="text-align:center; font-size:10pt; margin-bottom:10px;">(કાયદેસરના જરૂરી રકમના સ્ટેમ્પ પેપર સાથેનું સોગંદનામું)</div>

  <p class="e10-para">
    આથી હું/અમે નીચે સહી કરનાર ${field(d.affidavit_deponent_name, 195)} ઉ.વ. આશરે ${field(d.affidavit_deponent_age, 75)} ધર્મ ${field(d.affidavit_deponent_religion, 85)} જાતિ ${field(d.affidavit_deponent_caste, 85)} ધંધો/વ્યવસાય ${field(d.affidavit_deponent_occupation, 125)} રહે.${field(d.affidavit_deponent_address, 200)} સોગંદ ઉપર પ્રતિજ્ઞા પૂર્વક જાહેર કરું છું કે હું/અમો, અમારા પુત્ર/પુત્રી/પાલ્ય નામે ${field(d.affidavit_ward_name, 205)} માટે આર્થિક રીતે નબળા વર્ગનું પ્રમાણપત્ર મેળવવા અમોએ અરજી કરેલ છે. આ અરજીમાં અમોએ દર્શાવેલ ${field(d.affidavit_applied_caste, 115)} જાતિ પૈકીના અમો છીએ અને અમારો અનુસૂચિત જાતિ, અનુસૂચિત જનજાતિ, સામાજિક અને શૈક્ષણિક રીતે પછાત વર્ગ / અન્ય પછાત વર્ગોમાં(ભારત સરકાર હેઠળની યાદી મુજબ) સમાવેશ થતો નથી. આ અરજીમાં અમો તથા અમારા કુટુંબના તમામ સભ્યોની જે વિગતો દર્શાવેલ છે તે સત્ય છે. આ અરજીમાં અમોએ અમારી તથા અમારા કુટુંબના તમામ સભ્યોની ધંધો, ખેતી નોકરી વ્યવસાય સહિત અન્ય સ્ત્રોતમાંથી થતી જે આવક દર્શાવેલ છે તે સાચી અને ખરી છે. આ અરજીમાં અમોએ ખેતીની જમીન, રહેણાંકના ફ્લેટ તથા રહેણાંકના પ્લોટ અંગે જે વિગતો દર્શાવેલ છે તે સત્ય છે. ભારત સરકારશ્રીના મીનીસ્ટ્રી ઓફ પર્સોનલ, પબ્લીક ગ્રીવન્સીસ એન્ડ પેન્શન ડીપાર્ટમેન્ટ ઓફ પર્સોનલ ઓફ ટ્રેનીંગના ઓ. એમ. નં. એફ.નં.-૩૬૦૩૯/૧/૨૦૧૯ Estt (Res) તા.૩૧/૦૧/૨૦૧૯ ત્યારબાદ વખતો-વખતના ઠરાવથી નક્કી કર્યા મુજબ અમારો સમાવેશ આર્થિક રીતે નબળા વર્ગમાં થાય છે.
  </p>

  <div class="e10-li"><div class="e10-li-n">(૧)</div><div class="e10-li-t">આથી અમો જાહેર કરીએ છીએ કે અમો તથા અમારા કુટુંબના તમામ સભ્યોની આવકના તમામ સ્ત્રોતોમાંથી થતી સંયુક્ત આવક રૂ. ૮.૦૦ લાખ થી વધતી નથી.</div></div>
  <div class="e10-li"><div class="e10-li-n">(૨)</div><div class="e10-li-t">આથી અમો જાહેર કરીએ છીએ કે અમો તથા અમારા કુટુંબના તમામ સભ્યો સંયુક્ત રીતે પાંચ એકર કે તેથી વધારે ખેતીની જમીન ધરાવતા નથી.</div></div>
  <div class="e10-li"><div class="e10-li-n">(૩)</div><div class="e10-li-t">આથી અમો જાહેર કરીએ છીએ કે અમો તથા અમારા કુટુંબના તમામ સભ્યો સંયુક્ત રીતે ૧,૦૦૦ ચો.ફુટ કે તેથી વધારે વિસ્તારનો પ્લોટ ધરાવતા નથી.</div></div>
  <div class="e10-li"><div class="e10-li-n">(૪)</div><div class="e10-li-t">આથી અમો જાહેર કરીએ છીએ કે અમો તથા અમારા કુટુંબના સભ્યો સંયુક્ત રીતે જાહેર કરવામાં આવેલ નગરપાલિકા/ મહાનગરપાલિકાના વિસ્તારમાં ૧૦૦ ચો.વાર કે તેથી વધારે વિસ્તારનો રહેણાંકનો પ્લોટ ધરાવતા નથી.</div></div>

  <div class="e10-pgnum">9</div>
</div>

<!-- PAGE 9 -->
<div class="new-page">
  <div class="e10-li" style="margin-top:8px;">
    <div class="e10-li-n">(૫)</div>
    <div class="e10-li-t">આથી અમો જાહેર કરીએ છીએ કે અમો તથા અમારા કુટુંબના સભ્યો સંયુક્તપણે નોટીફાઇડ નગરપાલિકા/ મહાનગરપાલિકા સિવાયના વિસ્તારમાં ૨૦૦ ચો.વાર કે તેથી વધુ વિસ્તારનો રહેણાંકનો પ્લોટ ધરાવતા નથી.</div>
  </div>

  <p class="e10-para">
    આથી હું/અમો પ્રમાણિત કરું છું કે ઉપર દર્શાવેલી વિગતો મારી/અમારી જાણકારી અને માન્યતા મુજબ સાચી છે. મારો/ અમારો આર્થિક રીતે નબળા વર્ગમાં સમાવેશ થાય છે. અમોએ દર્શાવેલ વિગતોની ભવિષ્યમાં ગમે ત્યારે અધિકૃત અધિકારી દ્વારા ચકાસણી કરતાં ખોટી માલુમ પડશે અથવા અનામતના લાભ પહેલાં કે પછી ખોટી માલુમ પડશે તો તે સંજોગોમાં મારી ઉમેદવારી/પ્રવેશ/ નિમણૂંક રદ થવા પાત્ર છે અને તે અંગે તે સમયે પ્રવર્તતા કાયદા અને /અથવા નિયમો હેઠળ મારી/અમારી સામે પગલાં લઇ શકાય તે હું/અમે સમજુ છું અને તે મને/અમોને બંધનકર્તા છે.
  </p>

  <table class="e10-borderless signature" style="font-size:10pt; margin-top:28px; line-height:1.8;">
    <tbody>
      <tr>
        <td style="width:45%; padding:0; vertical-align:bottom;">
          <div>તારીખ: ${clean(formattedDate) ? field(formattedDate, 95) : ''}</div>
          <div>સ્થળ: ${clean(d.place) ? field(d.place, 95) : ''}</div>
        </td>
        <td style="width:55%; padding:18px 0 0 0; text-align:center;">
          <div>(અરજદારની સહી જ્યાં અરજદાર પુખ્ત વયનો હોય)</div>
          <div style="margin-top:24px;">(અરજદારના પિતા અથવા માતા અથવા વાલીની સહી</div>
          <div>જ્યાં અરજદાર સગીર હોય)</div>
        </td>
      </tr>
    </tbody>
  </table>
</div>
`;
}
