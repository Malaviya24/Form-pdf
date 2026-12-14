import { useCommonField } from '../../shared/fields.js';

function familyMemberRows() {
  const groupProps = {
    extraGroup: 'section_family_members',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — પાન ૩ પ્રમાણપત્ર: પરિવારના સભ્યોની વિગત (ક્રમ ૧ થી ૬)',
  };
  const rows = [];
  for (let i = 1; i <= 6; i++) {
    rows.push(
      {
        id: `member_${i}_name`,
        label: `સભ્ય ${i} — નામ (Name)`,
        example: i === 1 ? 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        ...groupProps,
      },
      {
        id: `member_${i}_age`,
        label: `સભ્ય ${i} — ઉંમર (Age)`,
        example: i === 1 ? 'દા.ત. 42' : 'દા.ત. (વૈકલ્પિક)',
        type: 'number',
        required: false,
        ...groupProps,
      },
      {
        id: `member_${i}_relation`,
        label: `સભ્ય ${i} — કાર્ડ ધારક સાથે સંબંધ (Relations)`,
        example: i === 1 ? 'દા.ત. સ્વયં / પત્ની / પુત્ર' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        ...groupProps,
      },
    );
  }
  return rows;
}

export default [
  useCommonField('office_taluka', {
    label: 'મામલતદારશ્રી / ઝોનલ ઓફીસરશ્રી — તાલુકો / ઝોન (પાના ૩ પ્રમાણપત્રમાં પણ વપરાશે)',
    example: 'દા.ત. ગળતેશ્વર / ઝોન-૩',
    required: true,
  }),
  useCommonField('district', {
    label: 'જિલ્લો (પાના ૧ અને પાના ૩ પ્રમાણપત્ર બંનેમાં ભરાશે)',
    required: true,
  }),
  {
    id: 'ration_card_no',
    label: '(૧) કૌટુંબિક બારકોડેડ રેશનકાર્ડ નં. (પાના ૩ પ્રમાણપત્રમાં પણ ભરાશે)',
    example: 'દા.ત. GJ-1234-56789012',
    type: 'text',
    required: true,
  },
  {
    id: 'family_members_count',
    label: '(૧) રેશનકાર્ડમાં સમાવેશ થતા કુલ સભ્યોની સંખ્યા',
    example: 'દા.ત. 4',
    type: 'number',
    required: true,
  },
  useCommonField('name', {
    label: '(૧) કાર્ડ ધારકનું પૂરું નામ (પાના ૩ પ્રમાણપત્રમાં પણ આપોઆપ ભરાશે)',
    required: true,
  }),
  useCommonField('village', {
    label: '(૧) ગામ / વોર્ડ / શહેર (પાના ૩ પ્રમાણપત્રમાં પણ ભરાશે)',
    required: true,
  }),
  useCommonField('taluka', {
    label: '(૧) તાલુકો (રહેઠાણ)',
    required: true,
  }),
  {
    id: 'fps_shop_name',
    label: '(૧) વાજબી ભાવની દુકાનનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. શ્રી અન્નપૂર્ણા સસ્તા અનાજની દુકાન',
    type: 'text',
    required: false,
  },
  {
    id: 'cancellation_reason',
    label: '(૨) રેશનકાર્ડ રદ કરાવવાનું કારણ (પસંદ કરેલ વિકલ્પ પર ✓ લાગશે)',
    type: 'select',
    options: [
      '1. મારી બદલી થવાથી.',
      '2. વય નિવૃતિના કારણે વતનમાં જવાનું હોવાથી.',
      '3. વેપાર / કામ ધંધો બંધ કરવાથી.',
      '4. મુખ્ય વ્યક્તિ ગુજરી જવાથી વતનમાં પરત જવાનું હોવાથી.',
      '5. અન્ય કારણોસર.',
    ],
    required: true,
  },
  useCommonField('date', {
    label: 'અરજીની તારીખ (પાના ૩ પ્રમાણપત્રમાં application dtd માટે)',
    required: true,
  }),
  ...familyMemberRows(),
];
