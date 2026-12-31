import { clean, date, esc } from './helpers.js';

export const COURT_PARTY_OPTIONS = [
  'ફરિયાદી',
  'અરજદાર',
  'વાદી',
  'આરોપી',
  'સામાવાળા',
  'પ્રતિવાદી',
];

export const COURT_HEADER_FIELDS = [
  {
    id: 'court_name',
    label: 'કોર્ટનું નામ (મે. ___ સાહેબની કોર્ટમાં)',
    type: 'text',
    required: true,
    section: 'કોર્ટ અને કેસની વિગત',
    placeholder: 'ઉદા. પ્રિન્સિપાલ સિનિયર સિવિલ જજ અને જ્યુ.મે.ફ.ક.',
  },
  {
    id: 'case_no',
    label: 'કેસ નંબર',
    type: 'text',
    required: true,
    section: 'કોર્ટ અને કેસની વિગત',
    placeholder: 'ઉદા. ક્રિ.કે.નં. ૧૨૫/૨૦૨૬',
  },
  {
    id: 'complainant_name',
    label: 'ફરિયાદી / અરજદાર / વાદીનું નામ',
    type: 'text',
    required: true,
    section: 'પક્ષકારોની વિગત',
    placeholder: 'ઉદા. રમેશભાઈ મોહનભાઈ પટેલ',
  },
  {
    id: 'accused_name',
    label: 'આરોપી / સામાવાળા / પ્રતિવાદીનું નામ',
    type: 'text',
    required: true,
    section: 'પક્ષકારોની વિગત',
    placeholder: 'ઉદા. મહેશભાઈ કનુભાઈ પટેલ વિગેરે',
  },
  {
    id: 'represented_party',
    label: 'તર્ફે (કોના તરફથી અરજી છે?)',
    type: 'select',
    required: true,
    section: 'પક્ષકારોની વિગત',
    options: COURT_PARTY_OPTIONS,
  },
];

export const COURT_FOOTER_FIELDS = [
  {
    id: 'advocate_name',
    label: 'એડવોકેટનું નામ (વૈકલ્પિક)',
    type: 'text',
    required: false,
    section: 'સ્થળ, તારીખ અને વકીલની વિગત',
    placeholder: 'ઉદા. એ. બી. પરમાર (એડવોકેટ)',
  },
  {
    id: 'place',
    label: 'સ્થળ / મુકામ (વૈકલ્પિક)',
    type: 'text',
    required: false,
    section: 'સ્થળ, તારીખ અને વકીલની વિગત',
    placeholder: 'ઉદા. સુરત',
  },
  {
    id: 'date',
    label: 'તારીખ (વૈકલ્પિક)',
    type: 'date',
    required: false,
    section: 'સ્થળ, તારીખ અને વકીલની વિગત',
  },
];

export function lineField(value, minWidthPx = 120) {
  const s = clean(value);
  if (s) return `<span class="ct-val">${esc(s)}</span>`;
  return `<span class="ct-blank" style="min-width:${minWidthPx}px"></span>`;
}

export const COURT_STYLES = `
<style>
.ct-page {
    font-family: 'Noto Sans Gujarati', 'Noto Serif Gujarati', 'Shruti', sans-serif;
    font-size: 11pt;
    line-height: 1.9;
    color: #000;
    background: #fff;
    padding: 0;
    box-sizing: border-box;
  }
  .ct-court-line {
    font-size: 11.5pt;
    font-weight: 700;
    margin-bottom: 10px;
    overflow-wrap: anywhere;
  }
  .ct-meta-row {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 4px;
    margin-bottom: 16px;
    font-weight: 600;
    overflow-wrap: anywhere;
  }
  .ct-meta-item {
    min-width: 210px;
    text-align: left;
  }
  .ct-party-block {
    margin-bottom: 18px;
    line-height: 1.9;
    overflow-wrap: anywhere;
  }
  .ct-party-row {
    font-weight: 600;
  }
  .ct-vs {
    text-align: center;
    font-weight: 700;
    margin: 4px 0;
  }
  .ct-title {
    text-align: center;
    font-size: 12.2pt;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 14px 0 18px 0;
    overflow-wrap: anywhere;
  }
  .ct-body {
    text-align: justify;
    line-height: 2.05;
    overflow-wrap: anywhere;
  }
  .ct-body p {
    margin: 0 0 12px 0;
    text-indent: 28px;
  }
  .ct-body p.ct-no-indent {
    text-indent: 0;
  }
  .ct-val {
    font-weight: 700;
    border-bottom: 1.1px solid #000;
    padding: 0 4px 1px 4px;
    display: inline;
  }
  .ct-blank {
    display: inline-block;
    border-bottom: 1.25px dotted #000;
    height: 1.05em;
    vertical-align: baseline;
  }
  .ct-keep-together {
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .ct-footer {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 34px;
    gap: 16px;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .ct-place-date {
    line-height: 2;
    font-weight: 600;
  }
  .ct-sign-box {
    text-align: center;
    min-width: 195px;
    font-weight: 600;
  }
  .ct-sig-space {
    height: 52px;
  }
  .ct-adv-name {
    font-weight: 700;
    margin-bottom: 2px;
    padding-top: 52px;
  }
</style>
`;

export function renderCourtHeader(d = {}, { title = '', showOrderDate = false } = {}) {
  const orderDate = date(d.order_date);
  return `
    <div class="ct-court-line">
      મે. ${lineField(d.court_name, 150)} સાહેબની કોર્ટમાં,
    </div>
    <div class="ct-meta-row">
      <div class="ct-meta-item">નં. :- ${lineField(d.case_no, 120)}</div>
      ${showOrderDate ? `<div class="ct-meta-item">હુકમ/મુદત તા. :- ${lineField(orderDate, 105)}</div>` : ''}
    </div>
    <div class="ct-party-block">
      <div class="ct-party-row">ફરિયાદી / અરજદાર / વાદી :- ${lineField(d.complainant_name, 220)}</div>
      <div class="ct-vs">વિ.</div>
      <div class="ct-party-row">આરોપી / સામાવાળા / પ્રતિવાદી :- ${lineField(d.accused_name, 220)}</div>
    </div>
    ${title ? `<div class="ct-title">${esc(title)}</div>` : ''}
  `;
}

export function renderCourtFooter(d = {}) {
  const appDate = date(d.date);
  const advName = clean(d.advocate_name);
  const party = clean(d.represented_party);
  return `
    <div class="ct-footer">
      <div class="ct-place-date">
        <div>મુ. :- ${lineField(d.place, 120)}</div>
        <div>તા. :- ${lineField(appDate, 120)}</div>
      </div>
      <div class="ct-sign-box">
        ${advName ? `<div class="ct-adv-name">${esc(advName)}</div>` : '<div class="ct-sig-space"></div>'}
        <div>( ${party ? esc(party) : '<span class="ct-blank" style="min-width:85px"></span>'} તરફે એડવોકેટ )</div>
      </div>
    </div>
  `;
}
