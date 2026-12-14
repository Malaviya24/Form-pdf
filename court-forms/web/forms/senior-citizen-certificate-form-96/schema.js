import { useCommonField } from '../../shared/fields.js';

const CHECKLIST_OPTIONS = ['હા', 'ના', 'લાગુ પડતું નથી'];

const CHECKLIST_ITEMS = [
  '૧. અરજી પત્રક (પરિશિષ્ટ–૧/૯૬.૧)',
  '૨. નિયત કોર્ટ ફી સ્ટેમ્પ લગાવેલ છે ?',
  '૩. રહેઠાણનો પુરાવો',
  '૪. બાર–કોડ સ્ટીકર લગાવેલ છે ?',
];

export default [
  useCommonField('name', {
    label: 'અરજદારનું પૂરું નામ',
    required: true,
  }),
  useCommonField('current_address', {
    label: '૨. રહેઠાણનું સરનામું',
    required: true,
  }),
  useCommonField('office_taluka', {
    label: 'મામલતદારશ્રી — તાલુકો',
    example: 'દા.ત. ગળતેશ્વર',
    required: true,
  }),
  useCommonField('district', {
    label: 'જિલ્લો',
    required: true,
  }),
  useCommonField('permanent_address', {
    label: '૩. મૂળ વતનનું સરનામું',
    required: true,
  }),
  useCommonField('purpose', {
    label: '૪. કયા હેતુસર પ્રમાણપત્રની જરૂર છે?',
    example: 'દા.ત. રેલવે/બસ મુસાફરી રાહત, બેંક અને સરકારી લાભ માટે',
    required: true,
  }),
  useCommonField('place', {
    label: 'સ્થળ (પાના ૧ અને પાના ૨ માં ભરાશે)',
    required: true,
  }),
  useCommonField('date', {
    label: 'અરજીની તારીખ (પાના ૧ અને પાના ૨ માં ભરાશે)',
    required: true,
  }),
  ...CHECKLIST_ITEMS.map((lbl, idx) => ({
    id: `checklist_${idx + 1}_status`,
    label: lbl,
    type: 'select',
    options: CHECKLIST_OPTIONS,
    required: false,
    extraGroup: 'section_checklist',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — પાન ૧: ચેકલીસ્ટ (૧ થી ૪)',
  })),
];
