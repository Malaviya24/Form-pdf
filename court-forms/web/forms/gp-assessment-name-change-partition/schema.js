import { useCommonField } from '../../shared/fields.js';

function propFields(prefix, labelPrefix, num, isExtra, extraGroup, extraGroupLabel) {
  const gu = ['૧', '૨', '૩'][num - 1] || String(num);
  const extraProps = isExtra ? { extraGroup, extraGroupLabel } : {};
  return [
    {
      id: `${prefix}_${num}_no`,
      label: `${labelPrefix} (${gu}) — પ્રોપર્ટી નં.${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. ૧૨૫/અ',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `${prefix}_${num}_desc`,
      label: `${labelPrefix} (${gu}) — મિલ્કતનું વર્ણન${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. પાકું મકાન (રહેણાંક)',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `${prefix}_${num}_owner`,
      label: `${labelPrefix} (${gu}) — માલિકનું નામ${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
  ];
}

function heirFields(num, isExtra) {
  const gu = ['૧', '૨', '૩', '૪'][num - 1] || String(num);
  const extraProps = isExtra
    ? {
        extraGroup: 'extra_heirs',
        extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — વધારાના વારસદારો (૨ થી ૪)',
      }
    : {};
  return [
    {
      id: `heir_${num}_name`,
      label: `વારસદાર (${gu}) — નામ${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `heir_${num}_age`,
      label: `વારસદાર (${gu}) — ઉંમર${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. 42',
      type: 'number',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `heir_${num}_relation`,
      label: `વારસદાર (${gu}) — સંબંધ${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. પુત્ર / પુત્રી / પત્ની',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
  ];
}

export default [
  useCommonField('name', {
    label: 'અરજદારનું પૂરું નામ',
    required: true,
  }),
  useCommonField('age', {
    label: 'ઉંમર (વર્ષ)',
    required: true,
  }),
  useCommonField('occupation', {
    label: 'ધંધો / વ્યવસાય',
    required: true,
  }),
  useCommonField('village', {
    label: 'ગામ / રહેઠાણ',
    required: true,
  }),
  useCommonField('taluka', {
    label: 'તાલુકો',
    required: true,
  }),
  useCommonField('district', {
    label: 'જિલ્લો (વૈકલ્પિક)',
    example: 'દા.ત. અમદાવાદ',
    required: false,
  }),
  ...propFields(
    'old_prop',
    'હાલની મિલકત',
    1,
    false,
    'extra_old_props',
    'લાગુ પડતું હોય તો ઉમેરો — વધારાની હાલની મિલકતો (૨ થી ૩)',
  ),
  ...propFields(
    'old_prop',
    'હાલની મિલકત',
    2,
    true,
    'extra_old_props',
    'લાગુ પડતું હોય તો ઉમેરો — વધારાની હાલની મિલકતો (૨ થી ૩)',
  ),
  ...propFields(
    'old_prop',
    'હાલની મિલકત',
    3,
    true,
    'extra_old_props',
    'લાગુ પડતું હોય તો ઉમેરો — વધારાની હાલની મિલકતો (૨ થી ૩)',
  ),
  {
    id: 'property_holder_name',
    label: 'જેનું નામ આકરણી દફતરે ચાલે છે તેનું નામ',
    example: 'દા.ત. સ્વ. પટેલ મગનભાઈ હરિભાઈ',
    type: 'text',
    required: true,
  },
  ...heirFields(1, false),
  ...heirFields(2, true),
  ...heirFields(3, true),
  ...heirFields(4, true),
  ...propFields(
    'new_prop',
    'નવી વહેંચણી મુજબ મિલકત',
    1,
    false,
    'extra_new_props',
    'લાગુ પડતું હોય તો ઉમેરો — વધારાની નવી મિલકતો (૨ થી ૩)',
  ),
  ...propFields(
    'new_prop',
    'નવી વહેંચણી મુજબ મિલકત',
    2,
    true,
    'extra_new_props',
    'લાગુ પડતું હોય તો ઉમેરો — વધારાની નવી મિલકતો (૨ થી ૩)',
  ),
  ...propFields(
    'new_prop',
    'નવી વહેંચણી મુજબ મિલકત',
    3,
    true,
    'extra_new_props',
    'લાગુ પડતું હોય તો ઉમેરો — વધારાની નવી મિલકતો (૨ થી ૩)',
  ),
];
