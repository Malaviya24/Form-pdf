import { useCommonField } from '../../shared/fields.js';

const EXTRA_GROUP = 'extra_affidavit_and_heir_range';
const EXTRA_LABEL = 'લાગુ પડતું હોય તો ઉમેરો — સોગંદનામા અને વારસદાર ક્રમ વિગતો';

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
  {
    id: 'deceased_name',
    label: 'સ્વર્ગસ્થ (મરણ પામેલ) વ્યક્તિનું પૂરું નામ',
    example: 'દા.ત. પટેલ મગનભાઈ હરિભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'years_since_death',
    label: 'આશરે કેટલા વર્ષ પહેલા ગુજરી ગયા',
    example: 'દા.ત. ૫',
    type: 'text',
    required: true,
  },
  {
    id: 'heir_serial_from',
    label: 'વારસદાર ક્રમ — થી (વૈકલ્પિક)',
    example: 'દા.ત. ૧',
    type: 'text',
    required: false,
    extraGroup: EXTRA_GROUP,
    extraGroupLabel: EXTRA_LABEL,
  },
  {
    id: 'heir_serial_to',
    label: 'વારસદાર ક્રમ — સુધી (વૈકલ્પિક)',
    example: 'દા.ત. ૪',
    type: 'text',
    required: false,
    extraGroup: EXTRA_GROUP,
    extraGroupLabel: EXTRA_LABEL,
  },
  {
    id: 'affidavit_advocate_name',
    label: 'સોગંદનામાના વકીલશ્રી / નોટરીનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. શ્રી એ.બી. પટેલ (નોટરી)',
    type: 'text',
    required: false,
    extraGroup: EXTRA_GROUP,
    extraGroupLabel: EXTRA_LABEL,
  },
  {
    id: 'affidavit_serial_no',
    label: 'સોગંદનામા સી.નં. (વૈકલ્પિક)',
    example: 'દા.ત. ૧૨૫/૨૦૨૬',
    type: 'text',
    required: false,
    extraGroup: EXTRA_GROUP,
    extraGroupLabel: EXTRA_LABEL,
  },
  {
    id: 'affidavit_book_no',
    label: 'બુકનં. (વૈકલ્પિક)',
    example: 'દા.ત. ૩',
    type: 'text',
    required: false,
    extraGroup: EXTRA_GROUP,
    extraGroupLabel: EXTRA_LABEL,
  },
  {
    id: 'affidavit_page_no',
    label: 'પેજનં. (વૈકલ્પિક)',
    example: 'દા.ત. ૪૨',
    type: 'text',
    required: false,
    extraGroup: EXTRA_GROUP,
    extraGroupLabel: EXTRA_LABEL,
  },
  {
    id: 'affidavit_date',
    label: 'સોગંદનામાની તારીખ (વૈકલ્પિક)',
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: false,
    extraGroup: EXTRA_GROUP,
    extraGroupLabel: EXTRA_LABEL,
  },
];
