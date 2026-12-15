export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  const configured = Boolean(String(process.env.RENDERER_API_SECRET || '').trim());
  return res.status(200).json({
    ok: true,
    service: 'court-forms-vercel-pdf-worker',
    runtime: 'vercel-nodejs',
    configured,
  });
}
