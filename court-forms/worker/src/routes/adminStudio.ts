import { Hono } from 'hono';
import type { Context } from 'hono';
import type { Env } from '../types';
import {
  countTemplatePages,
  reviewChecksComplete,
  sanitizeDynamicTemplateHtml,
  serverAuditDynamicDraft,
  validateDynamicSchema,
} from '../lib/dynamicFormEngine';
import { generateAiDraftFromPdf } from '../lib/studioAiDraft';
import { NO_CACHE_HEADERS, safeJsonParse } from '../lib/categoryFilters';

export interface StudioAdminSession {
  adminId: string;
  email: string;
  role: 'super_admin' | 'operator';
}

type RequireAdminFn = (c: Context<{ Bindings: Env }>) => Promise<StudioAdminSession | Response>;
type AuditFn = (
  c: Context<{ Bindings: Env }>,
  admin: StudioAdminSession,
  action: string,
  targetType: string,
  targetId: string,
  details: Record<string, unknown>,
) => Promise<void>;

interface StudioFormRow {
  id: string;
  slug: string;
  category_id: string;
  title_en: string;
  title_gu: string;
  summary_en: string;
  summary_gu: string;
  official_form_code: string;
  issuing_authority: string;
  source_url: string;
  current_version: number;
  pdf_r2_key: string;
  render_mode: string;
  template_r2_key: string;
  source_pdf_r2_key: string;
  schema_json: string;
  typo_notes: string;
  review_checks_json: string;
  dynamic_engine_version: number;
  page_count: number;
  has_photo_box: number;
  status: string;
  verified_at: string | null;
  updated_at: string;
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,78}$/;

