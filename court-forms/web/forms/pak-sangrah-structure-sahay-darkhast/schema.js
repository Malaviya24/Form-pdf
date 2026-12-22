import { useCommonField } from '../../shared/fields.js';

export const SCHEME_YEARS = ['2025-26', '2026-27', '2027-28'];
export const CASTE_OPTIONS = [
  'બિનઅનામત સામાન્ય',
  'અનુસૂચિત જાતિ (અ.જા.)',
  'અનુસૂચિત જનજાતિ (અ.જ.જા.)',
  'સા.શૈ.પ.વ. (SEBC/OBC)',
];
export const FARMER_TYPES = ['સીમાંત', 'નાના', 'મોટા'];
export const ROOF_MATERIALS = [
  'કોરૂગેટેડ ગેલ્વેનાઈઝ શીટ',
  'સિમેન્ટના પતરા',
  'નળિયા',
  'RCC',
];

const billRows = [];
for (let i = 1; i <= 17; i++) {
  const gu = ['૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯', '૧૦', '૧૧', '૧૨', '૧૩', '૧૪', '૧૫', '૧૬', '૧૭'][i - 1];
  const extraGroup =
    i === 1
      ? undefined
      : i <= 5
        ? 'extra_bills_2_5'
        : i <= 11
          ? 'extra_bills_6_11'
          : 'extra_bills_12_17';
  const base = extraGroup ? { extraGroup } : {};
  billRows.push(
    {
      id: `bill_${i}_desc`,
      label: `બીલ ${gu}: બીલ / વાઉચરની વિગત`,
      example: 'દા.ત. સિમેન્ટ 50 થેલી',
      type: 'text',
      required: false,
      ...base,
    },
    {
      id: `bill_${i}_no`,
      label: `બીલ ${gu}: બીલ નંબર`,
      example: 'દા.ત. બ-૧૨૫',
      type: 'text',
      required: false,
      ...base,
    },
    {
      id: `bill_${i}_date`,
      label: `બીલ ${gu}: તારીખ`,
      example: 'તારીખ પસંદ કરો',
      type: 'date',
      required: false,
      ...base,
    },
    {
      id: `bill_${i}_amount`,
      label: `બીલ ${gu}: કુલ રકમ (રૂ.)`,
      example: 'દા.ત. 22000',
      type: 'number',
      required: false,
      ...base,
    },
    {
      id: `bill_${i}_dealer`,
      label: `બીલ ${gu}: ડીલર / વિક્રેતાનું નામ અને સરનામું`,
      example: 'દા.ત. શ્રી ગણેશ ટ્રેડર્સ, સુરત',
      type: 'text',
      required: false,
      ...base,
    },
  );
}

