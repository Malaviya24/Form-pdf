export const PAYMENT_MODE_OPTIONS = [
  'રોકડા',
  'ચેક',
  'ઓનલાઈન / UPI',
  'બેંક ટ્રાન્સફર (NEFT/RTGS)',
  'અન્ય',
];

export default [
  // લખી આપનારની વિગતો
  {
    id: 'giver_name',
    label: 'લખી આપનારનું નામ',
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'giver_address',
    label: 'લખી આપનારનું સરનામું',
    example: 'દા.ત. ૧૪, શાંતિનગર સોસાયટી, પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
    type: 'textarea',
    required: true,
  },

  // લખાવી લેનારની વિગતો
  {
    id: 'receiver_name',
    label: 'લખાવી લેનારનું નામ',
    example: 'દા.ત. શાહ અંકિતકુમાર ચીમનલાલ',
    type: 'text',
    required: true,
  },
  {
    id: 'receiver_address',
    label: 'લખાવી લેનારનું સરનામું',
    example: 'દા.ત. ૨૨, સરદાર પટેલ નગર, નડિયાદ, જિ. ખેડા',
    type: 'textarea',
    required: true,
  },

  // વાઉચરની વિગતો
  {
    id: 'voucher_date',
    label: 'વાઉચર તારીખ (વૈકલ્પિક — ખાલી રાખો તો હાથે લખી શકાશે)',
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: false,
  },
  {
    id: 'payment_mode',
    label: 'ચુકવણીનો પ્રકાર',
    type: 'select',
    options: PAYMENT_MODE_OPTIONS,
    required: true,
  },
  {
    id: 'amount',
    label: 'કુલ રકમ',
    example: 'દા.ત. 200000',
    type: 'text',
    required: true,
  },
  {
    id: 'amount_words',
    label: "રકમ શબ્દોમાં (જાતે લખો — અંતે 'પુરા' લખશો નહીં, પહોંચમાં આપોઆપ છપાશે)",
    example: 'દા.ત. બે લાખ',
    type: 'text',
    required: true,
  },
  {
    id: 'work_description',
    label: 'કામ/માલની વિગત અને વર્ણન',
    example: 'દા.ત. દુકાનના રીનોવેશન અને ફર્નિચર કામ માટેના ચુકવણી પેટે',
    type: 'textarea',
    required: true,
  },

  // કામ/માલનો ફોટો (વૈકલ્પિક — વધુમાં વધુ 2 ફોટા)
  {
    id: 'work_photos',
    label: 'કામ/માલનો ફોટો (વૈકલ્પિક — વધુમાં વધુ ૨ ફોટા, દરેક ૧૦ MB સુધી)',
    type: 'photo_upload',
    maxFiles: 2,
    maxFileMb: 10,
    maxTotalMb: 20,
    required: false,
  },
];
