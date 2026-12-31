import { COURT_HEADER_FIELDS, COURT_FOOTER_FIELDS } from '../../shared/courtTemplateHelper.js';

export default [
  ...COURT_HEADER_FIELDS,
  {
    id: 'doc_kind',
    label: 'અરજી / પુરસીસનો પ્રકાર',
    type: 'select',
    required: true,
    section: 'અરજીની વિગત',
    options: ['અરજી', 'પુરસીસ', 'અરજી / પુરસીસ'],
  },
  {
    id: 'custom_heading',
    label: 'અરજીનું શીર્ષક (વૈકલ્પિક)',
    type: 'text',
    required: false,
    section: 'અરજીની વિગત',
    placeholder: 'ઉદા. અરજી / પુરસીસ',
  },
  {
    id: 'application_body',
    label: 'અરજી / પુરસીસની વિગત',
    type: 'textarea',
    required: true,
    section: 'અરજીની વિગત',
    placeholder: 'અહીં નામદાર કોર્ટ સમક્ષ રજૂ કરવાની વિગત લખો...',
  },
  ...COURT_FOOTER_FIELDS,
];
