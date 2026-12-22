import { useCommonField } from '../../shared/fields.js';

const PROOF_GROUP = 'extra_proofs_1_4';
const PROOF_LABEL = 'લાગુ પડતું હોય તો ઉમેરો — રજૂ કરેલ પુરાવા (૧ થી ૪)';

const COL2_PREFIX = 'કોલમ નં. ૨ — સુધારા/વધારા મુજબની વિગત (ફક્ત જે બદલવું હોય તે જ ભરો): ';

export default [
  useCommonField('date', {
    label: 'અરજીની તારીખ',
    required: true,
  }),
  useCommonField('birth_date', {
    label: 'બાળકની જન્મ તારીખ (મૂળ નોંધ — કોલમ ૧.(૧))',
    required: true,
  }),
  {
    id: 'birth_cert_year',
    label: 'જન્મપત્રકનું વર્ષ (સને)',
    example: 'દા.ત. 2018',
    type: 'text',
    required: true,
  },
  {
    id: 'registration_date',
    label: 'નોંધણી તારીખ (મૂળ નોંધ — કોલમ ૧.(૨))',
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: true,
  },
  {
    id: 'col1_3_father_name',
    label: 'કોલમ નં. ૧ (૩) બાળકના પિતાનું નામ (મૂળ નોંધ, વૈકલ્પિક)',
    example: 'દા.ત. પટેલ રમેશભાઈ',
    type: 'text',
    required: false,
  },
  {
    id: 'col1_4_mother_name',
    label: 'કોલમ નં. ૧ (૪) બાળકની માતાનું નામ (મૂળ નોંધ, વૈકલ્પિક)',
    example: 'દા.ત. પટેલ ભાવનાબેન',
    type: 'text',
    required: false,
  },
  {
    id: 'col1_5_child_name',
    label: 'કોલમ નં. ૧ (૫) બાળકનું નામ (મૂળ નોંધ, વૈકલ્પિક)',
    example: 'દા.ત. ખાલી / આરવ',
    type: 'text',
    required: false,
  },
  {
    id: 'col1_6_surname',
    label: 'કોલમ નં. ૧ (૬) અટક (મૂળ નોંધ, વૈકલ્પિક)',
    example: 'દા.ત. પટેલ',
    type: 'text',
    required: false,
  },
  {
    id: 'col1_7_birth_place',
    label: 'કોલમ નં. ૧ (૭) જન્મ સ્થળ (મૂળ નોંધ, વૈકલ્પિક)',
    example: 'દા.ત. આણંદ',
    type: 'text',
    required: false,
  },
  {
    id: 'col1_8_parents_address',
    label: 'કોલમ નં. ૧ (૮) માતા-પિતાનું સરનામું (મૂળ નોંધ, વૈકલ્પિક)',
    example: 'દા.ત. ૧૪, શાંતિનગર, આણંદ',
    type: 'textarea',
    required: false,
  },
  {
    id: 'col2_1_birth_date',
    label: `${COL2_PREFIX}(૧) જન્મ તારીખ`,
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: false,
  },
  {
    id: 'col2_2_reg_date',
    label: `${COL2_PREFIX}(૨) નોંધણી તારીખ`,
    example: 'તારીખ પસંદ કરો',
    type: 'date',
    required: false,
  },
  {
    id: 'col2_3_father_name',
    label: `${COL2_PREFIX}(૩) બાળકના પિતાનું નામ`,
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    type: 'text',
    required: false,
  },
  {
    id: 'col2_4_mother_name',
    label: `${COL2_PREFIX}(૪) બાળકની માતાનું નામ`,
    example: 'દા.ત. પટેલ ભાવનાબેન રમેશભાઈ',
    type: 'text',
    required: false,
  },
  {
    id: 'col2_5_child_name',
    label: `${COL2_PREFIX}(૫) બાળકનું નામ (અંગ્રેજીમાં કેપિટલ અક્ષરોમાં પણ લખો)`,
    example: 'દા.ત. આરવ (AARAV)',
    type: 'text',
    required: false,
  },
  {
    id: 'col2_6_surname',
    label: `${COL2_PREFIX}(૬) અટક`,
    example: 'દા.ત. પટેલ',
    type: 'text',
    required: false,
  },
  {
    id: 'col2_7_birth_place',
    label: `${COL2_PREFIX}(૭) જન્મ સ્થળ`,
    example: 'દા.ત. આણંદ (હોસ્પિટલનું નામ)',
    type: 'text',
    required: false,
  },
  {
    id: 'col2_8_parents_address',
    label: `${COL2_PREFIX}(૮) માતા-પિતાનું સરનામું`,
    example: 'દા.ત. ૧૪, શાંતિનગર સોસાયટી, આણંદ',
    type: 'textarea',
    required: false,
  },
  ...[1, 2, 3, 4].map((n) => ({
    id: `proof_${n}`,
    label: `પુરાવો (${['૧', '૨', '૩', '૪'][n - 1]}) (વૈકલ્પિક)`,
    example: n === 1 ? 'દા.ત. જન્મના દાખલાની નકલ / શાળા છોડ્યાનું પ્રમાણપત્ર' : 'દા.ત. આધાર કાર્ડ / રેશન કાર્ડની નકલ',
    type: 'text',
    required: false,
    extraGroup: PROOF_GROUP,
    extraGroupLabel: PROOF_LABEL,
  })),
];
