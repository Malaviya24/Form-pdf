import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../../../worker/src/index';
import { signJwt } from '../../../../worker/src/crypto';
import type { Env } from '../../../../worker/src/types';

function createD1FromSqlite(db: DatabaseSync) {
  const wrapStmt = (sql: string, bound: unknown[] = []) => ({
    bind: (...vals: unknown[]) => wrapStmt(sql, vals),
    all: async () => ({ results: db.prepare(sql).all(...(bound as Array<string | number | null>)), success: true }),
    first: async () => db.prepare(sql).get(...(bound as Array<string | number | null>)) ?? null,
    run: async () => {
      const info = db.prepare(sql).run(...(bound as Array<string | number | null>));
      return { success: true, meta: { changes: Number(info.changes ?? 0) } };
    },
  });
  return {
    prepare: (sql: string) => wrapStmt(sql),
    batch: async (stmts: Array<{ run: () => Promise<unknown> }>) => {
      const out = [];
      for (const s of stmts) out.push(await s.run());
      return out;
    },
  };
}

function createMemoryR2() {
  const store = new Map<string, { body: Uint8Array; contentType: string }>();
  return {
    store,
    put: async (key: string, val: string | ArrayBuffer | Uint8Array, opts?: { httpMetadata?: { contentType?: string } }) => {
      const bytes =
        typeof val === 'string'
          ? new TextEncoder().encode(val)
          : val instanceof Uint8Array
            ? val.slice()
            : new Uint8Array(val.slice(0));
      store.set(key, { body: bytes, contentType: opts?.httpMetadata?.contentType || 'application/octet-stream' });
    },
    get: async (key: string) => {
      const hit = store.get(key);
      if (!hit) return null;
      return {
        body: hit.body.slice(),
        text: async () => new TextDecoder().decode(hit.body),
        arrayBuffer: async () => hit.body.slice().buffer,
        httpEtag: '"mock"',
      };
    },
  };
}

const JWT_SECRET = 'test-secret-for-studio-e2e-123456';
const ADMIN_API = '/api/cf-ctrl-8f4k9m2x7p/studio';

