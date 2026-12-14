import { useCommonField } from '../../shared/fields.js';

function extraAddMembersGroup() {
  const guNums = ['૨', '૩'];
  const groupProps = {
    extraGroup: 'section_extra_members',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — વધારાના ઉમેરવાના સભ્યો (ક્રમ ૨ અને ૩)',
  };
  const fields = [];
  for (let idx = 0; idx < 2; idx++) {
    const i = idx + 2;
    const g = guNums[idx];
    fields.push(
      {
        id: `add_m${i}_name`,
        label: `ક્રમ ${g} — સભ્યનું પૂરું નામ (અટક  નામ  પિતા/પતિનું નામ)`,
        example: i === 2 ? 'દા.ત. પટેલ કાવ્યા રમેશભાઈ' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        ...groupProps,
      },
      {
        id: `add_m${i}_dob`,
        label: `ક્રમ ${g} — જન્મ તારીખ`,
        type: 'date',
        required: false,
        ...groupProps,
      },
      {
        id: `add_m${i}_gender`,
        label: `ક્રમ ${g} — સ્ત્રી / પુરૂષ / ટ્રાન્સજેન્ડર`,
        type: 'select',
        options: ['સ્ત્રી', 'પુરૂષ', 'ટ્રાન્સજેન્ડર'],
        required: false,
        ...groupProps,
      },
      {
        id: `add_m${i}_relation`,
        label: `ક્રમ ${g} — કુટુંબના મુખ્ય મહિલા સાથે સંબંધ`,
        example: i === 2 ? 'દા.ત. પુત્રી' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        ...groupProps,
      },
      {
        id: `add_m${i}_voter_id`,
        label: `ક્રમ ${g} — ચૂંટણી ઓળખકાર્ડ નંબર (વૈકલ્પિક)`,
        example: 'દા.ત. GJX1234567',
        type: 'text',
        required: false,
        ...groupProps,
      },
      {
        id: `add_m${i}_aadhaar`,
        label: `ક્રમ ${g} — આધાર કાર્ડ નંબર (વૈકલ્પિક — ક્યારેય સેવ થશે નહીં)`,
        example: 'દા.ત. 123456789012',
        type: 'text',
        required: false,
        ...groupProps,
      },
      {
        id: `add_m${i}_mobile`,
        label: `ક્રમ ${g} — મોબાઇલ નંબર (વૈકલ્પિક)`,
        example: 'દા.ત. 9XXXXXXXXX',
        type: 'tel',
        required: false,
        ...groupProps,
      },
    );
  }
  return fields;
}

const marriagePrevAddressGroup = [
  {
    id: 'prev_house_no_name',
    label: '૨.૧ અગાઉનું સરનામું — ઘર નં. / ઘરનું નામ',
    example: 'દા.ત. ૧૦, પટેલ ફળિયું',
    type: 'text',
    required: false,
  },
  {
    id: 'prev_street_locality',
    label: '૨.૨ અગાઉની શેરી / મહોલ્લો / ફળીયું / સોસાયટીનું નામ',
    example: 'દા.ત. મેઈન બજાર રોડ',
    type: 'text',
    required: false,
  },
  {
    id: 'prev_ward_no',
    label: '૨.૩ અગાઉનો વોર્ડ નં.',
    example: 'દા.ત. 2',
    type: 'text',
    required: false,
  },
  {
    id: 'prev_village',
    label: '૨.૪ અગાઉનું ગામ / શહેરનું નામ',
    example: 'દા.ત. સેવાલીયા',
    type: 'text',
    required: false,
  },
  {
    id: 'prev_taluka',
    label: '૨.૫ અગાઉનો તાલુકો',
    example: 'દા.ત. ગળતેશ્વર',
    type: 'text',
    required: false,
  },
  {
    id: 'prev_district',
    label: '૨.૬ અગાઉનો જિલ્લો',
    example: 'દા.ત. ખેડા',
    type: 'text',
    required: false,
  },
  {
    id: 'prev_pincode',
    label: '૨.૭ અગાઉનો પીન કોડ નંબર (૬ અંક — બોક્સમાં ભરાશે)',
    example: 'દા.ત. 388245',
    type: 'number',
    required: false,
  },
  {
    id: 'prev_ration_card_no',
    label: 'અગાઉ જે બારકોડેડ રેશનકાર્ડમાં નામ હતું તે બારકોડેડ રેશનકાર્ડનો નંબર',
    example: 'દા.ત. GJ-1401-11223344',
    type: 'text',
    required: false,
  },
].map((f) => ({
  ...f,
  extraGroup: 'section_marriage_prev_address',
  extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — વિશેષ માહિતી (લગ્નના પ્રસંગે અગાઉનું સરનામું, નોંધ ૩ માટે)',
}));

