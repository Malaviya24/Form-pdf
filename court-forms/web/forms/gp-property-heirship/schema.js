import { useCommonField } from '../../shared/fields.js';

function heirFields(num, isExtra = false) {
  const guNums = ['૧', '૨', '૩', '૪'];
  const gu = guNums[num - 1] || String(num);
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
      example: 'દા.ત. પટેલ વિજયકુમાર રમેશભાઈ',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `heir_${num}_age`,
      label: `વારસદાર (${gu}) — ઉંમર${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. ૨૫',
      type: 'number',
      required: !isExtra,
      ...extraProps,
    },
    {
      id: `heir_${num}_relation`,
      label: `વારસદાર (${gu}) — સગપણ${isExtra ? ' (વૈકલ્પિક)' : ''}`,
      example: 'દા.ત. પુત્ર / પુત્રી / પત્ની',
      type: 'text',
      required: !isExtra,
      ...extraProps,
    },
  ];
}

export default [
  {
    id: 'panchayat_name',
    label: 'ગ્રામ પંચાયતનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. ગ્રામ પંચાયત પાલી',
    type: 'text',
    required: false,
  },
  useCommonField('office_taluka', {
    label: 'કચેરી તાલુકો (વૈકલ્પિક)',
    example: 'દા.ત. ગળતેશ્વર',
    required: false,
  }),
  {
    id: 'office_district',
    label: 'કચેરી જિલ્લો (વૈકલ્પિક)',
    example: 'દા.ત. ખેડા',
    type: 'text',
    required: false,
  },
  useCommonField('date', {
    label: 'તા. (અરજીની તારીખ)',
    required: true,
  }),
  useCommonField('mobile', {
    label: 'મો. નંબર',
    required: true,
  }),
  {
    id: 'property_assessment_no',
    label: 'મિલ્કતની આકારણી / મિલકત નંબર',
    example: 'દા.ત. ૧૪૫/અ',
    type: 'text',
    required: true,
  },
  useCommonField('name', {
    label: 'અરજદારનું પૂરું નામ',
    required: true,
  }),
  useCommonField('current_address', {
    label: 'રહેઠાણ / ફળિયું / શેરી',
    example: 'દા.ત. ૧૪, શાંતિનગર સોસાયટી',
    type: 'text',
    required: true,
  }),
  useCommonField('village', {
    label: 'ગામ',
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
  {
    id: 'existing_owner_name',
    label: 'હાલમાં કોના નામે ચાલે છે?',
    example: 'દા.ત. પટેલ મગનભાઈ હરિભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'deceased_owner_name',
    label: 'ગુજરનાર માલિકનું નામ',
    example: 'દા.ત. પટેલ મગનભાઈ હરિભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'date_of_death',
    label: 'અવસાનની તારીખ',
    type: 'date',
    required: true,
  },
  ...heirFields(1, false),
  ...heirFields(2, true),
  ...heirFields(3, true),
  ...heirFields(4, true),
];
