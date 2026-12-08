import { Hono } from 'hono';
import type { Context } from 'hono';
import { hashPassword, verifyPassword, signJwt, verifyJwt } from '../crypto';
import type { Env, JwtClaims, UserRow } from '../types';

export const authRoutes = new Hono<{ Bindings: Env }>();

const MOBILE_RE = /^[6-9]\d{9}$/;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const ACCESS_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days sliding access for PWA ease; revoked instantly via token_version

export function getJwtSecret(env: Env): string {
  if (env.JWT_SECRET && env.JWT_SECRET.length >= 16) return env.JWT_SECRET;
  if (env.ENVIRONMENT === 'development') return 'dev-only-court-forms-local-secret-change-in-prod';
  throw new Error('JWT_SECRET must be configured in non-development environments');
}

export async function verifyTurnstile(token: string | undefined, ip: string, env: Env): Promise<boolean> {
  if (!env.TURNSTILE_SECRET_KEY) {
    // Allow auth until operator configures TURNSTILE_SECRET_KEY in Cloudflare
    return env.DEV_ALLOW_BYPASS_TURNSTILE === 'true' || env.ENVIRONMENT === 'development';
  }
  if (!token) return false;
  const formData = new FormData();
  formData.append('secret', env.TURNSTILE_SECRET_KEY);
  formData.append('response', token);
  if (ip) formData.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: formData,
  });
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

export async function requireUser(c: Context<{ Bindings: Env }>): Promise<{ user: UserRow; claims: JwtClaims } | Response> {
  const authHeader = c.req.header('Authorization') ?? '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!bearer) return c.json({ error: 'Authentication required' }, 401);

  const claims = await verifyJwt(bearer, getJwtSecret(c.env), c.env.JWT_ISSUER || 'court-forms');
  if (!claims || claims.kind !== 'user') return c.json({ error: 'Invalid or expired token' }, 401);

  const user = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(claims.sub).first<UserRow>();
  if (!user || user.is_active !== 1) return c.json({ error: 'Account inactive or not found' }, 401);
  if (user.token_version !== claims.tv) return c.json({ error: 'Session revoked. Please log in again.' }, 401);

  return { user, claims };
}

authRoutes.post('/register', async (c) => {
  const body = (await c.req.json().catch(() => null)) as {
    display_name?: string;
    mobile?: string;
    password?: string;
    turnstile_token?: string;
  } | null;

  if (!body) return c.json({ error: 'Invalid JSON payload' }, 400);
  const displayName = (body.display_name ?? '').trim();
  const mobile = (body.mobile ?? '').replace(/\D/g, '');
  const password = body.password ?? '';

  if (displayName.length < 2 || displayName.length > 80) {
    return c.json({ error: 'Full name must be between 2 and 80 characters' }, 400);
  }
  if (!MOBILE_RE.test(mobile)) {
    return c.json({ error: 'Enter a valid 10-digit Indian mobile number' }, 400);
  }
  if (password.length < 6 || password.length > 72) {
    return c.json({ error: 'Password must be at least 6 characters' }, 400);
  }

  const clientIp = c.req.header('CF-Connecting-IP') ?? '127.0.0.1';
  const humanOk = await verifyTurnstile(body.turnstile_token, clientIp, c.env);
  if (!humanOk) return c.json({ error: 'Bot verification failed. Please retry Turnstile check.' }, 400);

  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE mobile = ?').bind(mobile).first<{ id: string }>();
  if (existing) {
    return c.json({ error: 'This mobile number is already registered. Please log in.' }, 409);
  }

  const userId = `usr_${crypto.randomUUID()}`;
  const { hash, salt } = await hashPassword(password);

  await c.env.DB.prepare(
    'INSERT INTO users (id, mobile, display_name, password_hash, password_salt, token_version, force_password_change, is_active, last_login_at) VALUES (?, ?, ?, ?, ?, 1, 0, 1, datetime(\'now\'))',
  )
    .bind(userId, mobile, displayName, hash, salt)
    .run();

  const token = await signJwt(
    { sub: userId, kind: 'user', tv: 1, mobile },
    getJwtSecret(c.env),
    c.env.JWT_ISSUER || 'court-forms',
    ACCESS_TTL_SECONDS,
  );

  return c.json(
    {
      token,
      user: {
        id: userId,
        mobile,
        display_name: displayName,
        force_password_change: false,
      },
    },
    201,
  );
});

