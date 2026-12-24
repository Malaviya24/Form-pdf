import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { forms } from '../web/forms/registry.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = process.argv[2] || path.resolve(__dirname, '..', '..', 'court-forms-backups', 'seed_preview_registry_forms.sql');

// Mapping from Batch 2 form ID -> category ID (mirrors migration 0017)
const CAT_ID_BY_FORM = {
  // RTI / Right to Information
  'rti-application-form-k': 'cat-rti',
  // Marriage Registration (existing D1 cat-12)
  'marriage-list-forwarding-app': 'cat-12',
  'marriage-registration-list-mem': 'cat-12',
  // Court Forms ("કોર્ટ ફોર્મ")
  'closing-pursis-court': 'cat-court',
  'delayed-birth-registration-court-app': 'cat-court',
  'delayed-death-registration-court-app': 'cat-court',
  'exhibit-marking-application': 'cat-court',
  'exemption-adjournment-application': 'cat-court',
  // Panchayat
  'gp-profession-tax-register-entry': 'cat-panchayat',
  'gp-property-encumbrance-removal': 'cat-panchayat',
  'gp-property-subdivision-ab': 'cat-panchayat',
  'gp-property-name-change': 'cat-panchayat',
  'gp-property-encumbrance-entry': 'cat-panchayat',
  'gp-property-living-heirship': 'cat-panchayat',
  'gp-na-construction-permission': 'cat-panchayat',
  'gp-property-heirship': 'cat-panchayat',
  'gp-property-assessment-registration': 'cat-panchayat',
  'gp-assessment-name-change-partition': 'cat-panchayat',
  'gp-encroachment-notice-sec-105': 'cat-panchayat',
  // Gram Panchayat Certificates
  'gp-income-certificate-talati': 'cat-gp-dakhla',
  'gp-pedhinamu-panchrojkam': 'cat-gp-dakhla',
  'gp-same-person-certificate-talati': 'cat-gp-dakhla',
  // Revenue / e-Dhara
  'edhara-varsai-entry-application': 'cat-revenue',
  'edhara-deceased-name-deletion': 'cat-revenue',
  'edhara-right-release-minor-major': 'cat-revenue',
  // Electricity / MGVCL
  'mgvcl-electric-pole-shifting-app': 'cat-electricity',
  // Jan Seva (Birth Record Correction)
  'anand-birth-record-correction-app': 'cat-6',
  // Panchayat / Agriculture (Pak Sangrah)
  'pak-sangrah-structure-sahay-darkhast': 'cat-panchayat',
  // Jan Seva (School GR Correction, Police NOC & Fireworks License)
  'school-gr-correction-application': 'cat-6',
  'police-station-noc-application': 'cat-6',
  'fireworks-permanent-license-app': 'cat-6',
  // Jan Seva (GSRTC Wedding Bus Concession, Temporary Fireworks License & General Voucher)
  'gsrtc-wedding-bus-concession-app': 'cat-6',
  'firecrackers-temporary-license-app': 'cat-6',
  'general-transaction-voucher': 'cat-6',
  // Jan Seva (CM Relief Fund Medical Aid)
  'cm-relief-fund-medical-aid-app': 'cat-6',
};

// Many-to-many extra category links (form appears in BOTH Court Forms & Jan Seva subfolder)
const EXTRA_CAT_IDS_BY_FORM = {
  'delayed-birth-registration-court-app': ['cat-js-birth-school', 'cat-court'],
  'delayed-death-registration-court-app': ['cat-js-birth-school', 'cat-court'],
};

const sqlStr = (s) => `'${String(s ?? '').replace(/'/g, "''")}'`;

const lines = [
  '-- Preview-only seed generated from web/forms/registry.js (single source of truth).',
  '-- NEVER run this automatically on Production without explicit review.',
  '-- Draft forms in registry.js map to status="draft"; approved forms map to status="published".',
  '',
];

for (const f of Object.values(forms)) {
  // Only seed Batch 2 registry forms (>= 28); existing 1-27 forms are already in D1.
  if ((f.formNumber ?? 0) < 28) continue;

  const dbStatus = f.status === 'approved' ? 'published' : 'draft';
  const catId = CAT_ID_BY_FORM[f.id] || 'cat-6';
  const code = f.formNumber ? `NEW-${f.formNumber}` : 'REG';
  const summary = f.officialSourceLabel || f.titleEn || '';

  lines.push(
    `INSERT OR IGNORE INTO forms (id, slug, category_id, title_en, title_gu, summary_en, summary_gu, required_docs_json, official_form_code, issuing_authority, source_url, verified_at, current_version, pdf_r2_key, render_mode, pdf_sha256, pdf_size_bytes, page_count, page_meta_json, has_photo_box, is_trending, is_new, is_upcoming, status, download_count) VALUES (${[
      sqlStr(`reg-${f.id}`),
      sqlStr(f.id),
      sqlStr(catId),
      sqlStr(f.titleEn || f.id),
      sqlStr(f.title || f.titleEn || f.id),
      sqlStr(summary),
      sqlStr(summary),
      sqlStr('[]'),
      sqlStr(code),
      sqlStr(''),
      sqlStr(f.officialSourceUrl || ''),
      f.status === 'approved' ? sqlStr(f.updatedAt || '2026-12-22') : 'NULL',
      '1',
      sqlStr(`html-registry/${f.id}`),
      sqlStr('html_flow'),
      sqlStr(''),
      '0',
      '1',
      sqlStr('[]'),
      '0',
      '0',
      '1',
      '0',
      sqlStr(dbStatus),
      '0',
    ].join(', ')});`,
  );

  // Sync status directly from registry.js (never publish a draft!)
  lines.push(
    `UPDATE forms SET status = ${sqlStr(dbStatus)}, title_en = ${sqlStr(f.titleEn || f.id)}, title_gu = ${sqlStr(f.title || f.titleEn || f.id)} WHERE slug = ${sqlStr(f.id)};`,
  );

  if (CAT_ID_BY_FORM[f.id]) {
    lines.push(
      `INSERT OR IGNORE INTO form_categories (form_slug, category_id, added_by_admin_id) VALUES (${sqlStr(f.id)}, ${sqlStr(catId)}, 'preview-seed');`,
    );
  }
  for (const extraCatId of EXTRA_CAT_IDS_BY_FORM[f.id] || []) {
    lines.push(
      `INSERT OR IGNORE INTO form_categories (form_slug, category_id, added_by_admin_id) VALUES (${sqlStr(f.id)}, ${sqlStr(extraCatId)}, 'preview-seed');`,
    );
  }
}

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, `${lines.join('\n')}\n`, 'utf8');
const batch2Count = Object.values(forms).filter((f) => (f.formNumber ?? 0) >= 28).length;
const approvedCount = Object.values(forms).filter((f) => (f.formNumber ?? 0) >= 28 && f.status === 'approved').length;
console.log(`Generated ${outPath}: ${batch2Count} forms (${approvedCount} published, ${batch2Count - approvedCount} draft).`);
