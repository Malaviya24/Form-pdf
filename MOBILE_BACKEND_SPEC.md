# Phase 1 Specification: Native Android APK + Backend (`MOBILE_BACKEND_SPEC.md`)

> **Clean-Room & Observation Note:**
> - **Directly observed in `Gujarat Forms.apk` (`SPEC.md`):** Package `org.chromium.webapk.a4bb2c4029397c93c_v2` is a Chrome WebAPK wrapper for `https://gujaratforms.com/` with start route `/?source=pwa`, shortcuts `/all-forms` (**All Forms**) and `/tools` (**Tools**), theme color `#0F4EA3`, background `#FFFFFF`, portrait orientation, and `POST_NOTIFICATIONS` permission.
> - **Directly observed via public web search:** `GujaratForms.com` is an independent third-party platform for accessing, previewing, filling out, printing, and downloading regional/government-style forms (Revenue certificates, E-Dhara land records, Ration card forms, affidavits/RTI, etc.) with document/print/form-filling utilities and optional user accounts/tiers.
> - **Observation Limitation:** Direct automated HTTP fetch to `gujaratforms.com` returned `HTTP 403 Forbidden`, and the browser subagent could not attach because Chrome remote debugging (`DevToolsActivePort`) is not active. Therefore, the exact live list of items inside `/tools` and `/all-forms` was not directly rendered; the screen map and tool specifications below combine the confirmed APK/search capabilities with a **recommended clean-room mobile + backend design** for your confirmation.

---

## 1. Mobile App Screen Map & Navigation

**No Website / No WebView:** Every screen below is native Android UI (Material 3).

### Top-Level Navigation (Bottom Navigation Bar — 4 Tabs)
1. **Home (`HomeScreen`)**
   - App header with search trigger, language toggle (e.g., English / ગુજરાતી if enabled), and sync status indicator.
   - Quick-access category chips (e.g., Revenue, Ration Card, Land/E-Dhara, Transport/RTO, Affidavits, Schemes).
   - **Popular Forms** horizontal/list section & **Recently Added / Updated Forms**.
   - Quick shortcuts to frequently used **Tools**.
2. **All Forms (`AllFormsScreen`)** *(also launchable via Android App Shortcut `shortcut_1`)*
   - Full paginated catalog of forms.
   - Filter bar: Category, Sub-category, Language (`English`, `Gujarati`, `Both`), and Offline-Available toggle.
   - Sort options: Popularity (download count), Recently Updated, Alphabetical.
3. **Tools (`ToolsScreen`)** *(also launchable via Android App Shortcut `shortcut_2`)*
   - Grid/list of native mobile utilities (PDF & document prep tools, calculators, lookup helpers — see Section 2).
4. **Saved / Downloads (`LibraryScreen`)**
   - Bookmarked forms, locally cached/downloaded PDFs (works 100% offline), and saved filled-form drafts.

### Secondary / Detail Screens
5. **Search (`SearchScreen`)**
   - Instant local Room search + remote API search with recent search history and tag chips.
6. **Form Detail (`FormDetailScreen`)**
   - Form title, category, description, required supporting documents checklist, official submission instructions/disclaimer, version/last-updated date, language badge.
   - Actions: **Preview PDF**, **Fill Form (if fillable)**, **Download for Offline**, **Bookmark**, **Share**.
7. **Native PDF Viewer (`PdfViewerScreen`)**
   - Built with Android `PdfRenderer` (or native PDF library): pinch-to-zoom, page counter, jump-to-page, Share/Print (`PrintManager`) actions.
8. **Dynamic Form Filler (`FormFillerScreen`)** *(if in-app form filling is selected)*
   - Native Compose form fields generated from the backend `form_fields` JSON schema (text, date picker, dropdown, radio, checkbox, photo/signature box).
   - Auto-saves draft locally in Room; generates a clean filled PDF ready to preview, print, or share.
9. **Settings (`SettingsScreen`)**
   - Theme (System / Light / Dark), App Language, Offline Cache management (clear cached PDFs), Manual Sync, Disclaimer & About.

---

## 2. Tools & On-Device vs. Server Workflows

Because the live `/tools` sub-page could not be directly opened, below is the recommended clean-room tool suite aligned with form-preparation workflows, split cleanly between **on-device** (fast, works offline) and **server-assisted**:

