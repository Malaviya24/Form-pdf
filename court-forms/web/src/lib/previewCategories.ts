import type { Category } from '../types';

export interface PreviewCategoryDef {
  slug: string;
  name_en: string;
  name_gu: string;
  icon_name: string;
  sort_order: number;
}

/**
 * Category filters matching existing D1 categories + gujaratforms.com taxonomy
 * plus dedicated filters for Court Forms and RTI.
 */
export const PREVIEW_CATEGORY_DEFS: Record<string, PreviewCategoryDef> = {
  panchayat: {
    slug: 'panchayat',
    name_en: 'Panchayat',
    name_gu: 'પંચાયત',
    icon_name: 'folder',
    sort_order: 2,
  },
  'gp-dakhla': {
    slug: 'gp-dakhla',
    name_en: 'Gram Panchayat Certificates',
    name_gu: 'ગ્રા.પં. દાખલા',
    icon_name: 'folder',
    sort_order: 3,
  },
  'revenue-edhara': {
    slug: 'revenue-edhara',
    name_en: 'Revenue / e-Dhara',
    name_gu: 'રેવન્યુ',
    icon_name: 'folder',
    sort_order: 4,
  },
  'court-forms': {
    slug: 'court-forms',
    name_en: 'Court Forms',
    name_gu: 'કોર્ટ ફોર્મ્સ',
    icon_name: 'folder',
    sort_order: 5,
  },
  'rti-maahiti': {
    slug: 'rti-maahiti',
    name_en: 'RTI / Right to Information',
    name_gu: 'RTI / માહિતી અધિકાર',
    icon_name: 'folder',
    sort_order: 9,
  },
  // Existing D1 category reused directly:
  'marriage-registration': {
    slug: 'marriage-registration',
    name_en: 'Marriage Registration',
    name_gu: 'લગ્ન રજીસ્ટ્રેશન',
    icon_name: 'favorite',
    sort_order: 12,
  },
  // Fallback if a future form has no explicit mapping yet:
  'other-applications': {
    slug: 'other-applications',
    name_en: 'Other Applications',
    name_gu: 'અન્ય અરજી',
    icon_name: 'folder',
    sort_order: 99,
  },
};

export const FORM_CATEGORY_MAP: Record<string, string> = {
  // RTI / Right to Information
  'rti-application-form-k': 'rti-maahiti',

  // Marriage Registration (existing D1 category)
  'marriage-list-forwarding-app': 'marriage-registration',
  'marriage-registration-list-mem': 'marriage-registration',

  // Court Forms (new filter)
  'closing-pursis-court': 'court-forms',
  'exhibit-marking-application': 'court-forms',
  'exemption-adjournment-application': 'court-forms',

  // Panchayat (new filter matching gujaratforms.com)
  'gp-profession-tax-register-entry': 'panchayat',
  'gp-property-encumbrance-removal': 'panchayat',
  'gp-property-subdivision-ab': 'panchayat',
  'gp-property-name-change': 'panchayat',
  'gp-property-encumbrance-entry': 'panchayat',
  'gp-property-living-heirship': 'panchayat',
  'gp-na-construction-permission': 'panchayat',
  'gp-property-heirship': 'panchayat',
  'gp-property-assessment-registration': 'panchayat',
  'gp-assessment-name-change-partition': 'panchayat',

  // Gram Panchayat Certificates (new filter matching gujaratforms.com)
  'gp-income-certificate-talati': 'gp-dakhla',
  'gp-pedhinamu-panchrojkam': 'gp-dakhla',
  'gp-same-person-certificate-talati': 'gp-dakhla',

  // Revenue / e-Dhara (new filter matching gujaratforms.com)
  'edhara-varsai-entry-application': 'revenue-edhara',
  'edhara-deceased-name-deletion': 'revenue-edhara',
  'edhara-right-release-minor-major': 'revenue-edhara',
};

export function resolvePreviewCategory(slug: string): PreviewCategoryDef {
  const catSlug = FORM_CATEGORY_MAP[slug] || 'other-applications';
  return PREVIEW_CATEGORY_DEFS[catSlug] || PREVIEW_CATEGORY_DEFS['other-applications'];
}

export function mergeCategoriesWithPreviewExtras(
  d1Categories: Category[],
  extraCountsBySlug: Record<string, number>,
): Category[] {
  const bySlug = new Map<string, Category>();
  for (const c of d1Categories) {
    bySlug.set(c.slug, {
      ...c,
      form_count: (c.form_count ?? 0) + (extraCountsBySlug[c.slug] ?? 0),
    });
  }
  for (const [slug, count] of Object.entries(extraCountsBySlug)) {
    if (count <= 0 || bySlug.has(slug)) continue;
    const def = PREVIEW_CATEGORY_DEFS[slug] || PREVIEW_CATEGORY_DEFS['other-applications'];
    bySlug.set(slug, {
      id: `preview-cat-${def.slug}`,
      slug: def.slug,
      name_en: def.name_en,
      name_gu: def.name_gu,
      icon_name: def.icon_name,
      sort_order: def.sort_order,
      form_count: count,
    });
  }
  return Array.from(bySlug.values()).sort((a, b) => (a.sort_order ?? 99) - (b.sort_order ?? 99));
}
