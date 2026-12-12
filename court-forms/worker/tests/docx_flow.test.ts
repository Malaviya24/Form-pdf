import { afterEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/index';
import { compareDocxWithFields, inspectDocxPlaceholders } from '../src/lib/docxInspector';

/** Build a valid minimal uncompressed (STORE, method=0) .docx ZIP archive containing word/document.xml */
function buildStoredDocxZip(documentXml: string): Uint8Array {
  const enc = new TextEncoder();
  const nameBytes = enc.encode('word/document.xml');
  const dataBytes = enc.encode(documentXml);

  // Local file header (30 + nameLen) + data
  const lfh = new Uint8Array(30 + nameBytes.length);
  const lv = new DataView(lfh.buffer);
  lv.setUint32(0, 0x04034b50, true);
  lv.setUint16(4, 20, true);
  lv.setUint16(6, 0, true);
  lv.setUint16(8, 0, true); // STORE
  lv.setUint32(18, dataBytes.length, true);
  lv.setUint32(22, dataBytes.length, true);
  lv.setUint16(26, nameBytes.length, true);
  lfh.set(nameBytes, 30);

  const cdOffset = lfh.length + dataBytes.length;
  const cd = new Uint8Array(46 + nameBytes.length);
  const cv = new DataView(cd.buffer);
  cv.setUint32(0, 0x02014b50, true);
  cv.setUint16(4, 20, true);
  cv.setUint16(6, 20, true);
  cv.setUint16(10, 0, true); // STORE
  cv.setUint32(20, dataBytes.length, true);
  cv.setUint32(24, dataBytes.length, true);
  cv.setUint16(28, nameBytes.length, true);
  cv.setUint32(42, 0, true); // local offset
  cd.set(nameBytes, 46);

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, 1, true);
  ev.setUint16(10, 1, true);
  ev.setUint32(12, cd.length, true);
  ev.setUint32(16, cdOffset, true);

  const out = new Uint8Array(lfh.length + dataBytes.length + cd.length + eocd.length);
  out.set(lfh, 0);
  out.set(dataBytes, lfh.length);
  out.set(cd, cdOffset);
  out.set(eocd, cdOffset + cd.length);
  return out;
}

