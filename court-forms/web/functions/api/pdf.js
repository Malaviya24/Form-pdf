import puppeteer from '@cloudflare/puppeteer';
import { forms } from '../../forms/registry.js';
import { renderDynamicFormHtml } from '../../shared/dynamicFormEngine.js';
import css from '../../shared/print.css.js';

function fromBase64Url(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

function resolveJwtSecret(env) {
  if (env?.JWT_SECRET && env.JWT_SECRET.length >= 16) return env.JWT_SECRET;
  if (env?.ENVIRONMENT === 'development') return 'dev-only-court-forms-local-secret-change-in-prod';
  throw new Error('JWT_SECRET must be configured in non-development environments');
}

async function verifyJwtToken(token, secret, expectedIssuer) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  try {
    const unsigned = `${parts[0]}.${parts[1]}`;
    const sig = fromBase64Url(parts[2]);
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const valid = await crypto.subtle.verify('HMAC', key, sig, new TextEncoder().encode(unsigned));
    if (!valid) return null;
    const claims = JSON.parse(new TextDecoder().decode(fromBase64Url(parts[1])));
    const now = Math.floor(Date.now() / 1000);
    if (claims.iss !== expectedIssuer || claims.exp <= now) return null;
    return claims;
  } catch {
    return null;
  }
}

async function verifyUserRequest(headers, env) {
  const authHeader = headers.get('Authorization') ?? '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!bearer) return { error: 'Authentication required', status: 401 };

  let secret;
  try {
    secret = resolveJwtSecret(env);
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Server auth is not configured', status: 500 };
  }

  const claims = await verifyJwtToken(bearer, secret, env?.JWT_ISSUER || 'court-forms');
  if (!claims || claims.kind !== 'user') return { error: 'Invalid or expired token', status: 401 };
  if (!env?.DB) return { error: 'Database binding is not configured', status: 500 };

  const user = await env.DB.prepare('SELECT id, is_active, token_version FROM users WHERE id = ?')
    .bind(claims.sub)
    .first();
  if (!user || user.is_active !== 1) return { error: 'Account inactive or not found', status: 401 };
  if (user.token_version !== claims.tv) return { error: 'Session revoked. Please log in again.', status: 401 };

  return { user, claims };
}

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 15;
const userHits = new Map();

