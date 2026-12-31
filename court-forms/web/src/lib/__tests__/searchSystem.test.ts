import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../../../../worker/src/index';
import { buildSafeInstrClause, normalizeSearchText, rankAndFilterForms } from '../../../../worker/src/lib/search';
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

describe('Bilingual Search System (D1-safe INSTR + Relevance Ranking)', () => {
  let db: DatabaseSync;
  let env: Env;

  beforeEach(() => {
    db = new DatabaseSync(':memory:');
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0001_init.sql'), 'utf8'));
    db.exec("ALTER TABLE forms ADD COLUMN render_mode TEXT NOT NULL DEFAULT 'overlay';");
    db.exec("ALTER TABLE forms ADD COLUMN template_r2_key TEXT NOT NULL DEFAULT '';");
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0017_form_filters_many_to_many.sql'), 'utf8'));
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0019_category_icon_and_color.sql'), 'utf8'));
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0020_admin_pdf_form_studio.sql'), 'utf8'));
    db.exec(fs.readFileSync(path.resolve(__dirname, '../../../../worker/migrations/0021_nested_folders.sql'), 'utf8'));

    db.exec(`
      INSERT INTO categories (id, slug, name_en, name_gu, icon_name, sort_order, is_active)
      VALUES ('cat-court-criminal', 'court-criminal', 'Criminal', 'ક્રિમિનલ', 'folder', 3, 1);

      INSERT INTO forms (id, slug, category_id, title_en, title_gu, summary_en, summary_gu, official_form_code, pdf_r2_key, status, render_mode, is_new, download_count) VALUES
        ('f-86', 'special-bailiff-summons-service-app', 'cat-court-criminal',
         'Special Bailiff Appointment Application for Summons Service (BNSS Sec. 63 & 64)',
         'સ્પેશિયલ બેલીફ (Special Bailiff) ની નિમણૂક કરી સમન્સની બજવણી કરાવવા પરવાનગી મેળવવા બાબતની અરજી',
         'BNSS 2023 Sec. 63 & 64 / Gujarat Service of Summons Rules, 2017',
         'ભારતીય નાગરિક સુરક્ષા સંહિતા, ૨૦૨૩ ની કલમ ૬૩ તથા ૬૪ મુજબ સ્પેશિયલ બેલીફ મારફતે સમન્સ બજવણીની અરજી',
         'NEW-86', 'k86', 'published', 'html_flow', 1, 5),
        ('f-83', 'warrant-cancellation-bnss-72-app', 'cat-court-criminal',
         'Warrant Cancellation Application (BNSS Sec. 72(2))',
         'વોરંટ રદ કરવાની અરજી (BNSS કલમ ૭૨(૨))',
         'BNSS 2023 Sec. 72(2)',
         'વોરંટ રદ કરવા બાબતની વિગતવાર અરજી',
         'NEW-83', 'k83', 'published', 'html_flow', 1, 25),
        ('f-69', 'court-certified-copy-application', 'cat-court-criminal',
         'Certified Copy Application (Court)',
         'સર્ટિફાઈડ નકલ મેળવવાની અરજી',
         'Certified Copy Application',
         'કેસની સર્ટિફાઈડ ઝેરોક્ષ નકલ મેળવવા અરજી',
         'NEW-69', 'k69', 'published', 'html_flow', 0, 40);

      INSERT INTO form_categories (form_slug, category_id) VALUES
        ('special-bailiff-summons-service-app', 'cat-court-criminal'),
        ('warrant-cancellation-bnss-72-app', 'cat-court-criminal'),
        ('court-certified-copy-application', 'cat-court-criminal');

      INSERT INTO tools (id, slug, category_slug, title_en, title_gu, description_en, description_gu, config_json, sort_order, is_enabled)
      VALUES ('t-1', 'passport-photo-maker', 'photo', 'Passport Photo Maker', 'પાસપોર્ટ સાઇઝ ફોટો મેકર (૩૫×૪૫ mm)', 'Create 35x45mm passport photos', 'પાસપોર્ટ સાઇઝ ફોટો બનાવો', '{}', 1, 1);
    `);

    env = {
      DB: createD1FromSqlite(db) as unknown as Env['DB'],
      JWT_SECRET: 'test-search-secret-123456',
      JWT_ISSUER: 'court-forms',
      ADMIN_API_PREFIX: '/api/cf-ctrl-8f4k9m2x7p',
      ENVIRONMENT: 'preview',
      DEV_ADMIN_BYPASS: 'false',
      APP_NAME: 'Court Forms Test',
      CORS_ORIGIN: '*',
      PDF_BUCKET: {} as Env['PDF_BUCKET'],
    };
  });

  it('normalizes Gujarati digits, invisible chars, and whitespace cleanly', () => {
    expect(normalizeSearchText('  વોરંટ\u200B રદ   ૭૨(૨)  ')).toBe('વોરંટ રદ 72(2)');
    const clause = buildSafeInstrClause(['title_gu', 'title_en'], 'સ્પેશિયલ બેલીફ (Special Bailiff) ની નિમણૂક %_');
    expect(clause).not.toBeNull();
    expect(clause!.sql).not.toContain('LIKE');
    expect(clause!.binds.length).toBeLessThanOrEqual(16);
  });

  it('handles full long pasted Gujarati+English title (>50 UTF-8 bytes) without D1 LIKE error', async () => {
    const pasted = 'સ્પેશિયલ બેલીફ (Special Bailiff) ની નિમણૂક કરી સમન્સની બજવણી કરાવવા પરવાનગી મેળવવા બાબતની અરજી';
    const res = await app.fetch(
      new Request(`http://localhost/api/forms?q=${encodeURIComponent(pasted)}&limit=20&offset=0`),
      env,
    );
    expect(res.status).toBe(200);
    const data = (await res.json()) as { total: number; forms: Array<{ slug: string }> };
    expect(data.total).toBe(1);
    expect(data.forms[0].slug).toBe('special-bailiff-summons-service-app');
  });

  it('supports cross-script digits (72 vs ૭૨), multi-word order-independent queries, and exact ranking', async () => {
    const res = await app.fetch(
      new Request(`http://localhost/api/forms?q=${encodeURIComponent('વોરંટ રદ 72')}&limit=20&offset=0`),
      env,
    );
    expect(res.status).toBe(200);
    const data = (await res.json()) as { total: number; forms: Array<{ slug: string }> };
    expect(data.total).toBe(1);
    expect(data.forms[0].slug).toBe('warrant-cancellation-bnss-72-app');

    // Long pasted tools query also succeeds without LIKE errors
    const toolRes = await app.fetch(
      new Request(`http://localhost/api/tools?q=${encodeURIComponent('પાસપોર્ટ સાઇઝ ફોટો મેકર (૩૫×૪૫ mm)')}`),
      env,
    );
    expect(toolRes.status).toBe(200);
    const toolData = (await toolRes.json()) as { tools: Array<{ slug: string }> };
    expect(toolData.tools.length).toBe(1);
  });

  it('ranks exact title match ahead of partial/summary matches and supports graceful partial fallback', () => {
    const sample = [
      { slug: 'a', title_gu: 'અરજી નમૂનો', title_en: 'Sample Application', summary_gu: 'સ્પેશિયલ બેલીફ નોંધ', download_count: 100 },
      { slug: 'b', title_gu: 'સ્પેશિયલ બેલીફ અરજી', title_en: 'Special Bailiff App', summary_gu: '', download_count: 1 },
    ];
    const ranked = rankAndFilterForms(sample, 'સ્પેશિયલ બેલીફ અરજી');
    expect(ranked[0].slug).toBe('b');
  });
});
