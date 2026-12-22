export default [
  {
    id: 'encroacher_name',
    label: 'દબાણ કરનારનું પૂરું નામ (નોટીસ મેળવનાર)',
    example: 'દા.ત. પરમાર રમેશભાઈ મગનભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'encroacher_address',
    label: 'દબાણ કરનારનું રહેઠાણ / સરનામું',
    example: 'દા.ત. મુ. પો. પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
    type: 'textarea',
    required: true,
  },
  {
    id: 'encroachment_details',
    label: 'મારજીનની વિગત / દબાણવાળી જગ્યાની વિગત (વૈકલ્પિક)',
    example: 'દા.ત. ગામતળ સર્વે નં. ૨૪ પાસે જાહેર રસ્તા પર ૧૦×૧૫ ફૂટનું કાચું બાંધકામ (ખાલી રાખો તો હાથેથી લખી/દોરી શકાય)',
    type: 'textarea',
    required: false,
  },
  {
    id: 'panchayat_name',
    label: 'ગ્રામ પંચાયતનું નામ (વૈકલ્પિક)',
    example: 'દા.ત. પાલી',
    type: 'text',
    required: false,
  },
];
