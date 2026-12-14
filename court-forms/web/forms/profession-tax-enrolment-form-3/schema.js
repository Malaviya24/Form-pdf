import { useCommonField } from '../../shared/fields.js';

function multiEmployerRows() {
  const groupProps = {
    extraGroup: 'section_multi_employer',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — પાન ૨: એકથી વધુ માલિક પાસે નોકરી (માસિક પગાર વિગત)',
  };
  const rows = [];
  for (let i = 1; i <= 4; i++) {
    rows.push(
      {
        id: `employer_${i}_details`,
        label: `કામે રાખનાર ${i} — નામ અને સરનામું`,
        example: i === 1 ? 'દા.ત. શ્રી અંબિકા ટ્રેડર્સ, વડોદરા' : 'દા.ત. (વૈકલ્પિક)',
        type: 'textarea',
        required: false,
        ...groupProps,
      },
      {
        id: `employer_${i}_salary`,
        label: `કામે રાખનાર ${i} — મળતો માસિક પગાર (રૂ.)`,
        example: i === 1 ? 'દા.ત. 15000' : 'દા.ત. (વૈકલ્પિક)',
        type: 'number',
        required: false,
        ...groupProps,
      },
    );
  }
  rows.push({
    id: 'total_multi_employer_salary',
    label: 'એકથી વધુ માલિક પાસેથી મળતો કુલ માસિક પગાર (કુલ રૂ.)',
    example: 'દા.ત. 30000',
    type: 'number',
    required: false,
    ...groupProps,
  });
  return rows;
}

function otherPlacesRows() {
  const groupProps = {
    extraGroup: 'section_other_places',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — પાન ૪: ગુજરાત રાજ્યમાં કામના અન્ય સ્થળોની વિગત',
  };
  const rows = [];
  for (let i = 1; i <= 5; i++) {
    rows.push(
      {
        id: `other_place_${i}_left`,
        label: `અન્ય સ્થળ ${i} — સ્થળનું નામ / શાખા`,
        example: i === 1 ? 'દા.ત. શાખા કચેરી - આણંદ' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        ...groupProps,
      },
      {
        id: `other_place_${i}_right`,
        label: `અન્ય સ્થળ ${i} — પૂરું સરનામું`,
        example: i === 1 ? 'દા.ત. ૨૧, સ્ટેશન રોડ, આણંદ - ૩૮૮૦૦૧' : 'દા.ત. (વૈકલ્પિક)',
        type: 'text',
        required: false,
        ...groupProps,
      },
    );
  }
  return rows;
}

