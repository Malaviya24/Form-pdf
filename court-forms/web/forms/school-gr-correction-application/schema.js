import { useCommonField } from '../../shared/fields.js';

export const RELATION_OPTIONS = ['પિતા', 'માતા', 'વાલી', 'અન્ય'];

export default [
  // === 1. શાળાની વિગતો ===
  {
    id: 'school_name',
    label: 'હાઈસ્કૂલ / શાળાનું નામ',
    example: 'દા.ત. શ્રી સરસ્વતી વિદ્યામંદિર હાઈસ્કૂલ',
    type: 'text',
    required: true,
  },
  useCommonField('district', {
    label: 'જિલ્લો',
    required: true,
  }),
  useCommonField('taluka', {
    label: 'તાલુકો',
    required: true,
  }),

  // === 2. અરજદાર (વાલી) અને વિદ્યાર્થીની વિગતો ===
  useCommonField('name', {
    label: '૧. અરજદાર (વાલી)નું પૂરું નામ',
    required: true,
  }),
  useCommonField('current_address', {
    label: '૧. અરજદારનું સરનામું',
    required: true,
  }),
  {
    id: 'relation_with_student',
    label: '૨. અરજદારનો વિદ્યાર્થી સાથેનો સંબંધ',
    type: 'select',
    options: RELATION_OPTIONS,
    required: true,
  },
  useCommonField('date', {
    label: '૩. અરજી કર્યા તારીખ',
    required: true,
  }),
  {
    id: 'student_name',
    label: '૪. વિદ્યાર્થીનું પૂરું નામ',
    example: 'દા.ત. પટેલ પ્રેમ રમેશભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'student_birth_place',
    label: '૫. વિદ્યાર્થીનું જન્મસ્થળ, ગામ, તાલુકો, જિલ્લો',
    example: 'દા.ત. પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
    type: 'text',
    required: true,
  },
  {
    id: 'student_std',
    label: '૬. હાલ વિદ્યાર્થીનું ધોરણ',
    example: 'દા.ત. 10',
    type: 'text',
    required: true,
  },
  {
    id: 'student_division',
    label: '૬. વર્ગ',
    example: 'દા.ત. A',
    type: 'text',
    required: true,
  },

  // === 3. સુધારાની વિગતો ===
  {
    id: 'first_admission_details',
    label: '૮. પ્રથમ પ્રવેશ સમયે પ્રમાણપત્રમાં જણાવેલ નામ, અટક, જાતિ વિ.',
    example: 'દા.ત. પટેલ પ્રેમ રમેશભાઈ (હિન્દુ પટેલ)',
    type: 'textarea',
    required: true,
  },
  {
    id: 'requested_dob',
    label: '૯. સુધારો કરવા માટે અરજી કરી છે તે જન્મ તારીખ (વૈકલ્પિક)',
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: false,
  },
  {
    id: 'current_gr_dob',
    label: '૧૦. હાલની શાળામાં જી.આર.માં જણાવેલ જન્મ તારીખ (વૈકલ્પિક)',
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: false,
  },
  {
    id: 'corrected_details',
    label: '૧૧. હવે પછી સુધારીને રાખવાનું જન્મ તારીખ, નામ, અટક, જાતિ',
    example: 'દા.ત. પટેલ પ્રેમકુમાર રમેશભાઈ (જન્મ તા. ૧૪/૦૫/૨૦૧૦)',
    type: 'textarea',
    required: true,
  },
  {
    id: 'correction_reason',
    label: '૧૨. જન્મ તારીખ, નામ, અટક, જાતિ સુધારવાનું કારણ',
    example: 'દા.ત. જન્મના દાખલા મુજબ અટક/જન્મ તારીખમાં ફેરફાર હોવાથી',
    type: 'textarea',
    required: true,
  },
  {
    id: 'other_proof',
    label: '(ઈ) અન્ય કોઈ પુરાવા હોય તો (વૈકલ્પિક)',
    example: 'દા.ત. જન્મ પ્રમાણપત્ર અને આધાર કાર્ડની નકલ',
    type: 'text',
    required: false,
  },

  // === 4. સોગંદનામાની વિગતો ===
  {
    id: 'affidavit_old_entry',
    label: 'જનરલ રજીસ્ટરમાં હાલ નોંધાયેલ વિગત',
    example: 'દા.ત. નામ: પટેલ પ્રેમ રમેશભાઈ',
    type: 'textarea',
    required: true,
  },
  {
    id: 'affidavit_new_entry',
    label: 'સુધારો કરીને નોંધવાની નવી વિગત',
    example: 'દા.ત. નામ: પટેલ પ્રેમકુમાર રમેશભાઈ',
    type: 'textarea',
    required: true,
  },
];
