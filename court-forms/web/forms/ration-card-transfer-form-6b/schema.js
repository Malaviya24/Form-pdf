import { useCommonField } from '../../shared/fields.js';

function memberCorrectionGroup(start, end, groupId, groupLabel) {
  const guNums = ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯', '૧૦'];
  const fields = [];
  for (let i = start; i <= end; i++) {
    const g = guNums[i - 1];
    fields.push(
      {
        id: `mem_${i}_old_name`,
        label: `ક્રમ ${g} (હાલની) — સભ્યનું નામ`,
        example: i === 1 ? 'દા.ત. પટેલ રમેશભાઇ મગનભાઇ' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `mem_${i}_old_dob`,
        label: `ક્રમ ${g} (હાલની) — જન્મ તારીખ`,
        type: 'date',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `mem_${i}_old_gender`,
        label: `ક્રમ ${g} (હાલની) — સ્ત્રી / પુરૂષ`,
        type: 'select',
        options: ['સ્ત્રી', 'પુરૂષ'],
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `mem_${i}_old_relation`,
        label: `ક્રમ ${g} (હાલની) — કુટુંબના મુખ્ય વ્યક્તિ સાથે સંબંધ`,
        example: i === 1 ? 'દા.ત. સ્વયં / પત્ની' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `mem_${i}_new_name`,
        label: `ક્રમ ${g} (સુધારેલ) — સભ્યનું સુધારેલ નામ`,
        example: i === 1 ? 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `mem_${i}_new_dob`,
        label: `ક્રમ ${g} (સુધારેલ) — સુધારેલ જન્મ તારીખ`,
        type: 'date',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `mem_${i}_new_gender`,
        label: `ક્રમ ${g} (સુધારેલ) — સ્ત્રી / પુરૂષ / ટ્રાન્સજેન્ડર`,
        type: 'select',
        options: ['સ્ત્રી', 'પુરૂષ', 'ટ્રાન્સજેન્ડર'],
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `mem_${i}_new_relation`,
        label: `ક્રમ ${g} (સુધારેલ) — સુધારેલ સંબંધ`,
        example: i === 1 ? 'દા.ત. સ્વયં (મુખ્ય)' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `mem_${i}_voter_id`,
        label: `ક્રમ ${g} (સુધારેલ) — ચૂંટણી ઓળખકાર્ડ નંબર`,
        example: i === 1 ? 'દા.ત. GJX1234567' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `mem_${i}_aadhaar`,
        label: `ક્રમ ${g} (સુધારેલ) — આધાર કાર્ડ નંબર (વૈકલ્પિક — ક્યારેય સેવ થશે નહીં)`,
        example: i === 1 ? 'દા.ત. 123456789012' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `mem_${i}_mobile`,
        label: `ક્રમ ${g} (સુધારેલ) — મોબાઇલ નંબર`,
        example: 'દા.ત. 9XXXXXXXXX',
        type: 'tel',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
    );
  }
  return fields;
}

export default [
  useCommonField('office_taluka', {
    label: 'મામલતદારશ્રી / ઝોનલ અધિકારીશ્રી — તાલુકો / ઝોન',
    example: 'દા.ત. ગળતેશ્વર / ઝોન-૩',
    required: true,
  }),
  useCommonField('district', {
    label: 'જિલ્લો',
    required: true,
  }),
  useCommonField('name', {
    label: 'અરજદારનું પૂરું નામ (પાના ૧ નીચે અને પાના ૩ માં પણ ભરાશે)',
    required: true,
  }),
  {
    id: 'ration_card_no',
    label: 'નવો બારકોડેડ રેશનકાર્ડ નંબર (પાના ૩ માં પણ ભરાશે)',
    example: 'દા.ત. GJ-1402-88451230',
    type: 'text',
    required: true,
  },
  {
    id: 'house_no_name',
    label: 'હાલનું રહેણાંકનું સરનામું — ઘર નં. / નામ',
    example: 'દા.ત. ૧૪, શાંતિનગર સોસાયટી',
    type: 'text',
    required: true,
  },
  {
    id: 'street_locality',
    label: 'શેરી / મહોલ્લો / ફળીયું (વૈકલ્પિક)',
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
    label: 'પીન નંબર (વૈકલ્પિક)',
    required: false,
  }),
  useCommonField('mobile', {
    label: 'મોબાઇલ નંબર',
    required: true,
  }),
  useCommonField('email', {
    label: 'ઇ-મેઇલ (વૈકલ્પિક)',
    required: false,
  }),
  {
    id: 'residence_type',
    label: 'રહેણાંકનું સ્થળ (પસંદ કરેલ ખાનામાં ✓ લાગશે)',
    type: 'select',
    options: ['માલિકીનું', 'ભાડાનું', 'ઝૂંપડપટ્ટીનું'],
    required: true,
  },
  {
    id: 'has_lpg_connection',
    label: 'ગેસ કનેકશન ધરાવો છો કે કેમ ? (હા / ના ખાનામાં ✓ લાગશે)',
    type: 'select',
    options: ['હા', 'ના'],
    required: true,
  },
  {
    id: 'lpg_connection_type',
    label: 'ગેસ કનેકશન પ્રકાર (વૈકલ્પિક)',
    example: 'દા.ત. સિંગલ બોટલ / ડબલ બોટલ / PNG',
    type: 'text',
    required: false,
  },
  {
    id: 'lpg_consumer_no',
    label: 'ગેસ કનેકશન નંબર (વૈકલ્પિક)',
    example: 'દા.ત. 1234567890',
    type: 'text',
    required: false,
  },
  {
    id: 'lpg_agency_name',
    label: 'ગેસ એજંન્સી નામ (વૈકલ્પિક)',
    example: 'દા.ત. ગળતેશ્વર ભારત ગેસ એજન્સી',
    type: 'text',
    required: false,
  },
  useCommonField('date', {
    label: 'અરજીની તારીખ (પાના ૧ અને પાના ૩ માં ભરાશે)',
    required: true,
  }),
  ...memberCorrectionGroup(
    1,
    5,
    'section_members_1_5',
    'લાગુ પડતું હોય તો ઉમેરો — પાન ૩: સભ્યની વિગતમાં સુધારો (ક્રમ ૧ થી ૫)',
  ),
  ...memberCorrectionGroup(
    6,
    10,
    'section_members_6_10',
    'લાગુ પડતું હોય તો ઉમેરો — પાન ૩: સભ્યની વિગતમાં સુધારો (ક્રમ ૬ થી ૧૦)',
  ),
];
