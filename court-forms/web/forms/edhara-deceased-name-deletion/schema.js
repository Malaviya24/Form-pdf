import { useCommonField } from '../../shared/fields.js';

function extraHolderNameField(num) {
  const gu = ['૧', '૨', '૩', '૪', '૫', '૬'][num - 1] || String(num);
  return {
    id: `existing_h${num}_name`,
    label: `હાલના ખાતેદાર (${gu}) — નામ (વૈકલ્પિક)`,
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    type: 'text',
    required: false,
    extraGroup: 'extra_existing_holders_2_6',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — વધારાના ખાતેદારો (૨ થી ૬)',
  };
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
  useCommonField('taluka', {
    label: 'તાલુકો',
    required: true,
  }),
  useCommonField('village', {
    label: 'મોજે / ગામ',
    required: true,
  }),
  {
    id: 'existing_h1_name',
    label: 'હાલના ખાતેદાર (૧) — નામ',
    example: 'દા.ત. પટેલ મગનભાઈ હરિભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'existing_h1_khata_no',
    label: 'હાલના ખાતેદાર — ખાતા નં.',
    example: 'દા.ત. ૧૨૩',
    type: 'text',
    required: true,
  },
  {
    id: 'existing_h1_block_no',
    label: 'હાલના ખાતેદાર — બ્લોક નં. / સરવે નં.',
    example: 'દા.ત. ૪૫૬',
    type: 'text',
    required: true,
  },
  {
    id: 'existing_h1_area',
    label: 'હાલના ખાતેદાર — ક્ષેત્રફળ (હે.આર.ચો.મી)',
    example: 'દા.ત. ૧-૨૫-૪૦',
    type: 'text',
    required: true,
  },
  extraHolderNameField(2),
  extraHolderNameField(3),
  extraHolderNameField(4),
  extraHolderNameField(5),
  extraHolderNameField(6),
  {
    id: 'deceased_serial_no',
    label: 'ગુજરનાર ખાતેદારનો ક્રમ નં.',
    example: 'દા.ત. ૨',
    type: 'text',
    required: true,
  },
  {
    id: 'date_of_death',
    label: 'ગુજરી ગયાની તારીખ',
    example: 'દા.ત. 15/10/2026',
    type: 'date',
    required: true,
  },
  {
    id: 'earlier_deceased_father_name',
    label: 'અગાઉ અવસાન પામેલ પિતાશ્રીનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. પટેલ હરિભાઈ નારાયણભાઈ',
    type: 'text',
    required: false,
  },
  {
    id: 'del_name',
    label: 'નામ કમી કરવાનું છે તે ગુજરનારનું નામ',
    example: 'દા.ત. પટેલ રમાબેન મગનભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'del_khata_no',
    label: 'કમી કરવાની વિગત — ખાતા નં.',
    example: 'દા.ત. ૧૨૩',
    type: 'text',
    required: true,
  },
  {
    id: 'del_block_no',
    label: 'કમી કરવાની વિગત — બ્લોક નં. / સરવે નં.',
    example: 'દા.ત. ૪૫૬',
    type: 'text',
    required: true,
  },
  {
    id: 'del_area',
    label: 'કમી કરવાની વિગત — ક્ષેત્રફળ (હે.આર.ચો.મી)',
    example: 'દા.ત. ૧-૨૫-૪૦',
    type: 'text',
    required: true,
  },
];
