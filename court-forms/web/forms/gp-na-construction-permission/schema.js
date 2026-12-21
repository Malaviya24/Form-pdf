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
    id: 'revenue_survey_no',
    label: 'રે.સર્વે નંબર',
    example: 'દા.ત. ૨૪૫/અ પૈકી ૨',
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
    id: 'plot_area',
    label: 'બિનખેતી જમીનનું ક્ષેત્રફળ (ચો.મી. / ચો.ફૂટ)',
    example: 'દા.ત. ૧૫૦',
    type: 'text',
    required: true,
  },
];
