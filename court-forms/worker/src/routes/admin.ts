import { Hono } from 'hono';
import type { Context } from 'hono';
import { generateTempPassword, hashPassword, sha256Hex, signJwt, verifyJwt, verifyPassword } from '../crypto';
import { getJwtSecret } from './auth';
import { compareDocxWithFields, inspectDocxPlaceholders } from '../lib/docxInspector';
import { normalizeAdminFieldType } from '../lib/fieldConstraints';
import { buildSafeInstrClause } from '../lib/search';
import {
  NO_CACHE_HEADERS,
  computeNestedFolderStats,
  normalizeParentId,
  safeJsonParse,
  sanitizeColorKey,
  sanitizeIconName,
  validateCategoryPayload,
  wouldCreateCycle,
  type BatchCategoryOp,
} from '../lib/categoryFilters';
import { createAdminStudioRoutes } from './adminStudio';
import type { AdminUserRow, Env, TemplateRenderMode } from '../types';

export const adminRoutes = new Hono<{ Bindings: Env }>();

adminRoutes.onError((err, c) => {
  console.error('Admin route error:', err);
  return c.json({ error: err instanceof Error ? err.message : 'Admin request failed' }, 500);
});

interface AdminSession {
  adminId: string;
  email: string;
  role: 'super_admin' | 'operator';
}

async function requireAdmin(c: Context<{ Bindings: Env }>): Promise<AdminSession | Response> {
  // 1. Check Cloudflare Access authenticated identity email if present
  const cfEmail = c.req.header('Cf-Access-Authenticated-User-Email');
  if (cfEmail) {
    const admin = await c.env.DB.prepare('SELECT * FROM admin_users WHERE LOWER(email) = LOWER(?) AND is_active = 1')
      .bind(cfEmail.trim())
      .first<AdminUserRow>();
    if (admin) {
      return { adminId: admin.id, email: admin.email, role: admin.role };
    }
  }

  // 2. Check Admin JWT Authorization Bearer token
  const authHeader = c.req.header('Authorization') ?? '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (bearer) {
    const claims = await verifyJwt(bearer, getJwtSecret(c.env), c.env.JWT_ISSUER || 'court-forms');
    if (claims && claims.kind === 'admin') {
      const admin = await c.env.DB.prepare('SELECT * FROM admin_users WHERE id = ? AND is_active = 1')
        .bind(claims.sub)
        .first<AdminUserRow>();
      if (admin) {
        return { adminId: admin.id, email: admin.email, role: admin.role };
      }
    }
  }

  // 3. Local dev bypass flag (never active when ENVIRONMENT !== 'development')
  if (c.env.DEV_ADMIN_BYPASS === 'true' && c.env.ENVIRONMENT === 'development') {
    const devHeader = c.req.header('X-Dev-Admin');
    if (devHeader === 'court-forms-dev') {
      return { adminId: 'admin-dev', email: 'admin@courtforms.local', role: 'super_admin' };
    }
  }

  return c.json({ error: 'Admin authentication required' }, 401);
}

async function writeAuditLog(
  c: Context<{ Bindings: Env }>,
  admin: AdminSession,
  action: string,
  targetType: string,
  targetId: string,
  details: Record<string, unknown>,
): Promise<void> {
  const ip = c.req.header('CF-Connecting-IP') ?? '127.0.0.1';
  const ipHash = await sha256Hex(ip);
  await c.env.DB.prepare(
    'INSERT INTO admin_audit_logs (id, admin_id, action, target_type, target_id, details_json, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?)',
  )
    .bind(`aud_${crypto.randomUUID()}`, admin.adminId, action, targetType, targetId, JSON.stringify(details), ipHash)
    .run();
}

adminRoutes.post('/login', async (c) => {
  const body = (await c.req.json().catch(() => null)) as { email?: string; password?: string } | null;
  if (!body?.email || !body?.password) {
    return c.json({ error: 'Email and password are required' }, 400);
  }
  const admin = await c.env.DB.prepare('SELECT * FROM admin_users WHERE LOWER(email) = LOWER(?) AND is_active = 1')
    .bind(body.email.trim())
    .first<AdminUserRow>();
  if (!admin || !admin.password_hash) {
    return c.json({ error: 'Invalid admin credentials' }, 401);
  }
  const ok = await verifyPassword(body.password, admin.password_salt, admin.password_hash);
  if (!ok) return c.json({ error: 'Invalid admin credentials' }, 401);

  const token = await signJwt(
    { sub: admin.id, kind: 'admin', tv: 1, role: admin.role, email: admin.email },
    getJwtSecret(c.env),
    c.env.JWT_ISSUER || 'court-forms',
    60 * 60 * 8,
  );
  return c.json({
    token,
    admin: { id: admin.id, email: admin.email, display_name: admin.display_name, role: admin.role },
  });
});

// Bootstrap first super_admin ONLY if zero admin_users exist
adminRoutes.post('/bootstrap', async (c) => {
  const countRow = await c.env.DB.prepare('SELECT COUNT(*) AS cnt FROM admin_users').first<{ cnt: number }>();
  if ((countRow?.cnt ?? 0) > 0) {
    return c.json({ error: 'Admin already initialized' }, 409);
  }
  const body = (await c.req.json().catch(() => null)) as { email?: string; password?: string; display_name?: string } | null;
  if (!body?.email || !body?.password || body.password.length < 8) {
    return c.json({ error: 'Provide email and password (min 8 chars)' }, 400);
  }
  const { hash, salt } = await hashPassword(body.password);
  const id = `adm_${crypto.randomUUID()}`;
  await c.env.DB.prepare(
    "INSERT INTO admin_users (id, email, display_name, password_hash, password_salt, role, is_active) VALUES (?, ?, ?, ?, ?, 'super_admin', 1)",
  )
    .bind(id, body.email.trim().toLowerCase(), body.display_name?.trim() || 'Super Admin', hash, salt)
    .run();
  return c.json({ ok: true, id, email: body.email.trim().toLowerCase() }, 201);
});

// -------- Admin User Management & Password Reset --------
adminRoutes.get('/users', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const q = (c.req.query('q') ?? '').trim();
  const limit = Math.min(Math.max(Number(c.req.query('limit') ?? 50), 1), 200);
  const offset = Math.max(Number(c.req.query('offset') ?? 0), 0);

  const qClause = q ? buildSafeInstrClause(['mobile', 'display_name'], q, 'all') : null;
  const sql = qClause
    ? `SELECT id, mobile, display_name, token_version, force_password_change, failed_login_count, locked_until, is_active, created_at, last_login_at
       FROM users WHERE ${qClause.sql} ORDER BY created_at DESC LIMIT ? OFFSET ?`
    : `SELECT id, mobile, display_name, token_version, force_password_change, failed_login_count, locked_until, is_active, created_at, last_login_at
       FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?`;

  const res = qClause
    ? await c.env.DB.prepare(sql).bind(...qClause.binds, limit, offset).all()
    : await c.env.DB.prepare(sql).bind(limit, offset).all();
  return c.json({ users: res.results });
});

adminRoutes.post('/users/:id/reset-password', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const userId = c.req.param('id');
  const user = await c.env.DB.prepare('SELECT id, mobile FROM users WHERE id = ?').bind(userId).first<{ id: string; mobile: string }>();
  if (!user) return c.json({ error: 'User not found' }, 404);

  const body = (await c.req.json().catch(() => ({}))) as { temporary_password?: string };
  const tempPassword =
    body.temporary_password && body.temporary_password.length >= 6 ? body.temporary_password : generateTempPassword(10);
  const { hash, salt } = await hashPassword(tempPassword);

  await c.env.DB.prepare(
    'UPDATE users SET password_hash = ?, password_salt = ?, token_version = token_version + 1, force_password_change = 1, failed_login_count = 0, locked_until = NULL WHERE id = ?',
  )
    .bind(hash, salt, userId)
    .run();

  // Never log the plaintext temp password in audit logs
  await writeAuditLog(c, admin, 'USER_PASSWORD_RESET', 'user', userId, { mobile: user.mobile, force_password_change: true });

  return c.json({
    ok: true,
    user_id: userId,
    mobile: user.mobile,
    temporary_password: tempPassword,
    force_password_change: true,
  });
});

