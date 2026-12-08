import { describe, expect, it } from 'vitest';
import { app } from '../src/index';
import type { Env } from '../src/types';

function createMockDb() {
  const users = new Map<string, Record<string, unknown>>();
  const admins = new Map<string, Record<string, unknown>>();
  const forms = new Map<string, Record<string, unknown>>([
    ['form-1', { id: 'form-1', slug: 'income-cert', has_photo_box: 0, status: 'published', current_version: 1 }],
  ]);

  const makeStmt = (sql: string, binds: unknown[] = []) => ({
    bind: (...args: unknown[]) => makeStmt(sql, args),
    first: async <T,>() => {
      if (sql.includes('SELECT COUNT(*) AS cnt FROM admin_users')) {
        return { cnt: admins.size } as T;
      }
      if (sql.includes('SELECT * FROM admin_users WHERE LOWER(email)')) {
        const em = String(binds[0]).toLowerCase();
        for (const a of admins.values()) if (String(a.email).toLowerCase() === em) return a as T;
        return null;
      }
      if (sql.includes('SELECT * FROM admin_users WHERE id = ?')) {
        return (admins.get(String(binds[0])) as T) ?? null;
      }
      if (sql.includes('SELECT id FROM users WHERE mobile = ?')) {
        const m = binds[0];
        for (const u of users.values()) if (u.mobile === m) return u as T;
        return null;
      }
      if (sql.includes('SELECT * FROM users WHERE mobile = ?')) {
        const m = binds[0];
        for (const u of users.values()) if (u.mobile === m) return u as T;
        return null;
      }
      if (sql.includes('SELECT * FROM users WHERE id = ?')) {
        return (users.get(String(binds[0])) as T) ?? null;
      }
      if (sql.includes('SELECT id, mobile FROM users WHERE id = ?')) {
        const u = users.get(String(binds[0]));
        return u ? ({ id: u.id, mobile: u.mobile } as T) : null;
      }
      if (sql.includes('SELECT attempts, locked_until FROM login_rate_limits')) return null;
      if (sql.includes('SELECT id, has_photo_box FROM forms WHERE id = ?')) {
        return (forms.get(String(binds[0])) as T) ?? null;
      }
      return null;
    },
    all: async () => ({ results: Array.from(forms.values()) }),
    run: async () => {
      if (sql.startsWith('INSERT INTO admin_users')) {
        const [id, email, display_name, password_hash, password_salt] = binds;
        admins.set(String(id), {
          id,
          email,
          display_name,
          password_hash,
          password_salt,
          role: 'super_admin',
          is_active: 1,
        });
      }
      if (sql.startsWith('INSERT INTO users')) {
        const [id, mobile, display_name, password_hash, password_salt] = binds;
        users.set(String(id), {
          id,
          mobile,
          display_name,
          password_hash,
          password_salt,
          token_version: 1,
          force_password_change: 0,
          failed_login_count: 0,
          locked_until: null,
          is_active: 1,
        });
      }
      if (sql.startsWith('UPDATE users SET password_hash')) {
        const [hash, salt, tv, fpc, id] = binds.length === 5 ? binds : [binds[0], binds[1], null, null, binds[2]];
        const u = users.get(String(id));
        if (u) {
          u.password_hash = hash;
          u.password_salt = salt;
          u.token_version = tv !== null ? tv : Number(u.token_version) + 1;
          u.force_password_change = fpc !== null ? fpc : 1;
        }
      }
      return { success: true };
    },
  });

  return {
    prepare: (sql: string) => makeStmt(sql),
    batch: async (stmts: Array<{ run: () => Promise<unknown> }>) => Promise.all(stmts.map((s) => s.run())),
  } as unknown as D1Database;
}

function makeEnv(db: D1Database): Env {
  return {
    DB: db,
    PDF_BUCKET: {
      get: async () => null,
      put: async () => null,
    } as unknown as R2Bucket,
    APP_NAME: 'Court Forms',
    ENVIRONMENT: 'development',
    JWT_ISSUER: 'court-forms',
    CORS_ORIGIN: '*',
    DEV_ALLOW_BYPASS_TURNSTILE: 'true',
    DEV_ADMIN_BYPASS: 'true',
  };
}

