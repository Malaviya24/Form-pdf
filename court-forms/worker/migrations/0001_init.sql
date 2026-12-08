-- Court Forms D1 Initial Schema (Cloudflare SQLite)
-- Zero citizen PDFs or user-filled answers are stored on the server.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  mobile TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  token_version INTEGER NOT NULL DEFAULT 1,
  force_password_change INTEGER NOT NULL DEFAULT 0,
  failed_login_count INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_login_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_users_mobile ON users(mobile);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_gu TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'folder',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS forms (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  category_id TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_gu TEXT NOT NULL,
  summary_en TEXT NOT NULL DEFAULT '',
  summary_gu TEXT NOT NULL DEFAULT '',
  required_docs_json TEXT NOT NULL DEFAULT '[]',
  official_form_code TEXT NOT NULL DEFAULT '',
  issuing_authority TEXT NOT NULL DEFAULT '',
  source_url TEXT NOT NULL DEFAULT '',
  verified_at TEXT,
  current_version INTEGER NOT NULL DEFAULT 1,
  pdf_r2_key TEXT NOT NULL,
  pdf_sha256 TEXT NOT NULL DEFAULT '',
  pdf_size_bytes INTEGER NOT NULL DEFAULT 0,
  page_count INTEGER NOT NULL DEFAULT 1,
  page_meta_json TEXT NOT NULL DEFAULT '[]',
  has_photo_box INTEGER NOT NULL DEFAULT 0,
  is_trending INTEGER NOT NULL DEFAULT 0,
  is_new INTEGER NOT NULL DEFAULT 0,
  is_upcoming INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  download_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE INDEX IF NOT EXISTS idx_forms_status_cat ON forms(status, category_id);
CREATE INDEX IF NOT EXISTS idx_forms_downloads ON forms(status, download_count DESC);

CREATE TABLE IF NOT EXISTS form_versions (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  pdf_r2_key TEXT NOT NULL,
  pdf_sha256 TEXT NOT NULL DEFAULT '',
  fields_snapshot_json TEXT NOT NULL DEFAULT '[]',
  created_by_admin_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(form_id, version),
  FOREIGN KEY (form_id) REFERENCES forms(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS form_fields (
  id TEXT PRIMARY KEY,
  form_id TEXT NOT NULL,
  field_key TEXT NOT NULL,
  label_en TEXT NOT NULL,
  label_gu TEXT NOT NULL,
  field_type TEXT NOT NULL DEFAULT 'text',
  section_id TEXT NOT NULL DEFAULT 'applicant',
  section_en TEXT NOT NULL DEFAULT 'Applicant Details',
  section_gu TEXT NOT NULL DEFAULT 'અરજદારની વિગતો',
  is_required INTEGER NOT NULL DEFAULT 0,
  profile_binding TEXT,
  placeholder_en TEXT NOT NULL DEFAULT '',
  placeholder_gu TEXT NOT NULL DEFAULT '',
  options_json TEXT NOT NULL DEFAULT '[]',
  font_size_pt REAL NOT NULL DEFAULT 10.5,
  font_family TEXT NOT NULL DEFAULT 'auto',
  text_align TEXT NOT NULL DEFAULT 'left',
  line_height REAL NOT NULL DEFAULT 1.25,
  placements_json TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0,
  UNIQUE(form_id, field_key),
  FOREIGN KEY (form_id) REFERENCES forms(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_form_fields_form ON form_fields(form_id, sort_order);

CREATE TABLE IF NOT EXISTS tools (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  category_slug TEXT NOT NULL,
  title_en TEXT NOT NULL,
  title_gu TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_gu TEXT NOT NULL,
  config_json TEXT NOT NULL DEFAULT '{}',
  is_most_used INTEGER NOT NULL DEFAULT 0,
  is_enabled INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL DEFAULT 'Admin',
  password_hash TEXT NOT NULL DEFAULT '',
  password_salt TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'operator' CHECK (role IN ('super_admin', 'operator')),
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id TEXT PRIMARY KEY,
  admin_id TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  details_json TEXT NOT NULL DEFAULT '{}',
  ip_hash TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON admin_audit_logs(created_at DESC);

CREATE TABLE IF NOT EXISTS login_rate_limits (
  rate_key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_start TEXT NOT NULL DEFAULT (datetime('now')),
  locked_until TEXT
);
