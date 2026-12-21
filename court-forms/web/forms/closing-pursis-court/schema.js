import { useCommonField } from '../../shared/fields.js';

export default [
  {
    id: 'court_place',
    label: 'કોર્ટનું સ્થળ / શહેર',
    example: 'દા.ત. ગળતેશ્વર',
    type: 'text',
    required: true,
  },
  {
    id: 'court_judge_title',
    label: 'ન્યાયાધીશ / કોર્ટનો હોદ્દો',
    example: 'દા.ત. પ્રિન્સિપાલ સિનિયર સિવિલ જજ',
    type: 'text',
    required: true,
  },
  {
    id: 'case_number',
    label: 'નંબર (કેસ / દાવા નંબર)',
    example: 'દા.ત. રે.સિ.સ્યુટ નં. ૧૨૩/૨૦૨૬',
    type: 'text',
    required: true,
  },
  {
    id: 'complainant_name',
    label: 'ફરીયાદી / અરજદાર / વાદી',
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    type: 'textarea',
    required: true,
  },
  {
    id: 'opponent_name',
    label: 'આરોપી / સામાવાળા / પ્રા.વાદી',
    example: 'દા.ત. શાહ મહેશભાઈ ચીમનલાલ',
    type: 'textarea',
    required: true,
  },
  {
    id: 'represented_party',
    label: 'જે પક્ષ તર્ફે પુરસીસ આપવામાં આવે તે પક્ષ',
    example: 'દા.ત. ફરીયાદી / વાદી / આરોપી',
    type: 'text',
    required: true,
  },
  useCommonField('place', {
    label: 'મુ. (સ્થળ)',
    required: true,
  }),
  useCommonField('date', {
    label: 'તા. (તારીખ)',
    required: true,
  }),
  {
    id: 'advocate_name',
    label: 'એડવોકેટશ્રીનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. એડવોકેટનું નામ (ખાલી રાખો તો સહી માટે જગ્યા રહેશે)',
    type: 'text',
    required: false,
  },
];