describe('Court Forms Worker Route Guards & Business Rules', () => {
  it('returns health check ok', async () => {
    const env = makeEnv(createMockDb());
    const res = await app.request('/api/health', {}, env);
    expect(res.status).toBe(200);
    const json = (await res.json()) as { ok: boolean; service: string };
    expect(json.ok).toBe(true);
    expect(json.service).toBe('Court Forms');
  });

  it('registers user with PBKDF2, blocks duplicate mobile, and enforces admin password reset force_password_change', async () => {
    const env = makeEnv(createMockDb());

    const reg1 = await app.request(
      '/api/auth/register',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ display_name: 'Patel Rajesh', mobile: '9876543210', password: 'Password123' }),
      },
      env,
    );
    expect(reg1.status).toBe(201);
    const created = (await reg1.json()) as { user: { id: string } };

    // Duplicate mobile must fail 409
    const regDup = await app.request(
      '/api/auth/register',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ display_name: 'Patel Rajesh', mobile: '9876543210', password: 'Password123' }),
      },
      env,
    );
    expect(regDup.status).toBe(409);

    // Predictable /api/admin/* must return 404 (hidden admin security rule)
    const hiddenCheck = await app.request(`/api/admin/users/${created.user.id}/reset-password`, { method: 'POST' }, env);
    expect(hiddenCheck.status).toBe(404);

    // Admin resets password on secret prefix -> returns temporary_password & sets force_password_change=true
    const resetRes = await app.request(
      `/api/cf-ctrl-8f4k9m2x7p/users/${created.user.id}/reset-password`,
      {
        method: 'POST',
        headers: { 'X-Dev-Admin': 'court-forms-dev' },
      },
      env,
    );
    expect(resetRes.status).toBe(200);
    const resetJson = (await resetRes.json()) as { temporary_password: string; force_password_change: boolean };
    expect(resetJson.force_password_change).toBe(true);
    expect(resetJson.temporary_password.length).toBeGreaterThanOrEqual(8);
  });

  it('rejects signature fields and unauthorized photo fields in admin mapper save', async () => {
    const env = makeEnv(createMockDb());

    const sigRes = await app.request(
      '/api/cf-ctrl-8f4k9m2x7p/forms/form-1/fields',
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'X-Dev-Admin': 'court-forms-dev' },
        body: JSON.stringify({
          has_photo_box: false,
          fields: [{ field_key: 'sig', label_en: 'Sig', label_gu: 'સહી', field_type: 'signature', placements_json: [] }],
        }),
      },
      env,
    );
    expect(sigRes.status).toBe(400);

    const photoRes = await app.request(
      '/api/cf-ctrl-8f4k9m2x7p/forms/form-1/fields',
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'X-Dev-Admin': 'court-forms-dev' },
        body: JSON.stringify({
          has_photo_box: false,
          fields: [{ field_key: 'ph', label_en: 'Photo', label_gu: 'ફોટો', field_type: 'photo', placements_json: [] }],
        }),
      },
      env,
    );
    expect(photoRes.status).toBe(400);
  });

  it('bootstraps admin, logs in via forwarded POST with production JWT_SECRET, and lists forms', async () => {
    const prodEnv: Env = {
      ...makeEnv(createMockDb()),
      ENVIRONMENT: 'production',
      DEV_ADMIN_BYPASS: 'false',
      JWT_SECRET: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    };

    const bootRes = await app.request(
      '/api/cf-ctrl-8f4k9m2x7p/bootstrap',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'boss@courtforms.in', password: 'StrongAdminPass99' }),
      },
      prodEnv,
    );
    expect(bootRes.status).toBe(201);

    const loginRes = await app.request(
      '/api/cf-ctrl-8f4k9m2x7p/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'boss@courtforms.in', password: 'StrongAdminPass99' }),
      },
      prodEnv,
    );
    expect(loginRes.status).toBe(200);
    const loginJson = (await loginRes.json()) as { token: string };

    const formsRes = await app.request(
      '/api/cf-ctrl-8f4k9m2x7p/forms',
      { headers: { Authorization: `Bearer ${loginJson.token}` } },
      prodEnv,
    );
    expect(formsRes.status).toBe(200);
  });
});
