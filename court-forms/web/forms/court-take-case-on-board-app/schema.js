import { COURT_HEADER_FIELDS, COURT_FOOTER_FIELDS } from '../../shared/courtTemplateHelper.js';

export default [
  ...COURT_HEADER_FIELDS,
  {
    id: 'order_date',
    label: 'હુકમ / મુદત તા. (વૈકલ્પિક)',
    type: 'date',
    required: false,
    section: 'કોર્ટ અને કેસની વિગત',
  },
  {
    id: 'scheduled_mudat_date',
    label: 'સદર કામની મુદત તારીખ',
    type: 'date',
    required: true,
    section: 'બોર્ડ ઉપર લેવાની વિગત',
  },
  {
    id: 'board_reason',
    label: 'જરૂરી અરજીની વિગત (વૈકલ્પિક — ખાલી રાખતા "જરૂરી અરજી" છપાશે)',
    type: 'text',
    required: false,
    section: 'બોર્ડ ઉપર લેવાની વિગત',
    placeholder: 'ઉદા. જામીન અરજી / વોરંટ રદ અરજી',
  },
  ...COURT_FOOTER_FIELDS,
];
