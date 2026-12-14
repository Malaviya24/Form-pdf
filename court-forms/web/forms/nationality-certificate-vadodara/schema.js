import { useCommonField } from '../../shared/fields.js';

export default [
  useCommonField('name'),
  useCommonField('current_address'),
  useCommonField('mobile', {
    label: 'ફોન / મોબાઇલ નંબર',
    required: true,
  }),
  {
    id: 'destination_place',
    label: 'ગુજરાત બહાર અભ્યાસ માટે ક્યાં જવાનું છે? (શહેર / રાજ્ય / કોલેજ / દેશ)',
    example: 'દા.ત. મુંબઈ (મહારાષ્ટ્ર) / બેંગ્લોર / કેનેડા',
    type: 'text',
    required: true,
  },
];
