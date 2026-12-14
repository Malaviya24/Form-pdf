import { useCommonField } from '../../shared/fields.js';

function familyMemberFields(prefix, titleGu, extraGroup = null, extraGroupLabel = null) {
  const mk = (suffix, label, example, type = 'text', required = false) => ({
    id: `${prefix}_${suffix}`,
    label: `${titleGu} — ${label}`,
    example,
    type,
    required,
    ...(extraGroup ? { extraGroup, extraGroupLabel } : {}),
  });

  return [
    mk('name', 'નામ', 'દા.ત. પટેલ સંજયભાઈ રમેશભાઈ'),
    mk('age', 'ઉંમર (વર્ષ)', 'દા.ત. ૨૫', 'number'),
    mk('occupation', 'વ્યવસાય / ધંધો', 'દા.ત. અભ્યાસ / ખેતી / નોકરી'),
    mk('work_address', 'વ્યવસાય / ધંધાનું સરનામું', 'દા.ત. પાલી, તા. ગળતેશ્વર', 'textarea'),
    mk('annual_income', 'વાર્ષિક આવક (રૂ.)', 'દા.ત. ૦/- અથવા ૧,૨૦,૦૦૦/-'),
    mk('remark', 'નોંધ', 'દા.ત. લાગુ પડતું નથી'),
  ];
}

