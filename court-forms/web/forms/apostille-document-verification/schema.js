import { useCommonField } from '../../shared/fields.js';

export default [
  useCommonField('name'),
  useCommonField('current_address'),
  useCommonField('mobile', {
    label: 'મોબાઇલ / ફોન નંબર',
  }),
  useCommonField('date', {
    label: 'અરજીની તારીખ',
  }),
  {
    id: 'present_stay_place',
    label: 'હાલમાં રહેવાનું સ્થળ / દેશ (અરજદાર વિદેશમાં હોય તો)',
    example: 'દા.ત. વડોદરા / કેનેડા (વૈકલ્પિક)',
    type: 'text',
    required: false,
  },
  {
    id: 'embassy_name',
    label: 'કઈ એમ્બેસી / દેશમાં રજૂ કરવાનું છે?',
    example: 'દા.ત. કેનેડા / યુ.એસ.એ.',
    type: 'text',
    required: true,
  },
  useCommonField('purpose', {
    label: 'પ્રમાણપત્ર ચકાસણીનો હેતુ / કામ',
    example: 'દા.ત. ઉચ્ચ અભ્યાસ / વર્ક વિઝા / કાયમી વસવાટ',
  }),
  {
    id: 'cert_type',
    label: 'કયા પ્રકારનું પ્રમાણપત્ર પ્રમાણિત કરાવવાનું છે?',
    example: 'પસંદ કરો',
    type: 'select',
    options: ['જન્મ', 'લગ્ન', 'મૃત્યુ', 'છુટાછેડા', 'સોગંદનામું'],
    required: true,
  },
  {
    id: 'authority_person_name',
    label: 'અરજદારના વતી આવનાર અધિકૃત વ્યક્તિનું પૂરું નામ (ઓથોરીટી પત્ર)',
    example: 'દા.ત. પટેલ વિજયભાઈ મગનભાઈ',
    type: 'text',
    required: false,
  },
  {
    id: 'authority_relation',
    label: 'અધિકૃત વ્યક્તિનો અરજદાર સાથેનો સંબંધ',
    example: 'દા.ત. ભાઈ / પિતા / પુત્ર',
    type: 'text',
    required: false,
  },
  {
    id: 'authority_person_address',
    label: 'અધિકૃત વ્યક્તિનું સરનામું',
    example: 'દા.ત. ૧૫, અલકાપુરી સોસાયટી, વડોદરા',
    type: 'textarea',
    required: false,
  },
  {
    id: 'authority_person_occupation',
    label: 'અધિકૃત વ્યક્તિનો વ્યવસાય',
    example: 'દા.ત. ખાનગી નોકરી / વેપાર',
    type: 'text',
    required: false,
  },
];
