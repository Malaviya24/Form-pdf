-- Ready-to-apply SQL to enable server-side Word (.docx) -> Vector PDF across all 29 forms
-- Prerequisite: deploy court-forms/pdf-renderer container and configure Cloudflare Worker/Pages
-- vars/secrets DOCX_RENDER_SERVICE_URL and PDF_RENDER_SERVICE_TOKEN.
-- Apply via: npx wrangler d1 execute court_forms_db --remote --file=../scripts/enable_docx_flow_29.sql

UPDATE forms
SET render_mode = 'docx_flow',
    template_r2_key = 'templates/' || slug || '/v1/template.docx',
    updated_at = datetime('now')
WHERE status = 'published';

UPDATE form_versions
SET render_mode = 'docx_flow',
    template_r2_key = 'templates/' || (SELECT slug FROM forms WHERE forms.id = form_versions.form_id) || '/v1/template.docx'
WHERE version = (SELECT current_version FROM forms WHERE forms.id = form_versions.form_id);
