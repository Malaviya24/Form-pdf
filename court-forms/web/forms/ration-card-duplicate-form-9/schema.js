import { useCommonField } from '../../shared/fields.js';

export default [
  useCommonField('office_taluka', {
    label: 'મામલતદારશ્રી / ઝોનલ ઓફીસરશ્રી — તાલુકો / ઝોન',
    example: 'દા.ત. ગળતેશ્વર / ઝોન-૩',
    required: true,
  }),
  useCommonField('district', {
    label: 'જિલ્લો',
    required: true,
  }),
  useCommonField('name', {
    label: 'અરજદારનું પૂરું નામ (પાન ૧ માં ત્રણેય જગ્યાએ ભરાશે)',
    required: true,
  }),
  {
    id: 'ration_card_no',
    label: 'જૂના બારકોડેડ રેશનકાર્ડનો નંબર',
    example: 'દા.ત. GJ-1402-88451230',
    type: 'text',
    required: true,
  },
  {
    id: 'house_no_name',
    label: 'સરનામું — ઘર નં. / ઘરનું નામ',
    example: 'દા.ત. ૧૪, શાંતિનગર સોસાયટી',
    type: 'text',
    required: true,
  },
  {
    id: 'street_locality',
    label: 'શેરી / મોહલ્લો / ફળીયું / ઝોનલનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. તાલુકા પંચાયત રોડ',
    type: 'text',
    required: false,
  },
  useCommonField('village', {
    label: 'ગામ / શહેરનું નામ',
    required: true,
  }),
  {
    id: 'ward_no',
    label: 'વોર્ડ નં. (વૈકલ્પિક)',
    example: 'દા.ત. 4',
    type: 'text',
    required: false,
  },
  useCommonField('pincode', {
    label: 'પીન કોડ નં. (વૈકલ્પિક)',
    required: false,
  }),
  useCommonField('mobile', {
    label: 'મોબાઇલ નંબર',
    required: true,
  }),
  {
    id: 'voter_id_no',
    label: 'ચૂંટણી ઓળખકાર્ડ નંબર (વૈકલ્પિક)',
    example: 'દા.ત. GJX1234567',
    type: 'text',
    required: false,
  },
  {
    id: 'aadhaar_no',
    label: 'આધાર કાર્ડનો નંબર (વૈકલ્પિક — ક્યારેય સેવ થશે નહીં)',
    example: 'દા.ત. 123456789012',
    type: 'text',
    required: false,
  },
  {
    id: 'duplicate_reason',
    label: 'ડુપ્લીકેટ રેશનકાર્ડ મેળવવાનું કારણ (પસંદ કરેલ વિકલ્પ પર ✓ લાગશે)',
    type: 'select',
    options: [
      '1. નવું કાર્ડ પલળી (ભીંજાઇ) ગયું છે, તેથી ફાટી ગયુ છે.',
      '2. નવું કાર્ડ અકસ્માતે ખોવાઇ / બળી ગયેલ છે.',
      '3. અન્ય કારણોસર',
    ],
    required: true,
  },
  {
    id: 'other_reason_details',
    label: 'અન્ય કારણની વિગત (જો વિકલ્પ 3 પસંદ કરો તો)',
    example: 'દા.ત. મુસાફરી દરમિયાન કાર્ડ પડી ગયેલ છે (વૈકલ્પિક)',
    type: 'text',
    required: false,
  },
];
