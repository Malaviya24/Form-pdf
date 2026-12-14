import { useCommonField } from '../../shared/fields.js';

export default [
  useCommonField('name', {
    label: 'અરજદારનું પૂરું નામ',
    required: true,
  }),
  useCommonField('current_address', {
    label: 'અરજદારનું હાલનું પૂરું સરનામું',
    required: true,
  }),
  useCommonField('date', {
    label: 'અરજીની તારીખ',
    required: true,
  }),
  useCommonField('office_taluka', {
    label: 'મામલતદારશ્રી / ઝોનલ ઓફીસરશ્રી — તાલુકો / ઝોન',
    example: 'દા.ત. ગળતેશ્વર / ઝોન-૩',
    required: true,
  }),
  useCommonField('district', {
    label: 'જિલ્લો',
    required: true,
  }),
  {
    id: 'ration_card_no',
    label: 'અરજદારનો બારકોડેડ રેશનકાર્ડ નંબર',
    example: 'દા.ત. GJ-1402-88451230',
    type: 'text',
    required: true,
  },
  {
    id: 'biometric_exception_reason',
    label: 'બાયોમેટ્રીક ન આપી શકવાનું કારણ (૧ થી ૩)',
    type: 'select',
    options: [
      '1. વૃધ્ધાવસ્થાને કારણે અથવા અન્ય ગંભીર બિમારીના કારણે',
      '2. અન્ય કારણોસર',
      '3. પુખ્ત વ્યક્તિ સંજોગો વસાત હયાત ન હોય અને લાભાર્થીની ઉંમર ૧૫ વર્ષથી નીચે હોય',
    ],
    required: true,
  },
  {
    id: 'guardian_name',
    label: 'પાલક / ગાર્ડીયનનું પૂરું નામ',
    example: 'દા.ત. શાહ અંકિતકુમાર ચીમનલાલ',
    type: 'text',
    required: true,
  },
  {
    id: 'guardian_age',
    label: 'પાલક / ગાર્ડીયનની ઉંમર (વર્ષ)',
    example: 'દા.ત. 34',
    type: 'number',
    required: true,
  },
  {
    id: 'guardian_address',
    label: 'પાલક / ગાર્ડીયનનું પૂરું સરનામું',
    example: 'દા.ત. ૨૨, સરદાર પટેલ નગર, ગળતેશ્વર, જિ. ખેડા',
    type: 'textarea',
    required: true,
  },
  {
    id: 'guardian_ration_card_no',
    label: 'પાલક / ગાર્ડીયનનો બારકોડેડ રેશનકાર્ડ નંબર (વૈકલ્પિક)',
    example: 'દા.ત. GJ-1402-11223344',
    type: 'text',
    required: false,
  },
  {
    id: 'guardian_voter_id_no',
    label: 'પાલક / ગાર્ડીયનનો ચૂંટણી ઓળખકાર્ડ નંબર (વૈકલ્પિક)',
    example: 'દા.ત. GJX1234567',
    type: 'text',
    required: false,
  },
  {
    id: 'guardian_aadhaar_no',
    label: 'પાલક / ગાર્ડીયનનો આધારકાર્ડ નંબર (વૈકલ્પિક — ક્યારેય સેવ થશે નહીં)',
    example: 'દા.ત. 123456789012',
    type: 'text',
    required: false,
  },
  {
    id: 'guardian_mobile',
    label: 'પાલક / ગાર્ડીયનનો મોબાઇલ નંબર',
    example: 'દા.ત. 9XXXXXXXXX',
    type: 'tel',
    required: true,
  },
];
