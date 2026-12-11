import { Hono } from 'hono';
import type { Env } from '../types';
import { compileFlowHtml } from '../lib/flowTemplate';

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

// Immutable versioned HTML Flow Template delivery from R2
formsRoutes.get('/cdn/templates/:slug/:version/template.html', async (c) => {
  const slug = c.req.param('slug');
  const version = c.req.param('version');
  if (!/^[a-z0-9-]+$/i.test(slug) || !/^v\d+$/i.test(version)) {
    return c.json({ error: 'Invalid template version path' }, 400);
  }
  const key = `templates/${slug}/${version}/template.html`;
  const obj = await c.env.PDF_BUCKET.get(key);
  if (!obj) {
    return c.json({ error: `Flow template not found in R2 at ${key}` }, 404);
  }
  const headers = new Headers();
  headers.set('Content-Type', 'text/html; charset=utf-8');
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('ETag', obj.httpEtag);
  return new Response(obj.body, { status: 200, headers });
});

async function loadAndCompileFormHtml(
  c: { env: Env },
  slug: string,
  payload: { values?: Record<string, string>; photoDataUrl?: string | null },
) {
  const form = await c.env.DB.prepare(
    `SELECT id, slug, title_en, title_gu, current_version, has_photo_box, render_mode, template_r2_key
     FROM forms WHERE slug = ? AND status = 'published'`,
  )
    .bind(slug)
    .first<{
      id: string;
      slug: string;
      title_en: string;
      title_gu: string;
      current_version: number;
      has_photo_box: number;
      render_mode?: string;
      template_r2_key?: string;
    }>();

  if (!form) return { error: 'Form not found', status: 404 as const };
  if (form.render_mode !== 'html_flow') {
    return { error: `Form "${slug}" uses overlay mode, not html_flow`, status: 400 as const };
  }

  const templateKey = form.template_r2_key || `templates/${form.slug}/v${form.current_version}/template.html`;
  const obj = await c.env.PDF_BUCKET.get(templateKey);
  if (!obj) {
    return { error: `Flow template missing in R2 at ${templateKey}`, status: 404 as const };
  }

  const { results: fields } = await c.env.DB.prepare(
    'SELECT field_key, field_type, is_required, label_en FROM form_fields WHERE form_id = ? ORDER BY sort_order ASC',
  )
    .bind(form.id)
    .all<{ field_key: string; field_type: string; is_required: number; label_en: string }>();

  const values = payload.values && typeof payload.values === 'object' ? payload.values : {};
  const templateHtml = await obj.text();
  const compiledHtml = compileFlowHtml({
    templateHtml,
    values,
    photoDataUrl: payload.photoDataUrl,
    hasPhotoBox: form.has_photo_box === 1,
    embedGoogleFonts: true,
  });

  return { form, fields, compiledHtml };
}

formsRoutes.post('/forms/:slug/render-html', async (c) => {
  const slug = c.req.param('slug');
  const body = (await c.req.json().catch(() => ({}))) as {
    values?: Record<string, string>;
    photoDataUrl?: string | null;
  };
  const res = await loadAndCompileFormHtml(c, slug, body);
  if ('error' in res) return c.json({ error: res.error }, res.status);
  return c.json({ ok: true, html: res.compiledHtml, field_count: res.fields.length });
});

formsRoutes.post('/forms/:slug/generate-pdf', async (c) => {
  const slug = c.req.param('slug');
  const body = (await c.req.json().catch(() => ({}))) as {
    values?: Record<string, string>;
    photoDataUrl?: string | null;
  };
  const res = await loadAndCompileFormHtml(c, slug, body);
  if ('error' in res) return c.json({ error: res.error }, res.status);

  // 1) Cloudflare Browser Rendering REST API (if configured)
  if (c.env.CF_ACCOUNT_ID && c.env.CF_BROWSER_API_TOKEN) {
    const cfResp = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${c.env.CF_ACCOUNT_ID}/browser-rendering/pdf`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${c.env.CF_BROWSER_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          html: res.compiledHtml,
          pdfOptions: {
            format: 'a4',
            printBackground: true,
            preferCSSPageSize: true,
          },
          gotoOptions: { waitUntil: 'networkidle0' },
        }),
      },
    );
    if (cfResp.ok) {
      await c.env.DB.prepare("UPDATE forms SET download_count = download_count + 1 WHERE id = ?")
        .bind(res.form.id)
        .run()
        .catch(() => undefined);
      const pdfBytes = await cfResp.arrayBuffer();
      return new Response(pdfBytes, {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${slug}-filled.pdf"`,
        },
      });
    }
  }

  // 2) External Chromium / Puppeteer microservice (if configured)
  if (c.env.PDF_RENDER_SERVICE_URL) {
    const svcHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
    if (c.env.PDF_RENDER_SERVICE_TOKEN) {
      svcHeaders.Authorization = `Bearer ${c.env.PDF_RENDER_SERVICE_TOKEN}`;
    }
    const svcResp = await fetch(c.env.PDF_RENDER_SERVICE_URL, {
      method: 'POST',
      headers: svcHeaders,
      body: JSON.stringify({ slug, html: res.compiledHtml }),
    });
    if (svcResp.ok) {
      await c.env.DB.prepare("UPDATE forms SET download_count = download_count + 1 WHERE id = ?")
        .bind(res.form.id)
        .run()
        .catch(() => undefined);
      return new Response(await svcResp.arrayBuffer(), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${slug}-filled.pdf"`,
        },
      });
    }
  }

  // 3) Graceful fallback: client compiles/renders locally via flowPdfClient + Browser Print
  return c.json(
    {
      ok: true,
      mode: 'client_flow',
      code: 'BROWSER_RENDERING_UNCONFIGURED',
      compiled_html: res.compiledHtml,
    },
    200,
  );
});
