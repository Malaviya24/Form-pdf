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
    all: async () => {
      const stmt = db.prepare(sql);
      const results = stmt.all(...(bound as Array<string | number | null>));
      return { results, success: true };
    },
    first: async () => {
      const stmt = db.prepare(sql);
      return stmt.get(...(bound as Array<string | number | null>)) ?? null;
    },
    run: async () => {
      const stmt = db.prepare(sql);
      const info = stmt.run(...(bound as Array<string | number | null>));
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

const JWT_SECRET = 'test-secret-for-task-c-filters-123456';
const ADMIN_API = '/api/cf-ctrl-8f4k9m2x7p';

describe('Task C: Admin-managed Form Filters (Real SQLite + Worker Routes)', () => {
  let db: DatabaseSync;
  let env: Env;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    db = new DatabaseSync(':memory:');
    const initSql = fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0001_init.sql'), 'utf8');
    db.exec(initSql);
    // Add columns added in 0007/0010 so forms queries match live D1 schema
    db.exec("ALTER TABLE forms ADD COLUMN render_mode TEXT NOT NULL DEFAULT 'overlay';");
    db.exec("ALTER TABLE forms ADD COLUMN template_r2_key TEXT NOT NULL DEFAULT '';");

    // Seed baseline category & forms (1 published + 1 draft)
    db.exec(`
      INSERT INTO admin_users (id, email, display_name, password_hash, password_salt, role, is_active)
      VALUES ('adm-1', 'admin@test.local', 'Admin', 'h', 's', 'super_admin', 1);
      INSERT INTO users (id, mobile, display_name, password_hash, password_salt, token_version, is_active)
      VALUES ('usr-1', '9825012345', 'Citizen', 'h', 's', 1, 1);
      INSERT INTO categories (id, slug, name_en, name_gu, icon_name, sort_order, is_active)
      VALUES ('cat-6', 'janseva', 'Jan Seva', 'જનસેવા', 'folder', 6, 1);
      INSERT INTO forms (id, slug, category_id, title_en, title_gu, pdf_r2_key, status, render_mode) VALUES
        ('f-pub-1', 'closing-pursis-court', 'cat-6', 'Closing Pursis', 'ક્લોજીગ પુરસીસ', 'k1', 'published', 'html_flow'),
        ('f-pub-2', 'income-certificate', 'cat-6', 'Income Cert', 'આવકનો દાખલો', 'k2', 'published', 'overlay'),
        ('f-draft-1', 'future-court-draft', 'cat-6', 'Future Court Draft', 'ડ્રાફ્ટ કોર્ટ ફોર્મ', 'k3', 'draft', 'html_flow');
    `);

    // Apply Task C migration 0017 and Task D migration 0019 (0018 reserved for Task B)
    const migSql = fs.readFileSync(
      path.resolve(__dirname, '../../../../worker/migrations/0017_form_filters_many_to_many.sql'),
      'utf8',
    );
    db.exec(migSql);
    const mig19Sql = fs.readFileSync(
      path.resolve(__dirname, '../../../../worker/migrations/0019_category_icon_and_color.sql'),
      'utf8',
    );
    db.exec(mig19Sql);
    // Apply 0007 form_versions columns + 0020 Admin PDF Form Studio migration
    db.exec("ALTER TABLE form_versions ADD COLUMN render_mode TEXT NOT NULL DEFAULT 'overlay';");
    db.exec("ALTER TABLE form_versions ADD COLUMN template_r2_key TEXT NOT NULL DEFAULT '';");
    const mig20Sql = fs.readFileSync(
      path.resolve(__dirname, '../../../../worker/migrations/0020_admin_pdf_form_studio.sql'),
      'utf8',
    );
    db.exec(mig20Sql);
    const mig21Sql = fs.readFileSync(
      path.resolve(__dirname, '../../../../worker/migrations/0021_nested_folders.sql'),
      'utf8',
    );
    db.exec(mig21Sql);

    env = {
      DB: createD1FromSqlite(db) as unknown as Env['DB'],
      JWT_SECRET,
      JWT_ISSUER: 'court-forms',
      ADMIN_API_PREFIX: ADMIN_API,
      ENVIRONMENT: 'preview',
      DEV_ADMIN_BYPASS: 'false',
    } as Env;

    adminToken = await signJwt({ sub: 'adm-1', kind: 'admin', tv: 1, role: 'super_admin', email: 'admin@test.local' }, JWT_SECRET, 'court-forms', 3600);
    userToken = await signJwt({ sub: 'usr-1', kind: 'user', tv: 1 }, JWT_SECRET, 'court-forms', 3600);
  });

  const adminReq = (url: string, init?: RequestInit) =>
    app.request(
      url,
      {
        ...init,
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
          ...(init?.headers || {}),
        },
      },
      env,
    );

  it('rejects unauthenticated and non-admin user requests on admin filter endpoints', async () => {
    const rNoAuth = await app.request(`${ADMIN_API}/categories`, {}, env);
    expect(rNoAuth.status).toBe(401);

    const rUser = await app.request(
      `${ADMIN_API}/categories`,
      { headers: { Authorization: `Bearer ${userToken}` } },
      env,
    );
    expect(rUser.status).toBe(401);

    const rAdmin = await adminReq(`${ADMIN_API}/categories`);
    expect(rAdmin.status).toBe(200);
  });

  it('shows active empty filters publicly (0 count), excludes draft forms, supports many-to-many without duplicates, rename, hide, safe delete & undo', async () => {
    // Initially cat-court ("કોર્ટ ફોર્મ") has 0 forms -> visible publicly with form_count = 0
    const pubCatsInit = (await (await app.request('/api/categories', {}, env)).json()) as {
      categories: Array<{ slug: string; name_gu: string; form_count: number }>;
    };
    expect(pubCatsInit.categories.find((c) => c.slug === 'court-forms')?.form_count).toBe(0);
    expect(pubCatsInit.categories.find((c) => c.slug === 'janseva')?.form_count).toBe(2);

    // Add a DRAFT form to cat-court -> still excluded from public count (remains 0)!
    expect(
      (await adminReq(`${ADMIN_API}/categories/cat-court/forms`, {
        method: 'POST',
        body: JSON.stringify({ form_slug: 'future-court-draft' }),
      })).status,
    ).toBe(200);
    const pubAfterDraft = (await (await app.request('/api/categories', {}, env)).json()) as {
      categories: Array<{ slug: string; form_count: number }>;
    };
    expect(pubAfterDraft.categories.find((c) => c.slug === 'court-forms')?.form_count).toBe(0);

    // Add a PUBLISHED form (closing-pursis-court) to cat-court (it stays in cat-6 too!)
    expect(
      (await adminReq(`${ADMIN_API}/categories/cat-court/forms`, {
        method: 'POST',
        body: JSON.stringify({ form_slug: 'closing-pursis-court' }),
      })).status,
    ).toBe(200);

    // Public /api/categories now shows કોર્ટ ફોર્મ with count = 1 (draft excluded!)
    const pubCatsLive = (await (await app.request('/api/categories', {}, env)).json()) as {
      categories: Array<{ slug: string; name_gu: string; form_count: number }>;
    };
    const courtCat = pubCatsLive.categories.find((c) => c.slug === 'court-forms');
    expect(courtCat?.name_gu).toBe('કોર્ટ ફોર્મ');
    expect(courtCat?.form_count).toBe(1);

    // Public /api/forms?category=court-forms returns only published form
    const courtForms = (await (await app.request('/api/forms?category=court-forms', {}, env)).json()) as {
      forms: Array<{ slug: string }>;
      total: number;
    };
    expect(courtForms.total).toBe(1);
    expect(courtForms.forms.map((f) => f.slug)).toEqual(['closing-pursis-court']);

    // Public /api/forms?category=all deduplicates multi-filter form (still 2 published forms, not 3!)
    const allForms = (await (await app.request('/api/forms?category=all', {}, env)).json()) as {
      forms: Array<{ slug: string }>;
      total: number;
    };
    expect(allForms.total).toBe(2);

    // Hide filter -> disappears from public API
    await adminReq(`${ADMIN_API}/categories/cat-court`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: false }),
    });
    const pubAfterHide = (await (await app.request('/api/categories', {}, env)).json()) as {
      categories: Array<{ slug: string }>;
    };
    expect(pubAfterHide.categories.some((c) => c.slug === 'court-forms')).toBe(false);

    // Delete cat-6 -> forms are NEVER deleted and still show under All Forms!
    const delRes = await adminReq(`${ADMIN_API}/categories/cat-6`, { method: 'DELETE' });
    expect(delRes.status).toBe(200);
    const allAfterDel = (await (await app.request('/api/forms?category=all', {}, env)).json()) as {
      total: number;
    };
    expect(allAfterDel.total).toBe(2);

    // Check history and Undo delete -> restores cat-6 and its links!
    const histRes = (await (await adminReq(`${ADMIN_API}/categories/history`)).json()) as {
      history: Array<{ id: string; action: string; admin_email: string }>;
    };
    const delLog = histRes.history.find((h) => h.action === 'DELETE');
    expect(delLog?.admin_email).toBe('admin@test.local');

    const undoRes = await adminReq(`${ADMIN_API}/categories/history/${delLog!.id}/undo`, { method: 'POST' });
    expect(undoRes.status).toBe(200);

    // Double undo rejected with 409
    const undoAgain = await adminReq(`${ADMIN_API}/categories/history/${delLog!.id}/undo`, { method: 'POST' });
    expect(undoAgain.status).toBe(409);

    const pubAfterUndo = (await (await app.request('/api/categories', {}, env)).json()) as {
      categories: Array<{ slug: string; form_count: number }>;
    };
    expect(pubAfterUndo.categories.find((c) => c.slug === 'janseva')?.form_count).toBe(2);
  });

  it('creates a new custom filter with optional English name and reorders filters', async () => {
    const created = (await (
      await adminReq(`${ADMIN_API}/categories`, {
        method: 'POST',
        body: JSON.stringify({ name_gu: 'ખાસ ફોર્મ' }),
      })
    ).json()) as { ok: boolean; category: { id: string; name_gu: string; name_en: string } };
    expect(created.ok).toBe(true);
    expect(created.category.name_gu).toBe('ખાસ ફોર્મ');
    expect(created.category.name_en).toBe('');

    const reorderRes = await adminReq(`${ADMIN_API}/categories/reorder`, {
      method: 'POST',
      body: JSON.stringify({ ordered_ids: [created.category.id, 'cat-court'] }),
    });
    expect(reorderRes.status).toBe(200);
  });

  it('sets no-store Cache-Control headers on public /api/categories and /api/forms', async () => {
    const rCats = await app.request('/api/categories', {}, env);
    expect(rCats.headers.get('Cache-Control')).toContain('no-store');
    const rForms = await app.request('/api/forms', {}, env);
    expect(rForms.headers.get('Cache-Control')).toContain('no-store');
  });

  it('applies batch-save atomically and saves NOTHING when one operation fails', async () => {
    // Failing batch: valid create + invalid add_form (missing form slug)
    const badBatch = await adminReq(`${ADMIN_API}/categories/batch-save`, {
      method: 'POST',
      body: JSON.stringify({
        operations: [
          { type: 'create', temp_id: 'tmp-1', name_gu: 'ટેસ્ટ નવું ફિલ્ટર', name_en: 'Test New' },
          { type: 'add_form', category_id: 'tmp-1', form_slug: 'non-existent-form' },
        ],
      }),
    });
    expect(badBatch.status).toBe(404);

    // Confirm NOTHING was saved!
    const catsAfterBad = (await (await adminReq(`${ADMIN_API}/categories`)).json()) as {
      categories: Array<{ name_gu: string }>;
    };
    expect(catsAfterBad.categories.some((c) => c.name_gu === 'ટેસ્ટ નવું ફિલ્ટર')).toBe(false);

    // Valid atomic batch: create + add published form + hide cat-6
    const goodBatch = await adminReq(`${ADMIN_API}/categories/batch-save`, {
      method: 'POST',
      body: JSON.stringify({
        operations: [
          { type: 'create', temp_id: 'tmp-2', name_gu: 'સફળ ફિલ્ટર', name_en: 'Success Filter' },
          { type: 'add_form', category_id: 'tmp-2', form_slug: 'closing-pursis-court' },
          { type: 'update', id: 'cat-6', is_active: false },
        ],
      }),
    });
    expect(goodBatch.status).toBe(200);

    // Public API now shows સફળ ફિલ્ટર and hides janseva (cat-6)!
    const pubCats = (await (await app.request('/api/categories', {}, env)).json()) as {
      categories: Array<{ name_gu: string; slug: string; form_count: number }>;
    };
    expect(pubCats.categories.some((c) => c.slug === 'janseva')).toBe(false);
    expect(pubCats.categories.find((c) => c.name_gu === 'સફળ ફિલ્ટર')?.form_count).toBe(1);

    // Queue an Undo via batch-save for the HIDE action -> restores janseva!
    const hist = (await (await adminReq(`${ADMIN_API}/categories/history`)).json()) as {
      history: Array<{ id: string; action: string; target_id: string }>;
    };
    const hideLog = hist.history.find((h) => h.action === 'TOGGLE_ACTIVE' && h.target_id === 'cat-6');
    expect(hideLog).toBeDefined();

    const undoBatch = await adminReq(`${ADMIN_API}/categories/batch-save`, {
      method: 'POST',
      body: JSON.stringify({
        operations: [{ type: 'undo', history_id: hideLog!.id }],
      }),
    });
    expect(undoBatch.status).toBe(200);

    const pubAfterUndo = (await (await app.request('/api/categories', {}, env)).json()) as {
      categories: Array<{ slug: string }>;
    };
    expect(pubAfterUndo.categories.some((c) => c.slug === 'janseva')).toBe(true);
  });

  it('persists icon_name and color_key via batch-save, sanitizes unknown keys, supports undo, and keeps uncategorized forms under all', async () => {
    // 1. Save new filter with valid icon/color + link form, and update cat-6 with invalid keys -> fallback
    const batchRes = await adminReq(`${ADMIN_API}/categories/batch-save`, {
      method: 'POST',
      body: JSON.stringify({
        operations: [
          {
            type: 'create',
            temp_id: 'tmp-style',
            name_gu: 'વીજળી ફોર્મ',
            name_en: 'Electricity Forms',
            icon_name: 'zap',
            color_key: 'amber',
          },
          { type: 'add_form', category_id: 'tmp-style', form_slug: 'closing-pursis-court' },
          { type: 'update', id: 'cat-6', icon_name: 'not-an-icon', color_key: 'neon-pink' },
        ],
      }),
    });
    expect(batchRes.status).toBe(200);

    const pubCats = (await (await app.request('/api/categories', {}, env)).json()) as {
      categories: Array<{ name_gu: string; slug: string; icon_name: string; color_key: string }>;
    };
    const elec = pubCats.categories.find((c) => c.name_gu === 'વીજળી ફોર્મ');
    expect(elec?.icon_name).toBe('zap');
    expect(elec?.color_key).toBe('amber');
    const janseva = pubCats.categories.find((c) => c.slug === 'janseva');
    expect(janseva?.icon_name).toBe('folder');
    expect(janseva?.color_key).toBe('blue');

    // 2. Undo the update on cat-6 -> restores users + orange seeded by 0019!
    const hist = (await (await adminReq(`${ADMIN_API}/categories/history`)).json()) as {
      history: Array<{ id: string; action: string; target_id: string }>;
    };
    const updLog = hist.history.find((h) => h.action === 'RENAME' && h.target_id === 'cat-6');
    expect(updLog).toBeDefined();
    const undoRes = await adminReq(`${ADMIN_API}/categories/batch-save`, {
      method: 'POST',
      body: JSON.stringify({ operations: [{ type: 'undo', history_id: updLog!.id }] }),
    });
    expect(undoRes.status).toBe(200);

    const pubAfter = (await (await app.request('/api/categories', {}, env)).json()) as {
      categories: Array<{ slug: string; icon_name: string; color_key: string }>;
    };
    const jansevaRestored = pubAfter.categories.find((c) => c.slug === 'janseva');
    expect(jansevaRestored?.icon_name).toBe('folder');
    expect(jansevaRestored?.color_key).toBe('orange');

    // 3. Delete cat-6 -> forms with no category stay visible under GET /api/forms ("બધા ફોર્મ")
    await adminReq(`${ADMIN_API}/categories/cat-6`, { method: 'DELETE' });
    const allFormsRes = (await (await app.request('/api/forms?limit=50', {}, env)).json()) as {
      forms: Array<{ slug: string }>;
      total: number;
    };
    expect(allFormsRes.forms.some((f) => f.slug === 'income-certificate')).toBe(true);
  });
});
