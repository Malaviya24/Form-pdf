import { useCommonField } from '../../shared/fields.js';

const CHECKLIST_OPTIONS = ['હા', 'ના', 'લાગુ પડતું નથી'];

export default [
  useCommonField('name', {
    label: 'અરજદારનું પૂરું નામ',
    required: true,
  }),
  useCommonField('current_address', {
    label: 'અરજદારનું પૂરું સરનામું',
    required: true,
  }),
  useCommonField('district', {
    label: 'કલેકટર અને જિલ્લા મેજીસ્ટ્રેટશ્રીની કચેરી — જિલ્લો',
    required: true,
  }),
  {
    id: 'copy_document_type',
    label: '૧.૧ શેની નકલ જોઈએ છે ? (પત્ર / હુકમ / સનદ / પ્રમાણપત્ર / અન્ય)',
    example: 'દા.ત. હુકમ / ૭-૧૨ ઉતારો / સનદ / પત્ર',
    type: 'text',
    required: true,
  },
  {
    id: 'branch_office_name',
    label: '૧.૨ શાખા કચેરીનું નામ',
    example: 'દા.ત. જમીન શાખા / રેકર્ડ શાખા / સીટી સર્વે કચેરી',
    type: 'text',
    required: true,
  },
  {
    id: 'order_number_date',
    label: '૧.૩ પત્ર / હુકમ વગેરેના નંબર અને તારીખ (વૈકલ્પિક)',
    example: 'દા.ત. જમીન/વશી/૧૨૪/૨૦૨૩, તા. ૧૫/૦૬/૨૦૨૩',
    type: 'text',
    required: false,
  },
  {
    id: 'village_record_details',
    label: '૧.૪ સનદના કિસ્સામાં ગામ દફતર રેકર્ડ — ગામ / સેક્ટર / સર્વે નં. / પ્લોટ નંબર (વૈકલ્પિક)',
    example: 'દા.ત. મોજે પાલી, સર્વે નં. ૨૪૫, પ્લોટ નં. ૧૨',
    type: 'text',
    required: false,
  },
  useCommonField('purpose', {
    label: '૨. નકલ કયા કામે જરૂર છે ? તેની વિગત',
    example: 'દા.ત. બેંક લોન / મિલ્કત તબદીલી / કાયદેસરની કાર્યવાહી માટે',
    required: true,
  }),
  {
    id: 'ulc_interest_proof',
    label: '૩. ULC / એગ્રી લેન્ડ સીલીંગ / ગણોતધારા નકલ માટે હીત સંબંધી પુરાવાની વિગત (વૈકલ્પિક)',
    example: 'દા.ત. ગામ ન.નં. ૭/૧૨ ના ઉતારાની નકલ, પ્લોટ ફાળવણીના હુકમની નકલ',
    type: 'textarea',
    required: false,
  },
  useCommonField('place', {
    label: 'સ્થળ (પાના ૨ અને પાના ૩ માં ભરાશે)',
    required: true,
  }),
  useCommonField('date', {
    label: 'અરજીની તારીખ (પાના ૨ અને પાના ૩ માં ભરાશે)',
    required: true,
  }),
  ...[1, 2, 3, 4].map((n, idx) => {
    const gu = ['૧', '૨', '૩', '૪'][idx];
    const ex = [
      'દા.ત. રૂ. ૨૦/- ડિપોઝીટ ભર્યાની પહોંચની નકલ',
      'દા.ત. મિલ્કતની માલિકીના પુરાવા (૭/૧૨ ઉતારો)',
      'દા.ત. અરજદારનું ઓળખપત્ર',
      'દા.ત. ચેકલીસ્ટ',
    ][idx];
    return {
      id: `attachment_${n}`,
      label: `બિડાણ ${gu}`,
      example: ex,
      type: 'text',
      required: false,
      extraGroup: 'section_attachments',
      extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — બિડાણ (૧ થી ૪)',
    };
  }),
  ...[
    '૧. અરજી પત્ર (પરિશિષ્ટ–૧/૩૮)',
    '૨. નિયત કોર્ટ ફી સ્ટેમ્પ લગાવેલ છે ?',
    '૩. ડિપોઝીટની રકમ ભરેલ છે ?',
    '૪. મિલ્કતની માલિકીની પુરાવા',
    '૫. બાર-કોડ છે ?',
  ].map((lbl, idx) => ({
    id: `checklist_${idx + 1}_status`,
    label: lbl,
    type: 'select',
    options: CHECKLIST_OPTIONS,
    required: false,
    extraGroup: 'section_checklist',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — પાન ૩: ચેકલીસ્ટ (૧ થી ૫)',
  })),
];