export default [
  // === 1. અરજદારની વિગત ===
  {
    id: 'scheme_year',
    label: 'યોજના વર્ષ',
    type: 'select',
    options: SCHEME_YEARS,
    required: true,
  },
  useCommonField('name', {
    label: 'અરજદારનું નામ',
    required: true,
  }),
  useCommonField('mobile', {
    label: 'મોબાઇલ નંબર',
    required: true,
  }),
  useCommonField('age', {
    label: 'ઉંમર / વર્ષ',
    example: 'દા.ત. 38',
    required: true,
  }),
  {
    id: 'ikhedut_app_no',
    label: 'આઈ-ખેડૂત અરજી નંબર',
    example: 'દા.ત. 2026-27/I/777',
    type: 'text',
    required: true,
  },
  {
    id: 'caste',
    label: 'જાતિ',
    type: 'select',
    options: CASTE_OPTIONS,
    required: true,
  },
  {
    id: 'farmer_type',
    label: 'ખેડૂતનો પ્રકાર',
    type: 'select',
    options: FARMER_TYPES,
    required: true,
  },

  // === 2. ગોડાઉન બનાવેલું હોય તે જમીનની વિગત ===
  useCommonField('district', {
    label: 'જિલ્લો (જમીન / પંચાયત)',
    required: true,
  }),
  useCommonField('taluka', {
    label: 'તાલુકો',
    required: true,
  }),
  useCommonField('village', {
    label: 'ગામ',
    required: true,
  }),
  {
    id: 'khata_no',
    label: 'ખાતા નંબર',
    example: 'દા.ત. 1245',
    type: 'text',
    required: true,
  },
  {
    id: 'land_area',
    label: 'ક્ષેત્રફળ (હે.આર.ચો.મી.)',
    example: 'દા.ત. 1-25-40',
    type: 'text',
    required: true,
  },
  {
    id: 'survey_no',
    label: 'સર્વે નંબર (જ્યાં સ્ટ્રક્ચર બનાવેલ છે)',
    example: 'દા.ત. 152',
    type: 'text',
    required: true,
  },

  // === 3. પાક સંગ્રહ સ્ટ્રક્ચરની વિગત (સ્થળ ચકાસણી) ===
  {
    id: 'structure_length_ft',
    label: 'સ્ટ્રક્ચરની લંબાઈ (ફૂટમાં)',
    example: 'દા.ત. 30',
    type: 'number',
    required: true,
  },
  {
    id: 'structure_width_ft',
    label: 'સ્ટ્રક્ચરની પહોળાઈ (ફૂટમાં)',
    example: 'દા.ત. 20',
    type: 'number',
    required: true,
  },
  {
    id: 'structure_sq_ft',
    label: 'પાક સંગ્રહ સ્ટ્રક્ચર કેટલા ચોરસ ફૂટનું બનાવેલ છે (ખાલી રાખશો તો આપોઆપ ગણાશે)',
    example: 'દા.ત. 600',
    type: 'number',
    required: false,
  },
  {
    id: 'structure_height_ft',
    label: 'સ્ટ્રક્ચરનાં છતની મધ્યમોભથી ઉંચાઈ પ્લીન્થ લેવલથી (ફૂટમાં)',
    example: 'દા.ત. 14',
    type: 'number',
    required: true,
  },
  {
    id: 'door_count',
    label: 'દરવાજાની સંખ્યા',
    example: 'દા.ત. 1',
    type: 'number',
    required: true,
  },
  {
    id: 'window_count',
    label: 'બારીની સંખ્યા',
    example: 'દા.ત. 2',
    type: 'number',
    required: true,
  },
  {
    id: 'roof_material',
    label: 'છત કયા મટીરીયલ્સથી બનાવેલ છે',
    type: 'select',
    options: ROOF_MATERIALS,
    required: true,
  },

  // === 4. થયેલ ખર્ચની વિગત (એકરારનામું — કુલ ખર્ચ & અંકે રૂપીયા આપોઆપ ગણાશે) ===
  {
    id: 'cost_cement',
    label: '૧. સિમેન્ટ (રૂ.)',
    example: 'દા.ત. 45000',
    type: 'number',
    required: false,
  },
  {
    id: 'cost_steel',
    label: '૨. લોખંડ / સ્ટીલ-સળીયા (રૂ.)',
    example: 'દા.ત. 38000',
    type: 'number',
    required: false,
  },
  {
    id: 'cost_roof_sheet',
    label: '૩. ગેલ્વેનાઇઝ સીટ / પતરા / નળિયા (રૂ.)',
    example: 'દા.ત. 32000',
    type: 'number',
    required: false,
  },
  {
    id: 'cost_bricks',
    label: '૪. ઇંટો (રૂ.)',
    example: 'દા.ત. 28000',
    type: 'number',
    required: false,
  },
  {
    id: 'cost_sand',
    label: '૫. રેતી (રૂ.)',
    example: 'દા.ત. 15000',
    type: 'number',
    required: false,
  },
  {
    id: 'cost_kapchi',
    label: '૬. કપચી (રૂ.)',
    example: 'દા.ત. 14000',
    type: 'number',
    required: false,
  },
  {
    id: 'cost_doors_windows',
    label: '૭. બારી / દરવાજા (રૂ.)',
    example: 'દા.ત. 12000',
    type: 'number',
    required: false,
  },
  {
    id: 'cost_labour',
    label: '૮. કુલ મજુરી ખર્ચ (રૂ.)',
    example: 'દા.ત. 35000',
    type: 'number',
    required: false,
  },
  {
    id: 'cost_other_1_label',
    label: '૯. અન્ય ખર્ચની વિગત',
    example: 'દા.ત. કલર કામ',
    type: 'text',
    required: false,
    extraGroup: 'extra_other_costs',
  },
  {
    id: 'cost_other_1_amount',
    label: '૯. અન્ય ખર્ચ રકમ (રૂ.)',
    example: 'દા.ત. 6000',
    type: 'number',
    required: false,
    extraGroup: 'extra_other_costs',
  },
  {
    id: 'cost_other_2_label',
    label: '૧૦. અન્ય ખર્ચની વિગત',
    example: 'દા.ત. વાયરિંગ કામ',
    type: 'text',
    required: false,
    extraGroup: 'extra_other_costs',
  },
  {
    id: 'cost_other_2_amount',
    label: '૧૦. અન્ય ખર્ચ રકમ (રૂ.)',
    example: 'દા.ત. 4000',
    type: 'number',
    required: false,
    extraGroup: 'extra_other_costs',
  },
  {
    id: 'cost_other_3_label',
    label: '૧૧. અન્ય ખર્ચની વિગત',
    example: 'દા.ત. પરચુરણ ખર્ચ',
    type: 'text',
    required: false,
    extraGroup: 'extra_other_costs',
  },
  {
    id: 'cost_other_3_amount',
    label: '૧૧. અન્ય ખર્ચ રકમ (રૂ.)',
    example: 'દા.ત. 2000',
    type: 'number',
    required: false,
    extraGroup: 'extra_other_costs',
  },

  // === 5. બીલ / વાઉચરની વિગત (વધુમાં વધુ 17 બીલ) ===
  ...billRows,

  // === 6. સાક્ષીની વિગત (એકરારનામું) ===
  {
    id: 'witness_1_name',
    label: 'સાક્ષી ૧ નું નામ (વૈકલ્પિક)',
    example: 'દા.ત. પટેલ વિજયભાઈ',
    type: 'text',
    required: false,
  },
  {
    id: 'witness_1_village',
    label: 'સાક્ષી ૧ નું ગામ (વૈકલ્પિક)',
    example: 'દા.ત. કામરેજ',
    type: 'text',
    required: false,
  },
  {
    id: 'witness_2_name',
    label: 'સાક્ષી ૨ નું નામ (વૈકલ્પિક)',
    example: 'દા.ત. શાહ અજયભાઈ',
    type: 'text',
    required: false,
  },
  {
    id: 'witness_2_village',
    label: 'સાક્ષી ૨ નું ગામ (વૈકલ્પિક)',
    example: 'દા.ત. કામરેજ',
    type: 'text',
    required: false,
  },

  // === 7. બેન્ક અને સહાયની વિગત (દરખાસ્ત પત્રક — અંગ્રેજીમાં, PDF માં કેપીટલ અક્ષરમાં) ===
  {
    id: 'bank_account_holder',
    label: 'ખાતેદારનું નામ (પાસબુક પ્રમાણે અંગ્રેજીમાં)',
    example: 'દા.ત. RAMESHBHAI K PATEL',
    type: 'text',
    required: true,
  },
  {
    id: 'bank_name',
    label: 'બેન્કનું નામ (અંગ્રેજીમાં)',
    example: 'દા.ત. HDFC BANK',
    type: 'text',
    required: true,
  },
  {
    id: 'bank_branch',
    label: 'શાખા / બ્રાન્ચ (અંગ્રેજીમાં)',
    example: 'દા.ત. SURAT MAIN',
    type: 'text',
    required: true,
  },
  {
    id: 'bank_account_no',
    label: 'બેન્ક ખાતા નંબર',
    example: 'દા.ત. 50100123456789',
    type: 'text',
    required: true,
  },
  {
    id: 'bank_ifsc',
    label: 'આઈ.એફ.એસ.સી. (IFSC) કોડ',
    example: 'દા.ત. SBIN0001234',
    type: 'text',
    required: true,
  },
  {
    id: 'subsidy_amount',
    label: 'સહાયની રકમ (રૂ.)',
    example: 'દા.ત. 75000',
    type: 'number',
    required: true,
  },
];
