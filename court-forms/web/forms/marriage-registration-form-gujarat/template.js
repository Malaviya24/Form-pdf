import { clean, date, esc, field } from '../../shared/helpers.js';

export default function renderMarriageRegistrationFormGujarat(d = {}) {
  const marriageDate = date(d.marriage_date);
  const residingFromDate = date(d.residing_from_date);
  const appDate = date(d.date);

  const husband = clean(d.husband_name);
  const wife = clean(d.wife_name);
  const gujCouple =
    husband && wife ? `${husband} અને ${wife}` : husband || wife;

  const openField = (v, width = 120) =>
    clean(v)
      ? field(v, width)
      : `<span style="display:inline-block;min-width:${width}px;"></span>`;

  const solidBlank = (width = 115) =>
    `<span style="display:inline-block;min-width:${width}px;border-bottom:1px solid #000;height:1em;vertical-align:baseline;"></span>`;

  const guNums = ['૧.', '૨.', '૩.', '૪.', '૫.'];
  const childrenRows = [1, 2, 3, 4, 5]
    .map((num, idx) => {
      const cname = clean(d[`child_${num}_name`]);
      const cage = clean(d[`child_${num}_age`]);
      const crel = clean(d[`child_${num}_relation`]);
      return `
        <tr>
          <td class="mr-child-name">${guNums[idx]} ${cname ? `<span class="filled">${esc(cname)}</span>` : ''}</td>
          <td class="mr-child-age">${cage ? `<span class="filled">${esc(cage)}</span>` : ''}</td>
          <td class="mr-child-rel">${crel ? `<span class="filled">${esc(crel)}</span>` : ''}</td>
        </tr>`;
    })
    .join('');

  return `
<style>
  .mr-page {
    font-size: 9.3pt;
    line-height: 1.32;
  }
  .mr-header {
    text-align: center;
    line-height: 1.24;
    margin-bottom: 4px;
  }
  .mr-header-en {
    font-weight: 700;
    font-size: 10pt;
  }
  .mr-header-gu {
    font-size: 10pt;
  }
  .mr-to {
    line-height: 1.28;
    margin-bottom: 8px;
  }
  .mr-to-en {
    font-weight: 700;
  }
  .mr-en-line1 {
    padding-left: 27%;
    margin: 3px 0 2px 0;
    overflow-wrap: anywhere;
  }
  .mr-en-line2 {
    margin: 0 0 6px 0;
    overflow-wrap: anywhere;
  }
  .mr-gu-open {
    margin: 2px 0 6px 8%;
    text-indent: 24px;
    overflow-wrap: anywhere;
  }
  .mr-clause-en {
    margin: 1px 0 1px 10%;
    overflow-wrap: anywhere;
  }
  .mr-clause-gu {
    margin: 0 0 2px 10%;
    overflow-wrap: anywhere;
  }
  .mr-bold {
    font-weight: 700;
  }
  .mr-sub-indent {
    padding-left: 20px;
  }
  .mr-reside-from {
    padding-left: 34%;
    margin-top: 1px;
  }
  .mr-declare {
    margin: 3px 0 4px 10%;
    overflow-wrap: anywhere;
  }
  .mr-declare-en {
    text-indent: 14px;
    margin-bottom: 3px;
  }
  .mr-declare-gu {
    text-indent: 24px;
  }
  .mr-meta-sign-grid {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin: 6px 0 6px 10%;
    gap: 16px;
    break-inside: avoid;
  }
  .mr-meta-left {
    flex: 1;
    line-height: 1.38;
  }
  .mr-meta-block {
    margin-bottom: 4px;
  }
  .mr-sign-col {
    width: 36%;
    text-align: center;
    line-height: 1.28;
  }
  .mr-sign-box {
    margin-top: 12px;
  }
  .mr-sign-line {
    border-top: 1px solid #000;
    padding-top: 2px;
  }
  .mr-children-table {
    width: 82%;
    margin: 4px 0 4px 10%;
    border-collapse: collapse;
  }
  .mr-children-table th,
  .mr-children-table td {
    border: none;
    padding: 0 4px;
    text-align: left;
    font-weight: 400;
    vertical-align: top;
    line-height: 1.3;
  }
  .mr-child-name { width: 48%; }
  .mr-child-age { width: 24%; }
  .mr-child-rel { width: 28%; }
  .mr-bottom-signs {
    margin-left: auto;
    width: 32%;
    text-align: center;
    margin-top: 4px;
    break-inside: avoid;
  }
  .mr-bottom-signs .mr-sign-box {
    margin-top: 14px;
  }
</style>

<div class="mr-page">
  <div class="mr-header">
    <div class="mr-header-en">FORM OF APPLICATION</div>
    <div class="mr-header-en">(RULE 13)</div>
    <div class="mr-header-gu">અરજીનો નમુનો</div>
    <div class="mr-header-gu">નિયમ–૧૩</div>
  </div>

  <div class="mr-to">
    <div class="mr-to-en">To,</div>
    <div class="mr-to-en">The Marriage Officer</div>
    <div class="mr-to-en">Marriage officer,For the district of Vadodara</div>
    <div>પ્રતિ,</div>
    <div>${field(d.district, 165)} જિલ્લા માટેના લગ્નના અધિકારી,</div>
  </div>

  <div class="mr-en-line1">
    Having fulfilled the following condition we${husband ? ` ${field(husband, 10)}` : ''}
  </div>
  <div class="mr-en-line2">
    &amp; ${field(d.wife_name, 305)} here by apply to you for the registration of our marriage under section 15 of the Special Marriage Act 1954 (XLIII 1954)
  </div>

  <div class="mr-gu-open">
    હેઠળની શરતોનું પાલન કર્યા પછી અમો ${field(gujCouple, 265)} આથી સને ૧૯૫૪ ના વિશેષ લગ્ન બાબતના (સને ૧૯૫૪ ના ૪૩ માં) અધિનિયમના કલમ–૧૫ અન્વયે અમારું લગ્ન નોંધવા માટે તમને અરજ કરીએ છીએ :-
  </div>

  <div class="mr-clause-en mr-bold">
    a) A ceremony of marriage has been performed between us on ${field(marriageDate, 105)} and<br>
    <span class="mr-sub-indent">we are living together as husband and wife ever since.</span>
  </div>
  <div class="mr-clause-gu">
    (અ) અમારી લગ્નવિધિ ${field(marriageDate, 145)} તારીખે કરવામાં આવી છે અને ત્યારથી<br>
    <span class="mr-sub-indent">અમે પતિ અને પત્ની તરીકે સાથે રહીએ છીએ</span>
  </div>

  <div class="mr-clause-en">b) Neither of us have more than one spouse living.</div>
  <div class="mr-clause-gu">(બ) અમારા બંનેમાંથી કોઇપણને એક કરતા વધારે પતિ કે પત્ની હયાત નથી.</div>

  <div class="mr-clause-en">c) Neither of us is an idiot or a lunatic</div>
  <div class="mr-clause-gu">(ક) અમારા બંનેમાંથી કોઇપણ મૂર્ખ કે ગાંડો નથી</div>

  <div class="mr-clause-en">d) We have compeleted the age of 21 years.</div>
  <div class="mr-clause-gu">(ડ) અમે ૨૧ વર્ષની ઉમર પુરી કરી છે.</div>

  <div class="mr-clause-en">e) We are not within the degrees of prohibited relationship.</div>
  <div class="mr-clause-gu">(ઈ) અમે નિષિદ્ર સગપણની પેઢીમાં આવતા નથી</div>

  <div class="mr-clause-en">
    f) We are residing at (Place) ${openField(d.residence_place, 120)}
    <div class="mr-reside-from">from (date) ${field(residingFromDate, 105)} .</div>
  </div>
  <div class="mr-clause-gu">
    (જી) અમે ${solidBlank(105)} થી ${field(residingFromDate, 105)} (તારીખથી) ${field(d.residence_place, 115)} (સ્થળે)<br>
    <span class="mr-sub-indent">રહીએ છીએ.</span>
  </div>

  <div class="mr-declare">
    <div class="mr-declare-en">We hereby declare that what is stated above is true to the best of our knowledge and belief.</div>
    <div class="mr-declare-gu">અમે આ ઉપરથી જાહેર કરીએ છીએ કે ઉપર જણાવવામાં આવ્યુ છે, તે અમારી ઉત્તમ જાણ અને માન્યતા પ્રમાણે ખરું છે.</div>
  </div>

  <div class="mr-meta-sign-grid">
    <div class="mr-meta-left">
      <div class="mr-meta-block">
        <div>Date &nbsp; : ${openField(appDate, 95)}</div>
        <div>તારીખ : ${field(appDate, 130)}</div>
      </div>
      <div class="mr-meta-block">
        <div>Place &nbsp;:Vadodara.</div>
        <div>સ્થળ &nbsp; : ${field(d.place, 130)}</div>
      </div>
    </div>
    <div class="mr-sign-col">
      <div class="mr-sign-box">
        <div class="mr-sign-line">(Sign of Husband)</div>
      </div>
      <div class="mr-sign-box" style="margin-top:18px;">
        <div class="mr-sign-line">(Sign of Wife)</div>
      </div>
    </div>
  </div>

  <table class="mr-children-table">
    <thead>
      <tr>
        <th class="mr-child-name">Name of Children<br>સંતાનોના નામ</th>
        <th class="mr-child-age">Age<br>ઉમર</th>
        <th class="mr-child-rel">Relation<br>સંબંધ</th>
      </tr>
    </thead>
    <tbody>
      ${childrenRows}
    </tbody>
  </table>

  <div class="mr-bottom-signs">
    <div class="mr-sign-box">
      <div class="mr-sign-line">(Sign of Husband)</div>
    </div>
    <div class="mr-sign-box">
      <div class="mr-sign-line">(Sign of Wife)</div>
    </div>
  </div>
</div>
`;
}
