import { clean, date, esc } from '../../shared/helpers.js';

export default function renderMarriageListForwardingApp(d = {}) {
  const marDate = date(d.marriage_date);
  const appDate = date(d.date);

  const dotField = (v, minWidthPx = 150) => {
    const s = clean(v);
    if (s) return `<span class="mlf-val">${esc(s)}</span>`;
    return `<span class="mlf-dots" style="min-width:${minWidthPx}px"></span>`;
  };

  const plainOrBlank = (v) => {
    const s = clean(v);
    return s ? `<span class="mlf-val-plain">${esc(s)}</span>` : '';
  };

  return `
<style>
  .mlf-page {
    font-size: 11pt;
    line-height: 1.72;
    color: #000;
  }
  .mlf-hdr {
    text-align: center;
    line-height: 1.5;
    margin-bottom: 14px;
  }
  .mlf-hdr-1 {
    font-size: 13pt;
    font-weight: 700;
  }
  .mlf-hdr-2 {
    font-size: 9.8pt;
    margin: 4px 0 8px 0;
  }
  .mlf-hdr-3 {
    font-size: 13pt;
    font-weight: 700;
  }
  .mlf-to {
    line-height: 2;
    margin-bottom: 10px;
    overflow-wrap: anywhere;
  }
  .mlf-subject {
    text-align: center;
    margin: 8px 0 12px 0;
    font-size: 10.8pt;
  }
  .mlf-dots {
    display: inline-block;
    border-bottom: 1.2px dotted #000;
    height: 1em;
    vertical-align: baseline;
  }
  .mlf-val {
    font-weight: 700;
    border-bottom: 1.2px dotted #000;
    padding: 0 4px;
    overflow-wrap: anywhere;
  }
  .mlf-val-plain {
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .mlf-salut {
    margin: 0 0 8px 0;
  }
  .mlf-body {
    text-indent: 88px;
    margin: 0 0 14px 0;
    line-height: 1.72;
    text-align: left;
    overflow-wrap: anywhere;
  }
  .mlf-decl-intro {
    text-indent: 36px;
    margin: 0 0 10px 0;
  }
  .mlf-list {
    margin: 0 0 32px 0;
    padding-left: 36px;
  }
  .mlf-list-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 6px;
    line-height: 1.62;
  }
  .mlf-list-num {
    width: 18px;
    flex-shrink: 0;
  }
  .mlf-list-text {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
  .mlf-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 28px;
    margin: 34px 0 36px 36px;
    break-inside: avoid;
  }
  .mlf-foot-left {
    width: 44%;
    line-height: 2;
    overflow-wrap: anywhere;
  }
  .mlf-foot-left table {
    width: 100%;
    border-collapse: collapse;
  }
  .mlf-foot-left td {
    border: none;
    padding: 2px 4px 2px 0;
    vertical-align: top;
    overflow-wrap: anywhere;
  }
  .mlf-foot-right {
    width: 52%;
    line-height: 2.35;
  }
  .mlf-sig-row {
    display: flex;
    align-items: baseline;
    gap: 4px;
    white-space: nowrap;
  }
  .mlf-sig-dots {
    flex: 1;
    border-bottom: 1.2px dotted #000;
    height: 1em;
    min-width: 140px;
  }
  .mlf-encl {
    margin-left: 40px;
    line-height: 1.72;
    break-inside: avoid;
    overflow-wrap: anywhere;
  }
  .mlf-encl-item {
    margin-left: 4px;
  }
  .mlf-encl-sub {
    display: flex;
    align-items: baseline;
    gap: 6px;
    margin-left: 26px;
    margin-top: 2px;
  }
  .mlf-encl-sub-lbl {
    width: 24px;
    flex-shrink: 0;
  }
  .mlf-encl-sub-val {
    flex: 1;
    min-width: 0;
    max-width: 360px;
    overflow-wrap: anywhere;
  }
</style>

<div class="mlf-page">
  <div class="mlf-hdr">
    <div class="mlf-hdr-1">નમુનો-૧</div>
    <div class="mlf-hdr-2">(જુઓ નિયમ-૪નો પેટા નિયમ-(૧))</div>
    <div class="mlf-hdr-3">લગ્ન યાદી મોકલવા માટેની અરજી</div>
  </div>

  <div class="mlf-to">
    પ્રતિ,<br>
    લગ્ન રજિસ્ટ્રારશ્રી,<br>
    ${dotField(d.panchayat_name, 175)}
  </div>

  <div class="mlf-subject">વિષય:- લગ્ન નોંધણી</div>

  <div class="mlf-salut">શ્રીમાન,</div>

  <p class="mlf-body">
    ${dotField(marDate, 155)}ના રોજ ${dotField(d.marriage_place, 165)}સ્થળે અમારું વિધિપૂર્વક લગ્ન કરવામાં આવ્યું છે. અમારા લગ્નની નીચેની વિગતો લગ્ન રજિસ્ટ્રારમાં દાખલ કરવા અને અમને લગ્ન નોંધણી પ્રમાણપત્ર કાઢી આપવા અમારી વિનંતી છે.
  </p>

  <div class="mlf-decl-intro">અમે, આથી જાહેર કરીએ છીએ કે,</div>

  <div class="mlf-list">
    <div class="mlf-list-item">
      <span class="mlf-list-num">૧.</span>
      <div class="mlf-list-text">અમારું લગ્ન કાયદેસર વિધિ પૂર્વક કરવામાં આવ્યું હતું અને લગ્ન ગુજરાત લગ્ન નોંધણી અધિનિયમ, ૨૦૦૬ (સને ૨૦૦૬ના ગુજરાતના અધિનિયમ ક્રમાંક ૧૬) ની કલમ ૧૧ હેઠળ નોંધણી થવા માટે સક્ષમ છે.</div>
    </div>
    <div class="mlf-list-item">
      <span class="mlf-list-num">૨.</span>
      <div class="mlf-list-text">અંગત લગ્ન અધિનિયમમાં મુકવામાં આવેલશરતોનું પાલન કરવામાં આવ્યું છે.</div>
    </div>
    <div class="mlf-list-item">
      <span class="mlf-list-num">૩.</span>
      <div class="mlf-list-text">અરજીમાં આપવામાં આવેલી વિગતો અમારી ઉત્તમ જાણ અનપ માન્યતા પ્રમાણે ખરી છે,</div>
    </div>
    <div class="mlf-list-item">
      <span class="mlf-list-num">૪.</span>
      <div class="mlf-list-text">આ સાથે, ઠરાવેલી ફી અને દસ્તાવેજો સહિત લગ્નની યાદી યોગ્ય રીતે ભરીને (બે નકલમાં ) જોડેલ છે.</div>
    </div>
  </div>

  <div class="mlf-foot">
    <div class="mlf-foot-left">
      <table>
        <tr>
          <td style="width:62px;">સ્થળ:-</td>
          <td>${plainOrBlank(d.place)}</td>
        </tr>
        <tr>
          <td>તારીખ:-</td>
          <td>${plainOrBlank(appDate)}</td>
        </tr>
      </table>
    </div>
    <div class="mlf-foot-right">
      <div class="mlf-sig-row">
        <span>પતિની સહી</span>
        <span class="mlf-sig-dots"></span>
      </div>
      <div class="mlf-sig-row">
        <span>પત્નિની સહી</span>
        <span class="mlf-sig-dots"></span>
      </div>
    </div>
  </div>

  <div class="mlf-encl">
    <div>બિડાણ :-</div>
    <div class="mlf-encl-item">૧. લગ્નની યાદી</div>
    <div class="mlf-encl-item">૨. ઠરાવેલી ફી</div>
    <div class="mlf-encl-item">૩. બીજા દસ્તાવેજો:</div>
    <div class="mlf-encl-sub">
      <span class="mlf-encl-sub-lbl">(ક)</span>
      <span class="mlf-encl-sub-val">${dotField(d.other_doc_1, 140)}</span>
    </div>
    <div class="mlf-encl-sub">
      <span class="mlf-encl-sub-lbl">(ખ)</span>
      <span class="mlf-encl-sub-val">${dotField(d.other_doc_2, 140)}</span>
    </div>
    <div class="mlf-encl-sub">
      <span class="mlf-encl-sub-lbl">(ગ)</span>
      <span class="mlf-encl-sub-val">${dotField(d.other_doc_3, 140)}</span>
    </div>
  </div>
</div>
`;
}
