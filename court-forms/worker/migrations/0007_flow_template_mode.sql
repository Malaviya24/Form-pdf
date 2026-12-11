-- Migration 0007: Support dual PDF rendering modes ('overlay' | 'html_flow' | 'docx_flow')
-- Keeps legacy overlay coordinate forms 100% functional while allowing clean HTML/Chromium flow templates.

ALTER TABLE forms ADD COLUMN render_mode TEXT NOT NULL DEFAULT 'overlay' CHECK (render_mode IN ('overlay', 'html_flow', 'docx_flow'));
ALTER TABLE forms ADD COLUMN template_r2_key TEXT NOT NULL DEFAULT '';

ALTER TABLE form_versions ADD COLUMN render_mode TEXT NOT NULL DEFAULT 'overlay';
ALTER TABLE form_versions ADD COLUMN template_r2_key TEXT NOT NULL DEFAULT '';
