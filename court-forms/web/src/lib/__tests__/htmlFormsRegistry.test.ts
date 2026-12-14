import { describe, expect, it } from 'vitest';
import { clean, date, esc, field, tick } from '../../../shared/helpers.js';
import { COMMON_FIELDS, useCommonField } from '../../../shared/fields.js';
import { findApprovedHtmlFormBySlug, forms, getApprovedForms } from '../../../forms/registry.js';
import { buildRandomHtmlFormData } from '../htmlFormDemoFill';
import { onRequestPost } from '../../../functions/api/pdf.js';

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

  it('registers approved forms 1 to 6 cleanly', () => {
    expect(forms['sc-st-certificate'].status).toBe('approved');
    expect(forms['income-certificate-application'].status).toBe('approved');
    expect(forms['domicile-residence-certificate'].status).toBe('approved');
    expect(forms['ews-certificate-state-gujarat'].status).toBe('approved');
    expect(forms['apostille-document-verification'].status).toBe('approved');
    expect(forms['bin-anamat-jati-pramanpatra'].status).toBe('approved');
    const approvedIds = getApprovedForms().map((f) => f.id);
    expect(approvedIds).toContain('sc-st-certificate');
    expect(approvedIds).toContain('income-certificate-application');
    expect(approvedIds).toContain('domicile-residence-certificate');
    expect(approvedIds).toContain('ews-certificate-state-gujarat');
    expect(approvedIds).toContain('apostille-document-verification');
    expect(approvedIds).toContain('bin-anamat-jati-pramanpatra');
    expect(findApprovedHtmlFormBySlug('sc-caste-certificate-form')?.id).toBe('sc-st-certificate');
    expect(findApprovedHtmlFormBySlug('st-caste-certificate-form')?.id).toBe('sc-st-certificate');
    expect(findApprovedHtmlFormBySlug('caste-certificate-application')?.id).toBe('sc-st-certificate');
    expect(findApprovedHtmlFormBySlug('income-certificate-application')?.id).toBe('income-certificate-application');
    expect(findApprovedHtmlFormBySlug('domicile-residence-certificate')?.id).toBe('domicile-residence-certificate');
    expect(findApprovedHtmlFormBySlug('ews-certificate-state-gujarat')?.id).toBe('ews-certificate-state-gujarat');
    expect(findApprovedHtmlFormBySlug('apostille-document-verification')?.id).toBe('apostille-document-verification');
    expect(findApprovedHtmlFormBySlug('bin-anamat-jati-pramanpatra')?.id).toBe('bin-anamat-jati-pramanpatra');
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

  it('rejects unknown forms with 404, missing required fields with 400, and returns 503 when BROWSER binding is absent', async () => {
    const unknownResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.10' },
        body: JSON.stringify({ formId: 'unknown-draft-form', data: {} }),
      }),
      env: { PREVIEW_KEY: 'secret-preview' },
    });
    expect(unknownResp.status).toBe(404);

    const missingReqResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.11' },
        body: JSON.stringify({ formId: 'sc-st-certificate', data: {} }),
      }),
      env: { PREVIEW_KEY: 'secret-preview' },
    });
    expect(missingReqResp.status).toBe(400);

    const noBrowserResp = await onRequestPost({
      request: new Request('https://example.com/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.12' },
        body: JSON.stringify({ formId: 'sc-st-certificate', data: {}, previewKey: 'secret-preview' }),
      }),
      env: { PREVIEW_KEY: 'secret-preview' },
    });
    expect(noBrowserResp.status).toBe(503);
  });
});
