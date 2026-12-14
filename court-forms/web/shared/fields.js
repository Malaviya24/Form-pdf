/**
 * Shared common questions reused across Gujarat Government HTML forms.
 * Notice: same word with different legal meaning (e.g., applicant name vs father name,
 * current address vs permanent address) always stays as a distinct key.
 */
export const COMMON_FIELDS = {
  name: {
    id: 'name',
    label: 'અરજદારનું પૂરું નામ',
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    type: 'text',
    required: true,
  },
  father_name: {
    id: 'father_name',
    label: 'પિતાનું પૂરું નામ',
    example: 'દા.ત. પટેલ મગનભાઈ હરિભાઈ',
    type: 'text',
    required: true,
  },
  mother_name: {
    id: 'mother_name',
    label: 'માતાનું પૂરું નામ',
    example: 'દા.ત. પટેલ રમાબેન મગનભાઈ',
    type: 'text',
    required: true,
  },
  current_address: {
    id: 'current_address',
    label: 'હાલનું પૂરું સરનામું',
    example: 'દા.ત. ૧૪, શાંતિનગર સોસાયટી, તાલુકા પંચાયત પાસે, ગળતેશ્વર',
    type: 'textarea',
    required: true,
  },
  permanent_address: {
    id: 'permanent_address',
    label: 'કાયમી પૂરું સરનામું',
    example: 'દા.ત. મુ. પો. પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
    type: 'textarea',
    required: true,
  },
  mobile: {
    id: 'mobile',
    label: 'મોબાઇલ નંબર',
    example: 'દા.ત. 8866353250',
    type: 'tel',
    required: true,
  },
  email: {
    id: 'email',
    label: 'ઈ-મેઈલ સરનામું',
    example: 'દા.ત. ramesh.patel@example.com',
    type: 'text',
    required: false,
  },
  date: {
    id: 'date',
    label: 'તારીખ',
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: true,
  },
  birth_date: {
    id: 'birth_date',
    label: 'જન્મ તારીખ',
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: true,
  },
  age: {
    id: 'age',
    label: 'ઉંમર (વર્ષ)',
    example: 'દા.ત. ૨૮',
    type: 'number',
    required: true,
  },
  place: {
    id: 'place',
    label: 'સ્થળ',
    example: 'દા.ત. ગળતેશ્વર',
    type: 'text',
    required: true,
  },
  village: {
    id: 'village',
    label: 'ગામ / શહેર',
    example: 'દા.ત. પાલી',
    type: 'text',
    required: true,
  },
  taluka: {
    id: 'taluka',
    label: 'તાલુકો',
    example: 'દા.ત. ગળતેશ્વર',
    type: 'text',
    required: true,
  },
  district: {
    id: 'district',
    label: 'જિલ્લો',
    example: 'દા.ત. ખેડા',
    type: 'text',
    required: true,
  },
  pincode: {
    id: 'pincode',
    label: 'પીનકોડ નંબર',
    example: 'દા.ત. 388235',
    type: 'number',
    required: false,
  },
  occupation: {
    id: 'occupation',
    label: 'ધંધો / વ્યવસાય',
    example: 'દા.ત. ખેતી / ખાનગી નોકરી',
    type: 'text',
    required: true,
  },
  purpose: {
    id: 'purpose',
    label: 'પ્રમાણપત્ર / અરજીનો હેતુ',
    example: 'દા.ત. શૈક્ષણિક અને સરકારી નોકરી માટે',
    type: 'text',
    required: true,
  },
  office_taluka: {
    id: 'office_taluka',
    label: 'મામલતદારશ્રી / કચેરી તાલુકો',
    example: 'દા.ત. ગળતેશ્વર',
    type: 'text',
    required: true,
  },
};

export function useCommonField(key, overrides = {}) {
  const base = COMMON_FIELDS[key];
  if (!base) throw new Error(`Unknown shared field key: ${key}`);
  return { ...base, ...overrides };
}
