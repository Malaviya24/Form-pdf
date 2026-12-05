# Internal Architecture: Bilingual System, Form Discovery & In-App Form Filling

This document defines **how the app works internally** before any code is scaffolded:
1. **Bilingual System (English + Gujarati) controlled from Settings**
2. **How Forms & Official Links Are Sourced, Indexed, and Found**
3. **How In-App Form Filling Works Internally (Data → Native UI → Filled PDF)**

---

## 1. Bilingual Architecture (English + Gujarati via Settings)

### User Experience
- User opens **Settings → Language / ભાષા** and switches between **English** and **ગુજરાતી (Gujarati)** at any time without restarting the app or losing open drafts.

### Internal Implementation (Android + Backend)
1. **Static UI Strings (App Shell):**
   - Store all app chrome strings (tabs, buttons, errors, settings, tool labels) in Android `res/values/strings.xml` (English) and `res/values-gu/strings.xml` (Gujarati).
   - Apply language instantly at runtime using `AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags("gu" | "en"))` (persisted automatically on Android 13+ and via `DataStore` / AppCompat on Android 7–12).
2. **Dynamic Content from Backend (Categories, Forms, Fields, Checklists):**
   - Every content record in the backend and local **Room** database stores **both languages** side-by-side (`title_en` + `title_gu`, `label_en` + `label_gu`, `instructions_en` + `instructions_gu`).
   - Why store both locally instead of fetching one language? Switching language in Settings becomes **instant and 100% offline**—no network re-fetch needed.
3. **Form Output Language vs. App UI Language:**
   - Separate **"App UI Language"** (English/Gujarati) from **"PDF Output Language"** (determined by the form template itself, e.g. Gujarati-only government form, English form, or bilingual template) so users can read instructions in English while filling a Gujarati PDF, or vice versa.
   - Support **Gujarati Unicode Keyboard & Input** cleanly, plus optional phonetic/transliteration search helpers.

---

## 2. How Forms & Links Are Found, Curated, and Indexed

### A. Backend Sourcing & Linking Workflow (How Forms Enter the System)
Because our app is an independent utility (not an official government server), forms follow a structured **curated catalog** model:

