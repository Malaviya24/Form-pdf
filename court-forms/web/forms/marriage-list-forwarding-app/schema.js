import { useCommonField } from '../../shared/fields.js';

export default [
  {
    id: 'panchayat_name',
    label: 'ગ્રામ પંચાયત / લગ્ન રજિસ્ટ્રાર કચેરીનું નામ અને સ્થળ (વૈકલ્પિક)',
    example: 'દા.ત. ગ્રામ પંચાયત પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
    type: 'text',
    required: false,
  },
  {
    id: 'marriage_date',
    label: 'લગ્નની તારીખ',
    type: 'date',
    required: true,
  },
  {
    id: 'marriage_place',
    label: 'લગ્નનું સ્થળ',
    example: 'દા.ત. મુ. પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
    type: 'text',
    required: true,
  },
  useCommonField('place', {
    label: 'સ્થળ',
    required: true,
  }),
  useCommonField('date', {
    label: 'અરજીની તારીખ',
    required: true,
  }),
  {
    id: 'other_doc_1',
    label: 'બીજો દસ્તાવેજ (ક) (વૈકલ્પિક)',
    example: 'દા.ત. વર-કન્યાના જન્મ તારીખના પુરાવાની નકલ',
    type: 'text',
    required: false,
    extraGroup: 'other_docs',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — બીજા દસ્તાવેજો',
  },
  {
    id: 'other_doc_2',
    label: 'બીજો દસ્તાવેજ (ખ) (વૈકલ્પિક)',
    example: 'દા.ત. રહેઠાણના પુરાવાની નકલ (આધાર / રેશનકાર્ડ)',
    type: 'text',
    required: false,
    extraGroup: 'other_docs',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — બીજા દસ્તાવેજો',
  },
  {
    id: 'other_doc_3',
    label: 'બીજો દસ્તાવેજ (ગ) (વૈકલ્પિક)',
    example: 'દા.ત. લગ્ન કંકોત્રી / ફોટોગ્રાફ',
    type: 'text',
    required: false,
    extraGroup: 'other_docs',
    extraGroupLabel: 'લાગુ પડતું હોય તો ઉમેરો — બીજા દસ્તાવેજો',
  },
];
