# Court Forms (કોર્ટ ફોર્મ્સ) — Full-Stack Cloudflare Platform

Cloudflare-first platform (**Website + Offline PWA + Admin Studio + Android TWA wrapper**) built to serve **1,000+ calibrated Gujarat court & government forms** with **100% on-device citizen privacy** (`IndexedDB` + in-browser PDF generation).

## Architecture Overview
- **Frontend (`web/`):** React 19 + Vite + TypeScript + Tailwind CSS v4 + `vite-plugin-pwa` (`#0f4ba1` Brand Blue, `#ff6200` Brand Orange, `#00244d` Footer, `#ffad7a` Table, `Exo` + `Noto Sans/Serif Gujarati`)
- **Backend API (`worker/`):** Cloudflare Workers + Hono + D1 (SQLite) + R2 (immutable `pdfs/<slug>/v1/blank.pdf`) + Web Crypto PBKDF2 SHA-256 + HMAC-SHA256 JWT + Turnstile + Brute-force rate-limit
- **Local Vault (`web/src/lib/localVault.ts`):** Dexie.js `IndexedDB` scoped per `user_id` (`createdPdfs`, `profiles`, `drafts`, `bookmarks`), optional AES-GCM PIN encryption, manual JSON/Encrypted backup export & import
- **Browser PDF Engine (`web/src/lib/pdfEngine.ts`):** `pdf-lib` + HarfBuzz/Canvas Gujarati conjunct renderer (`જોડાક્ષર`) + conditional Passport Photo placement + `extra_placements` multi-page mirroring + zero signature fields

## Local Development Runbook
1. **Apply D1 Migrations & 28-Form Seed:**
   ```powershell
   cd "e:\Paid Project\court-forms\worker"
   npx wrangler d1 migrations apply court_forms_db --local
   node ..\scripts\seed_local_r2.mjs
   ```
2. **Start Worker API (Port 8787):**
   ```powershell
   cd "e:\Paid Project\court-forms\worker"
   npm run dev
   ```
3. **Start Web PWA (Port 5173):**
   ```powershell
   cd "e:\Paid Project\court-forms\web"
   npm run dev
   ```
4. **Open in Browser:**
   - Public Portal: `http://localhost:5173/`
   - Free Client Tools: `http://localhost:5173/tools`
   - Hidden Admin Studio (Zero public nav links; `/admin` redirects to `/`): `http://localhost:5173/cf-ctrl-8f4k9m2x7p` *(Configurable via `VITE_ADMIN_PATH` + Worker `ADMIN_API_PREFIX` + Cloudflare Access)*

## Cloudflare Production Deployment
1. Create D1 database (`wrangler d1 create court_forms_db`) and update `database_id` in `worker/wrangler.toml`.
2. Create R2 bucket (`wrangler r2 bucket create court-forms-pdfs`).
3. Apply remote migrations & upload blank PDFs:
   ```powershell
   npx wrangler d1 migrations apply court_forms_db --remote
   node ..\scripts\seed_local_r2.mjs --remote
   ```
4. Set Worker secrets (`wrangler secret put JWT_SECRET`, `wrangler secret put TURNSTILE_SECRET_KEY`), configure `[env.production.vars]` (`ENVIRONMENT = "production"`, `DEV_ADMIN_BYPASS = "false"`), and protect your hidden Admin URL with Cloudflare Access.
5. Deploy full-stack **Cloudflare Pages + Functions + D1 + R2** cleanly from `web/` (using `web/functions/api/[[path]].ts` + `web/wrangler.toml`):
   ```powershell
   cd "e:\Paid Project\court-forms\web"
   npm run build
   ..\worker\node_modules\.bin\wrangler.cmd pages deploy dist --project-name court-forms-web
   ```

## Android TWA Wrapper (Bubblewrap)
Once deployed to your HTTPS domain:
1. Update `web/public/.well-known/assetlinks.json` with your Play/Release keystore SHA-256 fingerprint.
2. Run `npx @bubblewrap/cli init --manifest https://<your-domain>/manifest.webmanifest` and `npx @bubblewrap/cli build` to output a tiny `< 2 MB` APK/AAB pointing directly to the live PWA.