export function createAdminStudioRoutes(requireAdmin: RequireAdminFn, writeAuditLog: AuditFn) {
  const studio = new Hono<{ Bindings: Env }>();

  studio.get('/status', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const aiConfigured = Boolean(String(c.env.GEMINI_API_KEY || '').trim());
    return c.json(
      {
        ai_configured: aiConfigured,
        model: aiConfigured ? (c.env.GEMINI_MODEL || 'gemini-2.5-flash') : null,
      },
      200,
      NO_CACHE_HEADERS,
    );
  });

  studio.get('/forms', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const { results } = await c.env.DB.prepare(
      `SELECT f.id, f.slug, f.category_id, f.title_en, f.title_gu, f.official_form_code,
              f.current_version, f.page_count, f.has_photo_box, f.status,
              f.source_pdf_r2_key, f.template_r2_key, f.typo_notes, f.review_checks_json,
              f.dynamic_engine_version, f.verified_at, f.updated_at,
              COALESCE(cat.name_gu, '') AS category_name_gu,
              COALESCE(cat.slug, '') AS category_slug
       FROM forms f
       LEFT JOIN categories cat ON cat.id = f.category_id
       WHERE f.dynamic_engine_version = 1
       ORDER BY f.updated_at DESC`,
    ).all();
    return c.json({ forms: results }, 200, NO_CACHE_HEADERS);
  });

  studio.post('/forms', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const body = (await c.req.json().catch(() => null)) as {
      slug?: string;
      category_id?: string;
      title_gu?: string;
      title_en?: string;
      official_form_code?: string;
      summary_gu?: string;
      summary_en?: string;
      issuing_authority?: string;
      source_url?: string;
    } | null;

    if (!body?.slug || !body?.title_gu || !body?.category_id) {
      return c.json({ error: 'slug, title_gu, and category_id are required.' }, 400);
    }
    const slug = body.slug.toLowerCase().trim().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
    if (!SLUG_RE.test(slug)) {
      return c.json({ error: 'Invalid slug. Use lowercase letters, numbers, and hyphens (2–80 chars).' }, 400);
    }

    const exists = await c.env.DB.prepare('SELECT id FROM forms WHERE slug = ?').bind(slug).first();
    if (exists) {
      return c.json({ error: `A form with slug "${slug}" already exists.` }, 409);
    }

    const cat = await c.env.DB.prepare('SELECT id FROM categories WHERE id = ? AND deleted_at IS NULL')
      .bind(body.category_id)
      .first();
    if (!cat) return c.json({ error: 'Selected category does not exist.' }, 400);

    const id = `dyn-${crypto.randomUUID().slice(0, 8)}`;
    const templateKey = `templates/${slug}/v1/template.html`;
    await c.env.DB.batch([
      c.env.DB.prepare(
        `INSERT INTO forms
         (id, slug, category_id, title_en, title_gu, summary_en, summary_gu, official_form_code,
          issuing_authority, source_url, current_version, pdf_r2_key, render_mode, template_r2_key,
          schema_json, source_pdf_r2_key, typo_notes, review_checks_json, dynamic_engine_version,
          page_count, has_photo_box, is_new, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, '', 'html_flow', ?, '[]', '', '', '{}', 1, 1, 0, 1, 'draft')`,
      ).bind(
        id,
        slug,
        body.category_id,
        (body.title_en || body.title_gu).trim(),
        body.title_gu.trim(),
        (body.summary_en || '').trim(),
        (body.summary_gu || '').trim(),
        (body.official_form_code || '').trim(),
        (body.issuing_authority || '').trim(),
        (body.source_url || '').trim(),
        templateKey,
      ),
      c.env.DB.prepare(
        'INSERT OR IGNORE INTO form_categories (form_slug, category_id, added_by_admin_id) VALUES (?, ?, ?)',
      ).bind(slug, body.category_id, admin.adminId),
    ]);

    await writeAuditLog(c, admin, 'STUDIO_FORM_CREATED', 'form', id, { slug, category_id: body.category_id });
    return c.json({ ok: true, id, slug, status: 'draft' }, 201);
  });

  studio.get('/forms/:id', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const id = c.req.param('id');
    const form = await c.env.DB.prepare('SELECT * FROM forms WHERE id = ? AND dynamic_engine_version = 1')
      .bind(id)
      .first<StudioFormRow>();
    if (!form) return c.json({ error: 'Studio form not found' }, 404);

    const reviewChecks = safeJsonParse<Record<string, unknown>>(form.review_checks_json, {});
    const loadTplKey = String(reviewChecks.draft_template_r2_key || form.template_r2_key || '');
    let templateHtml = '';
    if (loadTplKey) {
      const obj = await c.env.PDF_BUCKET.get(loadTplKey);
      if (obj) templateHtml = await obj.text();
    }

    const { results: links } = await c.env.DB.prepare('SELECT category_id FROM form_categories WHERE form_slug = ?')
      .bind(form.slug)
      .all<{ category_id: string }>();

    const { results: versions } = await c.env.DB.prepare(
      `SELECT id, version, template_r2_key, source_pdf_r2_key, typo_notes, review_checks_json,
              status_at_snapshot, created_by_admin_id, created_at
       FROM form_versions WHERE form_id = ? ORDER BY version DESC LIMIT 30`,
    )
      .bind(id)
      .all();

    const schema = safeJsonParse<unknown[]>(form.schema_json, []);
    const audit = serverAuditDynamicDraft({
      templateHtml,
      schema,
      sourcePageCount: Number(reviewChecks.source_page_count || form.page_count || 0),
    });

    return c.json(
      {
        form,
        schema,
        template_html: templateHtml,
        review_checks: reviewChecks,
        category_ids: links.map((l) => l.category_id),
        versions,
        audit,
      },
      200,
      NO_CACHE_HEADERS,
    );
  });

  // Upload PRIVATE reference source PDF (never exposed publicly via /api/cdn!)
  studio.post('/forms/:id/upload-source', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const id = c.req.param('id');
    const form = await c.env.DB.prepare('SELECT id, slug, current_version, review_checks_json FROM forms WHERE id = ? AND dynamic_engine_version = 1')
      .bind(id)
      .first<StudioFormRow>();
    if (!form) return c.json({ error: 'Studio form not found' }, 404);

    const fd = await c.req.formData();
    const fileEntry = fd.get('pdf');
    const pageCountRaw = Number(fd.get('page_count') ?? 0);
    if (!fileEntry || typeof fileEntry === 'string') {
      return c.json({ error: 'Missing pdf file field.' }, 400);
    }
    const bytes = await (fileEntry as unknown as Blob).arrayBuffer();
    if (bytes.byteLength < 100 || bytes.byteLength > 25 * 1024 * 1024) {
      return c.json({ error: 'Source PDF must be between 100 bytes and 25 MB.' }, 400);
    }
    const head = new Uint8Array(bytes.slice(0, 5));
    if (String.fromCharCode(...head) !== '%PDF-') {
      return c.json({ error: 'Uploaded file is not a valid PDF.' }, 400);
    }

    const r2Key = `sources/${form.slug}/v${form.current_version}-${Date.now()}/source.pdf`;
    await c.env.PDF_BUCKET.put(r2Key, bytes, {
      httpMetadata: { contentType: 'application/pdf', cacheControl: 'private, no-store' },
    });

    const checks = safeJsonParse<Record<string, unknown>>(form.review_checks_json, {});
    const nextChecks = {
      ...checks,
      source_page_count: Number.isFinite(pageCountRaw) && pageCountRaw > 0 ? Math.round(pageCountRaw) : (checks.source_page_count || 0),
    };

    await c.env.DB.prepare(
      "UPDATE forms SET source_pdf_r2_key = ?, review_checks_json = ?, page_count = CASE WHEN ? > 0 THEN ? ELSE page_count END, updated_at = datetime('now') WHERE id = ?",
    )
      .bind(r2Key, JSON.stringify(nextChecks), nextChecks.source_page_count, nextChecks.source_page_count, id)
      .run();

    await writeAuditLog(c, admin, 'STUDIO_SOURCE_PDF_UPLOADED', 'form', id, { r2Key, size: bytes.byteLength, source_page_count: nextChecks.source_page_count });
    return c.json({ ok: true, source_pdf_r2_key: r2Key, source_page_count: nextChecks.source_page_count });
  });

  // Admin-only authenticated stream of private source PDF
  studio.get('/forms/:id/source-pdf', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const id = c.req.param('id');
    const form = await c.env.DB.prepare('SELECT source_pdf_r2_key FROM forms WHERE id = ? AND dynamic_engine_version = 1')
      .bind(id)
      .first<{ source_pdf_r2_key: string }>();
    if (!form?.source_pdf_r2_key) return c.json({ error: 'No source PDF uploaded yet.' }, 404);
    const obj = await c.env.PDF_BUCKET.get(form.source_pdf_r2_key);
    if (!obj) return c.json({ error: 'Source PDF missing in storage.' }, 404);
    return new Response(obj.body, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Cache-Control': 'private, no-store',
      },
    });
  });

  // Optional Gemini PDF -> Schema + Declarative HTML Auto-Draft
  studio.post('/forms/:id/ai-draft', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const apiKey = String(c.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      return c.json(
        {
          ai_configured: false,
          error:
            '1-click AI auto-draft is not enabled yet (GEMINI_API_KEY secret is missing on the Worker). You can build/edit fields and HTML manually below, or set GEMINI_API_KEY to enable auto-drafting.',
        },
        503,
        NO_CACHE_HEADERS,
      );
    }

    const id = c.req.param('id');
    const form = await c.env.DB.prepare('SELECT * FROM forms WHERE id = ? AND dynamic_engine_version = 1')
      .bind(id)
      .first<StudioFormRow>();
    if (!form) return c.json({ error: 'Studio form not found' }, 404);
    if (!form.source_pdf_r2_key) {
      return c.json({ error: 'Upload a source PDF first before running AI auto-draft.' }, 400);
    }

    const obj = await c.env.PDF_BUCKET.get(form.source_pdf_r2_key);
    if (!obj) return c.json({ error: 'Source PDF not found in storage.' }, 404);
    const pdfBytes = await obj.arrayBuffer();

    const body = (await c.req.json().catch(() => ({}))) as { question_list_hint?: string };
    try {
      const draft = await generateAiDraftFromPdf({
        apiKey,
        model: c.env.GEMINI_MODEL,
        pdfBytes,
        titleHint: form.title_gu || form.title_en,
        questionListHint: body.question_list_hint,
      });
      await writeAuditLog(c, admin, 'STUDIO_AI_DRAFT_GENERATED', 'form', id, {
        field_count: draft.schema.length,
        warnings_count: draft.warnings.length,
      });
      return c.json({ ok: true, draft }, 200, NO_CACHE_HEADERS);
    } catch (err) {
      return c.json({ error: err instanceof Error ? err.message : 'AI draft generation failed.' }, 502);
    }
  });

  // Save draft metadata, schema, sanitized HTML template, category links, typo notes & review checks
  studio.put('/forms/:id/draft', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const id = c.req.param('id');
    const form = await c.env.DB.prepare('SELECT * FROM forms WHERE id = ? AND dynamic_engine_version = 1')
      .bind(id)
      .first<StudioFormRow>();
    if (!form) return c.json({ error: 'Studio form not found' }, 404);

    const body = (await c.req.json().catch(() => null)) as {
      title_gu?: string;
      title_en?: string;
      official_form_code?: string;
      summary_gu?: string;
      summary_en?: string;
      issuing_authority?: string;
      source_url?: string;
      category_ids?: string[];
      schema?: unknown;
      template_html?: string;
      typo_notes?: string;
      review_checks?: Record<string, unknown>;
    } | null;
    if (!body) return c.json({ error: 'Invalid JSON body.' }, 400);

    const schemaCheck = validateDynamicSchema(body.schema ?? []);
    if (!schemaCheck.ok) {
      return c.json({ error: schemaCheck.errors.join(' '), errors: schemaCheck.errors }, 400);
    }

    const sanitized = sanitizeDynamicTemplateHtml(String(body.template_html ?? ''));
    // Always write draft edits to a mutable draft key so a live published immutable snapshot is never overwritten
    const draftKey = `templates/${form.slug}/draft/template.html`;
    await c.env.PDF_BUCKET.put(draftKey, sanitized.html, {
      httpMetadata: { contentType: 'text/html; charset=utf-8', cacheControl: 'no-store' },
    });

    const prevChecks = safeJsonParse<Record<string, unknown>>(form.review_checks_json, {});
    const mergedChecks = {
      ...prevChecks,
      ...(body.review_checks && typeof body.review_checks === 'object' ? body.review_checks : {}),
    };
    const measuredPages = countTemplatePages(sanitized.html);
    mergedChecks.page_count_measured = measuredPages;
    mergedChecks.draft_template_r2_key = draftKey;
    const hasPhotoUpload = schemaCheck.schema.some((f) => f.type === 'photo_upload');

    const titleGu = typeof body.title_gu === 'string' && body.title_gu.trim() ? body.title_gu.trim() : form.title_gu;
    const titleEn = typeof body.title_en === 'string' && body.title_en.trim() ? body.title_en.trim() : form.title_en;

    const stmts: D1PreparedStatement[] = [
      c.env.DB.prepare(
        `UPDATE forms SET
          title_gu = ?, title_en = ?, official_form_code = ?, summary_gu = ?, summary_en = ?,
          issuing_authority = ?, source_url = ?, schema_json = ?,
          template_r2_key = CASE WHEN status = 'published' THEN template_r2_key ELSE ? END,
          typo_notes = ?, review_checks_json = ?, page_count = ?, has_photo_box = ?,
          updated_at = datetime('now')
         WHERE id = ?`,
      ).bind(
        titleGu,
        titleEn,
        body.official_form_code !== undefined ? String(body.official_form_code).trim() : form.official_form_code,
        body.summary_gu !== undefined ? String(body.summary_gu).trim() : form.summary_gu,
        body.summary_en !== undefined ? String(body.summary_en).trim() : form.summary_en,
        body.issuing_authority !== undefined ? String(body.issuing_authority).trim() : form.issuing_authority,
        body.source_url !== undefined ? String(body.source_url).trim() : form.source_url,
        JSON.stringify(schemaCheck.schema),
        draftKey,
        body.typo_notes !== undefined ? String(body.typo_notes) : form.typo_notes,
        JSON.stringify(mergedChecks),
        measuredPages,
        hasPhotoUpload ? 1 : 0,
        id,
      ),
    ];

    if (Array.isArray(body.category_ids) && body.category_ids.length > 0) {
      const validIds = Array.from(new Set(body.category_ids.map((x) => String(x).trim()).filter(Boolean)));
      stmts.push(c.env.DB.prepare('DELETE FROM form_categories WHERE form_slug = ?').bind(form.slug));
      for (const cid of validIds) {
        stmts.push(
          c.env.DB.prepare(
            'INSERT OR IGNORE INTO form_categories (form_slug, category_id, added_by_admin_id) VALUES (?, ?, ?)',
          ).bind(form.slug, cid, admin.adminId),
        );
      }
      stmts.push(c.env.DB.prepare('UPDATE forms SET category_id = ? WHERE id = ?').bind(validIds[0], id));
    }

    await c.env.DB.batch(stmts);
    const audit = serverAuditDynamicDraft({
      templateHtml: sanitized.html,
      schema: schemaCheck.schema,
      sourcePageCount: Number(mergedChecks.source_page_count || 0),
    });

    await writeAuditLog(c, admin, 'STUDIO_DRAFT_SAVED', 'form', id, {
      field_count: schemaCheck.schema.length,
      pages: measuredPages,
      stripped_count: sanitized.strippedReasons.length,
    });

    return c.json({ ok: true, template_html: sanitized.html, schema: schemaCheck.schema, review_checks: mergedChecks, audit }, 200, NO_CACHE_HEADERS);
  });

  // Strict Publish Gate: audits server-side + requires all 6 manual verification boxes ticked + saves immutable version snapshot
  studio.post('/forms/:id/publish', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const id = c.req.param('id');
    const form = await c.env.DB.prepare('SELECT * FROM forms WHERE id = ? AND dynamic_engine_version = 1')
      .bind(id)
      .first<StudioFormRow>();
    if (!form) return c.json({ error: 'Studio form not found' }, 404);

    const body = (await c.req.json().catch(() => ({}))) as { review_checks?: Record<string, unknown> };
    const checks = {
      ...safeJsonParse<Record<string, unknown>>(form.review_checks_json, {}),
      ...(body.review_checks && typeof body.review_checks === 'object' ? body.review_checks : {}),
    };

    if (!reviewChecksComplete(checks)) {
      return c.json(
        {
          error:
            'Please complete all 6 verification checkboxes (Empty, Normal, Very Long, Verbatim Text, Page Count, No Sample Data) before publishing.',
        },
        400,
      );
    }

    const loadPublishKey = String(checks.draft_template_r2_key || form.template_r2_key || '');
    let templateHtml = '';
    if (loadPublishKey) {
      const obj = await c.env.PDF_BUCKET.get(loadPublishKey);
      if (obj) templateHtml = await obj.text();
    }
    const schema = safeJsonParse<unknown[]>(form.schema_json, []);
    const audit = serverAuditDynamicDraft({
      templateHtml,
      schema,
      sourcePageCount: Number(checks.source_page_count || 0),
    });
    if (!audit.canPublish) {
      return c.json({ error: `Cannot publish — fix blockers first: ${audit.blockers.join(' | ')}`, audit }, 400);
    }

    // Write immutable published version snapshot into R2 + D1 form_versions
    const nextVersionRow = await c.env.DB.prepare('SELECT COALESCE(MAX(version), 0) AS max_v FROM form_versions WHERE form_id = ?')
      .bind(id)
      .first<{ max_v: number }>();
    const snapVersion = (nextVersionRow?.max_v ?? 0) + 1;
    const immutableTplKey = `templates/${form.slug}/v${snapVersion}/template.html`;
    const sanitized = sanitizeDynamicTemplateHtml(templateHtml);

    const publishedChecks = { ...checks };
    delete publishedChecks.draft_template_r2_key;

    await c.env.PDF_BUCKET.put(immutableTplKey, sanitized.html, {
      httpMetadata: { contentType: 'text/html; charset=utf-8', cacheControl: 'public, max-age=31536000, immutable' },
    });

    await c.env.DB.batch([
      c.env.DB.prepare(
        `INSERT INTO form_versions
         (id, form_id, version, pdf_r2_key, pdf_sha256, fields_snapshot_json, render_mode, template_r2_key,
          schema_snapshot_json, source_pdf_r2_key, typo_notes, review_checks_json, dynamic_engine_version,
          status_at_snapshot, created_by_admin_id)
         VALUES (?, ?, ?, '', '', '[]', 'html_flow', ?, ?, ?, ?, ?, 1, 'published', ?)`,
      ).bind(
        `${id}-v${snapVersion}`,
        id,
        snapVersion,
        immutableTplKey,
        JSON.stringify(schema),
        form.source_pdf_r2_key || '',
        form.typo_notes || '',
        JSON.stringify(publishedChecks),
        admin.adminId,
      ),
      c.env.DB.prepare(
        `UPDATE forms SET
          status = 'published', current_version = ?, template_r2_key = ?, review_checks_json = ?,
          page_count = ?, verified_at = datetime('now'), updated_at = datetime('now')
         WHERE id = ?`,
      ).bind(snapVersion, immutableTplKey, JSON.stringify(publishedChecks), audit.pageCountMeasured, id),
    ]);

    await writeAuditLog(c, admin, 'STUDIO_FORM_PUBLISHED', 'form', id, {
      slug: form.slug,
      version: snapVersion,
      pages: audit.pageCountMeasured,
    });
    return c.json({ ok: true, status: 'published', version: snapVersion, slug: form.slug }, 200, NO_CACHE_HEADERS);
  });

  studio.post('/forms/:id/unpublish', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const id = c.req.param('id');
    await c.env.DB.prepare("UPDATE forms SET status = 'draft', updated_at = datetime('now') WHERE id = ? AND dynamic_engine_version = 1")
      .bind(id)
      .run();
    await writeAuditLog(c, admin, 'STUDIO_FORM_UNPUBLISHED', 'form', id, {});
    return c.json({ ok: true, status: 'draft' }, 200, NO_CACHE_HEADERS);
  });

  studio.post('/forms/:id/rollback/:version', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const id = c.req.param('id');
    const verNum = Number(c.req.param('version'));
    if (!Number.isFinite(verNum) || verNum < 1) return c.json({ error: 'Invalid version.' }, 400);

    const snap = await c.env.DB.prepare(
      'SELECT * FROM form_versions WHERE form_id = ? AND version = ? AND dynamic_engine_version = 1',
    )
      .bind(id, verNum)
      .first<{
        version: number;
        template_r2_key: string;
        schema_snapshot_json: string;
        source_pdf_r2_key: string;
        typo_notes: string;
        review_checks_json: string;
      }>();
    if (!snap) return c.json({ error: `Version v${verNum} not found.` }, 404);

    await c.env.DB.prepare(
      `UPDATE forms SET
        template_r2_key = ?, schema_json = ?, source_pdf_r2_key = ?, typo_notes = ?,
        review_checks_json = ?, current_version = ?, updated_at = datetime('now')
       WHERE id = ? AND dynamic_engine_version = 1`,
    )
      .bind(
        snap.template_r2_key,
        snap.schema_snapshot_json,
        snap.source_pdf_r2_key,
        snap.typo_notes,
        snap.review_checks_json,
        snap.version,
        id,
      )
      .run();

    await writeAuditLog(c, admin, 'STUDIO_FORM_ROLLED_BACK', 'form', id, { version: verNum });
    return c.json({ ok: true, version: verNum }, 200, NO_CACHE_HEADERS);
  });

  studio.delete('/forms/:id', async (c) => {
    const admin = await requireAdmin(c);
    if (admin instanceof Response) return admin;
    const id = c.req.param('id');
    await c.env.DB.prepare("UPDATE forms SET status = 'archived', updated_at = datetime('now') WHERE id = ? AND dynamic_engine_version = 1")
      .bind(id)
      .run();
    await writeAuditLog(c, admin, 'STUDIO_FORM_ARCHIVED', 'form', id, {});
    return c.json({ ok: true }, 200, NO_CACHE_HEADERS);
  });

  return studio;
}