1. **Form Record Anatomy:**
   - **Blank PDF Template (`template.pdf`):** Clean official/standard PDF hosted in our backend file storage (and cached offline on the user's phone).
   - **Official Portal Reference Link (`official_portal_url`):** Verified link to the official government portal (e.g., Digital Gujarat / Parivahan / e-Dhara / district `.nic.in` page) where final online submission or verification happens, plus `department_name`, `circular_ref`, and `last_verified_at`.
   - **Submission Mode (`submission_type`):**
     - `offline_print` — Fill & print PDF, attach documents, submit at Mamlatdar / Talati / Jan Seva Kendra.
     - `online_assisted` — Prepare data/PDF/compressed photo in-app, then tap **"Open Official Portal"** (`CustomTabsIntent`) to submit on the official site.
     - `both` — Can be submitted either offline or online.
2. **Admin Curation Flow:**
   - Admin collects public/standard form formats -> verifies latest version -> uploads `template.pdf` + `official_portal_url` + English/Gujarati metadata + field coordinates -> publishes `version + 1`.
   - Android app runs delta sync (`GET /api/v1/sync?since=...`) and updates Room silently.

### B. In-App Form Discovery (How Users Find the Right Form Fast)
1. **Tri-Lingual / Phonetic Local Search (Room FTS4):**
   - Index each form with:
     - `title_en` (e.g., `"Income Certificate"`)
     - `title_gu` (e.g., `"આવકનો દાખલો"`)
     - `search_aliases` (e.g., `"aavak, avak, dakhlo, income, 7/12, ration"`)
   - Users typing `"aavak"` in English letters immediately find **"આવકનો દાખલો (Income Certificate)"** even offline.
2. **Department & Life-Event Categories:**
   - Revenue & Certificates (Income, Domicile, Caste, Non-Creamy Layer, EWS)
   - Land & Revenue Records (e-Dhara, 7/12, Mutation/Varasai, Partition)
   - Ration Card & Civil Supplies (New Card, Add/Remove Name, Form 2–9)
   - Transport / RTO, Affidavits & Self-Declarations, RTI, Welfare Schemes.
3. **Guided Form Detail Screen:**
   - Before filling, user sees:
     - **Required Documents Checklist** (interactive checkboxes so user can verify they have Aadhaar, Ration Card, Electricity Bill, etc.)
     - **Where to Submit** (Offline office vs. Official Portal link button)
     - **Actions:** `Fill Form in App` | `View Blank PDF` | `Download Offline` | `Share`.

---

## 3. How In-App Form Filling Works Internally

To make in-app filling reliable for **every** kind of form, the app uses a **Unified Form Engine** with two rendering modes:

```text
[Backend Form Schema + template.pdf]
              │
              ▼  (Synced & cached in Room + filesDir)
[Native Compose FormFillerScreen]  ◄── Auto-fills from [Saved User Profile]
              │
              ▼  (Auto-saves every change to Room `form_drafts`)
[On-Device PDF Generation Engine]
   ├── Mode A: Coordinate PDF Overlay  (Fixed-layout official PDFs)
   └── Mode B: Dynamic Flow Template   (Reflowable affidavits / letters)
              │
              ▼
[Output Filled PDF (filesDir/generated/)] ──► Preview / Print / Share
```

### Step 1: Reusable Applicant Profiles (Zero Repetitive Typing)
- Inside Room (`applicant_profiles` table), users can save 1 or more family profiles:
  - Full Name (EN & GU), Father/Husband Name, DOB, Gender, Mobile, Email, Aadhaar (optional/local-only), Address, Village/City, Taluka, District, PIN Code, Saved Passport Photo, Saved Signature PNG.
- When opening any form, tapping **"Auto-Fill from Profile"** maps standard `profile_binding` keys (e.g. `applicant.full_name`, `applicant.district`, `applicant.pin`) directly into the form fields.

### Step 2: Native Form Rendering (`FormField` Schema)
The backend sends a declarative JSON array of sections and fields for each fillable form:

```json
{
  "render_mode": "pdf_overlay",
  "page_size": "A4",
  "sections": [
    {
      "id": "applicant_info",
      "title_en": "Applicant Details",
      "title_gu": "અરજદારની વિગતો",
      "fields": [
        {
          "key": "full_name",
          "type": "text",
          "label_en": "Full Name",
          "label_gu": "પૂરું નામ",
          "required": true,
          "profile_binding": "applicant.full_name",
          "placement": {
            "page": 0,
            "x_pct": 0.28,
            "y_pct": 0.215,
            "w_pct": 0.62,
            "h_pct": 0.032,
            "font_size_pt": 11,
            "align": "left"
          }
        },
        {
          "key": "gender",
          "type": "radio_check",
          "label_en": "Gender",
          "label_gu": "જાતિ",
          "options": [
            { "value": "M", "label_en": "Male", "label_gu": "પુરુષ", "x_pct": 0.30, "y_pct": 0.26 },
            { "value": "F", "label_en": "Female", "label_gu": "સ્ત્રી", "x_pct": 0.45, "y_pct": 0.26 }
          ]
        },
        {
          "key": "applicant_photo",
          "type": "image",
          "label_en": "Passport Photo",
          "label_gu": "પાસપોર્ટ ફોટો",
          "placement": { "page": 0, "x_pct": 0.78, "y_pct": 0.10, "w_pct": 0.14, "h_pct": 0.12 }
        },
        {
          "key": "applicant_signature",
          "type": "signature",
          "label_en": "Signature",
          "label_gu": "સહી",
          "placement": { "page": 1, "x_pct": 0.68, "y_pct": 0.82, "w_pct": 0.22, "h_pct": 0.06 }
        }
      ]
    }
  ]
}
```

> **Why normalized percentages (`x_pct`, `y_pct`, `w_pct`, `h_pct` in `0.0..1.0`)?**
> Different PDF templates have different page dimensions (A4, Legal, scanned DPI). Using normalized `0..1` coordinates relative to page width/height guarantees exact alignment regardless of screen size or PDF DPI.

### Step 3: Draft Persistence (Local Room DB)
- Table `form_drafts`: `draft_id`, `form_id`, `profile_id`, `form_title`, `values_json`, `attachments_json` (local photo/signature paths), `status` (`in_progress` | `completed`), `generated_pdf_path`, `updated_at`.
- Every field edit saves automatically to Room so phone calls, app closes, or language toggles never lose user data.

### Step 4: On-Device PDF Generation Engine (Critical Gujarati Shaping Design)
A common bug in naive Android PDF generators is **broken Gujarati ligatures/matras** (conjuncts like `ક્ષ`, `જ્ઞ`, `શ્રી`, `ર્` rendering out of order when drawn with raw PDF font streams).

**Our Bulletproof Rendering Pipeline on Android:**
1. **Mode A (`pdf_overlay` — Exact Official PDFs):**
   - Open `template.pdf` with Android `PdfRenderer` and render each page to a high-DPI offscreen `Bitmap` (e.g., `2480 x 3508` for A4 at ~300 DPI) **OR** load vector PDF + overlay layer.
   - Draw an **Android `Canvas` overlay** on top of each page using `TextPaint` + `StaticLayout` with bundled `NotoSansGujarati-Regular.ttf` / `NotoSans-Regular.ttf`:
     - Android's `Canvas` + `StaticLayout` uses **Skia + HarfBuzz**, which shapes **100% accurate Gujarati conjuncts, vowel signs, and mixed English+Gujarati text**, auto-wraps inside `(w_pct, h_pct)` bounds, and scales cleanly.
     - Draw radio/checkbox `✓` marks, cropped passport photos, and finger-drawn transparent PNG signatures at their exact `(x_pct, y_pct)` boxes.
   - Write each composited page into `android.graphics.pdf.PdfDocument` -> output crisp, universally compatible `filled_<slug>_<timestamp>.pdf`.
   - *(Optimization note: To keep file sizes small like 400 KB–1.5 MB instead of huge bitmaps, JPEG-compress page bitmaps cleanly at print quality or embed overlay vector canvases via PDFBox/PdfDocument.)*
2. **Mode B (`flow_template` — Reflowable Affidavits & Letters):**
   - For self-declarations, RTI letters, or affidavits without fixed PDF boxes, substitute placeholders (`{{full_name}}`, `{{address}}`, `{{date}}`) into structured Gujarati/English sections and paginate dynamically with `StaticLayout` directly into `android.graphics.pdf.PdfDocument` (pure vector text, tiny file size ~30 KB).

### Step 5: Preview, Print, Share & Official Submission Handoff
- After tapping **"Generate PDF"**, `PdfViewerScreen` opens immediately showing the filled document.
- User can:
  - **Edit Answers** (returns to draft without losing inputs)
  - **Save to Device Downloads** (`MediaStore` / Storage Access Framework)
  - **Print Directly** (Android `PrintManager` -> Wi-Fi / USB / Save as PDF)
  - **Share** (`FileProvider` -> WhatsApp / Email / Drive)
  - **Open Official Portal** (if `submission_type` is `online_assisted`, opens `official_portal_url` in Chrome Custom Tab).

---

## 4. Updated Database & API Additions Needed

To support this internal engine, the Phase 1 schema in `MOBILE_BACKEND_SPEC.md` expands with:
- **`forms` additions:** `official_portal_url`, `department_en`, `department_gu`, `submission_type` (`offline_print` | `online_assisted` | `both`), `render_mode` (`pdf_overlay` | `flow_template`), `search_aliases`, `last_verified_at`.
- **`form_fields` updates:** `placement_json` (normalized `x_pct`, `y_pct`, `w_pct`, `h_pct`, `font_size_pt`, `align`), `profile_binding`, `validation_regex`.
- **Android-only Room tables (not on server — stays private on user's phone):**
  - `applicant_profiles` (reusable personal info + photo/signature URIs)
  - `form_drafts` (offline draft JSON + generated PDF path)
  - `forms_fts` (Room FTS4 virtual table for instant offline English + Gujarati + phonetic search)

---

## 5. Ready for Phase 2 Confirmation

Once you confirm these final 4 details, I will scaffold the `/backend` and `/android` projects:
1. **App Name & Package ID:** e.g., `GujaratFormsAssistant` / `com.example.gujaratforms` (or your preferred name/ID).
2. **Android Stack:** `Kotlin + Jetpack Compose + Material 3 + Room + Retrofit` *(Recommended)* or `Flutter`?
3. **Backend Stack:** `Python FastAPI + SQLAlchemy + SQLite (dev) / PostgreSQL (prod)` *(Recommended)* or `Node.js`?
4. **Initial Sample Forms:** I will seed 4–5 realistic bilingual sample templates (including at least 1 coordinate-mapped fillable PDF template + 1 reflowable declaration template) so you can test the entire **Settings Language Switch → Bilingual Search → Profile Auto-Fill → On-Device Filled PDF Export** flow end-to-end.
