import base64
import io
import os
import re
import shutil
import subprocess
import tempfile
import uuid
from typing import Dict, List, Optional

from docxtpl import DocxTemplate, InlineImage
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, RGBColor
from fastapi import FastAPI, Header, HTTPException, Response
from PIL import Image
from pydantic import BaseModel, Field
from pypdf import PdfReader

app = FastAPI(title="Court Forms DOCX-to-PDF Renderer", version="1.0.0")

RENDERER_SECRET = os.environ.get("RENDERER_API_SECRET", "").strip()
SOFFICE_BIN = os.environ.get("SOFFICE_BIN", "soffice")
CHROME_BIN = os.environ.get("CHROME_BIN", "chromium")
RENDER_TIMEOUT_SEC = int(os.environ.get("RENDER_TIMEOUT_SEC", "45"))


class RenderDocxRequest(BaseModel):
    slug: str = "form"
    templateBase64: str
    values: Dict[str, str] = Field(default_factory=dict)
    checkboxKeys: List[str] = Field(default_factory=list)
    photoDataUrl: Optional[str] = None
    photoBoxWidthMm: float = 25.0
    photoBoxHeightMm: float = 31.0


class RenderHtmlRequest(BaseModel):
    slug: str = "form"
    html: str


def _verify_auth(authorization: Optional[str]) -> None:
    if not RENDERER_SECRET:
        return
    token = ""
    if authorization and authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
    if token != RENDERER_SECRET:
        raise HTTPException(status_code=401, detail="Unauthorized renderer request")


def _prepare_context(
    doc: DocxTemplate,
    values: Dict[str, str],
    checkbox_keys: List[str],
    photo_data_url: Optional[str],
    photo_w_mm: float,
    photo_h_mm: float,
    work_dir: str,
) -> Dict[str, object]:
    ctx: Dict[str, object] = {}
    cb_set = set(checkbox_keys or [])

    for k, raw in (values or {}).items():
        val = "" if raw is None else str(raw).strip()
        if k in cb_set:
            checked = val.lower() in ("true", "1", "yes", "checked", "on")
            ctx[k] = "☑" if checked else "☐"
        else:
            # Keep empty optional blanks clean while preserving Jinja autoescape in docxtpl
            ctx[k] = val

    # Ensure every declared checkbox not present in values renders unchecked box
    for ck in cb_set:
        if ck not in ctx:
            ctx[ck] = "☐"

    if photo_data_url and "," in photo_data_url:
        try:
            _, b64 = photo_data_url.split(",", 1)
            raw_bytes = base64.b64decode(b64)
            img = Image.open(io.BytesIO(raw_bytes)).convert("RGB")
            photo_path = os.path.join(work_dir, "photo.jpg")
            img.save(photo_path, format="JPEG", quality=92)
            inline = InlineImage(doc, photo_path, width=Mm(photo_w_mm), height=Mm(photo_h_mm))
            ctx["applicant_photo"] = inline
            ctx["photo"] = inline
        except Exception as exc:
            raise HTTPException(status_code=400, detail=f"Invalid photoDataUrl: {exc}") from exc
    else:
        ctx.setdefault("applicant_photo", "")
        ctx.setdefault("photo", "")

    # Synthesize combined full_postal_address for templates that use it when omitted by client
    if not ctx.get("full_postal_address"):
        parts = [
            ctx.get("address_building", ""),
            ctx.get("address_street", ""),
            " ".join(x for x in [ctx.get("address_local_body", ""), ctx.get("address_town_city", "")] if x).strip(),
            ctx.get("address_taluka", ""),
            ctx.get("address_district", ""),
            f"PIN: {ctx['pin_code']}" if ctx.get("pin_code") else "",
        ]
        joined = ", ".join(str(p).strip() for p in parts if str(p).strip())
        if joined:
            ctx["full_postal_address"] = joined

    return ctx