export default [
  useCommonField('name', {
    label: 'અરજદારનું પૂરું નામ (પાના ૪ પહોંચમાં પણ આપોઆપ ભરાશે)',
    required: true,
  }),
  useCommonField('occupation', {
    label: 'વ્યવસાય / વ્યાપાર / ધંધો',
    example: 'દા.ત. રિટેલ વેપાર / કન્સલ્ટન્સી / વકીલાત',
    required: true,
  }),
  {
    id: 'address_building',
    label: 'સરનામું — મકાન / દુકાન / ઓફિસ (Building)',
    example: 'દા.ત. ૧૪, શાંતિનગર કોમ્પ્લેક્ષ',
    type: 'text',
    required: false,
  },
  {
    id: 'address_street',
    label: 'સરનામું — લત્તો / માર્ગ (Street / Road)',
    example: 'દા.ત. સ્ટેશન રોડ',
    type: 'text',
    required: false,
  },
  {
    id: 'address_local_body',
    label: 'સરનામું — ગ્રામપંચાયત / સ્થાનિક સંસ્થા (Local Body)',
    example: 'દા.ત. પાલી ગ્રામ પંચાયત / વડોદરા મ્યુ. કોર્પો.',
    type: 'text',
    required: false,
  },
  useCommonField('village', {
    label: 'સરનામું — નગર / શહેર / ગામ (Town / City)',
    required: true,
  }),
  useCommonField('pincode', {
    label: 'સરનામું — પીનકોડ (Pin Code)',
    required: false,
  }),
  useCommonField('taluka', {
    label: 'સરનામું — તાલુકો (Taluka)',
    required: true,
  }),
  useCommonField('district', {
    label: 'સરનામું — જિલ્લો (District)',
    required: true,
  }),
  {
    id: 'standing_period',
    label: '*વ્યવસાયમાં સ્થાયી થયાની મુદત / તારીખ (Period of standing)',
    example: 'દા.ત. ૫ વર્ષ (અથવા ૦૧/૦૪/૨૦૨૦ થી)',
    type: 'text',
    required: false,
  },
  {
    id: 'annual_turnover',
    label: '*તમામ વેચાણ / ખરીદીની વાર્ષિક હેરફેર (Annual turnover)',
    example: 'દા.ત. રૂ. ૧૨,૦૦,૦૦૦/-',
    type: 'text',
    required: false,
  },
  {
    id: 'factory_workers_count',
    label: '*કારખાનામાં કામદારોની સંખ્યા',
    example: 'દા.ત. 0',
    type: 'number',
    required: false,
  },
  {
    id: 'establishment_employees_count',
    label: '*સંસ્થામાં નોકરીએ રહેલા નોકરોની સંખ્યા',
    example: 'દા.ત. 3',
    type: 'number',
    required: false,
  },
  {
    id: 'motor_vehicles_count',
    label: '*મોટર વ્હીકલ એક્ટ, ૧૯૩૯ હેઠળ પરમિટ ધરાવતા વાહનો (બસો, ટેક્ષીઓ, ટ્રકો, ત્રણ પૈડાવાળા) ની સંખ્યા',
    example: 'દા.ત. 0',
    type: 'number',
    required: false,
  },
  {
    id: 'coop_society_details',
    label: '*સહકારી મંડળી હોય તો કયા વ્યવસાય/ધંધામાં રોકાયેલ છે અને રાજ્ય કે જિલ્લા કક્ષાની મંડળી છે તેની વિગત',
    example: 'દા.ત. લાગુ પડતું નથી',
    type: 'textarea',
    required: false,
  },
  ...multiEmployerRows(),
  {
    id: 'total_other_places',
    label: 'કામના અન્ય સ્થળોની કુલ સંખ્યા',
    example: 'દા.ત. 0',
    type: 'number',
    required: false,
  },
  {
    id: 'gujarat_sales_tax_no',
    label: 'ગુજરાત વેચાણ વેરા (GST/VAT) રજિસ્ટ્રેશન પ્રમાણપત્ર નંબર',
    example: 'દા.ત. 24ABCDE1234F1Z5',
    type: 'text',
    required: false,
  },
  {
    id: 'central_sales_tax_no',
    label: 'કેન્દ્રિય વેચાણ વેરા (CST) રજિસ્ટ્રેશન પ્રમાણપત્ર નંબર',
    example: 'દા.ત. CST/24/987654',
    type: 'text',
    required: false,
  },
  {
    id: 'enrolment_cert_no',
    label: 'નોંધણી પ્રમાણપત્રનો નંબર (માત્ર સુધારા અરજી હોય તો)',
    example: 'દા.ત. PT/EC/2022/12345',
    type: 'text',
    required: false,
    extraGroup: 'section_revision',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — પાન ૩: નોંધણી પ્રમાણપત્ર સુધારવા માટેની વિગત (Revision)',
  },
  {
    id: 'revision_grounds',
    label: 'કયા કારણોસર સુધારવા માટે માંગણી કરી છે તે (Grounds for revision)',
    example: 'દા.ત. ધંધાના સરનામામાં ફેરફાર અંગે',
    type: 'textarea',
    required: false,
    extraGroup: 'section_revision',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — પાન ૩: નોંધણી પ્રમાણપત્ર સુધારવા માટેની વિગત (Revision)',
  },
  useCommonField('place', {
    required: true,
  }),
  useCommonField('date', {
    label: 'અરજીની તારીખ',
    required: true,
  }),
  ...otherPlacesRows(),
];
