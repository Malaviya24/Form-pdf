import { Hono } from 'hono';
import type { Env } from '../types';

export const formsRoutes = new Hono<{ Bindings: Env }>();

formsRoutes.get('/categories', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT c.*, COUNT(f.id) AS form_count
     FROM categories c
     LEFT JOIN forms f ON f.category_id = c.id AND f.status = 'published'
     WHERE c.is_active = 1
     GROUP BY c.id
     ORDER BY c.sort_order ASC`,
  ).all();
  return c.json({ categories: results });
});

formsRoutes.get('/stats', async (c) => {
  const row = await c.env.DB.prepare(
    `SELECT
       (SELECT COUNT(*) FROM forms WHERE status = 'published') AS available_forms,
       (SELECT COALESCE(SUM(download_count), 0) FROM forms WHERE status = 'published') AS pdfs_generated,
       (SELECT COUNT(*) FROM users WHERE is_active = 1) AS registered_users`,
  ).first();
  return c.json({ stats: row });
});

formsRoutes.get('/tools', async (c) => {
  const category = (c.req.query('category') ?? '').trim();
  const q = (c.req.query('q') ?? '').trim().toLowerCase();
  const mostUsed = c.req.query('most_used') === 'true';

  const clauses = ['is_enabled = 1'];
  const binds: unknown[] = [];
  if (category && category !== 'all') {
    clauses.push('category_slug = ?');
    binds.push(category);
  }
  if (mostUsed) {
    clauses.push('is_most_used = 1');
  }
  if (q) {
    clauses.push('(LOWER(title_en) LIKE ? OR LOWER(title_gu) LIKE ? OR LOWER(description_en) LIKE ? OR LOWER(description_gu) LIKE ?)');
    const like = `%${q}%`;
    binds.push(like, like, like, like);
  }

  const sql = `SELECT * FROM tools WHERE ${clauses.join(' AND ')} ORDER BY sort_order ASC`;
  const { results } = await c.env.DB.prepare(sql).bind(...binds).all();
  return c.json({ tools: results });
});

formsRoutes.get('/forms', async (c) => {
  const q = (c.req.query('q') ?? '').trim().toLowerCase();
  const category = (c.req.query('category') ?? '').trim();
  const filter = (c.req.query('filter') ?? '').trim(); // most_downloaded | trending | upcoming
  const limit = Math.min(Math.max(Number(c.req.query('limit') ?? 20), 1), 100);
  const offset = Math.max(Number(c.req.query('offset') ?? 0), 0);

  const clauses = ["f.status = 'published'"];
  const binds: unknown[] = [];

  if (category && category !== 'all') {
    clauses.push('c.slug = ?');
    binds.push(category);
  }
  if (filter === 'trending') clauses.push('f.is_trending = 1');
  if (filter === 'upcoming') clauses.push('f.is_upcoming = 1');
  if (q) {
    clauses.push(
      '(LOWER(f.title_en) LIKE ? OR LOWER(f.title_gu) LIKE ? OR LOWER(f.summary_en) LIKE ? OR LOWER(f.summary_gu) LIKE ? OR LOWER(f.slug) LIKE ? OR LOWER(f.official_form_code) LIKE ?)',
    );
    const like = `%${q}%`;
    binds.push(like, like, like, like, like, like);
  }

  const orderBy = filter === 'most_downloaded' ? 'f.download_count DESC, f.is_new DESC' : 'f.is_new DESC, f.download_count DESC';
  const countSql = `SELECT COUNT(*) AS total FROM forms f JOIN categories c ON c.id = f.category_id WHERE ${clauses.join(' AND ')}`;
  const listSql = `
    SELECT f.*, c.slug AS category_slug, c.name_en AS category_name_en, c.name_gu AS category_name_gu
    FROM forms f
    JOIN categories c ON c.id = f.category_id
    WHERE ${clauses.join(' AND ')}
    ORDER BY ${orderBy}
    LIMIT ? OFFSET ?`;

  const totalRow = await c.env.DB.prepare(countSql).bind(...binds).first<{ total: number }>();
  const { results } = await c.env.DB.prepare(listSql).bind(...binds, limit, offset).all();

  return c.json({
    forms: results,
    total: totalRow?.total ?? 0,
    limit,
    offset,
  });
});

formsRoutes.get('/forms/:slug', async (c) => {
  const slug = c.req.param('slug');
  const form = await c.env.DB.prepare(
    `SELECT f.*, c.slug AS category_slug, c.name_en AS category_name_en, c.name_gu AS category_name_gu
     FROM forms f
     JOIN categories c ON c.id = f.category_id
     WHERE f.slug = ? AND f.status = 'published'`,
  )
    .bind(slug)
    .first();

  if (!form) return c.json({ error: 'Form not found' }, 404);

  const { results: fields } = await c.env.DB.prepare(
    'SELECT * FROM form_fields WHERE form_id = ? ORDER BY sort_order ASC',
  )
    .bind((form as { id: string }).id)
    .all();

  return c.json({ form, fields });
});

formsRoutes.post('/forms/:slug/track-download', async (c) => {
  const slug = c.req.param('slug');
  await c.env.DB.prepare("UPDATE forms SET download_count = download_count + 1 WHERE slug = ? AND status = 'published'")
    .bind(slug)
    .run();
  return c.json({ ok: true });
});

// Immutable versioned blank PDF delivery from R2
formsRoutes.get('/cdn/pdfs/:slug/:version/blank.pdf', async (c) => {
  const slug = c.req.param('slug');
  const version = c.req.param('version');
  if (!/^[a-z0-9-]+$/i.test(slug) || !/^v\d+$/i.test(version)) {
    return c.json({ error: 'Invalid PDF version path' }, 400);
  }
  const key = `pdfs/${slug}/${version}/blank.pdf`;
  const obj = await c.env.PDF_BUCKET.get(key);
  if (!obj) {
    return c.json({ error: `Blank PDF not found in R2 at ${key}` }, 404);
  }

  const headers = new Headers();
  headers.set('Content-Type', 'application/pdf');
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('ETag', obj.httpEtag);
  return new Response(obj.body, { status: 200, headers });
});
