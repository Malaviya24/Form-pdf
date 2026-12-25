import { describe, expect, it } from 'vitest';
import { forms } from '../../../forms/registry.js';
import schema from '../../../forms/kolso-banavani-parvangi-arji/schema.js';
import template from '../../../forms/kolso-banavani-parvangi-arji/template.js';
import {
  LAND_TYPE_GOVT,
  LAND_TYPE_PRIVATE,
  hasMultipleOwners,
  isGovtLand,
} from '../../../forms/kolso-banavani-parvangi-arji/logic.js';
import { resolvePreviewCategory } from '../previewCategories';

const BASE_DATA: Record<string, string> = {
  name: 'પટેલ રમેશભાઈ મગનભાઈ',
  applicant_address: 'મુ. પો. માધુપુર, તા. ગળતેશ્વર',
  mobile: '9825012345',
  district: 'ખેડા',
  taluka: 'ગળતેશ્વર',
  village: 'માધુપુર',
  survey_no: '125/1',
  area_hectare: '1.25.00',
  is_govt_land: LAND_TYPE_PRIVATE,
  has_multiple_owners: '',
};

describe('Form #66 — kolso-banavani-parvangi-arji', () => {
  it('is registered as approved #66 with inline radio/checkbox layout and mapped to janseva', () => {
    const entry = (forms as Record<string, any>)['kolso-banavani-parvangi-arji'];
    expect(entry).toBeDefined();
    expect(entry.formNumber).toBe(66);
    expect(entry.status).toBe('approved');
    expect(resolvePreviewCategory('kolso-banavani-parvangi-arji').slug).toBe('janseva');

    const byId = new Map<string, any>(schema.map((f: any) => [f.id, f]));
    expect(byId.get('is_govt_land')?.inlineField).toBe(true);
    expect(byId.get('is_govt_land')?.defaultValue).toBe(LAND_TYPE_PRIVATE);
    expect(byId.get('has_multiple_owners')?.inlineField).toBe(true);
    expect(byId.get('has_multiple_owners')?.defaultValue).toBe('');
  });

  it('renders 2 pages for single private owner (omits co-owner consent sheet)', () => {
    expect(isGovtLand(BASE_DATA)).toBe(false);
    expect(hasMultipleOwners(BASE_DATA)).toBe(false);
    const html = template(BASE_DATA);
    expect(html).not.toContain('સહકબ્જેદારોનું સંમતિપત્રક');
    expect(html).not.toContain('વિગેરે');
    expect(html).toContain('સહમતી પત્રક.');
    expect(html).toContain('----');
    expect(html).toContain('પ્રમાણપત્ર');
  });

  it('renders 3 pages when multiple owners & govt land are selected', () => {
    const multi = {
      ...BASE_DATA,
      is_govt_land: LAND_TYPE_GOVT,
      has_multiple_owners: 'હા',
    };
    const html = template(multi);
    expect(html).toContain('સંમતિ પત્રક સામેલ છે');
    expect(html).toContain('પ્રકરણે સામેલ છે');
    expect(html).toContain('સહકબ્જેદારોનું સંમતિપત્રક');
    expect(html).toContain('વિગેરે');
  });

  it('escapes HTML safely and leaves no undefined/null on empty input', () => {
    const empty = template({});
    expect(empty).toContain('નાયબ વન સંરક્ષકશ્રી');
    expect(empty).not.toContain('undefined');
    expect(empty).not.toContain('null');

    const xss = template({ ...BASE_DATA, name: '<script>alert(1)</script>' });
    expect(xss).not.toContain('<script>');
    expect(xss).toContain('&lt;script&gt;');
  });
});
