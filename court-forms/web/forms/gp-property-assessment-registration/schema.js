import { useCommonField } from '../../shared/fields.js';

export default [
  useCommonField('name', {
    label: 'અરજદારનું નામ',
    required: true,
  }),
  useCommonField('current_address', {
    label: 'સરનામું',
    required: true,
  }),
  useCommonField('mobile', {
    label: 'મોબાઈલ નં',
    required: true,
  }),
  useCommonField('date', {
    label: 'તારીખ',
    required: true,
  }),
  {
    id: 'panchayat_name',
    label: 'ગ્રામ પંચાયતનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. ગ્રામ પંચાયત પાલી',
    type: 'text',
    required: false,
  },
  useCommonField('village', {
    label: 'મોજે ગામ',
    required: true,
  }),
  useCommonField('office_taluka', {
    label: 'તાલુકો (વૈકલ્પિક)',
    example: 'દા.ત. ગળતેશ્વર',
    required: false,
  }),
  {
    id: 'office_district',
    label: 'જિલ્લો (વૈકલ્પિક)',
    example: 'દા.ત. ખેડા',
    type: 'text',
    required: false,
  },
  {
    id: 'revenue_survey_no',
    label: 'સર્વે નં.',
    example: 'દા.ત. ૨૪૫/અ',
    type: 'text',
    required: true,
  },
  {
    id: 'plot_area',
    label: 'જમીનનું ક્ષેત્રફળ (ચો.મી.)',
    example: 'દા.ત. ૧૫૦',
    type: 'text',
    required: true,
  },
  {
    id: 'construction_area_details',
    label: 'બાંધકામની વિગત / વિસ્તાર',
    example: 'દા.ત. ૮૫ ચો.મી. પાકું મકાન',
    type: 'text',
    required: true,
  },
  {
    id: 'deed_doc_type',
    label: 'બિડાણ ૩. દસ્તાવેજનો પ્રકાર (વૈકલ્પિક)',
    example: 'દા.ત. વેચાણ / બક્ષિસ / વ્હેંચણી',
    type: 'text',
    required: false,
  },
];
