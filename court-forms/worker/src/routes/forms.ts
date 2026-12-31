import { Hono } from 'hono';
import type { Env } from '../types';
import { compileFlowHtml } from '../lib/flowTemplate';
import { validateFieldValuesConstraints } from '../lib/fieldConstraints';
import { dedupeFormValues } from '../lib/textDedupe';
import { collectSubtreeIds, computeNestedFolderStats, normalizeParentId, NO_CACHE_HEADERS } from '../lib/categoryFilters';
import { buildSafeInstrClause, rankAndFilterForms } from '../lib/search';

export const formsRoutes = new Hono<{ Bindings: Env }>();

formsRoutes.get('/categories', async (c) => {
  const { results: catRows } = await c.env.DB.prepare(
    `SELECT c.id, c.slug, c.name_en, c.name_gu, c.icon_name, COALESCE(c.color_key, 'orange') AS color_key,
            c.parent_id, c.sort_order, c.is_active
     FROM categories c
     WHERE c.is_active = 1 AND c.deleted_at IS NULL
     ORDER BY c.sort_order ASC, c.name_gu ASC`,
  ).all<{
    id: string;
    slug: string;
    name_en: string;
    name_gu: string;
    icon_name: string;
    color_key: string;
    parent_id: string | null;
    sort_order: number;
    is_active: number;
  }>();

  const { results: linkRows } = await c.env.DB.prepare(
    `SELECT fc.category_id, f.slug AS form_slug
     FROM form_categories fc
     JOIN forms f ON f.slug = fc.form_slug AND f.status = 'published'
     JOIN categories c ON c.id = fc.category_id AND c.is_active = 1 AND c.deleted_at IS NULL`,
  ).all<{ category_id: string; form_slug: string }>();

  const directSlugsByCat = new Map<string, Set<string>>();
  for (const row of linkRows) {
    const s = directSlugsByCat.get(row.category_id) ?? new Set<string>();
    s.add(row.form_slug);
    directSlugsByCat.set(row.category_id, s);
  }

  const stats = computeNestedFolderStats(catRows, directSlugsByCat, true);
  const categories = catRows.map((row) => {
    const st = stats.get(row.id);
    return {
      ...row,
      parent_id: normalizeParentId(row.parent_id),
      direct_form_count: st?.direct_form_count ?? 0,
      form_count: st?.total_form_count ?? 0,
      child_folder_count: st?.child_folder_count ?? 0,
    };
  });

  return c.json({ categories }, 200, NO_CACHE_HEADERS);
});

formsRoutes.get('/stats', async (c) => {
  const row = await c.env.DB.prepare(
    `SELECT
       (SELECT COUNT(*) FROM forms WHERE status = 'published') AS available_forms,
       (SELECT COALESCE(SUM(download_count), 0) FROM forms WHERE status = 'published') AS pdfs_generated,
       (SELECT COUNT(*) FROM users WHERE is_active = 1) AS registered_users`,
  ).first();
  return c.json({ stats: row }, 200, NO_CACHE_HEADERS);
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
    const qClause = buildSafeInstrClause(['title_en', 'title_gu', 'description_en', 'description_gu'], q, 'all');
    if (qClause) {
      clauses.push(qClause.sql);
      binds.push(...qClause.binds);
    }
  }

  const sql = `SELECT * FROM tools WHERE ${clauses.join(' AND ')} ORDER BY sort_order ASC`;
  const { results } = await c.env.DB.prepare(sql).bind(...binds).all();
  return c.json({ tools: results });
});

