# Product Requirements Document (PRD): Gujarat Forms Platform (Website + Android TWA + Admin Studio for 1,000+ Forms)

> **Reference & Live REA Verification Note:**
> - Confirmed from [SPEC.md](file:///e:/Paid%20Project/SPEC.md) and [MOBILE_BACKEND_SPEC.md](file:///e:/Paid%20Project/MOBILE_BACKEND_SPEC.md): `Gujarat Forms.apk` (175,580 bytes) is a Chrome WebAPK/PWA wrapper (`themeColor #0F4EA3`, start route `/?source=pwa`, shortcuts `/all-forms` and `/tools`).
> - Live UI, DOM, accessibility trees, manifest, and production Tailwind v4 CSS tokens (`a1a2f962fcdcb577.css`) of `https://gujaratforms.com/` (`/`, `/tools`, `/login`, `/register`, `/forgot-password`) were directly captured via **REA (`capture_browser_scenario` + `inspect_analysis_view`)** so the visual theme, color palette, typography, and component layout match the reference site while enforcing our **Mobile+Password (Admin-reset)** and **100% Client-Side `IndexedDB` PDF** architecture.

---

## 1. Product Overview & Core Architecture Decision

Build **one unified Cloudflare-first platform** delivering **1,000+ Gujarati & English official forms** across:
1. **Public Website + Offline PWA** (`React + Vite + TypeScript + Tailwind CSS` on **Cloudflare Pages**)
2. **Android App (TWA Wrapper)** (**Bubblewrap Trusted Web Activity APK/AAB**, ~500 KB shell around the same PWA — instant form updates without Play Store re-uploads)
3. **Admin Studio (`/admin`)** (Protected by **Cloudflare Access** + app roles for uploading PDFs, visual click-to-map calibration, random-fill QA preview, publishing, and user management)

### Non-Negotiable Architectural Rule
> **All user-filled form data and generated PDFs stay 100% on the user's device (`IndexedDB` + `CacheStorage`).**
> The backend stores **strictly** user login credentials (`users`), form metadata/schemas (`D1`), and blank official PDFs (`R2`). There is **no** server-side PDF generation and **no** server storage of citizen PDFs or personal form answers.

---

## 2. Final Recommended Tech Stack (Pure Cloudflare-First)

| Layer | Final Choice | Why This Choice |
|---|---|---|
| **Website, PWA & Admin UI** | **React + Vite + TypeScript + Tailwind CSS** | Simpler, faster, zero SSR runtime adapter issues vs Next.js; supports static prerendered SEO form pages (`/forms/<slug>`) + offline Workbox PWA |
| **Deployment (Frontend)** | **Cloudflare Pages** | Free global Edge CDN hosting + HTTPS + custom domain |
| **Android Mobile App** | **PWA + Bubblewrap TWA** | Mirrors the competitor's lightweight shell pattern; ships updates live whenever Admin publishes forms |
| **Backend API** | **Cloudflare Workers + Hono (TypeScript)** | Zero idle VPS maintenance; instant edge API across India PoPs |
| **Database** | **Cloudflare D1 (Serverless SQLite)** | Stores `users`, `categories`, `forms`, `form_fields`, `tools`, `admin_users`, and `admin_audit_logs` |
| **1,000+ Blank PDFs Storage** | **Cloudflare R2** (+ custom domain e.g. `cdn.<domain>`) | Stores immutable versioned blank PDFs (`~350 MB` for 1,000 compressed PDFs vs `10 GB` free allowance) with **$0 egress fees** |
| **Browser PDF Generation** | **`pdf-lib` + `@pdf-lib/fontkit` (Noto Sans Gujarati + Noto Sans) + `pdfjs-dist` Canvas fallback** | Renders text/checkboxes/photos directly in-browser (`$0` server CPU). *Mandate:* include Canvas/HarfBuzz-verified glyph fallback for complex Gujarati conjuncts (`જોડાક્ષર`) |
| **Browser PDF Viewer** | **`pdf.js` (`pdfjs-dist`)** | Fast mobile-friendly pinch/scroll preview, download, native print & Web Share |
| **Local Client DB** | **IndexedDB + Dexie.js** | Stores local created PDFs, saved family profiles, photos, drafts, bookmarks, and optional AES-GCM local lock |
| **Admin Security** | **Cloudflare Access + App RBAC** | Zero Trust protection in front of `/admin` + internal role checks |
| **Bot Protection** | **Cloudflare Turnstile** | Free CAPTCHA/bot protection on Registration & Login |
| **Optional Caching** | **Cloudflare KV** *(only when needed)* | Hot config/rate-limit counters if D1 read bursts require caching |

### Why No VPS / PostgreSQL Initially (and Only Optional Trigger)
- With React+Vite+Hono+D1+R2, **zero continuously running servers** are needed.
- Only add a tiny `$4–$6/mo` Python FastAPI (`PyMuPDF`) helper worker later **if** the client demands automated bulk server-side scraping/OCR of hundreds of raw PDFs at once. For Admin upload of individual/batch PDFs, the Admin browser compresses scans on Canvas (`<400 KB` vector / `<800 KB` scan target) before uploading directly to R2.

---

## 3. Authentication, Security & User Data Boundaries

### A. User Registration, Login & Admin Password Reset
1. **Registration & Login (`Mobile Number + Password` only):**
   - Zero OTP SMS expense. Protected by **Cloudflare Turnstile** bot check.
   - Passwords hashed using **Web Crypto `PBKDF2` (SHA-256, >= 100,000 iterations + per-user random salt)**.
2. **Brute-Force & Rate Protection:**
   - Per-IP + per-mobile login rate limiting with progressive backoff / temporary lockout after repeated failures.
3. **Sessions & Revocation:**
   - Short-lived signed Access JWT + secure HttpOnly Refresh Token (or sliding session) bound to `users.token_version`.
4. **Admin-Only Password Reset & User Management (`/admin/users`):**
   - No self-service OTP reset. Admin verifies user off-platform and triggers reset -> sets temporary password + bumps `token_version` + sets **`force_password_change = true`** so user must pick a new password immediately on next login.
   - Never log or display plaintext passwords after initial handoff.
   - Admin can **activate, suspend/block, or permanently delete** any user account. Every admin action writes an immutable entry to **`admin_audit_logs`**.

### B. Client-Side Storage Rules, Privacy Warning & Optional Local Lock
1. **What lives in browser `IndexedDB` (scoped per `user_id`, NEVER sent to server):**
   - Created/Generated PDF blobs + local history (`My PDFs`).
   - Saved family profiles (`Self`, `Father`, `Mother`, `Spouse`, `Children`) & passport photos.
   - Auto-saved in-progress form drafts & bookmarked forms.
2. **Mandatory Security & Data-Loss Safeguards:**
   - **Shared-Device Protection:** Logging out does not auto-wipe OS storage unless cleared, so provide: (a) **Account-switching isolation** (each `user_id` namespace kept separate), (b) optional **Client-Side AES-GCM Encryption Lock** (Web Crypto PIN/passphrase encrypts sensitive local profiles/PDFs inside `IndexedDB`), and (c) an explicit **"Clear Local Device Data"** action in Settings + on Logout prompt.
   - **Clear UI Data-Retention Warning:** Warn users clearly that clearing browser data, uninstalling the app, or losing/changing their phone permanently deletes unbacked-up drafts and PDFs.
   - **Optional Manual Backup (No Auto-Cloud Sync Promised):** Allow users to download/import a manual **`.json` (or password-encrypted `.enc`) local backup** of their profiles/drafts to save in Google Drive/Files themselves.

---

## 4. Storage & PDF Calibration Spec (1,000+ Forms Scale)

### A. Immutable Versioned R2 Paths & Caching
- **Never bundle 1,000 PDFs in the website `public/` folder or APK.**
- **Never overwrite an existing PDF URL when editing a form.** Store strictly immutable versioned keys on R2:
  - `pdfs/<slug>/v1/blank.pdf`
  - `pdfs/<slug>/v2/blank.pdf`
- Keeping older versions (`v1`, `v2`) ensures saved local drafts from earlier versions never misalign. Serve from a dedicated CDN subdomain (e.g., `https://cdn.<domain>/pdfs/...`) with `Cache-Control: public, max-age=31536000, immutable`.
- **Capacity Check:** 1,000 compressed PDFs (~350 KB avg) = `~0.35 GB` (~`3.5%` of R2's 10 GB-month free tier), with **$0 egress fees**.

### B. Admin Visual PDF Mapper Studio (`/admin/mapper`)
To scale cleanly from **28 forms -> 100 -> 500 -> 1,000+ forms**:
1. **PDF Metadata Capture on Upload:** Detect and store `page_count`, **`page_sizes_json` (`width_pt`, `height_pt` per page)**, and **`page_rotations_json` (`0/90/180/270`)** alongside compressed raster size. Never assume standard A4 portrait or `0°` rotation.
2. **Click-and-Drag Field Controls:**
   - Field box: `(page, x_pct, y_pct, w_pct, h_pct)`
   - Typography & Formatting: **`font_size_pt`**, **`font_family` (`gu` / `en` / `auto`)**, **`text_align` (`left` / `center` / `right`)**, **`line_height`**, top-anchored multiline wrapping.
   - Field types: `text`, `number`, `date`, `phone`, `dropdown`, `checkbox`, and **`photo`** (enabled **strictly** only when `has_photo_box = true`; **zero signature fields**).
   - **Multi-page repeated fields (`extra_placements`)**: Attach one user input to multiple pages/positions automatically (e.g., Applicant Name, Date, Place, Taluka across application, statement, panchnamu, and checklist pages).
3. **Pre-Publish QA Gate:** Mandatory **"Test Fill with Random Data & Inspect All Pages"** preview inside Admin Studio before switching status from `draft` to `published`.
4. **Source Authenticity & Provenance Fields:** Every form tracks `issuing_authority`, `source_url`, `verified_at`, and `official_form_code` before publishing.

---

## 5. Missing Production & Compliance Requirements (Now Included)

1. **Privacy Policy & Data-Retention Page (`/privacy`):** Explicitly discloses that `users` stores mobile + hashed password only, zero filled citizen PDFs touch the server, and local `IndexedDB` data vanishes on device loss/cache clear unless manually exported.
2. **Backup & Disaster Recovery:**
   - Scheduled **D1 SQLite database exports** stored privately in R2 (`backups/d1/YYYY-MM-DD.sql.gz`) via Cloudflare Cron Triggers.
   - Immutable PDF versions (`v1`, `v2`) provide instant rollback.
   - **`admin_audit_logs`** captures every form publish/delete, user password reset, and account lock/delete (`actor_admin_id`, `action`, `target_id`, `metadata_json`, `ip_hash`, `created_at`).
3. **Copyright & Official Form Provenance:** Record `issuing_authority`, `source_url`, and `verified_at` for each form, display official source attribution + non-government disclaimer inside the app/website, and review redistribution permissions per department before hosting copyrighted third-party layouts.

---

## 6. Revised Cost & Free-Tier Limits (With Realistic Guardrails)

### Cloudflare Free Tier Account Limits (Verified Planning Baseline)
*(Note: Limits are account-level where applicable and shared across other projects; hitting daily D1 or Worker caps causes errors until reset.)*
| Resource | Free Tier Allowance | Paid Tier Baseline (`Workers Paid $5/mo`) |
|---|---|---|
| **Cloudflare Pages** | Unlimited static bandwidth, 500 builds/month (`$0`) | Included |
| **Cloudflare Workers** | `100,000` requests/day, `10 ms` CPU/invocation (`$0`) | `$5/mo` minimum (includes `10M` requests/month + higher CPU limits) |
| **Cloudflare D1** | `5M` rows read/day, `100K` rows written/day, `5 GB` storage (`$0`) | Substantial included reads/writes on Workers Paid |
| **Cloudflare R2** | `10 GB-month` storage, **$0 egress**, `10M` Class B reads/month (`$0`) | Pay-as-you-go above free quota; egress still `$0` |
| **Cloudflare Turnstile & Access** | Standard Turnstile free; Access free up to 50 admin seats (`$0`) | Free for small admin team |

### Realistic Monthly Cost Estimate
- **Initial Launch / Low-Moderate Traffic:** **`~₹100 – ₹150 / month`** (`~$1–$2/mo` for domain registration amortized monthly; Cloudflare Pages/Workers/D1/R2/Turnstile at `$0`).
- **Active Production / Safe Buffer (`10k–50k+` monthly users):** **Budget `~$5 – $12 / month` (`~₹450 – ₹1,000/mo`)** (`$5/mo` Workers Paid plan so traffic spikes don't hit the 100K/day Workers limit or 10 ms CPU cap + domain).
- **Mandatory Launch Guardrail:** Enable **Cloudflare Billing Alerts & Spending Notification Caps** before public launch. *(Note: Forever `$0` cost at 50K+ users is not guaranteed under daily D1/Worker quotas.)*

---

## 7. Complete D1 Schema Overview

1. **`users`**: `id`, `mobile` (unique), `display_name`, `password_hash`, `password_salt`, `token_version`, `force_password_change`, `failed_login_count`, `locked_until`, `is_active`, `created_at`, `last_login_at`
2. **`categories`**: `id`, `slug`, `name_en`, `name_gu`, `icon_name`, `sort_order`, `is_active`
3. **`forms`**: `id`, `slug`, `category_id`, `title_en`, `title_gu`, `summary_en`, `summary_gu`, `required_docs_json`, `official_form_code`, `issuing_authority`, `source_url`, `verified_at`, `current_version`, `pdf_r2_key`, `pdf_sha256`, `pdf_size_bytes`, `page_count`, `page_meta_json` *(widths, heights, rotations)*, `has_photo_box`, `status` (`draft|published|archived`), `download_count`, `updated_at`
4. **`form_versions`**: `id`, `form_id`, `version`, `pdf_r2_key`, `pdf_sha256`, `fields_snapshot_json`, `created_by_admin_id`, `created_at`
5. **`form_fields`**: `id`, `form_id`, `field_key`, `label_en`, `label_gu`, `field_type`, `section_id`, `section_en`, `section_gu`, `is_required`, `profile_binding`, `placeholder_en`, `placeholder_gu`, `options_json`, `font_size_pt`, `font_family`, `text_align`, `line_height`, `placements_json`, `sort_order`
6. **`tools`**: `id`, `slug`, `title_en`, `title_gu`, `description_en`, `description_gu`, `config_json`, `is_enabled`, `sort_order`
7. **`admin_users`**: `id`, `email`, `password_hash`, `role` (`super_admin|operator`), `is_active`, `created_at`
8. **`admin_audit_logs`**: `id`, `admin_id`, `action`, `target_type`, `target_id`, `details_json`, `created_at`

---

## 8. Phased Build & Rollout Plan (Do Not Start With 1,000 Forms)

1. **Phase 1 — Cloudflare Infrastructure:** Pages, Workers (`Hono`), D1 migrations, R2 bucket + custom `cdn` domain, Turnstile, Cloudflare Access, billing alerts, cron D1-to-R2 backup.
2. **Phase 2 — Hardened Auth & Admin User Ops:** Mobile+Password `PBKDF2`, Turnstile, rate limit/lockout, JWT sessions, Admin password reset (`force_password_change`), enable/delete user, `admin_audit_logs`.
3. **Phase 3 — Form Catalog & R2 Delivery:** Categories, bilingual + phonetic search, SEO static pages (`/forms/<slug>`), versioned R2 PDF caching.
4. **Phase 4 — Browser Gujarati PDF Engine:** `pdf-lib` + `fontkit` + Noto Sans Gujarati + Canvas verification for rotated/scanned pages and complex Gujarati conjuncts (`જોડાક્ષર`).
5. **Phase 5 — Admin Visual Mapper Studio:** Drag-and-drop mapper with page rotation/size detection, font/alignment controls, multi-page mirrors, random-fill preview, publish & version history.
6. **Phase 6 — Local `IndexedDB` User Library:** Profiles, photos, drafts, created PDFs list, optional AES-GCM local lock, clear-data & encrypted backup export/import, `/privacy` page.
7. **Phase 7 — Utilities Hub (`/tools`) + Android TWA:** Client-side PDF/photo/land/daily tools + Bubblewrap TWA APK/AAB packaging.
8. **Phase 8 — Controlled Scale Rollout:** Migrate & QA our **28 calibrated official forms** first -> expand to **100** -> **500** -> **1,000+**.

---

## 9. Reference Design System, Color Theme & Page UI Specification (REA-Verified)

Extracted directly from `https://gujaratforms.com/` (`capture_browser_scenario` + production CSS & DOM) so our platform preserves the exact visual identity while adapting auth/storage behavior to client requirements.

### 9.1 Exact Color Palette & CSS Custom Tokens
| Token / Role | Exact Value | Usage Observed in Reference DOM/CSS |
|---|---|---|
| **Primary Brand Blue** (`--color-brand-blue`) | **`#0f4ba1`** *(PWA `theme-color`: `#0f4ea3`)* | Hero H1 heading, dashed process card borders, counter numbers (`text-brand-blue`), CTA card (`bg-brand-blue`), hover wipe layer, translucent tints (`#0f4ba10d` / `5%`, `#0f4ba11a` / `10%`, `#0f4ba133` / `20%`) |
| **Primary Brand Orange** (`--color-brand-orange`) | **`#ff6200`** *(hover: Tailwind `orange-600`)* | Primary CTA buttons (`Register`, `Load More`, `Contact Us`, `Install`), quick filter pills (`Most Downloaded`, `Trending`, `Upcoming Forms`), search icon hover, rotating footer circle text |
| **Warm Peach Table Header & Dividers** | **`#ffad7a`** (border/bg) + **`#572905`** (header text) | Table header row (`bg-[#ffad7a] text-[#572905]`), card outer border (`border-[#ffad7a]`), horizontal row dividers (`divide-[#ffad7a]`), row hover (`hover:bg-orange-50/50`) |
| **Action Green (`Create PDF`)** | Tailwind **`green-600`** / **`border-green-700`** | Table row `"Create PDF"` (mobile `"PDF"`) button (`border-2 border-green-700 bg-green-600 hover:bg-green-700 shadow-green-200`) |
| **Dark Navy Footer** (`--color-footer`) | **`#00244d`** | Curved top footer (`bg-footer` + wavy `footer.svg` background, white text `#ffffff`, orange rotating seal) |
| **Light App Canvas & Surfaces** | **`#f8f9fa`** (`--color-app-bg`), `#ffffff`, `#f9f9f980` | Alternating light neutral page sections; `#292626` primary dark section headings; `#f3f3f3` large uppercase ghost watermarks |
| **Auth Split Accent Gradient** | **`from-blue-500 to-blue-900`** + **`border-l-blue-600`** | Curved gradient panel on `/login` & `/register`; 3px blue left border accent on pill inputs (`border-l-3 border-l-blue-600`) |

### 9.2 Typography & Iconography
- **English / UI Display Font:** `Exo` (`--font-exo`), bold/extrabold weights (`600–800`) for H1/H2/buttons.
- **Gujarati UI & Rendering Font:** `Noto Serif Gujarati` (observed `/fonts/NotoSerifGujarati-Regular.woff2`) / `Noto Sans Gujarati` (`--font-sans`) for crisp Gujarati headings, labels, descriptions, and search input placeholders.
- **Icons:** **Lucide Icons** (`search`, `trending-up`, `flame`, `calendar-clock`, `file-down`, `phone`, `key`, `user-key`, `download`, `arrow-right`).

### 9.3 Signature UI Components & Layout Patterns
1. **Sticky Top Navbar (`bg-white fixed top-0`):**
   - Left: Brand SVG logo (`logo.svg`).
   - Center links: `Home` (`/`), `Forms` (`/all-forms`), `Tools` (`/tools`), `About` (`/about`), `Contact Us` (`/contact-us`), `My PDFs` (`/my-pdfs` — local IndexedDB vault). *(Non-form reference modules like `Khedut Bajar` / `Plot 360°` / `Learning` omitted unless specifically requested by client.)*
   - Right Auth Actions: `Login` pill + signature **skew-wipe `Register` button** (`bg-brand-orange` base with `skew-x-45 bg-brand-blue` animated sweep on hover). Mobile hamburger slide drawer (`lg:hidden`).
2. **Hero Banner (`/`):**
   - Two-sided or centered layout with decorative form/PDF illustrations (`hero-easy-form-Right`, `hero-pdf-downloads`).
   - H1 (`text-brand-blue`, `font-extrabold`): `ફોર્મ ભરો. તૈયાર PDF મેળવો.`
   - Subtitle (`text-slate-600`): `રોજિંદા કામ માટે તમારું જરૂરી ફોર્મ પસંદ કરો, વિગતો ભરો અને તરત તૈયાર PDF મેળવો.`
3. **Interactive Forms Directory & Search (`#forms`):**
   - **Search Bar:** Rounded pill box (`min-h-12 max-w-125 rounded-xl border border-slate-300 bg-white shadow-sm`) with animated Gujarati typewriter placeholder hints + Lucide search icon.
   - **Quick Filter Tabs:** Horizontal button group (`Most Downloaded`, `Trending`, `Upcoming Forms`) using `bg-brand-orange shadow-orange-200 hover:bg-orange-600` (mobile-responsive compact labels), plus category filter chips for 1,000+ form scaling.
   - **Peach-Framed Forms Table:** `rounded-2xl border border-[#ffad7a] bg-white shadow-xl` with warm header (`bg-[#ffad7a] text-[#572905]` — columns `Title`, `Description` hidden on `<sm`, centered `Action`), ribbon `"New"` (`bg-orange-600`) / `"TRENDING"` row badges, green `"Create PDF"` CTA button (`PDF` on mobile), and `"Load More"` skew-wipe button (`bg-brand-orange` -> `bg-brand-blue`).
4. **Section Headers with Ghost Watermark:**
   - Centered uppercase background watermark (`text-[#f3f3f3] font-extrabold text-[26px] md:text-[50px] lg:text-[70px]`) overlaid with sharp dark heading (`text-[#292626] font-bold`). Used across *About Us*, *Our Process*, and *User Feedback*.
5. **Counters Band, 3-Step Dashed Cards & Blue CTA Card:**
   - **Counters Strip:** Subtle pattern background (`counterbackSvgFile`) with `bg-white/40` overlay showing 3 metrics (`PDFs Generated`, `Registered Users`, `Available Forms`) in `text-4xl font-extrabold text-brand-blue`.
   - **Process Cards (`#f9f9f980` band):** 3-column grid of dashed cards (`rounded-2xl border border-dashed border-brand-blue shadow-xl`) with floating top icon badge (`1 Register/Login` -> `2 Select & Fill Form` -> `3 Generate & Download PDF`).
   - **Testimonials Carousel (`Swiper`) & Pre-Footer CTA (`bg-brand-blue rounded-2xl`):** Floating subtle circle/dot SVG decorations + `"Ready to work together?"` + `Contact Us` button.
6. **Curved Navy Footer (`#00244d`) & PWA Install Prompt:**
   - Rotating circular orange SVG stamp (`animate-rotateSlow`, `* WWW.<DOMAIN>`) above `"સરળ | સુરક્ષિત | વિશ્વસનીય"`, Useful Links, Legal/Privacy (`/privacy-policy`, `/terms-conditions`, `/disclaimer`), and Contact info.
   - Floating bottom PWA prompt card (`"Install Gujarat Forms"` + orange `"Install"` + `"Later"` dismiss).

### 9.4 Page-Level UI Adaptations (Auth, Tools & Local Vault)
- **Login & Register (`/login`, `/register`):**
  - Match the reference **50/50 Split Card**: Form side with **pill inputs + 3px left blue border (`border-l-3 border-l-blue-600`) + vertical blue divider**, paired with the **blue gradient (`from-blue-500 to-blue-900`) asymmetric semicircle (`rounded-tl-[500px] rounded-bl-[500px]`) panel** containing Gujarati welcome text and mode-switch button.
  - **Field Differences (Client Spec Override):** `/register` collects **Full Name + Mobile Number (10 digits) + Password + Confirm Password + Turnstile** (NO OTP flow); `/login` uses **Mobile Number + Password**; `/forgot-password` displays an **Admin Reset Only** help card with Admin contact link rather than SMS OTP.
- **Utilities Hub (`/tools`):**
  - Preserve the reference 4-category tab + search + FAQ layout (`PDF Tools [6]`, `Photo Tools [5]`, `Land & Property Calculators [4]`, `Daily Utilities [4]`, `Most Used [4]`) running **100% client-side**. Remove/omit any signature-drawing widget in accordance with our **Zero Signature Field** standard; focus photo tools on **Passport Photo Maker, Image Resize/KB Compress, Crop, and Document Clean-Up**.
- **Form Filler & Local Vault (`/forms/<slug>/fill`, `/my-pdfs`):**
  - Multi-step clean card wizard matching `brand-blue` / `brand-orange` palette, one-click **"Fill from Saved Profile"** (`IndexedDB`), conditional **Passport Photo Upload** *(only when `has_photo_box = true`)*, instant **in-browser `pdf.js` preview**, and local save to **My Created PDFs (`IndexedDB`)** with explicit local-storage notice and Encrypted JSON Backup Export/Import.