adminRoutes.patch('/users/:id/status', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const userId = c.req.param('id');
  const body = (await c.req.json().catch(() => null)) as { is_active?: boolean; unlock?: boolean } | null;
  if (!body) return c.json({ error: 'Invalid JSON' }, 400);

  if (typeof body.is_active === 'boolean') {
    await c.env.DB.prepare('UPDATE users SET is_active = ?, token_version = token_version + 1 WHERE id = ?')
      .bind(body.is_active ? 1 : 0, userId)
      .run();
  }
  if (body.unlock) {
    await c.env.DB.prepare('UPDATE users SET failed_login_count = 0, locked_until = NULL WHERE id = ?').bind(userId).run();
  }

  await writeAuditLog(c, admin, 'USER_STATUS_UPDATED', 'user', userId, body as Record<string, unknown>);
  return c.json({ ok: true });
});

adminRoutes.delete('/users/:id', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const userId = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM users WHERE id = ?').bind(userId).run();
  await writeAuditLog(c, admin, 'USER_DELETED', 'user', userId, {});
  return c.json({ ok: true });
});

// -------- Admin Forms, R2 Versioned PDF Upload & Visual Mapper --------
adminRoutes.get('/forms', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const { results } = await c.env.DB.prepare(
    `SELECT f.*, c.name_en AS category_name_en, c.name_gu AS category_name_gu,
            (SELECT COUNT(*) FROM form_fields ff WHERE ff.form_id = f.id) AS field_count
     FROM forms f
     LEFT JOIN categories c ON c.id = f.category_id
     ORDER BY f.updated_at DESC`,
  ).all();
  return c.json({ forms: results });
});

adminRoutes.get('/forms/:id', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const id = c.req.param('id');
  const form = await c.env.DB.prepare('SELECT * FROM forms WHERE id = ?').bind(id).first();
  if (!form) return c.json({ error: 'Form not found' }, 404);
  const { results: fields } = await c.env.DB.prepare('SELECT * FROM form_fields WHERE form_id = ? ORDER BY sort_order ASC')
    .bind(id)
    .all();
  return c.json({ form, fields });
});

adminRoutes.post('/forms', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;

  const body = (await c.req.json().catch(() => null)) as {
    slug?: string;
    category_id?: string;
    title_en?: string;
    title_gu?: string;
    summary_en?: string;
    summary_gu?: string;
    official_form_code?: string;
    issuing_authority?: string;
    source_url?: string;
    has_photo_box?: boolean;
  } | null;

  if (!body?.slug || !body?.title_en || !body?.category_id) {
    return c.json({ error: 'slug, category_id, and title_en are required' }, 400);
  }
  const slug = body.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/^-+|-+$/g, '') || `form-${crypto.randomUUID().slice(0, 6)}`;
  const existing = await c.env.DB.prepare('SELECT id FROM forms WHERE slug = ?').bind(slug).first();
  if (existing) {
    return c.json({ error: `Slug "${slug}" already exists. Use another slug or update the existing form.` }, 409);
  }
  const id = `form-${crypto.randomUUID().slice(0, 8)}`;
  const r2Key = `pdfs/${slug}/v1/blank.pdf`;

  await c.env.DB.prepare(
    `INSERT INTO forms (id, slug, category_id, title_en, title_gu, summary_en, summary_gu, official_form_code, issuing_authority, source_url, has_photo_box, current_version, pdf_r2_key, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, 'draft')`,
  )
    .bind(
      id,
      slug,
      body.category_id,
      body.title_en.trim(),
      (body.title_gu ?? body.title_en).trim(),
      body.summary_en ?? '',
      body.summary_gu ?? '',
      body.official_form_code ?? '',
      body.issuing_authority ?? '',
      body.source_url ?? '',
      body.has_photo_box ? 1 : 0,
      r2Key,
    )
    .run();

  await writeAuditLog(c, admin, 'FORM_CREATED', 'form', id, { slug });
  return c.json({ id, slug, pdf_r2_key: r2Key, status: 'draft' }, 201);
});

adminRoutes.post('/forms/:id/upload-pdf', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const formId = c.req.param('id');
  const form = await c.env.DB.prepare('SELECT id, slug, current_version FROM forms WHERE id = ?')
    .bind(formId)
    .first<{ id: string; slug: string; current_version: number }>();
  if (!form) return c.json({ error: 'Form not found' }, 404);

  const formData = await c.req.formData();
  const fileEntry = formData.get('pdf');
  const pageCount = Math.max(Number(formData.get('page_count') ?? 1), 1);
  const pageMetaJson = String(formData.get('page_meta_json') ?? '[]');

  if (!fileEntry || typeof fileEntry === 'string') {
    return c.json({ error: 'Missing pdf file field' }, 400);
  }
  const bytes = await (fileEntry as unknown as Blob).arrayBuffer();
  const sha = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  const nextVersion = form.current_version + 1;
  const r2Key = `pdfs/${form.slug}/v${nextVersion}/blank.pdf`;

  await c.env.PDF_BUCKET.put(r2Key, bytes, {
    httpMetadata: { contentType: 'application/pdf', cacheControl: 'public, max-age=31536000, immutable' },
  });

  await c.env.DB.batch([
    c.env.DB.prepare(
      "UPDATE forms SET current_version = ?, pdf_r2_key = ?, pdf_sha256 = ?, pdf_size_bytes = ?, page_count = ?, page_meta_json = ?, updated_at = datetime('now') WHERE id = ?",
    ).bind(nextVersion, r2Key, sha, bytes.byteLength, pageCount, pageMetaJson, formId),
    c.env.DB.prepare(
      'INSERT INTO form_versions (id, form_id, version, pdf_r2_key, pdf_sha256, fields_snapshot_json, created_by_admin_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ).bind(`${formId}-v${nextVersion}`, formId, nextVersion, r2Key, sha, '[]', admin.adminId),
  ]);

  await writeAuditLog(c, admin, 'FORM_PDF_UPLOADED', 'form', formId, { version: nextVersion, r2Key, size: bytes.byteLength });
  return c.json({ ok: true, version: nextVersion, pdf_r2_key: r2Key, pdf_sha256: sha, pdf_size_bytes: bytes.byteLength });
});

adminRoutes.post('/forms/:id/upload-docx', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const formId = c.req.param('id');
  const form = await c.env.DB.prepare('SELECT id, slug, current_version, render_mode FROM forms WHERE id = ?')
    .bind(formId)
    .first<{ id: string; slug: string; current_version: number; render_mode?: string }>();
  if (!form) return c.json({ error: 'Form not found' }, 404);

  const formData = await c.req.formData();
  const fileEntry = formData.get('docx');
  const enableDocxFlow = String(formData.get('enable_docx_flow') ?? 'false') === 'true';

  if (!fileEntry || typeof fileEntry === 'string') {
    return c.json({ error: 'Missing docx file field' }, 400);
  }
  const bytes = await (fileEntry as unknown as Blob).arrayBuffer();
  const inspection = await inspectDocxPlaceholders(bytes);
  if (!inspection.valid) {
    return c.json({ error: inspection.error || 'Invalid .docx archive' }, 400);
  }

  const { results: fields } = await c.env.DB.prepare(
    'SELECT field_key, field_type FROM form_fields WHERE form_id = ? ORDER BY sort_order ASC',
  )
    .bind(formId)
    .all<{ field_key: string; field_type: string }>();
  const parity = compareDocxWithFields(inspection.placeholders, fields);

  const r2Key = `templates/${form.slug}/v${form.current_version}/template.docx`;
  await c.env.PDF_BUCKET.put(r2Key, bytes, {
    httpMetadata: {
      contentType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      cacheControl: 'public, max-age=31536000, immutable',
    },
  });

  const nextMode: TemplateRenderMode = enableDocxFlow ? 'docx_flow' : ((form.render_mode as TemplateRenderMode) || 'overlay');
  await c.env.DB.batch([
    c.env.DB.prepare(
      "UPDATE forms SET template_r2_key = ?, render_mode = ?, updated_at = datetime('now') WHERE id = ?",
    ).bind(r2Key, nextMode, formId),
    c.env.DB.prepare(
      'UPDATE form_versions SET template_r2_key = ?, render_mode = ? WHERE form_id = ? AND version = ?',
    ).bind(r2Key, nextMode, formId, form.current_version),
  ]);

  await writeAuditLog(c, admin, 'FORM_DOCX_UPLOADED', 'form', formId, {
    r2Key,
    render_mode: nextMode,
    placeholder_count: inspection.placeholders.length,
    missing_count: parity.missing_in_docx.length,
  });

  return c.json({
    ok: true,
    template_r2_key: r2Key,
    render_mode: nextMode,
    placeholders: inspection.placeholders,
    warnings: inspection.datePlaceholderWarnings,
    ...parity,
  });
});

