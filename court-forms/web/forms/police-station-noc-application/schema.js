import { useCommonField } from '../../shared/fields.js';

export default [
  useCommonField('name', {
    label: 'અરજદારનું નામ',
    required: true,
  }),
  useCommonField('age', {
    label: 'અરજદારની ઉંમર (વર્ષ)',
    example: 'દા.ત. 28',
    required: true,
  }),
  useCommonField('mobile', {
    label: 'મોબાઇલ નંબર',
    required: true,
  }),
  useCommonField('current_address', {
    label: 'અરજદારનું સરનામું',
    required: true,
  }),
  {
    id: 'police_station_name',
    label: 'પોલીસ સ્ટેશનનું નામ',
    example: 'દા.ત. વરાછા પોલીસ સ્ટેશન',
    type: 'text',
    required: true,
  },
  useCommonField('purpose', {
    label: 'પ્રમાણપત્ર મેળવવાનો હેતુ',
    example: 'દા.ત. નોકરી માટે, પાસપોર્ટ માટે, લાયસન્સ માટે',
    required: true,
  }),
];