function checkUserRateLimit(userId) {
  const now = Date.now();
  const entry = userHits.get(userId);
  if (!entry || now - entry.windowStart >= RATE_WINDOW_MS) {
    userHits.set(userId, { windowStart: now, count: 1 });
    return { allowed: true, retryAfterSec: 0 };
  }
  entry.count += 1;
  if (entry.count > RATE_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((entry.windowStart + RATE_WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSec };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function parseNumericInput(raw) {
  const normalized = String(raw ?? '')
    .trim()
    .replace(/[૦-૯]/g, (d) => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d)));
  if (!normalized || !/^\d+(\.\d+)?$/.test(normalized)) return Number.NaN;
  return Number(normalized);
}

export function buildFormHtmlDocument(form, data) {
  const bodyHtml = form.template(data ?? {});
  return `<!doctype html><html lang="gu"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700&family=Noto+Serif+Gujarati:wght@400;700&family=Noto+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<style>${css}</style></head><body>${bodyHtml}</body></html>`;
}

function resolveHtmlRendererUrl(env) {
  const raw = String(env?.HTML_PDF_RENDERER_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return '';
  return /\/render-html-pdf$/i.test(raw) ? raw : `${raw}/render-html-pdf`;
}

function isValidPdfBytes(bytes) {
  return (
    bytes &&
    bytes.byteLength >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

async function renderWithRemoteChromium(rendererUrl, token, formId, html) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const resp = await fetch(rendererUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({ slug: formId, html }),
    signal: typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
      ? AbortSignal.timeout(40000)
      : undefined,
  });
  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Remote Chromium HTTP ${resp.status}${errText ? `: ${errText.slice(0, 140)}` : ''}`);
  }
  const buf = await resp.arrayBuffer();
  const bytes = new Uint8Array(buf);
  if (!isValidPdfBytes(bytes)) {
    throw new Error('Remote Chromium did not return a valid PDF');
  }
  return bytes;
}

async function acquireBrowser(browserBinding) {
  const backoffMs = [2000, 3500, 5500];
  let lastErr;

  for (let attempt = 0; attempt <= backoffMs.length; attempt += 1) {
    try {
      const sessions = await puppeteer.sessions(browserBinding);
      const freeIds = (sessions || [])
        .filter((s) => s && !s.connectionId && s.sessionId)
        .map((s) => s.sessionId);
      for (const sessionId of freeIds) {
        try {
          return await puppeteer.connect(browserBinding, sessionId);
        } catch {
          // Session may have just closed or been acquired by another request
        }
      }
    } catch {
      // Fall through to launch
    }

    try {
      return await puppeteer.launch(browserBinding, { keep_alive: 60000 });
    } catch (err) {
      lastErr = err;
      if (attempt === backoffMs.length) throw err;
      await new Promise((r) => setTimeout(r, backoffMs[attempt]));
    }
  }

  throw lastErr || new Error('Unable to acquire browser session');
}

async function renderWithCloudflareBrowser(browserBinding, html) {
  let browser;
  let page;
  try {
    browser = await acquireBrowser(browserBinding);
    page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    return await page.pdf({ preferCSSPageSize: true, printBackground: true });
  } finally {
    try {
      if (page) await page.close().catch(() => {});
    } finally {
      if (browser) {
        if (typeof browser.disconnect === 'function') {
          await browser.disconnect().catch(() => {});
        } else if (typeof browser.close === 'function') {
          await browser.close().catch(() => {});
        }
      }
    }
  }
}

export async function onRequestPost({ request, env }) {
  const auth = await verifyUserRequest(request.headers, env);
  if ('error' in auth) {
    return Response.json(
      { error: auth.error },
      { status: auth.status, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const userKey = `pdf:user:${auth.user.id}`;
  if (env.PDF_RATE_LIMITER && typeof env.PDF_RATE_LIMITER.limit === 'function') {
    const { success } = await env.PDF_RATE_LIMITER.limit({ key: userKey });
    if (!success) {
      return Response.json(
        { error: 'Too many PDF requests for your account. Please wait a minute and try again.' },
        { status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } },
      );
    }
  } else {
    const rate = checkUserRateLimit(auth.user.id);
    if (!rate.allowed) {
      return Response.json(
        { error: 'Too many PDF requests for your account. Please wait a minute and try again.' },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSec), 'Cache-Control': 'no-store' } },
      );
    }
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body' }, { status: 400 });
  }

  const { formId, data, previewKey, blank } = body ?? {};
  const isBlankPdf = Boolean(blank);
  const renderData = isBlankPdf ? {} : (data ?? {});
  let form = Object.hasOwn(forms, formId) ? forms[formId] : null;
  const isOwner = Boolean(env.PREVIEW_KEY && previewKey === env.PREVIEW_KEY);

  // If not in static registry.js, check D1 + R2 for an admin-published dynamic HTML form
  if (!form && formId && env?.DB && env?.PDF_BUCKET) {
    try {
      const row = await env.DB.prepare(
        `SELECT slug, title_gu, title_en, status, template_r2_key, schema_json, dynamic_engine_version
         FROM forms WHERE slug = ? AND dynamic_engine_version = 1`,
      )
        .bind(String(formId))
        .first();
      if (row && (row.status === 'published' || isOwner) && row.template_r2_key) {
        const obj = await env.PDF_BUCKET.get(row.template_r2_key);
        if (obj) {
          const tplHtml = await obj.text();
          let schema = [];
          try {
            const parsed = JSON.parse(row.schema_json || '[]');
            if (Array.isArray(parsed)) schema = parsed;
          } catch {
            schema = [];
          }
          form = {
            id: row.slug,
            title: row.title_gu || row.title_en,
            status: row.status === 'published' ? 'approved' : 'draft',
            schema,
            template: (vals) => renderDynamicFormHtml(tplHtml, schema, vals),
          };
        }
      }
    } catch (err) {
      console.error('Dynamic form lookup error:', err);
    }
  }

  if (!form || (form.status !== 'approved' && !isOwner)) {
    return new Response('Form not available', { status: 404 });
  }

  if (!isOwner && !isBlankPdf) {
    const missing = (form.schema || []).filter(
      (f) => f.required && !String(renderData?.[f.id] ?? '').trim(),
    );
    if (missing.length > 0) {
      return Response.json(
        { error: `Missing required fields: ${missing.map((f) => f.label).join(', ')}` },
        { status: 400 },
      );
    }
  }

  if (!isBlankPdf) {
    for (const f of form.schema || []) {
      if (typeof f.min !== 'number') continue;
      const raw = String(renderData?.[f.id] ?? '').trim();
      if (!raw) continue;
      const num = parseNumericInput(raw);
      if (Number.isNaN(num) || num < f.min) {
        return Response.json(
          { error: f.minError || `${f.label} must be at least ${f.min}` },
          { status: 400 },
        );
      }
    }
  }

  const rendererUrl = resolveHtmlRendererUrl(env);
  const hasBrowser = Boolean(env.BROWSER);

  if (!rendererUrl && !hasBrowser) {
    return Response.json(
      { error: 'No PDF renderer (HTML_PDF_RENDERER_URL or BROWSER binding) is configured.' },
      { status: 503 },
    );
  }

  const html = buildFormHtmlDocument(form, renderData);
  const outName = isBlankPdf ? `${formId}-blank.pdf` : `${formId}.pdf`;
  const rendererToken = String(env?.HTML_PDF_RENDERER_TOKEN || env?.PDF_RENDER_SERVICE_TOKEN || '').trim();
  let lastErr;

  if (rendererUrl) {
    try {
      const pdf = await renderWithRemoteChromium(rendererUrl, rendererToken, formId, html);
      return new Response(pdf, {
        headers: {
          'Content-Type': 'application/pdf',
          'Cache-Control': 'no-store',
          'X-PDF-Renderer': 'remote-chromium',
          'Content-Disposition': `attachment; filename="${outName}"`,
        },
      });
    } catch (err) {
      lastErr = err;
    }
  }

  if (hasBrowser) {
    try {
      const pdf = await renderWithCloudflareBrowser(env.BROWSER, html);
      return new Response(pdf, {
        headers: {
          'Content-Type': 'application/pdf',
          'Cache-Control': 'no-store',
          'X-PDF-Renderer': 'cloudflare-browser',
          'Content-Disposition': `attachment; filename="${outName}"`,
        },
      });
    } catch (err) {
      lastErr = err;
    }
  }

  const msg = lastErr instanceof Error ? lastErr.message : 'PDF rendering failed';
  return Response.json(
    { error: `PDF browser service is temporarily busy. Please try again in a few seconds. (${msg})` },
    { status: 503, headers: { 'Retry-After': '5', 'Cache-Control': 'no-store' } },
  );
}
