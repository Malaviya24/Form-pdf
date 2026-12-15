import glob
import hmac
import os
import re
import shutil
import subprocess
import tempfile
import uuid
from typing import Optional

from fastapi import FastAPI, Header, HTTPException, Response
from pydantic import BaseModel

app = FastAPI(title="Court Forms HTML-to-PDF Renderer", version="2.0.0")

RENDERER_SECRET = os.environ.get("RENDERER_API_SECRET", "").strip()
CHROME_BIN = os.environ.get("CHROME_BIN", "chromium")
RENDER_TIMEOUT_SEC = int(os.environ.get("RENDER_TIMEOUT_SEC", "40"))


class RenderHtmlRequest(BaseModel):
    slug: str = "form"
    html: str


def _find_chrome_bin() -> Optional[str]:
    for candidate in [
        CHROME_BIN,
        "chromium",
        "chromium-browser",
        "google-chrome",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    ]:
        found = shutil.which(candidate) or (candidate if os.path.isfile(candidate) else None)
        if found:
            return found
    return None


def _verify_auth(authorization: Optional[str]) -> None:
    if not RENDERER_SECRET:
        raise HTTPException(
            status_code=503,
            detail="RENDERER_API_SECRET is not configured on this Space",
        )
    token = ""
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
    if not token or not hmac.compare_digest(token, RENDERER_SECRET):
        raise HTTPException(status_code=401, detail="Unauthorized renderer request")


def _convert_html_to_pdf(html: str, out_dir: str) -> bytes:
    chrome = _find_chrome_bin()
    if not chrome:
        raise RuntimeError("Chromium binary not found")
    html_path = os.path.join(out_dir, "form.html")
    pdf_path = os.path.join(out_dir, "form.pdf")
    profile_dir = os.path.join(out_dir, "chrome_profile")
    os.makedirs(profile_dir, exist_ok=True)
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html)

    cmd = [
        chrome,
        "--headless=new",
        "--disable-gpu",
        "--no-sandbox",
        "--disable-dev-shm-usage",
        "--disable-background-networking",
        f"--user-data-dir={profile_dir}",
        "--no-pdf-header-footer",
        "--run-all-compositor-stages-before-draw",
        "--virtual-time-budget=2500",
        f"--print-to-pdf={pdf_path}",
        f"file:///{html_path.replace(os.sep, '/')}",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=RENDER_TIMEOUT_SEC)
    if proc.returncode != 0 or not os.path.exists(pdf_path):
        raise RuntimeError(f"Chromium PDF failed ({proc.returncode}): {(proc.stderr or proc.stdout or '')[:300]}")
    with open(pdf_path, "rb") as f:
        return f.read()


@app.get("/")
@app.get("/health")
def health():
    chrome_path = _find_chrome_bin()
    guj_fonts = sorted(glob.glob("/usr/share/fonts/**/*Gujarati*.ttf", recursive=True))
    return {
        "ok": bool(chrome_path),
        "service": "court-forms-hf-pdf",
        "chromium_found": bool(chrome_path),
        "chromium_path": chrome_path,
        "auth_configured": bool(RENDERER_SECRET),
        "gujarati_fonts_count": len(guj_fonts),
    }


@app.post("/render-html-pdf")
def render_html_pdf(req: RenderHtmlRequest, authorization: Optional[str] = Header(default=None)):
    _verify_auth(authorization)
    if not req.html or "<html" not in req.html.lower():
        raise HTTPException(status_code=400, detail="Valid HTML document is required")

    work_dir = tempfile.mkdtemp(prefix=f"cf_hf_{uuid.uuid4().hex[:8]}_")
    try:
        pdf_bytes = _convert_html_to_pdf(req.html, work_dir)
        if not pdf_bytes.startswith(b"%PDF-"):
            raise RuntimeError("Renderer did not produce valid %PDF- output")
        safe_slug = re.sub(r"[^a-z0-9-]", "-", (req.slug or "form").lower()).strip("-") or "form"
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{safe_slug}.pdf"',
                "Cache-Control": "no-store",
            },
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"HTML render failed: {exc}") from exc
    finally:
        # Zero retention: delete temp HTML, Chrome profile, and PDF immediately
        shutil.rmtree(work_dir, ignore_errors=True)