authRoutes.post('/login', async (c) => {
  const body = (await c.req.json().catch(() => null)) as {
    mobile?: string;
    password?: string;
    turnstile_token?: string;
  } | null;

  if (!body) return c.json({ error: 'Invalid JSON payload' }, 400);
  const mobile = (body.mobile ?? '').replace(/\D/g, '');
  const password = body.password ?? '';

  if (!MOBILE_RE.test(mobile) || !password) {
    return c.json({ error: 'Enter a valid 10-digit mobile number and password' }, 400);
  }

  const clientIp = c.req.header('CF-Connecting-IP') ?? '127.0.0.1';
  const humanOk = await verifyTurnstile(body.turnstile_token, clientIp, c.env);
  if (!humanOk) return c.json({ error: 'Bot verification failed' }, 400);

  // Check IP+mobile rate limit window
  const rateKey = `${clientIp}:${mobile}`;
  const rateRow = await c.env.DB.prepare('SELECT attempts, locked_until FROM login_rate_limits WHERE rate_key = ?')
    .bind(rateKey)
    .first<{ attempts: number; locked_until: string | null }>();

  if (rateRow?.locked_until && new Date(rateRow.locked_until).getTime() > Date.now()) {
    return c.json({ error: 'Too many failed login attempts. Try again after 15 minutes or contact Admin.' }, 429);
  }

  const user = await c.env.DB.prepare('SELECT * FROM users WHERE mobile = ?').bind(mobile).first<UserRow>();
  if (!user) {
    await recordFailedRateLimit(c.env.DB, rateKey, rateRow?.attempts ?? 0);
    return c.json({ error: 'Invalid mobile number or password' }, 401);
  }

  if (user.is_active !== 1) {
    return c.json({ error: 'Your account is suspended. Please contact Admin.' }, 403);
  }
  if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
    return c.json({ error: 'Account temporarily locked after repeated failures. Try again later or contact Admin.' }, 429);
  }

  const ok = await verifyPassword(password, user.password_salt, user.password_hash);
  if (!ok) {
    const nextFailed = (user.failed_login_count ?? 0) + 1;
    const lockUntil = nextFailed >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null;
    await c.env.DB.prepare('UPDATE users SET failed_login_count = ?, locked_until = ? WHERE id = ?')
      .bind(nextFailed, lockUntil, user.id)
      .run();
    await recordFailedRateLimit(c.env.DB, rateKey, rateRow?.attempts ?? 0);
    return c.json({ error: 'Invalid mobile number or password' }, 401);
  }

  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE users SET failed_login_count = 0, locked_until = NULL, last_login_at = datetime(\'now\') WHERE id = ?').bind(user.id),
    c.env.DB.prepare('DELETE FROM login_rate_limits WHERE rate_key = ?').bind(rateKey),
  ]);

  const token = await signJwt(
    { sub: user.id, kind: 'user', tv: user.token_version, mobile: user.mobile },
    getJwtSecret(c.env),
    c.env.JWT_ISSUER || 'court-forms',
    ACCESS_TTL_SECONDS,
  );

  return c.json({
    token,
    user: {
      id: user.id,
      mobile: user.mobile,
      display_name: user.display_name,
      force_password_change: Boolean(user.force_password_change),
    },
  });
});

async function recordFailedRateLimit(db: D1Database, rateKey: string, currentAttempts: number): Promise<void> {
  const next = currentAttempts + 1;
  const lockUntil = next >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null;
  await db
    .prepare(
      'INSERT INTO login_rate_limits (rate_key, attempts, window_start, locked_until) VALUES (?, ?, datetime(\'now\'), ?) ON CONFLICT(rate_key) DO UPDATE SET attempts = ?, locked_until = ?',
    )
    .bind(rateKey, next, lockUntil, next, lockUntil)
    .run();
}

authRoutes.get('/me', async (c) => {
  const auth = await requireUser(c);
  if (auth instanceof Response) return auth;
  return c.json({
    user: {
      id: auth.user.id,
      mobile: auth.user.mobile,
      display_name: auth.user.display_name,
      force_password_change: Boolean(auth.user.force_password_change),
    },
  });
});

authRoutes.post('/change-password', async (c) => {
  const auth = await requireUser(c);
  if (auth instanceof Response) return auth;

  const body = (await c.req.json().catch(() => null)) as {
    current_password?: string;
    new_password?: string;
  } | null;

  if (!body?.new_password || body.new_password.length < 6 || body.new_password.length > 72) {
    return c.json({ error: 'New password must be between 6 and 72 characters' }, 400);
  }

  const validCurrent = await verifyPassword(body.current_password ?? '', auth.user.password_salt, auth.user.password_hash);
  if (!validCurrent) {
    return c.json({ error: 'Current password is incorrect' }, 401);
  }

  const { hash, salt } = await hashPassword(body.new_password);
  const nextVersion = auth.user.token_version + 1;

  await c.env.DB.prepare(
    'UPDATE users SET password_hash = ?, password_salt = ?, token_version = ?, force_password_change = 0 WHERE id = ?',
  )
    .bind(hash, salt, nextVersion, auth.user.id)
    .run();

  const token = await signJwt(
    { sub: auth.user.id, kind: 'user', tv: nextVersion, mobile: auth.user.mobile },
    getJwtSecret(c.env),
    c.env.JWT_ISSUER || 'court-forms',
    ACCESS_TTL_SECONDS,
  );

  return c.json({
    ok: true,
    token,
    user: {
      id: auth.user.id,
      mobile: auth.user.mobile,
      display_name: auth.user.display_name,
      force_password_change: false,
    },
  });
});

authRoutes.post('/logout', async (c) => {
  const auth = await requireUser(c);
  if (auth instanceof Response) return auth;
  await c.env.DB.prepare('UPDATE users SET token_version = token_version + 1 WHERE id = ?').bind(auth.user.id).run();
  return c.json({ ok: true });
});
