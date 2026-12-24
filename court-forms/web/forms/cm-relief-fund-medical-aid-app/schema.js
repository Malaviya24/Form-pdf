import { useCommonField } from '../../shared/fields.js';
import {
  PATIENT_STATUS_OPTIONS,
  RELATION_OPTIONS,
  isApplicantPatient,
} from './logic.js';

export default [
  // Top Toggle Card — ONLY ONE checkbox (rendered directly below title/subtitle)
  {
    id: 'is_applicant_patient',
    label: 'મુખ્યમંત્રીશ્રીના રાહતફંડમાંથી સહાય મેળવવા માટે અરજદાર પોતે દર્દી હોય તો ટીક કરો',
    type: 'checkbox',
    defaultValue: '',
    required: false,
    isTopToggle: true,
  },

  // 1. અરજદારની વિગત (Always shown; shared IDs preserve input when toggling!)
  useCommonField('name', {
    section: 'અરજદારની વિગત',
    colSpanFn: (values) => (isApplicantPatient(values) ? 2 : 1),
    label: 'અરજદારનું પૂરું નામ',
    example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
    required: true,
  }),
  useCommonField('mobile', {
    section: 'અરજદારની વિગત',
    label: 'અરજદારનો મોબાઈલ નંબર',
    example: 'દા.ત. 9876543210',
    required: true,
    exactDigits: 10,
    exactDigitsError: 'કૃપા કરીને 10 અંકનો માન્ય મોબાઈલ નંબર લખો.',
  }),
  {
    id: 'applicant_relation',
    section: 'અરજદારની વિગત',
    label: 'અરજદારનો દર્દી સાથેનો સંબંધ',
    type: 'select',
    options: RELATION_OPTIONS,
    required: true,
    showWhen: { field: 'is_applicant_patient', notEquals: 'હા' },
  },
  {
    id: 'applicant_relation_custom',
    section: 'અરજદારની વિગત',
    label: 'અન્ય સંબંધ લખો',
    example: 'દા.ત. મામા / ફુવા / ભત્રીજો',
    type: 'text',
    required: true,
    showWhen: { field: 'applicant_relation', equals: 'અન્ય' },
  },

  // 2. દર્દીની વિગત (when checked, ID fields sit inside Card 1 right above address!)
  {
    id: 'patient_name',
    section: 'દર્દીની વિગત',
    label: 'દર્દીનું નામ',
    example: 'દા.ત. પટેલ મગનભાઈ હરિભાઈ',
    type: 'text',
    required: true,
    showWhen: { field: 'is_applicant_patient', notEquals: 'હા' },
  },
  {
    id: 'patient_age',
    section: 'દર્દીની વિગત',
    sectionFn: (values) => (isApplicantPatient(values) ? 'અરજદારની વિગત' : 'દર્દીની વિગત'),
    label: 'દર્દીની ઉંમર',
    labelFn: (values) =>
      isApplicantPatient(values) ? 'અરજદાર/દર્દીની ઉંમર (વૈકલ્પિક)' : 'દર્દીની ઉંમર',
    example: 'દા.ત. 54',
    type: 'number',
    required: true,
    requiredFn: (values) => !isApplicantPatient(values),
  },
  {
    id: 'aadhaar_no',
    section: 'દર્દીની વિગત',
    sectionFn: (values) => (isApplicantPatient(values) ? 'અરજદારની વિગત' : 'દર્દીની વિગત'),
    label: 'દર્દીનો આધારકાર્ડ નંબર',
    labelFn: (values) =>
      isApplicantPatient(values) ? 'અરજદારનો આધારકાર્ડ નંબર' : 'દર્દીનો આધારકાર્ડ નંબર',
    example: 'દા.ત. 12 અંકનો નંબર',
    type: 'text',
    required: true,
    exactDigits: 12,
    exactDigitsError: 'કૃપા કરીને 12 અંકનો માન્ય આધારકાર્ડ નંબર લખો.',
  },
  {
    id: 'ration_card_no',
    section: 'દર્દીની વિગત',
    sectionFn: (values) => (isApplicantPatient(values) ? 'અરજદારની વિગત' : 'દર્દીની વિગત'),
    label: 'દર્દીનો રેશનકાર્ડ નંબર',
    labelFn: (values) =>
      isApplicantPatient(values) ? 'અરજદારનો રેશનકાર્ડ નંબર' : 'દર્દીનો રેશનકાર્ડ નંબર',
    example: 'દા.ત. 123456789012',
    type: 'text',
    required: true,
  },
  {
    id: 'has_pmjay_card',
    section: 'દર્દીની વિગત',
    sectionFn: (values) => (isApplicantPatient(values) ? 'અરજદારની વિગત' : 'દર્દીની વિગત'),
    label: 'PMJAY / MAA / MAV કાર્ડ ધરાવો છો?',
    type: 'select',
    options: ['હા', 'ના'],
    required: true,
  },
  {
    id: 'pmjay_card_no',
    section: 'દર્દીની વિગત',
    sectionFn: (values) => (isApplicantPatient(values) ? 'અરજદારની વિગત' : 'દર્દીની વિગત'),
    label: 'દર્દીનો PMJAY / MAA / MAV કાર્ડ નંબર',
    labelFn: (values) =>
      isApplicantPatient(values)
        ? 'અરજદારનો PMJAY / MAA / MAV કાર્ડ નંબર'
        : 'દર્દીનો PMJAY / MAA / MAV કાર્ડ નંબર',
    example: 'દા.ત. PMJAY-TEST-001',
    type: 'text',
    required: true,
    showWhen: { field: 'has_pmjay_card', equals: 'હા' },
  },

  // 3. સરનામાની વિગત (Row 3 in અરજદારની વિગત when checked; Row 2 when unchecked)
  {
    id: 'district',
    section: 'અરજદારની વિગત',
    label: 'જીલ્લો',
    type: 'select',
    optionsSource: 'gujarat_districts',
    required: true,
  },
  {
    id: 'taluka',
    section: 'અરજદારની વિગત',
    label: 'તાલુકો',
    type: 'select',
    optionsSource: 'gujarat_talukas',
    dependsOn: 'district',
    required: true,
  },
  useCommonField('village', {
    section: 'અરજદારની વિગત',
    label: 'ગામ / શહેરનું નામ',
    example: 'દા.ત. માધુપુર',
    required: true,
  }),
  {
    id: 'applicant_age',
    section: 'અરજદારની વિગત',
    label: 'અરજદારની ઉંમર (વૈકલ્પિક)',
    example: 'દા.ત. 38 (ખાલી રાખશો તો "પુખ્ત" છપાશે)',
    type: 'number',
    required: false,
    showWhen: { field: 'is_applicant_patient', notEquals: 'હા' },
  },

  // 4. દર્દીના હોસ્પિટલની વિગત (always shown)
  {
    id: 'hospital_name',
    section: 'દર્દીના હોસ્પિટલની વિગત',
    label: 'હોસ્પિટલનું નામ',
    example: 'દા.ત. શ્રી શાંતિ મલ્ટીસ્પેશિયાલિટી હોસ્પિટલ',
    type: 'text',
    required: true,
  },
  {
    id: 'hospital_contact',
    section: 'દર્દીના હોસ્પિટલની વિગત',
    label: 'હોસ્પિટલનો સંપર્ક નંબર',
    example: 'દા.ત. 07912345678',
    type: 'tel',
    required: true,
  },
  {
    id: 'disease_name',
    section: 'દર્દીના હોસ્પિટલની વિગત',
    label: 'દર્દીના રોગનું નામ',
    example: 'દા.ત. કિડની ટ્રાન્સપ્લાન્ટ / હૃદય બાયપાસ ઓપરેશન',
    type: 'text',
    required: true,
  },
  {
    id: 'patient_status',
    section: 'દર્દીના હોસ્પિટલની વિગત',
    label: 'દર્દીની હાલની સ્થિતિ',
    type: 'select',
    options: PATIENT_STATUS_OPTIONS,
    required: true,
  },
  {
    id: 'admit_date',
    section: 'દર્દીના હોસ્પિટલની વિગત',
    label: 'હોસ્પિટલમાં દાખલ થયા તારીખ (વૈકલ્પિક)',
    type: 'date',
    required: false,
  },
  {
    id: 'operation_date',
    section: 'દર્દીના હોસ્પિટલની વિગત',
    label: 'ઓપરેશન માટે આપેલ સંભવિત તારીખ (વૈકલ્પિક)',
    type: 'date',
    required: false,
  },
  {
    id: 'discharge_date',
    section: 'દર્દીના હોસ્પિટલની વિગત',
    label: 'હોસ્પિટલમાંથી રજા લીધા તારીખ (વૈકલ્પિક)',
    type: 'date',
    required: false,
  },
  {
    id: 'estimated_cost',
    section: 'દર્દીના હોસ્પિટલની વિગત',
    label: 'હોસ્પિટલનો અંદાજીત ખર્ચ (રૂ.)',
    example: 'દા.ત. 250000',
    type: 'number',
    required: true,
  },
  {
    id: 'advance_amount',
    section: 'દર્દીના હોસ્પિટલની વિગત',
    label: 'હોસ્પિટલની એડવાન્સ રકમ (રૂ.)',
    example: 'દા.ત. 50000',
    type: 'number',
    required: true,
  },

  // 5. અરજીની તારીખ (Optional)
  useCommonField('date', {
    section: 'દર્દીના હોસ્પિટલની વિગત',
    label: 'અરજીની તારીખ (વૈકલ્પિક)',
    required: false,
  }),
];
