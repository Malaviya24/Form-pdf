import { useCommonField } from '../../shared/fields.js';

export const FEE_PAYMENT_MODES = [
  '*(૧) કચેરીમાં રોકડ / પહોંચથી ચૂકવેલ',
  '*(૨) ડિમાન્ડ ડ્રાફ્ટ / પે ઓર્ડર / ભારતીય પોસ્ટલ ઓર્ડર',
  '*(૩) સ્ટેમ્પ ચોંટાડેલ (નોન જ્યુડિશિયલ / કોર્ટ ફી / રેવન્યુ)',
  '*(૪) બેંક ચલનથી ભરેલ',
  '*(૫) રૂા.૨૦/– ના સ્ટેમ્પ પેપર પર અરજી',
  '*(૬) ગરીબી રેખા હેઠળ (BPL) — ફી માફ',
];

export const DD_FAVOUR_TYPES = [
  "*(૧) 'ગુજરાત સરકાર'",
  '*(૨) અન્ય જાહેર સત્તામંડળ',
];

export const STAMP_TYPES = [
  'નોન જ્યુડિશિયલ સ્ટેમ્પ',
  'કોર્ટ ફી સ્ટેમ્પ',
  'રેવન્યુ સ્ટેમ્પ',
];

export default [
  {
    id: 'pio_office_name',
    label: 'જાહેર સત્તામંડળ / વિભાગ / કચેરીનું નામ',
    example: 'દા.ત. મામલતદાર કચેરી, ગળતેશ્વર',
    type: 'text',
    required: true,
  },
  {
    id: 'pio_address',
    label: 'જાહેર માહિતી અધિકારીશ્રીનું સરનામું',
    example: 'દા.ત. મામલતદાર કચેરી, તા. ગળતેશ્વર, જિ. ખેડા - 388235',
    type: 'textarea',
    required: true,
  },
  useCommonField('name', {
    label: '૧. અરજદારનું નામ',
    required: true,
  }),
  useCommonField('current_address', {
    label: '૨. અરજદારનું પૂરુ સરનામુ',
    required: true,
  }),
  {
    id: 'requested_info_1',
    label: '૩. જરૂરી માહિતીની વિગતો (૧)',
    example: 'દા.ત. મોજે પાલીના ખાતા નં. ૧૨૩ ના છેલ્લા ૫ વર્ષના ગામ નમૂના નં. ૭/૧૨ ની નકલ',
    type: 'textarea',
    required: true,
  },
  {
    id: 'requested_info_2',
    label: '૩. જરૂરી માહિતીની વિગતો (૨) (વૈકલ્પિક)',
    example: 'દા.ત. સદર જમીન અંગે થયેલ ફેરફાર નોંધની પ્રમાણિત નકલ',
    type: 'textarea',
    required: false,
  },
  {
    id: 'requested_info_3',
    label: '૩. જરૂરી માહિતીની વિગતો (૩) (વૈકલ્પિક)',
    example: 'દા.ત. આ અંગેના હુકમ અને ફાઇલ નોટિંગની નકલ',
    type: 'textarea',
    required: false,
  },
  {
    id: 'information_period',
    label: '૩. જરૂરી માહિતીનો ચોક્કસ સમયગાળો (વૈકલ્પિક)',
    example: 'દા.ત. તા. ૦૧/૦૧/૨૦૨૦ થી તા. ૩૧/૧૨/૨૦૨૬ સુધી',
    type: 'text',
    required: false,
  },
  {
    id: 'fee_payment_mode',
    label: '૪. અરજી ફી ભરવાની રીત (વૈકલ્પિક — પછીથી ભરવી હોય તો ખાલી રાખો)',
    type: 'select',
    options: FEE_PAYMENT_MODES,
    required: false,
  },
  // Mode *(૧) — Cash receipt
  {
    id: 'fee_cash_office',
    label: '૪.*(૧) ફી ચૂકવેલ વિભાગ / કચેરીનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. મામલતદાર કચેરી, ગળતેશ્વર',
    type: 'text',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૧)' },
  },
  {
    id: 'fee_cash_date',
    label: '૪.*(૧) ફી ચૂકવ્યાની તારીખ (વૈકલ્પિક)',
    type: 'date',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૧)' },
  },
  {
    id: 'fee_cash_receipt_no',
    label: '૪.*(૧) પહોંચ ક્રમાંક (વૈકલ્પિક)',
    example: 'દા.ત. RTI/2026/145',
    type: 'text',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૧)' },
  },
  {
    id: 'fee_cash_amount_num',
    label: '૪.*(૧) અરજી ફી રકમ — અંકમાં રૂા. (વૈકલ્પિક)',
    example: 'દા.ત. ૨૦/-',
    type: 'text',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૧)' },
  },
  {
    id: 'fee_cash_amount_words',
    label: '૪.*(૧) અરજી ફી રકમ — શબ્દોમાં રૂપિયા (જાતે લખો, વૈકલ્પિક)',
    example: 'દા.ત. વીસ પૂરા',
    type: 'text',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૧)' },
  },
  // Mode *(૨) — DD / Pay Order / IPO
  {
    id: 'fee_dd_number',
    label: '૪.*(૨) DD / પે ઓર્ડર / ભારતીય પોસ્ટલ ઓર્ડરનો નંબર (વૈકલ્પિક)',
    example: 'દા.ત. 48A 982341',
    type: 'text',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૨)' },
  },
  {
    id: 'fee_dd_date',
    label: '૪.*(૨) DD / પે ઓર્ડર / IPO તારીખ (વૈકલ્પિક)',
    type: 'date',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૨)' },
  },
  {
    id: 'fee_dd_bank_place',
    label: '૪.*(૨) બેંક / પોસ્ટ ઓફિસનું નામ અને સ્થળ (વૈકલ્પિક)',
    example: 'દા.ત. ભારતીય પોસ્ટ ઓફિસ, ગળતેશ્વર',
    type: 'text',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૨)' },
  },
  {
    id: 'fee_dd_favour_type',
    label: '૪.*(૨) કોની તરફેણમાં (વૈકલ્પિક)',
    type: 'select',
    options: DD_FAVOUR_TYPES,
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૨)' },
  },
  {
    id: 'fee_dd_favour_other',
    label: '૪.*(૨) અન્ય જાહેર સત્તામંડળનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. ગ્રામ પંચાયત પાલી',
    type: 'text',
    required: false,
    showWhen: { field: 'fee_dd_favour_type', startsWith: '*(૨)' },
  },
  {
    id: 'fee_dd_amount',
    label: '૪.*(૨) રકમ રૂપિયા (વૈકલ્પિક)',
    example: 'દા.ત. ૨૦/-',
    type: 'text',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૨)' },
  },
  // Mode *(૩) — Stamp affixed
  {
    id: 'fee_stamp_amount',
    label: '૪.*(૩) સ્ટેમ્પ રકમ રૂા. (વૈકલ્પિક)',
    example: 'દા.ત. ૨૦/-',
    type: 'text',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૩)' },
  },
  {
    id: 'fee_stamp_type',
    label: '૪.*(૩) સ્ટેમ્પનો પ્રકાર (વૈકલ્પિક)',
    type: 'select',
    options: STAMP_TYPES,
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૩)' },
  },
  // Mode *(૪) — Challan
  {
    id: 'fee_challan_date',
    label: '૪.*(૪) ચલનની તારીખ (વૈકલ્પિક)',
    type: 'date',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૪)' },
  },
  {
    id: 'fee_challan_bank_details',
    label: '૪.*(૪) બેંક, શાખા અને સ્થળનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. સ્ટેટ બેંક ઓફ ઈન્ડિયા, શાખા ગળતેશ્વર',
    type: 'text',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૪)' },
  },
  // Mode *(૬) — BPL
  {
    id: 'bpl_date',
    label: '૪.*(૬) BPL કાર્ડ / પ્રમાણપત્રની તારીખ (વૈકલ્પિક)',
    type: 'date',
    required: false,
    showWhen: { field: 'fee_payment_mode', startsWith: '*(૬)' },
  },
  useCommonField('date', {
    label: 'અરજીની તારીખ',
    required: true,
  }),
  useCommonField('place', {
    label: 'સ્થળ',
    required: true,
  }),
  {
    id: 'office_phone',
    label: 'ટેલીફોન નં. (કચેરી) (વૈકલ્પિક)',
    example: 'દા.ત. 02699240000',
    type: 'tel',
    required: false,
  },
  {
    id: 'residence_phone',
    label: 'ટેલીફોન નં. (નિવાસ) (વૈકલ્પિક)',
    example: 'દા.ત. 02699241111',
    type: 'tel',
    required: false,
  },
  useCommonField('mobile', {
    label: 'મોબાઈલ નં. (હોય તો) (વૈકલ્પિક)',
    required: false,
  }),
];
