import { resolveDynamicSelectOptions } from './gujaratLocations';

type DemoSchemaField = {
  id: string;
  label?: string;
  example?: string;
  placeholder?: string;
  type: string;
  defaultValue?: string;
  options?: string[];
  optionsSource?: 'gujarat_districts' | 'gujarat_talukas';
  dependsOn?: string;
  required?: boolean;
};

const pick = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

const NAMES = [
  'પટેલ રમેશભાઈ મગનભાઈ',
  'શાહ અંકિતકુમાર ચીમનલાલ',
  'દેસાઈ મહેશભાઈ કાનજીભાઈ',
  'પરમાર રાજેશકુમાર વિક્રમસિંહ',
];

const FATHER_NAMES = [
  'પટેલ મગનભાઈ હરિભાઈ',
  'શાહ ચીમનલાલ મોહનલાલ',
  'દેસાઈ કાનજીભાઈ રામભાઈ',
];

const MOTHER_NAMES = [
  'પટેલ રમાબેન મગનભાઈ',
  'શાહ ભાવનાબેન ચીમનલાલ',
  'દેસાઈ ગીતાબેન કાનજીભાઈ',
];

const ADDRESSES = [
  '૧૪, શાંતિનગર સોસાયટી, તાલુકા પંચાયત પાસે, ગળતેશ્વર',
  '૨૨, સરદાર પટેલ નગર, કારેલીબાગ, વડોદરા',
  '૧૦૮, નવી વસાહત, મેઈન બજાર રોડ, પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
];

const PLACES = ['ગળતેશ્વર', 'વડોદરા', 'પાલી', 'સેવાલીયા'];
const FAKE_MOBILES = ['9825012345', '9825023456', '9825034567', '9900011223'];
const BIRTH_DATES = ['1998-05-14', '1995-08-21', '2000-03-19'];

export function buildRandomHtmlFormData(schema: readonly DemoSchemaField[]): Record<string, string> {
  const out: Record<string, string> = {};
  const today = new Date().toISOString().slice(0, 10);

  for (const f of schema) {
    if (f.type === 'photo_upload') continue;
    if (f.type === 'dynamic_table') {
      out[f.id] = JSON.stringify([
        { name: pick(NAMES), age: '32', relation: 'પુત્ર' },
      ]);
      continue;
    }
    if (f.type === 'checkbox') {
      out[f.id] = f.defaultValue !== undefined ? f.defaultValue : '';
      continue;
    }
    const id = f.id.toLowerCase();

    if (id.includes('pan') && !id.includes('panch') && !id.includes('panchayat')) {
      out[f.id] = 'ABCDE1234F';
      continue;
    }

    if (id.includes('aadhaar')) {
      out[f.id] = '000011112222';
      continue;
    }

    if (id.includes('ration_card_no')) {
      out[f.id] = '123456789012';
      continue;
    }

    if (id.includes('pmjay_card_no')) {
      out[f.id] = 'PMJAY-TEST-001';
      continue;
    }

    if (f.type === 'radio_checkbox') {
      if (Array.isArray(f.options) && f.options.length > 0) {
        out[f.id] = f.options[0];
        continue;
      }
    }

    if (f.type === 'select') {
      if (f.optionsSource) {
        const dynamicOpts = resolveDynamicSelectOptions(f, out);
        if (dynamicOpts.length > 0) {
          out[f.id] = pick(dynamicOpts);
          continue;
        }
      }
      if (Array.isArray(f.options) && f.options.length > 0) {
        out[f.id] = pick(f.options);
        continue;
      }
    }

    if (f.type === 'date' || id.includes('date')) {
      if (id === 'birth_date') out[f.id] = pick(BIRTH_DATES);
      else if (id === 'staying_since_date') out[f.id] = '2004-06-01';
      else out[f.id] = today;
      continue;
    }

    if (f.type === 'tel' || id.includes('mobile') || id.includes('phone')) {
      out[f.id] = pick(FAKE_MOBILES);
      continue;
    }

    if (id === 'email' || id.includes('email')) {
      out[f.id] = 'test.advocate@example.com';
      continue;
    }

    if (id === 'mother_name') {
      out[f.id] = pick(MOTHER_NAMES);
      continue;
    }

    if (id === 'father_name' || id.endsWith('_father_name')) {
      out[f.id] = pick(FATHER_NAMES);
      continue;
    }

    if (id === 'name' || id.endsWith('_name')) {
      out[f.id] = pick(NAMES);
      continue;
    }

    if (id.includes('address') || f.type === 'textarea') {
      out[f.id] = pick(ADDRESSES);
      continue;
    }

    if (f.type === 'number' || id === 'age' || id.endsWith('_age')) {
      if (id.includes('pincode')) out[f.id] = '388235';
      else if (id.includes('age')) out[f.id] = String(22 + Math.floor(Math.random() * 20));
      else if (id.includes('member')) out[f.id] = '4';
      else if (id.includes('year')) out[f.id] = '20';
      else out[f.id] = '120000';
      continue;
    }

    if (id === 'place' || id.endsWith('_place')) {
      out[f.id] = pick(PLACES);
      continue;
    }

    const cleanedExample = String(f.example || f.placeholder || '')
      .replace(/^(?:દા\.ત\.|ઉદા\.|ઉદાહરણ:)\s*/u, '')
      .replace(/\s*\(વૈકલ્પિક\)\s*$/u, '')
      .trim();

    if (
      cleanedExample &&
      cleanedExample !== 'પસંદ કરો' &&
      cleanedExample !== 'તારીખ પસંદ કરો' &&
      !cleanedExample.includes('9XXXXXXXXX')
    ) {
      // If example contains slash-separated alternatives like "ભાઈ / પિતા / પુત્ર", pick one cleanly
      if (cleanedExample.includes(' / ') && !id.includes('reason') && !id.includes('details')) {
        out[f.id] = pick(cleanedExample.split(' / ').map((s) => s.trim()).filter(Boolean));
      } else {
        out[f.id] = cleanedExample;
      }
      continue;
    }

    out[f.id] = 'નમૂનાની વિગત';
  }

  return out;
}