formsRoutes.get('/forms', async (c) => {
  const q = (c.req.query('q') ?? '').trim().toLowerCase();
  const category = (c.req.query('category') ?? '').trim();
  const includeSubfolders = c.req.query('include_subfolders') === '1' || c.req.query('include_subfolders') === 'true';
  const filter = (c.req.query('filter') ?? '').trim(); // most_downloaded | trending | upcoming
  const limit = Math.min(Math.max(Number(c.req.query('limit') ?? 20), 1), 100);
  const offset = Math.max(Number(c.req.query('offset') ?? 0), 0);

  const clauses = ["f.status = 'published'"];
  const binds: unknown[] = [];

  if (category && category !== 'all') {
    if (includeSubfolders) {
      const { results: allCats } = await c.env.DB.prepare(
        'SELECT id, slug, parent_id, is_active, deleted_at FROM categories WHERE is_active = 1 AND deleted_at IS NULL',
      ).all<{ id: string; slug: string; parent_id: string | null; is_active: number; deleted_at: string | null }>();
      const root = allCats.find((row) => row.slug === category);
      if (!root) {
        return c.json({ forms: [], total: 0, limit, offset }, 200, NO_CACHE_HEADERS);
      }
      const subtreeIds = Array.from(collectSubtreeIds(allCats, root.id, true));
      const placeholders = subtreeIds.map(() => '?').join(',');
      clauses.push(
        `EXISTS (
           SELECT 1 FROM form_categories fc
           WHERE fc.form_slug = f.slug
             AND fc.category_id IN (${placeholders})
         )`,
      );
      binds.push(...subtreeIds);
    } else {
      clauses.push(
        `EXISTS (
           SELECT 1 FROM form_categories fc
           JOIN categories fc_cat ON fc_cat.id = fc.category_id
           WHERE fc.form_slug = f.slug
             AND fc_cat.slug = ?
             AND fc_cat.is_active = 1
             AND fc_cat.deleted_at IS NULL
         )`,
      );
      binds.push(category);
    }
  }
  if (filter === 'trending') clauses.push('f.is_trending = 1');
  if (filter === 'upcoming') clauses.push('f.is_upcoming = 1');

  const qClause = q
    ? buildSafeInstrClause(
        ['f.title_en', 'f.title_gu', 'f.summary_en', 'f.summary_gu', 'f.slug', 'f.official_form_code'],
        q,
        'any',
      )
    : null;
  if (qClause) {
    clauses.push(qClause.sql);
    binds.push(...qClause.binds);
  }

  const orderBy = filter === 'most_downloaded' ? 'f.download_count DESC, f.is_new DESC' : 'f.is_new DESC, f.download_count DESC';
  const selectFields = `
    SELECT f.id, f.slug, f.category_id, f.title_en, f.title_gu, f.summary_en, f.summary_gu,
           f.required_docs_json, f.official_form_code, f.issuing_authority, f.source_url,
           f.verified_at, f.current_version, f.pdf_r2_key, f.render_mode, f.template_r2_key,
           f.pdf_sha256, f.pdf_size_bytes, f.page_count, f.page_meta_json, f.has_photo_box,
           f.is_trending, f.is_new, f.is_upcoming, f.status, f.download_count, f.updated_at,
           COALESCE(f.dynamic_engine_version, 0) AS dynamic_engine_version,
           COALESCE(c.slug, '') AS category_slug,
           COALESCE(c.name_en, '') AS category_name_en,
           COALESCE(c.name_gu, '') AS category_name_gu
    FROM forms f
    LEFT JOIN categories c ON c.id = f.category_id AND c.is_active = 1 AND c.deleted_at IS NULL
    WHERE ${clauses.join(' AND ')}`;

  if (qClause) {
    const candidateSql = `${selectFields} ORDER BY ${orderBy} LIMIT 300`;
    const { results: candidates } = await c.env.DB.prepare(candidateSql).bind(...binds).all<{
      slug: string;
      title_en: string;
      title_gu: string;
      summary_en: string;
      summary_gu: string;
      official_form_code: string;
      is_new: number;
      download_count: number;
    }>();
    const ranked = rankAndFilterForms(candidates, q, filter === 'most_downloaded');
    return c.json(
      {
        forms: ranked.slice(offset, offset + limit),
        total: ranked.length,
        limit,
        offset,
      },
      200,
      NO_CACHE_HEADERS,
    );
  }

  const countSql = `SELECT COUNT(DISTINCT f.id) AS total FROM forms f WHERE ${clauses.join(' AND ')}`;
  const listSql = `${selectFields} ORDER BY ${orderBy} LIMIT ? OFFSET ?`;

  const totalRow = await c.env.DB.prepare(countSql).bind(...binds).first<{ total: number }>();
  const { results } = await c.env.DB.prepare(listSql).bind(...binds, limit, offset).all();

  return c.json(
    {
      forms: results,
      total: totalRow?.total ?? 0,
      limit,
      offset,
    },
    200,
    NO_CACHE_HEADERS,
  );
});

