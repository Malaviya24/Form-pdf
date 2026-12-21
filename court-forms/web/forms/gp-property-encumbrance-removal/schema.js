import { useCommonField } from '../../shared/fields.js';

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
    id: 'encumbrance_amount',
    label: 'બોજાની રકમ (રૂ.)',
    example: 'દા.ત. ૨,૫૦,૦૦૦/-',
    type: 'text',
    required: true,
  },
  {
    id: 'encumbrance_institution',
    label: 'બોજો દાખલ કરનાર બેંક / મંડળી / સંસ્થાનું નામ',
    example: 'દા.ત. સ્ટેટ બેંક ઓફ ઈન્ડિયા, પાલી',
    type: 'text',
    required: true,
  },
];
