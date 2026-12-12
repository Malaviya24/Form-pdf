import { describe, expect, it } from 'vitest';
import { app } from '../src/index';
import { compileFlowHtml, escapeHtml, extractTemplateKeys } from '../src/lib/flowTemplate';
import type { Env } from '../src/types';

function createFlowMockEnv(opts?: { withRenderService?: boolean }): Env {
  const sampleHtml = `<!DOCTYPE html><html><head><!--{{GOOGLE_FONTS}}--><style>/*{{FORM_BASE_CSS}}*/</style></head><body>
    <div class="photo-frame">{{photo:applicant_photo}}</div>
    <p>નામ: <span class="ans-dot">{{applicant_name}}</span></p>
    <p>સંમત: {{#cb:is_agreed}}</p>
  </body></html>`;

  const r2Store = new Map<string, string>([
    ['templates/domicile-residence-certificate/v1/template.html', sampleHtml],
  ]);

  const mockDb = {
    prepare: (sql: string) => {
      let binds: unknown[] = [];
      const stmt = {
        bind: (...args: unknown[]) => {
          binds = args;
          return stmt;
        },
        first: async <T,>() => {
          if (sql.includes('FROM forms WHERE slug = ?')) {
            if (binds[0] === 'domicile-residence-certificate') {
              return {
                id: 'form-11',
                slug: 'domicile-residence-certificate',
                title_en: 'Domicile',
                title_gu: 'ડોમીસાઈલ',
                current_version: 1,
                has_photo_box: 1,
                render_mode: 'html_flow',
                template_r2_key: 'templates/domicile-residence-certificate/v1/template.html',
              } as T;
            }
            if (binds[0] === 'legacy-overlay-form') {
              return {
                id: 'form-legacy',
                slug: 'legacy-overlay-form',
                current_version: 1,
                has_photo_box: 0,
                render_mode: 'overlay',
                template_r2_key: '',
              } as T;
            }
            return null;
          }
          return null;
        },
        all: async <T,>() => ({
          results: [
            { field_key: 'applicant_photo', field_type: 'photo', is_required: 1, label_en: 'Photo' },
            { field_key: 'applicant_name', field_type: 'text', is_required: 1, label_en: 'Name' },
            { field_key: 'is_agreed', field_type: 'checkbox', is_required: 0, label_en: 'Agree' },
          ] as T[],
        }),
        run: async () => ({ success: true }),
      };
      return stmt;
    },
  } as unknown as D1Database;

  const mockBucket = {
    get: async (key: string) => {
      const txt = r2Store.get(key);
      if (!txt) return null;
      return {
        body: new Blob([txt]).stream(),
        text: async () => txt,
        httpEtag: 'W/"tpl-v1"',
      };
    },
  } as unknown as R2Bucket;

  return {
    DB: mockDb,
    PDF_BUCKET: mockBucket,
    PDF_RENDER_SERVICE_URL: opts?.withRenderService ? 'http://mock-pdf.invalid/render' : undefined,
    APP_NAME: 'Court Forms',
    ENVIRONMENT: 'test',
    JWT_ISSUER: 'court-forms',
    CORS_ORIGIN: '*',
  };
}

describe('flowTemplate SDK & Worker endpoints', () => {
  it('escapes HTML safely and substitutes bold/checkbox/photo placeholders cleanly', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    const tpl = '<html><head><style>/*{{FORM_BASE_CSS}}*/</style></head><body><span class="ans-dot">{{applicant_name}}</span> {{#cb:ok}} <div class="photo-frame">{{photo:applicant_photo}}</div></body></html>';
    expect(extractTemplateKeys(tpl)).toEqual(['applicant_name', 'ok', 'applicant_photo']);
    const out = compileFlowHtml({
      templateHtml: tpl,
      values: { applicant_name: 'Rajesh <Patel>', ok: 'true' },
      photoDataUrl: 'data:image/png;base64,AAAA',
      hasPhotoBox: true,
      embedGoogleFonts: false,
    });
    expect(out).toContain('Rajesh &lt;Patel&gt;');
    expect(out).toContain('<span class="cb-box cb-checked">✓</span>');
    expect(out).toContain('<img src="data:image/png;base64,AAAA" alt="Applicant Photo" />');
    expect(out).toContain('border-bottom: 1.2px dotted #111827');
  });

  it('serves immutable flow template from R2 CDN and compiles HTML cleanly', async () => {
    const env = createFlowMockEnv();
    const cdnResp = await app.fetch(
      new Request('http://localhost/api/cdn/templates/domicile-residence-certificate/v1/template.html'),
      env,
    );
    expect(cdnResp.status).toBe(200);
    expect(cdnResp.headers.get('Content-Type')).toContain('text/html');

    const renderResp = await app.fetch(
      new Request('http://localhost/api/forms/domicile-residence-certificate/render-html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: { applicant_name: 'પટેલ રાજેશભાઈ', is_agreed: 'true' } }),
      }),
      env,
    );
    expect(renderResp.status).toBe(200);
    const data = (await renderResp.json()) as { ok: boolean; html: string; field_count: number };
    expect(data.ok).toBe(true);
    expect(data.field_count).toBe(3);
    expect(data.html).toContain('પટેલ રાજેશભાઈ');
    expect(data.html).toContain('cb-checked');
  });

  it('returns clean client_flow fallback for html_flow and 503 overlay fallback when renderer is unconfigured (400 on /render-html)', async () => {
    const env = createFlowMockEnv();
    const genResp = await app.fetch(
      new Request('http://localhost/api/forms/domicile-residence-certificate/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: { applicant_name: 'Patel Rajesh' } }),
      }),
      env,
    );
    expect(genResp.status).toBe(200);
    const body = (await genResp.json()) as { mode: string; code: string; compiled_html: string };
    expect(body.mode).toBe('client_flow');
    expect(body.code).toBe('BROWSER_RENDERING_UNCONFIGURED');
    expect(body.compiled_html).toContain('Patel Rajesh');

    const legacyGenResp = await app.fetch(
      new Request('http://localhost/api/forms/legacy-overlay-form/generate-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: {} }),
      }),
      env,
    );
    expect(legacyGenResp.status).toBe(503);
    const legacyPayload = (await legacyGenResp.json()) as { fallback?: string; code?: string };
    expect(legacyPayload.fallback).toBe('overlay');
    expect(legacyPayload.code).toBe('OVERLAY_RENDERER_UNCONFIGURED');

    const legacyHtmlResp = await app.fetch(
      new Request('http://localhost/api/forms/legacy-overlay-form/render-html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: {} }),
      }),
      env,
    );
    expect(legacyHtmlResp.status).toBe(400);
  });
});