formsRoutes.get('/forms/:slug', async (c) => {
  const slug = c.req.param('slug');
  const form = await c.env.DB.prepare(
    `SELECT f.id, f.slug, f.category_id, f.title_en, f.title_gu, f.summary_en, f.summary_gu,
            f.required_docs_json, f.official_form_code, f.issuing_authority, f.source_url,
            f.verified_at, f.current_version, f.pdf_r2_key, f.render_mode, f.template_r2_key,
            f.pdf_sha256, f.pdf_size_bytes, f.page_count, f.page_meta_json, f.has_photo_box,
            f.is_trending, f.is_new, f.is_upcoming, f.status, f.download_count, f.updated_at,
            COALESCE(f.dynamic_engine_version, 0) AS dynamic_engine_version,
            COALESCE(c.slug, '') AS category_slug,
            COALESCE(c.name_en, '') AS category_name_en,
            COALESCE(c.name_gu, '') AS category_name_gu
     FROM forms f
     LEFT JOIN categories c ON c.id = f.category_id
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

// Public runtime bundle for Admin Studio published dynamic HTML forms (never exposes private source_pdf_r2_key)
formsRoutes.get('/forms/:slug/dynamic-bundle', async (c) => {
  const slug = c.req.param('slug');
  const form = await c.env.DB.prepare(
    `SELECT f.id, f.slug, f.title_en, f.title_gu, f.summary_en, f.summary_gu,
            f.official_form_code, f.issuing_authority, f.source_url, f.verified_at,
            f.current_version, f.template_r2_key, f.page_count, f.has_photo_box,
            f.schema_json, f.dynamic_engine_version, f.status, f.updated_at,
            COALESCE(c.slug, '') AS category_slug,
            COALESCE(c.name_gu, '') AS category_name_gu,
            COALESCE(c.name_en, '') AS category_name_en
     FROM forms f
     LEFT JOIN categories c ON c.id = f.category_id
     WHERE f.slug = ? AND f.status = 'published' AND f.dynamic_engine_version = 1`,
  )
    .bind(slug)
    .first<{
      id: string;
      slug: string;
      title_en: string;
      title_gu: string;
      summary_en: string;
      summary_gu: string;
      official_form_code: string;
      issuing_authority: string;
      source_url: string;
      verified_at: string | null;
      current_version: number;
      template_r2_key: string;
      page_count: number;
      has_photo_box: number;
      schema_json: string;
      dynamic_engine_version: number;
      status: string;
      updated_at: string;
      category_slug: string;
      category_name_gu: string;
      category_name_en: string;
    }>();

  if (!form) return c.json({ error: 'Dynamic form not found' }, 404, NO_CACHE_HEADERS);

  let templateHtml = '';
  if (form.template_r2_key) {
    const obj = await c.env.PDF_BUCKET.get(form.template_r2_key);
    if (obj) templateHtml = await obj.text();
  }
  if (!templateHtml) return c.json({ error: 'Dynamic template missing in storage' }, 404, NO_CACHE_HEADERS);

  let schema: unknown[] = [];
  try {
    const parsed = JSON.parse(form.schema_json || '[]');
    if (Array.isArray(parsed)) schema = parsed;
  } catch {
    schema = [];
  }

  return c.json(
    {
      form: {
        id: form.slug,
        dbId: form.id,
        title: form.title_gu || form.title_en,
        titleEn: form.title_en || form.title_gu,
        version: `${form.current_version}.0.0`,
        updatedAt: form.verified_at || form.updated_at || '',
        status: 'approved',
        officialSourceUrl: form.source_url || '',
        officialSourceLabel: form.issuing_authority || form.summary_en || '',
        pageCount: form.page_count,
        categorySlug: form.category_slug,
        categoryNameGu: form.category_name_gu,
        schema,
      },
      schema,
      template_html: templateHtml,
    },
    200,
    NO_CACHE_HEADERS,
  );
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

// Immutable versioned Word (.docx) Template delivery from R2
formsRoutes.get('/cdn/templates/:slug/:version/template.docx', async (c) => {
  const slug = c.req.param('slug');
  const version = c.req.param('version');
  if (!/^[a-z0-9-]+$/i.test(slug) || !/^v\d+$/i.test(version)) {
    return c.json({ error: 'Invalid DOCX template version path' }, 400);
  }
  const key = `templates/${slug}/${version}/template.docx`;
  const obj = await c.env.PDF_BUCKET.get(key);
  if (!obj) {
    return c.json({ error: `DOCX template not found in R2 at ${key}` }, 404);
  }
  const headers = new Headers();
  headers.set('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  headers.set('ETag', obj.httpEtag);
  return new Response(obj.body, { status: 200, headers });
});

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  const chunk = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

type RendererForwardOptions = {
  db: Env['DB'];
  formId: string;
  slug: string;
  endpoint: string;
  token?: string;
  payload: Record<string, unknown>;
  renderModeHeader: 'docx_flow' | 'vector_overlay';
  errorPrefix: 'DOCX_RENDERER' | 'OVERLAY_RENDERER';
};

async function forwardToPdfRenderer(opts: RendererForwardOptions): Promise<Response> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opts.token) {
    headers.Authorization = `Bearer ${opts.token}`;
  }
  try {
    const renderResp = await fetch(opts.endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(opts.payload),
    });
    if (!renderResp.ok) {
      const errText = await renderResp.text().catch(() => '');
      return Response.json(
        {
          ok: false,
          fallback: 'overlay',
          code: `${opts.errorPrefix}_FAILED`,
          error: `Renderer returned HTTP ${renderResp.status}: ${errText.slice(0, 200)}`,
        },
        { status: 502 },
      );
    }

    const pdfBuf = await renderResp.arrayBuffer();
    const head = new Uint8Array(pdfBuf.slice(0, 5));
    if (String.fromCharCode(...head) !== '%PDF-') {
      return Response.json(
        { ok: false, fallback: 'overlay', code: 'INVALID_PDF_RESPONSE', error: 'Renderer did not return valid PDF bytes' },
        { status: 502 },
      );
    }

    await opts.db
      .prepare('UPDATE forms SET download_count = download_count + 1 WHERE id = ?')
      .bind(opts.formId)
      .run()
      .catch(() => undefined);

    return new Response(pdfBuf, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${opts.slug}-filled.pdf"`,
        'X-Render-Mode': opts.renderModeHeader,
        'X-Page-Count': renderResp.headers.get('X-Page-Count') || '1',
      },
    });
  } catch (err) {
    return Response.json(
      {
        ok: false,
        fallback: 'overlay',
        code: `${opts.errorPrefix}_UNREACHABLE`,
        error: (err as Error).message,
      },
      { status: 502 },
    );
  }
}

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
    'SELECT field_key, field_type, is_required, label_en, label_gu, profile_binding FROM form_fields WHERE form_id = ? ORDER BY sort_order ASC',
  )
    .bind(form.id)
    .all<{
      field_key: string;
      field_type: string;
      is_required: number;
      label_en: string;
      label_gu: string;
      profile_binding: string | null;
    }>();

  const rawValues = payload.values && typeof payload.values === 'object' ? payload.values : {};
  const validationError = validateFieldValuesConstraints(fields, rawValues);
  if (validationError) {
    return { error: validationError, status: 400 as const };
  }
  const values = dedupeFormValues(rawValues, fields);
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

  const formMeta = await c.env.DB.prepare(
    `SELECT id, slug, title_en, title_gu, current_version, has_photo_box, render_mode, template_r2_key, pdf_r2_key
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
      pdf_r2_key?: string;
    }>();

  if (!formMeta) return c.json({ error: 'Form not found' }, 404);

  // Branch A: Exact-format Word (.docx) -> LibreOffice Vector PDF microservice
  if (formMeta.render_mode === 'docx_flow') {
    if (!c.env.DOCX_RENDER_SERVICE_URL) {
      return c.json(
        {
          ok: false,
          fallback: 'overlay',
          code: 'DOCX_RENDERER_UNCONFIGURED',
          error: 'DOCX render microservice URL is not configured yet.',
        },
        503,
      );
    }

    const docxKey =
      formMeta.template_r2_key && formMeta.template_r2_key.endsWith('.docx')
        ? formMeta.template_r2_key
        : `templates/${formMeta.slug}/v${formMeta.current_version}/template.docx`;
    const docxObj = await c.env.PDF_BUCKET.get(docxKey);
    if (!docxObj) {
      return c.json(
        {
          ok: false,
          fallback: 'overlay',
          code: 'DOCX_TEMPLATE_MISSING',
          error: `DOCX template not found in R2 at ${docxKey}`,
        },
        404,
      );
    }

    const { results: formFields } = await c.env.DB.prepare(
      'SELECT field_key, field_type, label_en, label_gu, profile_binding FROM form_fields WHERE form_id = ? ORDER BY sort_order ASC',
    )
      .bind(formMeta.id)
      .all<{
        field_key: string;
        field_type: string;
        label_en: string;
        label_gu: string;
        profile_binding: string | null;
      }>();

    const submittedValues = body.values && typeof body.values === 'object' ? body.values : {};
    const validationError = validateFieldValuesConstraints(formFields, submittedValues);
    if (validationError) {
      return c.json({ ok: false, error: validationError }, 400);
    }
    const cleanedDocxValues = dedupeFormValues(submittedValues, formFields);
    const checkboxKeys = formFields.filter((f) => f.field_type === 'checkbox').map((f) => f.field_key);
    const docxB64 = arrayBufferToBase64(await docxObj.arrayBuffer());
    const baseUrl = c.env.DOCX_RENDER_SERVICE_URL.replace(/\/+$/, '');
    const endpoint = baseUrl.endsWith('/render-docx-pdf') ? baseUrl : `${baseUrl}/render-docx-pdf`;

    return forwardToPdfRenderer({
      db: c.env.DB,
      formId: formMeta.id,
      slug,
      endpoint,
      token: c.env.PDF_RENDER_SERVICE_TOKEN,
      payload: {
        slug: formMeta.slug,
        templateBase64: docxB64,
        values: cleanedDocxValues,
        checkboxKeys,
        photoDataUrl: formMeta.has_photo_box === 1 ? body.photoDataUrl ?? null : null,
      },
      renderModeHeader: 'docx_flow',
      errorPrefix: 'DOCX_RENDERER',
    });
  }

  // Branch B: Exact Official Government PDF format + Server Vector HarfBuzz Overlay
  if (formMeta.render_mode !== 'html_flow') {
    const svcUrl = c.env.DOCX_RENDER_SERVICE_URL || c.env.PDF_RENDER_SERVICE_URL;
    if (!svcUrl) {
      return c.json(
        {
          ok: false,
          fallback: 'overlay',
          code: 'OVERLAY_RENDERER_UNCONFIGURED',
          error: 'Server vector overlay renderer is not configured.',
        },
        503,
      );
    }

    const blankKey =
      formMeta.pdf_r2_key || `pdfs/${formMeta.slug}/v${formMeta.current_version}/blank.pdf`;
    const blankObj = await c.env.PDF_BUCKET.get(blankKey);
    if (!blankObj) {
      return c.json(
        {
          ok: false,
          fallback: 'overlay',
          code: 'BLANK_PDF_MISSING',
          error: `Blank PDF not found in R2 at ${blankKey}`,
        },
        404,
      );
    }

    const { results: formFields } = await c.env.DB.prepare(
      `SELECT field_key, field_type, label_en, label_gu, profile_binding, font_size_pt, text_align, line_height, placements_json
       FROM form_fields WHERE form_id = ? ORDER BY sort_order ASC`,
    )
      .bind(formMeta.id)
      .all<{
        field_key: string;
        field_type: string;
        label_en: string;
        label_gu: string;
        profile_binding: string | null;
        font_size_pt?: number;
        text_align?: string;
        line_height?: number;
        placements_json?: string;
      }>();

    const submittedValues = body.values && typeof body.values === 'object' ? body.values : {};
    const validationError = validateFieldValuesConstraints(formFields, submittedValues);
    if (validationError) {
      return c.json({ ok: false, error: validationError }, 400);
    }
    const cleanedValues = dedupeFormValues(submittedValues, formFields);
    const checkboxKeys = formFields.filter((f) => f.field_type === 'checkbox').map((f) => f.field_key);
    const blankB64 = arrayBufferToBase64(await blankObj.arrayBuffer());
    const baseUrl = svcUrl.replace(/\/+$/, '').replace(/\/(render-docx-pdf|render-html-pdf)$/, '');

    return forwardToPdfRenderer({
      db: c.env.DB,
      formId: formMeta.id,
      slug,
      endpoint: `${baseUrl}/render-overlay-pdf`,
      token: c.env.PDF_RENDER_SERVICE_TOKEN,
      payload: {
        slug: formMeta.slug,
        blankPdfBase64: blankB64,
        values: cleanedValues,
        fields: formFields,
        checkboxKeys,
        hasPhotoBox: formMeta.has_photo_box === 1,
        photoDataUrl: formMeta.has_photo_box === 1 ? body.photoDataUrl ?? null : null,
      },
      renderModeHeader: 'vector_overlay',
      errorPrefix: 'OVERLAY_RENDERER',
    });
  }

  // Branch B: HTML Flow compilation (or 400 if form is overlay)
  const res = await loadAndCompileFormHtml(c, slug, body);
  if ('error' in res) return c.json({ error: res.error }, res.status);

  let browserError: string | undefined;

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
          'X-Render-Mode': 'html_flow',
        },
      });
    }
    const errText = await cfResp.text().catch(() => '');
    browserError = `CF Browser Rendering HTTP ${cfResp.status}${errText ? `: ${errText.slice(0, 180)}` : ''}`;
  }

  // 2) External Chromium / Puppeteer microservice (if configured)
  if (c.env.PDF_RENDER_SERVICE_URL) {
    const baseSvc = c.env.PDF_RENDER_SERVICE_URL.replace(/\/+$/, '');
    const svcEndpoint =
      baseSvc.endsWith('/render-html-pdf') || baseSvc.endsWith('/pdf')
        ? baseSvc
        : `${baseSvc}/render-html-pdf`;
    const svcHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
    if (c.env.PDF_RENDER_SERVICE_TOKEN) {
      svcHeaders.Authorization = `Bearer ${c.env.PDF_RENDER_SERVICE_TOKEN}`;
    }
    const svcResp = await fetch(svcEndpoint, {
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
          'X-Render-Mode': 'html_flow',
        },
      });
    }
    const errText = await svcResp.text().catch(() => '');
    browserError = `PDF render service HTTP ${svcResp.status}${errText ? `: ${errText.slice(0, 180)}` : ''}`;
  }

  // 3) Graceful fallback: client compiles/renders locally via flowPdfClient + Browser Print
  return c.json(
    {
      ok: true,
      mode: 'client_flow',
      code: browserError ? 'BROWSER_RENDERING_FAILED' : 'BROWSER_RENDERING_UNCONFIGURED',
      browser_error: browserError ?? null,
      compiled_html: res.compiledHtml,
    },
    200,
  );
});
