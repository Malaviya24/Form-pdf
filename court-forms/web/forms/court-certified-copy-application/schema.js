import { COURT_HEADER_FIELDS, COURT_FOOTER_FIELDS } from '../../shared/courtTemplateHelper.js';

export default [
  ...COURT_HEADER_FIELDS,
  {
    id: 'order_date',
    label: 'મુદત / હુકમ તારીખ (વૈકલ્પિક)',
    type: 'date',
    required: false,
    section: 'કોર્ટ અને કેસની વિગત',
  },
  {
    id: 'exhibit_mark',
    label: 'આંક / દસ્તાવેજની વિગત (સદર કામમાંથી ___ આંકની નકલ)',
    type: 'text',
    required: true,
    section: 'નકલની વિગત',
    placeholder: 'ઉદા. આંક ૧ થી ૧૦ તથા ચાર્જશીટ',
  },
  {
    id: 'copy_purpose',
    label: 'નકલ મેળવવાનું કારણ',
    type: 'select',
    required: true,
    section: 'નકલની વિગત',
    options: ['જામીન અરજી દાખલ કરવા', 'રીકવરી અરજી દાખલ કરવાના', 'ખાનગી કામે', 'અન્ય'],
  },
  {
    id: 'copy_purpose_custom',
    label: 'અન્ય કારણ લખો',
    type: 'text',
    required: true,
    section: 'નકલની વિગત',
    placeholder: 'ઉદા. ઉપલી કોર્ટમાં અપીલ દાખલ કરવાના કામે',
    showWhen: { field: 'copy_purpose', equals: 'અન્ય' },
  },
  {
    id: 'copy_fee_amount',
    label: 'નકલ ફી પેટે રૂા. (વૈકલ્પિક)',
    type: 'number',
    required: false,
    section: 'નકલની વિગત',
    placeholder: 'ઉદા. ૧૦૦',
  },
  {
    id: 'copy_fee_words',
    label: 'અંકે રૂા. શબ્દોમાં (વૈકલ્પિક)',
    type: 'text',
    required: false,
    section: 'નકલની વિગત',
    placeholder: 'ઉદા. એકસો પુરા',
  },
  ...COURT_FOOTER_FIELDS,
];
