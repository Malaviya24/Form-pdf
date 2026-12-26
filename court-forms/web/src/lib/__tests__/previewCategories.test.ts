import { describe, expect, it } from 'vitest';
import { getApprovedForms } from '../../../forms/registry.js';
import {
  FORM_CATEGORY_MAP,
  filterPreviewForms,
  mergeCategoriesWithPreviewExtras,
  resolvePreviewCategory,
} from '../previewCategories';
import type { FormItem } from '../../types';

describe('previewCategories', () => {
  it('maps every newly approved Batch 2 form (formNumber >= 28) to an explicit category filter', () => {
    const batch2 = getApprovedForms().filter((f) => (f.formNumber ?? 0) >= 28);
    expect(batch2.length).toBe(40);

    for (const f of batch2) {
      expect(FORM_CATEGORY_MAP[f.id], `Missing category mapping for ${f.id}`).toBeDefined();
      const def = resolvePreviewCategory(f.id);
      expect(def.slug).not.toBe('other-applications');
      expect(def.name_gu.length).toBeGreaterThan(0);
    }
  });

  it('merges counts into existing D1 categories and appends new filter categories cleanly', () => {
    const d1 = [
      { id: 'cat-1', slug: 'land-jamin', name_en: 'Land', name_gu: 'જમીન', icon_name: 'landscape', sort_order: 1, form_count: 1 },
      { id: 'cat-12', slug: 'marriage-registration', name_en: 'Marriage', name_gu: 'લગ્ન રજીસ્ટ્રેશન', icon_name: 'favorite', sort_order: 12, form_count: 2 },
    ];
    const merged = mergeCategoriesWithPreviewExtras(d1, {
      panchayat: 10,
      'gp-dakhla': 3,
      'revenue-edhara': 3,
      'court-forms': 3,
      'rti-maahiti': 1,
      'marriage-registration': 2,
    });

    expect(merged.find((c) => c.slug === 'marriage-registration')?.form_count).toBe(4);
    expect(merged.find((c) => c.slug === 'panchayat')?.name_gu).toBe('પંચાયત');
    expect(merged.find((c) => c.slug === 'panchayat')?.form_count).toBe(10);
    expect(merged.find((c) => c.slug === 'gp-dakhla')?.form_count).toBe(3);
    expect(merged.find((c) => c.slug === 'revenue-edhara')?.form_count).toBe(3);
    expect(merged.find((c) => c.slug === 'court-forms')?.form_count).toBe(3);
    expect(merged.find((c) => c.slug === 'rti-maahiti')?.form_count).toBe(1);
    expect(merged.length).toBe(7);
  });

  it('filters preview forms by category and search query across title/slug/code', () => {
    const sample = [
      {
        id: 'preview-gp-income-certificate-talati',
        slug: 'gp-income-certificate-talati',
        category_slug: 'gp-dakhla',
        title_gu: 'આવકનો દાખલો',
        title_en: 'Income Certificate',
        official_form_code: 'NEW-46',
      },
      {
        id: 'preview-closing-pursis-court',
        slug: 'closing-pursis-court',
        category_slug: 'court-forms',
        title_gu: 'ક્લોજીગ પુરસીસ',
        title_en: 'Closing Pursis',
        official_form_code: 'NEW-31',
      },
    ] as FormItem[];

    expect(filterPreviewForms(sample, '', 'all').length).toBe(2);
    expect(filterPreviewForms(sample, '', 'court-forms').map((f) => f.slug)).toEqual(['closing-pursis-court']);
    expect(filterPreviewForms(sample, 'new-46', 'all').map((f) => f.slug)).toEqual(['gp-income-certificate-talati']);
    expect(filterPreviewForms(sample, 'આવક', 'court-forms').length).toBe(0);
  });
});
