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
    id: 'existing_owner_name',
    label: 'હાલમાં કોના નામે ચાલે છે?',
    example: 'દા.ત. પટેલ મગનભાઈ હરિભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'new_construction_details',
    label: 'નવીન બાંધકામની વિગત',
    example: 'દા.ત. ૬૫ ચો.મી. પાકું મકાન',
    type: 'text',
    required: true,
  },
  {
    id: 'transfer_to_name',
    label: 'પૈકીની મિલ્કત કોના નામે કરી આપવી છે?',
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    type: 'text',
    required: true,
  },
];
