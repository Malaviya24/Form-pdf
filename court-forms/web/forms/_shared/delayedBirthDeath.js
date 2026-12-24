import { esc, clean } from '../../shared/helpers.js';
import { useCommonField } from '../../shared/fields.js';

export const GU_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];

export function toGuDigits(v) {
  return String(v ?? '').replace(/\d/g, (d) => GU_DIGITS[Number(d)]);
}

export function cleanStr(v) {
  return clean(v);
}

export const AREA_OPTIONS = ['ગામ', 'નગરપાલિકા', 'મહાનગરપાલિકા'];

export const RELATION_OPTIONS = [
  'પુત્ર',
  'પુત્રી',
  'પિતા',
  'માતા',
  'પતિ',
  'પત્ની',
  'ભાઈ',
  'બહેન',
  'પૌત્ર',
  'પૌત્રી',
  'સ્વયં',
  'અન્ય',
];

export const GENDER_OPTIONS = ['સ્ત્રી', 'પુરુષ'];

export const AREA_TOKENS = {
  ગામ: {
    area_label: 'ગામ',
    register_body: 'ગામના',
    officer_title: 'તલાટી કમ-મંત્રીશ્રી',
    office_title: 'ગ્રામ પંચાયત કચેરી',
    show_round_seal: false,
  },
  નગરપાલિકા: {
    area_label: 'નગરપાલિકા',
    register_body: 'નગરપાલિકાના',
    officer_title: 'ચીફ ઓફિસરશ્રી',
    office_title: 'નગરપાલિકા',
    show_round_seal: true,
  },
  મહાનગરપાલિકા: {
    area_label: 'મહાનગરપાલિકા',
    register_body: 'મહાનગરપાલિકાના',
    officer_title: 'તબીબી અધિકારીશ્રી (આરોગ્ય)',
    office_title: 'મહાનગરપાલિકા',
    show_round_seal: true,
  },
};

export const RECORD_TOKENS = {
  birth: {
    event_word: 'જન્મ',
    event_genitive: 'જન્મના',
    event_loc: 'જન્મની',
    event_possessive: 'નો જન્મ',
    register_label: 'જન્મ રજીસ્ટરે',
    cert_label: 'જન્મનો દાખલો',
    late_label: 'જન્મની મોડી નોંધણી',
    person_label: 'જન્મનારનું પૂરું નામ',
    person_row_label: 'જન્મનાર નામ',
    date_label: 'જન્મ તારીખ',
    place_label: 'જન્મ સ્થળ',
    guardian_label: 'પિતાનું નામ',
    app_no_label: 'જન્મ અરજી નંબર',
    person_section: 'જન્મનાર અને સ્થળની વિગત',
  },
  death: {
    event_word: 'મરણ',
    event_genitive: 'મરણના',
    event_loc: 'મરણની',
    event_possessive: 'નું મરણ',
    register_label: 'મરણ રજીસ્ટરે',
    cert_label: 'મરણનો દાખલો',
    late_label: 'મરણની મોડી નોંધણી',
    person_label: 'મરનારનું પૂરું નામ',
    person_row_label: 'મરનારનું નામ',
    date_label: 'મરણ તારીખ',
    place_label: 'મરણ સ્થળ',
    guardian_label: 'મરણ જનારના પિતા/પતિનું નામ',
    app_no_label: 'મરણ અરજી નંબર',
    person_section: 'મરનાર અને સ્થળની વિગત',
  },
};

export function resolveVariantTokens(recordType, data = {}) {
  const rt = recordType === 'death' ? 'death' : 'birth';
  const rawArea = cleanStr(data.area_type);
  const areaType = Object.hasOwn(AREA_TOKENS, rawArea) ? rawArea : 'ગામ';
  return {
    record_type: rt,
    area_type: areaType,
    ...RECORD_TOKENS[rt],
    ...AREA_TOKENS[areaType],
  };
}

export function isAreaGateComplete(values = {}) {
  return AREA_OPTIONS.includes(cleanStr(values.area_type));
}

export function resolveRelation(data = {}) {
  const rel = cleanStr(data.applicant_relation);
  if (!rel) return '';
  if (rel === 'અન્ય') return cleanStr(data.applicant_relation_custom);
  return rel;
}

export function formatDateStr(raw) {
  const s = cleanStr(raw);
  if (!s) return '';
  const mIso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (mIso) {
    const [, y, m, d] = mIso;
    return toGuDigits(`${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`);
  }
  const mSl = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (mSl) {
    const [, d, m, y] = mSl;
    return toGuDigits(`${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`);
  }
  return toGuDigits(s);
}

export function extractYearGu(rawDate) {
  const s = cleanStr(rawDate);
  const mIso = s.match(/^(\d{4})-\d{1,2}-\d{1,2}$/);
  if (mIso) return toGuDigits(mIso[1]);
  const mSl = s.match(/\d{1,2}[/-]\d{1,2}[/-](\d{4})$/);
  if (mSl) return toGuDigits(mSl[1]);
  return '૨૦__';
}

export function resolvePanchRows(data = {}) {
  const same = cleanStr(data.panch_same_as_witness) === 'હા';
  if (same) {
    return [
      {
        name: cleanStr(data.witness_1_name),
        age: cleanStr(data.witness_1_age),
        occ: cleanStr(data.witness_1_occupation),
        addr: cleanStr(data.witness_1_address),
      },
      {
        name: cleanStr(data.witness_2_name),
        age: cleanStr(data.witness_2_age),
        occ: cleanStr(data.witness_2_occupation),
        addr: cleanStr(data.witness_2_address),
      },
    ];
  }
  return [
    {
      name: cleanStr(data.panch_1_name),
      age: cleanStr(data.panch_1_age),
      occ: cleanStr(data.panch_1_occupation),
      addr: cleanStr(data.panch_1_address),
    },
    {
      name: cleanStr(data.panch_2_name),
      age: cleanStr(data.panch_2_age),
      occ: cleanStr(data.panch_2_occupation),
      addr: cleanStr(data.panch_2_address),
    },
  ];
}

