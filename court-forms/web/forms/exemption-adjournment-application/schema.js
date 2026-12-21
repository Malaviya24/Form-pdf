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
    example: 'દા.ત. પ્રિન્સિપાલ સિવિલ જજ',
    type: 'text',
    required: true,
  },
  {
    id: 'case_number',
    label: 'નંબર (કેસ / દાવા નંબર)',
    example: 'દા.ત. ક્રિ.કેસ નં. ૧૪૫/૨૦૨૬',
    type: 'text',
    required: true,
  },
  {
    id: 'complainant_name',
    label: 'ફરિયાદી / અરજદાર / વાદી',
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
    label: 'જે પક્ષ તરફે અરજી છે તે પક્ષ',
    example: 'દા.ત. આરોપી / ફરિયાદી',
    type: 'text',
    required: true,
  },
  {
    id: 'exempted_party',
    label: 'ગેરહાજર રહેનાર પક્ષ / વ્યક્તિનું નામ (જો અલગ હોય તો — વૈકલ્પિક)',
    example: 'દા.ત. આરોપી નં. ૨ (ખાલી રાખો તો ઉપરનો પક્ષ ભરાશે)',
    type: 'text',
    required: false,
  },
  {
    id: 'absence_reason',
    label: 'ગેરહાજર રહેવાનું કારણ',
    example: 'દા.ત. અંગત અનિવાર્ય કારણસર બહારગામ ગયેલ',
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
];
