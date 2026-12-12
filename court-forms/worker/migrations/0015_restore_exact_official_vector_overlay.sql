-- Migration 0015: Restore exact government-approved official PDF layout ('overlay' mode)
-- across all 29 published forms so PDF generation uses exact official blank PDFs
-- (straightened, A4-normalized, and minor-black toned) paired with server-side
-- HarfBuzz vector overlay rendering (/render-overlay-pdf).

UPDATE forms
SET render_mode = 'overlay',
    updated_at = datetime('now')
WHERE status = 'published';

UPDATE form_versions
SET render_mode = 'overlay'
WHERE form_id IN (SELECT id FROM forms WHERE status = 'published');