| Tool | Execution | Input | Processing Workflow | Output |
|---|---|---|---|---|
| **Image to PDF** | On-Device | Camera / Gallery images (`PickVisualMedia`) | Crop/rotate/reorder pages locally using Android `PdfDocument` | Saved/shareable PDF file |
| **PDF Merge / Split** | On-Device (or Server fallback) | 2+ local PDFs or page ranges | Merge/extract pages natively (e.g., `PdfBox-Android`) | Combined or split PDF |
| **PDF / Photo Compressor** | On-Device | Image or PDF + target size (e.g., <200 KB) | Downscale/re-encode JPEG quality iteratively on device | Compressed file ready for portal uploads |
| **Document / Passport Photo Cropper** | On-Device | Photo from gallery/camera | Aspect-ratio crop + DPI/KB resize | Print/upload-ready photo |
| **Auto-Fill Form Generator** | On-Device + Schema from Backend | User inputs + backend PDF template/field coordinates | Overlay text/checkboxes onto PDF template locally | Filled printable PDF |
| **Directory / Code Lookup** *(optional)* | Offline DB + Backend Sync | District / Taluka / PIN / Office name | Query synced SQLite/Room lookup tables | Office/PIN/code details |
| **Eligibility / Fee Calculators** *(optional)* | On-Device | Simple user inputs | Local rule evaluation (synced rules from backend `app_config` / `tools`) | Estimated eligibility / checklist |

---

## 3. Backend Architecture & Admin Workflow

### Purpose of the Backend
Instead of hosting a website for end users, the backend serves as a **headless mobile API + content management service**:
1. **Content & Form Management (Admin Workflow):**
   - Admin authenticates via JWT / API Key (`POST /api/admin/auth/login`).
   - Admin creates/updates categories, uploads PDF templates, attaches metadata (title, Gujarati/English labels, required documents checklist, optional fillable field JSON schema, tags), and bumps `version` / `updated_at`.
   - Uploaded PDFs are stored in file storage (local `./uploads` in dev, S3 / Cloudflare R2 in production) with SHA-256 checksums so the Android app only re-downloads changed files.
2. **Mobile Sync & Serving Workflow:**
   - Android app fetches `GET /api/sync?since=<timestamp>` or paginated `GET /api/forms`.
   - App stores metadata in local **Room** database for instant offline browsing and search.
   - When a user opens/downloads a form, the app downloads the PDF via `GET /api/forms/{id}/file`, records an analytics event (`POST /api/forms/{id}/events`), and caches the PDF in app-private storage (`filesDir/forms/`).

---

## 4. Database Schema & REST API Contract

### Database Tables (PostgreSQL / SQLite)

1. **`categories`**
   - `id` (PK, UUID/Int), `slug` (unique), `name_en`, `name_gu`, `icon_name`, `sort_order`, `is_active`, `updated_at`
2. **`forms`**
   - `id` (PK), `slug` (unique), `category_id` (FK -> `categories.id`), `title_en`, `title_gu`, `summary_en`, `summary_gu`, `required_docs_json` (JSON array), `instructions_en`, `instructions_gu`, `language` (`en` | `gu` | `both`), `is_fillable` (bool), `version` (int), `download_count` (int), `view_count` (int), `is_published` (bool), `created_at`, `updated_at`
3. **`form_files`**
   - `id` (PK), `form_id` (FK -> `forms.id`), `file_type` (`blank_pdf` | `sample_pdf` | `fillable_template`), `storage_key`, `file_name`, `mime_type`, `file_size_bytes`, `sha256_hash`, `page_count`, `created_at`
4. **`form_fields`** *(for fillable forms)*
   - `id` (PK), `form_id` (FK -> `forms.id`), `field_key`, `label_en`, `label_gu`, `field_type` (`text` | `date` | `select` | `checkbox`), `is_required`, `options_json`, `pdf_page`, `coord_x`, `coord_y`, `sort_order`
5. **`tags`** & **`form_tags`**
   - `tags`: `id`, `name`, `slug`
   - `form_tags`: `form_id`, `tag_id`
6. **`tools`**
   - `id` (PK), `slug` (unique), `title_en`, `title_gu`, `description_en`, `tool_type` (`on_device` | `server`), `config_json`, `is_enabled`, `sort_order`
7. **`app_config`**
   - `key` (PK), `value_json`, `updated_at` (e.g., `min_supported_app_version`, `feature_flags`, `disclaimer_text`)
8. **`admin_users`** *(for content management)*
   - `id` (PK), `email` (unique), `password_hash`, `role`, `created_at`

### Mobile-Optimized REST API Endpoints

- **`GET /api/v1/bootstrap`** — Returns `app_config`, active `categories`, and enabled `tools` in one startup request.
- **`GET /api/v1/forms?category=&q=&lang=&sort=popular|recent&page=1&limit=20`**
  ```json
  {
    "items": [
      {
        "id": 101,
        "slug": "income-certificate-application",
        "category_id": 1,
        "title_en": "Income Certificate Application",
        "title_gu": "આવકના દાખલા માટેની અરજી",
        "language": "both",
        "is_fillable": true,
        "version": 3,
        "download_count": 1420,
        "file": {
          "file_size_bytes": 184320,
          "sha256_hash": "e3b0c442...",
          "page_count": 2,
          "download_url": "/api/v1/forms/101/file"
        },
        "updated_at": "2026-12-01T10:00:00Z"
      }
    ],
    "page": 1,
    "limit": 20,
    "total": 45
  }
  ```
