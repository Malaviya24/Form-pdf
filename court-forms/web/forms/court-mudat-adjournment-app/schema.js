import { COURT_HEADER_FIELDS, COURT_FOOTER_FIELDS } from '../../shared/courtTemplateHelper.js';

export default [
  ...COURT_HEADER_FIELDS,
  {
    id: 'mudat_reason',
    label: 'મુદત મેળવવાનું કારણ',
    type: 'select',
    required: true,
    section: 'મુદતની વિગત',
    options: [
      'જરૂરી માહિતી તથા નકલો મેળવવાની બાકી હોય',
      'અનિવાર્ય સંજોગોને કારણે વકીલશ્રી બહારગામ ગયેલ હોય',
      'અન્ય કોર્ટમાં રોકાયેલ હોય',
      'અન્ય',
    ],
  },
  {
    id: 'mudat_reason_custom',
    label: 'અન્ય કારણ લખો',
    type: 'text',
    required: true,
    section: 'મુદતની વિગત',
    placeholder: 'ઉદા. બીમારી / અન્ય અનિવાર્ય સંજોગોને કારણે',
    showWhen: { field: 'mudat_reason', equals: 'અન્ય' },
  },
  ...COURT_FOOTER_FIELDS,
];
