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
    label: 'અરજદારનું પૂરું નામ',
    required: true,
  }),
  useCommonField('current_address', {
    label: 'સરનામું / રહેઠાણ',
    required: true,
  }),
  {
    id: 'financial_year',
    label: 'નાણાકીય વર્ષ',
    example: 'દા.ત. 2025/2026',
    type: 'text',
    required: true,
  },
  {
    id: 'annual_income_num',
    label: 'કુલ વાર્ષિક આવક (રૂપિયા - અંકમાં)',
    example: 'દા.ત. 1,20,000/-',
    type: 'text',
    required: true,
  },
  {
    id: 'annual_income_words',
    label: 'કુલ વાર્ષિક આવક (શબ્દોમાં)',
    example: 'દા.ત. એક લાખ વીસ હજાર',
    type: 'text',
    required: true,
  },
];