export function buildDelayedRegistrationSchema(recordType) {
  const rt = recordType === 'death' ? 'death' : 'birth';
  const isBirth = rt === 'birth';
  const tk = RECORD_TOKENS[rt];

  const fields = [
    // First-step Gate Card: ONLY વિસ્તારનો પ્રકાર
    {
      id: 'area_type',
      label: 'વિસ્તારનો પ્રકાર',
      type: 'radio_checkbox',
      options: AREA_OPTIONS,
      required: true,
      isGate: true,
    },

    // Card 1: અરજદારની વિગત (Cascading Gujarat dropdown pair #1)
    useCommonField('name', {
      section: 'અરજદારની વિગત',
      label: 'અરજદારનું પૂરું નામ',
      example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ',
      required: true,
    }),
    useCommonField('age', {
      id: 'applicant_age',
      section: 'અરજદારની વિગત',
      label: 'અરજદારની ઉંમર (વૈકલ્પિક)',
      example: 'દા.ત. 42 (ખાલી રાખશો તો "પુખ્ત" છપાશે)',
      required: false,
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
      label: isBirth ? 'અરજદારનો જન્મનાર સાથે સંબંધ' : 'અરજદારનો મરનાર સાથે સંબંધ',
      type: 'select',
      options: RELATION_OPTIONS,
      required: true,
    },
    {
      id: 'applicant_relation_custom',
      section: 'અરજદારની વિગત',
      label: 'અન્ય સંબંધ લખો',
      example: 'દા.ત. ભત્રીજો / ભત્રીજી / ભાણેજ',
      type: 'text',
      required: true,
      showWhen: { field: 'applicant_relation', equals: 'અન્ય' },
    },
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
      label: 'ગામ / નગરપાલિકા / મહાનગરપાલિકાનું નામ',
      labelFn: (values) => `${resolveVariantTokens(rt, values).area_label}નું નામ`,
      example: 'દા.ત. માધુપુર',
      required: true,
    }),

    // Card 2: જન્મનાર/મરનાર અને સ્થળની વિગત (Cascading Gujarat dropdown pair #2)
    {
      id: 'event_date',
      section: tk.person_section,
      label: tk.date_label,
      type: 'date',
      required: true,
    },
    {
      id: 'person_name',
      section: tk.person_section,
      label: tk.person_label,
      example: isBirth ? 'દા.ત. પટેલ આરવ રમેશભાઈ' : 'દા.ત. પટેલ ગોપાલભાઈ નરસિંહભાઈ',
      type: 'text',
      required: true,
    },
    {
      id: 'person_gender',
      section: tk.person_section,
      label: 'જાતિ',
      type: 'select',
      options: GENDER_OPTIONS,
      required: true,
    },
  ];

  if (!isBirth) {
    fields.push({
      id: 'cause_of_death',
      section: tk.person_section,
      label: 'મરણનું કારણ',
      example: 'દા.ત. કુદરતી અવસાન / માંદગી',
      type: 'text',
      required: true,
    });
  }

  fields.push({
    id: 'father_or_husband_name',
    section: tk.person_section,
    label: tk.guardian_label,
    example: isBirth ? 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ' : 'દા.ત. પટેલ નરસિંહભાઈ મોતીભાઈ',
    type: 'text',
    required: true,
  });

  if (isBirth) {
    fields.push({
      id: 'mother_name',
      section: tk.person_section,
      label: 'માતાનું નામ',
      example: 'દા.ત. પટેલ મીનાબેન રમેશભાઈ',
      type: 'text',
      required: true,
    });
  }

  fields.push(
    {
      id: 'event_district',
      section: tk.person_section,
      label: `${tk.event_word} સ્થળ — જીલ્લો`,
      type: 'select',
      optionsSource: 'gujarat_districts',
      required: true,
    },
    {
      id: 'event_taluka',
      section: tk.person_section,
      label: `${tk.event_word} સ્થળ — તાલુકો`,
      type: 'select',
      optionsSource: 'gujarat_talukas',
      dependsOn: 'event_district',
      required: true,
    },
    {
      id: 'event_village',
      section: tk.person_section,
      label: `${tk.event_word} સ્થળ — ગામ / નગરપાલિકા / મહાનગરપાલિકાનું નામ`,
      labelFn: (values) => `${tk.event_word} સ્થળ — ${resolveVariantTokens(rt, values).area_label}નું નામ`,
      example: 'દા.ત. વાંસદ',
      type: 'text',
      required: true,
    },

    // Card 3: અરજીની વિગત
    {
      id: 'app_number',
      section: 'અરજીની વિગત',
      label: `${tk.app_no_label} (વૈકલ્પિક)`,
      example: 'દા.ત. 45',
      type: 'text',
      required: false,
    },
    useCommonField('date', {
      section: 'અરજીની વિગત',
      label: 'અરજીની તારીખ (વૈકલ્પિક)',
      required: false,
    }),

    // Card 4: સાક્ષીઓની વિગત (P4 સાક્ષીનું સોગંદનામું — Required)
    {
      id: 'witness_1_name',
      section: 'સાક્ષીઓની વિગત',
      label: 'સાક્ષી ૧ — પૂરું નામ',
      example: 'દા.ત. દેસાઈ કિશોરભાઈ હરિભાઈ',
      type: 'text',
      required: true,
    },
    {
      id: 'witness_1_age',
      section: 'સાક્ષીઓની વિગત',
      label: 'સાક્ષી ૧ — ઉ.વ.આ.',
      example: 'દા.ત. 46',
      type: 'number',
      required: true,
    },
    {
      id: 'witness_1_occupation',
      section: 'સાક્ષીઓની વિગત',
      label: 'સાક્ષી ૧ — ધંધો',
      example: 'દા.ત. ખેતી',
      type: 'text',
      required: true,
    },
    {
      id: 'witness_1_address',
      section: 'સાક્ષીઓની વિગત',
      label: 'સાક્ષી ૧ — સરનામું',
      example: 'દા.ત. મુ. વાંસદ, તા. પેટલાદ, જિ. આણંદ',
      type: 'textarea',
      required: true,
    },
    {
      id: 'witness_2_name',
      section: 'સાક્ષીઓની વિગત',
      label: 'સાક્ષી ૨ — પૂરું નામ',
      example: 'દા.ત. શાહ ભરતભાઈ નટવરભાઈ',
      type: 'text',
      required: true,
    },
    {
      id: 'witness_2_age',
      section: 'સાક્ષીઓની વિગત',
      label: 'સાક્ષી ૨ — ઉ.વ.આ.',
      example: 'દા.ત. 54',
      type: 'number',
      required: true,
    },
    {
      id: 'witness_2_occupation',
      section: 'સાક્ષીઓની વિગત',
      label: 'સાક્ષી ૨ — ધંધો',
      example: 'દા.ત. વેપાર',
      type: 'text',
      required: true,
    },
    {
      id: 'witness_2_address',
      section: 'સાક્ષીઓની વિગત',
      label: 'સાક્ષી ૨ — સરનામું',
      example: 'દા.ત. સ્ટેશન રોડ, વાંસદ, તા. પેટલાદ, જિ. આણંદ',
      type: 'textarea',
      required: true,
    },

    // Card 5: પંચોની વિગત (P5 પંચનામું)
    {
      id: 'panch_same_as_witness',
      section: 'પંચોની વિગત (પંચનામું)',
      label: 'પંચો તરીકે જે સાક્ષી છે તે વ્યક્તિને લેવા માંગો છો? જો હા તો ટીક કરો.',
      type: 'checkbox',
      defaultValue: '',
      required: false,
    },
    {
      id: 'panch_1_name',
      section: 'પંચોની વિગત (પંચનામું)',
      label: 'પંચ ૧ — પૂરું નામ (વૈકલ્પિક)',
      example: 'દા.ત. ખાલી રાખશો તો હાથથી ભરી શકાશે',
      type: 'text',
      required: false,
      showWhen: { field: 'panch_same_as_witness', notEquals: 'હા' },
    },
    {
      id: 'panch_1_age',
      section: 'પંચોની વિગત (પંચનામું)',
      label: 'પંચ ૧ — ઉ.વ.આ. (વૈકલ્પિક)',
      example: 'દા.ત. 50',
      type: 'number',
      required: false,
      showWhen: { field: 'panch_same_as_witness', notEquals: 'હા' },
    },
    {
      id: 'panch_1_occupation',
      section: 'પંચોની વિગત (પંચનામું)',
      label: 'પંચ ૧ — ધંધો (વૈકલ્પિક)',
      example: 'દા.ત. ખેતી',
      type: 'text',
      required: false,
      showWhen: { field: 'panch_same_as_witness', notEquals: 'હા' },
    },
    {
      id: 'panch_1_address',
      section: 'પંચોની વિગત (પંચનામું)',
      label: 'પંચ ૧ — સરનામું (વૈકલ્પિક)',
      example: 'દા.ત. મુ. વાંસદ, તા. પેટલાદ, જિ. આણંદ',
      type: 'textarea',
      required: false,
      showWhen: { field: 'panch_same_as_witness', notEquals: 'હા' },
    },
    {
      id: 'panch_2_name',
      section: 'પંચોની વિગત (પંચનામું)',
      label: 'પંચ ૨ — પૂરું નામ (વૈકલ્પિક)',
      example: 'દા.ત. ખાલી રાખશો તો હાથથી ભરી શકાશે',
      type: 'text',
      required: false,
      showWhen: { field: 'panch_same_as_witness', notEquals: 'હા' },
    },
    {
      id: 'panch_2_age',
      section: 'પંચોની વિગત (પંચનામું)',
      label: 'પંચ ૨ — ઉ.વ.આ. (વૈકલ્પિક)',
      example: 'દા.ત. 55',
      type: 'number',
      required: false,
      showWhen: { field: 'panch_same_as_witness', notEquals: 'હા' },
    },
    {
      id: 'panch_2_occupation',
      section: 'પંચોની વિગત (પંચનામું)',
      label: 'પંચ ૨ — ધંધો (વૈકલ્પિક)',
      example: 'દા.ત. વેપાર',
      type: 'text',
      required: false,
      showWhen: { field: 'panch_same_as_witness', notEquals: 'હા' },
    },
    {
      id: 'panch_2_address',
      section: 'પંચોની વિગત (પંચનામું)',
      label: 'પંચ ૨ — સરનામું (વૈકલ્પિક)',
      example: 'દા.ત. મુ. વાંસદ, તા. પેટલાદ, જિ. આણંદ',
      type: 'textarea',
      required: false,
      showWhen: { field: 'panch_same_as_witness', notEquals: 'હા' },
    },
  );

  return fields;
}

