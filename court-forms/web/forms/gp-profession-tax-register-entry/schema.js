import { useCommonField } from '../../shared/fields.js';

export default [
  {
    id: 'panchayat_name',
    label: 'ગ્રામ પંચાયતનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. ગ્રામ પંચાયત પાલી (સેવાલીયા)',
    type: 'text',
    required: false,
  },
  useCommonField('name', {
    label: 'અરજદારનું પૂરું નામ',
    required: true,
  }),
  {
    id: 'market_area',
    label: 'ગામ / બજાર / વિસ્તાર (વૈકલ્પિક)',
    example: 'દા.ત. સેવાલીયા બજાર',
    type: 'text',
    required: false,
  },
  {
    id: 'business_start_period',
    label: 'ધંધો શરૂ કર્યાનો માસ / વર્ષ',
    example: 'દા.ત. એપ્રિલ ૨૦૨૬',
    type: 'text',
    required: true,
  },
  {
    id: 'business_name',
    label: 'ધંધા / પેઢીનું નામ',
    example: 'દા.ત. શ્રી ગણેશ કિરાણા સ્ટોર્સ',
    type: 'text',
    required: true,
  },
  {
    id: 'annual_turnover_num',
    label: 'વાર્ષિક ટર્ન ઓવર (અંકમાં રૂ.)',
    example: 'દા.ત. ૨,૫૦,૦૦૦/-',
    type: 'text',
    required: true,
  },
  {
    id: 'annual_turnover_words',
    label: 'વાર્ષિક ટર્ન ઓવર (શબ્દોમાં — જાતે લખો)',
    example: 'દા.ત. બે લાખ પચાસ હજાર પૂરા',
    type: 'text',
    required: true,
  },
];
