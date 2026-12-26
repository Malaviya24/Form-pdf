import { createHash, timingSafeEqual } from 'node:crypto';
import fs from 'node:fs';
import puppeteer from 'puppeteer-core';

const MAX_HTML_BYTES = 5_000_000;

function sha256(value) {
  return createHash('sha256').update(String(value), 'utf8').digest();
}

function verifyBearerToken(authHeader, expectedSecret) {
  const secret = String(expectedSecret || '').trim();
  if (!secret) return { ok: false, status: 503, error: 'RENDERER_API_SECRET is not configured' };

  const raw = String(authHeader || '');
  const token = raw.toLowerCase().startsWith('bearer ') ? raw.slice(7).trim() : '';
  if (!token) return { ok: false, status: 401, error: 'Unauthorized renderer request' };

  if (!timingSafeEqual(sha256(token), sha256(secret))) {
    return { ok: false, status: 401, error: 'Unauthorized renderer request' };
  }
  return { ok: true };
}

function findLocalBrowserBinary() {
  const candidates = [
    process.env.CHROME_BIN,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return '';
}

async function launchBrowser() {
  const isServerlessLinux = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.platform === 'linux');

  if (isServerlessLinux) {
    const chromium = (await import('@sparticuz/chromium')).default;
    chromium.setGraphicsMode = false;
    const executablePath = await chromium.executablePath();
    if (!executablePath) {
      throw new Error('Serverless Chromium binary path could not be resolved');
    }
    return puppeteer.launch({
      args: [...chromium.args, '--hide-scrollbars', '--disable-web-security'],
      defaultViewport: { width: 1280, height: 1024 },
      executablePath,
      headless: true,
    });
  }

  const localExe = findLocalBrowserBinary();
  if (!localExe) {
    throw new Error('Local Chromium/Chrome executable not found (set CHROME_BIN to test locally)');
  }
  return puppeteer.launch({
    executablePath: localExe,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu'],
  });
}

const SYMBOL_FONT_LINK =
  '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Symbols+2&text=%E2%9C%93%E2%9C%94%E2%9C%97%E2%9C%98%E2%96%A1%E2%96%A0%E2%98%90%E2%98%91%E2%98%92%E2%80%A2%E2%97%8F%E2%97%8B%E2%82%B9&display=swap" rel="stylesheet">';

function withSymbolFontFallback(html) {
  let out = html.replace(
    /font-family:\s*(['"]?Noto Serif Gujarati['"]?),\s*serif\s*;/gi,
    "font-family: $1, 'Noto Sans Symbols 2', serif;",
  );
  if (!out.includes('Noto+Sans+Gujarati')) {
    const guFontLink =
      '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700&family=Noto+Sans:wght@400;600;700&display=swap" rel="stylesheet">';
    if (out.includes('</head>')) {
      out = out.replace('</head>', `${guFontLink}</head>`);
    } else {
      out = `${guFontLink}${out}`;
    }
  }
  if (!out.includes('Noto+Sans+Symbols+2')) {
    if (out.includes('</head>')) {
      out = out.replace('</head>', `${SYMBOL_FONT_LINK}</head>`);
    } else {
      out = `${SYMBOL_FONT_LINK}${out}`;
    }
  }
  return out;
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

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body);
  }
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_HTML_BYTES + 65536) {
      const err = new Error('HTML payload too large');
      err.statusCode = 413;
      throw err;
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const auth = verifyBearerToken(req.headers.authorization, process.env.RENDERER_API_SECRET);
  if (!auth.ok) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(auth.status).json({ error: auth.error });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const status = err?.statusCode || 400;
    return res.status(status).json({ error: err?.message || 'Invalid JSON body' });
  }

  const html = typeof body?.html === 'string' ? body.html : '';
  const slug = typeof body?.slug === 'string' ? body.slug : 'form';
  if (!html.trim()) {
    return res.status(400).json({ error: 'html is required' });
  }
  if (Buffer.byteLength(html, 'utf8') > MAX_HTML_BYTES) {
    return res.status(413).json({ error: 'html payload too large' });
  }

  const safeSlug = slug.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'form';

  let browser;
  let page;
  try {
    browser = await launchBrowser();
    page = await browser.newPage();
    await page.setContent(withSymbolFontFallback(html), { waitUntil: 'load', timeout: 20000 });
    await page.evaluate(() => document.fonts.ready);

    const pdfBytes = await page.pdf({
      preferCSSPageSize: true,
      printBackground: true,
    });
    const out = Uint8Array.from(pdfBytes);
    if (!isValidPdfBytes(out)) {
      return res.status(500).json({ error: 'Chromium did not produce a valid PDF' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Disposition', `inline; filename="${safeSlug}.pdf"`);
    return res.status(200).send(Buffer.from(out));
  } catch (err) {
    const message = err instanceof Error ? err.message : 'PDF rendering failed';
    return res.status(500).json({ error: message });
  } finally {
    try {
      if (page) await page.close().catch(() => {});
    } finally {
      if (browser) await browser.close().catch(() => {});
    }
  }
}