_FILLED_DATE_RE = re.compile(r"\b\d{1,2}/\d{1,2}/\d{2,4}\b")
_RAW_DATE_SKEL_RE = re.compile(
    r"(?:\b00\s*/\s*00\s*/\s*(?:20|00)[_\d]*|__\s*/\s*__\s*/\s*(?:20)?[_\d]*|\bDD\s*/\s*MM\s*/\s*YYYY\b)",
    re.IGNORECASE,
)


def _enforce_placeholder_answer_styling_file(tpl_path: str) -> None:
    """Guarantee every {{placeholder}} run (even admin-uploaded) renders pure-black Bold + Complex-Script Bold (w:bCs) before DocxTemplate parses the archive."""
    docx_obj = Document(tpl_path)

    def walk_paras(container) -> List[object]:
        out = list(getattr(container, "paragraphs", []))
        for tbl in getattr(container, "tables", []):
            for row in tbl.rows:
                for cell in row.cells:
                    out.extend(walk_paras(cell))
        return out

    all_paras = walk_paras(docx_obj)
    for sec in getattr(docx_obj, "sections", []):
        for hf in (sec.header, sec.footer):
            if hf is not None:
                all_paras.extend(walk_paras(hf))

    changed = False
    for p in all_paras:
        if "{{" not in (p.text or ""):
            continue
        in_token = False
        for r in p.runs:
            txt = r.text or ""
            touches_token = "{{" in txt or "}}" in txt or in_token
            if "{{" in txt and "}}" not in txt[txt.rfind("{{"):]:
                in_token = True
            elif "}}" in txt:
                in_token = False
            if touches_token and not ("applicant_photo" in txt or "photo}}" in txt):
                r.bold = True
                r.font.color.rgb = RGBColor(0, 0, 0)
                rPr = r._element.get_or_add_rPr()
                if rPr.find(qn("w:bCs")) is None:
                    rPr.append(OxmlElement("w:bCs"))
                rFonts = rPr.find(qn("w:rFonts"))
                if rFonts is None:
                    rFonts = OxmlElement("w:rFonts")
                    rPr.insert(0, rFonts)
                rFonts.set(qn("w:cs"), "Noto Serif Gujarati")
                changed = True
    if changed:
        docx_obj.save(tpl_path)


def _strip_redundant_date_skeletons_file(docx_path: str) -> None:
    docx_obj = Document(docx_path)
    all_paras = list(docx_obj.paragraphs)
    for tbl in docx_obj.tables:
        for row in tbl.rows:
            for cell in row.cells:
                all_paras.extend(cell.paragraphs)
    changed = False
    for p in all_paras:
        txt = p.text or ""
        if _FILLED_DATE_RE.search(txt) and _RAW_DATE_SKEL_RE.search(txt):
            for r in p.runs:
                if r.text and _RAW_DATE_SKEL_RE.search(r.text):
                    r.text = _RAW_DATE_SKEL_RE.sub("", r.text).strip()
                    changed = True
    if changed:
        docx_obj.save(docx_path)


def _convert_docx_to_pdf(docx_path: str, out_dir: str) -> bytes:
    profile_dir = os.path.join(out_dir, "lo_profile")
    os.makedirs(profile_dir, exist_ok=True)
    cmd = [
        SOFFICE_BIN,
        "--headless",
        "--norestore",
        "--invisible",
        f"-env:UserInstallation=file://{profile_dir}",
        "--convert-to",
        "pdf",
        "--outdir",
        out_dir,
        docx_path,
    ]
    env = os.environ.copy()
    env["HOME"] = out_dir
    proc = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=RENDER_TIMEOUT_SEC)
    if proc.returncode != 0:
        raise RuntimeError(f"LibreOffice conversion failed ({proc.returncode}): {proc.stderr or proc.stdout}")

    base = os.path.splitext(os.path.basename(docx_path))[0]
    pdf_path = os.path.join(out_dir, f"{base}.pdf")
    if not os.path.exists(pdf_path):
        raise RuntimeError("LibreOffice succeeded but PDF output was not created")

    with open(pdf_path, "rb") as f:
        return f.read()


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
        f"--user-data-dir={profile_dir}",
        "--no-pdf-header-footer",
        f"--print-to-pdf={pdf_path}",
        f"file:///{html_path.replace(os.sep, '/')}",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=RENDER_TIMEOUT_SEC)
    if proc.returncode != 0 or not os.path.exists(pdf_path):
        raise RuntimeError(f"Chromium HTML-to-PDF failed ({proc.returncode}): {proc.stderr or proc.stdout}")
    with open(pdf_path, "rb") as f:
        return f.read()


