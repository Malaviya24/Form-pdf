import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { authRoutes } from './routes/auth';
import { formsRoutes } from './routes/forms';
import { adminRoutes } from './routes/admin';
import type { Env } from './types';

export const app = new Hono<{ Bindings: Env }>();

app.use('/api/*', async (c, next) => {
  const origin = c.env.CORS_ORIGIN || '*';
  return cors({
    origin: origin === '*' ? '*' : origin.split(',').map((s) => s.trim()),
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Dev-Admin'],
    maxAge: 86400,
  })(c, next);
});

app.get('/api/health', (c) => {
  return c.json({
    ok: true,
    service: c.env.APP_NAME || 'Court Forms',
    environment: c.env.ENVIRONMENT || 'development',
  });
});

app.onError((err, c) => {
  console.error('Worker unhandled error:', err);
  return c.json({ error: err instanceof Error ? err.message : 'Internal server error' }, 500);
});

app.route('/api/auth', authRoutes);
app.route('/api', formsRoutes);

// Secret non-guessable Admin API prefix (predictable /api/admin returns 404)
app.all('/api/*', async (c) => {
  const adminPrefix = (c.env.ADMIN_API_PREFIX || '/api/cf-ctrl-8f4k9m2x7p').replace(/\/+$/, '');
  const url = new URL(c.req.url);
  if (url.pathname === adminPrefix || url.pathname.startsWith(`${adminPrefix}/`)) {
    const subPath = url.pathname.slice(adminPrefix.length) || '/';
    const nextUrl = new URL(subPath + url.search, url.origin);
    const hasBody = c.req.method !== 'GET' && c.req.method !== 'HEAD';
    const bodyBuf = hasBody ? await c.req.raw.arrayBuffer() : undefined;
    const forwarded = new Request(nextUrl.toString(), {
      method: c.req.method,
      headers: c.req.raw.headers,
      body: bodyBuf,
    });
    return adminRoutes.fetch(forwarded, c.env);
  }
  return c.json({ error: 'Not Found' }, 404);
});

// Cron Handler: Daily D1 summary snapshot -> private R2 backups folder
export default {
  fetch: app.fetch,
  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    const day = new Date().toISOString().slice(0, 10);
    const [formsRes, usersCount] = await Promise.all([
      env.DB.prepare('SELECT id, slug, current_version, status, updated_at FROM forms').all(),
      env.DB.prepare('SELECT COUNT(*) AS cnt FROM users').first<{ cnt: number }>(),
    ]);
    const snapshot = {
      generated_at: new Date().toISOString(),
      user_count: usersCount?.cnt ?? 0,
      forms: formsRes.results,
    };
    await env.PDF_BUCKET.put(`backups/d1/${day}.json`, JSON.stringify(snapshot), {
      httpMetadata: { contentType: 'application/json' },
    });
  },
};
