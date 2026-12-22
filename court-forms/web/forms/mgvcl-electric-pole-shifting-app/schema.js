import { useCommonField } from '../../shared/fields.js';

export default [
  {
    id: 'mgvcl_subdivision',
    label: 'MGVCL સબ ડિવિઝન કચેરીનું સ્થળ (વૈકલ્પિક)',
    example: 'દા.ત. ગળતેશ્વર',
    type: 'text',
    required: false,
  },
  useCommonField('name', {
    label: 'અરજદારનું પૂરું નામ',
    required: true,
  }),
  useCommonField('current_address', {
    label: 'સરનામું',
    required: true,
  }),
  useCommonField('village', {
    label: 'જમીન આવેલ ગામ',
    required: true,
  }),
  useCommonField('taluka', {
    label: 'તાલુકો (વૈકલ્પિક)',
    example: 'દા.ત. ગળતેશ્વર',
    required: false,
  }),
  useCommonField('district', {
    label: 'જિલ્લો (વૈકલ્પિક)',
    example: 'દા.ત. ખેડા',
    required: false,
  }),
  {
    id: 'survey_block_no',
    label: 'સર્વે નંબર / બ્લોક નંબર',
    example: 'દા.ત. ૪૫૬/પૈકી ૨',
    type: 'text',
    required: true,
  },
  useCommonField('place', {
    label: 'સ્થળ',
    required: true,
  }),
  useCommonField('date', {
    label: 'તારીખ',
    required: true,
  }),
];
