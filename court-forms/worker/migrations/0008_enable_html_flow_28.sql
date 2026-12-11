-- Migration 0008: Enable HTML/Chromium Flow Template rendering across all 28 official forms
UPDATE forms
SET render_mode = 'html_flow',
    template_r2_key = 'templates/' || slug || '/v' || current_version || '/template.html',
    updated_at = datetime('now')
WHERE status = 'published';

UPDATE form_versions
SET render_mode = 'html_flow',
    template_r2_key = (
      SELECT 'templates/' || forms.slug || '/v' || form_versions.version || '/template.html'
      FROM forms WHERE forms.id = form_versions.form_id
    );
