# Gujarat Forms Assistant — Native Android APK & FastAPI Backend

A clean-room, native Android (Kotlin + Jetpack Compose + Material 3) application and FastAPI headless backend for browsing, searching, auto-filling, and generating print-ready bilingual (English + ગુજરાતી) form PDFs offline, plus 18 on-device PDF, image, land, and calculator utilities.

---

## Direct APK Download (For Clients)

- **Download Latest Release APK:** https://github.com/Malaviya24/Form-pdf/releases/latest
- Open the Releases page above, tap the `.apk` file under **Assets**, and install on any Android 7.0+ phone (~`7.87 MB`, works 100% offline with all 28 official Gujarat Govt blank PDFs included).

---

## Project Structure

- `backend/` — Python FastAPI + SQLAlchemy + SQLite headless API, blank PDF template generator (`reportlab`), seed script, and `pytest` suite.
- `android/` — Native Kotlin + Jetpack Compose Android app (`com.example.gujaratforms`, no WebView/website wrapper) with offline SQLite + FTS4 catalog, applicant profiles, draft auto-save, Gujarati-safe `StaticLayout` + `PdfRenderer` / `PdfDocument` PDF engine, and 18 native tools.
- `SPEC.md`, `MOBILE_BACKEND_SPEC.md`, `INTERNAL_WORKFLOW_ARCHITECTURE.md` — Architecture and design documentation.

---

## 1. Running the Backend API

```powershell
cd "e:\Paid Project\backend"
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

- Health check: `http://localhost:8000/health`
- API docs (Swagger): `http://localhost:8000/docs`
- Server-side PDF filling endpoint: `POST /api/v1/forms/{id}/fill`
- Calibrate coordinates on any official Government PDF:

```powershell
cd "e:\Paid Project\backend"
.\.venv\Scripts\python.exe tools\calibrate_pdf_grid.py path\to\official_form.pdf
```

- Emulator URL inside the Android app Settings: `http://10.0.2.2:8000`
- Physical phone URL (on same Wi-Fi): `http://<YOUR_PC_LAN_IP>:8000`
- Run backend tests:

```powershell
cd "e:\Paid Project\backend"
.\.venv\Scripts\python.exe -m pytest -v
```

---

## 2. Building the Android APK

Ensure `JAVA_HOME` points to JDK 17 (`C:\Program Files\Java\jdk-17`) and `sdk.dir` in `android/local.properties` points to your Android SDK (`C:\Users\malav\AppData\Local\Android\Sdk`):

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
cd "e:\Paid Project\android"
gradle testDebugUnitTest assembleDebug --no-daemon
```

Generated APK path:
`e:\Paid Project\android\app\build\outputs\apk\debug\app-debug.apk`