function lineVal(v, minW = 90) {
  const s = cleanStr(v);
  if (!s) return `<span class="bd-blank" style="min-width:${minW}px;"></span>`;
  return `<span class="bd-val">${esc(s)}</span>`;
}

function guDigitsLineVal(v, minW = 60) {
  const s = cleanStr(v);
  if (!s) return `<span class="bd-blank" style="min-width:${minW}px;"></span>`;
  return `<span class="bd-val">${esc(toGuDigits(s))}</span>`;
}

function dateLineVal(raw, minW = 96) {
  const formatted = formatDateStr(raw);
  if (!formatted) return `<span class="bd-blank" style="min-width:${minW}px;"></span>`;
  return `<span class="bd-val">${esc(formatted)}</span>`;
}

function appNoHtml(appNumber, dateRaw) {
  const num = cleanStr(appNumber);
  const yr = extractYearGu(dateRaw);
  if (!num) return `<span class="bd-blank" style="min-width:86px;"></span>/${yr}`;
  return `<span class="bd-val">${esc(toGuDigits(num))}</span>/${yr}`;
}

function cbBox(checked) {
  return `<span class="bd-cb">${checked ? '✓' : '&nbsp;'}</span>`;
}

export function createDelayedRegistrationTemplate(recordType) {
  const rt = recordType === 'death' ? 'death' : 'birth';

  return function template(data = {}) {
    const t = resolveVariantTokens(rt, data);
    const isBirth = t.record_type === 'birth';
    const isDeath = t.record_type === 'death';

    const applicantName = cleanStr(data.name);
    const applicantAge = cleanStr(data.applicant_age);
    const ageHtml = applicantAge
      ? `<span class="bd-val">${esc(toGuDigits(applicantAge))}</span>`
      : `<span class="bd-val">પુખ્ત</span>`;

    const rel = resolveRelation(data);
    const isSelf = rel === 'સ્વયં';
    const relHtml = rel
      ? `<span class="bd-val">${esc(rel)}</span>`
      : `<span class="bd-blank" style="min-width:64px;"></span>`;

    const personName = cleanStr(data.person_name);
    const gender = cleanStr(data.person_gender);
    const isFemale = gender === 'સ્ત્રી';
    const isMale = gender === 'પુરુષ';
    const causeOfDeath = cleanStr(data.cause_of_death);

    const eventPlaceStr = [
      cleanStr(data.event_village),
      cleanStr(data.event_taluka) ? `તા. ${cleanStr(data.event_taluka)}` : '',
      cleanStr(data.event_district) ? `જિ. ${cleanStr(data.event_district)}` : '',
    ]
      .filter(Boolean)
      .join(', ');

    const appNoMarkup = appNoHtml(data.app_number, data.date);

    const w1 = {
      name: cleanStr(data.witness_1_name),
      age: cleanStr(data.witness_1_age),
      occ: cleanStr(data.witness_1_occupation),
      addr: cleanStr(data.witness_1_address),
    };
    const w2 = {
      name: cleanStr(data.witness_2_name),
      age: cleanStr(data.witness_2_age),
      occ: cleanStr(data.witness_2_occupation),
      addr: cleanStr(data.witness_2_address),
    };
    const [p1, p2] = resolvePanchRows(data);

    return `<style>
  @page { size: A4 portrait; margin: 15mm 18mm 14mm 18mm; }
  .bd-doc { font-family: "Noto Serif Gujarati", "Noto Sans Gujarati", "Nirmala UI", serif; color: #000; font-size: 10.9pt; line-height: 1.7; }
  .bd-page { box-sizing: border-box; }
  .bd-page.new-page { page-break-before: always; break-before: page; }
  .bd-h-court { text-align: center; font-size: 15pt; font-weight: 700; margin: 0 0 8px 0; }
  .bd-h-title { text-align: center; font-size: 12.6pt; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; margin: 10px 0; }
  .bd-h-sub { text-align: center; font-size: 13.8pt; font-weight: 700; text-decoration: underline; text-underline-offset: 4px; margin: 12px 0; }
  .bd-right { text-align: right; margin: 0 0 3px 0; }
  .bd-val { font-weight: 700; border-bottom: 1px dotted #000; padding: 0 4px; overflow-wrap: anywhere; }
  .bd-blank { display: inline-block; border-bottom: 1px dotted #000; height: 1em; vertical-align: baseline; }
  .bd-cb { display: inline-flex; align-items: center; justify-content: center; width: 14px; height: 14px; border: 1.2px solid #000; font-size: 10pt; font-weight: 700; line-height: 1; vertical-align: middle; margin: 0 6px 0 4px; }
  .bd-header-grid { width: 100%; border-collapse: collapse; margin: 5px 0 3px 0; }
  .bd-header-grid td { border: none; padding: 2px 4px; vertical-align: top; }
  .bd-vs { text-align: center; margin: 5px 0; font-weight: 700; }
  .bd-vs-line { display: inline-block; width: 140px; border-top: 1px dashed #333; vertical-align: middle; margin: 0 8px; }
  .bd-clause { display: flex; align-items: flex-start; gap: 10px; margin: 5px 0; text-align: justify; }
  .bd-clause-no { min-width: 28px; flex-shrink: 0; }
  .bd-clause-body { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .bd-detail-tbl { border-collapse: collapse; margin: 4px 0 8px 38px; width: calc(100% - 38px); }
  .bd-detail-tbl td { border: none; padding: 4px 4px; vertical-align: baseline; }
  .bd-detail-tbl .lbl { width: 32%; font-weight: 400; }
  .bd-detail-tbl .col { width: 3%; }
  .bd-detail-tbl .val { width: 65%; border-bottom: 1px dotted #000; font-weight: 700; padding-left: 6px; overflow-wrap: anywhere; }
  .bd-detail-tbl .val-cb { width: 65%; border-bottom: 1px dotted #000; padding-left: 6px; }
  .bd-para { text-align: justify; text-indent: 34px; margin: 8px 0; overflow-wrap: anywhere; }
  .bd-footer-split { width: 100%; border-collapse: collapse; margin-top: 22px; break-inside: avoid; }
  .bd-footer-split td { border: none; padding: 2px 4px; vertical-align: top; }
  .bd-sig-line { display: inline-block; min-width: 215px; border-top: 1.4px solid #000; padding-top: 5px; font-weight: 700; text-align: center; }
  .bd-tbl { width: 100%; border-collapse: collapse; margin: 8px 0 12px 0; font-size: 10pt; table-layout: fixed; }
  .bd-tbl th, .bd-tbl td { border: 1px solid #000; padding: 5px 6px; vertical-align: top; overflow-wrap: anywhere; }
  .bd-tbl th { text-align: center; font-weight: 700; }
  .bd-tbl td.c { text-align: center; }
  .bd-panch-row td { height: 32px; }
  .bd-wit-pair { width: 100%; border-collapse: collapse; margin-top: 16px; break-inside: avoid; }
  .bd-wit-pair td { border: none; padding: 6px 8px; vertical-align: middle; text-align: center; }
  .bd-photo-box { width: 35mm; height: 45mm; border: 1.3px solid #000; border-radius: 6px; display: inline-flex; align-items: center; justify-content: center; text-align: center; font-size: 9.5pt; line-height: 1.4; padding: 6px; box-sizing: border-box; }
  .bd-wit-sig { display: inline-block; min-width: 205px; max-width: 100%; border-top: 1.3px solid #000; padding-top: 5px; font-weight: 700; text-align: center; overflow-wrap: anywhere; }
  .bd-panch-sig-line { display: inline-block; width: 130px; border-bottom: 1.2px solid #000; height: 1em; vertical-align: bottom; margin-left: 4px; }
  .bd-seal-circle { width: 32mm; height: 32mm; border: 1.2px solid #000; border-radius: 50%; display: inline-flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; font-size: 9.5pt; line-height: 1.35; }
</style>

<div class="bd-doc">
  <!-- PAGE 1: દાવા અરજી (કલમ-૧૩(૩)) -->
  <div class="bd-page">
    <div class="bd-h-court">એક્ઝીક્યુટીવ મેજીસ્ટ્રેટ અને મામલતદાર સાહેબની કોર્ટમા</div>
    <p class="bd-right">મુ. ${lineVal(data.taluka, 90)}</p>
    <p class="bd-right">${t.event_word} અરજી નંબર : ${appNoMarkup}</p>

    <table class="bd-header-grid">
      <tbody>
        <tr>
          <td style="width:27%;"><strong>અરજદારનું નામ:</strong></td>
          <td style="width:73%;">
            ${lineVal(applicantName, 210)}${applicantName ? ',' : ''}<br/>
            ${t.area_label}: ${lineVal(data.village, 90)}, તાલુકો: ${lineVal(data.taluka, 90)}, જીલ્લો: ${lineVal(data.district, 90)}
          </td>
        </tr>
        <tr>
          <td><strong>મોબાઈલ નંબર :-</strong></td>
          <td>${guDigitsLineVal(data.mobile, 130)}</td>
        </tr>
      </tbody>
    </table>

    <div class="bd-vs"><span class="bd-vs-line"></span>વિરુદ્ધ<span class="bd-vs-line"></span></div>

    <table class="bd-header-grid">
      <tbody>
        <tr>
          <td style="width:27%;"><strong>સામાવાળા :</strong></td>
          <td style="width:73%;">
            <strong>જન્મ-મરણ નોંધણી રજીસ્ટાર અને</strong><br/>
            <strong>${t.officer_title}, તા. ${lineVal(data.event_taluka, 95)}</strong>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="bd-h-title">જન્મ મરણ નોંધણી અધિનિયમ-૧૯૬૯ની કલમ-૧૩(૩) હેઠળની દાવા અરજી.</div>

    <p style="margin:4px 0 6px 34px;">અમો અરજદારની આપ નામદાર કોર્ટને નમ્ર અરજ છે કે,</p>

    <div class="bd-clause">
      <div class="bd-clause-no">(૧)</div>
      <div class="bd-clause-body">અમો અરજદાર ઉપર દર્શાવેલ સરનામે રહીએ છીએ.</div>
    </div>

    <div class="bd-clause">
      <div class="bd-clause-no">(૨)</div>
      <div class="bd-clause-body">
        ${isSelf
          ? 'અમો અરજદાર પોતે કે જેમની વિગત નીચે મુજબ છે.'
          : `અમો અરજદારના ${relHtml} કે જેમની વિગત નીચે મુજબ છે.`}
        તેઓના ${t.event_word} નીચેની વિગતે થયેલ છે. પરંતુ જે તે વખતે કાયદાની અજ્ઞાનતાના કારણે ${t.event_loc} નોંધ કરવાની રહી ગયેલ છે. તો નીચેની વિગતો ધ્યાને લઈ સંબંધિત જન્મ-મરણ રજીસ્ટારને ${t.event_loc} નોંધ કરવા માટે હુકમ કરી આપવા માટેની જરૂરીયાત ઉભી થયેલ છે.
      </div>
    </div>

    <div class="bd-clause" style="margin-bottom:2px;">
      <div class="bd-clause-no">(૩)</div>
      <div class="bd-clause-body">${isBirth ? 'જન્મનારની' : 'મરનારની'} વિગત :</div>
    </div>
    <table class="bd-detail-tbl">
      <tbody>
        <tr>
          <td class="lbl">${t.person_row_label}</td>
          <td class="col">:</td>
          <td class="val">${personName ? esc(personName) : '&nbsp;'}</td>
        </tr>
        <tr>
          <td class="lbl">જાતિ</td>
          <td class="col">:</td>
          <td class="val-cb">સ્ત્રી ${cbBox(isFemale)} પુરુષ ${cbBox(isMale)}</td>
        </tr>
        <tr>
          <td class="lbl">${t.date_label}</td>
          <td class="col">:</td>
          <td class="val">${cleanStr(data.event_date) ? esc(formatDateStr(data.event_date)) : '&nbsp;'}</td>
        </tr>
        ${isDeath ? `<tr>
          <td class="lbl">મરણનું કારણ</td>
          <td class="col">:</td>
          <td class="val">${causeOfDeath ? esc(causeOfDeath) : '&nbsp;'}</td>
        </tr>` : ''}
        <tr>
          <td class="lbl">${t.place_label}</td>
          <td class="col">:</td>
          <td class="val">${eventPlaceStr ? esc(eventPlaceStr) : '&nbsp;'}</td>
        </tr>
        <tr>
          <td class="lbl">${t.guardian_label}</td>
          <td class="col">:</td>
          <td class="val">${cleanStr(data.father_or_husband_name) ? esc(cleanStr(data.father_or_husband_name)) : '&nbsp;'}</td>
        </tr>
        ${isBirth ? `<tr>
          <td class="lbl">માતાનું નામ</td>
          <td class="col">:</td>
          <td class="val">${cleanStr(data.mother_name) ? esc(cleanStr(data.mother_name)) : '&nbsp;'}</td>
        </tr>` : ''}
      </tbody>
    </table>

    <div class="bd-clause">
      <div class="bd-clause-no">(૪)</div>
      <div class="bd-clause-body">
        ${isDeath ? 'આમ ઉપરોક્ત વિગતે ' : ''}${isSelf ? 'અમારા પોતાના' : `અમારા ${relHtml} નામે`}
        ${lineVal(personName, 130)} ના ${t.event_genitive} દાખલાની જરૂર પડતાં, ${t.cert_label} મેળવવા <strong>${t.officer_title} નાઓને</strong> અરજી કરતાં, ${t.event_loc} નોંધ થયેલ ન હોવાથી તેઓએ અપ્રાપ્યનો દાખલો આપેલ છે. જે અરજીના પુરાવાના સમર્થનમાં રજુ કરેલ છે.${isDeath ? ` મરણની નોંધ ${lineVal(data.event_village, 85)} ${t.register_body} ${t.register_label} કરવા અને ${t.cert_label} કાઢી આપવા ન્યાયના હિતમાં હુકમ કરવા વિનંતી છે.` : ''}
      </div>
    </div>

    <div class="bd-clause">
      <div class="bd-clause-no">(૫)</div>
      <div class="bd-clause-body">
        ${isBirth
          ? 'વધારાના પુરાવા તરીકે આ સાથે <strong>LAC ની નકલ</strong>/ હોસ્પિટલ અને પંચો ની વિગત રજુ કરું છું.'
          : 'વધારાના પુરાવા તરીકે આ સાથે મરણ અંગેના આધાર પુરાવા અને પંચો ની વિગત રજુ કરું છું.'}
      </div>
    </div>

    <div class="bd-clause">
      <div class="bd-clause-no">(૬)</div>
      <div class="bd-clause-body">
        ${isSelf ? 'અમારા પોતાના' : `અમારા ${relHtml} ના`} ${t.event_loc} નોંધ કરાવવા હાલની અરજી સિવાય અન્ય કોઈ કોર્ટમાં અમોએ અરજી કરેલ નથી.
      </div>
    </div>
  </div>

  <!-- PAGE 2: (૭) દાદ + એકરાર -->
  <div class="bd-page new-page">
    <div class="bd-clause">
      <div class="bd-clause-no"><strong>(૭)</strong></div>
      <div class="bd-clause-body"><strong>વાસ્તે અરજ કરી દાદ માંગવાની કે,</strong></div>
    </div>

    <div class="bd-clause">
      <div class="bd-clause-no">(એ)</div>
      <div class="bd-clause-body">
        ${isSelf ? 'અમો અરજદાર પોતે નામે' : `અમો અરજદારના ${relHtml} નામે`}
        ${lineVal(personName, 130)} ${t.event_possessive} તારીખ : ${dateLineVal(data.event_date, 90)} ના રોજ ${t.area_label} ${lineVal(data.event_village, 85)}, તા. ${lineVal(data.event_taluka, 85)}, જી. ${lineVal(data.event_district, 85)} ખાતે થયેલ હોઈ, તેમના ${t.event_loc} નોંધ ${lineVal(data.event_village, 85)} ${t.register_body} ${t.register_label} કરવા અને ${t.cert_label} કાઢી આપવા ન્યાયના હિતમાં હુકમ કરવા વિનંતી છે.
      </div>
    </div>

    <div class="bd-clause">
      <div class="bd-clause-no">(બી)</div>
      <div class="bd-clause-body">સદર હું અરજી સબંધી આપ સાહેબને બીજી યોગ્ય અને વ્યાજબી લાગે તેવી દાદ યા દાદો આપવા અરજ છે.</div>
    </div>

    <table class="bd-footer-split">
      <tbody>
        <tr>
          <td style="width:52%;">
            સ્થળ : ${lineVal(data.event_taluka, 110)}<br/>
            તારીખ : ${dateLineVal(data.date, 100)}
          </td>
          <td style="width:48%; text-align:center;">
            <div style="height:44px;"></div>
            <div class="bd-sig-line">${applicantName ? esc(applicantName) : '&nbsp;'}</div>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="bd-h-sub" style="margin-top:34px;">એકરાર</div>

    <p class="bd-para">
      આથી ઉક્ત દર્શાવેલ દાવા અરજીની તમામ વિગતો મે વાંચી, સમજી અને વિચારીને સાચી અને ખરી છે. જે હોવા બદલ એકરાર કરું છું.
    </p>

    <div style="margin-top:40px; text-align:right;">
      <p style="margin:6px 0;">એકરાર કરનારની સહી <span class="bd-blank" style="min-width:170px;"></span></p>
      <p style="margin:10px 0;">નામ : ${lineVal(applicantName, 200)}</p>
    </div>
  </div>

  <!-- PAGE 3: -: સોગંદનામું :- -->
  <div class="bd-page new-page">
    <div class="bd-h-sub">-: સોગંદનામું :-</div>

    <p class="bd-para" style="margin-bottom:6px;">
      આથી અમો નીચે સહી કરનાર (નામ) ${lineVal(applicantName, 205)} ઉ.વ.આ. ${ageHtml}, રહે ${t.area_label} ${lineVal(data.village, 90)}, તા. ${lineVal(data.taluka, 90)}, જી. ${lineVal(data.district, 90)} ના તે આજ રોજ અમારા ધર્મના સોગંદ લઈ જાહેર કરીએ છીએ કે,
    </p>

    <div class="bd-clause">
      <div class="bd-clause-no">(૧)</div>
      <div class="bd-clause-body">અમો ઉપર જણાવેલ સરનામે રહીએ છીએ.</div>
    </div>

    <div class="bd-clause">
      <div class="bd-clause-no">(૨)</div>
      <div class="bd-clause-body">
        ${isSelf ? 'અમારા પોતાના નામે' : `અમારા ${relHtml} નામે`}
        ${lineVal(personName, 130)} ${t.event_possessive} તારીખ ${dateLineVal(data.event_date, 90)} ના રોજ ${t.area_label} ${lineVal(data.event_village, 85)}, તા. ${lineVal(data.event_taluka, 85)} મુકામે${isDeath ? ` ${lineVal(causeOfDeath, 85)} (મરણનું કારણ) થી` : ''} થયેલ છે. પરંતુ જે તે વખતે કાયદાની અજ્ઞાનતાના કારણે તેમના ${t.event_loc} નોંધણી ${t.area_label} ${lineVal(data.event_village, 85)} ના ${t.register_label} કરાવેલ નથી તથા આ અગાઉ ${t.event_word} નોંધણી સમગ્ર ભારતમાં અન્ય કોઈપણ જગ્યાએ નોંધાવેલ નથી. આથી તેમના ${t.late_label} કરાવવા અમોએ એક્ઝીક્યુટીવ મેજીસ્ટ્રેટ અને મામલતદાર સાહેબશ્રી, તા. ${lineVal(data.event_taluka, 90)} સમક્ષ અરજી કરેલ છે તથા અન્ય કોઈપણ જગ્યાએ આ અગાઉ ${t.event_word} નોંધણી માટે અરજી કરેલ નથી. આ અરજીમાં રજુ કરેલ તમામ વિગતો અમારા માનવા અને જાણવા મુજબ ખરી અને સાચી છે.જે અમો આ સોગંદનામાથી જાહેર કરીએ છીએ.
      </div>
    </div>

    <p class="bd-para" style="margin-top:16px;">
      ખોટું સોગંધનામું કરવું તે કાયદેસરનો ગુન્હો બને છે. જે અમો સારી રીતે જાણીએ છીએ, અને તફાવતે અમો જવાબદાર રહીશું.
    </p>

    <table class="bd-footer-split" style="margin-top:28px;">
      <tbody>
        <tr>
          <td style="width:52%;">
            સ્થળ : ${lineVal(data.event_taluka, 110)}<br/>
            તારીખ : ${dateLineVal(data.date, 100)}
          </td>
          <td style="width:48%; text-align:center;">
            <div style="height:44px;"></div>
            <div class="bd-sig-line">${applicantName ? esc(applicantName) : '&nbsp;'}</div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- PAGE 4: સાક્ષીનું સોગંદનામું -->
  <div class="bd-page new-page">
    <div class="bd-h-sub">સાક્ષીનું સોગંદનામું</div>

    <table class="bd-tbl">
      <thead>
        <tr>
          <th style="width:7%;">નં.</th>
          <th style="width:27%;">સાક્ષીનું નામ</th>
          <th style="width:12%;">ઉ.વ.આ.</th>
          <th style="width:16%;">ધંધો</th>
          <th style="width:38%;">સરનામું</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="c"><strong>૧</strong></td>
          <td>${w1.name ? esc(w1.name) : '&nbsp;'}</td>
          <td class="c">${w1.age ? esc(toGuDigits(w1.age)) : '&nbsp;'}</td>
          <td class="c">${w1.occ ? esc(w1.occ) : '&nbsp;'}</td>
          <td>${w1.addr ? esc(w1.addr) : '&nbsp;'}</td>
        </tr>
        <tr>
          <td class="c"><strong>૨</strong></td>
          <td>${w2.name ? esc(w2.name) : '&nbsp;'}</td>
          <td class="c">${w2.age ? esc(toGuDigits(w2.age)) : '&nbsp;'}</td>
          <td class="c">${w2.occ ? esc(w2.occ) : '&nbsp;'}</td>
          <td>${w2.addr ? esc(w2.addr) : '&nbsp;'}</td>
        </tr>
      </tbody>
    </table>

    <div class="bd-clause">
      <div class="bd-clause-no">(૧)</div>
      <div class="bd-clause-body">હું આ કામનો સાક્ષી છું અને કામના અરજદારને ઓળખું છું.</div>
    </div>

    <div class="bd-clause">
      <div class="bd-clause-no">(૨)</div>
      <div class="bd-clause-body">
        આ કામના અરજદારશ્રીએ તેઓના ${t.event_loc} નોંધ કરાવવા એક્ઝિક્યુટિવ મેજિસ્ટ્રેટ અને મામલતદાર સાહેબશ્રી, તા. ${lineVal(data.event_taluka, 90)} ની કોર્ટમાં અરજી કરેલ છે. તેઓની અરજી અન્વયે અમો આજ સાક્ષી તરીકે રજુ થયેલ છીએ. તેમજ આ કામના અરજદારશ્રીની અરજી મેં વાંચેલી છે. અને તેમાં જણાવેલ હકીકત ખરી છે.
      </div>
    </div>

    <div class="bd-clause">
      <div class="bd-clause-no">(૩)</div>
      <div class="bd-clause-body">
        અરજદારશ્રી ${lineVal(applicantName, 125)} ${isSelf ? 'પોતાના' : `ના ${relHtml} નામે`} ${lineVal(personName, 120)} ${t.event_possessive} તારીખ ${dateLineVal(data.event_date, 90)} ના રોજ ${t.area_label} ${lineVal(data.event_village, 85)}, તાલુકો ${lineVal(data.event_taluka, 85)}, જીલ્લો ${lineVal(data.event_district, 85)} ખાતે થયેલ છે. જે હકીકત અમોને જાત માહિતી છે અને અરજદારની અરજીની હકીકત ખરી છે.
      </div>
    </div>

    <p class="bd-para" style="margin-top:14px;">
      ખોટું સોગંધનામું કરવું તે કાયદેસરનો ગુન્હો બને છે. જે અમો સારી રીતે જાણીએ છીએ, અને તફાવતે અમો જવાબદાર રહીશું.
    </p>

    <p style="margin:12px 0 6px 0;">
      સ્થળ : ${lineVal(data.event_taluka, 110)}<br/>
      તારીખ : ${dateLineVal(data.date, 100)}
    </p>

    <table class="bd-wit-pair">
      <tbody>
        <tr>
          <td style="width:50%; vertical-align:bottom; padding-bottom:12px;">
            <div style="height:44px;"></div>
            <div class="bd-wit-sig">${w1.name ? esc(w1.name) : 'સાક્ષી ૧ ની સહી'}</div>
          </td>
          <td style="width:50%; vertical-align:bottom; padding-bottom:12px;">
            <div style="height:44px;"></div>
            <div class="bd-wit-sig">${w2.name ? esc(w2.name) : 'સાક્ષી ૨ ની સહી'}</div>
          </td>
        </tr>
        <tr>
          <td style="width:50%; padding-top:6px;">
            <div class="bd-photo-box">ફોટો અહીં<br/>લગાડવો</div>
          </td>
          <td style="width:50%; padding-top:6px;">
            <div class="bd-photo-box">ફોટો અહીં<br/>લગાડવો</div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- PAGE 5: પંચનામું -->
  <div class="bd-page new-page">
    <div class="bd-h-sub">પંચનામું</div>

    <p class="bd-right">${t.event_word} નોંધણી અરજી નં. ${appNoMarkup}</p>
    <p style="margin:4px 0;">આથી અમો નીચે સહી કરનાર</p>

    <table class="bd-tbl">
      <thead>
        <tr>
          <th style="width:7%;">નં.</th>
          <th style="width:27%;">નામ</th>
          <th style="width:12%;">ઉ.વ.આ.</th>
          <th style="width:16%;">ધંધો</th>
          <th style="width:38%;">સરનામું</th>
        </tr>
      </thead>
      <tbody>
        <tr class="bd-panch-row">
          <td class="c"><strong>૧</strong></td>
          <td>${p1.name ? esc(p1.name) : '&nbsp;'}</td>
          <td class="c">${p1.age ? esc(toGuDigits(p1.age)) : '&nbsp;'}</td>
          <td class="c">${p1.occ ? esc(p1.occ) : '&nbsp;'}</td>
          <td>${p1.addr ? esc(p1.addr) : '&nbsp;'}</td>
        </tr>
        <tr class="bd-panch-row">
          <td class="c"><strong>૨</strong></td>
          <td>${p2.name ? esc(p2.name) : '&nbsp;'}</td>
          <td class="c">${p2.age ? esc(toGuDigits(p2.age)) : '&nbsp;'}</td>
          <td class="c">${p2.occ ? esc(p2.occ) : '&nbsp;'}</td>
          <td>${p2.addr ? esc(p2.addr) : '&nbsp;'}</td>
        </tr>
      </tbody>
    </table>

    <p style="margin:8px 0; text-align:justify;">
      તે આજ રોજ તમો ${t.officer_title}, તા. ${lineVal(data.event_taluka, 90)}, સમક્ષ રૂબરૂ હાજર થઈ પંચનામું કરી જાહેર કરીએ છીએ કે,
    </p>

    <div class="bd-clause">
      <div class="bd-clause-no">(૧)</div>
      <div class="bd-clause-body">અમો આ કામના સાક્ષી છીએ અને આ કામના અરજદારને ઓળખીએ છીએ.</div>
    </div>

    <div class="bd-clause">
      <div class="bd-clause-no">(૨)</div>
      <div class="bd-clause-body">
        ${isSelf
          ? `આ કામના અરજદારશ્રીએ ${lineVal(applicantName, 125)} પોતાના`
          : `આ કામના અરજદારશ્રીએ ${lineVal(applicantName, 125)} તેઓના ${relHtml} ${lineVal(personName, 120)} ના`} ${t.event_loc} નોંધ કરાવવા એક્ઝિક્યુટિવ મેજિસ્ટ્રેટ અને મામલતદાર સાહેબશ્રી, તા. ${lineVal(data.event_taluka, 90)}ની કોર્ટમાં અરજી કરેલ છે. તેઓની અરજી અન્વયે અમો આજ રોજ આપ સાહેબ સમક્ષ પંચ તરીકે રજુ થયેલ છીએ. તેમજ આ કામના અરજદારશ્રીની અરજી અમો વાંચેલ / સાંભળેલ / સમજેલ છે અને તેમાં જણાવેલ હકીકત ખરી છે.
      </div>
    </div>

    <div class="bd-clause">
      <div class="bd-clause-no">(૩)</div>
      <div class="bd-clause-body">
        ${isSelf ? 'અરજદારશ્રીના પોતાના' : `અરજદારશ્રી ના ${relHtml} નામે`} ${lineVal(personName, 125)} ${t.event_possessive} તારીખ ${dateLineVal(data.event_date, 90)} ના રોજ મુ. ${lineVal(data.event_village, 85)}, તા. ${lineVal(data.event_taluka, 85)} ખાતે થયેલ છે. જે હકીકતની અમો પંચોને જાત માહિતી છે અને અરજદારની અરજીની હકીકત ખરી છે.
      </div>
    </div>

    <div class="bd-clause">
      <div class="bd-clause-no">(૪)</div>
      <div class="bd-clause-body">ઉપર મુજબનું પંચનામું અમો પંચોના લખાવ્યા મુજબ યોગ્ય અને બરાબર હોઈ વાંચી-વંચાવી આ નીચે સહીઓ કરેલ છે.</div>
    </div>

    <table class="bd-footer-split" style="margin-top:22px;">
      <tbody>
        <tr>
          <td style="width:36%;">
            સ્થળ : ${lineVal(data.village, 95)}<br/>
            તારીખ : ${dateLineVal(data.date, 90)}<br/><br/>
            <strong>પંચોની સહીઓ</strong><br/><br/>
            પંચ ૧ <span class="bd-panch-sig-line"></span><br/><br/>
            પંચ ૨ <span class="bd-panch-sig-line"></span>
          </td>
          <td style="width:${t.show_round_seal ? '38%' : '64%'}; text-align:center; padding-top:6px;">
            <div style="margin-bottom:58px;">રૂબરૂ</div>
            <div>${t.officer_title}, ${lineVal(data.event_village, 80)}</div>
            <div>${t.office_title}, ${lineVal(data.event_village, 80)}.</div>
          </td>
          ${t.show_round_seal ? `<td style="width:26%; text-align:center; vertical-align:top; padding-top:4px;">
            <div class="bd-seal-circle"><span>રાઉન્ડ</span><span>સીલ</span><span>સિક્કો</span></div>
          </td>` : ''}
        </tr>
      </tbody>
    </table>
  </div>
</div>`;
  };
}