describe('Admin PDF Form Studio End-to-End (SQLite + R2 + Worker Routes)', () => {
  let db: DatabaseSync;
  let r2: ReturnType<typeof createMemoryR2>;
  let env: Env;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    db = new DatabaseSync(':memory:');
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0001_init.sql'), 'utf8'));
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0007_flow_template_mode.sql'), 'utf8'));
    db.exec(`
      INSERT INTO admin_users (id, email, display_name, password_hash, password_salt, role, is_active)
      VALUES ('adm-1', 'admin@test.local', 'Admin', 'h', 's', 'super_admin', 1);
      INSERT INTO users (id, mobile, display_name, password_hash, password_salt, token_version, is_active)
      VALUES ('usr-1', '9825012345', 'Citizen', 'h', 's', 1, 1);
      INSERT INTO categories (id, slug, name_en, name_gu, icon_name, sort_order, is_active)
      VALUES ('cat-6', 'janseva', 'Jan Seva', 'જનસેવા', 'folder', 6, 1);
    `);
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0017_form_filters_many_to_many.sql'), 'utf8'));
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0019_category_icon_and_color.sql'), 'utf8'));
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0020_admin_pdf_form_studio.sql'), 'utf8'));
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0021_nested_folders.sql'), 'utf8'));

    r2 = createMemoryR2();
    env = {
      DB: createD1FromSqlite(db) as unknown as D1Database,
      PDF_BUCKET: r2 as unknown as R2Bucket,
      APP_NAME: 'Court Forms Test',
      ENVIRONMENT: 'production',
      JWT_ISSUER: 'court-forms',
      CORS_ORIGIN: '*',
      JWT_SECRET,
      DEV_ADMIN_BYPASS: 'false',
    };
    adminToken = await signJwt({ sub: 'adm-1', kind: 'admin', tv: 1, role: 'super_admin', email: 'admin@test.local' }, JWT_SECRET, 'court-forms', 3600);
    userToken = await signJwt({ sub: 'usr-1', kind: 'user', tv: 1, mobile: '9825012345' }, JWT_SECRET, 'court-forms', 3600);
  });

  it('rejects non-admin access and runs full upload -> draft -> sanitize -> review gate -> publish -> draft isolation -> unpublish -> rollback', async () => {
    // 1. Auth gate
    expect((await app.request(`${ADMIN_API}/forms`, {}, env)).status).toBe(401);
    expect((await app.request(`${ADMIN_API}/forms`, { headers: { Authorization: `Bearer ${userToken}` } }, env)).status).toBe(401);

    // 2. Status reports AI inactive cleanly without GEMINI_API_KEY
    const statusRes = await app.request(`${ADMIN_API}/status`, { headers: { Authorization: `Bearer ${adminToken}` } }, env);
    expect(statusRes.status).toBe(200);
    expect((await statusRes.json()) as { ai_configured: boolean }).toEqual({ ai_configured: false, model: null });

    // 3. Create new studio draft
    const createRes = await app.request(`${ADMIN_API}/forms`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: 'delayed-birth-demo',
        category_id: 'cat-6',
        title_gu: 'જન્મ નોંધણી અરજી ડેમો',
        title_en: 'Delayed Birth Demo',
        official_form_code: 'NEW-60',
      }),
    }, env);
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as { id: string; slug: string };

    // 4. Upload private source PDF
    const fd = new FormData();
    const fakePdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, ...new Uint8Array(150)]);
    fd.append('pdf', new File([fakePdf], 'sample.pdf', { type: 'application/pdf' }));
    fd.append('page_count', '1');
    const upRes = await app.request(`${ADMIN_API}/forms/${created.id}/upload-source`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: fd,
    }, env);
    expect(upRes.status).toBe(200);

    // Source PDF stream requires admin auth
    expect((await app.request(`${ADMIN_API}/forms/${created.id}/source-pdf`, {}, env)).status).toBe(401);
    expect((await app.request(`${ADMIN_API}/forms/${created.id}/source-pdf`, { headers: { Authorization: `Bearer ${adminToken}` } }, env)).status).toBe(200);

    // AI draft gracefully returns 503 when GEMINI_API_KEY not configured
    const aiRes = await app.request(`${ADMIN_API}/forms/${created.id}/ai-draft`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }, env);
    expect(aiRes.status).toBe(503);

    // 5. Save draft containing <script> -> sanitizer strips script
    const saveRes = await app.request(`${ADMIN_API}/forms/${created.id}/draft`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        schema: [{ id: 'name', label: 'અરજદારનું નામ', type: 'text', required: true }],
        template_html: '<div class="df-page"><script>alert(1)</script><p>LIVE-V1 {{name|blank:120}}</p></div>',
        typo_notes: 'No typos',
        category_ids: ['cat-6'],
      }),
    }, env);
    expect(saveRes.status).toBe(200);
    const saved = (await saveRes.json()) as { template_html: string };
    expect(saved.template_html).not.toContain('<script');

    // 6. Publish blocked when 6 verification checkboxes are incomplete
    const blockedPub = await app.request(`${ADMIN_API}/forms/${created.id}/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ review_checks: { empty_ok: true } }),
    }, env);
    expect(blockedPub.status).toBe(400);

    // Still hidden publicly
    expect((await app.request('/api/forms/delayed-birth-demo/dynamic-bundle', {}, env)).status).toBe(404);

    // 7. Complete all 6 checkboxes & publish -> immediately live!
    const allChecks = {
      empty_ok: true,
      normal_ok: true,
      long_ok: true,
      verbatim_ok: true,
      page_count_ok: true,
      no_sample_data_ok: true,
    };
    const pubRes = await app.request(`${ADMIN_API}/forms/${created.id}/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ review_checks: allChecks }),
    }, env);
    expect(pubRes.status).toBe(200);

    // Public dynamic bundle serves published form and NEVER exposes source_pdf_r2_key
    const bundleRes = await app.request('/api/forms/delayed-birth-demo/dynamic-bundle', {}, env);
    expect(bundleRes.status).toBe(200);
    const bundleJson = (await bundleRes.json()) as { template_html: string; form: Record<string, unknown> };
    expect(bundleJson.template_html).toContain('LIVE-V1');
    expect(bundleJson.form.source_pdf_r2_key).toBeUndefined();

    const listRes = await app.request('/api/forms?limit=50', {}, env);
    const listJson = (await listRes.json()) as { forms: Array<Record<string, unknown>> };
    const hit = listJson.forms.find((f) => f.slug === 'delayed-birth-demo');
    expect(hit).toBeDefined();
    expect(hit?.source_pdf_r2_key).toBeUndefined();
    expect(hit?.review_checks_json).toBeUndefined();

    // 8. Draft isolation: editing a published form does NOT overwrite the live published version!
    await app.request(`${ADMIN_API}/forms/${created.id}/draft`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        schema: [{ id: 'name', label: 'અરજદારનું નામ', type: 'text', required: true }],
        template_html: '<div class="df-page"><p>UNPUBLISHED-EDIT {{name|blank:120}}</p></div>',
      }),
    }, env);
    const liveAfterDraft = (await (await app.request('/api/forms/delayed-birth-demo/dynamic-bundle', {}, env)).json()) as {
      template_html: string;
    };
    expect(liveAfterDraft.template_html).toContain('LIVE-V1');
    expect(liveAfterDraft.template_html).not.toContain('UNPUBLISHED-EDIT');

    // 9. Publish v2, then Rollback to v1
    await app.request(`${ADMIN_API}/forms/${created.id}/publish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ review_checks: allChecks }),
    }, env);
    expect(((await (await app.request('/api/forms/delayed-birth-demo/dynamic-bundle', {}, env)).json()) as { template_html: string }).template_html).toContain('UNPUBLISHED-EDIT');

    const rbRes = await app.request(`${ADMIN_API}/forms/${created.id}/rollback/1`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    }, env);
    expect(rbRes.status).toBe(200);
    expect(((await (await app.request('/api/forms/delayed-birth-demo/dynamic-bundle', {}, env)).json()) as { template_html: string }).template_html).toContain('LIVE-V1');

    // 10. Unpublish hides form immediately from public API
    await app.request(`${ADMIN_API}/forms/${created.id}/unpublish`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adminToken}` },
    }, env);
    expect((await app.request('/api/forms/delayed-birth-demo/dynamic-bundle', {}, env)).status).toBe(404);
  });
});
