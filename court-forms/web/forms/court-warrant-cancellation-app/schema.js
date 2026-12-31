import { COURT_HEADER_FIELDS, COURT_FOOTER_FIELDS } from '../../shared/courtTemplateHelper.js';

export default [
  ...COURT_HEADER_FIELDS,
  {
    id: 'warrant_person_role',
    label: 'વોરંટ કોના સામે છે?',
    type: 'select',
    required: true,
    section: 'વોરંટની વિગત',
    options: ['આરોપી', 'ફરિયાદી', 'સાહેદ'],
  },
  {
    id: 'include_indigent_clause',
    label: '"ગરીબ વર્ગના માણસ છીએ" વાક્ય અરજીમાં સામેલ કરો',
    type: 'checkbox',
    required: false,
    default: true,
    section: 'વોરંટની વિગત',
  },
  ...COURT_FOOTER_FIELDS,
];
