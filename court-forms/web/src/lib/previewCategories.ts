import { getApprovedForms } from '../../forms/registry.js';
import type { Category, FormItem } from '../types';

export interface PreviewCategoryDef {
  slug: string;
  name_en: string;
  name_gu: string;
  icon_name: string;
  sort_order: number;
}

type RegistryFormMeta = {
  id: string;
  formNumber?: number;
  title: string;
  titleEn: string;
  updatedAt?: string;
  replacesSlugs?: string[];
  officialSourceLabel?: string;
  officialSourceUrl?: string;
};

export const IS_PREVIEW_BUILD = import.meta.env.VITE_IS_PREVIEW === 'true';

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
    name_gu: 'ગ્રામ પંચાયત દાખલા',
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
  'mamlatdar-revenue': {
    slug: 'mamlatdar-revenue',
    name_en: 'Revenue',
    name_gu: 'રેવન્યુ',
    icon_name: 'folder',
    sort_order: 2,
  },
  'govt-aid-and-relief-fund': {
    slug: 'govt-aid-and-relief-fund',
    name_en: 'Govt Aid & Relief Fund',
    name_gu: 'સરકારી સહાય અને રાહતફંડ',
    icon_name: 'folder',
    sort_order: 1,
  },
  'court-forms': {
    slug: 'court-forms',
    name_en: 'Court Forms',
    name_gu: 'કોર્ટ ફોર્મ્સ',
    icon_name: 'folder',
    sort_order: 5,
  },
  'court-general': {
    slug: 'court-general',
    name_en: 'General',
    name_gu: 'જનરલ',
    icon_name: 'folder',
    sort_order: 1,
  },
  'court-criminal': {
    slug: 'court-criminal',
    name_en: 'Criminal',
    name_gu: 'ક્રિમિનલ',
    icon_name: 'folder',
    sort_order: 3,
  },
  'court-civil': {
    slug: 'court-civil',
    name_en: 'Civil',
    name_gu: 'સિવિલ',
    icon_name: 'folder',
    sort_order: 2,
  },
  'court-family': {
    slug: 'court-family',
    name_en: 'Family Court',
    name_gu: 'ફેમીલી અદાલત',
    icon_name: 'folder',
    sort_order: 9,
  },
  'rti-general': {
    slug: 'rti-general',
    name_en: 'RTI General',
    name_gu: '(૧૦) જનરલ',
    icon_name: 'folder',
    sort_order: 10,
  },
  'travel-and-voucher': {
    slug: 'travel-and-voucher',
    name_en: 'Travel & Vouchers',
    name_gu: 'મુસાફરી અને વાઉચર',
    icon_name: 'folder',
    sort_order: 2,
  },
  'rti-maahiti': {
    slug: 'rti-maahiti',
    name_en: 'RTI / Right to Information',
    name_gu: 'RTI / માહિતી અધિકાર',
    icon_name: 'folder',
    sort_order: 9,
  },
  'electricity-mgvcl': {
    slug: 'electricity-mgvcl',
    name_en: 'Electricity / MGVCL',
    name_gu: 'વીજળી / MGVCL',
    icon_name: 'folder',
    sort_order: 10,
  },
  // Existing D1 categories reused directly:
  janseva: {
    slug: 'janseva',
    name_en: 'Jan Seva',
    name_gu: 'જનસેવા',
    icon_name: 'support_agent',
    sort_order: 6,
  },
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
  // RTI / Right to Information -> General child folder
  'rti-application-form-k': 'rti-general',

  // Marriage Registration (existing D1 category)
  'marriage-list-forwarding-app': 'marriage-registration',
  'marriage-registration-list-mem': 'marriage-registration',

  // Court Forms (new filter)
  'closing-pursis-court': 'court-forms',
  'delayed-birth-registration-court-app': 'court-forms',
  'delayed-death-registration-court-app': 'court-forms',
  'exhibit-marking-application': 'court-forms',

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
  'gp-encroachment-notice-sec-105': 'panchayat',

  // Gram Panchayat Certificates (new filter matching gujaratforms.com)
  'avak-ange-javab-panchnamu': 'gp-dakhla',
  'gp-income-certificate-talati': 'gp-dakhla',
  'gp-pedhinamu-panchrojkam': 'gp-dakhla',
  'gp-same-person-certificate-talati': 'gp-dakhla',

  // Revenue / e-Dhara (new filter matching gujaratforms.com)
  'edhara-varsai-entry-application': 'revenue-edhara',
  'edhara-deceased-name-deletion': 'revenue-edhara',
  'edhara-right-release-minor-major': 'revenue-edhara',

  // Electricity / MGVCL
  'mgvcl-electric-pole-shifting-app': 'electricity-mgvcl',

  // Jan Seva (Birth Record Correction)
  'anand-birth-record-correction-app': 'janseva',

  // Panchayat / District Panchayat Agriculture Branch
  'pak-sangrah-structure-sahay-darkhast': 'panchayat',

  // Jan Seva (School General Register Correction)
  'school-gr-correction-application': 'janseva',

  // Jan Seva (Police Station NOC)
  'police-station-noc-application': 'janseva',

  // Jan Seva (Permanent Fireworks Sale License)
  'fireworks-permanent-license-app': 'janseva',

  // Jan Seva -> Schemes -> Travel & Vouchers
  'gsrtc-wedding-bus-concession-app': 'travel-and-voucher',

  // Jan Seva (Temporary Fireworks Sale License)
  'firecrackers-temporary-license-app': 'janseva',

  // Jan Seva -> Schemes -> Travel & Vouchers
  'general-transaction-voucher': 'travel-and-voucher',

  // Jan Seva (CM Relief Fund Medical Aid)
  'cm-relief-fund-medical-aid-app': 'janseva',

  // Jan Seva (Hit & Run Motor Accident Compensation)
  'hit-and-run-compensation-app': 'janseva',

  // Jan Seva (Farmer Accidental Insurance Scheme)
  'khedut-aksamat-vima-sahay': 'janseva',

  // Jan Seva (Wood Charcoal Making Permission)
  'kolso-banavani-parvangi-arji': 'janseva',

  // Mamlatdar Office -> Revenue (SHCIL e-Stamping Form 3)
  'e-stamping-application-form-3': 'mamlatdar-revenue',

  // Jan Seva -> Schemes -> Govt Aid & Relief Fund (Vahli Dikri Yojana)
  'vahli-dikri-yojana-app': 'govt-aid-and-relief-fund',

  // Court Forms -> Criminal (#69-#79)
  'court-certified-copy-application': 'court-criminal',
  'court-common-application-pursis': 'court-criminal',
  'court-take-case-on-board-app': 'court-criminal',
  'court-mudat-adjournment-app': 'court-criminal',
  'court-document-permission-app': 'court-criminal',
  'court-transfer-pursis': 'court-criminal',
  'court-warrant-cancellation-app': 'court-criminal',
  'maintenance-recovery-pahoch': 'court-criminal',
  'accused-exemption-bnss-app': 'court-criminal',
  'jail-legal-interview-app': 'court-criminal',
  'jail-vakalatnama-signature-return-app': 'court-criminal',
  'accused-no-passport-affidavit-bnss-333': 'court-criminal',
  'surety-address-pursis-bnss-486': 'court-criminal',
  'surety-accused-no-passport-pursis': 'court-criminal',
  'warrant-cancellation-bnss-72-app': 'court-criminal',
  'bail-order-certified-copy-app': 'court-criminal',
  'bail-operative-order-by-hand-app': 'court-criminal',
  'special-bailiff-summons-service-app': 'court-criminal',
  'warrant-case-discharge-bnss-262-app': 'court-criminal',
  'summons-case-discharge-bnss-274-app': 'court-criminal',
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

