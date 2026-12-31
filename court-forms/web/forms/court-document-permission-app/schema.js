import { COURT_HEADER_FIELDS, COURT_FOOTER_FIELDS } from '../../shared/courtTemplateHelper.js';

export default [
  ...COURT_HEADER_FIELDS,
  {
    id: 'document_list_note',
    label: 'રજૂ કરવાના દસ્તાવેજોની વિગત (વૈકલ્પિક)',
    type: 'textarea',
    required: false,
    section: 'દસ્તાવેજની વિગત',
    placeholder: 'ઉદા. મેડિકલ સર્ટિફિકેટ, ઓળખપત્ર તથા અન્ય આધાર પુરાવાઓની નકલ',
  },
  ...COURT_FOOTER_FIELDS,
];