describe('docxInspector and docx_flow worker routes', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('extracts split XML placeholders from word/document.xml and computes field parity', async () => {
    const docxBytes = buildStoredDocxZip(
      `<w:document><w:body>
        <w:p><w:r><w:t>Name: </w:t></w:r><w:r><w:t>{{applicant_</w:t></w:r><w:r><w:t>name}}</w:t></w:r></w:p>
        <w:p><w:r><w:t>Photo: {{%applicant_photo}} Place: {{place}}</w:t></w:r></w:p>
      </w:body></w:document>`,
    );

    const inspected = await inspectDocxPlaceholders(docxBytes);
    expect(inspected.valid).toBe(true);
    expect(inspected.placeholders).toEqual(['applicant_name', 'applicant_photo', 'place']);

    const parity = compareDocxWithFields(inspected.placeholders, [
      { field_key: 'applicant_name' },
      { field_key: 'applicant_photo' },
      { field_key: 'taluka' },
    ]);
    expect(parity.matched_fields).toEqual(['applicant_name', 'applicant_photo']);
    expect(parity.missing_in_docx).toEqual(['taluka']);
    expect(parity.orphan_in_docx).toEqual(['place']);
  });

  it('handles docx_flow PDF generation via renderer service and graceful 503 fallback when unconfigured', async () => {
    const docxBytes = buildStoredDocxZip('<w:document><w:body><w:p><w:r><w:t>{{applicant_name}}</w:t></w:r></w:p></w:body></w:document>');

    const mockEnv = {
      APP_NAME: 'Court Forms',
      ENVIRONMENT: 'test',
      JWT_ISSUER: 'court-forms',
      CORS_ORIGIN: '*',
      ADMIN_API_PREFIX: '/api/cf-ctrl-8f4k9m2x7p',
      DEV_ADMIN_BYPASS: 'true',
      DOCX_RENDER_SERVICE_URL: '',
      PDF_RENDER_SERVICE_TOKEN: 'sec-1',
      PDF_BUCKET: {
        get: async (key: string) =>
          key === 'templates/demo-docx/v1/template.docx'
            ? {
                httpEtag: '"etag-docx"',
                arrayBuffer: async () => docxBytes.buffer,
                body: docxBytes,
              }
            : null,
        put: async () => undefined,
      },
      DB: {
        prepare: (sql: string) => {
          const stmt = {
            bind: () => stmt,
            first: async () => {
              if (sql.includes('FROM forms')) {
                return {
                  id: 'form-demo',
                  slug: 'demo-docx',
                  title_en: 'Demo DOCX Form',
                  title_gu: 'ડેમો ફોર્મ',
                  current_version: 1,
                  has_photo_box: 0,
                  render_mode: 'docx_flow',
                  template_r2_key: 'templates/demo-docx/v1/template.docx',
                };
              }
              return null;
            },
            all: async () => ({
              results: [{ field_key: 'applicant_name', field_type: 'text' }],
            }),
            run: async () => ({ success: true }),
          };
          return stmt;
        },
        batch: async () => [],
      },
    } as never;

    // 1) Unconfigured renderer returns 503 fallback: 'overlay'
    const res503 = await app.request(
      '/api/forms/demo-docx/generate-pdf',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: { applicant_name: 'Patel' } }),
      },
      mockEnv,
    );
    expect(res503.status).toBe(503);
    const j503 = (await res503.json()) as { fallback?: string; code?: string };
    expect(j503.fallback).toBe('overlay');
    expect(j503.code).toBe('DOCX_RENDERER_UNCONFIGURED');

    // 2) Configured renderer returns valid %PDF- response
    const mockPdf = new TextEncoder().encode('%PDF-1.4\n%fake-vector-pdf');
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(mockPdf, {
        status: 200,
        headers: { 'Content-Type': 'application/pdf', 'X-Page-Count': '4' },
      }),
    );

    const configuredEnv = {
      ...(mockEnv as Record<string, unknown>),
      DOCX_RENDER_SERVICE_URL: 'https://renderer.example.com',
    } as never;

    const res200 = await app.request(
      '/api/forms/demo-docx/generate-pdf',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: { applicant_name: 'પટેલ રાજેશ' } }),
      },
      configuredEnv,
    );
    expect(res200.status).toBe(200);
    expect(res200.headers.get('content-type')).toBe('application/pdf');
    expect(res200.headers.get('x-render-mode')).toBe('docx_flow');
    expect(res200.headers.get('x-page-count')).toBe('4');
  });

  it('flags raw date skeletons like 00/00/20__, __/__/20__, and DD/MM/YYYY in uploaded docx', async () => {
    const dirtyDocx = buildStoredDocxZip(
      `<w:document><w:body>
        <w:p><w:r><w:t>Date: 00/00/20__ Place: {{place}}</w:t></w:r></w:p>
        <w:p><w:r><w:t>DOB: __/__/20__ or DD/MM/YYYY</w:t></w:r></w:p>
      </w:body></w:document>`,
    );
    const dirtyRes = await inspectDocxPlaceholders(dirtyDocx);
    expect(dirtyRes.valid).toBe(true);
    expect(dirtyRes.datePlaceholderWarnings).toEqual(['00/00/20__', '__/__/20__', 'DD/MM/YYYY']);

    const cleanDocx = buildStoredDocxZip(
      `<w:document><w:body>
        <w:p><w:r><w:t>Date: {{application_date}} Place: {{place}}</w:t></w:r></w:p>
      </w:body></w:document>`,
    );
    const cleanRes = await inspectDocxPlaceholders(cleanDocx);
    expect(cleanRes.valid).toBe(true);
    expect(cleanRes.datePlaceholderWarnings).toEqual([]);
  });

  it('routes official overlay forms to /render-overlay-pdf with vector_overlay header', async () => {
    const fakeBlankPdf = new TextEncoder().encode('%PDF-1.4\n%official-blank');
    const mockPdf = new TextEncoder().encode('%PDF-1.4\n%vector-overlay-filled');
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(mockPdf, {
        status: 200,
        headers: { 'Content-Type': 'application/pdf', 'X-Page-Count': '4' },
      }),
    );

    const mockEnv = {
      APP_NAME: 'Court Forms',
      ENVIRONMENT: 'test',
      JWT_ISSUER: 'court-forms',
      CORS_ORIGIN: '*',
      ADMIN_API_PREFIX: '/api/cf-ctrl-8f4k9m2x7p',
      DEV_ADMIN_BYPASS: 'true',
      DOCX_RENDER_SERVICE_URL: 'https://renderer.example.com',
      PDF_RENDER_SERVICE_TOKEN: 'sec-1',
      PDF_BUCKET: {
        get: async (key: string) =>
          key === 'pdfs/ews-certificate-state-gujarat/v2/blank.pdf'
            ? {
                httpEtag: '"etag-blank"',
                arrayBuffer: async () => fakeBlankPdf.buffer,
                body: fakeBlankPdf,
              }
            : null,
        put: async () => undefined,
      },
      DB: {
        prepare: (sql: string) => {
          const stmt = {
            bind: () => stmt,
            first: async () => {
              if (sql.includes('FROM forms')) {
                return {
                  id: 'form-ews',
                  slug: 'ews-certificate-state-gujarat',
                  title_en: 'EWS Certificate',
                  title_gu: 'EWS પ્રમાણપત્ર',
                  current_version: 2,
                  has_photo_box: 1,
                  render_mode: 'overlay',
                  pdf_r2_key: 'pdfs/ews-certificate-state-gujarat/v2/blank.pdf',
                };
              }
              return null;
            },
            all: async () => ({
              results: [
                {
                  field_key: 'applicant_name',
                  field_type: 'text',
                  label_en: 'Applicant Name',
                  label_gu: 'અરજદારનું નામ',
                  profile_binding: 'full_name',
                  font_size_pt: 10,
                  text_align: 'left',
                  line_height: 1.2,
                  placements_json: JSON.stringify([{ page: 1, x_pct: 0.56, y_pct: 0.34, w_pct: 0.35, h_pct: 0.028 }]),
                },
              ],
            }),
            run: async () => ({ success: true }),
          };
          return stmt;
        },
        batch: async () => [],
      },
    } as never;

    const res = await app.request(
      '/api/forms/ews-certificate-state-gujarat/generate-pdf',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: { applicant_name: 'પટેલ રમેશભાઈ મગનભાઈ' } }),
      },
      mockEnv,
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('application/pdf');
    expect(res.headers.get('x-render-mode')).toBe('vector_overlay');
    expect(res.headers.get('x-page-count')).toBe('4');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [calledUrl, calledInit] = fetchSpy.mock.calls[0]!;
    expect(calledUrl).toBe('https://renderer.example.com/render-overlay-pdf');
    const sentBody = JSON.parse(String(calledInit?.body || '{}')) as { values?: Record<string, string> };
    expect(sentBody.values?.applicant_name).toBe('પટેલ રમેશભાઈ મગનભાઈ');
  });
});