@app.get("/health")
def health():
    soffice_path = shutil.which(SOFFICE_BIN)
    chrome_path = _find_chrome_bin()
    return {
        "ok": True,
        "service": "court-forms-pdf-renderer",
        "libreoffice_found": bool(soffice_path),
        "libreoffice_path": soffice_path,
        "chromium_found": bool(chrome_path),
        "chromium_path": chrome_path,
    }


@app.post("/render-html-pdf")
def render_html_pdf(req: RenderHtmlRequest, authorization: Optional[str] = Header(default=None)):
    _verify_auth(authorization)
    if not req.html or "<html" not in req.html.lower():
        raise HTTPException(status_code=400, detail="Valid HTML document is required")

    work_dir = tempfile.mkdtemp(prefix=f"cf_html_{uuid.uuid4().hex[:8]}_")
    try:
        pdf_bytes = _convert_html_to_pdf(req.html, work_dir)
        if not pdf_bytes.startswith(b"%PDF-"):
            raise RuntimeError("Renderer did not produce valid %PDF- output")
        page_count = 1
        try:
            page_count = len(PdfReader(io.BytesIO(pdf_bytes)).pages)
        except Exception:
            pass
        safe_slug = re.sub(r"[^a-z0-9-]", "-", req.slug.lower()).strip("-") or "form"
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{safe_slug}-filled.pdf"',
                "X-Page-Count": str(page_count),
                "Cache-Control": "no-store",
            },
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"HTML render failed: {exc}") from exc
    finally:
        shutil.rmtree(work_dir, ignore_errors=True)


@app.post("/render-docx-pdf")
def render_docx_pdf(req: RenderDocxRequest, authorization: Optional[str] = Header(default=None)):
    _verify_auth(authorization)

    try:
        tpl_bytes = base64.b64decode(req.templateBase64, validate=True)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid base64 template") from exc

    work_dir = tempfile.mkdtemp(prefix=f"cf_docx_{uuid.uuid4().hex[:8]}_")
    try:
        tpl_path = os.path.join(work_dir, "template.docx")
        filled_docx_path = os.path.join(work_dir, "filled.docx")
        with open(tpl_path, "wb") as f:
            f.write(tpl_bytes)

        _enforce_placeholder_answer_styling_file(tpl_path)
        doc = DocxTemplate(tpl_path)
        ctx = _prepare_context(
            doc=doc,
            values=req.values,
            checkbox_keys=req.checkboxKeys,
            photo_data_url=req.photoDataUrl,
            photo_w_mm=req.photoBoxWidthMm,
            photo_h_mm=req.photoBoxHeightMm,
            work_dir=work_dir,
        )
        # Render with Jinja autoescape so user XML characters (&, <, >) never break document.xml
        doc.render(ctx, autoescape=True)
        doc.save(filled_docx_path)
        # Clean redundant raw date skeletons (00/00/20__, __/__/20__) next to already-filled dates
        _strip_redundant_date_skeletons_file(filled_docx_path)

        pdf_bytes = _convert_docx_to_pdf(filled_docx_path, work_dir)
        if not pdf_bytes.startswith(b"%PDF-"):
            raise RuntimeError("Renderer did not produce valid %PDF- output")

        page_count = 1
        try:
            page_count = len(PdfReader(io.BytesIO(pdf_bytes)).pages)
        except Exception:
            pass

        safe_slug = re.sub(r"[^a-z0-9-]", "-", req.slug.lower()).strip("-") or "form"
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="{safe_slug}-filled.pdf"',
                "X-Page-Count": str(page_count),
                "Cache-Control": "no-store",
            },
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"DOCX render failed: {exc}") from exc
    finally:
        # Enforce zero data retention on disk
        shutil.rmtree(work_dir, ignore_errors=True)
