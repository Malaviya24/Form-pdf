import { useCommonField } from '../../shared/fields.js';

export const LICENSE_HOLDER_TYPES = [
  'કંપની',
  'ભાગીદારી પેઢી',
  'વ્યક્તિગત',
  'મંડળી',
];

export const YES_NO_OPTIONS = ['હા', 'ના'];
export const NO_YES_OPTIONS = ['ના', 'હા'];

export const RENEW_YEAR_OPTIONS = [
  '૧ વર્ષ',
  '૨ વર્ષ',
  '૩ વર્ષ',
  '૪ વર્ષ',
  '૫ વર્ષ',
  '૬ વર્ષ',
  '૭ વર્ષ',
  '૮ વર્ષ',
  '૯ વર્ષ',
  '૧૦ વર્ષ',
];

export default [
  // 1. અરજદાર અને પરવાનાની વિગતો
  useCommonField('name', {
    label: 'અરજદારનું નામ',
    required: true,
  }),
  useCommonField('age', {
    label: 'ઉંમર',
    example: 'દા.ત. 28',
    required: true,
  }),
  useCommonField('pincode', {
    label: 'પીનકોડ',
    example: 'દા.ત. 388235',
    required: true,
  }),
  useCommonField('mobile', {
    label: 'મોબાઈલ નંબર',
    required: true,
  }),
  {
    id: 'experience',
    label: 'અગાઉનો અનુભવ',
    example: 'દા.ત. ફટાકડા વેચાણનો ૫ વર્ષનો અનુભવ',
    type: 'text',
    required: true,
  },
  useCommonField('current_address', {
    label: 'અરજદારનું સરનામું',
    required: true,
  }),
  {
    id: 'telephone',
    label: 'ટેલીફોન નં. (વૈકલ્પિક)',
    example: 'દા.ત. 02699240000',
    type: 'tel',
    required: false,
    extraGroup: 'extra_contact',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — ટેલીફોન / ફેક્સ / ઈ-મેઈલ',
  },
  {
    id: 'fax',
    label: 'ફેક્સ નં. (વૈકલ્પિક)',
    example: 'દા.ત. 02699240001',
    type: 'text',
    required: false,
    extraGroup: 'extra_contact',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — ટેલીફોન / ફેક્સ / ઈ-મેઈલ',
  },
  useCommonField('email', {
    label: 'ઈ-મેઈલ એડ્રેસ (વૈકલ્પિક)',
    required: false,
    extraGroup: 'extra_contact',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — ટેલીફોન / ફેક્સ / ઈ-મેઈલ',
  }),

  // 2. વેચાણના સ્થળનું સરનામું
  {
    id: 'firm_name',
    label: 'જે વ્યવસાયની પેઢીના નામે પરવાનો મેળવવાનો છે તેનું નામ',
    example: 'દા.ત. શ્રી ગણેશ ફટાકડા સ્ટોર્સ',
    type: 'text',
    required: true,
  },
  {
    id: 'shop_place_details',
    label: 'વેચાણ સ્થળની વિગત',
    example: 'દા.ત. દુકાન નં. ૧૨, મેઈન બજાર કોમ્પ્લેક્સ',
    type: 'text',
    required: true,
  },
  {
    id: 'license_holder_type',
    label: 'પરવાનો કઈ રીતે જોઈએ છે',
    type: 'select',
    options: LICENSE_HOLDER_TYPES,
    required: true,
  },
  useCommonField('district', {
    label: 'જીલ્લો',
    example: 'દા.ત. ખેડા',
    required: true,
  }),
  useCommonField('taluka', {
    label: 'તાલુકો',
    example: 'દા.ત. ગળતેશ્વર',
    required: true,
  }),
  useCommonField('village', {
    label: 'ગામ/શહેર',
    example: 'દા.ત. પાલી',
    required: true,
  }),
  {
    id: 'police_station_name',
    label: 'પોલીસ સ્ટેશનનું નામ',
    example: 'દા.ત. સેવાલીયા',
    type: 'text',
    required: true,
  },

  // 3. પરવાના વિગત (મુદ્દા ૭)
  {
    id: 'fw_name_desc',
    label: 'દારૂખાનાનું નામ અને વર્ણન (વૈકલ્પિક)',
    example: 'દા.ત. ચીની / દેશી ફટાકડા',
    type: 'text',
    required: false,
  },
  {
    id: 'fw_class',
    label: 'વર્ગ',
    example: 'દા.ત. વર્ગ - ૭',
    type: 'text',
    required: true,
  },
  {
    id: 'fw_division',
    label: 'વિભાગ (જો કોઈ હોય તો)',
    example: 'દા.ત. સબડિવિઝન - ૨',
    type: 'text',
    required: false,
  },
  {
    id: 'fw_qty_at_once',
    label: 'જથ્થો — કોઈપણ એક સમયે',
    example: 'દા.ત. ૨૫ kg',
    type: 'text',
    required: true,
  },
  {
    id: 'fw_qty_monthly',
    label: 'જથ્થો — મહિનામાં (વૈકલ્પિક)',
    example: 'દા.ત. ૧૦૦ kg',
    type: 'text',
    required: false,
  },

  // Extra rows 2-4 in item 7 table
  ...[2, 3, 4].flatMap((row) => {
    const gu = row === 2 ? '૨' : row === 3 ? '૩' : '૪';
    const grp = {
      extraGroup: 'extra_fw_rows_2_4',
      extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — વધારાની દારૂખાના વિગતો (ક્રમ ૨ થી ૪)',
    };
    return [
      { id: `fw_${row}_name_desc`, label: `ક્રમ ${gu} — નામ અને વર્ણન`, example: 'દા.ત. ચીની / દેશી ફટાકડા', type: 'text', required: false, ...grp },
      { id: `fw_${row}_class`, label: `ક્રમ ${gu} — વર્ગ`, example: 'દા.ત. વર્ગ - ૭', type: 'text', required: false, ...grp },
      { id: `fw_${row}_division`, label: `ક્રમ ${gu} — વિભાગ`, example: 'દા.ત. સબડિવિઝન - ૨', type: 'text', required: false, ...grp },
      { id: `fw_${row}_qty_at_once`, label: `ક્રમ ${gu} — કોઈપણ એક સમયે જથ્થો`, example: 'દા.ત. ૨૫ kg', type: 'text', required: false, ...grp },
      { id: `fw_${row}_qty_monthly`, label: `ક્રમ ${gu} — મહિનામાં જથ્થો`, example: 'દા.ત. ૧૦૦ kg', type: 'text', required: false, ...grp },
    ];
  }),

  // 4. અગાઉના પરવાનાની વિગતો
  {
    id: 'factory_attached',
    label: 'પરવાનાની માંગણીવાળું સ્થળ દારૂખાના ઉત્પાદનના કારખાના સાથે જોડાયેલ છે? (વૈકલ્પિક)',
    type: 'select',
    options: NO_YES_OPTIONS,
    required: false,
  },
  {
    id: 'has_prev_license',
    label: 'અગાઉ પરવાનો મળેલ છે?',
    type: 'select',
    options: YES_NO_OPTIONS,
    required: true,
  },
  {
    id: 'prev_license_no',
    label: 'અગાઉના પરવાનો નંબર',
    example: 'દા.ત. LE-5/2020/045',
    type: 'text',
    required: true,
    showWhen: { field: 'has_prev_license', equals: 'હા' },
  },
  {
    id: 'prev_firm_name',
    label: 'અગાઉની પેઢી/ધંધાનું નામ',
    example: 'દા.ત. શ્રી ગણેશ ટ્રેડર્સ',
    type: 'text',
    required: true,
    showWhen: { field: 'has_prev_license', equals: 'હા' },
  },
  {
    id: 'prev_business_address',
    label: 'ધંધાનું સરનામું',
    example: 'દા.ત. જુની બજાર, પાલી, તા. ગળતેશ્વર',
    type: 'textarea',
    required: true,
    showWhen: { field: 'has_prev_license', equals: 'હા' },
  },
  {
    id: 'prev_cancel_reason',
    label: 'પરવાનો રદ / રીન્યુ નહીં થવાનું કારણ (વૈકલ્પિક)',
    example: 'દા.ત. ના',
    type: 'text',
    required: false,
    showWhen: { field: 'has_prev_license', equals: 'હા' },
  },

  // 5. પરવાનો રીન્યુ કરવાની વિગતો અને તારીખ
  {
    id: 'is_renewal',
    label: 'શું તમે જૂના લાઇસન્સના રિન્યુ કરવા માટે અરજી કરી છે? (વૈકલ્પિક)',
    type: 'select',
    options: YES_NO_OPTIONS,
    required: false,
  },
  {
    id: 'renew_years',
    label: 'તમે કેટલા વર્ષ માટે પરવાનાને રીન્યુ કરાવવા માંગો છો?',
    type: 'select',
    options: RENEW_YEAR_OPTIONS,
    required: true,
  },
  useCommonField('date', {
    label: 'અરજીની તારીખ (ખાલી રાખો તો હાથે લખી શકાશે)',
    required: false,
  }),
  {
    id: 'challan_fee_override',
    label: 'ચલણ ફી રકમ રૂ. (ફેરફાર હોય તો જ — ખાલી રાખો તો ₹૬૦૦/વર્ષ આપોઆપ ગણાશે)',
    example: 'દા.ત. 4800',
    type: 'text',
    required: false,
    extraGroup: 'extra_challan',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — ચલણ ફી સુધારો (વૈકલ્પિક)',
  },
];
