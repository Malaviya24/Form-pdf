import { useCommonField } from '../../shared/fields.js';

export const LICENSE_HOLDER_TYPES = [
  'વ્યક્તિગત',
  'ભાગીદારી પેઢી',
  'કંપની',
  'મંડળી',
];

export const YES_NO_OPTIONS = ['હા', 'ના'];
export const NO_YES_OPTIONS = ['ના', 'હા'];

export default [
  // 1. અરજદાર અને પરવાનાની વિગતો
  useCommonField('name', {
    label: 'અરજદારનું નામ',
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    required: true,
  }),
  useCommonField('age', {
    label: 'ઉંમર',
    example: 'દા.ત. 28',
    required: true,
  }),
  useCommonField('mobile', {
    label: 'મોબાઈલ નંબર',
    example: 'દા.ત. 9876543210',
    required: true,
  }),
  {
    id: 'license_holder_type',
    label: 'પરવાનો કઈ રીતે જોઈએ છે (કઈ કક્ષાએ જોઈએ છીએ)',
    type: 'select',
    options: LICENSE_HOLDER_TYPES,
    required: true,
  },
  {
    id: 'experience',
    label: 'અગાઉનો અનુભવ',
    example: 'દા.ત. હંગામી ફટાકડા વેચાણનો ૩ વર્ષનો અનુભવ',
    type: 'text',
    required: true,
  },
  useCommonField('current_address', {
    label: 'અરજદારનું સરનામું',
    example: 'દા.ત. ૧૪, શાંતિનગર સોસાયટી, પાલી',
    required: true,
  }),
  useCommonField('pincode', {
    label: 'પીનકોડ',
    example: 'દા.ત. 388235',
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

  // 2. વેચાણના સ્થળનું સરનામું (Cascading Gujarat District -> Taluka)
  {
    id: 'district',
    label: 'જીલ્લો',
    type: 'select',
    optionsSource: 'gujarat_districts',
    required: true,
  },
  {
    id: 'taluka',
    label: 'તાલુકો',
    type: 'select',
    optionsSource: 'gujarat_talukas',
    dependsOn: 'district',
    required: true,
  },
  useCommonField('village', {
    label: 'ગામ/શહેર',
    example: 'દા.ત. પાલી',
    required: true,
  }),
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
    type: 'textarea',
    required: true,
  },
  {
    id: 'police_station_name',
    label: 'પોલીસ સ્ટેશનનું નામ',
    example: 'દા.ત. સેવાલીયા',
    type: 'text',
    required: true,
  },

  // 3. અગાઉના પરવાનાની વિગતો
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
    example: 'દા.ત. TEMP/2025/045',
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

  // 4. તારીખ (વૈકલ્પિક — ખાલી રાખો તો હાથે લખી શકાશે; ચલણ વર્ષ માટે પણ વપરાશે)
  useCommonField('date', {
    label: 'અરજીની તારીખ (ખાલી રાખો તો હાથે લખી શકાશે)',
    required: false,
  }),
];
