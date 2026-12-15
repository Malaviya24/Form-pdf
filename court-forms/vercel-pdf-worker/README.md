# Court Forms — Vercel Serverless PDF Worker

Zero-Docker serverless Node.js Chromium PDF worker using `puppeteer-core` + `@sparticuz/chromium`.

## Endpoints
- `GET /health` -> health & configuration check
- `POST /render-html-pdf` -> `{ slug, html }` with `Authorization: Bearer <RENDERER_API_SECRET>` -> returns `application/pdf`

## Deploy on Vercel (Free Hobby Tier)
1. Create a new Vercel project pointing Root Directory to `court-forms/vercel-pdf-worker` (or run `npx vercel --prod` from this folder).
2. Add Environment Variable in Vercel:
   - `RENDERER_API_SECRET` = a strong random secret token (at least 32 chars)
3. Set Secrets in Cloudflare Pages (`court-forms-web` -> Production & Preview):
   - `HTML_PDF_RENDERER_URL` = `https://<your-project>.vercel.app`
   - `HTML_PDF_RENDERER_TOKEN` = the exact same `RENDERER_API_SECRET` value