function empRowFields(idx, isExtra) {
  const eg = isExtra ? { extraGroup: `emp_${idx}`, extraGroupLabel: `+ વધુ નોકરીની વિગત ઉમેરો (ક્રમ ${idx})` } : {};
  return [
    { id: `emp_${idx}_name`, label: `૯(${idx}). અરજદાર / કુટુંબના સભ્યનું નામ`, example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ', type: 'text', required: false, ...eg },
    { id: `emp_${idx}_relation`, label: `૯(${idx}). અરજદાર સાથેનો સંબંધ`, example: 'દા.ત. પિતા / પોતે', type: 'text', required: false, ...eg },
    { id: `emp_${idx}_org_details`, label: `૯(${idx}). નોકરી જ્યાં હોય તે સંસ્થાનું નામ, સરનામું અને ટેલીફોન નંબર`, example: 'દા.ત. સહકારી મંડળી, સેવાલીયા, ફોન: 02699-234567', type: 'textarea', required: false, ...eg },
    { id: `emp_${idx}_designation`, label: `૯(${idx}). હોદ્દો (લાગુ પડે ત્યાં)`, example: 'દા.ત. ક્લાર્ક / સુપરવાઈઝર', type: 'text', required: false, ...eg },
    { id: `emp_${idx}_annual_income`, label: `૯(${idx}). વાર્ષિક આવક (રૂ.)`, example: 'દા.ત. ૧,૮૦,૦૦૦/-', type: 'text', required: false, ...eg },
  ];
}

function agriRowFields(idx, isExtra) {
  const eg = isExtra ? { extraGroup: `agri_${idx}`, extraGroupLabel: `+ વધુ ખેતીની જમીન ઉમેરો (ક્રમ ${idx})` } : {};
  return [
    { id: `agri_${idx}_name`, label: `૧૦(${idx}). જમીન ધારણ કરનાર સભ્યનું નામ`, example: 'દા.ત. પટેલ મગનભાઈ હરિભાઈ', type: 'text', required: false, ...eg },
    { id: `agri_${idx}_relation`, label: `૧૦(${idx}). અરજદાર સાથેનો સંબંધ`, example: 'દા.ત. પિતા / દાદા', type: 'text', required: false, ...eg },
    { id: `agri_${idx}_place`, label: `૧૦(${idx}). ખેતીનું સ્થળ`, example: 'દા.ત. પાલી, તા. ગળતેશ્વર', type: 'text', required: false, ...eg },
    { id: `agri_${idx}_area_acres`, label: `૧૦(${idx}). ક્ષેત્રફળ (એકરમાં)`, example: 'દા.ત. ૧.૫ એકર', type: 'text', required: false, ...eg },
    { id: `agri_${idx}_annual_income`, label: `૧૦(${idx}). ખેતીમાંથી થતી વાર્ષિક આવક (રૂ.)`, example: 'દા.ત. ૯૦,૦૦૦/-', type: 'text', required: false, ...eg },
  ];
}

export default [
  // Page 1 Header & Applicant Details
  {
    id: 'to_officer',
    label: 'પ્રતિ — અધિકારીશ્રીનો હોદ્દો',
    example: 'દા.ત. મામલતદારશ્રી / તાલુકા વિકાસ અધિકારીશ્રી',
    type: 'text',
    required: true,
  },
  useCommonField('office_taluka', { label: 'પ્રતિ — કચેરી / તાલુકો' }),
  useCommonField('district', { label: 'પ્રતિ — જિલ્લો' }),
  useCommonField('name'),
  {
    id: 'aadhaar_number',
    label: 'અરજદારનો આધાર નંબર (વૈકલ્પિક — ક્યાંય સેવ થતો નથી)',
    example: 'દા.ત. 1234 5678 9012',
    type: 'text',
    required: false,
  },
  useCommonField('current_address', { label: '૨(૧). હાલનું પૂરું સરનામું' }),
  useCommonField('permanent_address', { label: '૨(૨). કાયમી પૂરું સરનામું' }),
  useCommonField('mobile', { label: '૨(૩). ટેલીફોન / મોબાઇલ નંબર' }),
  useCommonField('birth_date', { label: '૩. અરજદારની જન્મ તારીખ' }),
  {
    id: 'birth_place',
    label: '૩. અરજદારનું જન્મ સ્થળ',
    example: 'દા.ત. પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
    type: 'text',
    required: true,
  },
  {
    id: 'native_place',
    label: '૪. અરજદારનું મૂળ વતન (ગામ, તાલુકો, જિલ્લો, રાજ્ય)',
    example: 'દા.ત. પાલી, તા. ગળતેશ્વર, જિ. ખેડા, ગુજરાત',
    type: 'text',
    required: true,
  },
  {
    id: 'religion',
    label: '૫. ધર્મ',
    example: 'દા.ત. હિન્દુ',
    type: 'text',
    required: true,
  },
  {
    id: 'caste_subcaste',
    label: '૫. જાતિ / પેટાજાતિ',
    example: 'દા.ત. પટેલ (બિન-અનામત)',
    type: 'text',
    required: true,
  },
  useCommonField('purpose', {
    label: '૬. પ્રમાણપત્ર મેળવવાનો હેતુ',
    example: 'દા.ત. ભારત સરકાર હેઠળની નોકરી અને શૈક્ષણિક સંસ્થામાં પ્રવેશ માટે',
  }),
  {
    id: 'family_total_members',
    label: '૭. કુટુંબના બધા સભ્યોની સંખ્યા',
    example: 'દા.ત. 4',
    type: 'number',
    required: true,
  },

  // Row 8 — Family Members (all 6 columns per row; extra sibling/child rows behind Add member)
  {
    id: 'applicant_age',
    label: '૮(૧) અરજદાર — ઉંમર (વર્ષ)',
    example: 'દા.ત. ૨૨',
    type: 'number',
    required: true,
  },
  useCommonField('occupation', {
    id: 'applicant_occupation',
    label: '૮(૧) અરજદાર — વ્યવસાય / ધંધો',
    example: 'દા.ત. વિદ્યાર્થી / ખાનગી નોકરી',
  }),
  {
    id: 'applicant_work_address',
    label: '૮(૧) અરજદાર — વ્યવસાય / ધંધાનું સરનામું',
    example: 'દા.ત. લાગુ પડતું નથી',
    type: 'textarea',
    required: false,
  },
  {
    id: 'applicant_annual_income',
    label: '૮(૧) અરજદાર — વાર્ષિક આવક (રૂ.)',
    example: 'દા.ત. ૦/-',
    type: 'text',
    required: false,
  },
  {
    id: 'applicant_remark',
    label: '૮(૧) અરજદાર — નોંધ',
    example: 'દા.ત. વિદ્યાર્થી',
    type: 'text',
    required: false,
  },

  // 8(2) Father (Name shared via father_name)
  useCommonField('father_name', { label: '૮(૨) અરજદારના પિતા — નામ' }),
  { id: 'father_age', label: '૮(૨) અરજદારના પિતા — ઉંમર (વર્ષ)', example: 'દા.ત. ૫૦', type: 'number', required: false },
  { id: 'father_occupation', label: '૮(૨) અરજદારના પિતા — વ્યવસાય / ધંધો', example: 'દા.ત. ખેતી', type: 'text', required: false },
  { id: 'father_work_address', label: '૮(૨) અરજદારના પિતા — વ્યવસાય / ધંધાનું સરનામું', example: 'દા.ત. પાલી સીમ, તા. ગળતેશ્વર', type: 'textarea', required: false },
  { id: 'father_annual_income', label: '૮(૨) અરજદારના પિતા — વાર્ષિક આવક (રૂ.)', example: 'દા.ત. ૧,૮૦,૦૦૦/-', type: 'text', required: false },
  { id: 'father_remark', label: '૮(૨) અરજદારના પિતા — નોંધ', example: 'દા.ત. —', type: 'text', required: false },

  // 8(3) Mother (Name shared via mother_name)
  useCommonField('mother_name', { label: '૮(૩) અરજદારની માતા — નામ' }),
  { id: 'mother_age', label: '૮(૩) અરજદારની માતા — ઉંમર (વર્ષ)', example: 'દા.ત. ૪૬', type: 'number', required: false },
  { id: 'mother_occupation', label: '૮(૩) અરજદારની માતા — વ્યવસાય / ધંધો', example: 'દા.ત. ગૃહિણી', type: 'text', required: false },
  { id: 'mother_work_address', label: '૮(૩) અરજદારની માતા — વ્યવસાય / ધંધાનું સરનામું', example: 'દા.ત. લાગુ પડતું નથી', type: 'textarea', required: false },
  { id: 'mother_annual_income', label: '૮(૩) અરજદારની માતા — વાર્ષિક આવક (રૂ.)', example: 'દા.ત. ૦/-', type: 'text', required: false },
  { id: 'mother_remark', label: '૮(૩) અરજદારની માતા — નોંધ', example: 'દા.ત. —', type: 'text', required: false },

  // 8(4) Spouse (Optional)
  ...familyMemberFields('spouse', '૮(૪) પતિ/પત્ની'),

  // 8(5) Siblings under 18 (Row 1 + extra rows 2, 3 behind "Add member")
  ...familyMemberFields('sibling_1', '૮(૫) ભાઈ-બહેન (૧)', 'sibling_1', 'Add member: ભાઈ-બહેન (૧) ઉમેરો'),
  ...familyMemberFields('sibling_2', '૮(૫) ભાઈ-બહેન (૨)', 'sibling_2', 'Add member: ભાઈ-બહેન (૨) ઉમેરો'),
  ...familyMemberFields('sibling_3', '૮(૫) ભાઈ-બહેન (૩)', 'sibling_3', 'Add member: ભાઈ-બહેન (૩) ઉમેરો'),

  // 8(6) Children under 18 (Rows 1, 2, 3 behind "Add member")
  ...familyMemberFields('child_1', '૮(૬) સંતાન (૧)', 'child_1', 'Add member: સંતાન (૧) ઉમેરો'),
  ...familyMemberFields('child_2', '૮(૬) સંતાન (૨)', 'child_2', 'Add member: સંતાન (૨) ઉમેરો'),
  ...familyMemberFields('child_3', '૮(૬) સંતાન (૩)', 'child_3', 'Add member: સંતાન (૩) ઉમેરો'),

  // Row 9 Employment rows (1 visible, 2-4 behind Add)
  ...empRowFields(1, false),
  ...empRowFields(2, true),
  ...empRowFields(3, true),
  ...empRowFields(4, true),

  // Row 10 Agricultural land rows (1 visible, 2-4 behind Add)
  ...agriRowFields(1, false),
  ...agriRowFields(2, true),
  ...agriRowFields(3, true),
  ...agriRowFields(4, true),

  // Row 11 Flats
  { id: 'flat1_owned', label: '૧૧(૧). રહેણાંકના ફ્લેટની વિગત', example: 'દા.ત. લાગુ પડતું નથી / સ્વમાલિકીનો ફ્લેટ', type: 'text', required: false },
  { id: 'flat1_address', label: '૧૧(૨). ફ્લેટનું સ્થળ તથા સરનામું', example: 'દા.ત. લાગુ પડતું નથી', type: 'textarea', required: false },
  { id: 'flat1_area_sqft', label: '૧૧(૩). ફ્લેટનું ક્ષેત્રફળ (ચો. ફૂટમાં)', example: 'દા.ત. લાગુ પડતું નથી / ૭૫૦ ચો.ફૂટ', type: 'text', required: false },
  { id: 'flat1_owner_name', label: '૧૧(૪). માલીકી ધરાવનાર સભ્યનું નામ', example: 'દા.ત. લાગુ પડતું નથી', type: 'text', required: false },
  { id: 'flat1_owner_relation', label: '૧૧(૪). અરજદાર સાથે સંબંધ', example: 'દા.ત. પિતા', type: 'text', required: false },

  // Extra flat 11(5) behind Add
  { id: 'flat2_owner_name', label: '૧૧(૫)(૧). વધારાના ફ્લેટના માલિકનું નામ', example: 'દા.ત. —', type: 'text', required: false, extraGroup: 'flat2', extraGroupLabel: '+ એકથી વધુ ફ્લેટની વિગત ઉમેરો' },
  { id: 'flat2_owner_relation', label: '૧૧(૫)(૨). અરજદાર સાથે સંબંધ', example: 'દા.ત. —', type: 'text', required: false, extraGroup: 'flat2', extraGroupLabel: '+ એકથી વધુ ફ્લેટની વિગત ઉમેરો' },
  { id: 'flat2_address', label: '૧૧(૫)(૩). વધારાના ફ્લેટનું સ્થળ તથા સરનામું', example: 'દા.ત. —', type: 'textarea', required: false, extraGroup: 'flat2', extraGroupLabel: '+ એકથી વધુ ફ્લેટની વિગત ઉમેરો' },
  { id: 'flat2_area_sqft', label: '૧૧(૫)(૪). વધારાના ફ્લેટનું ક્ષેત્રફળ (ચો.ફૂટમાં)', example: 'દા.ત. —', type: 'text', required: false, extraGroup: 'flat2', extraGroupLabel: '+ એકથી વધુ ફ્લેટની વિગત ઉમેરો' },

  // Row 12 Residential Plot
  { id: 'plot_owner_name', label: '૧૨(૧). રહેણાંક પ્લોટની માલિકી ધરાવનાર સભ્યનું નામ', example: 'દા.ત. લાગુ પડતું નથી', type: 'text', required: false },
  { id: 'plot_owner_relation', label: '૧૨(૨). અરજદાર સાથે સંબંધ', example: 'દા.ત. પિતા', type: 'text', required: false },
  {
    id: 'plot_area_type',
    label: '૧૨(૩). રહેણાંકના પ્લોટનો વિસ્તાર',
    example: 'પસંદ કરો',
    type: 'select',
    options: [
      'નગરપાલિકા અથવા મહા નગરપાલિકા વિસ્તાર',
      'નગરપાલિકા અથવા મહાનગરપાલિકા સિવાયનો વિસ્તાર',
    ],
    required: false,
  },
  { id: 'plot_address', label: '૧૨(૪). પ્લોટનું સ્થળ તથા સરનામું', example: 'દા.ત. લાગુ પડતું નથી', type: 'textarea', required: false },
  { id: 'plot_area_sqyd', label: '૧૨(૫). પ્લોટનું ક્ષેત્રફળ (ચો.વારમાં)', example: 'દા.ત. લાગુ પડતું નથી / ૭૫ ચો.વાર', type: 'text', required: false },

  // Row 13 Other Income & Row 14 Total Income
  { id: 'other_income_member_name', label: '૧૩(૧). અન્ય સ્ત્રોતની આવક ધરાવનાર સભ્યનું નામ', example: 'દા.ત. —', type: 'text', required: false },
  { id: 'other_income_source', label: '૧૩(૨). આવકના અન્ય સ્ત્રોતોની વિગત (ભાડા / શેર / વ્યાજ વગેરે)', example: 'દા.ત. બચત ખાતાનું વ્યાજ', type: 'text', required: false },
  { id: 'other_income_amount', label: '૧૩(૩). અન્ય સ્ત્રોતમાંથી થતી આવક (રૂ.)', example: 'દા.ત. ૧૫,૦૦૦/-', type: 'text', required: false },
  { id: 'total_family_income', label: '૧૪. કુટુંબના તમામ સભ્યોની તમામ સ્ત્રોતોમાંથી કુલ વાર્ષિક આવક (રૂ.)', example: 'દા.ત. ૨,૮૫,૦૦૦/- (અંકે રૂપિયા બે લાખ પંચ્યાસી હજાર પૂરા)', type: 'text', required: true },

  // Undertaking date & place (shared with Affidavit date & place)
  useCommonField('date', { label: 'અરજી / બાંહેધરી / સોગંદનામાની તારીખ' }),
  useCommonField('place', { label: 'અરજી / બાંહેધરી / સોગંદનામાનું સ્થળ' }),

  // Pages 8-9 Affidavit (All optional, NEVER auto-filled from applicant)
  { id: 'affidavit_deponent_name', label: 'સોગંદનામું — સહી કરનારનું પૂરું નામ (વૈકલ્પિક, પાન ૮)', example: 'દા.ત. પટેલ મગનભાઈ હરિભાઈ', type: 'text', required: false },
  { id: 'affidavit_deponent_age', label: 'સોગંદનામું — ઉંમર આશરે (વર્ષ, પાન ૮)', example: 'દા.ત. ૫૦ વર્ષ', type: 'text', required: false },
  { id: 'affidavit_deponent_religion', label: 'સોગંદનામું — ધર્મ (પાન ૮)', example: 'દા.ત. હિન્દુ', type: 'text', required: false },
  { id: 'affidavit_deponent_caste', label: 'સોગંદનામું — જાતિ (પાન ૮)', example: 'દા.ત. પટેલ', type: 'text', required: false },
  { id: 'affidavit_deponent_occupation', label: 'સોગંદનામું — ધંધો / વ્યવસાય (પાન ૮)', example: 'દા.ત. ખેતી', type: 'text', required: false },
  { id: 'affidavit_deponent_address', label: 'સોગંદનામું — રહેઠાણનું સરનામું (પાન ૮)', example: 'દા.ત. પાલી, તા. ગળતેશ્વર, જિ. ખેડા', type: 'textarea', required: false },
  { id: 'affidavit_ward_name', label: 'સોગંદનામું — અરજી કરેલ પુત્ર / પુત્રી / પાલ્યનું નામ (વૈકલ્પિક, પાન ૮)', example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ', type: 'text', required: false },
  { id: 'affidavit_applied_caste', label: 'સોગંદનામું — અરજીમાં દર્શાવેલ જાતિ (વૈકલ્પિક, પાન ૮)', example: 'દા.ત. પટેલ (બિન-અનામત)', type: 'text', required: false },
];