export function buildPreviewFormItems(existingForms: FormItem[]): FormItem[] {
  if (!IS_PREVIEW_BUILD) return [];
  const knownSlugs = new Set<string>();
  for (const item of existingForms) knownSlugs.add(item.slug);
  const approved = (getApprovedForms() as RegistryFormMeta[])
    .filter((f) => {
      if (knownSlugs.has(f.id)) return false;
      if (Array.isArray(f.replacesSlugs) && f.replacesSlugs.some((s) => knownSlugs.has(s))) return false;
      return true;
    })
    .sort((a, b) => (a.formNumber ?? 999) - (b.formNumber ?? 999));

  return approved.map((f) => {
    const catDef = resolvePreviewCategory(f.id);
    return {
      id: `preview-${f.id}`,
      slug: f.id,
      category_id: `preview-cat-${catDef.slug}`,
      category_slug: catDef.slug,
      category_name_en: catDef.name_en,
      category_name_gu: catDef.name_gu,
      title_en: f.titleEn,
      title_gu: f.title,
      summary_en: f.officialSourceLabel || f.titleEn,
      summary_gu: f.officialSourceLabel || f.title,
      required_docs_json: '[]',
      official_form_code: f.formNumber ? `NEW-${f.formNumber}` : 'PREVIEW',
      issuing_authority: '',
      source_url: f.officialSourceUrl || '',
      verified_at: f.updatedAt || null,
      current_version: 1,
      pdf_r2_key: '',
      render_mode: 'html_flow',
      pdf_sha256: '',
      pdf_size_bytes: 0,
      page_count: 1,
      page_meta_json: '[]',
      has_photo_box: 0,
      is_trending: 0,
      is_new: 1,
      is_upcoming: 0,
      status: 'published',
      download_count: 0,
      updated_at: f.updatedAt || '',
    };
  });
}

export function filterPreviewForms(items: FormItem[], query: string, cat: string): FormItem[] {
  const needle = query.trim().toLowerCase();
  return items.filter((item) => {
    if (cat !== 'all' && item.category_slug !== cat) return false;
    if (!needle) return true;
    return (
      item.title_gu.toLowerCase().includes(needle) ||
      item.title_en.toLowerCase().includes(needle) ||
      item.slug.toLowerCase().includes(needle) ||
      item.official_form_code.toLowerCase().includes(needle)
    );
  });
}
