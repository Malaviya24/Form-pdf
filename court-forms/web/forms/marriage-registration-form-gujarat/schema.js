import { useCommonField } from '../../shared/fields.js';

function childFields(num, isExtra = false) {
  const guNums = ['૧', '૨', '૩', '૪', '૫'];
  const gu = guNums[num - 1] || String(num);
  const extraProps = isExtra
    ? { extraGroup: 'extra_children', extraGroupLabel: 'વધારાનું સંતાન ઉમેરો' }
    : {};

  return [
    {
      id: `child_${num}_name`,
      label: `સંતાન (${gu}) — નામ`,
      example: 'દા.ત. પટેલ આરવ વિજયકુમાર (વૈકલ્પિક)',
      type: 'text',
      required: false,
      ...extraProps,
    },
    {
      id: `child_${num}_age`,
      label: `સંતાન (${gu}) — ઉમર (વર્ષ)`,
      example: 'દા.ત. ૫ (વૈકલ્પિક)',
      type: 'number',
      required: false,
      ...extraProps,
    },
    {
      id: `child_${num}_relation`,
      label: `સંતાન (${gu}) — સંબંધ`,
      example: 'દા.ત. પુત્ર / પુત્રી (વૈકલ્પિક)',
      type: 'text',
      required: false,
      ...extraProps,
    },
  ];
}

export default [
  useCommonField('district', {
    required: false,
  }),
  {
    id: 'husband_name',
    label: 'પતિનું પૂરું નામ',
    example: 'દા.ત. પટેલ વિજયકુમાર રમેશભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'wife_name',
    label: 'પત્નીનું પૂરું નામ',
    example: 'દા.ત. શાહ અંજલીબેન મહેશભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'marriage_date',
    label: 'લગ્નવિધિની તારીખ',
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: true,
  },
  {
    id: 'residence_place',
    label: 'હાલમાં રહેવાનું સ્થળ (સરનામું / જગ્યા)',
    example: 'દા.ત. કારેલીબાગ, વડોદરા',
    type: 'text',
    required: true,
  },
  {
    id: 'residing_from_date',
    label: 'કઈ તારીખથી સાથે રહીએ છીએ?',
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: true,
  },
  useCommonField('date', {
    label: 'અરજીની તારીખ',
    required: false,
  }),
  useCommonField('place', {
    label: 'સ્થળ (ગુજરાતી માટે)',
    example: 'દા.ત. વડોદરા (વૈકલ્પિક)',
    required: false,
  }),
  ...childFields(1, false),
  ...childFields(2, true),
  ...childFields(3, true),
  ...childFields(4, true),
  ...childFields(5, true),
];