export default [
  useCommonField('date', {
    label: 'અરજીની તારીખ',
    required: true,
  }),
  useCommonField('office_taluka', {
    label: 'મામલતદારશ્રી / ઝોનલ અધિકારીશ્રી — તાલુકો / ઝોન',
    example: 'દા.ત. ગળતેશ્વર / ઝોન-૩',
    required: true,
  }),
  useCommonField('district', {
    label: 'જિલ્લો (હેડર અને ૧.૬ સરનામા બંનેમાં ભરાશે)',
    required: true,
  }),
  useCommonField('name', {
    label: 'કાર્ડ ધારક / અરજદારનું પૂરું નામ (અટક  નામ  પિતા/પતિનું નામ — પાન ૨ માં પણ ભરાશે)',
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    required: true,
  }),
  {
    id: 'house_no_name',
    label: '૧.૧ ઘર નં. / ઘરનું નામ',
    example: 'દા.ત. ૧૪, શાંતિનગર સોસાયટી',
    type: 'text',
    required: true,
  },
  {
    id: 'street_locality',
    label: '૧.૨ શેરી / મહોલ્લો / ફળીયું / સોસાયટીનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. તાલુકા પંચાયત રોડ',
    type: 'text',
    required: false,
  },
  {
    id: 'ward_no',
    label: '૧.૩ વોર્ડ નં. (વૈકલ્પિક)',
    example: 'દા.ત. 4',
    type: 'text',
    required: false,
  },
  useCommonField('village', {
    label: '૧.૪ ગામ / શહેરનું નામ',
    required: true,
  }),
  useCommonField('taluka', {
    label: '૧.૫ તાલુકો (રહેઠાણ)',
    required: true,
  }),
  useCommonField('pincode', {
    label: '૧.૭ પીન કોડ નંબર (૬ અંક — બોક્સમાં ભરાશે)',
    required: false,
  }),
  useCommonField('email', {
    label: '૧.૮ ઇ-મેઇલ આઇડી (વૈકલ્પિક)',
    required: false,
  }),
  {
    id: 'ration_card_no',
    label: 'ચાલુ બારકોડેડ રેશનકાર્ડ નંબર',
    example: 'દા.ત. GJ-1402-88451230',
    type: 'text',
    required: true,
  },
  {
    id: 'family_members_count',
    label: 'હાલના રેશનકાર્ડમાં કુલ કેટલા સભ્યો છે',
    example: 'દા.ત. 4',
    type: 'number',
    required: true,
  },
  {
    id: 'add_m1_name',
    label: 'ક્રમ ૧ — ઉમેરવાના સભ્યનું પૂરું નામ (અટક  નામ  પિતા/પતિનું નામ)',
    example: 'દા.ત. પટેલ નિધિબેન રમેશભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'add_m1_dob',
    label: 'ક્રમ ૧ — જન્મ તારીખ',
    type: 'date',
    required: true,
  },
  {
    id: 'add_m1_gender',
    label: 'ક્રમ ૧ — સ્ત્રી / પુરૂષ / ટ્રાન્સજેન્ડર',
    type: 'select',
    options: ['સ્ત્રી', 'પુરૂષ', 'ટ્રાન્સજેન્ડર'],
    required: true,
  },
  {
    id: 'add_m1_relation',
    label: 'ક્રમ ૧ — કુટુંબના મુખ્ય મહિલા સાથે સંબંધ',
    example: 'દા.ત. પુત્રી / પુત્રવધૂ',
    type: 'text',
    required: true,
  },
  {
    id: 'add_m1_voter_id',
    label: 'ક્રમ ૧ — ચૂંટણી ઓળખકાર્ડ નંબર (વૈકલ્પિક)',
    example: 'દા.ત. GJX1234567',
    type: 'text',
    required: false,
  },
  {
    id: 'add_m1_aadhaar',
    label: 'ક્રમ ૧ — આધાર કાર્ડ નંબર (વૈકલ્પિક — ક્યારેય સેવ થશે નહીં)',
    example: 'દા.ત. 123456789012',
    type: 'text',
    required: false,
  },
  {
    id: 'add_m1_mobile',
    label: 'ક્રમ ૧ — મોબાઇલ નંબર (વૈકલ્પિક)',
    example: 'દા.ત. 9XXXXXXXXX',
    type: 'tel',
    required: false,
  },
  ...extraAddMembersGroup(),
  ...marriagePrevAddressGroup,
];
