import { useCommonField } from '../../shared/fields.js';

export default [
  {
    id: 'panchayat_name',
    label: 'ગ્રામ પંચાયતનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. પાલી',
    type: 'text',
    required: false,
  },
  useCommonField('taluka', {
    label: 'તાલુકો',
    required: true,
  }),
  useCommonField('district', {
    label: 'જિલ્લો',
    required: true,
  }),
  useCommonField('date', {
    label: 'તારીખ (વૈકલ્પિક)',
    required: false,
  }),
  useCommonField('village', {
    label: 'ગામ',
    required: true,
  }),
  useCommonField('name', {
    label: 'મુખ્ય નામ (રહીશ / ખાતેદારશ્રી)',
    required: true,
  }),
  {
    id: 'alternate_name',
    label: 'બીજું / અલગ નામ (જે બંને એક જ વ્યક્તિ છે)',
    example: 'દા.ત. રમેશભાઈ મગનભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'surname',
    label: 'અટક (વૈકલ્પિક)',
    example: 'દા.ત. પટેલ',
    type: 'text',
    required: false,
  },
  {
    id: 'caste',
    label: 'જ્ઞાતિ (વૈકલ્પિક)',
    example: 'દા.ત. લેઉવા પાટીદાર',
    type: 'text',
    required: false,
  },
];
