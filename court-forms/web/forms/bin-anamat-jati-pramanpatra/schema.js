import { useCommonField } from '../../shared/fields.js';

export default [
  useCommonField('name'),
  useCommonField('current_address', {
    label: 'અરજદારનું પૂરું સરનામું',
  }),
  useCommonField('mobile', {
    label: 'ટેલિફોન (કોડ નંબર સાથે) / મોબાઇલ નંબર',
  }),
  useCommonField('father_name', {
    label: 'અરજદારના પિતા / વાલીનું પૂરું નામ',
  }),
  useCommonField('mother_name', {
    label: 'અરજદારની માતાનું પૂરું નામ',
  }),
  {
    id: 'caste',
    label: 'અરજદારની જાતિ / પેટા જાતિ',
    example: 'દા.ત. પટેલ (કડવા પટેલ)',
    type: 'text',
    required: true,
  },
  {
    id: 'religion',
    label: 'અરજદારનો ધર્મ',
    example: 'દા.ત. હિન્દુ',
    type: 'text',
    required: true,
  },
  {
    id: 'native_village',
    label: 'અરજદારનું મૂળ વતન — ગામ / શહેર',
    example: 'દા.ત. પાલી',
    type: 'text',
    required: true,
  },
  {
    id: 'native_taluka',
    label: 'અરજદારનું મૂળ વતન — તાલુકો',
    example: 'દા.ત. ગળતેશ્વર',
    type: 'text',
    required: true,
  },
  {
    id: 'native_district',
    label: 'અરજદારનું મૂળ વતન — જિલ્લો',
    example: 'દા.ત. ખેડા',
    type: 'text',
    required: true,
  },
  {
    id: 'father_birth_place',
    label: 'અરજદારના પિતાનું જન્મ સ્થળ',
    example: 'દા.ત. પાલી, તા. ગળતેશ્વર (વૈકલ્પિક)',
    type: 'text',
    required: false,
  },
  {
    id: 'father_native_taluka',
    label: 'પિતાનું મૂળ વતન — તાલુકો',
    example: 'દા.ત. ગળતેશ્વર',
    type: 'text',
    required: true,
  },
  {
    id: 'father_native_district',
    label: 'પિતાનું મૂળ વતન — જિલ્લો',
    example: 'દા.ત. ખેડા',
    type: 'text',
    required: true,
  },
  {
    id: 'father_native_state',
    label: 'પિતાનું મૂળ વતન — રાજ્ય',
    example: 'દા.ત. ગુજરાત',
    type: 'text',
    required: true,
  },
  {
    id: 'outside_native_state',
    label: 'જો બહારના રાજ્યના હોય તો મૂળ વતનનું રાજ્ય',
    example: 'દા.ત. લાગુ પડતું નથી / મહારાષ્ટ્ર',
    type: 'text',
    required: false,
  },
  {
    id: 'gujarat_residence_years',
    label: 'જો બહારના રાજ્યના હોય તો ગુજરાતમાં કેટલા વર્ષથી વસવાટ છે?',
    example: 'દા.ત. લાગુ પડતું નથી / ૨૫ વર્ષ',
    type: 'text',
    required: false,
  },
  {
    id: 'father_caste',
    label: 'અરજદારના પિતાની જાતિ / પેટા જાતિ અંગેની માહિતી',
    example: 'દા.ત. પટેલ (કડવા પટેલ)',
    type: 'text',
    required: true,
  },
  useCommonField('purpose', {
    label: 'જાતિ પ્રમાણપત્ર મેળવવાનો હેતુ',
  }),
  {
    id: 'doc_other_4',
    label: '(૪) અન્ય આધાર / પુરાવાની વિગત (વૈકલ્પિક)',
    example: 'દા.ત. દાદાનું શાળા છોડયાનું પ્રમાણપત્ર / ૭-૧૨ ઉતારો',
    type: 'text',
    required: false,
  },
  useCommonField('place', {
    label: 'અરજી / બાહિધરીનું સ્થળ',
  }),
  useCommonField('date'),
];
