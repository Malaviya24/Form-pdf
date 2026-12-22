import { useCommonField } from '../../shared/fields.js';

export const BUS_TYPE_OPTIONS = [
  'સાદી (નોર્મલ)',
  'એક્સપ્રેસ',
  'ગુર્જરનગરી',
  'લક્ઝરી / સ્લીપર',
  'અન્ય',
];

export const TRIP_TYPE_OPTIONS = [
  'ફક્ત જવા માટે (એક તરફી)',
  'જવા અને આવવા બંને માટે (બંને તરફી)',
];

export const YES_NO_OPTIONS = ['હા', 'ના'];

export default [
  // અરજદારની વિગત
  useCommonField('name', {
    label: 'અરજદારનું નામ (પ્રેષકનું નામ)',
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    required: true,
  }),
  useCommonField('current_address', {
    label: 'અરજદારનું સરનામું',
    example: 'દા.ત. ૧૪, શાંતિનગર સોસાયટી, પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
    required: true,
  }),
  {
    id: 'telephone',
    label: 'ટેલિફોન નં. (વૈકલ્પિક)',
    example: 'દા.ત. 02699240000',
    type: 'tel',
    required: false,
  },
  useCommonField('mobile', {
    label: 'મોબાઈલ નંબર',
    example: 'દા.ત. 9876543210',
    required: true,
  }),

  // બસ અને લગ્નપ્રસંગની વિગત
  {
    id: 'depot_name',
    label: 'એસ.ટી. ડેપોનું નામ',
    example: 'દા.ત. નડિયાદ',
    type: 'text',
    required: true,
  },
  {
    id: 'wedding_date',
    label: 'લગ્નની તારીખ',
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: true,
  },
  {
    id: 'bus_time',
    label: 'સમય',
    example: 'દા.ત. સવારે 09:30',
    type: 'text',
    required: true,
  },
  {
    id: 'bus_type',
    label: 'બસનો પ્રકાર',
    type: 'select',
    options: BUS_TYPE_OPTIONS,
    required: true,
  },

  // મુસાફરીની વિગત
  {
    id: 'trip_type',
    label: 'બસની જરૂરિયાતનો પ્રકાર (એક તરફી / બંને તરફી)',
    type: 'select',
    options: TRIP_TYPE_OPTIONS,
    required: true,
  },
  {
    id: 'pickup_place',
    label: 'મુસાફરી શરૂ કરવાનું સ્થળ અને સરનામું',
    example: 'દા.ત. પાલી બસ સ્ટેન્ડ પાસે, તા. ગળતેશ્વર, જિ. ખેડા',
    type: 'textarea',
    required: true,
  },
  {
    id: 'drop_place',
    label: 'ઉતરવાનું સ્થળ અને સરનામું',
    example: 'દા.ત. સરદાર પટેલ વાડી, સ્ટેશન રોડ, નડિયાદ',
    type: 'textarea',
    required: true,
  },
  {
    id: 'invitation_attached',
    label: 'લગ્નપ્રસંગની અસલ કંકોત્રી બિડાણ કરેલ છે કે કેમ? (વૈકલ્પિક)',
    type: 'select',
    options: YES_NO_OPTIONS,
    required: false,
  },
  {
    id: 'estimated_km',
    label: 'મુસાફરીના અંદાજિત કિલોમીટર',
    example: 'દા.ત. 120',
    type: 'number',
    required: true,
  },
  {
    id: 'special_note',
    label: 'ખાસ નોંધ (વૈકલ્પિક)',
    example: 'દા.ત. સવારે ૮:૦૦ વાગ્યે બસ ઉપડવાની વિનંતી',
    type: 'textarea',
    required: false,
  },
];
