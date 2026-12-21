import { useCommonField } from '../../shared/fields.js';

function existingHolderFields(num, isExtra = false) {
  const gu = ['૧', '૨', '૩', '૪', '૫'][num - 1] || String(num);
  const extraProps = isExtra
    ? {
        extraGroup: 'extra_existing_holders_2_5',
        extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — વધારાના ખાતેદારો (૨ થી ૫)',
      }
    : {};

  return [
    {
      id: `existing_h${num}_name`,
      label: `હાલના ખાતેદાર (${gu}) — નામ${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `existing_h${num}_khata_no`,
      label: `હાલના ખાતેદાર (${gu}) — ખાતા નં.${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. ૧૨૩',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `existing_h${num}_block_no`,
      label: `હાલના ખાતેદાર (${gu}) — બ્લોક નં.${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. ૪૫૬',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `existing_h${num}_area`,
      label: `હાલના ખાતેદાર (${gu}) — ક્ષેત્રફળ${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. ૧-૨૫-૪૦',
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
  useCommonField('current_address', {
    label: 'સરનામું',
    required: true,
  }),
  useCommonField('taluka', {
    label: 'તાલુકો',
    required: true,
  }),
  useCommonField('district', {
    label: 'જિલ્લો',
    required: true,
  }),
  useCommonField('date', {
    label: 'તારીખ',
    required: true,
  }),
  useCommonField('mobile', {
    label: 'મોબાઇલ નંબર',
    required: true,
  }),
  {
    id: 'edhara_centre_place',
    label: 'ઈ–ધારા કેન્દ્રનું સ્થળ (વૈકલ્પિક)',
    example: 'દા.ત. વિરમગામ',
    type: 'text',
    required: false,
  },
  useCommonField('village', {
    label: 'મોજે / ગામ',
    required: true,
  }),
  ...existingHolderFields(1, false),
  ...existingHolderFields(2, true),
  ...existingHolderFields(3, true),
  ...existingHolderFields(4, true),
  ...existingHolderFields(5, true),
  {
    id: 'relinquishing_serial_no',
    label: 'હકક કમી કરનાર ખાતેદારનો ક્રમ નં. — મુદ્દો (૧) (વૈકલ્પિક)',
    example: 'દા.ત. ૨',
    type: 'text',
    required: false,
  },
  {
    id: 'minor_serial_no',
    label: 'સગીર ખાતેદારનો ક્રમ નં. — મુદ્દો (૨) (વૈકલ્પિક)',
    example: 'દા.ત. ૩',
    type: 'text',
    required: false,
  },
  {
    id: 'guardian_name',
    label: 'વાલીનું નામ (જેનું નામ કમી કરવાનું છે) — મુદ્દો (૨) (વૈકલ્પિક)',
    example: 'દા.ત. પટેલ રમાબેન મગનભાઈ',
    type: 'text',
    required: false,
  },
];
