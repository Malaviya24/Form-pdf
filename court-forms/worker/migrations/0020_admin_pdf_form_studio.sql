-- Migration 0020: Admin PDF Form Studio (Dynamic DB/R2 HTML Forms + Review Gate + Version Snapshots)
-- Migration numbering:
--   0017 = Task C (Admin-managed form filters, many-to-many + history/undo)
--   0018 = RESERVED for Task B (Admin Field Control — Show/Hide questions)
--   0019 = Category icons and soft color themes
--   0020 = This file (Admin PDF Form Studio)
--
-- Keeps all existing 60 live forms 100% untouched (dynamic_engine_version defaults to 0).
-- Private uploaded source PDFs are stored at R2 sources/{slug}/v{N}/source.pdf (admin-only stream).

PRAGMA foreign_keys = ON;

ALTER TABLE forms ADD COLUMN schema_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE forms ADD COLUMN source_pdf_r2_key TEXT NOT NULL DEFAULT '';
ALTER TABLE forms ADD COLUMN typo_notes TEXT NOT NULL DEFAULT '';
ALTER TABLE forms ADD COLUMN review_checks_json TEXT NOT NULL DEFAULT '{}';
ALTER TABLE forms ADD COLUMN dynamic_engine_version INTEGER NOT NULL DEFAULT 0;

ALTER TABLE form_versions ADD COLUMN schema_snapshot_json TEXT NOT NULL DEFAULT '[]';
ALTER TABLE form_versions ADD COLUMN source_pdf_r2_key TEXT NOT NULL DEFAULT '';
ALTER TABLE form_versions ADD COLUMN typo_notes TEXT NOT NULL DEFAULT '';
ALTER TABLE form_versions ADD COLUMN review_checks_json TEXT NOT NULL DEFAULT '{}';
ALTER TABLE form_versions ADD COLUMN dynamic_engine_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE form_versions ADD COLUMN status_at_snapshot TEXT NOT NULL DEFAULT 'draft';

CREATE INDEX IF NOT EXISTS idx_forms_dynamic_status ON forms(dynamic_engine_version, status);
