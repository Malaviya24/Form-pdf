import { useCommonField } from '../../shared/fields.js';

export default [
  {
    id: 'groom_name',
    label: 'વરનું પૂરું નામ',
    example: 'દા.ત. પટેલ વિજયકુમાર રમેશભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'groom_age',
    label: 'વરની ઉંમર (વર્ષ)',
    example: 'દા.ત. ૨૫ (ઓછામાં ઓછી ૨૧ વર્ષ જરૂરી)',
    type: 'number',
    min: 21,
    minError: 'કાયદા મુજબ લગ્ન માટે વરની ઉંમર ઓછામાં ઓછી ૨૧ વર્ષ હોવી જરૂરી છે. ૨૧ વર્ષથી ઓછી ઉંમર માટે PDF જનરેટ થઈ શકશે નહીં.',
    required: true,
  },
  {
    id: 'bride_name',
    label: 'વધૂ / કન્યાનું પૂરું નામ',
    example: 'દા.ત. શાહ અંજલીબેન મહેશભાઈ',
    type: 'text',
    required: true,
  },
  {
    id: 'bride_age',
    label: 'વધૂ / કન્યાની ઉંમર (વર્ષ)',
    example: 'દા.ત. ૨૨ (ઓછામાં ઓછી ૧૮ વર્ષ જરૂરી)',
    type: 'number',
    min: 18,
    minError: 'કાયદા મુજબ લગ્ન માટે વધુ (કન્યા) ની ઉંમર ઓછામાં ઓછી ૧૮ વર્ષ હોવી જરૂરી છે. ૧૮ વર્ષથી ઓછી ઉંમર માટે PDF જનરેટ થઈ શકશે નહીં.',
    required: true,
  },
  useCommonField('date', {
    required: false,
  }),
];
