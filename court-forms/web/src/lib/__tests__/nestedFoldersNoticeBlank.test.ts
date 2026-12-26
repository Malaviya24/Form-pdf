import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';
import { FolderOpen } from 'lucide-react';
import { app } from '../../../../worker/src/index';
import { signJwt } from '../../../../worker/src/crypto';
import { wouldCreateCycle } from '../../../../worker/src/lib/categoryFilters';
import type { Env } from '../../../../worker/src/types';
import { resolveCategoryIcon } from '../categoryAppearance';
import { IMPORTANT_NOTICE_TEXT_GU } from '../../components/ImportantNoticeCheckbox';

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

const JWT_SECRET = 'test-secret-nested-folders-123456';
const ADMIN_API = '/api/cf-ctrl-8f4k9m2x7p';

describe('Nested Folders, Unified Open-Folder Icon & Compulsory Notice', () => {
  let db: DatabaseSync;
  let env: Env;
  let adminToken: string;

  beforeEach(async () => {
    db = new DatabaseSync(':memory:');
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0001_init.sql'), 'utf8'));
    db.exec("ALTER TABLE forms ADD COLUMN render_mode TEXT NOT NULL DEFAULT 'overlay';");
    db.exec("ALTER TABLE forms ADD COLUMN template_r2_key TEXT NOT NULL DEFAULT '';");
    db.exec("ALTER TABLE form_versions ADD COLUMN render_mode TEXT NOT NULL DEFAULT 'overlay';");
    db.exec("ALTER TABLE form_versions ADD COLUMN template_r2_key TEXT NOT NULL DEFAULT '';");
    db.exec(`
      INSERT INTO admin_users (id, email, display_name, password_hash, password_salt, role, is_active)
      VALUES ('adm-1', 'admin@test.local', 'Admin', 'h', 's', 'super_admin', 1);
      INSERT INTO categories (id, slug, name_en, name_gu, icon_name, sort_order, is_active)
      VALUES ('cat-6', 'janseva', 'Jan Seva', 'જનસેવા', 'users', 6, 1);
      INSERT INTO forms (id, slug, category_id, title_en, title_gu, pdf_r2_key, status, render_mode) VALUES
        ('f-1', 'deep-form-a', 'cat-6', 'Deep Form A', 'ઊંડું ફોર્મ અ', 'k1', 'published', 'html_flow'),
        ('f-2', 'draft-form-b', 'cat-6', 'Draft Form B', 'ડ્રાફ્ટ ફોર્મ બ', 'k2', 'draft', 'html_flow');
    `);
    for (const mig of [
      '0017_form_filters_many_to_many.sql',
      '0019_category_icon_and_color.sql',
      '0020_admin_pdf_form_studio.sql',
      '0021_nested_folders.sql',
    ]) {
      db.exec(fs.readFileSync(path.resolve(__dirname, `../../../../worker/migrations/${mig}`), 'utf8'));
    }

    env = {
      DB: createD1FromSqlite(db) as unknown as Env['DB'],
      JWT_SECRET,
      JWT_ISSUER: 'court-forms',
      ADMIN_API_PREFIX: ADMIN_API,
      ENVIRONMENT: 'preview',
      DEV_ADMIN_BYPASS: 'false',
      APP_NAME: 'Court Forms Test',
      CORS_ORIGIN: '*',
      PDF_BUCKET: {} as Env['PDF_BUCKET'],
    };

    adminToken = await signJwt(
      { sub: 'adm-1', kind: 'admin', tv: 1, role: 'super_admin', email: 'admin@test.local' },
      JWT_SECRET,
      'court-forms',
      3600,
    );
  });

  const adminReq = (subPath: string, init?: RequestInit) =>
    app.fetch(
      new Request(`http://localhost${ADMIN_API}${subPath}`, {
        ...init,
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
          ...(init?.headers || {}),
        },
      }),
      env,
    );

  it('uses open-folder icon (FolderOpen) for every category key and preserves exact Gujarati notice', () => {
    for (const key of ['folder', 'gavel', 'users', 'map-pin', 'unknown', '', null]) {
      expect(resolveCategoryIcon(key)).toBe(FolderOpen);
    }
    expect(IMPORTANT_NOTICE_TEXT_GU).toContain('completed form record તરીકે ઇરાદાપૂર્વક store થતી નથી');
    expect(IMPORTANT_NOTICE_TEXT_GU).toContain('ભરેલી વિગતોની ચોકસાઈની જવાબદારી તમારી રહેશે');
  });

  it('detects self and descendant cycles cleanly', () => {
    const map = new Map([
      ['a', { id: 'a', parent_id: null }],
      ['b', { id: 'b', parent_id: 'a' }],
      ['c', { id: 'c', parent_id: 'b' }],
      ['d', { id: 'd', parent_id: null }],
    ]);
    expect(wouldCreateCycle(map, 'a', 'a')).toBe(true);
    expect(wouldCreateCycle(map, 'a', 'b')).toBe(true);
    expect(wouldCreateCycle(map, 'a', 'c')).toBe(true);
    expect(wouldCreateCycle(map, 'a', 'd')).toBe(false);
    expect(wouldCreateCycle(map, 'c', null)).toBe(false);
  });

  it('supports unlimited nested folders (L1->L2->L3->L4->form), recursive counts, safe delete & undo', async () => {
    // Create 4-level deep folder chain + link published form at L4 in ONE atomic batch-save
    const saveRes = await adminReq('/categories/batch-save', {
      method: 'POST',
      body: JSON.stringify({
        operations: [
          { type: 'create', temp_id: 'tmp-1', name_gu: 'લેવલ ૧', name_en: 'level-1', parent_id: null },
          { type: 'create', temp_id: 'tmp-2', name_gu: 'લેવલ ૨', name_en: 'level-2', parent_id: 'tmp-1' },
          { type: 'create', temp_id: 'tmp-3', name_gu: 'લેવલ ૩', name_en: 'level-3', parent_id: 'tmp-2' },
          { type: 'create', temp_id: 'tmp-4', name_gu: 'લેવલ ૪', name_en: 'level-4', parent_id: 'tmp-3' },
          { type: 'create', temp_id: 'tmp-empty', name_gu: 'ખાલી ફોલ્ડર', name_en: 'empty-sub', parent_id: 'tmp-1' },
          { type: 'add_form', category_id: 'tmp-4', form_slug: 'deep-form-a' },
          { type: 'add_form', category_id: 'tmp-1', form_slug: 'deep-form-a' }, // duplicate link in ancestor must still count as 1
        ],
      }),
    });
    expect(saveRes.status).toBe(200);

    // Public /api/categories shows all 4 levels with deduplicated recursive form_count === 1
    const pubCatsRes = await app.fetch(new Request('http://localhost/api/categories'), env);
    expect(pubCatsRes.status).toBe(200);
    const { categories } = (await pubCatsRes.json()) as {
      categories: Array<{ id: string; slug: string; parent_id: string | null; form_count: number; direct_form_count: number; child_folder_count: number }>;
    };
    const l1 = categories.find((c) => c.slug === 'level-1')!;
    const l2 = categories.find((c) => c.slug === 'level-2')!;
    const l3 = categories.find((c) => c.slug === 'level-3')!;
    const l4 = categories.find((c) => c.slug === 'level-4')!;
    expect(l1 && l2 && l3 && l4).toBeTruthy();
    expect(l1.parent_id).toBeNull();
    expect(l2.parent_id).toBe(l1.id);
    expect(l3.parent_id).toBe(l2.id);
    expect(l4.parent_id).toBe(l3.id);
    expect(l1.form_count).toBe(1); // deduplicated!
    expect(l1.child_folder_count).toBe(2); // level-2 + empty-sub both counted
    expect(categories.find((c) => c.slug === 'empty-sub')?.form_count).toBe(0);
    expect(l2.form_count).toBe(1);
    expect(l2.direct_form_count).toBe(0);
    expect(l2.child_folder_count).toBe(1);
    expect(l4.direct_form_count).toBe(1);

    // Moving L1 inside L4 must be rejected (cycle protection)
    const badMove = await adminReq(`/categories/${l1.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ parent_id: l4.id }),
    });
    expect(badMove.status).toBe(400);

    // Public /api/forms?category=level-2 returns 0 direct forms, but include_subfolders=1 returns deep-form-a!
    const directRes = await app.fetch(new Request('http://localhost/api/forms?category=level-2'), env);
    const directData = (await directRes.json()) as { total: number };
    expect(directData.total).toBe(0);

    const subRes = await app.fetch(new Request('http://localhost/api/forms?category=level-2&include_subfolders=1'), env);
    const subData = (await subRes.json()) as { total: number; forms: Array<{ slug: string }> };
    expect(subData.total).toBe(1);
    expect(subData.forms[0].slug).toBe('deep-form-a');

    // Deleting L2 lifts L3 safely under L1 and NEVER deletes forms
    const delRes = await adminReq(`/categories/${l2.id}`, { method: 'DELETE' });
    expect(delRes.status).toBe(200);
    const delJson = (await delRes.json()) as { moved_subfolders: number };
    expect(delJson.moved_subfolders).toBe(1);

    const afterDelCats = ((await (await app.fetch(new Request('http://localhost/api/categories'), env)).json()) as {
      categories: Array<{ id: string; slug: string; parent_id: string | null }>;
    }).categories;
    expect(afterDelCats.find((c) => c.slug === 'level-2')).toBeUndefined();
    expect(afterDelCats.find((c) => c.slug === 'level-3')?.parent_id).toBe(l1.id);

    // Undo restores L2 and puts L3 back underneath L2
    const histRes = await adminReq('/categories/history');
    const hist = ((await histRes.json()) as { history: Array<{ id: string; action: string; target_id: string }> }).history;
    const delLog = hist.find((h) => h.action === 'DELETE' && h.target_id === l2.id)!;
    const undoRes = await adminReq(`/categories/history/${delLog.id}/undo`, { method: 'POST' });
    expect(undoRes.status).toBe(200);

    const afterUndoCats = ((await (await app.fetch(new Request('http://localhost/api/categories'), env)).json()) as {
      categories: Array<{ id: string; slug: string; parent_id: string | null }>;
    }).categories;
    expect(afterUndoCats.find((c) => c.slug === 'level-2')?.parent_id).toBe(l1.id);
    expect(afterUndoCats.find((c) => c.slug === 'level-3')?.parent_id).toBe(l2.id);
  });
});