- **`GET /api/v1/forms/{id}`** — Full form details, `required_docs_json`, instructions, `tags`, and `form_fields` schema (if `is_fillable`).
- **`GET /api/v1/forms/{id}/file`** — Streams the PDF (supports `If-None-Match` / ETag via `sha256_hash` and `Range` headers).
- **`GET /api/v1/sync?since=2026-11-01T00:00:00Z`** — Delta sync returning created/updated/unpublished form IDs for Room cache updates.
- **`POST /api/v1/forms/{id}/events`** — Body: `{"event": "view" | "download"}` to increment counters atomically.
- **Admin Endpoints (`/api/v1/admin/...`, Bearer JWT protected):**
  - `POST /api/v1/admin/auth/login`
  - `POST /api/v1/admin/categories`, `PATCH /api/v1/admin/categories/{id}`
  - `POST /api/v1/admin/forms`, `PUT /api/v1/admin/forms/{id}`, `DELETE /api/v1/admin/forms/{id}`
  - `POST /api/v1/admin/forms/{id}/file` (multipart PDF upload + auto SHA-256 & page-count extraction)

---

## 5. Android Device Capabilities & Permissions

- **Minimum Permissions Only:**
  - `android.permission.INTERNET` & `ACCESS_NETWORK_STATE` (API sync & PDF download)
  - `android.permission.POST_NOTIFICATIONS` *(optional, Android 13+, only if you want new-form alerts)*
  - **No broad storage permissions needed:** Use app-private storage for cached PDFs, **Photo Picker** (`ActivityResultContracts.PickVisualMedia`) / Storage Access Framework (`CreateDocument` / `OpenDocument`) for user files, and `FileProvider` for sharing PDFs to WhatsApp/Email/Print.
- **Native PDF Rendering & Printing:**
  - Render pages natively via `android.graphics.pdf.PdfRenderer` (built into Android API 21+, zero extra APK bloat) + Android `PrintManager` for direct printing.
  - Use `PdfBox-Android` (or Android `PdfDocument`) if supporting PDF merge/split/fillable overlay generation.
- **UI & Branding:**
  - Material 3 theme using `#0F4EA3` primary / `#FFFFFF` surface (matching the reference palette cleanly, plus full Dark Mode support).
  - Adaptive launcher icon (`mipmap-anydpi-v26`) + **App Shortcuts** (`res/xml/shortcuts.xml`) for **All Forms** and **Tools** launching directly into those native Compose destinations via Intent extras/deep links.
- **Local Tooling Status Observed on This Machine:**
  - `python.exe` (`C:\Python314\python.exe`) and `java.exe` are installed.
  - `ANDROID_HOME`, `ANDROID_SDK_ROOT`, `adb`, `gradle`, and `flutter` were **not** detected on `PATH`. *(We will need Android SDK Command-Line Tools / Gradle Wrapper configured before Phase 2/5 can compile the `.apk` locally.)*

---

## 6. Gaps & Clarifications Needed Before Phase 2

Please confirm these decisions so I can scaffold Phase 2 cleanly:

1. **Tech Stack Confirmation (Recommended Defaults vs. Your Preference):**
   - **Android App:** `Kotlin + Jetpack Compose + Material 3 + Room + Retrofit/OkHttp + Hilt` *(Recommended)* — or **Flutter**?
   - **Backend & DB:** `Python (FastAPI) + SQLAlchemy + SQLite (dev) / PostgreSQL (prod)` *(Recommended—Python is already installed)* — or **Node.js (Express/NestJS)**?
2. **App Identity:**
   - What **App Name** and **Package ID** should we use (e.g., `FormsApp` / `com.example.formsapp`)?
3. **Form Workflow Scope:**
   - Should forms be **PDF View + Download + Print + Share**, or do you also want **in-app Fillable Forms** (user fills fields in native UI and exports a filled PDF)?
4. **Tools Scope:**
   - Should we include the core on-device PDF/document tools (**Image to PDF**, **PDF Merge/Split**, **PDF/Photo Compressor**), and are there any specific tools from `gujaratforms.com/tools` you want included? *(If you want me to inspect the exact live `/tools` page via Chrome first, enable Chrome remote debugging via `chrome://inspect/#remote-debugging` and let me know; otherwise we can proceed with this toolset.)*
5. **Users & Languages:**
   - Guest access without login *(recommended for fast UX)* + Admin API for managing forms, or user accounts/subscriptions?
   - Should the UI support **English + Gujarati** language switching?
