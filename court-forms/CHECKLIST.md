# Court Forms (કોર્ટ ફોર્મ્સ) — Master Build & Resume Checklist

> **HOW TO RESUME IN ANY SESSION:**  
> Read the **Current Resume Pointer** below first. Pick up directly from the first `[ ]` unchecked item in the active phase and mark items `[x]` as they are completed and verified.

## Current Resume Pointer
- **Brand Name:** `Court Forms` (`કોર્ટ ફોર્મ્સ`)
- **Workspace Root:** `e:\Paid Project\court-forms`
- **Architecture:** Cloudflare Pages (`React + Vite + TypeScript + Tailwind v4 PWA`) + Cloudflare Workers (`Hono`) + `D1` (SQLite) + `R2` (versioned blank PDFs) + `IndexedDB` / `Dexie.js` (100% local created PDFs & profiles) + Bubblewrap Android TWA
- **Active Phase:** `Deployed Live on Cloudflare Pages + Functions + D1 + R2`
- **Live Production URL:** `https://court-forms-web.pages.dev`
- **Next Unchecked Task:** `4.5 Full 28-form visual PDF audit & 5.2 Remaining /tools sub-panels (plus optional custom domain / TWA APK)`

---

## Phase 0 — Architecture, Branding & UI Theme Specification
- [x] `0.1` Finalize Cloudflare-first PRD (`Pages + Workers/Hono + D1 + R2 + Turnstile + Access`) in [PRD.md](file:///e:/Paid%20Project/PRD.md)
- [x] `0.2` Lock Mobile Number + Password auth (zero OTP, Admin-only password reset with `force_password_change`) and 100% client-side `IndexedDB` PDF privacy rule
- [x] `0.3` Extract exact color palette (`#0f4ba1`, `#ff6200`, `#00244d`, `#ffad7a`, `#572905`, `#f8f9fa`), typography (`Exo` + `Noto Serif Gujarati` / `Noto Sans Gujarati`), and UI layout via REA live browser capture

---

## Phase 1 — Project Scaffold, D1 Schema & 28-Form Seed (`court-forms/`)
- [x] `1.1` Create [worker/package.json](file:///e:/Paid%20Project/court-forms/worker/package.json) & [web/package.json](file:///e:/Paid%20Project/court-forms/web/package.json) and install npm dependencies
- [x] `1.2` Create D1 migration [0001_init.sql](file:///e:/Paid%20Project/court-forms/worker/migrations/0001_init.sql) (`users`, `categories`, `forms`, `form_versions`, `form_fields`, `tools`, `admin_users`, `admin_audit_logs`, `login_rate_limits`)
- [x] `1.3` Build & run [seed_from_calibrated.py](file:///e:/Paid%20Project/court-forms/scripts/seed_from_calibrated.py) exporting 28 verified forms -> [0002_seed_28_forms.sql](file:///e:/Paid%20Project/court-forms/worker/migrations/0002_seed_28_forms.sql) (`28` forms, `528` fields, `19` tools) + `r2-seed/pdfs/<slug>/v1/blank.pdf`
- [x] `1.4` Apply local D1 migrations (`0001_init.sql` & `0002_seed_28_forms.sql` verified via `wrangler d1 execute --local`) & build [seed_local_r2.mjs](file:///e:/Paid%20Project/court-forms/scripts/seed_local_r2.mjs) for local R2 PDF population

---

## Phase 2 — Backend API (`Hono` on Cloudflare Workers) & Hardened Auth
- [x] `2.1` Implement Web Crypto `PBKDF2` SHA-256 (`100,000` iterations + per-user random salt), constant-time compare, and HMAC-SHA256 JWT (`token_version`) in [crypto.ts](file:///e:/Paid%20Project/court-forms/worker/src/crypto.ts)
- [x] `2.2` Implement `/api/auth/*` (`POST /register`, `POST /login`, `POST /logout`, `POST /change-password`, `GET /me`) with Turnstile verification, D1 brute-force rate-limit & progressive lockout, and `force_password_change` in [auth.ts](file:///e:/Paid%20Project/court-forms/worker/src/routes/auth.ts)
- [x] `2.3` Implement `/api/forms/*`, `/api/categories`, `/api/stats`, `/api/tools`, and immutable R2 streaming `GET /api/cdn/pdfs/:slug/:version/blank.pdf` in [forms.ts](file:///e:/Paid%20Project/court-forms/worker/src/routes/forms.ts)
- [x] `2.4` Implement `/api/admin/*` (User Ops + temp password reset, Form CRUD + versioned PDF upload to R2 + zero-signature & photo-box field validation + publish + audit logs) in [admin.ts](file:///e:/Paid%20Project/court-forms/worker/src/routes/admin.ts)
- [x] `2.5` Verify Worker TypeScript (`tsc --noEmit`) and Vitest suite ([auth_forms.test.ts](file:///e:/Paid%20Project/court-forms/worker/tests/auth_forms.test.ts), [api_routes.test.ts](file:///e:/Paid%20Project/court-forms/worker/tests/api_routes.test.ts) — `6/6` passed)

---

## Phase 3 — Frontend Design System & Reference Public Pages (`web/`)
- [x] `3.1` Configure exact REA-extracted CSS theme tokens (`#0f4ba1`, `#ff6200`, `#00244d`, `#f8f9fa`, `#ffad7a`, `#572905`) + `Exo` / Gujarati fonts in [index.css](file:///e:/Paid%20Project/court-forms/web/src/index.css) & [index.html](file:///e:/Paid%20Project/court-forms/web/index.html)
- [x] `3.2` Build Sticky [Navbar.tsx](file:///e:/Paid%20Project/court-forms/web/src/components/Navbar.tsx), [SkewButton.tsx](file:///e:/Paid%20Project/court-forms/web/src/components/SkewButton.tsx), [SectionWatermark.tsx](file:///e:/Paid%20Project/court-forms/web/src/components/SectionWatermark.tsx), [Footer.tsx](file:///e:/Paid%20Project/court-forms/web/src/components/Footer.tsx), and [PwaInstallBanner.tsx](file:///e:/Paid%20Project/court-forms/web/src/components/PwaInstallBanner.tsx)
- [x] `3.3` Build [HomePage.tsx](file:///e:/Paid%20Project/court-forms/web/src/pages/HomePage.tsx) (Hero + Typewriter Gujarati search + Quick Filter Pills + Category chips + Peach Forms Table + Counters + About Us + 3 Dashed Process Cards + Testimonials + Blue CTA Banner)
- [x] `3.4` Build [AllFormsPage.tsx](file:///e:/Paid%20Project/court-forms/web/src/pages/AllFormsPage.tsx) & [FormDetailPage.tsx](file:///e:/Paid%20Project/court-forms/web/src/pages/FormDetailPage.tsx)
- [x] `3.5` Build [AuthPages.tsx](file:///e:/Paid%20Project/court-forms/web/src/pages/AuthPages.tsx) (`/login`, `/register`, `/forgot-password`, `/force-password-change`) matching curved split panel + 3px blue left-accent pill inputs
- [x] `3.6` Build [StaticPages.tsx](file:///e:/Paid%20Project/court-forms/web/src/pages/StaticPages.tsx) (`/about`, `/contact-us`, `/privacy`, `/terms`)

---

## Phase 4 — Browser Gujarati PDF Engine & `IndexedDB` Local Vault
- [x] `4.1` Build [localVault.ts](file:///e:/Paid%20Project/court-forms/web/src/lib/localVault.ts) (`Dexie.js` / `IndexedDB` per `userId`, AES-GCM lock helper, backup JSON export/import, clear local data; unit tested in [localVault.test.ts](file:///e:/Paid%20Project/court-forms/web/src/lib/__tests__/localVault.test.ts))
- [x] `4.2` Build [pdfEngine.ts](file:///e:/Paid%20Project/court-forms/web/src/lib/pdfEngine.ts) (`pdf-lib` + Canvas HarfBuzz Gujarati conjunct rendering + top-anchored wrapping + conditional Passport Photo + `extra_placements` + zero signatures; unit tested in [pdfEngine.test.ts](file:///e:/Paid%20Project/court-forms/web/src/lib/__tests__/pdfEngine.test.ts))
- [x] `4.3` Build [FormFillerPage.tsx](file:///e:/Paid%20Project/court-forms/web/src/pages/FormFillerPage.tsx) (auto-drafts, profile autofill, sample QA fill, live iframe PDF preview, private local save & download)
- [x] `4.4` Build [VaultPages.tsx](file:///e:/Paid%20Project/court-forms/web/src/pages/VaultPages.tsx) (`/my-pdfs`, `/profiles` with AES lock warning & encrypted backup export/restore)
- [ ] `4.5` Stress-test browser `pdfEngine` against all 28 seeded official PDFs live against running `wrangler dev` + visually inspect generated multi-page Gujarati outputs

---

## Phase 5 — Client-Side Utilities Hub (`/tools`)
- [x] `5.1` Match [ToolsPage.tsx](file:///e:/Paid%20Project/court-forms/web/src/pages/ToolsPage.tsx) to native APK `ToolsScreen.kt` (15 exact tools, 5 filter chips: All tools / PDF / Image / Land & Duty / Calculators, search, badges, login gate to open `/tools/:slug`)
- [x] `5.2` Implement all 15 exact APK tool runners in [ToolRunnerPage.tsx](file:///e:/Paid%20Project/court-forms/web/src/pages/ToolRunnerPage.tsx) + D1 migration [0003_sync_15_apk_tools.sql](file:///e:/Paid%20Project/court-forms/worker/migrations/0003_sync_15_apk_tools.sql) (`images-to-pdf`, `pdf-merge`, `pdf-page-organizer`, `compress-pdf`, `reduce-image-size`, `passport-photo-maker`, `signature-resizer`, `area-unit-converter`, `market-value-stamp-duty`, `mortgage-stamp-duty`, `open-land-stamp-duty`, `cash-denomination-calculator`, `qr-code-generator`, `all-in-one-calculator`, `family-tree-maker`)

---

## Phase 6 — Admin Studio (`/admin`) for 1,000+ Forms & User Management
- [x] `6.1` Build Admin Studio shell & Auth (`Cloudflare Access` email / Admin JWT / Local Dev mode) in [AdminPage.tsx](file:///e:/Paid%20Project/court-forms/web/src/pages/AdminPage.tsx) — hidden behind non-guessable route `/cf-ctrl-8f4k9m2x7p` + secret Worker API prefix (`ADMIN_API_PREFIX`), with zero Admin links in public UI and `/admin` returning 404/redirect
- [x] `6.2` Build Visual PDF Mapper Studio (`pdfjs-dist` canvas click-to-position, immutable PDF version upload, Random Fill QA Preview gate, Publish)
- [x] `6.3` Build Admin User Manager (Reset Password with temp password modal + `force_password_change`, Suspend/Activate/Delete, Audit Logs)

---

## Phase 7 — PWA Offline Support, TWA Android & Final Deployment
- [x] `7.1` Configure `manifest.webmanifest`, Workbox SW (`vite-plugin-pwa`), icons, and `public/.well-known/assetlinks.json` in [vite.config.ts](file:///e:/Paid%20Project/court-forms/web/vite.config.ts); verify Web PWA production build (`dist/sw.js`, `tsc -b && vite build`) & Vitest (`2/2` passed)
- [x] `7.2` Run live local integration test + deploy full-stack **Cloudflare Pages + Functions + D1 (`court_forms_db`) + R2 (`court-forms-pdfs`, 28 blank PDFs)** to **`https://court-forms-web.pages.dev`** and verify live Chrome home catalog & R2 PDF generation end-to-end
- [x] `7.3` Build signed downloadable Android APK ([android-app/](file:///e:/Paid%20Project/court-forms/android-app/app/build.gradle.kts) -> `CourtForms.apk`), add top-right `EN | ગુ` toggle, replace AI-slop graphics with Court Seal crest, and gate Create PDF & Tools behind Login/Register
- [ ] `7.4` Optional: Connect custom domain (`courtforms.in`), enable Cloudflare Turnstile + Zero Trust Access lock on `/cf-ctrl-8f4k9m2x7p`
