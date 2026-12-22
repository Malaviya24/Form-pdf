import { describe, expect, it } from 'vitest';
import {
  DEFAULT_STARTER_TEMPLATE_HTML,
  auditDynamicFormDraft,
  countTemplatePages,
  renderDynamicFormHtml,
  sanitizeDynamicTemplateHtml,
  validateDynamicSchema,
} from '../../../shared/dynamicFormEngine.js';
import { onRequestPost } from '../../../functions/api/pdf.js';

function b64u(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function makeTestJwt(payload: Record<string, unknown>, secret: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const enc = new TextEncoder();
  const h = b64u(enc.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const b = b64u(enc.encode(JSON.stringify({ ...payload, iss: 'court-forms', iat: now, exp: now + 3600 })));
  const unsigned = `${h}.${b}`;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(unsigned)));
  return `${unsigned}.${b64u(sig)}`;
}

describe('dynamicFormEngine (Admin PDF Form Studio)', () => {
  it('renders pipes, conditionals, checkboxes, safe photos, and multi-page breaks accurately', () => {
    const tpl = `
      <div class="df-page">
        <p>{{name|blank:120}} | {{date|date_gu}} | {{amount|amount_gu}} | {{amount|words_gu}} | {{bank|upper}} | {{ps|strip_suffix:પોલીસ સ્ટેશન}}</p>
        {{#if trip==one}}એક તરફી{{else}}બંને તરફી{{/if}}
        {{#cb paid}}
        <div class="df-photo-box">{{#photo photos 0}}</div>
      </div>
      <div class="df-page"><p>Page 2</p></div>
      <div class="df-page"><p>Page 3</p></div>
    `;
    const jpg = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
    const html = renderDynamicFormHtml(tpl, [], {
      name: 'પટેલ રમેશભાઈ',
      date: '2026-12-22',
      amount: '4800/-',
      bank: 'hdfc bank',
      ps: 'સેવાલીયા પોલીસ સ્ટેશન',
      trip: 'one',
      paid: 'હા',
      photos: JSON.stringify([jpg, 'data:image/svg+xml;base64,PHN2Zz4=']),
    });

    expect(html).toContain('પટેલ રમેશભાઈ');
    expect(html).toContain('૨૨/૧૨/૨૦૨૬');
    expect(html).toContain('૪૮૦૦');
    expect(html).toContain('ચાર હજાર આઠસો');
    expect(html).toContain('HDFC BANK');
    expect(html).toContain('સેવાલીયા');
    expect(html).not.toContain('સેવાલીયા પોલીસ સ્ટેશન');
    expect(html).toContain('એક તરફી');
    expect(html).toContain('✓');
    expect(html).toContain(`src="${jpg}"`);
    expect(html).not.toContain('svg+xml');
    expect(countTemplatePages(html)).toBe(3);
    expect((html.match(/class="df-page new-page"/g) || []).length).toBe(2);

    // Empty render outputs dotted blanks and no undefined/null
    const emptyHtml = renderDynamicFormHtml(tpl, [], {});
    expect(emptyHtml).toContain('class="df-blank" style="min-width:120px"');
    expect(emptyHtml).toContain('બંને તરફી');
    expect(emptyHtml).not.toContain('<img');
    expect(emptyHtml).not.toMatch(/undefined|null|NaN/);
  });

  it('blocks scripts, event handlers, javascript URIs, SVG data URIs, and unsafe CSS', () => {
    const dirty = `
      <style>@import url('https://evil.example/x.css'); .x { width: expression(alert(1)); background: url(javascript:alert(1)); }</style>
      <div class="df-page" onclick="alert(1)">
        <script>alert('xss')</script>
        <iframe src="https://evil.example"></iframe>
        <a href="javascript:alert(1)">bad</a>
        <img src="data:image/svg+xml;base64,PHN2Zz4=" onerror="alert(2)" />
        {{name}}
      </div>
    `;
    const res = sanitizeDynamicTemplateHtml(dirty);
    expect(res.strippedReasons.length).toBeGreaterThanOrEqual(5);
    expect(res.html).not.toMatch(/<script|<iframe|onclick|onerror|javascript:|@import|expression\(|svg\+xml/i);
    expect(res.html).toContain('{{name}}');
  });

  it('validates schema strictly (blocks signature fields & duplicate IDs, allows cascading district/taluka & photo_upload)', () => {
    const bad = validateDynamicSchema([
      { id: 'sig', label: 'સહી', type: 'signature' },
      { id: 'name', label: 'નામ', type: 'text', required: true },
      { id: 'name', label: 'ફરી નામ', type: 'text' },
    ]);
    expect(bad.ok).toBe(false);
    expect(bad.errors.some((e) => e.includes('Signature'))).toBe(true);
    expect(bad.errors.some((e) => e.includes('Duplicate'))).toBe(true);

    const good = validateDynamicSchema([
      { id: 'district', label: 'જીલ્લો', type: 'select', optionsSource: 'gujarat_districts', required: true },
      { id: 'taluka', label: 'તાલુકો', type: 'select', optionsSource: 'gujarat_talukas', dependsOn: 'district', required: true },
      { id: 'work_photos', label: 'ફોટા', type: 'photo_upload', maxFiles: 2, maxFileMb: 10, maxTotalMb: 20 },
    ]);
    expect(good.ok).toBe(true);
    expect(good.schema.length).toBe(3);
  });

  it('audits draft quality: flags page mismatch, unused required fields, leaked sample phone/email/CamScanner', () => {
    const audit = auditDynamicFormDraft({
      templateHtml: '<div class="df-page"><p>Contact 9876543210 or test@example.com Scanned with CamScanner {{name}}</p></div>',
      schema: [
        { id: 'name', label: 'નામ', type: 'text', required: true },
        { id: 'unused_req', label: 'અન્ય', type: 'text', required: true },
      ],
      sourcePageCount: 2,
    });
    expect(audit.canPublish).toBe(true); // warnings don't crash sanitizer
    expect(audit.warnings.some((w) => w.includes('Page count mismatch'))).toBe(true);
    expect(audit.warnings.some((w) => w.includes('unused_req'))).toBe(true);
    expect(audit.warnings.some((w) => w.includes('10-digit mobile'))).toBe(true);
    expect(audit.warnings.some((w) => w.includes('email'))).toBe(true);
    expect(audit.warnings.some((w) => w.includes('CamScanner'))).toBe(true);

    const cleanAudit = auditDynamicFormDraft({
      templateHtml: DEFAULT_STARTER_TEMPLATE_HTML,
      schema: [
        { id: 'name', label: 'નામ', type: 'text', required: true },
        { id: 'mobile', label: 'મોબાઇલ', type: 'tel', required: true },
        { id: 'current_address', label: 'સરનામું', type: 'textarea', required: true },
        { id: 'date', label: 'તારીખ', type: 'date', required: false },
      ],
      sourcePageCount: 1,
    });
    expect(cleanAudit.canPublish).toBe(true);
    expect(cleanAudit.blockers.length).toBe(0);
    expect(cleanAudit.warnings.length).toBe(0);
  });

  it('serves admin-published dynamic forms through /api/pdf while hiding unpublished drafts', async () => {
    const secret = 'unit-test-jwt-secret-dyn-123456';
    const token = await makeTestJwt({ sub: 'usr_dyn', kind: 'user', tv: 1 }, secret);
    const tpl = '<div class="df-page"><p>{{name}}</p></div>';
    const origFetch = globalThis.fetch;
    let sentHtml = '';
    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      const parsed = JSON.parse(String(init?.body || '{}')) as { html?: string };
      sentHtml = parsed.html || '';
      return new Response(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]), {
        status: 200,
        headers: { 'Content-Type': 'application/pdf' },
      });
    }) as typeof fetch;

    const makeEnv = (formStatus: string) => ({
      ENVIRONMENT: 'production',
      JWT_SECRET: secret,
      JWT_ISSUER: 'court-forms',
      HTML_PDF_RENDERER_URL: 'https://renderer.example',
      DB: {
        prepare: (sql: string) => ({
          bind: () => ({
            first: async () => {
              if (sql.includes('FROM users')) return { id: 'usr_dyn', is_active: 1, token_version: 1 };
              return {
                slug: 'studio-demo-form',
                title_gu: 'સ્ટુડિયો ડેમો',
                title_en: 'Studio Demo',
                status: formStatus,
                template_r2_key: 'templates/studio-demo-form/v1/template.html',
                schema_json: JSON.stringify([{ id: 'name', label: 'નામ', type: 'text', required: true }]),
                dynamic_engine_version: 1,
              };
            },
          }),
        }),
      },
      PDF_BUCKET: {
        get: async () => ({ text: async () => tpl }),
      },
    });

    try {
      // Unpublished draft -> 404 for normal user
      const draftResp = await onRequestPost({
        request: new Request('https://example.com/api/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ formId: 'studio-demo-form', data: { name: 'પટેલ રમેશ' } }),
        }),
        env: makeEnv('draft'),
      });
      expect(draftResp.status).toBe(404);

      // Published dynamic form -> 200 PDF via Chromium with compiled HTML
      const pubResp = await onRequestPost({
        request: new Request('https://example.com/api/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ formId: 'studio-demo-form', data: { name: 'પટેલ રમેશ' } }),
        }),
        env: makeEnv('published'),
      });
      expect(pubResp.status).toBe(200);
      expect(sentHtml).toContain('પટેલ રમેશ');

      // Missing required field -> 400
      const missingResp = await onRequestPost({
        request: new Request('https://example.com/api/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ formId: 'studio-demo-form', data: {} }),
        }),
        env: makeEnv('published'),
      });
      expect(missingResp.status).toBe(400);
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
