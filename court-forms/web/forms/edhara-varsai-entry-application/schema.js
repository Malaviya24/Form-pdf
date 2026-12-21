import { useCommonField } from '../../shared/fields.js';

function existingHolderFields(num, isExtra = false) {
  const gu = ['૧', '૨', '૩'][num - 1] || String(num);
  const extraProps = isExtra
    ? {
        extraGroup: 'extra_existing_holders',
        extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — હાલના વધારાના ખાતેદાર (ક્રમ ૨ અને ૩)',
      }
    : {};

  return [
    {
      id: `existing_h${num}_name`,
      label: `હાલના ખાતેદાર (${gu}) — નામ${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. પટેલ મગનભાઈ હરિભાઈ',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `existing_h${num}_khata_no`,
      label: `હાલના ખાતેદાર (${gu}) — ખાતા નંબર${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. ૧૨૩',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `existing_h${num}_block_no`,
      label: `હાલના ખાતેદાર (${gu}) — બ્લોક નંબર${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. ૪૫૬',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `existing_h${num}_area`,
      label: `હાલના ખાતેદાર (${gu}) — ક્ષેત્રફળ${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. ૧-૨૫-૪૦ હે.આર.ચો.મી.',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
  ];
}

function varHeirFields(num, isExtra = false) {
  const gu = ['૧', '૨', '૩', '૪', '૫'][num - 1] || String(num);
  const extraProps = isExtra
    ? {
        extraGroup: 'extra_var_heirs_2_5',
        extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — વધારાના વારસદારો (ક્રમ ૨ થી ૫)',
      }
    : {};

  return [
    {
      id: `var_h${num}_name`,
      label: `વારસદાર (${gu}) — નામ${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `var_h${num}_age`,
      label: `વારસદાર (${gu}) — ઉંમર${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. ૪૮',
      type: 'number',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `var_h${num}_block_no`,
      label: `વારસદાર (${gu}) — બ્લોક નંબર${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. ૪૫૬',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `var_h${num}_area`,
      label: `વારસદાર (${gu}) — ક્ષેત્રફળ${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. ૧-૨૫-૪૦',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `var_h${num}_guardian`,
      label: `વારસદાર (${gu}) — સગીરના કિસ્સામાં વાલીની વિગત (વૈકલ્પિક)`,
      example: 'દા.ત. માતા રમાબેન (લાગુ પડે તો)',
      type: 'text',
      required: false,
      ...extraProps,
    },
  ];
}

export default [
  useCommonField('name', {
    label: 'અરજદારનું પૂરું નામ',
    required: true,
  }),
  useCommonField('current_address', {
    label: 'સરનામું',
    required: true,
  }),
  useCommonField('date', {
    label: 'તારીખ',
    required: true,
  }),
  useCommonField('mobile', {
    label: 'ફોન નં. / મોબાઇલ નંબર',
    required: true,
  }),
  {
    id: 'edhara_centre_place',
    label: 'ઈ–ધારા કેન્દ્રનું સ્થળ (વૈકલ્પિક)',
    example: 'દા.ત. વિરમગામ',
    type: 'text',
    required: false,
  },
  useCommonField('taluka', {
    label: 'તાલુકો',
    required: true,
  }),
  useCommonField('village', {
    label: 'ગામ',
    required: true,
  }),
  ...existingHolderFields(1, false),
  ...existingHolderFields(2, true),
  ...existingHolderFields(3, true),
  {
    id: 'deceased_serial_no',
    label: 'અવસાન પામેલ ખાતેદારનો ક્રમ નં.',
    example: 'દા.ત. ૧',
    type: 'text',
    required: true,
  },
  ...varHeirFields(1, false),
  ...varHeirFields(2, true),
  ...varHeirFields(3, true),
  ...varHeirFields(4, true),
  ...varHeirFields(5, true),
];