adminRoutes.post('/forms/:id/render-mode', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const formId = c.req.param('id');
  const body = (await c.req.json().catch(() => ({}))) as { render_mode?: TemplateRenderMode };
  if (!body.render_mode || !['overlay', 'html_flow', 'docx_flow'].includes(body.render_mode)) {
    return c.json({ error: 'render_mode must be overlay, html_flow, or docx_flow' }, 400);
  }
  await c.env.DB.batch([
    c.env.DB.prepare("UPDATE forms SET render_mode = ?, updated_at = datetime('now') WHERE id = ?").bind(
      body.render_mode,
      formId,
    ),
    c.env.DB.prepare('UPDATE form_versions SET render_mode = ? WHERE form_id = ?').bind(body.render_mode, formId),
  ]);
  await writeAuditLog(c, admin, 'FORM_RENDER_MODE_UPDATED', 'form', formId, { render_mode: body.render_mode });
  return c.json({ ok: true, render_mode: body.render_mode });
});

adminRoutes.put('/forms/:id/fields', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const formId = c.req.param('id');
  const form = await c.env.DB.prepare('SELECT id, has_photo_box FROM forms WHERE id = ?')
    .bind(formId)
    .first<{ id: string; has_photo_box: number }>();
  if (!form) return c.json({ error: 'Form not found' }, 404);

  const body = (await c.req.json().catch(() => null)) as {
    has_photo_box?: boolean;
    fields?: Array<{
      field_key: string;
      label_en: string;
      label_gu: string;
      field_type: string;
      section_id?: string;
      section_en?: string;
      section_gu?: string;
      is_required?: boolean;
      profile_binding?: string | null;
      font_size_pt?: number;
      font_family?: string;
      text_align?: string;
      line_height?: number;
      placements_json: string | unknown[];
      sort_order?: number;
    }>;
  } | null;

  if (!body?.fields || !Array.isArray(body.fields)) {
    return c.json({ error: 'fields array required' }, 400);
  }

  // Enforce Zero Signature Rule across the entire platform
  if (body.fields.some((f) => f.field_type === 'signature')) {
    return c.json({ error: 'Signature fields are prohibited across Court Forms' }, 400);
  }

  const allowPhoto = typeof body.has_photo_box === 'boolean' ? body.has_photo_box : Boolean(form.has_photo_box);
  if (!allowPhoto && body.fields.some((f) => f.field_type === 'photo')) {
    return c.json({ error: 'Photo fields require has_photo_box=true on this form' }, 400);
  }

  const stmts: D1PreparedStatement[] = [
    c.env.DB.prepare("UPDATE forms SET has_photo_box = ?, updated_at = datetime('now') WHERE id = ?").bind(allowPhoto ? 1 : 0, formId),
    c.env.DB.prepare('DELETE FROM form_fields WHERE form_id = ?').bind(formId),
  ];

  const usedKeys = new Set<string>();
  body.fields.forEach((f, idx) => {
    let cleanKey = (f.field_key || `field_${idx + 1}`).toLowerCase().replace(/[^a-z0-9_]/g, '_') || `field_${idx + 1}`;
    while (usedKeys.has(cleanKey)) {
      cleanKey = `${cleanKey}_${idx + 1}`;
    }
    usedKeys.add(cleanKey);

    const normalizedType = normalizeAdminFieldType(f);
    const placements = typeof f.placements_json === 'string' ? f.placements_json : JSON.stringify(f.placements_json);
    stmts.push(
      c.env.DB.prepare(
        `INSERT INTO form_fields
         (id, form_id, field_key, label_en, label_gu, field_type, section_id, section_en, section_gu, is_required, profile_binding, font_size_pt, font_family, text_align, line_height, placements_json, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(
        `${formId}-${cleanKey}`,
        formId,
        cleanKey,
        f.label_en || cleanKey,
        f.label_gu || f.label_en || cleanKey,
        normalizedType,
        f.section_id ?? 'applicant',
        f.section_en ?? 'Applicant Details',
        f.section_gu ?? 'અરજદારની વિગતો',
        f.is_required ? 1 : 0,
        f.profile_binding ?? null,
        f.font_size_pt ?? 10.5,
        f.font_family ?? 'auto',
        f.text_align ?? 'left',
        f.line_height ?? 1.25,
        placements,
        f.sort_order ?? idx,
      ),
    );
  });

  await c.env.DB.batch(stmts);
  await writeAuditLog(c, admin, 'FORM_FIELDS_SAVED', 'form', formId, { field_count: body.fields.length });
  return c.json({ ok: true, field_count: body.fields.length });
});

adminRoutes.post('/forms/:id/publish', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const formId = c.req.param('id');
  const body = (await c.req.json().catch(() => ({}))) as { status?: 'published' | 'draft' | 'archived' };
  const nextStatus = body.status ?? 'published';

  await c.env.DB.prepare("UPDATE forms SET status = ?, verified_at = datetime('now'), updated_at = datetime('now') WHERE id = ?")
    .bind(nextStatus, formId)
    .run();
  await writeAuditLog(c, admin, 'FORM_STATUS_CHANGED', 'form', formId, { status: nextStatus });
  return c.json({ ok: true, status: nextStatus });
});

adminRoutes.delete('/forms/:id', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const formId = c.req.param('id');
  await c.env.DB.prepare("UPDATE forms SET status = 'archived', updated_at = datetime('now') WHERE id = ?").bind(formId).run();
  await writeAuditLog(c, admin, 'FORM_ARCHIVED', 'form', formId, {});
  return c.json({ ok: true });
});

adminRoutes.get('/audit-logs', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const { results } = await c.env.DB.prepare('SELECT * FROM admin_audit_logs ORDER BY created_at DESC LIMIT 100').all();
  return c.json({ logs: results });
});

// Mount Admin PDF Form Studio (inherits requireAdmin + secret admin URL prefix)
adminRoutes.route('/studio', createAdminStudioRoutes(requireAdmin, writeAuditLog));

// -------- Admin Form Filters (Categories, Many-to-Many Links, History & Undo) --------
async function writeCategoryHistory(
  c: Context<{ Bindings: Env }>,
  admin: AdminSession,
  action: 'CREATE' | 'RENAME' | 'REORDER' | 'TOGGLE_ACTIVE' | 'DELETE' | 'ADD_FORM' | 'REMOVE_FORM' | 'UNDO',
  targetId: string,
  summary: string,
  beforeObj: unknown,
  afterObj: unknown,
): Promise<string> {
  const histId = `ch_${crypto.randomUUID()}`;
  await c.env.DB.prepare(
    `INSERT INTO category_change_history (id, admin_id, admin_email, action, target_id, summary, before_json, after_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      histId,
      admin.adminId,
      admin.email,
      action,
      targetId,
      summary,
      beforeObj === null ? null : JSON.stringify(beforeObj),
      afterObj === null ? null : JSON.stringify(afterObj),
    )
    .run();
  await writeAuditLog(c, admin, `CATEGORY_${action}`, 'category', targetId, { summary, history_id: histId });
  return histId;
}

adminRoutes.get('/categories', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const { results: catRows } = await c.env.DB.prepare(
    `SELECT c.id, c.slug, c.name_en, c.name_gu, c.icon_name, COALESCE(c.color_key, 'orange') AS color_key,
            c.parent_id, c.sort_order, c.is_active,
            COUNT(DISTINCT CASE WHEN f.status = 'draft' THEN f.slug END) AS draft_count
     FROM categories c
     LEFT JOIN form_categories fc ON fc.category_id = c.id
     LEFT JOIN forms f ON f.slug = fc.form_slug AND f.status = 'draft'
     WHERE c.deleted_at IS NULL
     GROUP BY c.id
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
    draft_count: number;
  }>();

  const { results: pubLinks } = await c.env.DB.prepare(
    `SELECT fc.category_id, f.slug AS form_slug
     FROM form_categories fc
     JOIN forms f ON f.slug = fc.form_slug AND f.status = 'published'`,
  ).all<{ category_id: string; form_slug: string }>();

  const directPubByCat = new Map<string, Set<string>>();
  for (const l of pubLinks) {
    const s = directPubByCat.get(l.category_id) ?? new Set<string>();
    s.add(l.form_slug);
    directPubByCat.set(l.category_id, s);
  }
  const stats = computeNestedFolderStats(catRows, directPubByCat, false);
  const categories = catRows.map((row) => {
    const st = stats.get(row.id);
    return {
      ...row,
      parent_id: normalizeParentId(row.parent_id),
      form_count: st?.direct_form_count ?? 0,
      total_form_count: st?.total_form_count ?? 0,
      child_folder_count: st?.child_folder_count ?? 0,
    };
  });
  return c.json({ categories }, 200, NO_CACHE_HEADERS);
});

adminRoutes.post('/categories', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const body = (await c.req.json().catch(() => null)) as {
    name_gu?: string;
    name_en?: string;
    slug?: string;
    icon_name?: string;
    color_key?: string;
    parent_id?: string | null;
  } | null;
  const parsed = validateCategoryPayload(body);
  if (!parsed.ok) return c.json({ error: parsed.error }, 400);

  const parentId = normalizeParentId(body?.parent_id);
  if (parentId) {
    const parentRow = await c.env.DB.prepare('SELECT id FROM categories WHERE id = ? AND deleted_at IS NULL')
      .bind(parentId)
      .first();
    if (!parentRow) return c.json({ error: 'Parent folder not found' }, 404);
  }

  let slug = parsed.slug;
  const clash = await c.env.DB.prepare('SELECT id FROM categories WHERE slug = ?').bind(slug).first();
  if (clash) {
    slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
  }
  const maxRow = await c.env.DB.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM categories WHERE deleted_at IS NULL').first<{ m: number }>();
  const sortOrder = (maxRow?.m ?? 0) + 1;
  const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
  const iconName = sanitizeIconName(body?.icon_name || 'folder');
  const colorKey = sanitizeColorKey(body?.color_key || 'orange');

  await c.env.DB.prepare(
    'INSERT INTO categories (id, slug, name_en, name_gu, icon_name, color_key, parent_id, sort_order, is_active, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NULL)',
  )
    .bind(id, slug, parsed.name_en, parsed.name_gu, iconName, colorKey, parentId, sortOrder)
    .run();

  const created = { id, slug, name_en: parsed.name_en, name_gu: parsed.name_gu, icon_name: iconName, color_key: colorKey, parent_id: parentId, sort_order: sortOrder, is_active: 1 };
  await writeCategoryHistory(c, admin, 'CREATE', id, `Created folder "${parsed.name_gu}"`, null, created);
  return c.json({ ok: true, category: created }, 201);
});

adminRoutes.patch('/categories/:id', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const id = c.req.param('id');
  const existing = await c.env.DB.prepare('SELECT * FROM categories WHERE id = ? AND deleted_at IS NULL')
    .bind(id)
    .first<{ id: string; slug: string; name_en: string; name_gu: string; icon_name: string; color_key?: string; parent_id?: string | null; sort_order: number; is_active: number }>();
  if (!existing) return c.json({ error: 'Filter not found' }, 404);

  const body = (await c.req.json().catch(() => null)) as {
    name_gu?: string;
    name_en?: string;
    is_active?: boolean;
    icon_name?: string;
    color_key?: string;
    parent_id?: string | null;
  } | null;
  if (!body) return c.json({ error: 'Invalid JSON' }, 400);

  const nextNameGu = typeof body.name_gu === 'string' ? body.name_gu.trim() : existing.name_gu;
  const nextNameEn = typeof body.name_en === 'string' ? body.name_en.trim() : existing.name_en;
  const nextActive = typeof body.is_active === 'boolean' ? (body.is_active ? 1 : 0) : existing.is_active;
  const nextIcon = typeof body.icon_name === 'string' ? sanitizeIconName(body.icon_name) : existing.icon_name;
  const nextColor = typeof body.color_key === 'string' ? sanitizeColorKey(body.color_key) : (existing.color_key || 'orange');
  const prevParentId = normalizeParentId(existing.parent_id);
  const nextParentId = Object.prototype.hasOwnProperty.call(body, 'parent_id')
    ? normalizeParentId(body.parent_id)
    : prevParentId;
  if (!nextNameGu) return c.json({ error: 'Gujarati filter name cannot be empty' }, 400);

  if (nextParentId !== prevParentId && nextParentId !== null) {
    const { results: allCats } = await c.env.DB.prepare('SELECT id, parent_id, deleted_at FROM categories').all<{
      id: string;
      parent_id: string | null;
      deleted_at: string | null;
    }>();
    const map = new Map(allCats.map((r) => [r.id, r]));
    const targetParent = map.get(nextParentId);
    if (!targetParent || targetParent.deleted_at) {
      return c.json({ error: 'Target parent folder not found' }, 404);
    }
    if (wouldCreateCycle(map, id, nextParentId)) {
      return c.json({ error: 'Cannot move a folder inside itself or its own subfolder' }, 400);
    }
  }

  await c.env.DB.prepare('UPDATE categories SET name_gu = ?, name_en = ?, icon_name = ?, color_key = ?, parent_id = ?, is_active = ? WHERE id = ?')
    .bind(nextNameGu, nextNameEn, nextIcon, nextColor, nextParentId, nextActive, id)
    .run();

  const isToggleOnly =
    typeof body.is_active === 'boolean' &&
    nextNameGu === existing.name_gu &&
    nextNameEn === existing.name_en &&
    nextIcon === existing.icon_name &&
    nextColor === (existing.color_key || 'orange') &&
    nextParentId === prevParentId;
  const action = isToggleOnly ? 'TOGGLE_ACTIVE' : 'RENAME';
  const summary = isToggleOnly
    ? `${nextActive ? 'Showed' : 'Hid'} folder "${nextNameGu}"`
    : `Updated folder "${existing.name_gu}" -> "${nextNameGu}"`;
  await writeCategoryHistory(
    c,
    admin,
    action,
    id,
    summary,
    { name_gu: existing.name_gu, name_en: existing.name_en, icon_name: existing.icon_name, color_key: existing.color_key || 'orange', parent_id: prevParentId, is_active: existing.is_active },
    { name_gu: nextNameGu, name_en: nextNameEn, icon_name: nextIcon, color_key: nextColor, parent_id: nextParentId, is_active: nextActive },
  );
  return c.json({ ok: true, category: { ...existing, name_gu: nextNameGu, name_en: nextNameEn, icon_name: nextIcon, color_key: nextColor, parent_id: nextParentId, is_active: nextActive } });
});

adminRoutes.post('/categories/reorder', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const body = (await c.req.json().catch(() => null)) as { ordered_ids?: string[] } | null;
  if (!Array.isArray(body?.ordered_ids) || body.ordered_ids.length === 0) {
    return c.json({ error: 'ordered_ids array is required' }, 400);
  }
  const { results: beforeRows } = await c.env.DB.prepare(
    'SELECT id, sort_order FROM categories WHERE deleted_at IS NULL ORDER BY sort_order ASC',
  ).all<{ id: string; sort_order: number }>();

  const stmts = body.ordered_ids.map((catId, idx) =>
    c.env.DB.prepare('UPDATE categories SET sort_order = ? WHERE id = ? AND deleted_at IS NULL').bind(idx + 1, catId),
  );
  await c.env.DB.batch(stmts);

  await writeCategoryHistory(
    c,
    admin,
    'REORDER',
    'all',
    `Reordered ${body.ordered_ids.length} filters`,
    { order: beforeRows },
    { order: body.ordered_ids.map((id, idx) => ({ id, sort_order: idx + 1 })) },
  );
  return c.json({ ok: true });
});

adminRoutes.delete('/categories/:id', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const id = c.req.param('id');
  const existing = await c.env.DB.prepare('SELECT * FROM categories WHERE id = ? AND deleted_at IS NULL')
    .bind(id)
    .first<{ id: string; slug: string; name_gu: string; name_en: string; parent_id?: string | null; is_active: number }>();
  if (!existing) return c.json({ error: 'Filter not found' }, 404);

  // Snapshot form links + direct child folders so Undo restores hierarchy cleanly;
  // forms are NEVER deleted and subfolders move up one level safely.
  const { results: links } = await c.env.DB.prepare('SELECT form_slug FROM form_categories WHERE category_id = ?')
    .bind(id)
    .all<{ form_slug: string }>();
  const { results: kids } = await c.env.DB.prepare('SELECT id FROM categories WHERE parent_id = ? AND deleted_at IS NULL')
    .bind(id)
    .all<{ id: string }>();
  const parentId = normalizeParentId(existing.parent_id);

  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE categories SET parent_id = ? WHERE parent_id = ? AND deleted_at IS NULL').bind(parentId, id),
    c.env.DB.prepare("UPDATE categories SET is_active = 0, deleted_at = datetime('now') WHERE id = ?").bind(id),
    c.env.DB.prepare('DELETE FROM form_categories WHERE category_id = ?').bind(id),
  ]);

  await writeCategoryHistory(
    c,
    admin,
    'DELETE',
    id,
    `Deleted folder "${existing.name_gu}" (${links.length} link(s) detached, ${kids.length} subfolder(s) moved up; forms kept)`,
    { category: { ...existing, parent_id: parentId }, form_slugs: links.map((l) => l.form_slug), child_ids: kids.map((k) => k.id) },
    { deleted: true },
  );
  return c.json({ ok: true, detached_links: links.length, moved_subfolders: kids.length });
});

adminRoutes.get('/forms-with-categories', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const q = (c.req.query('q') ?? '').trim();
  const qClause = q
    ? buildSafeInstrClause(['title_en', 'title_gu', 'slug', 'official_form_code'], q, 'all')
    : null;

  const sql = qClause
    ? `SELECT id, slug, title_en, title_gu, official_form_code, status, render_mode
       FROM forms
       WHERE status IN ('published', 'draft')
         AND ${qClause.sql}
       ORDER BY status DESC, title_gu ASC`
    : `SELECT id, slug, title_en, title_gu, official_form_code, status, render_mode
       FROM forms
       WHERE status IN ('published', 'draft')
       ORDER BY status DESC, title_gu ASC`;

  const formRes = qClause
    ? await c.env.DB.prepare(sql).bind(...qClause.binds).all<{
        id: string;
        slug: string;
        title_en: string;
        title_gu: string;
        official_form_code: string;
        status: string;
        render_mode: string;
      }>()
    : await c.env.DB.prepare(sql).all<{
        id: string;
        slug: string;
        title_en: string;
        title_gu: string;
        official_form_code: string;
        status: string;
        render_mode: string;
      }>();

  const { results: links } = await c.env.DB.prepare(
    `SELECT fc.form_slug, c.id, c.slug, c.name_gu, c.name_en, c.is_active
     FROM form_categories fc
     JOIN categories c ON c.id = fc.category_id
     WHERE c.deleted_at IS NULL
     ORDER BY c.sort_order ASC`,
  ).all<{ form_slug: string; id: string; slug: string; name_gu: string; name_en: string; is_active: number }>();

  const bySlug = new Map<string, Array<{ id: string; slug: string; name_gu: string; name_en: string; is_active: number }>>();
  for (const row of links) {
    const arr = bySlug.get(row.form_slug) ?? [];
    arr.push({ id: row.id, slug: row.slug, name_gu: row.name_gu, name_en: row.name_en, is_active: row.is_active });
    bySlug.set(row.form_slug, arr);
  }

  return c.json(
    {
      forms: formRes.results.map((f) => ({
        ...f,
        categories: bySlug.get(f.slug) ?? [],
      })),
    },
    200,
    NO_CACHE_HEADERS,
  );
});

adminRoutes.post('/categories/:id/forms', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const categoryId = c.req.param('id');
  const body = (await c.req.json().catch(() => null)) as { form_slug?: string } | null;
  const formSlug = (body?.form_slug ?? '').trim();
  if (!formSlug) return c.json({ error: 'form_slug is required' }, 400);

  const cat = await c.env.DB.prepare('SELECT id, name_gu FROM categories WHERE id = ? AND deleted_at IS NULL')
    .bind(categoryId)
    .first<{ id: string; name_gu: string }>();
  if (!cat) return c.json({ error: 'Filter not found' }, 404);

  const form = await c.env.DB.prepare('SELECT slug, title_gu FROM forms WHERE slug = ?')
    .bind(formSlug)
    .first<{ slug: string; title_gu: string }>();
  if (!form) return c.json({ error: 'Form not found' }, 404);

  await c.env.DB.prepare(
    'INSERT OR IGNORE INTO form_categories (form_slug, category_id, added_by_admin_id) VALUES (?, ?, ?)',
  )
    .bind(formSlug, categoryId, admin.adminId)
    .run();

  await writeCategoryHistory(
    c,
    admin,
    'ADD_FORM',
    categoryId,
    `Added "${form.title_gu || formSlug}" to "${cat.name_gu}"`,
    { category_id: categoryId, form_slug: formSlug, linked: false },
    { category_id: categoryId, form_slug: formSlug, linked: true },
  );
  return c.json({ ok: true });
});

adminRoutes.delete('/categories/:id/forms/:formSlug', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const categoryId = c.req.param('id');
  const formSlug = decodeURIComponent(c.req.param('formSlug'));

  const cat = await c.env.DB.prepare('SELECT id, name_gu FROM categories WHERE id = ? AND deleted_at IS NULL')
    .bind(categoryId)
    .first<{ id: string; name_gu: string }>();
  if (!cat) return c.json({ error: 'Filter not found' }, 404);

  await c.env.DB.prepare('DELETE FROM form_categories WHERE category_id = ? AND form_slug = ?')
    .bind(categoryId, formSlug)
    .run();

  await writeCategoryHistory(
    c,
    admin,
    'REMOVE_FORM',
    categoryId,
    `Removed "${formSlug}" from "${cat.name_gu}"`,
    { category_id: categoryId, form_slug: formSlug, linked: true },
    { category_id: categoryId, form_slug: formSlug, linked: false },
  );
  return c.json({ ok: true });
});

adminRoutes.get('/categories/history', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM category_change_history ORDER BY created_at DESC LIMIT 50',
  ).all();
  return c.json({ history: results }, 200, NO_CACHE_HEADERS);
});

// Atomic batch-save: validates ALL operations before writing, then runs ONE single DB.batch transaction.
// If any validation or SQL step fails, zero changes are saved.
adminRoutes.post('/categories/batch-save', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;

  const body = (await c.req.json().catch(() => null)) as { operations?: BatchCategoryOp[] } | null;
  if (!Array.isArray(body?.operations) || body.operations.length === 0) {
    return c.json({ error: 'No changes to save' }, 400);
  }
  if (body.operations.length > 100) {
    return c.json({ error: 'Too many changes in a single save (max 100)' }, 400);
  }

  // Load current state snapshots once for validation & history before_json
  const { results: currentCats } = await c.env.DB.prepare('SELECT * FROM categories').all<{
    id: string;
    slug: string;
    name_en: string;
    name_gu: string;
    icon_name: string;
    color_key?: string;
    parent_id?: string | null;
    sort_order: number;
    is_active: number;
    deleted_at: string | null;
  }>();
  const { results: currentLinks } = await c.env.DB.prepare('SELECT form_slug, category_id FROM form_categories').all<{
    form_slug: string;
    category_id: string;
  }>();
  const { results: currentForms } = await c.env.DB.prepare('SELECT slug, title_gu FROM forms').all<{
    slug: string;
    title_gu: string;
  }>();

  const catMap = new Map(currentCats.map((row) => [row.id, { ...row }]));
  const usedSlugs = new Set(currentCats.map((row) => row.slug));
  const formMap = new Map(currentForms.map((f) => [f.slug, f]));
  const tempIdMap = new Map<string, string>();
  const linkSet = new Set(currentLinks.map((l) => `${l.category_id}::${l.form_slug}`));
  const seenUndos = new Set<string>();
  const ipHash = await sha256Hex(c.req.header('CF-Connecting-IP') ?? '127.0.0.1');

  let nextSortOrder =
    currentCats.filter((x) => !x.deleted_at).reduce((m, x) => Math.max(m, x.sort_order ?? 0), 0) + 1;

  const stmts: D1PreparedStatement[] = [];
  const pushHistory = (
    action: string,
    targetId: string,
    summary: string,
    beforeObj: unknown,
    afterObj: unknown,
  ) => {
    const histId = `ch_${crypto.randomUUID()}`;
    stmts.push(
      c.env.DB.prepare(
        `INSERT INTO category_change_history (id, admin_id, admin_email, action, target_id, summary, before_json, after_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(
        histId,
        admin.adminId,
        admin.email,
        action,
        targetId,
        summary,
        beforeObj === null ? null : JSON.stringify(beforeObj),
        afterObj === null ? null : JSON.stringify(afterObj),
      ),
    );
    stmts.push(
      c.env.DB.prepare(
        'INSERT INTO admin_audit_logs (id, admin_id, action, target_type, target_id, details_json, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?)',
      ).bind(`aud_${crypto.randomUUID()}`, admin.adminId, `CATEGORY_${action}`, 'category', targetId, JSON.stringify({ summary, history_id: histId }), ipHash),
    );
  };

  const resolveCatId = (idOrTemp: string) => tempIdMap.get(idOrTemp) ?? idOrTemp;

  // Phase 1: Validate every operation and build atomic statement list
  for (let i = 0; i < body.operations.length; i++) {
    const op = body.operations[i];
    if (!op || typeof op !== 'object' || !('type' in op)) {
      return c.json({ error: `Invalid operation at index ${i}` }, 400);
    }

    if (op.type === 'create') {
      const parsed = validateCategoryPayload({ name_gu: op.name_gu, name_en: op.name_en });
      if (!parsed.ok) return c.json({ error: `Create failed: ${parsed.error}` }, 400);
      const rawParent = normalizeParentId(op.parent_id);
      const parentId = rawParent ? resolveCatId(rawParent) : null;
      if (parentId) {
        const parentRow = catMap.get(parentId);
        if (!parentRow || parentRow.deleted_at) {
          return c.json({ error: `Parent folder not found for "${parsed.name_gu}"` }, 404);
        }
      }
      let slug = parsed.slug;
      if (usedSlugs.has(slug)) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
      usedSlugs.add(slug);
      const id = `cat-${crypto.randomUUID().slice(0, 8)}`;
      const iconName = sanitizeIconName(op.icon_name || 'folder');
      const colorKey = sanitizeColorKey(op.color_key || 'orange');
      const sortOrder = nextSortOrder++;
      tempIdMap.set(op.temp_id, id);
      const created = { id, slug, name_en: parsed.name_en, name_gu: parsed.name_gu, icon_name: iconName, color_key: colorKey, parent_id: parentId, sort_order: sortOrder, is_active: 1, deleted_at: null };
      catMap.set(id, created);
      stmts.push(
        c.env.DB.prepare(
          'INSERT INTO categories (id, slug, name_en, name_gu, icon_name, color_key, parent_id, sort_order, is_active, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, NULL)',
        ).bind(id, slug, parsed.name_en, parsed.name_gu, iconName, colorKey, parentId, sortOrder),
      );
      pushHistory('CREATE', id, `Created folder "${parsed.name_gu}"`, null, created);
    } else if (op.type === 'update') {
      const targetId = resolveCatId(op.id);
      const existing = catMap.get(targetId);
      if (!existing || existing.deleted_at) {
        return c.json({ error: `Filter not found for update: ${op.id}` }, 404);
      }
      const nextNameGu = typeof op.name_gu === 'string' ? op.name_gu.trim() : existing.name_gu;
      const nextNameEn = typeof op.name_en === 'string' ? op.name_en.trim() : existing.name_en;
      const nextActive = typeof op.is_active === 'boolean' ? (op.is_active ? 1 : 0) : existing.is_active;
      const nextIcon = typeof op.icon_name === 'string' ? sanitizeIconName(op.icon_name) : existing.icon_name;
      const nextColor = typeof op.color_key === 'string' ? sanitizeColorKey(op.color_key) : (existing.color_key || 'orange');
      const prevParentId = normalizeParentId(existing.parent_id);
      const nextParentId = Object.prototype.hasOwnProperty.call(op, 'parent_id')
        ? (normalizeParentId(op.parent_id) ? resolveCatId(normalizeParentId(op.parent_id)!) : null)
        : prevParentId;
      if (!nextNameGu) return c.json({ error: 'Gujarati filter name cannot be empty' }, 400);
      if (nextParentId !== prevParentId && nextParentId !== null) {
        const parentRow = catMap.get(nextParentId);
        if (!parentRow || parentRow.deleted_at) {
          return c.json({ error: `Parent folder not found for move: ${op.parent_id}` }, 404);
        }
        if (wouldCreateCycle(catMap, targetId, nextParentId)) {
          return c.json({ error: 'Cannot move a folder inside itself or its own subfolder' }, 400);
        }
      }

      const isToggleOnly =
        typeof op.is_active === 'boolean' &&
        nextNameGu === existing.name_gu &&
        nextNameEn === existing.name_en &&
        nextIcon === existing.icon_name &&
        nextColor === (existing.color_key || 'orange') &&
        nextParentId === prevParentId;
      const action = isToggleOnly ? 'TOGGLE_ACTIVE' : 'RENAME';
      const summary = isToggleOnly
        ? `${nextActive ? 'Showed' : 'Hid'} folder "${nextNameGu}"`
        : `Updated folder "${existing.name_gu}" -> "${nextNameGu}"`;

      stmts.push(
        c.env.DB.prepare('UPDATE categories SET name_gu = ?, name_en = ?, icon_name = ?, color_key = ?, parent_id = ?, is_active = ? WHERE id = ?').bind(
          nextNameGu,
          nextNameEn,
          nextIcon,
          nextColor,
          nextParentId,
          nextActive,
          targetId,
        ),
      );
      pushHistory(
        action,
        targetId,
        summary,
        { name_gu: existing.name_gu, name_en: existing.name_en, icon_name: existing.icon_name, color_key: existing.color_key || 'orange', parent_id: prevParentId, is_active: existing.is_active },
        { name_gu: nextNameGu, name_en: nextNameEn, icon_name: nextIcon, color_key: nextColor, parent_id: nextParentId, is_active: nextActive },
      );
      catMap.set(targetId, { ...existing, name_gu: nextNameGu, name_en: nextNameEn, icon_name: nextIcon, color_key: nextColor, parent_id: nextParentId, is_active: nextActive });
    } else if (op.type === 'reorder') {
      if (!Array.isArray(op.ordered_ids) || op.ordered_ids.length === 0) {
        return c.json({ error: 'Invalid reorder payload' }, 400);
      }
      const beforeOrder = Array.from(catMap.values())
        .filter((r) => !r.deleted_at)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((r) => ({ id: r.id, sort_order: r.sort_order }));
      const resolvedIds = op.ordered_ids.map(resolveCatId);
      for (const id of resolvedIds) {
        const row = catMap.get(id);
        if (!row || row.deleted_at) return c.json({ error: `Filter not found for reorder: ${id}` }, 404);
      }
      resolvedIds.forEach((id, idx) => {
        stmts.push(c.env.DB.prepare('UPDATE categories SET sort_order = ? WHERE id = ?').bind(idx + 1, id));
        const row = catMap.get(id)!;
        row.sort_order = idx + 1;
      });
      pushHistory(
        'REORDER',
        'all',
        `Reordered ${resolvedIds.length} filters`,
        { order: beforeOrder },
        { order: resolvedIds.map((id, idx) => ({ id, sort_order: idx + 1 })) },
      );
    } else if (op.type === 'delete') {
      const targetId = resolveCatId(op.id);
      const existing = catMap.get(targetId);
      if (!existing || existing.deleted_at) {
        return c.json({ error: `Filter not found for delete: ${op.id}` }, 404);
      }
      const linkedSlugs = Array.from(linkSet)
        .filter((k) => k.startsWith(`${targetId}::`))
        .map((k) => k.slice(targetId.length + 2));
      const parentId = normalizeParentId(existing.parent_id);
      const childIds: string[] = [];
      for (const row of catMap.values()) {
        if (!row.deleted_at && normalizeParentId(row.parent_id) === targetId) {
          childIds.push(row.id);
          row.parent_id = parentId;
        }
      }

      stmts.push(c.env.DB.prepare('UPDATE categories SET parent_id = ? WHERE parent_id = ? AND deleted_at IS NULL').bind(parentId, targetId));
      stmts.push(
        c.env.DB.prepare("UPDATE categories SET is_active = 0, deleted_at = datetime('now') WHERE id = ?").bind(targetId),
      );
      stmts.push(c.env.DB.prepare('DELETE FROM form_categories WHERE category_id = ?').bind(targetId));
      for (const s of linkedSlugs) linkSet.delete(`${targetId}::${s}`);
      pushHistory(
        'DELETE',
        targetId,
        `Deleted folder "${existing.name_gu}" (${linkedSlugs.length} link(s) detached, ${childIds.length} subfolder(s) moved up; forms kept)`,
        { category: { ...existing, parent_id: parentId }, form_slugs: linkedSlugs, child_ids: childIds },
        { deleted: true },
      );
      catMap.set(targetId, { ...existing, is_active: 0, deleted_at: new Date().toISOString() });
    } else if (op.type === 'add_form') {
      const targetId = resolveCatId(op.category_id);
      const cat = catMap.get(targetId);
      if (!cat || cat.deleted_at) return c.json({ error: `Filter not found: ${op.category_id}` }, 404);
      const form = formMap.get(op.form_slug);
      if (!form) return c.json({ error: `Form not found: ${op.form_slug}` }, 404);

      stmts.push(
        c.env.DB.prepare(
          'INSERT OR IGNORE INTO form_categories (form_slug, category_id, added_by_admin_id) VALUES (?, ?, ?)',
        ).bind(op.form_slug, targetId, admin.adminId),
      );
      linkSet.add(`${targetId}::${op.form_slug}`);
      pushHistory(
        'ADD_FORM',
        targetId,
        `Added "${form.title_gu || op.form_slug}" to "${cat.name_gu}"`,
        { category_id: targetId, form_slug: op.form_slug, linked: false },
        { category_id: targetId, form_slug: op.form_slug, linked: true },
      );
    } else if (op.type === 'remove_form') {
      const targetId = resolveCatId(op.category_id);
      const cat = catMap.get(targetId);
      if (!cat || cat.deleted_at) return c.json({ error: `Filter not found: ${op.category_id}` }, 404);
      const formTitle = formMap.get(op.form_slug)?.title_gu || op.form_slug;

      stmts.push(
        c.env.DB.prepare('DELETE FROM form_categories WHERE category_id = ? AND form_slug = ?').bind(
          targetId,
          op.form_slug,
        ),
      );
      linkSet.delete(`${targetId}::${op.form_slug}`);
      pushHistory(
        'REMOVE_FORM',
        targetId,
        `Removed "${formTitle}" from "${cat.name_gu}"`,
        { category_id: targetId, form_slug: op.form_slug, linked: true },
        { category_id: targetId, form_slug: op.form_slug, linked: false },
      );
    } else if (op.type === 'undo') {
      if (seenUndos.has(op.history_id)) {
        return c.json({ error: `Duplicate undo for ${op.history_id}` }, 409);
      }
      seenUndos.add(op.history_id);
      const row = await c.env.DB.prepare('SELECT * FROM category_change_history WHERE id = ?')
        .bind(op.history_id)
        .first<{
          id: string;
          action: string;
          target_id: string;
          summary: string;
          before_json: string | null;
          undone_at: string | null;
        }>();
      if (!row) return c.json({ error: `History item not found: ${op.history_id}` }, 404);
      if (row.undone_at) return c.json({ error: `Change already undone: ${row.summary}` }, 409);

      if (row.action === 'CREATE') {
        stmts.push(
          c.env.DB.prepare("UPDATE categories SET is_active = 0, deleted_at = datetime('now') WHERE id = ?").bind(row.target_id),
        );
        stmts.push(c.env.DB.prepare('DELETE FROM form_categories WHERE category_id = ?').bind(row.target_id));
      } else if (row.action === 'RENAME' || row.action === 'TOGGLE_ACTIVE') {
        const before = safeJsonParse<{ name_gu: string; name_en: string; icon_name?: string; color_key?: string; parent_id?: string | null; is_active: number } | null>(row.before_json, null);
        if (!before) return c.json({ error: 'Missing undo snapshot' }, 400);
        const hasParentProp = Object.prototype.hasOwnProperty.call(before, 'parent_id');
        if (before.icon_name || before.color_key || hasParentProp) {
          stmts.push(
            c.env.DB.prepare(
              hasParentProp
                ? 'UPDATE categories SET name_gu = ?, name_en = ?, icon_name = COALESCE(?, icon_name), color_key = COALESCE(?, color_key), parent_id = ?, is_active = ? WHERE id = ?'
                : 'UPDATE categories SET name_gu = ?, name_en = ?, icon_name = COALESCE(?, icon_name), color_key = COALESCE(?, color_key), is_active = ? WHERE id = ?',
            ).bind(
              ...(hasParentProp
                ? [
                    before.name_gu,
                    before.name_en,
                    before.icon_name ? sanitizeIconName(before.icon_name) : null,
                    before.color_key ? sanitizeColorKey(before.color_key) : null,
                    normalizeParentId(before.parent_id),
                    before.is_active,
                    row.target_id,
                  ]
                : [
                    before.name_gu,
                    before.name_en,
                    before.icon_name ? sanitizeIconName(before.icon_name) : null,
                    before.color_key ? sanitizeColorKey(before.color_key) : null,
                    before.is_active,
                    row.target_id,
                  ]),
            ),
          );
        } else {
          stmts.push(
            c.env.DB.prepare('UPDATE categories SET name_gu = ?, name_en = ?, is_active = ? WHERE id = ?').bind(
              before.name_gu,
              before.name_en,
              before.is_active,
              row.target_id,
            ),
          );
        }
      } else if (row.action === 'REORDER') {
        const before = safeJsonParse<{ order?: Array<{ id: string; sort_order: number }> } | null>(row.before_json, null);
        if (!before?.order) return c.json({ error: 'Missing undo snapshot' }, 400);
        for (const item of before.order) {
          stmts.push(c.env.DB.prepare('UPDATE categories SET sort_order = ? WHERE id = ?').bind(item.sort_order, item.id));
        }
      } else if (row.action === 'DELETE') {
        const before = safeJsonParse<{ category?: { id: string; is_active: number; parent_id?: string | null }; form_slugs?: string[]; child_ids?: string[] } | null>(
          row.before_json,
          null,
        );
        if (!before?.category) return c.json({ error: 'Missing undo snapshot' }, 400);
        stmts.push(
          c.env.DB.prepare('UPDATE categories SET is_active = ?, deleted_at = NULL WHERE id = ?').bind(
            before.category.is_active,
            before.category.id,
          ),
        );
        for (const cid of before.child_ids ?? []) {
          stmts.push(
            c.env.DB.prepare('UPDATE categories SET parent_id = ? WHERE id = ? AND deleted_at IS NULL').bind(
              before.category.id,
              cid,
            ),
          );
        }
        for (const slug of before.form_slugs ?? []) {
          stmts.push(
            c.env.DB.prepare('INSERT OR IGNORE INTO form_categories (form_slug, category_id, added_by_admin_id) VALUES (?, ?, ?)').bind(
              slug,
              before.category.id,
              admin.adminId,
            ),
          );
        }
      } else if (row.action === 'ADD_FORM') {
        const before = safeJsonParse<{ category_id: string; form_slug: string } | null>(row.before_json, null);
        if (!before) return c.json({ error: 'Missing undo snapshot' }, 400);
        stmts.push(
          c.env.DB.prepare('DELETE FROM form_categories WHERE category_id = ? AND form_slug = ?').bind(
            before.category_id,
            before.form_slug,
          ),
        );
      } else if (row.action === 'REMOVE_FORM') {
        const before = safeJsonParse<{ category_id: string; form_slug: string } | null>(row.before_json, null);
        if (!before) return c.json({ error: 'Missing undo snapshot' }, 400);
        stmts.push(
          c.env.DB.prepare('INSERT OR IGNORE INTO form_categories (form_slug, category_id, added_by_admin_id) VALUES (?, ?, ?)').bind(
            before.form_slug,
            before.category_id,
            admin.adminId,
          ),
        );
      } else {
        return c.json({ error: `Cannot undo action ${row.action}` }, 400);
      }

      stmts.push(
        c.env.DB.prepare(
          "UPDATE category_change_history SET undone_at = datetime('now'), undone_by_admin_id = ? WHERE id = ?",
        ).bind(admin.adminId, op.history_id),
      );
      pushHistory('UNDO', row.target_id, `Undid: ${row.summary}`, { reverted_id: op.history_id }, null);
    } else {
      return c.json({ error: `Unsupported operation type` }, 400);
    }
  }

  // Phase 2: Execute ALL statements atomically (all-or-nothing transaction in D1 SQLite)
  await c.env.DB.batch(stmts);
  return c.json({ ok: true, applied: body.operations.length }, 200, NO_CACHE_HEADERS);
});

adminRoutes.post('/categories/history/:logId/undo', async (c) => {
  const admin = await requireAdmin(c);
  if (admin instanceof Response) return admin;
  const logId = c.req.param('logId');
  const row = await c.env.DB.prepare('SELECT * FROM category_change_history WHERE id = ?')
    .bind(logId)
    .first<{
      id: string;
      action: string;
      target_id: string;
      summary: string;
      before_json: string | null;
      after_json: string | null;
      undone_at: string | null;
    }>();
  if (!row) return c.json({ error: 'History item not found' }, 404);
  if (row.undone_at) return c.json({ error: 'This change has already been undone' }, 409);

  if (row.action === 'CREATE') {
    await c.env.DB.batch([
      c.env.DB.prepare("UPDATE categories SET is_active = 0, deleted_at = datetime('now') WHERE id = ?").bind(row.target_id),
      c.env.DB.prepare('DELETE FROM form_categories WHERE category_id = ?').bind(row.target_id),
    ]);
  } else if (row.action === 'RENAME' || row.action === 'TOGGLE_ACTIVE') {
    const before = safeJsonParse<{ name_gu: string; name_en: string; icon_name?: string; color_key?: string; is_active: number } | null>(row.before_json, null);
    if (!before) return c.json({ error: 'Missing undo snapshot' }, 400);
    if (before.icon_name || before.color_key) {
      await c.env.DB.prepare('UPDATE categories SET name_gu = ?, name_en = ?, icon_name = COALESCE(?, icon_name), color_key = COALESCE(?, color_key), is_active = ? WHERE id = ?')
        .bind(
          before.name_gu,
          before.name_en,
          before.icon_name ? sanitizeIconName(before.icon_name) : null,
          before.color_key ? sanitizeColorKey(before.color_key) : null,
          before.is_active,
          row.target_id,
        )
        .run();
    } else {
      await c.env.DB.prepare('UPDATE categories SET name_gu = ?, name_en = ?, is_active = ? WHERE id = ?')
        .bind(before.name_gu, before.name_en, before.is_active, row.target_id)
        .run();
    }
  } else if (row.action === 'REORDER') {
    const before = safeJsonParse<{ order?: Array<{ id: string; sort_order: number }> } | null>(row.before_json, null);
    if (!before?.order) return c.json({ error: 'Missing undo snapshot' }, 400);
    await c.env.DB.batch(
      before.order.map((item) =>
        c.env.DB.prepare('UPDATE categories SET sort_order = ? WHERE id = ?').bind(item.sort_order, item.id),
      ),
    );
  } else if (row.action === 'DELETE') {
    const before = safeJsonParse<{ category?: { id: string; is_active: number; parent_id?: string | null }; form_slugs?: string[]; child_ids?: string[] } | null>(
      row.before_json,
      null,
    );
    if (!before?.category) return c.json({ error: 'Missing undo snapshot' }, 400);
    const stmts = [
      c.env.DB.prepare('UPDATE categories SET is_active = ?, deleted_at = NULL WHERE id = ?').bind(
        before.category.is_active,
        before.category.id,
      ),
      ...(before.child_ids ?? []).map((cid) =>
        c.env.DB.prepare('UPDATE categories SET parent_id = ? WHERE id = ? AND deleted_at IS NULL').bind(
          before.category!.id,
          cid,
        ),
      ),
      ...(before.form_slugs ?? []).map((slug) =>
        c.env.DB.prepare('INSERT OR IGNORE INTO form_categories (form_slug, category_id, added_by_admin_id) VALUES (?, ?, ?)')
          .bind(slug, before.category!.id, admin.adminId),
      ),
    ];
    await c.env.DB.batch(stmts);
  } else if (row.action === 'ADD_FORM') {
    const before = safeJsonParse<{ category_id: string; form_slug: string } | null>(row.before_json, null);
    if (!before) return c.json({ error: 'Missing undo snapshot' }, 400);
    await c.env.DB.prepare('DELETE FROM form_categories WHERE category_id = ? AND form_slug = ?')
      .bind(before.category_id, before.form_slug)
      .run();
  } else if (row.action === 'REMOVE_FORM') {
    const before = safeJsonParse<{ category_id: string; form_slug: string } | null>(row.before_json, null);
    if (!before) return c.json({ error: 'Missing undo snapshot' }, 400);
    await c.env.DB.prepare(
      'INSERT OR IGNORE INTO form_categories (form_slug, category_id, added_by_admin_id) VALUES (?, ?, ?)',
    )
      .bind(before.form_slug, before.category_id, admin.adminId)
      .run();
  } else {
    return c.json({ error: `Cannot undo action ${row.action}` }, 400);
  }

  await c.env.DB.prepare(
    "UPDATE category_change_history SET undone_at = datetime('now'), undone_by_admin_id = ? WHERE id = ?",
  )
    .bind(admin.adminId, logId)
    .run();

  await writeCategoryHistory(c, admin, 'UNDO', row.target_id, `Undid: ${row.summary}`, { reverted_id: logId }, null);
  return c.json({ ok: true });
});
