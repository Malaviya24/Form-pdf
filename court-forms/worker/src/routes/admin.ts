import { Hono } from 'hono';
import type { Context } from 'hono';
import { generateTempPassword, hashPassword, sha256Hex, signJwt, verifyJwt, verifyPassword } from '../crypto';
import { getJwtSecret } from './auth';
import { compareDocxWithFields, inspectDocxPlaceholders } from '../lib/docxInspector';
import { normalizeAdminFieldType } from '../lib/fieldConstraints';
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
  const q = (c.req.query('q') ?? '').trim().toLowerCase();
  const limit = Math.min(Math.max(Number(c.req.query('limit') ?? 50), 1), 200);
  const offset = Math.max(Number(c.req.query('offset') ?? 0), 0);

  const sql = q
    ? `SELECT id, mobile, display_name, token_version, force_password_change, failed_login_count, locked_until, is_active, created_at, last_login_at
       FROM users WHERE mobile LIKE ? OR LOWER(display_name) LIKE ? ORDER BY created_at DESC LIMIT ? OFFSET ?`
    : `SELECT id, mobile, display_name, token_version, force_password_change, failed_login_count, locked_until, is_active, created_at, last_login_at
       FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?`;

  const res = q
    ? await c.env.DB.prepare(sql).bind(`%${q}%`, `%${q}%`, limit, offset).all()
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
