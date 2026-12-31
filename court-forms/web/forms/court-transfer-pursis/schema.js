import { COURT_HEADER_FIELDS, COURT_FOOTER_FIELDS } from '../../shared/courtTemplateHelper.js';

export default [
  ...COURT_HEADER_FIELDS,
  {
    id: 'transfer_reason',
    label: 'કારણ',
    type: 'select',
    required: true,
    section: 'ટ્રાન્સફર પુરસીસની વિગત',
    options: ['અન્ય કોર્ટમાં રોકાયેલ', 'બહારગામ ગયેલ હોવાથી', 'સંજોગોવસાત', 'અન્ય'],
  },
  {
    id: 'transfer_reason_custom',
    label: 'અન્ય કારણ લખો',
    type: 'text',
    required: true,
    section: 'ટ્રાન્સફર પુરસીસની વિગત',
    placeholder: 'ઉદા. અનિવાર્ય કૌટુંબિક કારણસર',
    showWhen: { field: 'transfer_reason', equals: 'અન્ય' },
  },
  {
    id: 'receiving_advocate_name',
    label: 'ટ્રાન્સફર લેનાર વકીલશ્રીનું નામ',
    type: 'text',
    required: true,
    section: 'ટ્રાન્સફર પુરસીસની વિગત',
    placeholder: 'ઉદા. સી. ડી. પટેલ (એડવોકેટ)',
  },
  ...COURT_FOOTER_FIELDS,
];
