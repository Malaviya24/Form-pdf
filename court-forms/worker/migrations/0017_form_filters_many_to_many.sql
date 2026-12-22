-- Task C: Admin-managed Form Filters / Categories (Many-to-Many + History/Undo)
-- Migration numbering: 0017 = Task C (this file); 0018 = RESERVED for Task B (Admin Field Control).

PRAGMA foreign_keys = ON;

-- Soft-delete column so deleting a filter NEVER breaks legacy forms.category_id FK or deletes forms
ALTER TABLE categories ADD COLUMN deleted_at TEXT;

CREATE TABLE IF NOT EXISTS form_categories (
  form_slug TEXT NOT NULL,
  category_id TEXT NOT NULL,
  added_by_admin_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (form_slug, category_id),
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_form_categories_cat ON form_categories(category_id);
CREATE INDEX IF NOT EXISTS idx_form_categories_slug ON form_categories(form_slug);

CREATE TABLE IF NOT EXISTS category_change_history (
  id TEXT PRIMARY KEY,
  admin_id TEXT NOT NULL,
  admin_email TEXT NOT NULL DEFAULT '',
  action TEXT NOT NULL CHECK (action IN ('CREATE', 'RENAME', 'REORDER', 'TOGGLE_ACTIVE', 'DELETE', 'ADD_FORM', 'REMOVE_FORM', 'UNDO')),
  target_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  before_json TEXT,
  after_json TEXT,
  undone_at TEXT,
  undone_by_admin_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_cat_history_created ON category_change_history(created_at DESC);

-- Backfill existing single-category assignments from forms table into form_categories
INSERT OR IGNORE INTO form_categories (form_slug, category_id, added_by_admin_id)
SELECT f.slug, f.category_id, 'migration-0017'
FROM forms f
WHERE f.category_id IS NOT NULL AND f.category_id != '';

-- Seed standard filters (including "કોર્ટ ફોર્મ" / Court Forms)
-- Note: empty filters (0 published forms) remain hidden from public /api/categories automatically.
INSERT OR IGNORE INTO categories (id, slug, name_en, name_gu, icon_name, sort_order, is_active) VALUES
  ('cat-panchayat', 'panchayat', 'Panchayat', 'પંચાયત', 'folder', 2, 1),
  ('cat-gp-dakhla', 'gp-dakhla', 'Gram Panchayat Certificates', 'ગ્રા.પં. દાખલા', 'folder', 3, 1),
  ('cat-revenue', 'revenue-edhara', 'Revenue / e-Dhara', 'રેવન્યુ', 'folder', 4, 1),
  ('cat-court', 'court-forms', 'Court Forms', 'કોર્ટ ફોર્મ', 'gavel', 5, 1),
  ('cat-rti', 'rti-maahiti', 'RTI / Right to Information', 'RTI / માહિતી અધિકાર', 'folder', 9, 1);
