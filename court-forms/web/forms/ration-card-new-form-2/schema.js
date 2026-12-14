import { useCommonField } from '../../shared/fields.js';

function memberRowsGroup(start, end, groupId, groupLabel) {
  const guNums = ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯', '૧૦'];
  const fields = [];
  for (let i = start; i <= end; i++) {
    const g = guNums[i - 1];
    fields.push(
      {
        id: `m${i}_name`,
        label: `સભ્ય ${g} — પૂરું નામ (અટક  નામ  પિતા/પતિનું નામ)`,
        example: i === 2 ? 'દા.ત. પટેલ રમાબેન રમેશભાઈ' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `m${i}_dob`,
        label: `સભ્ય ${g} — જન્મ તારીખ`,
        type: 'date',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `m${i}_gender`,
        label: `સભ્ય ${g} — સ્ત્રી / પુરૂષ / ટ્રાન્સજેન્ડર`,
        type: 'select',
        options: ['સ્ત્રી', 'પુરૂષ', 'ટ્રાન્સજેન્ડર'],
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `m${i}_relation`,
        label: `સભ્ય ${g} — કુટુંબના મુખ્ય મહિલા સાથે સંબંધ`,
        example: i === 2 ? 'દા.ત. પતિ / પુત્ર' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `m${i}_voter_id`,
        label: `સભ્ય ${g} — ચૂંટણી ઓળખકાર્ડ નંબર (વૈકલ્પિક)`,
        example: 'દા.ત. GJX1234567',
        type: 'text',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `m${i}_aadhaar`,
        label: `સભ્ય ${g} — આધાર કાર્ડ નંબર (વૈકલ્પિક — ક્યારેય સેવ થશે નહીં)`,
        example: 'દા.ત. 123456789012',
        type: 'text',
        required: false,
        extraGroup: groupId,
        extraGroupLabel: groupLabel,
      },
      {
        id: `m${i}_mobile`,
        label: `સભ્ય ${g} — મોબાઇલ નંબર (વૈકલ્પિક)`,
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

const PATRAK_1_LABELS = [
  '૧. કુટુંબ યાંત્રિક રીતે ચાલતું 3 કે 4 પૈડાનું વાહન ધરાવે છે ?',
  '૨. કુટુંબ યાંત્રિક માછીમારીની બોટ ધરાવે છે ?',
  '૩. કુટુંબ કોઇપણ સભ્ય સરકારી કર્મચારી છી ?',
  '૪. કુટુંબનો કોઇપણ સભ્ય માસિક રૂ.૧૦,૦૦૦ થી વધુ આવક ધરાવે છે ?',
  '૫. કુટુંબનો કોઇપણ સભ્ય આવકવેરો કે વ્યવસાય વેરો ચૂકવે છે ?',
  '૬. કુટુંબ પાંચ એકર કે તેથી વધુ પિયતવાળી જમીન ધારણ કરે છે ?',
  '૭. કુટુંબ ૭.૫ એકર કે તેથી જમીન સાથે પિયત માટેનું સાધન ધરાવે છે ?',
  '૮. કુટુંબના વડા તરીકે સગીર વ્યક્તિ છે (કોઇપણ સભ્ય ૧૮+ નથી) ?',
  '૯. કુટુંબના પુખ્તવયના તમામ કમાતા સભ્યો અશક્ત છે ?',
  '૧૦. કુટુંબના પુખ્તવયાના સભ્યો ગંભીર બીમારી ધરાવે છે ?',
  '૧૧. કુટુંબના તમામ સભ્ય/સભ્યો ૬૫ વર્ષથી વધુ ઉંમર ધરાવે છે ?',
];

const PATRAK_2_LABELS = [
  '૧. કુટુંબ ઘર/મકાન વિહોણું છે ?',
  '૨. કુટુંબ પ્લાસ્ટીક કે પોલીથીનની દિવાલ અને છાપરાવાળુ મકાન/ઘર ધરાવે છે ?',
  '૩. કુટુંબ ઘાસફુશ/વાંસ/કાચી ઇટ કે લાકડાનું એક ઓરડો કે તેથી ઓછુ મકાન ધરાવે છે ?',
  '૪. કુટુંબનો કોઇપણ સ્ત્રોતમાંથી આવક ધરાવતું નથી ?',
  '૫. કુટુંબનો કોઇપણ સભ્ય ભીખારી, કચરો ઉપાડનાર, ઘરકામ કે સફાઇ/માળી કામમાં રોકાયેલ છે ?',
  '૬. કુટુંબ પુખ્તવયના બધા કમાતા સભ્યો રોજમદાર છે કે અનિયમિત વળતજ મેળવે છે ?',
  '૭. કુટુંબના વડા તરીકે સગીર વ્યક્તિ છે (કોઇપણ સભ્ય ૧૮+ નથી) ?',
  '૮. કુટુંબના વડા તરીકે સગીર વ્યક્તિ છે (પત્રક મુદ્દા ૮) ?',
  '૯. કુટુંબના પુખ્તવયના તમામ કમાતા સભ્યો અશક્ત છે ?',
  '૧૦. કુટુંબના પુખ્તવયાના સભ્યો ગંભીર બીમારી ધરાવે છે ?',
  '૧૧. કુટુંબના તમામ સભ્ય/સભ્યો ૬૫ વર્ષથી વધુ ઉંમર ધરાવે છે ?',
];

function buildPatrakGroup(prefix, labels, groupId, groupLabel) {
  return labels.map((lbl, idx) => ({
    id: `${prefix}_q${idx + 1}`,
    label: lbl,
    type: 'select',
    options: ['હા', 'ના'],
    required: false,
    extraGroup: groupId,
    extraGroupLabel: groupLabel,
  }));
}

export default [
  useCommonField('date', {
    label: 'અરજીની તારીખ (પાન ૧, ૪ અને ૫ માં ભરાશે)',
    required: true,
  }),
  useCommonField('office_taluka', {
    label: 'મામલતદારશ્રી / ઝોનલ ઓફીસરશ્રી — તાલુકો / ઝોન',
    example: 'દા.ત. ગળતેશ્વર / ઝોન-૩',
    required: true,
  }),
  useCommonField('district', {
    label: 'જિલ્લો (હેડર અને ૧.૬ સરનામા બંનેમાં ભરાશે)',
    required: true,
  }),
  useCommonField('name', {
    label: 'અમો / અરજદારનું પૂરું નામ',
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
    label: '૧.૨ શેરી / મહોલ્લો / ફળીયુ / સોસાયટીનું નામ (વૈકલ્પિક)',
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
    label: '૧.૭ પીન કોડ નંબર (વૈકલ્પિક)',
    required: false,
  }),
  useCommonField('mobile', {
    label: '૧.૮ મોબાઇલ નંબર',
    required: true,
  }),
  {
    id: 'residence_type',
    label: '૧.૯ રહેઠાણના સ્થળનો પ્રકાર',
    type: 'select',
    options: ['માલિકીનું', 'ભાડાનું', 'ઝૂંપડપટ્ટીનું'],
    required: true,
  },
  {
    id: 'card_status_reason',
    label: 'હાલના રેશનકાર્ડની સ્થિતિ (પસંદ કરેલ ખાનામાં ✓ લાગશે)',
    type: 'select',
    options: ['અમો હાલમાં રેશનકાર્ડ ધરાવતા નથી', 'સ્થળાંતર કરેલ છે.', 'બંને લાગુ પડે છે'],
    required: true,
  },
  {
    id: 'new_card_reason',
    label: 'નવું રેશનકાર્ડ મેળવવાનું કારણ',
    example: 'દા.ત. નવા સ્થળે કાયમી રહેઠાણ અને નવું રેશનકાર્ડ જરૂરી હોવાના',
    type: 'text',
    required: true,
  },
  {
    id: 'bank_name',
    label: '૨.૦ બેંકનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. સ્ટેટ બેંક ઓફ ઈન્ડિયા',
    type: 'text',
    required: false,
  },
  {
    id: 'bank_account_no',
    label: '૨.૦ બેંક એકાઉન્ટ નંબર (વૈકલ્પિક)',
    example: 'દા.ત. 30123456789',
    type: 'text',
    required: false,
  },
  {
    id: 'bank_ifsc',
    label: '૨.૦ આઇ.એફ.એસ. કોડ (વૈકલ્પિક)',
    example: 'દા.ત. SBIN0001234',
    type: 'text',
    required: false,
  },
  {
    id: 'bank_branch_place',
    label: '૨.૦ બેંકનું સ્થળ (વૈકલ્પિક)',
    example: 'દા.ત. ગળતેશ્વર શાખા',
    type: 'text',
    required: false,
  },
  {
    id: 'has_lpg_connection',
    label: '૩.૦ ગેસ કનેક્શન ધરાવો છો કે કેમ?',
    type: 'select',
    options: ['હા', 'ના'],
    required: true,
  },
  {
    id: 'm1_name',
    label: 'સભ્ય ૧ — પૂરું નામ (અટક  નામ  પિતા/પતિનું નામ)',
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'm1_dob',
    label: 'સભ્ય ૧ — જન્મ તારીખ',
    type: 'date',
    required: true,
  },
  {
    id: 'm1_gender',
    label: 'સભ્ય ૧ — સ્ત્રી / પુરૂષ / ટ્રાન્સજેન્ડર',
    type: 'select',
    options: ['સ્ત્રી', 'પુરૂષ', 'ટ્રાન્સજેન્ડર'],
    required: true,
  },
  {
    id: 'm1_relation',
    label: 'સભ્ય ૧ — કુટુંબના મુખ્ય મહિલા સાથે સંબંધ',
    example: 'દા.ત. સ્વયં / પતિ / પુત્ર',
    type: 'text',
    required: true,
  },
  {
    id: 'm1_voter_id',
    label: 'સભ્ય ૧ — ચૂંટણી ઓળખકાર્ડ નંબર (વૈકલ્પિક)',
    example: 'દા.ત. GJX1234567',
    type: 'text',
    required: false,
  },
  {
    id: 'm1_aadhaar',
    label: 'સભ્ય ૧ — આધાર કાર્ડ નંબર (વૈકલ્પિક — ક્યારેય સેવ થશે નહીં)',
    example: 'દા.ત. 123456789012',
    type: 'text',
    required: false,
  },
  {
    id: 'm1_mobile',
    label: 'સભ્ય ૧ — મોબાઇલ નંબર (વૈકલ્પિક)',
    example: 'દા.ત. 9XXXXXXXXX',
    type: 'tel',
    required: false,
  },
  ...memberRowsGroup(
    2,
    5,
    'section_members_2_5',
    'લાગુ પડતું હોય તો ઉમેરો — પાન ૨: કુટુંબના વધારાના સભ્યો (ક્રમ ૨ થી ૫)',
  ),
  ...memberRowsGroup(
    6,
    10,
    'section_members_6_10',
    'લાગુ પડતું હોય તો ઉમેરો — પાન ૨: કુટુંબના વધારાના સભ્યો (ક્રમ ૬ થી ૧૦)',
  ),
  ...buildPatrakGroup(
    'rural',
    PATRAK_1_LABELS,
    'section_patrak_1',
    'લાગુ પડતું હોય તો ઉમેરો — પાન ૪: પત્રક-૧ (ગ્રામ્ય વિસ્તાર માટે માહિતી પત્રક, ક્રમ ૧–૧૧)',
  ),
  ...buildPatrakGroup(
    'urban',
    PATRAK_2_LABELS,
    'section_patrak_2',
    'લાગુ પડતું હોય તો ઉમેરો — પાન ૫: પત્રક-૨ (શહેરી વિસ્તાર માટે માહિતી પત્રક, ક્રમ ૧–૧૧)',
  ),
];
