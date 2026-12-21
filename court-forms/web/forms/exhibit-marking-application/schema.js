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
    example: 'દા.ત. જ્યુડિશિયલ મેજીસ્ટ્રેટ ફર્સ્ટ ક્લાસ',
    type: 'text',
    required: true,
  },
  {
    id: 'court_station',
    label: 'મુ. (કોર્ટ મુકામ) (વૈકલ્પિક)',
    example: 'દા.ત. સેવાલીયા',
    type: 'text',
    required: false,
  },
  {
    id: 'case_number',
    label: 'કે.નંબર (કેસ નંબર)',
    example: 'દા.ત. ક્રિ.કેસ નં. ૧૪૫/૨૦૨૬',
    type: 'text',
    required: true,
  },
  {
    id: 'complainant_name',
    label: 'ફરીયાદીનું નામ',
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    type: 'textarea',
    required: true,
  },
  {
    id: 'opponent_name',
    label: 'આરોપીનું નામ',
    example: 'દા.ત. શાહ મહેશભાઈ ચીમનલાલ',
    type: 'textarea',
    required: true,
  },
  {
    id: 'represented_party',
    label: 'જે પક્ષ તરફે અરજી છે તે પક્ષ',
    example: 'દા.ત. ફરીયાદી / આરોપી',
    type: 'text',
    required: true,
  },
  {
    id: 'exhibit_from',
    label: 'નિશાની નંબર (થી) (વૈકલ્પિક — હાથે લખવું હોય તો ખાલી રાખો)',
    example: 'દા.ત. ૧૫',
    type: 'text',
    required: false,
  },
  {
    id: 'exhibit_to',
    label: 'નિશાની નંબર (સુધી) (વૈકલ્પિક — હાથે લખવું હોય તો ખાલી રાખો)',
    example: 'દા.ત. ૨૨',
    type: 'text',
    required: false,
  },
  useCommonField('place', {
    label: 'સ્થળ',
    required: true,
  }),
  useCommonField('date', {
    label: 'તા. (તારીખ)',
    required: true,
  }),
];
