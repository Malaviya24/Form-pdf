-- Migration 0010: Restore exact government-approved official PDF format ('overlay' mode)
-- across all 28 official government forms while preserving Form 3 (samle.pdf) html_flow template.

UPDATE forms
SET render_mode = 'overlay',
    updated_at = datetime('now')
WHERE id != 'form-3' AND status = 'published';

UPDATE form_versions
SET render_mode = 'overlay'
WHERE form_id != 'form-3';

UPDATE forms
SET pdf_sha256 = 'd256c9593259473538d779fe4183b86fc7415bb738090f096939850b95a3cc6c',
    pdf_size_bytes = 129033,
    updated_at = datetime('now')
WHERE id = 'form-3';

UPDATE form_versions
SET pdf_sha256 = 'd256c9593259473538d779fe4183b86fc7415bb738090f096939850b95a3cc6c'
WHERE id = 'form-3-v1';
