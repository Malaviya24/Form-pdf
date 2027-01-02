import { describe, expect, it } from 'vitest';
import { clean, date, esc, field, tick } from '../../../shared/helpers.js';
import { COMMON_FIELDS, useCommonField } from '../../../shared/fields.js';
import { findApprovedHtmlFormBySlug, forms, getApprovedForms } from '../../../forms/registry.js';
import { buildRandomHtmlFormData } from '../htmlFormDemoFill';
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

function createMockDb(usersById: Record<string, { id: string; is_active: number; token_version: number }>) {
  return {
    prepare: () => ({
      bind: (id: string) => ({
        first: async () => usersById[id] ?? null,
      }),
    }),
  };
}

describe('shared/helpers.js & new Chromium HTML forms', () => {
  it('escapes HTML safely and formats fields, dates, and ticks', () => {
    expect(esc('<script>"&\'</script>')).toBe('&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;');
    expect(clean('  A  ,  B   C  ')).toBe('A, B C');
    expect(field('પટેલ', 120)).toContain('class="filled"');
    expect(field('', 120)).toContain('min-width:120px');
    expect(date('2026-12-14')).toBe('14/12/2026');
    expect(tick(true)).toBe('✓');
    expect(tick(false)).toBe('');
    expect(COMMON_FIELDS.name.id).toBe('name');
    expect(useCommonField('mobile', { required: false }).required).toBe(false);
  });

  it('registers all 26 approved forms cleanly (with Form 20 removed)', () => {
    expect(forms['sc-st-certificate'].status).toBe('approved');
    expect(forms['income-certificate-application'].status).toBe('approved');
    expect(forms['domicile-residence-certificate'].status).toBe('approved');
    expect(forms['ews-certificate-state-gujarat'].status).toBe('approved');
    expect(forms['apostille-document-verification'].status).toBe('approved');
    expect(forms['bin-anamat-jati-pramanpatra'].status).toBe('approved');
    expect(forms['ews-10-percent-income-asset-form'].status).toBe('approved');
    expect(forms['marriage-declaration-bride-groom-gu'].status).toBe('approved');
    expect(forms['marriage-registration-form-gujarat'].status).toBe('approved');
    expect(forms['na-permission-section-65-bharuch'].status).toBe('approved');
    expect(forms['nationality-certificate-vadodara'].status).toBe('approved');
    expect(forms['non-creamy-layer-certificate'].status).toBe('approved');
    expect(forms['official-affidavit-form-gandhinagar'].status).toBe('approved');
    expect(forms['profession-tax-enrolment-form-3'].status).toBe('approved');
    expect(forms['ration-card-cancellation-form-8'].status).toBe('approved');
    expect(forms['ration-card-correction-form-6a'].status).toBe('approved');
    expect(forms['ration-card-division-form-5'].status).toBe('approved');
    expect(forms['ration-card-duplicate-form-9'].status).toBe('approved');
    expect(forms['ration-card-guardian-form-7'].status).toBe('approved');
    expect(Object.hasOwn(forms, 'ration-card-member-deletion-form-4')).toBe(false);
    expect(forms['ration-card-name-addition'].status).toBe('approved');
    expect(forms['ration-card-new-form-2'].status).toBe('approved');
    expect(forms['ration-card-transfer-form-6b'].status).toBe('approved');
    expect(forms['revenue-certified-copy-application'].status).toBe('approved');
    expect(forms['rti-first-appeal-prescribed-format'].status).toBe('approved');
    expect(forms['sebc-certificate-form-39'].status).toBe('approved');
    expect(forms['senior-citizen-certificate-form-96'].status).toBe('approved');
    const approvedIds = getApprovedForms().map((f) => f.id);
    expect(approvedIds).toContain('sc-st-certificate');
    expect(approvedIds).toContain('income-certificate-application');
    expect(approvedIds).toContain('domicile-residence-certificate');
    expect(approvedIds).toContain('ews-certificate-state-gujarat');
    expect(approvedIds).toContain('apostille-document-verification');
    expect(approvedIds).toContain('bin-anamat-jati-pramanpatra');
    expect(approvedIds).toContain('ews-10-percent-income-asset-form');
    expect(approvedIds).toContain('marriage-declaration-bride-groom-gu');
    expect(approvedIds).toContain('marriage-registration-form-gujarat');
    expect(approvedIds).toContain('na-permission-section-65-bharuch');
    expect(approvedIds).toContain('nationality-certificate-vadodara');
    expect(approvedIds).toContain('non-creamy-layer-certificate');
    expect(approvedIds).toContain('official-affidavit-form-gandhinagar');
    expect(approvedIds).toContain('profession-tax-enrolment-form-3');
    expect(approvedIds).toContain('ration-card-cancellation-form-8');
    expect(approvedIds).toContain('ration-card-correction-form-6a');
    expect(approvedIds).toContain('ration-card-division-form-5');
    expect(approvedIds).toContain('ration-card-duplicate-form-9');
    expect(approvedIds).toContain('ration-card-guardian-form-7');
    expect(approvedIds).not.toContain('ration-card-member-deletion-form-4');
    expect(approvedIds).toContain('ration-card-name-addition');
    expect(approvedIds).toContain('ration-card-new-form-2');
    expect(approvedIds).toContain('ration-card-transfer-form-6b');
    expect(approvedIds).toContain('revenue-certified-copy-application');
    expect(approvedIds).toContain('rti-first-appeal-prescribed-format');
    expect(approvedIds).toContain('sebc-certificate-form-39');
    expect(approvedIds).toContain('senior-citizen-certificate-form-96');
    expect(findApprovedHtmlFormBySlug('sc-caste-certificate-form')?.id).toBe('sc-st-certificate');
    expect(findApprovedHtmlFormBySlug('st-caste-certificate-form')?.id).toBe('sc-st-certificate');
    expect(findApprovedHtmlFormBySlug('caste-certificate-application')?.id).toBe('sc-st-certificate');
    expect(findApprovedHtmlFormBySlug('income-certificate-application')?.id).toBe('income-certificate-application');
    expect(findApprovedHtmlFormBySlug('domicile-residence-certificate')?.id).toBe('domicile-residence-certificate');
    expect(findApprovedHtmlFormBySlug('ews-certificate-state-gujarat')?.id).toBe('ews-certificate-state-gujarat');
    expect(findApprovedHtmlFormBySlug('apostille-document-verification')?.id).toBe('apostille-document-verification');
    expect(findApprovedHtmlFormBySlug('bin-anamat-jati-pramanpatra')?.id).toBe('bin-anamat-jati-pramanpatra');
    expect(findApprovedHtmlFormBySlug('ews-10-percent-income-asset-form')?.id).toBe('ews-10-percent-income-asset-form');
    expect(findApprovedHtmlFormBySlug('marriage-declaration-bride-groom-gu')?.id).toBe('marriage-declaration-bride-groom-gu');
    expect(findApprovedHtmlFormBySlug('marriage-registration-form-gujarat')?.id).toBe('marriage-registration-form-gujarat');
    expect(findApprovedHtmlFormBySlug('na-permission-section-65-bharuch')?.id).toBe('na-permission-section-65-bharuch');
    expect(findApprovedHtmlFormBySlug('nationality-certificate-vadodara')?.id).toBe('nationality-certificate-vadodara');
    expect(findApprovedHtmlFormBySlug('non-creamy-layer-certificate')?.id).toBe('non-creamy-layer-certificate');
    expect(findApprovedHtmlFormBySlug('official-affidavit-form-gandhinagar')?.id).toBe('official-affidavit-form-gandhinagar');
    expect(findApprovedHtmlFormBySlug('profession-tax-enrolment-form-3')?.id).toBe('profession-tax-enrolment-form-3');
    expect(findApprovedHtmlFormBySlug('ration-card-cancellation-form-8')?.id).toBe('ration-card-cancellation-form-8');
    expect(findApprovedHtmlFormBySlug('ration-card-correction-form-6a')?.id).toBe('ration-card-correction-form-6a');
    expect(findApprovedHtmlFormBySlug('ration-card-division-form-5')?.id).toBe('ration-card-division-form-5');
    expect(findApprovedHtmlFormBySlug('ration-card-duplicate-form-9')?.id).toBe('ration-card-duplicate-form-9');
    expect(findApprovedHtmlFormBySlug('ration-card-guardian-form-7')?.id).toBe('ration-card-guardian-form-7');
    expect(findApprovedHtmlFormBySlug('ration-card-member-deletion-form-4')).toBeNull();
    expect(findApprovedHtmlFormBySlug('ration-card-name-addition')?.id).toBe('ration-card-name-addition');
    expect(findApprovedHtmlFormBySlug('ration-card-new-form-2')?.id).toBe('ration-card-new-form-2');
    expect(findApprovedHtmlFormBySlug('ration-card-transfer-form-6b')?.id).toBe('ration-card-transfer-form-6b');
    expect(findApprovedHtmlFormBySlug('revenue-certified-copy-application')?.id).toBe('revenue-certified-copy-application');
    expect(findApprovedHtmlFormBySlug('rti-first-appeal-prescribed-format')?.id).toBe('rti-first-appeal-prescribed-format');
    expect(findApprovedHtmlFormBySlug('sebc-certificate-form-39')?.id).toBe('sebc-certificate-form-39');
    expect(findApprovedHtmlFormBySlug('senior-citizen-certificate-form-96')?.id).toBe('senior-citizen-certificate-form-96');
    expect(findApprovedHtmlFormBySlug('non-existent-form')).toBeNull();
  });

  it('generates valid randomized demo values for all required fields of approved forms', () => {
    for (const form of getApprovedForms()) {
      const demo = buildRandomHtmlFormData(form.schema);
      for (const f of form.schema) {
        if (f.required) {
          expect(String(demo[f.id] ?? '').trim().length, `${form.id}.${f.id}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('requires valid user login on /api/pdf, enforces per-user rate limit, and rejects missing/invalid/revoked sessions', async () => {
    const secret = 'unit-test-jwt-secret-123456';
    const baseEnv = {
      ENVIRONMENT: 'production',
      JWT_SECRET: secret,
      JWT_ISSUER: 'court-forms',
      PREVIEW_KEY: 'secret-preview',
      DB: createMockDb({
        usr_a: { id: 'usr_a', is_active: 1, token_version: 2 },
        usr_b: { id: 'usr_b', is_active: 1, token_version: 1 },
      }),
    };

    // 1. Unauthenticated -> 401
    const unauthResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formId: 'sc-st-certificate', data: {} }),
      }),
      env: baseEnv,
    });
    expect(unauthResp.status).toBe(401);

    // 2. Invalid token -> 401
    const badTokenResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer not.a.jwt' },
        body: JSON.stringify({ formId: 'sc-st-certificate', data: {} }),
      }),
      env: baseEnv,
    });
    expect(badTokenResp.status).toBe(401);

    // 3. Revoked token_version -> 401
    const staleToken = await makeTestJwt({ sub: 'usr_a', kind: 'user', tv: 1 }, secret);
    const staleResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${staleToken}` },
        body: JSON.stringify({ formId: 'sc-st-certificate', data: {} }),
      }),
      env: baseEnv,
    });
    expect(staleResp.status).toBe(401);

    // 4. Valid logged-in user -> reaches form validation / browser check
    const tokenA = await makeTestJwt({ sub: 'usr_a', kind: 'user', tv: 2 }, secret);
    const unknownResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
        body: JSON.stringify({ formId: 'unknown-draft-form', data: {} }),
      }),
      env: baseEnv,
    });
    expect(unknownResp.status).toBe(404);

    const missingReqResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
        body: JSON.stringify({ formId: 'sc-st-certificate', data: {} }),
      }),
      env: baseEnv,
    });
    expect(missingReqResp.status).toBe(400);

    const noBrowserResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
        body: JSON.stringify({ formId: 'sc-st-certificate', data: {}, previewKey: 'secret-preview' }),
      }),
      env: baseEnv,
    });
    expect(noBrowserResp.status).toBe(503);

    // 5. Per-user rate limit triggers at 16th call for usr_a while usr_b remains unaffected
    for (let i = 0; i < 12; i += 1) {
      await onRequestPost({
        request: new Request('https://example.com/api/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
          body: JSON.stringify({ formId: 'sc-st-certificate', data: {} }),
        }),
        env: baseEnv,
      });
    }
    const limitedRespA = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenA}` },
        body: JSON.stringify({ formId: 'sc-st-certificate', data: {} }),
      }),
      env: baseEnv,
    });
    expect(limitedRespA.status).toBe(429);

    const tokenB = await makeTestJwt({ sub: 'usr_b', kind: 'user', tv: 1 }, secret);
    const respB = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenB}` },
        body: JSON.stringify({ formId: 'sc-st-certificate', data: {} }),
      }),
      env: baseEnv,
    });
    expect(respB.status).toBe(400);

    // 6. Form 8 (marriage-declaration-bride-groom-gu) enforces min age (groom >= 21, bride >= 18)
    const underageGroomResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenB}` },
        body: JSON.stringify({
          formId: 'marriage-declaration-bride-groom-gu',
          previewKey: 'secret-preview',
          data: {
            groom_name: 'પટેલ વિજય',
            groom_age: '20',
            bride_name: 'શાહ અંજલી',
            bride_age: '20',
          },
        }),
      }),
      env: baseEnv,
    });
    expect(underageGroomResp.status).toBe(400);
    const underageGroomJson = (await underageGroomResp.json()) as { error: string };
    expect(underageGroomJson.error).toContain('૨૧');

    const underageBrideResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenB}` },
        body: JSON.stringify({
          formId: 'marriage-declaration-bride-groom-gu',
          previewKey: 'secret-preview',
          data: {
            groom_name: 'પટેલ વિજય',
            groom_age: '૨૫',
            bride_name: 'શાહ અંજલી',
            bride_age: '૧૭',
          },
        }),
      }),
      env: baseEnv,
    });
    expect(underageBrideResp.status).toBe(400);
    const underageBrideJson = (await underageBrideResp.json()) as { error: string };
    expect(underageBrideJson.error).toContain('૧૮');

    const validAgeResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenB}` },
        body: JSON.stringify({
          formId: 'marriage-declaration-bride-groom-gu',
          previewKey: 'secret-preview',
          data: {
            groom_name: 'પટેલ વિજય',
            groom_age: '૨૧',
            bride_name: 'શાહ અંજલી',
            bride_age: '૧૮',
          },
        }),
      }),
      env: baseEnv,
    });
    expect(validAgeResp.status).toBe(503);

    // 7. Form 13 (official-affidavit-form-gandhinagar) enforces min age 18+
    const underageAffResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenB}` },
        body: JSON.stringify({
          formId: 'official-affidavit-form-gandhinagar',
          previewKey: 'secret-preview',
          data: {
            surname: 'પટેલ',
            first_name: 'વિજયકુમાર',
            father_or_husband_name: 'રમેશભાઈ',
            age: '૧૭',
          },
        }),
      }),
      env: baseEnv,
    });
    expect(underageAffResp.status).toBe(400);
    const underageAffJson = (await underageAffResp.json()) as { error: string };
    expect(underageAffJson.error).toContain('૧૮');

    const validAffResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenB}` },
        body: JSON.stringify({
          formId: 'official-affidavit-form-gandhinagar',
          previewKey: 'secret-preview',
          data: {
            surname: 'પટેલ',
            first_name: 'વિજયકુમાર',
            father_or_husband_name: 'રમેશભાઈ',
            age: '18',
          },
        }),
      }),
      env: baseEnv,
    });
    expect(validAffResp.status).toBe(503);

    // 8. Remote HTML Chromium renderer (e.g. Hugging Face Space) works when HTML_PDF_RENDERER_URL is configured
    const origFetch = globalThis.fetch;
    let calledUrl = '';
    let calledAuth = '';
    globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
      calledUrl = String(url);
      calledAuth = String((init?.headers as Record<string, string>)?.Authorization || '');
      return new Response(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]), {
        status: 200,
        headers: { 'Content-Type': 'application/pdf' },
      });
    }) as typeof fetch;

    try {
      const hfResp = await onRequestPost({
        request: new Request('https://example.com/api/pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokenB}` },
          body: JSON.stringify({
            formId: 'nationality-certificate-vadodara',
            data: {
              name: 'પટેલ રમેશ',
              current_address: '૧૪, શાંતિનગર, વડોદરા',
              mobile: '9825012345',
              destination_place: 'મુંબઈ',
            },
          }),
        }),
        env: {
          ...baseEnv,
          HTML_PDF_RENDERER_URL: 'https://demo-court-forms-pdf.hf.space',
          HTML_PDF_RENDERER_TOKEN: 'hf-secret-token',
        },
      });
      expect(hfResp.status).toBe(200);
      expect(hfResp.headers.get('X-PDF-Renderer')).toBe('remote-chromium');
      expect(calledUrl).toBe('https://demo-court-forms-pdf.hf.space/render-html-pdf');
      expect(calledAuth).toBe('Bearer hf-secret-token');
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it('registers Form-K (rti-application-form-k) as approved with optional fee mode, omitted Gazette header, no strikethrough, and clean conditional gating', () => {
    const formK = forms['rti-application-form-k'];
    expect(formK).toBeDefined();
    expect(formK.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('rti-application-form-k')?.id).toBe('rti-application-form-k');

    const feeModeField = formK.schema.find((f) => f.id === 'fee_payment_mode');
    expect(feeModeField?.required).toBe(false);
    const mobileField = formK.schema.find((f) => f.id === 'mobile');
    expect(mobileField?.required).toBe(false);

    // Empty render: keeps all *(૧)..*(૬) lines verbatim, omits Gazette header, no strike-through, no undefined/null
    const emptyHtml = formK.template({});
    expect(emptyHtml).not.toContain('PART IV-A');
    expect(emptyHtml).not.toContain('61-5');
    expect(emptyHtml).not.toContain('61-6');
    expect(emptyHtml).not.toContain('line-through');
    expect(emptyHtml).not.toContain('<del');
    expect(emptyHtml).not.toContain('<s ');
    expect(emptyHtml).toContain('રૂા.૨૦/–');
    expect(emptyHtml).toContain('*લાગુ પડતુ ન હોય તે છેકી નાંખવું.');
    expect(emptyHtml).not.toMatch(/undefined|null/);

    // Conditional gating: stale fields for non-selected modes must NOT appear in rendered HTML
    const ddHtml = formK.template({
      fee_payment_mode: '*(૨) ડિમાન્ડ ડ્રાફ્ટ / પે ઓર્ડર / ભારતીય પોસ્ટલ ઓર્ડર',
      fee_cash_receipt_no: 'STALE-RECEIPT-999',
      fee_stamp_amount: 'STALE-999',
      fee_dd_number: 'IPO-4455',
      fee_dd_amount: '20/-',
      fee_dd_favour_type: "*(૧) 'ગુજરાત સરકાર'",
      fee_dd_favour_other: 'STALE-OTHER',
    });
    expect(ddHtml).toContain('IPO-4455');
    expect(ddHtml).toContain('20/-');
    expect(ddHtml).not.toContain('STALE-RECEIPT-999');
    expect(ddHtml).not.toContain('STALE-999');
    expect(ddHtml).not.toContain('STALE-OTHER');
    expect(ddHtml).not.toContain('line-through');

    // No auto number-to-words conversion when only cash numeric amount is provided
    const cashHtml = formK.template({
      fee_payment_mode: '*(૧) કચેરીમાં રોકડ / પહોંચથી ચૂકવેલ',
      fee_cash_amount_num: '20',
    });
    expect(cashHtml).not.toContain('વીસ');
  });

  it('registers Form #29 (marriage-list-forwarding-app) as approved with verbatim text, no Page 9 label, and shared marriage IDs', () => {
    const f = forms['marriage-list-forwarding-app'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('marriage-list-forwarding-app')?.id).toBe('marriage-list-forwarding-app');

    const ids = f.schema.map((x) => x.id);
    expect(ids).toContain('marriage_date');
    expect(ids).toContain('marriage_place');
    expect(ids).toContain('panchayat_name');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'place')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'date')?.required).toBe(true);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('નમુનો-૧');
    expect(emptyHtml).toContain('આવેલશરતોનું');
    expect(emptyHtml).toContain('અનપ');
    expect(emptyHtml).toContain('પત્નિની સહી');
    expect(emptyHtml).not.toContain('Page 9');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);
  });

  it('registers Form #30 (marriage-registration-list-mem) as approved with verbatim typos, shared IDs, omitted Page 10, and 21+/18+ age validation on /api/pdf', async () => {
    const f = forms['marriage-registration-list-mem'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('marriage-registration-list-mem')?.id).toBe('marriage-registration-list-mem');

    const ids = f.schema.map((x) => x.id);
    expect(ids).toContain('marriage_date');
    expect(ids).toContain('marriage_place');
    expect(ids).toContain('groom_name');
    expect(ids).toContain('bride_name');
    expect(f.schema.find((x) => x.id === 'groom_age')?.min).toBe(21);
    expect(f.schema.find((x) => x.id === 'bride_age')?.min).toBe(18);
    expect(f.schema.find((x) => x.id === 'priest_name')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('લગ્ન નોંધણીની યાદી');
    expect(emptyHtml).toContain('વિધુર');
    expect(emptyHtml).toContain('કેટલી પત્નીઓ હયાત છે?');
    expect((emptyHtml.match(/પ્રથમ સાક્ષીનું પુરૂ નામ/g) || []).length).toBe(2);
    expect(emptyHtml).not.toContain('Page 10');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // Age check via /api/pdf
    const secret = 'unit-test-jwt-secret-123456';
    const token = await makeTestJwt({ sub: 'usr_mrl', kind: 'user', tv: 1 }, secret);
    const env = {
      ENVIRONMENT: 'production',
      JWT_SECRET: secret,
      JWT_ISSUER: 'court-forms',
      PREVIEW_KEY: 'secret-preview',
      DB: createMockDb({ usr_mrl: { id: 'usr_mrl', is_active: 1, token_version: 1 } }),
    };

    const badGroom = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          formId: 'marriage-registration-list-mem',
          previewKey: 'secret-preview',
          data: { groom_age: '20', bride_age: '20' },
        }),
      }),
      env,
    });
    expect(badGroom.status).toBe(400);
    expect(((await badGroom.json()) as { error: string }).error).toContain('૨૧');

    const badBride = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          formId: 'marriage-registration-list-mem',
          previewKey: 'secret-preview',
          data: { groom_age: '૨૩', bride_age: '૧૭' },
        }),
      }),
      env,
    });
    expect(badBride.status).toBe(400);
    expect(((await badBride.json()) as { error: string }).error).toContain('૧૮');
  });

  it('registers Form #31 (closing-pursis-court) as approved with blank advocate default, reused represented_party, and verbatim court text', () => {
    const f = forms['closing-pursis-court'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('closing-pursis-court')?.id).toBe('closing-pursis-court');
    expect(f.schema.find((x) => x.id === 'advocate_name')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('ક્લોજીગ પુરસીસ');
    expect(emptyHtml).toContain('પ્રા.વાદી');
    expect(emptyHtml).toContain('વકીલીશ્રી');
    expect(emptyHtml).toContain('માનસર');
    expect(emptyHtml).toContain('લેખીત મૌખીક');
    expect(emptyHtml).toContain('નામ.કોર્ટને');
    expect(emptyHtml).toContain('નંબર.:-');
    expect(emptyHtml).not.toContain('જે.એસ.શેખ');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({ represented_party: 'ફરીયાદી', advocate_name: 'એડવોકેટ એ. બી. પટેલ' });
    expect((filledHtml.match(/ફરીયાદી/g) || []).length).toBeGreaterThanOrEqual(4); // label + 3 reused blanks
    expect(filledHtml).toContain('એડવોકેટ એ. બી. પટેલ');
  });

  it('registers Form #32 (exhibit-marking-application) as approved with verbatim text, /20 skeleton toggle, and reused represented_party', () => {
    const f = forms['exhibit-marking-application'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('exhibit-marking-application')?.id).toBe('exhibit-marking-application');
    expect(f.schema.find((x) => x.id === 'court_station')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'exhibit_from')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'exhibit_to')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('/20');
    expect(emptyHtml).toContain('વિરુધ્ધ');
    expect(emptyHtml).toContain('લીસ્ટથી');
    expect(emptyHtml).toContain('પ્રમાણીક');
    expect(emptyHtml).toContain('હિત માં');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({ case_number: 'ક્રિ.કેસ નં. ૧૪૫/૨૦૨૬', represented_party: 'આરોપી' });
    expect(filledHtml).toContain('ક્રિ.કેસ નં. ૧૪૫/૨૦૨૬');
    expect(filledHtml).not.toContain('>/20<');
    expect((filledHtml.match(/આરોપી/g) || []).length).toBeGreaterThanOrEqual(3); // label + 2 reused blanks
  });

  it('removes Form #33 (exemption-adjournment-application) and registers Batch 4 court/jail forms #69-#79 as approved', () => {
    const formsMap = forms as unknown as Record<string, { id: string; status: string; template: (d?: Record<string, unknown>) => string } | undefined>;
    expect(formsMap['exemption-adjournment-application']).toBeUndefined();
    expect(findApprovedHtmlFormBySlug('exemption-adjournment-application')?.id).toBe('accused-exemption-bnss-app');

    const batch4Slugs = [
      'court-certified-copy-application',
      'court-common-application-pursis',
      'court-take-case-on-board-app',
      'court-mudat-adjournment-app',
      'court-document-permission-app',
      'court-transfer-pursis',
      'court-warrant-cancellation-app',
      'maintenance-recovery-pahoch',
      'accused-exemption-bnss-app',
      'jail-legal-interview-app',
      'jail-vakalatnama-signature-return-app',
    ];
    for (const slug of batch4Slugs) {
      const f = formsMap[slug];
      expect(f, `Missing ${slug}`).toBeDefined();
      expect(f?.status).toBe('approved');
      expect(findApprovedHtmlFormBySlug(slug)?.id).toBe(slug);
      const emptyHtml = f!.template({});
      expect(emptyHtml).not.toMatch(/undefined|null/);
      expect(emptyHtml).not.toContain('જે.એસ.શેખ');
      expect(emptyHtml).not.toContain('બાલાસિનોર');
      expect(emptyHtml).not.toContain('સેવાલીયા');
    }
  });

  it('registers Batch 5 criminal/surety forms #80-#83 as approved with Page 2 ખરાઈ break, IDENTIFIED BY ME, blank warrant_issue_date, and 52px signing space', () => {
    const formsMap = forms as unknown as Record<string, { id: string; status: string; template: (d?: Record<string, unknown>) => string } | undefined>;
    const batch5Slugs = [
      'accused-no-passport-affidavit-bnss-333',
      'surety-address-pursis-bnss-486',
      'surety-accused-no-passport-pursis',
      'warrant-cancellation-bnss-72-app',
    ];
    for (const slug of batch5Slugs) {
      const f = formsMap[slug];
      expect(f, `Missing ${slug}`).toBeDefined();
      expect(f?.status).toBe('approved');
      expect(findApprovedHtmlFormBySlug(slug)?.id).toBe(slug);
      const emptyHtml = f!.template({});
      expect(emptyHtml).not.toMatch(/undefined|null/);
      expect(emptyHtml).not.toContain('અમદાવાદ');
      expect(emptyHtml).toContain('height:52px');
    }

    const f80 = formsMap['accused-no-passport-affidavit-bnss-333']!.template({});
    expect(f80).toMatch(/break-before:\s*page[\s\S]*ખરાઈ/);

    const f81 = formsMap['surety-address-pursis-bnss-486']!.template({});
    expect(f81).toContain('IDENTIFIED BY ME');
    expect(f81).not.toContain('IDENTITY BY ME');

    const f82 = formsMap['surety-accused-no-passport-pursis']!.template({});
    expect(f82).toContain('ક્રિ.પ.અ. નં.');
    expect(f82).not.toContain('કિ.પ.અ.');

    const f83 = formsMap['warrant-cancellation-bnss-72-app']!.template({ mudat_date: '2026-12-20' });
    expect(f83).toContain('20/12/2026');
    expect((f83.match(/20\/12\/2026/g) || []).length).toBe(2);
  });

  it('registers Form #34 (gp-profession-tax-register-entry) as approved with blank GP defaults, omitted CamScanner/handwritten name, and verbatim text', () => {
    const f = forms['gp-profession-tax-register-entry'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-profession-tax-register-entry')?.id).toBe('gp-profession-tax-register-entry');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'market_area')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('મે, વ્યવસાય વેરા અધિકારીશ્રી,');
    expect(emptyHtml).toContain('રજીસ્ટરેધંધાની');
    expect(emptyHtml).toContain('માસ /વર્ષ થી');
    expect(emptyHtml).not.toContain('પાલી');
    expect(emptyHtml).not.toContain('સેવાલીયા');
    expect(emptyHtml).not.toContain('CamScanner');
    expect(emptyHtml).not.toContain('વનેશ');
    expect(emptyHtml).not.toContain('વજેશ');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // No auto number-to-words conversion
    const numOnlyHtml = f.template({ annual_turnover_num: '250000' });
    expect(numOnlyHtml).not.toContain('બે લાખ');
  });

  it('registers Form #35 (gp-property-encumbrance-removal) as approved with blank GP defaults, omitted CamScanner, and verbatim text', () => {
    const f = forms['gp-property-encumbrance-removal'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-property-encumbrance-removal')?.id).toBe('gp-property-encumbrance-removal');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'office_taluka')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'office_district')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('મિલ્કતની આકારણીમાં બોજો કમી કરવાની અરજી.');
    expect(emptyHtml).toContain('ઉપરોકત');
    expect(emptyHtml).toContain('સામેલ છે..');
    expect(emptyHtml).toContain('લ્હેણું');
    expect(emptyHtml).toContain('પૂરતુ');
    expect(emptyHtml).toContain('કચેરી ના ઉપયોગ માટે.');
    expect(emptyHtml).not.toContain('પાલી');
    expect(emptyHtml).not.toContain('ગળતેશ્વર');
    expect(emptyHtml).not.toContain('ખેડા');
    expect(emptyHtml).not.toContain('CamScanner');
    expect(emptyHtml).not.toContain('line-through');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // Reuses property_assessment_no in both subject and body
    const filledHtml = f.template({ property_assessment_no: '૯૮૭/ક' });
    expect((filledHtml.match(/૯૮૭\/ક/g) || []).length).toBe(2);
  });

  it('registers Form #36 (gp-property-subdivision-ab) as approved with blank GP defaults, omitted CamScanner, and verbatim text', () => {
    const f = forms['gp-property-subdivision-ab'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-property-subdivision-ab')?.id).toBe('gp-property-subdivision-ab');
    expect(f.schema.find((x) => x.id === 'transfer_to_name')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('મિલ્કત નંબરમાં અ / બ કરવા માટેની અરજી');
    expect(emptyHtml).toContain('બાબત....');
    expect(emptyHtml).toContain('ઉપરોકત');
    expect(emptyHtml).toContain('સામેલ છે..');
    expect(emptyHtml).toContain('લ્હેણું');
    expect(emptyHtml).toContain('પૂરતુ');
    expect(emptyHtml).not.toContain('પાલી');
    expect(emptyHtml).not.toContain('ગળતેશ્વર');
    expect(emptyHtml).not.toContain('ખેડા');
    expect(emptyHtml).not.toContain('CamScanner');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({ property_assessment_no: '૩૨૧/ખ' });
    expect((filledHtml.match(/૩૨૧\/ખ/g) || []).length).toBe(2);
  });

  it('registers Form #37 (gp-property-name-change) as approved with verbatim typo, blank GP defaults, and omitted CamScanner', () => {
    const f = forms['gp-property-name-change'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-property-name-change')?.id).toBe('gp-property-name-change');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('મિલ્કત નંબરમાં નામ ફેરફાર કરવા માટેની અરજી');
    expect(emptyHtml).toContain('માલિકિ લકકે');
    expect(emptyHtml).toContain('વેચાણ / વ્હેંચણી / વીલ / બક્ષિસ');
    expect(emptyHtml).not.toContain('પાલી');
    expect(emptyHtml).not.toContain('ગળતેશ્વર');
    expect(emptyHtml).not.toContain('ખેડા');
    expect(emptyHtml).not.toContain('CamScanner');
    expect(emptyHtml).not.toContain('line-through');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({ property_assessment_no: '૫૫૫/ગ' });
    expect((filledHtml.match(/૫૫૫\/ગ/g) || []).length).toBe(2);
  });

  it('registers Form #38 (gp-property-encumbrance-entry) as approved with blank GP defaults, omitted CamScanner, and verbatim text', () => {
    const f = forms['gp-property-encumbrance-entry'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-property-encumbrance-entry')?.id).toBe('gp-property-encumbrance-entry');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('મિલ્કતની આકારણીમાં બોજો દાખલ કરવાની અરજી');
    expect(emptyHtml).toContain('તારણ માં મૂકી');
    expect(emptyHtml).toContain('માલિકી ની છે.');
    expect(emptyHtml).toContain('સામેલ છે..');
    expect(emptyHtml).toContain('લ્હેણું');
    expect(emptyHtml).toContain('પૂરતું');
    expect(emptyHtml).not.toContain('પાલી');
    expect(emptyHtml).not.toContain('ગળતેશ્વર');
    expect(emptyHtml).not.toContain('ખેડા');
    expect(emptyHtml).not.toContain('CamScanner');
    expect(emptyHtml).not.toContain('line-through');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({ property_assessment_no: '૭૭૭/ઘ' });
    expect((filledHtml.match(/૭૭૭\/ઘ/g) || []).length).toBe(2);
  });

  it('registers Form #39 (gp-property-living-heirship) as approved with required heir 1, extraGroup heirs 2-4, blank GP defaults, omitted CamScanner, and verbatim text', () => {
    const f = forms['gp-property-living-heirship'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-property-living-heirship')?.id).toBe('gp-property-living-heirship');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'office_taluka')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'office_district')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'heir_1_name')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'heir_1_age')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'heir_1_relation')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'heir_2_name')?.extraGroup).toBe('extra_heirs');
    expect(f.schema.find((x) => x.id === 'heir_4_relation')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('મિલ્કતમાં હયાત વારસાઈ કરવા માટેની અરજી');
    expect(emptyHtml).toContain('તલાટી કમ મંત્રી શ્રી,');
    expect(emptyHtml).toContain('ઉપરોકત');
    expect(emptyHtml).toContain('નથી.આ સાથે');
    expect(emptyHtml).toContain('સામેલ છે..');
    expect(emptyHtml).toContain('લ્હેણું');
    expect(emptyHtml).toContain('પૂરતું');
    expect(emptyHtml).toContain('કચેરીના ઉપયોગ માટે.');
    expect(emptyHtml).not.toContain('પાલી');
    expect(emptyHtml).not.toContain('ગળતેશ્વર');
    expect(emptyHtml).not.toContain('ખેડા');
    expect(emptyHtml).not.toContain('CamScanner');
    expect(emptyHtml).not.toContain('line-through');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({
      property_assessment_no: '૮૮૮/ચ',
      heir_1_name: 'પટેલ વિજય',
      heir_1_age: '26',
      heir_1_relation: 'પુત્ર',
    });
    expect((filledHtml.match(/૮૮૮\/ચ/g) || []).length).toBe(2);
    expect(filledHtml).toContain('પટેલ વિજય');
  });

  it('registers Form #40 (gp-na-construction-permission) as approved with blank GP defaults, omitted CamScanner, reused village/survey, and verbatim text', () => {
    const f = forms['gp-na-construction-permission'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-na-construction-permission')?.id).toBe('gp-na-construction-permission');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'office_taluka')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'office_district')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'revenue_survey_no')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'plot_area')?.required).toBe(true);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('બિનખેતીના બાંધકામની પરવાનગી મેળવવાની અરજી');
    expect(emptyHtml).toContain('તલાટી કમ મંત્રી શ્રી,');
    expect(emptyHtml).toContain('રે.સર્વે.નંબર');
    expect(emptyHtml).toContain('રે.સર્વે નંબર');
    expect(emptyHtml).toContain('ઉપરોકત');
    expect(emptyHtml).toContain('બિનખેતી ના');
    expect(emptyHtml).toContain('જમીન માં');
    expect(emptyHtml).toContain('સામેલ છે..');
    expect(emptyHtml).toContain('લ્હેણું');
    expect(emptyHtml).toContain('પૂરતું');
    expect(emptyHtml).toContain('કચેરીના ઉપયોગ માટે.');
    expect(emptyHtml).not.toContain('પાલી');
    expect(emptyHtml).not.toContain('ગળતેશ્વર');
    expect(emptyHtml).not.toContain('ખેડા');
    expect(emptyHtml).not.toContain('CamScanner');
    expect(emptyHtml).not.toContain('line-through');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({
      village: 'આણંદપુરા',
      revenue_survey_no: '૨૪૫/અ પૈકી ૨',
      plot_area: '૧૫૦',
    });
    expect((filledHtml.match(/આણંદપુરા/g) || []).length).toBe(3); // Subject + Applicant + Body
    expect((filledHtml.match(/૨૪૫\/અ પૈકી ૨/g) || []).length).toBe(2); // Subject + Body
    expect(filledHtml).toContain('૧૫૦');
  });

  it('registers Form #41 (gp-property-heirship) as approved with separate deceased owner, required heir 1, extraGroup heirs 2-4, blank GP defaults, omitted CamScanner, and verbatim text', () => {
    const f = forms['gp-property-heirship'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-property-heirship')?.id).toBe('gp-property-heirship');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'existing_owner_name')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'deceased_owner_name')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'date_of_death')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'heir_1_name')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'heir_2_name')?.extraGroup).toBe('extra_heirs');
    expect(f.schema.find((x) => x.id === 'heir_4_relation')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('મિલ્કત નંબરમાં વારસાઈ કરવા માટે ની અરજી');
    expect(emptyHtml).toContain('તલાટી કમ મંત્રી શ્રી,');
    expect(emptyHtml).toContain('ઉપરોકત');
    expect(emptyHtml).toContain('માલીક');
    expect(emptyHtml).toContain('વારસદારોને નામ');
    expect(emptyHtml).toContain('નથી.આ સાથે');
    expect(emptyHtml).toContain('સામેલ છે..');
    expect(emptyHtml).toContain('મરણ નો દાખલો');
    expect(emptyHtml).toContain('કચેરીના ઉપયોગ માટે.');
    expect(emptyHtml).not.toContain('પાલી');
    expect(emptyHtml).not.toContain('ગળતેશ્વર');
    expect(emptyHtml).not.toContain('ખેડા');
    expect(emptyHtml).not.toContain('CamScanner');
    expect(emptyHtml).not.toContain('line-through');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({
      property_assessment_no: '૯૦૯/છ',
      existing_owner_name: 'પટેલ રમેશભાઈ અને મગનભાઈ',
      deceased_owner_name: 'પટેલ મગનભાઈ હરિભાઈ',
      date_of_death: '2026-10-15',
      heir_1_name: 'પટેલ રમેશભાઈ',
    });
    expect((filledHtml.match(/૯૦૯\/છ/g) || []).length).toBe(2);
    expect(filledHtml).toContain('પટેલ રમેશભાઈ અને મગનભાઈ');
    expect(filledHtml).toContain('પટેલ મગનભાઈ હરિભાઈ');
    expect(filledHtml).toContain('15/10/2026');
  });

  it('registers Form #42 (gp-property-assessment-registration) as approved with blank GP defaults, optional deed type, omitted CamScanner, and verbatim text', () => {
    const f = forms['gp-property-assessment-registration'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-property-assessment-registration')?.id).toBe('gp-property-assessment-registration');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'office_taluka')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'office_district')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'deed_doc_type')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'construction_area_details')?.required).toBe(true);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('આકારણી પત્રકે મિલકતની નોંધણી કરવા માટેની.અરજી');
    expect(emptyHtml).toContain('તલાટી કમ મંત્રી,');
    expect(emptyHtml).toContain('ઉપરોકત');
    expect(emptyHtml).toContain('બિડાણ:-');
    expect(emptyHtml).toContain('દસ્તાવેજ ની નકલ.');
    expect(emptyHtml).toContain('સંમતી(સંયુક્ત');
    expect(emptyHtml).toContain('કચેરીના ઉપયોગ માટે');
    expect(emptyHtml).not.toContain('પાલી');
    expect(emptyHtml).not.toContain('ગળતેશ્વર');
    expect(emptyHtml).not.toContain('ખેડા');
    expect(emptyHtml).not.toContain('CamScanner');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);
  });

  it('registers Form #43 (edhara-varsai-entry-application) as approved with blank edhara centre, extraGroups, omitted Page 39/40, and verbatim typos', () => {
    const f = forms['edhara-varsai-entry-application'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('edhara-varsai-entry-application')?.id).toBe('edhara-varsai-entry-application');
    expect(f.schema.find((x) => x.id === 'edhara_centre_place')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'existing_h2_name')?.extraGroup).toBe('extra_existing_holders');
    expect(f.schema.find((x) => x.id === 'var_h2_name')?.extraGroup).toBe('extra_var_heirs_2_5');

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('વારસાઈ કરવાની હકક પત્રકે નોધ દાખલ કરવાની અરજીનો નમુનો.');
    expect(emptyHtml).toContain('પચકવાસ');
    expect(emptyHtml).toContain('અગુઠાનું નિશાન કય.');
    expect(emptyHtml).toContain('સભળાવવામાં');
    expect(emptyHtml).toContain('ચટણીકાર્ડ');
    expect(emptyHtml).not.toContain('વિરમગામ');
    expect(emptyHtml).not.toContain('Page 39');
    expect(emptyHtml).not.toContain('Page 40');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);
  });

  it('registers Form #44 (edhara-deceased-name-deletion) as approved with blank edhara centre, optional father name, rowspan=6, extraGroup, P2 auto-fill, omitted Page 41/42, and verbatim typos', () => {
    const f = forms['edhara-deceased-name-deletion'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('edhara-deceased-name-deletion')?.id).toBe('edhara-deceased-name-deletion');
    expect(f.schema.find((x) => x.id === 'edhara_centre_place')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'earlier_deceased_father_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'existing_h2_name')?.extraGroup).toBe('extra_existing_holders_2_6');
    expect(f.schema.find((x) => x.id === 'existing_h6_name')?.extraGroup).toBe('extra_existing_holders_2_6');
    expect(f.schema.find((x) => x.id === 'existing_h1_khata_no')?.required).toBe(true);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('ગુજરનારનુ નામ કમી કરવાની હકકપત્રકે નોધ દાખલ કરવાની અરજીની નમુનો');
    expect(emptyHtml).toContain('rowspan="6"');
    expect(emptyHtml).toContain('વિષય:– હકકપત્રકે નોધ દાખલ કરવા અગ');
    expect(emptyHtml).toContain('પચકવાસ');
    expect(emptyHtml).toContain('વશ–વારસોને');
    expect(emptyHtml).toContain('તલાટીકમમત્રી');
    expect(emptyHtml).toContain('સોગદનામુ');
    expect(emptyHtml).toContain('૮અ');
    expect(emptyHtml).not.toContain('વિરમગામ');
    expect(emptyHtml).not.toContain('Page 41');
    expect(emptyHtml).not.toContain('Page 42');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // Verify Page 2 auto-fills matching Page 1 fields into જવાબ and પચનામુ, while keeping earlier father varsai date separate from date_of_death
    const filledHtml = f.template({
      name: 'પટેલ રમેશભાઈ',
      village: 'માંડલ',
      taluka: 'વિરમગામ',
      existing_h1_name: 'પટેલ રમેશભાઈ',
      existing_h1_khata_no: '૧૨૩',
      existing_h1_block_no: '૪૫૬',
      earlier_deceased_father_name: 'પટેલ મગનભાઈ',
      date_of_death: '2026-10-12',
      del_name: 'પટેલ રમાબેન',
      del_block_no: '૪૫૬/પૈકી',
    });
    const p2Split = filledHtml.split('<div class="new-page"></div>');
    expect(p2Split.length).toBe(2);
    expect(p2Split[1]).toContain('પટેલ રમેશભાઈ');
    expect(p2Split[1]).toContain('માંડલ');
    expect(p2Split[1]).toContain('વિરમગામ');
    expect(p2Split[1]).toContain('૧૨૩');
    expect(p2Split[1]).toContain('પટેલ મગનભાઈ');
    expect(p2Split[1]).toContain('પટેલ રમાબેન');
    expect(p2Split[1]).toContain('૪૫૬/પૈકી');
    expect(p2Split[1]).not.toContain('12/10/2026');
  });

  it('registers Form #45 (edhara-right-release-minor-major) as approved with blank P2, blank edhara centre, optional clauses, tel/textarea types, omitted Page 43/44, and verbatim typos', () => {
    const f = forms['edhara-right-release-minor-major'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('edhara-right-release-minor-major')?.id).toBe('edhara-right-release-minor-major');
    expect(f.schema.find((x) => x.id === 'mobile')?.type).toBe('tel');
    expect(f.schema.find((x) => x.id === 'current_address')?.type).toBe('textarea');
    expect(f.schema.find((x) => x.id === 'edhara_centre_place')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'relinquishing_serial_no')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'minor_serial_no')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'guardian_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'existing_h2_name')?.extraGroup).toBe('extra_existing_holders_2_5');
    expect(f.schema.find((x) => x.id === 'existing_h5_area')?.extraGroup).toBe('extra_existing_holders_2_5');

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('હકક કમી/ સગીર પુખ્તની હકકપત્રકે નોધ દાખલ કરવાની અરજીનો નમુનો');
    expect(emptyHtml).toContain('જલ્લો.');
    expect(emptyHtml).toContain('બલોક ન.');
    expect(emptyHtml).toContain('તરીકનુ');
    expect(emptyHtml).toContain('હ શ્રી');
    expect(emptyHtml).toContain('સદરહ જમીન');
    expect(emptyHtml).toContain('પચોના');
    expect(emptyHtml).toContain('અમાએ');
    expect(emptyHtml).toContain('અરજદારજતો કરે છે');
    expect(emptyHtml).toContain('૮અ');
    expect(emptyHtml).not.toContain('વિરમગામ');
    expect(emptyHtml).not.toContain('Page 43');
    expect(emptyHtml).not.toContain('Page 44');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // Verify Page 2 stays completely blank even when filled
    const filledHtml = f.template({
      name: 'પટેલ રમેશભાઈ',
      village: 'માંડલ',
      taluka: 'વિરમગામ',
      existing_h1_khata_no: '૧૨૩',
    });
    const p2Split = filledHtml.split('<div class="new-page"></div>');
    expect(p2Split.length).toBe(2);
    expect(p2Split[1]).not.toContain('પટેલ રમેશભાઈ');
    expect(p2Split[1]).not.toContain('માંડલ');
    expect(p2Split[1]).not.toContain('વિરમગામ');
    expect(p2Split[1]).not.toContain('૧૨૩');
  });

  it('registers Form #46 (gp-income-certificate-talati) as approved with blank panchayat default, optional date, financial_year skeleton, omitted Page 11, and verbatim typos', () => {
    const f = forms['gp-income-certificate-talati'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-income-certificate-talati')?.id).toBe('gp-income-certificate-talati');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'date')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'financial_year')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'annual_income_words')?.required).toBe(true);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('-: આવકનો દાખલો :-');
    expect(emptyHtml).toContain('ગ્રામ પંચાતય કચેરી');
    expect(emptyHtml).toContain('સદર હું પ્રમાણપત્ર વૃધ્ધ સહાય, મુખ્યમંત્રી અમૃતમના લાભ પુરતું જ ઉપયોગમાં લેવાનું રહેશે.');
    expect(emptyHtml).toContain('૨૦');
    expect(emptyHtml).toContain('/૨૦');
    expect(emptyHtml).not.toContain('Page 11');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // No auto number-to-words conversion + panchayat_name reused twice + financial_year replaces skeleton
    const filledHtml = f.template({
      panchayat_name: 'પાલી',
      financial_year: '2025/2026',
      annual_income_num: '120000',
    });
    expect((filledHtml.match(/પાલી/g) || []).length).toBe(2);
    expect(filledHtml).toContain('2025/2026');
    expect(filledHtml).not.toContain('/૨૦');
    expect(filledHtml).not.toContain('એક લાખ');
  });

  it('registers Form #47 (gp-pedhinamu-panchrojkam) as approved with blank panchayat default, extraGroup affidavit fields, thumbprint/aadhaar blanks, omitted Page 12, and verbatim typos', () => {
    const f = forms['gp-pedhinamu-panchrojkam'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-pedhinamu-panchrojkam')?.id).toBe('gp-pedhinamu-panchrojkam');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'date')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'affidavit_advocate_name')?.extraGroup).toBe('extra_affidavit_and_heir_range');
    expect(f.schema.find((x) => x.id === 'heir_serial_from')?.extraGroup).toBe('extra_affidavit_and_heir_range');
    expect(f.schema.find((x) => x.id === 'deceased_name')?.required).toBe(true);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('-: પેઢીઆંબાનું પંચરોજ કામ :-');
    expect(emptyHtml).toContain('સ્વ. રહીશ શ્રી');
    expect(emptyHtml).toContain('તેમ જઆ પેઢીનામાં');
    expect(emptyHtml).toContain('પરત્ત્વે');
    expect(emptyHtml).toContain('ઉભી થાયતો');
    expect(emptyHtml).toContain('પેઢીનામુ');
    expect(emptyHtml).toContain('સી.નં.');
    expect(emptyHtml).toContain('બુકનં.');
    expect(emptyHtml).toContain('પેજનં.');
    expect(emptyHtml).toContain('તા:-');
    expect((emptyHtml.match(/ડા\.હા\.અં\.નિશાન/g) || []).length).toBe(3);
    expect((emptyHtml.match(/આધાર નં\./g) || []).length).toBe(3);
    expect(emptyHtml).not.toContain('Page 12');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // Reuses deceased_name and village twice each
    const filledHtml = f.template({
      village: 'પાલી',
      deceased_name: 'પટેલ મગનભાઈ',
    });
    expect((filledHtml.match(/પાલી/g) || []).length).toBe(2);
    expect((filledHtml.match(/પટેલ મગનભાઈ/g) || []).length).toBe(2);
  });

  it('registers Form #48 (gp-same-person-certificate-talati) as approved with 35mmx45mm photo box, blank panchayat default, optional surname/caste, omitted Page 16, and verbatim typos', () => {
    const f = forms['gp-same-person-certificate-talati'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-same-person-certificate-talati')?.id).toBe('gp-same-person-certificate-talati');
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'date')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'surname')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'caste')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'alternate_name')?.required).toBe(true);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('-: દાખલો :-');
    expect(emptyHtml).toContain('35mm');
    expect(emptyHtml).toContain('45mm');
    expect(emptyHtml).toContain('ગ્રામ પંચાતય કચેરી');
    expect(emptyHtml).toContain('આધાર કાર્ડ/એલ.સી/ઈલેકશન કાર્ડ');
    expect(emptyHtml).toContain('વ્યકિત');
    expect(emptyHtml).toContain('જ્ઞાતી');
    expect(emptyHtml).toContain('ખાત્રી');
    expect(emptyHtml).not.toContain('Page 16');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // Reuses panchayat_name twice
    const filledHtml = f.template({ panchayat_name: 'પાલી' });
    expect((filledHtml.match(/પાલી/g) || []).length).toBe(2);
  });

  it('registers Form #49 (gp-assessment-name-change-partition) as approved with blank district default, 3 extraGroups, omitted Page | 1 / Page 38, and verbatim typos', () => {
    const f = forms['gp-assessment-name-change-partition'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-assessment-name-change-partition')?.id).toBe('gp-assessment-name-change-partition');
    expect(f.schema.find((x) => x.id === 'district')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'old_prop_2_no')?.extraGroup).toBe('extra_old_props');
    expect(f.schema.find((x) => x.id === 'heir_2_name')?.extraGroup).toBe('extra_heirs');
    expect(f.schema.find((x) => x.id === 'new_prop_2_no')?.extraGroup).toBe('extra_new_props');

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('આકરણી દફતરે નામ ફેરફાર કરવા બાબત');
    expect(emptyHtml).toContain('મોજ');
    expect(emptyHtml).toContain('પ્રોપટી.નં.');
    expect(emptyHtml).toContain('અવસાન/હૈયાત');
    expect(emptyHtml).toContain('સબંધ');
    expect(emptyHtml).toContain('વહેચણી');
    expect(emptyHtml).toContain('સહમતિ છ');
    expect(emptyHtml).toContain('વારસદારોન');
    expect(emptyHtml).toContain('સ્થળ:-');
    expect(emptyHtml).toContain('તારીખ:-');
    expect(emptyHtml).not.toContain('અમદાવાદ');
    expect(emptyHtml).not.toContain('Page | 1');
    expect(emptyHtml).not.toContain('Page 38');
    expect(emptyHtml).not.toContain('line-through');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // Reuses district, taluka, and village twice each
    const filledHtml = f.template({
      village: 'માંડલ',
      taluka: 'વિરમગામ',
      district: 'અમદાવાદ',
    });
    expect((filledHtml.match(/માંડલ/g) || []).length).toBe(2);
    expect((filledHtml.match(/વિરમગામ/g) || []).length).toBe(2);
    expect((filledHtml.match(/અમદાવાદ/g) || []).length).toBe(2);
  });

  it('registers Form #50 (gp-encroachment-notice-sec-105) as approved with separate encroacher fields, optional margin box, blank panchayat default, omitted Page 46, and verbatim wording', () => {
    const f = forms['gp-encroachment-notice-sec-105'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('gp-encroachment-notice-sec-105')?.id).toBe('gp-encroachment-notice-sec-105');
    expect(f.schema.find((x) => x.id === 'encroacher_name')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'encroacher_address')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'encroachment_details')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'panchayat_name')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('દબાણ કરનારને નોટીસ');
    expect(emptyHtml).toContain('ગુજરાત રાજયના પંચાયતના કાયદાની કલમ ૧૦૫ મુજબ');
    expect(emptyHtml).toContain('ગુજરાત રાજયના પંચાયત કાયદાની કલમ ૧૦૫ : ૧ : મુજબના');
    expect(emptyHtml).toContain('ઉલંઘન');
    expect(emptyHtml).toContain('મારજીનમાં');
    expect(emptyHtml).toContain('દીન ૭ માં');
    expect(emptyHtml).toContain('લેખીત');
    expect(emptyHtml).toContain('તજવીજ');
    expect(emptyHtml).toContain('સરપંચ');
    expect(emptyHtml).not.toContain('Page 46');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({
      encroacher_name: 'પરમાર રમેશભાઈ',
      encroachment_details: 'સર્વે નં. ૨૪ પાસે દબાણ',
      panchayat_name: 'પાલી',
    });
    expect(filledHtml).toContain('પરમાર રમેશભાઈ');
    expect(filledHtml).toContain('સર્વે નં. ૨૪ પાસે દબાણ');
    expect(filledHtml).toContain('પાલી');
  });

  it('registers Form #51 (mgvcl-electric-pole-shifting-app) as approved with blank taluka/district/subdivision defaults, clean એથી restoration, and verbatim enclosures', () => {
    const f = forms['mgvcl-electric-pole-shifting-app'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('mgvcl-electric-pole-shifting-app')?.id).toBe('mgvcl-electric-pole-shifting-app');
    expect(f.schema.find((x) => x.id === 'mgvcl_subdivision')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'taluka')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'district')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'survey_block_no')?.required).toBe(true);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('મધ્ય ગુજરાત વીજ કંપની લિમિટેડ (MGVCL)');
    expect(emptyHtml).toContain('એથી મારી અરજી ધ્યાને લઈ વહેલી તકે યોગ્ય કાર્યવાહી કરવા વિનંતી.');
    expect(emptyHtml).not.toContain('અ\u0ACE\u0ACD');
    expect(emptyHtml).toContain('7/12 અને 8-A ની નકલ.');
    expect(emptyHtml).not.toContain('ગળતેશ્વર');
    expect(emptyHtml).not.toContain('ખેડા');
    expect(emptyHtml).not.toContain('સ્થળ: .');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({
      place: 'પાલી',
      taluka: 'ગળતેશ્વર',
      district: 'ખેડા',
      date: '2026-12-22',
    });
    expect(filledHtml).toContain('પાલી');
    expect(filledHtml).toContain('ગળતેશ્વર');
    expect(filledHtml).toContain('ખેડા');
    expect(filledHtml).toContain('22/12/2026');
  });

  it('registers Form #52 (anand-birth-record-correction-app) as approved with empty seal (logo pending), inline col2, extraGroup proofs, date stubs, and verbatim text', () => {
    const f = forms['anand-birth-record-correction-app'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('anand-birth-record-correction-app')?.id).toBe('anand-birth-record-correction-app');
    expect(f.schema.find((x) => x.id === 'col2_5_child_name')?.extraGroup).toBeUndefined();
    expect(f.schema.find((x) => x.id === 'col2_5_child_name')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'proof_1')?.extraGroup).toBe('extra_proofs_1_4');

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('જન્મની નોંધમાં સુધારા વધારા કરવાનું અરજી ફોર્મ');
    expect(emptyHtml).toContain('આણંદ મહાનગરપાલિકા');
    expect(emptyHtml).toContain('આણંદ નગરપાલિકા, આણંદ.');
    expect(emptyHtml).toContain('ત્રણ રૂપિયાની કોર્ટ ફી');
    expect(emptyHtml).toContain('નં.૧/૧૨/૨૦૧૪ જી.એસ.(સીઆરએસ) ૪૧૫૪');
    expect(emptyHtml).toContain('રજૂ કરૂં છું.');
    expect(emptyHtml).toContain('મારા/મારી પુત્રી/પુત્રનો');
    expect(emptyHtml).toContain('logo pending');
    expect(emptyHtml).toContain('/૨૦');
    expect(emptyHtml).not.toContain('<svg');
    expect(emptyHtml).not.toContain('line-through');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // Auto-fills birth_date, registration_date, father & mother names cleanly
    const filledHtml = f.template({
      date: '2026-12-22',
      birth_date: '2018-05-14',
      registration_date: '2018-05-20',
      col1_3_father_name: 'પટેલ રમેશભાઈ',
      col1_4_mother_name: 'પટેલ ભાવનાબેન',
    });
    expect((filledHtml.match(/14\/05\/2018/g) || []).length).toBe(2);
    expect((filledHtml.match(/20\/05\/2018/g) || []).length).toBe(2);
    expect((filledHtml.match(/પટેલ રમેશભાઈ/g) || []).length).toBe(2);
    expect((filledHtml.match(/પટેલ ભાવનાબેન/g) || []).length).toBe(2);
  });

  it('registers Form #53 (pak-sangrah-structure-sahay-darkhast) as approved with 11 pages (P11 landscape), auto sq-ft, auto total & Gujarati words, 17 bills, uppercase bank details, and blank P7 receipt', () => {
    const f = forms['pak-sangrah-structure-sahay-darkhast'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('pak-sangrah-structure-sahay-darkhast')?.id).toBe('pak-sangrah-structure-sahay-darkhast');
    expect(f.schema.find((x) => x.id === 'bill_1_desc')?.extraGroup).toBeUndefined();
    expect(f.schema.find((x) => x.id === 'bill_2_desc')?.extraGroup).toBe('extra_bills_2_5');
    expect(f.schema.find((x) => x.id === 'cost_other_1_label')?.extraGroup).toBe('extra_other_costs');

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('મુખ્યમંત્રી પાક સંગ્રહ સ્ટ્રક્ચર યોજનાની દરખાસ્ત રજુ કરતી વખતે સાધનિક કાગળો ક્રમ પ્રમાણે રજુ કરવાનું ચેક લીસ્ટ');
    expect(emptyHtml).toContain('@page landscapePage { size: A4 landscape;');
    expect(emptyHtml).toContain('એડવાન્સ પાવતી');
    expect(emptyHtml).toContain('કબુલાતનામું');
    expect(emptyHtml).not.toContain('malaviya');
    expect(emptyHtml).not.toContain('8866353250');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({
      scheme_year: '2026-27',
      name: 'પટેલ રમેશભાઈ મગનભાઈ',
      mobile: '9876543210',
      age: '42',
      ikhedut_app_no: '2026-27/I/123',
      caste: 'બિનઅનામત સામાન્ય',
      farmer_type: 'સીમાંત',
      district: 'ખેડા',
      taluka: 'ગળતેશ્વર',
      village: 'પાલી',
      khata_no: '452',
      land_area: '1-25-40',
      survey_no: '152',
      structure_length_ft: '30',
      structure_width_ft: '20',
      structure_height_ft: '14',
      door_count: '2',
      window_count: '4',
      roof_material: 'સિમેન્ટના પતરા',
      cost_cement: '22222222',
      cost_steel: '2222',
      cost_roof_sheet: '2222',
      cost_bricks: '2222',
      cost_sand: '2222',
      cost_kapchi: '2222',
      cost_doors_windows: '2222',
      cost_labour: '2222',
      bill_1_desc: 'સિમેન્ટ 50 થેલી',
      bill_1_no: '2222',
      bill_1_date: '2026-12-22',
      bill_1_amount: '2222',
      bill_1_dealer: 'ગણેશ ટ્રેડર્સ',
      bank_account_holder: 'rameshbhai k patel',
      bank_name: 'hdfc bank',
      bank_branch: 'himmatnagar',
      bank_account_no: '42522333',
      bank_ifsc: 'sbin0001234',
      subsidy_amount: '525',
    });
    expect(filledHtml).toContain('૬૦૦ ચો.ફુટ'); // auto 30 * 20
    expect(filledHtml).toContain('૨,૨૨,૩૭,૭૭૬'); // exact Indian comma Gujarati digits
    expect(filledHtml).toContain('બે કરોડ બાવીસ લાખ સડત્રીસ હજાર સાતસો છોતેર');
    expect(filledHtml).toContain('પાંચસો પચ્ચીસ પુરા');
    expect(filledHtml).toContain('RAMESHBHAI K PATEL');
    expect(filledHtml).toContain('HDFC BANK');
    expect(filledHtml).toContain('SBIN0001234');
    expect(filledHtml).toContain('૨૨-૧૨-૨૦૨૬');
    expect(filledHtml).not.toMatch(/undefined|null|—/);
  });

  it('registers Form #54 (school-gr-correction-application) as approved with 3 pages, verbatim text, optional DOBs, photo box, and zero hardcoded defaults', () => {
    const f = forms['school-gr-correction-application'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('school-gr-correction-application')?.id).toBe('school-gr-correction-application');
    expect(f.schema.find((x) => x.id === 'requested_dob')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'current_gr_dob')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'other_proof')?.required).toBe(false);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('જન્મતારીખ/નામ/અટક/જાતિ વિ. બદલવા માટે વિદ્યાર્થીએ ભરવાનું ફોર્મ');
    expect(emptyHtml).toContain('એફીડેવીટની અસલ નકલ');
    expect(emptyHtml).toContain('આચાર્યશ્રીનું પ્રમાણપત્ર');
    expect(emptyHtml).toContain('સોગંદનામું');
    expect(emptyHtml).toContain('વિદ્યાર્થીના શાળાના જનરલ રજીસ્ટરમાં વિગતો સુધારવા અરજી સાથે રજૂ કરવાનું સોગંદનામું');
    expect(emptyHtml).toContain('કરવામાંઆવેલ');
    expect(emptyHtml).toContain('35mm');
    expect(emptyHtml).not.toContain('samarooan');
    expect(emptyHtml).not.toContain('malaviya');
    expect(emptyHtml).not.toContain('⊗');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({
      school_name: 'શ્રી સરસ્વતી વિદ્યામંદિર',
      district: 'ખેડા',
      taluka: 'ગળતેશ્વર',
      name: 'પટેલ રમેશભાઈ મગનભાઈ',
      current_address: 'પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
      relation_with_student: 'પિતા',
      date: '2026-12-22',
      student_name: 'પટેલ પ્રેમ રમેશભાઈ',
      student_birth_place: 'પાલી, ગળતેશ્વર, ખેડા',
      student_std: '10',
      student_division: 'A',
      first_admission_details: 'પટેલ પ્રેમ રમેશભાઈ',
      requested_dob: '2010-05-14',
      current_gr_dob: '2010-06-18',
      corrected_details: 'પટેલ પ્રેમકુમાર રમેશભાઈ',
      correction_reason: 'જન્મ પ્રમાણપત્ર મુજબ સુધારો',
      affidavit_old_entry: 'પટેલ પ્રેમ રમેશભાઈ',
      affidavit_new_entry: 'પટેલ પ્રેમકુમાર રમેશભાઈ',
    });
    expect(filledHtml).toContain('૨૨/૧૨/૨૦૨૬');
    expect(filledHtml).toContain('૧૪/૦૫/૨૦૧૦');
    expect(filledHtml).toContain('૧૮/૦૬/૨૦૧૦');
    expect(filledHtml).toContain('ધોરણ ૧૦');
    expect(filledHtml).not.toMatch(/undefined|null|—/);
  });

  it('registers Form #55 (police-station-noc-application) as approved with 2 pages (dual certificates), Gujarati digits, and zero hardcoded defaults', () => {
    const f = forms['police-station-noc-application'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(findApprovedHtmlFormBySlug('police-station-noc-application')?.id).toBe('police-station-noc-application');
    expect(f.schema.length).toBe(6);

    const emptyHtml = f.template({});
    expect(emptyHtml).toContain('કોઈ ગુન્હામાં સંડોવણી ના હોવાના મતલબનું પ્રમાણપત્ર મેળવવા માટે પો.ઈ. સાહેબશ્રીને રજૂ કરવાની અરજી.');
    expect(emptyHtml).toContain('સ્વઘોષણા');
    expect(emptyHtml).toContain('કચેરીની કોપી');
    expect(emptyHtml).toContain('અરજદારની કોપી');
    expect(emptyHtml).toContain('(પો. સ્ટેશન - સહી સિક્કો)');
    expect(emptyHtml).not.toContain('malaviya');
    expect(emptyHtml).not.toContain('varachha');
    expect(emptyHtml).not.toContain('8866353250');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    const filledHtml = f.template({
      name: 'પટેલ રમેશભાઈ મગનભાઈ',
      age: '28',
      mobile: '9876543210',
      current_address: 'પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
      police_station_name: 'સેવાલીયા',
      purpose: 'પાસપોર્ટ માટે',
    });
    expect(filledHtml).toContain('૨૮ વર્ષ');
    expect(filledHtml).toContain('૯૮૭૬૫૪૩૨૧૦');
    expect(filledHtml).toContain('સેવાલીયા');
    expect(filledHtml).toContain('પાસપોર્ટ માટે');
    expect((filledHtml.match(/પટેલ રમેશભાઈ મગનભાઈ/g) || []).length).toBeGreaterThanOrEqual(7);
    expect(filledHtml).not.toMatch(/undefined|null|—/);
  });

  it('registers Form #56 (fireworks-permanent-license-app) as approved with 17 pages, auto challan fee & Gujarati words, conditional previous license, and zero hardcoded sample defaults', () => {
    const f = forms['fireworks-permanent-license-app'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(f.formNumber).toBe(56);
    expect(findApprovedHtmlFormBySlug('fireworks-permanent-license-app')?.id).toBe('fireworks-permanent-license-app');
    expect(f.schema.find((x) => x.id === 'prev_license_no')?.showWhen).toEqual({
      field: 'has_prev_license',
      equals: 'હા',
    });
    expect(f.schema.find((x) => x.id === 'fw_2_class')?.extraGroup).toBe('extra_fw_rows_2_4');
    expect(f.schema.find((x) => x.id === 'challan_fee_override')?.extraGroup).toBe('extra_challan');

    const emptyHtml = f.template({});
    expect((emptyHtml.match(/class="fw-page"/g) || []).length).toBe(17);
    expect(emptyHtml).toContain('મુદ્દા નં. ૫૮');
    expect(emptyHtml).toContain('મુદ્દા નં. ૧/૫૮');
    expect(emptyHtml).toContain('નિકાલની સમય મર્યાદા');
    expect(emptyHtml).toContain('-: એકરાર :-');
    expect(emptyHtml).toContain('પરિશિષ્ટ :- ૨/૫૮');
    expect(emptyHtml).toContain('પરિશિષ્ટ :- ૩/૫૮');
    expect(emptyHtml).toContain('પંચકયાસ');
    expect(emptyHtml).toContain('OAS0070');
    expect(emptyHtml).toContain('કાયમી ફટાકડા પરવાનેદારનો જવાબ');
    expect(emptyHtml).not.toContain('મर्यादा');
    expect(emptyHtml).not.toContain('સુરત');
    expect(emptyHtml).not.toContain('પુણા');
    expect(emptyHtml).not.toContain('malaviya');
    expect(emptyHtml).not.toContain('varachha');
    expect(emptyHtml).not.toContain('wedding saga');
    expect(emptyHtml).not.toContain('zeel butilowq');
    expect(emptyHtml).not.toContain('8866353250');
    expect(emptyHtml).not.toContain('⊗');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // Conditional previous license gating: stale prev_* values must NOT render when has_prev_license is 'ના'
    const noPrevHtml = f.template({
      has_prev_license: 'ના',
      prev_license_no: 'STALE-LIC-999',
      prev_firm_name: 'STALE-FIRM-XYZ',
      renew_years: '૮ વર્ષ',
    });
    expect(noPrevHtml).not.toContain('STALE-LIC-999');
    expect(noPrevHtml).not.toContain('STALE-FIRM-XYZ');
    expect(noPrevHtml).toContain('૪૮૦૦/-');
    expect(noPrevHtml).toContain('ચાર હજાર આઠસો રૂપિયા પુરા');

    const filledHtml = f.template({
      name: 'પટેલ રમેશભાઈ મગનભાઈ',
      age: '28',
      pincode: '388235',
      mobile: '9876543210',
      experience: '૫ વર્ષનો અનુભવ',
      current_address: 'પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
      firm_name: 'શ્રી ગણેશ ફટાકડા સ્ટોર્સ',
      shop_place_details: 'દુકાન નં. ૧૨, મેઈન બજાર',
      license_holder_type: 'કંપની',
      district: 'ખેડા',
      taluka: 'ગળતેશ્વર',
      village: 'પાલી',
      police_station_name: 'સેવાલીયા પોલીસ સ્ટેશન',
      fw_class: 'વર્ગ - ૭',
      fw_division: 'સબડિવિઝન - ૨',
      fw_qty_at_once: '૨૫ kg',
      has_prev_license: 'હા',
      prev_license_no: 'LE-5/2020/045',
      prev_firm_name: 'શ્રી ગણેશ ટ્રેડર્સ',
      prev_business_address: 'જુની બજાર, પાલી',
      is_renewal: 'હા',
      renew_years: '૮ વર્ષ',
      date: '2026-12-22',
    });
    expect(filledHtml).toContain('કલેકટર કચેરી, <span class="fw-val fw-bold">ખેડા</span>');
    expect(filledHtml).toContain('LE-5/2020/045');
    expect(filledHtml).toContain('શ્રી ગણેશ ટ્રેડર્સ');
    expect(filledHtml).toContain('૪૮૦૦/-');
    expect(filledHtml).toContain('ચાર હજાર આઠસો રૂપિયા પુરા');
    expect(filledHtml).toContain('૨૨/૧૨/૨૦૨૬');
    expect(filledHtml).toContain('/ ૨૦૨૬');
    expect(filledHtml).not.toContain('પોલીસ સ્ટેશન પોલીસ સ્ટેશન');
    expect(filledHtml).not.toMatch(/undefined|null|—/);
  });

  it('registers Form #57 (gsrtc-wedding-bus-concession-app) as approved with 2 framed pages, conflict-free trip_type, verbatim text, and zero hardcoded sample defaults', () => {
    const f = forms['gsrtc-wedding-bus-concession-app'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(f.formNumber).toBe(57);
    expect(findApprovedHtmlFormBySlug('gsrtc-wedding-bus-concession-app')?.id).toBe('gsrtc-wedding-bus-concession-app');
    expect(f.schema.find((x) => x.id === 'telephone')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'invitation_attached')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'special_note')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'bus_type')?.options).toEqual([
      'સાદી (નોર્મલ)',
      'એક્સપ્રેસ',
      'ગુર્જરનગરી',
      'લક્ઝરી / સ્લીપર',
      'અન્ય',
    ]);
    expect(f.schema.find((x) => x.id === 'trip_type')?.options).toEqual([
      'ફક્ત જવા માટે (એક તરફી)',
      'જવા અને આવવા બંને માટે (બંને તરફી)',
    ]);

    const emptyHtml = f.template({});
    expect((emptyHtml.match(/class="gs-page"/g) || []).length).toBe(2);
    expect(emptyHtml).toContain('ગુજરાત રાજ્ય માર્ગ વાહન વ્યવહાર નિગમ');
    expect(emptyHtml).toContain('શરતો :-');
    expect(emptyHtml).toContain('હું મારા લગ્ન માટે');
    expect(emptyHtml).toContain('આ સુવિધા મુસાફરોને જવા અને પરત આવવા માટે બસની માંગણી કરવાની રહેશે.');
    expect(emptyHtml).toContain('શરત નં. ૧ અને ૨ ના ક્રમ નં. ૩');
    expect(emptyHtml).not.toContain('malaviya');
    expect(emptyHtml).not.toContain('8866353250');
    expect(emptyHtml).not.toContain('anjnai');
    expect(emptyHtml).not.toContain('varanama');
    expect(emptyHtml).not.toContain('⊗');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // One-way trip mapping: (૧) હા / (૨) ના
    const oneWayHtml = f.template({
      name: 'પટેલ રમેશભાઈ મગનભાઈ',
      current_address: 'પાલી, તા. ગળતેશ્વર, જિ. ખેડા',
      mobile: '9876543210',
      depot_name: 'નડિયાદ',
      wedding_date: '2026-12-25',
      bus_time: 'સવારે 09:30',
      bus_type: 'સાદી (નોર્મલ)',
      trip_type: 'ફક્ત જવા માટે (એક તરફી)',
      pickup_place: 'પાલી બસ સ્ટેન્ડ',
      drop_place: 'નડિયાદ સ્ટેશન રોડ',
      invitation_attached: 'હા',
      estimated_km: '85',
    });
    expect(oneWayHtml).toContain('25/12/2026');
    expect(oneWayHtml).toContain('જવા માટે બસ જોઈએ છે: <span class="gs-inline-val">હા</span>');
    expect(oneWayHtml).toContain('જવા અને આવવા બંને માટે બસની જરૂરિયાત છે: <span class="gs-inline-val">ના</span>');
    expect(oneWayHtml).not.toMatch(/undefined|null|—/);

    // Round-trip mapping: (૧) ના / (૨) હા
    const roundTripHtml = f.template({
      trip_type: 'જવા અને આવવા બંને માટે (બંને તરફી)',
    });
    expect(roundTripHtml).toContain('જવા માટે બસ જોઈએ છે: <span class="gs-inline-val">ના</span>');
    expect(roundTripHtml).toContain('જવા અને આવવા બંને માટે બસની જરૂરિયાત છે: <span class="gs-inline-val">હા</span>');
  });

  it('registers Form #58 (firecrackers-temporary-license-app) as approved with 15 pages, cascading Gujarat district/taluka, fixed legal table & ₹900 challan, and conditional previous license', () => {
    const f = forms['firecrackers-temporary-license-app'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(f.formNumber).toBe(58);
    expect(findApprovedHtmlFormBySlug('firecrackers-temporary-license-app')?.id).toBe('firecrackers-temporary-license-app');
    expect(f.schema.find((x) => x.id === 'district')?.optionsSource).toBe('gujarat_districts');
    expect(f.schema.find((x) => x.id === 'taluka')?.optionsSource).toBe('gujarat_talukas');
    expect(f.schema.find((x) => x.id === 'taluka')?.dependsOn).toBe('district');
    expect(f.schema.find((x) => x.id === 'pincode')?.required).toBe(true);
    expect(f.schema.find((x) => x.id === 'prev_license_no')?.showWhen).toEqual({
      field: 'has_prev_license',
      equals: 'હા',
    });

    const emptyHtml = f.template({});
    expect((emptyHtml.match(/class="tf-page"/g) || []).length).toBe(15);
    expect(emptyHtml).toContain('મુદ્દા નં. ૫૬');
    expect(emptyHtml).toContain('પરિશિષ્ટ :- ૧/૫૬');
    expect(emptyHtml).toContain('પરિશિષ્ટ :- ૨/૫૬');
    expect(emptyHtml).toContain('પરિશિષ્ટ :- ૩/૫૬');
    expect(emptyHtml).toContain('૨૧ દિવસ');
    expect(emptyHtml).toContain('કોર્ટ ફી સ્ટેમ્પ');
    expect(emptyHtml).toContain('વર્ગ - ૭');
    expect(emptyHtml).toContain('સબડિવિઝન - ૨');
    expect(emptyHtml).toContain('૨૫ kg');
    expect(emptyHtml).toContain('પો.સ્ટે.નું<br/>સીલ');
    expect(emptyHtml).toContain('૬૦૦/-');
    expect(emptyHtml).toContain('૩૦૦/-');
    expect(emptyHtml).toContain('૯૦૦/-');
    expect(emptyHtml).toContain('નવસો રૂપિયા પુરા');
    expect(emptyHtml).not.toContain('સુરત');
    expect(emptyHtml).not.toContain('punagam');
    expect(emptyHtml).not.toContain('malaviya');
    expect(emptyHtml).not.toContain('wedding saga');
    expect(emptyHtml).not.toContain('8866353250');
    expect(emptyHtml).not.toContain('⊗');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // Conditional gating: stale prev_* values must NOT appear when has_prev_license is 'ના'
    const noPrevHtml = f.template({
      has_prev_license: 'ના',
      prev_license_no: 'STALE-TEMP-999',
      prev_firm_name: 'STALE-FIRM-999',
    });
    expect(noPrevHtml).not.toContain('STALE-TEMP-999');
    expect(noPrevHtml).not.toContain('STALE-FIRM-999');

    const filledHtml = f.template({
      name: 'પટેલ રમેશભાઈ મગનભાઈ',
      age: '32',
      mobile: '9876543210',
      license_holder_type: 'વ્યક્તિગત',
      experience: '૩ વર્ષનો અનુભવ',
      current_address: '૧૪, શાંતિનગર સોસાયટી, પાલી',
      pincode: '388235',
      district: 'ખેડા',
      taluka: 'ગળતેશ્વર',
      village: 'પાલી',
      firm_name: 'શ્રી ગણેશ ફટાકડા સ્ટોર્સ',
      shop_place_details: 'દુકાન નં. ૧૨, મેઈન બજાર',
      police_station_name: 'સેવાલીયા પોલીસ સ્ટેશન',
      has_prev_license: 'હા',
      prev_license_no: 'TEMP/2025/045',
      prev_firm_name: 'શ્રી ગણેશ ટ્રેડર્સ',
      prev_business_address: 'જુની બજાર, પાલી',
      date: '2026-12-22',
    });
    expect(filledHtml).toContain('કલેકટર કચેરી, <span class="tf-val tf-bold">ખેડા</span>');
    expect(filledHtml).toContain('TEMP/2025/045');
    expect(filledHtml).toContain('મામલતદાર,તા. <strong>ગળતેશ્વર</strong>');
    expect(filledHtml).toContain('૨૨/૧૨/૨૦૨૬');
    expect(filledHtml).toContain('/ ૨૦૨૬');
    expect(filledHtml).not.toContain('પોલીસ સ્ટેશન પોલીસ સ્ટેશન');
    expect(filledHtml).not.toMatch(/undefined|null|—/);
  });

  it('registers Form #59 (general-transaction-voucher) as approved with 2 pages, verbatim text, manual amount_words, sanitized 0/1/2 photo uploads, and zero hardcoded sample defaults', () => {
    const f = forms['general-transaction-voucher'];
    expect(f).toBeDefined();
    expect(f.status).toBe('approved');
    expect(f.formNumber).toBe(59);
    expect(findApprovedHtmlFormBySlug('general-transaction-voucher')?.id).toBe('general-transaction-voucher');
    expect(f.schema.find((x) => x.id === 'voucher_date')?.required).toBe(false);
    expect(f.schema.find((x) => x.id === 'work_photos')?.type).toBe('photo_upload');
    expect(f.schema.find((x) => x.id === 'work_photos')?.maxFiles).toBe(2);
    expect(f.schema.find((x) => x.id === 'payment_mode')?.options).toEqual([
      'રોકડા',
      'ચેક',
      'ઓનલાઈન / UPI',
      'બેંક ટ્રાન્સફર (NEFT/RTGS)',
      'અન્ય',
    ]);

    const emptyHtml = f.template({});
    expect((emptyHtml.match(/class="gv-page"/g) || []).length).toBe(2);
    expect((emptyHtml.match(/class="gv-photo-box"/g) || []).length).toBe(2);
    expect(emptyHtml).toContain('વાઉચર');
    expect(emptyHtml).toContain('પહોંચ');
    expect(emptyHtml).toContain('✂ અહીંથી કટ કરવું ✂');
    expect(emptyHtml).toContain('સહિ કરી');
    expect(emptyHtml).toContain('ટીકીટ');
    expect(emptyHtml).toContain('કામ/માલ સમાનની વિગતનો ફોટોગ્રાફ્સ');
    expect(emptyHtml).not.toContain('<img');
    expect(emptyHtml).not.toContain('malaviya');
    expect(emptyHtml).not.toContain('dhdhc');
    expect(emptyHtml).not.toContain('cash and for loan');
    expect(emptyHtml).not.toContain('⊗');
    expect(emptyHtml).not.toMatch(/undefined|null|—/);

    // Sanitizes malicious URIs and renders exact valid photo count (1 valid, 1 SVG blocked)
    const sampleJpg = 'data:image/jpeg;base64,/9j/4AAQSkZJRg==';
    const samplePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB';
    const onePhotoHtml = f.template({
      giver_name: 'પટેલ રમેશભાઈ મગનભાઈ',
      giver_address: 'પાલી, તા. ગળતેશ્વર',
      receiver_name: 'શાહ અંકિતકુમાર',
      receiver_address: 'નડિયાદ, જિ. ખેડા',
      voucher_date: '2026-12-22',
      payment_mode: 'રોકડા',
      amount: '200000',
      amount_words: 'બે લાખ',
      work_description: 'દુકાનના ફર્નિચર કામ પેટે',
      work_photos: JSON.stringify([sampleJpg, 'data:image/svg+xml;base64,PHN2Zz4=']),
    });
    expect(onePhotoHtml).toContain('૨૨/૧૨/૨૦૨૬');
    expect(onePhotoHtml).toContain('૨૦૦૦૦૦/-');
    expect(onePhotoHtml).toContain('બે લાખ');
    expect(onePhotoHtml).toContain('પુરા');
    expect((onePhotoHtml.match(/class="gv-photo-img"/g) || []).length).toBe(1);
    expect(onePhotoHtml).not.toContain('svg+xml');
    expect(onePhotoHtml).not.toContain('alert(');

    // 2 valid photos both embedded
    const twoPhotoHtml = f.template({
      work_photos: JSON.stringify([sampleJpg, samplePng]),
    });
    expect((twoPhotoHtml.match(/class="gv-photo-img"/g) || []).length).toBe(2);

    // Manual amount_words check (no auto conversion when only numeric amount is passed)
    const numOnlyHtml = f.template({ amount: '200000' });
    expect(numOnlyHtml).not.toContain('બે લાખ');
  });

  it('renders #84 bail-order-certified-copy-app & #85 bail-operative-order-by-hand-app cleanly', () => {
    const f84 = forms['bail-order-certified-copy-app'];
    expect(f84).toBeDefined();
    expect(f84.formNumber).toBe(84);
    const empty84 = f84.template({});
    expect(empty84).toContain('ના મહે. જ્યુડિશિયલ મેજિસ્ટ્રેટ ફર્સ્ટ ક્લાસ સાહેબની કોર્ટમાં');
    expect(empty84).toContain('ગુજરાત ક્રિમિનલ મેન્યુઅલ, ૧૯૭૭ના નિયમ ૩૭૭');
    expect(empty84).toContain('અરજદાર તરફે વકીલશ્રીની સહી');
    expect(empty84).toContain('ct-keep-together');
    expect(empty84).not.toMatch(/undefined|null/);
    const filled84 = f84.template({
      court_location: 'સુરત',
      court_place: 'સુરત',
      cri_misc_app_no: '૧૨૫',
      app_year: '૨૦૨૬',
      applicant_name: 'રાકેશભાઈ મનસુખભાઈ પટેલ',
      rejection_court_name: 'એડિશનલ સેશન્સ જજ સાહેબ, સુરત',
      rejection_date: '2026-12-20',
      higher_court_name: 'ગુજરાત હાઇકોર્ટ',
      copy_fee_amount: '100',
      place: 'સુરત',
      date: '2026-12-31',
    });
    expect(filled84).toContain('20/12/2026');
    expect(filled84).toContain('31/12/2026');
    expect(filled84).toContain('૧૨૫');
    expect(filled84).toContain('૨૦૨૬');

    const f85 = forms['bail-operative-order-by-hand-app'];
    expect(f85).toBeDefined();
    expect(f85.formNumber).toBe(85);
    const empty85 = f85.template({});
    expect(empty85).toContain('કલમ 485 તથા 487(1)');
    expect(empty85).toContain('કાયમી / આગોતરા');
    expect(empty85).not.toContain('અમદાવાદ');
    expect(empty85).toContain('ct-keep-together');
    expect(empty85).not.toMatch(/undefined|null/);
    const filled85 = f85.template({
      court_location: 'સુરત',
      court_place: 'સુરત',
      cri_misc_app_no: '૧૨૫',
      app_year: '2026',
      applicant_name: 'રાકેશભાઈ મનસુખભાઈ પટેલ',
      sessions_judge_name: 'એડિશનલ સેશન્સ જજ, સુરત',
      bail_order_date: '2026-12-28',
      bail_type: 'કાયમી',
      advocate_name: 'એ. બી. પરમાર',
      place: 'સુરત',
      date: '2026-12-31',
    });
    expect(filled85).toContain('28/12/2026');
    expect(filled85).toContain('31/12/2026');
    expect(filled85).toContain('કાયમી');
    expect(filled85).toContain('એ. બી. પરમાર');

    const f86 = forms['special-bailiff-summons-service-app'];
    expect(f86).toBeDefined();
    expect(f86.formNumber).toBe(86);
    const empty86 = f86.template({});
    expect(empty86).toContain('સ્પેશિયલ બેલીફ (Special Bailiff)');
    expect(empty86).toContain('કલમ 63 તથા 64');
    expect(empty86).toContain('ફરિયાદી તરફે વકીલશ્રીની સહી');
    expect(empty86).toContain('ct-keep-together');
    expect(empty86).not.toMatch(/undefined|null/);
    const filled86 = f86.template({
      court_location: 'સુરત',
      court_place: 'સુરત',
      criminal_case_no: '૧૨૫/૨૦૨૬',
      mudat_date: '2027-01-15',
      complainant_name: 'રમેશભાઈ મગનભાઈ પટેલ',
      accused_name: 'મહેશભાઈ કનુભાઈ પટેલ',
      place: 'સુરત',
      date: '2026-12-31',
    });
    expect(filled86).toContain('15/01/2027');
    expect(filled86).toContain('31/12/2026');
    expect(filled86).toContain('૧૨૫/૨૦૨૬');

    const f87 = forms['warrant-case-discharge-bnss-262-app'];
    expect(f87).toBeDefined();
    expect(f87.formNumber).toBe(87);
    const empty87 = f87.template({});
    expect(empty87).toContain('BNSS, ૨૦૨૩ની કલમ ૨૬૨');
    expect(empty87).toContain('૬૦ દિવસની અંદર');
    expect(empty87).toContain('ct-keep-together');
    expect(empty87).not.toContain('(લાગુ પડતાં કારણો જ રાખવાં');
    expect(empty87).not.toMatch(/undefined|null/);
    const filled87 = f87.template({
      court_location: 'સુરત',
      court_place: 'સુરત',
      criminal_case_no: '૧૨૫',
      case_year: '૨૦૨૬',
      accused_name: 'રાકેશભાઈ મનસુખભાઈ પટેલ',
      accused_age: '32',
      accused_occupation: 'વેપાર',
      accused_address: 'વરાછા રોડ, સુરત',
      police_station_name: 'વરાછા',
      fir_no: '11210060260123/2026',
      applied_sections: 'BNS ૩૧૬(૨)',
      incident_date: '2026-10-15',
      incident_facts: 'ખોટી ફરિયાદ દાખલ કરેલ છે',
      chargesheet_copy_date: '2026-12-01',
      ground_6: 'false',
      extra_grounds: 'વિશેષ કારણ રજૂ કરેલ છે.',
      place: 'સુરત',
      date: '2027-01-02',
    });
    expect(filled87).toContain('15/10/2026');
    expect(filled87).toContain('01/12/2026');
    expect(filled87).toContain('02/01/2027');
    expect(filled87).not.toContain('દીવાની પ્રકારની છે');
    expect(filled87).toContain('વિશેષ કારણ રજૂ કરેલ છે.');

    const f88 = forms['summons-case-discharge-bnss-274-app'];
    expect(f88).toBeDefined();
    expect(f88.formNumber).toBe(88);
    const empty88 = f88.template({});
    expect(empty88).toContain('કલમ ૨૭૪ ના પરંતુક હેઠળ');
    expect(empty88).toContain('ct-keep-together');
    expect(empty88).not.toContain('(લાગુ પડતાં કારણો જ રાખવાં.)');
    expect(empty88).not.toMatch(/undefined|null/);
    const filled88 = f88.template({
      court_location: 'સુરત',
      court_place: 'સુરત',
      criminal_case_no: '૨૧૦',
      complainant_name: 'રમેશભાઈ પટેલ',
      accused_name: 'રાકેશભાઈ પટેલ',
      accused_age: '35',
      accused_occupation: 'વેપાર',
      accused_address: 'વરાછા, સુરત',
      applied_sections: 'NI Act 138',
      allegation_date: '2026-09-10',
      allegation_facts: 'સમયમર્યાદા બહાર ફરિયાદ છે',
      appearance_date: '2026-12-15',
      ground_2: 'false',
      limitation_or_condition_details: '૧૪૨ મુજબ વિલંબિત ફરિયાદ',
      place: 'સુરત',
      date: '2027-01-02',
    });
    expect(filled88).toContain('10/09/2026');
    expect(filled88).toContain('15/12/2026');
    expect(filled88).toContain('02/01/2027');
    expect(filled88).not.toContain('અરજદારની કોઈ ચોક્કસ ભૂમિકા દર્શાવેલ નથી');
    expect(filled88).toContain('૧૪૨ મુજબ વિલંબિત ફરિયાદ');
  });
});
