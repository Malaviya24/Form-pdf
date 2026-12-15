import assert from 'node:assert/strict';
import handler from '../api/render-html-pdf.js';
import healthHandler from '../api/health.js';

function createMockRes() {
  const headers = {};
  let statusCode = 200;
  let body = null;
  return {
    setHeader(k, v) {
      headers[k.toLowerCase()] = v;
    },
    status(code) {
      statusCode = code;
      return this;
    },
    json(obj) {
      body = obj;
      return this;
    },
    send(buf) {
      body = buf;
      return this;
    },
    get result() {
      return { statusCode, headers, body };
    },
  };
}

async function run() {
  process.env.RENDERER_API_SECRET = 'test-secret-token-123456';

  const healthRes = createMockRes();
  await healthHandler({ method: 'GET', headers: {} }, healthRes);
  assert.equal(healthRes.result.statusCode, 200);
  assert.equal(healthRes.result.body.ok, true);
  assert.equal(healthRes.result.body.configured, true);

  const unauthRes = createMockRes();
  await handler(
    { method: 'POST', headers: {}, body: { slug: 'test', html: '<html></html>' } },
    unauthRes,
  );
  assert.equal(unauthRes.result.statusCode, 401);

  const sampleHtml = `<!doctype html><html lang="gu"><head><meta charset="utf-8">
  <link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Gujarati:wght@400;700&display=swap" rel="stylesheet">
  <style>
    @page { size: A4; margin: 16mm 18mm; }
    body { font-family: 'Noto Serif Gujarati', serif; font-size: 11pt; }
  </style></head><body><h1>અરજીપત્રક ✓</h1><p>નામ: <b>પટેલ રમેશભાઈ</b></p></body></html>`;

  const pdfRes = createMockRes();
  await handler(
    {
      method: 'POST',
      headers: { authorization: 'Bearer test-secret-token-123456' },
      body: { slug: 'form-test', html: sampleHtml },
    },
    pdfRes,
  );
  assert.equal(pdfRes.result.statusCode, 200, `Unexpected status: ${JSON.stringify(pdfRes.result.body)}`);
  assert.equal(pdfRes.result.headers['content-type'], 'application/pdf');
  const buf = pdfRes.result.body;
  assert.ok(Buffer.isBuffer(buf) && buf.subarray(0, 5).toString('ascii') === '%PDF-');
  console.log(`PASS: generated valid PDF (${buf.length} bytes)`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
