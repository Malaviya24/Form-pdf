import base64
import glob
import html as html_lib
import io
import json
import os
import re
import shutil
import subprocess
import tempfile
import uuid
from typing import Any, Dict, List, Optional, Tuple

import fitz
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


class RenderOverlayRequest(BaseModel):
    slug: str = "form"
    blankPdfBase64: str
    fields: List[Dict[str, Any]] = Field(default_factory=list)
    values: Dict[str, str] = Field(default_factory=dict)
    checkboxKeys: List[str] = Field(default_factory=list)
    hasPhotoBox: bool = False
    photoDataUrl: Optional[str] = None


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


def _find_gujarati_bold_fonts() -> Tuple[Optional[str], Optional[str]]:
    """Locate bold Gujarati and Latin TTF/OTF fonts for crisp HarfBuzz vector shaping."""
    guj_candidates = [
        "/usr/share/fonts/truetype/noto/NotoSerifGujarati-Bold.ttf",
        "/usr/share/fonts/truetype/noto/NotoSansGujarati-Bold.ttf",
        r"C:\Windows\Fonts\NirmalaB.ttf",
    ]
    lat_candidates = [
        "/usr/share/fonts/truetype/noto/NotoSerif-Bold.ttf",
        "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
        r"C:\Windows\Fonts\timesbd.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
    ]
    for pattern in [
        "/usr/share/fonts/**/*Gujarati*Bold*.ttf",
        "/usr/share/fonts/**/*Gujarati*Bold*.otf",
        "/usr/share/fonts/**/*Gujarati*Medium*.ttf",
        "/usr/share/fonts/**/*Gujarati*.ttf",
        r"C:\Windows\Fonts\Nirmala*B*.ttf",
    ]:
        guj_candidates.extend(sorted(glob.glob(pattern, recursive=True)))
    for pattern in ["/usr/share/fonts/**/*Serif*Bold*.ttf", "/usr/share/fonts/**/*Sans*Bold*.ttf"]:
        lat_candidates.extend(sorted(glob.glob(pattern, recursive=True)))

    guj = next((p for p in guj_candidates if os.path.isfile(p)), None)
    lat = next((p for p in lat_candidates if os.path.isfile(p)), None)
    return guj, lat


def _format_display_value(field_type: str, raw_val: str) -> str:
    val = (raw_val or "").strip()
    if not val:
        return ""
    if field_type == "date" and re.match(r"^\d{4}-\d{2}-\d{2}$", val):
        y, m, d = val.split("-")
        return f"{d}/{m}/{y}"
    return val


def _parse_placements_list(field: Dict[str, Any]) -> List[Dict[str, Any]]:
    raw = field.get("placements_json") or "[]"
    try:
        arr = json.loads(raw) if isinstance(raw, str) else (raw or [])
    except Exception:
        return []
    out: List[Dict[str, Any]] = []
    if not isinstance(arr, list):
        return out
    for p in arr:
        if not isinstance(p, dict):
            continue
        out.append(p)
        extras = p.get("extra_placements")
        if isinstance(extras, list):
            for ep in extras:
                if isinstance(ep, dict):
                    merged = dict(p)
                    merged.update(ep)
                    merged.pop("extra_placements", None)
                    out.append(merged)
    return out


_DOT_WORD_RE = re.compile(r"(?:P{4,}|\.{4,}|_{4,}|-{4,}|…{2,})")
_OVERLAY_DATE_SKEL_RE = re.compile(
    r"(?:0{1,2}\s*/\s*0{1,2}\s*/\s*(?:20|૨૦)_{1,4}|_{2,4}\s*/\s*_{2,4}\s*/\s*(?:20|૨૦)?_{1,4}|DD\s*/\s*MM\s*/\s*YYYY|[/]\s*[/]\s*(?:20|૨૦)\d{0,2}|^/(?:20|૨૦)\d{0,2}$|^/$)"
)


def _detect_dot_baselines_in_box(page: fitz.Page, x0: float, y0: float, x1: float, y1: float) -> List[float]:
    """Find printed horizontal dotted line y-coordinates inside a multiline box."""
    hits: List[float] = []
    for wx0, wy0, wx1, wy1, word, *_ in page.get_text("words"):
        if _DOT_WORD_RE.search(word):
            if min(wx1, x1) - max(wx0, x0) >= min(24.0, (x1 - x0) * 0.35) and y0 + 4 <= wy1 <= y1 + 6:
                hits.append(float(wy1))
    if not hits and (y1 - y0) >= 22:
        # Pixel scan fallback for scanned forms (dark horizontal dotted lines)
        clip = fitz.Rect(max(0, x0), max(0, y0 + 2), min(page.rect.width, x1), min(page.rect.height, y1 + 8))
        if clip.width >= 20 and clip.height >= 12:
            pix = page.get_pixmap(dpi=96, clip=clip, colorspace=fitz.csGRAY, alpha=False)
            w, h = pix.width, pix.height
            samples = pix.samples
            scale_y = clip.height / max(1, h)
            row_dark = []
            for ry in range(h):
                row_off = ry * w
                cnt = sum(1 for rx in range(w) if samples[row_off + rx] < 200)
                row_dark.append(cnt)
            peaks: List[float] = []
            for ry in range(1, h - 1):
                d = row_dark[ry]
                if d < w * 0.18:
                    continue
                if d >= row_dark[ry - 1] and d >= row_dark[ry + 1]:
                    py = clip.y0 + ry * scale_y + 1.2
                    if not peaks or py - peaks[-1] >= 8.0:
                        peaks.append(py)
            hits = peaks
    hits.sort()
    deduped: List[float] = []
    for hy in hits:
        if not deduped or hy - deduped[-1] >= 7.0:
            deduped.append(hy)
    return deduped


def _mask_date_skeletons_in_box(page: fitz.Page, x0: float, y0: float, x1: float, y1: float) -> None:
    """Mask pre-printed 00/00/20__, __/__/20__, or split '/  /૨૦' fragments in date blanks."""
    words = page.get_text("words")
    yc = (y0 + y1) / 2.0
    tol_y = max(14.0, (y1 - y0) * 0.9)
    for wx0, wy0, wx1, wy1, word, *_ in words:
        if wx0 > x1 + 28 or wx1 < x0 - 12:
            continue
        wyc = (wy0 + wy1) / 2.0
        if abs(wyc - yc) > tol_y:
            continue
        tok = word.strip()
        if _OVERLAY_DATE_SKEL_RE.search(tok):
            mask_r = fitz.Rect(max(x0 - 4, wx0 - 1.5), wy0 - 1.5, wx1 + 2.5, wy1 + 1.5)
            page.draw_rect(mask_r, color=None, fill=(1, 1, 1))


def _render_overlay_pdf_bytes(req: RenderOverlayRequest) -> Tuple[bytes, int]:
    try:
        blank_bytes = base64.b64decode(req.blankPdfBase64, validate=True)
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid base64 blankPdfBase64") from exc

    doc = fitz.open(stream=blank_bytes, filetype="pdf")
    guj_font_path, lat_font_path = _find_gujarati_bold_fonts()
    font_dirs = sorted({os.path.dirname(p) for p in (guj_font_path, lat_font_path) if p})
    archive = None
    if font_dirs:
        archive = fitz.Archive()
        for fdir in font_dirs:
            archive.add(fdir)

    font_css_rules = []
    font_stack = ["'Noto Serif Gujarati'", "'Noto Sans Gujarati'", "'Nirmala UI'", "sans-serif"]
    if guj_font_path:
        guj_fname = os.path.basename(guj_font_path)
        font_css_rules.append(f"@font-face {{ font-family: 'CF_GujBold'; src: url('{guj_fname}'); font-weight: 700; }}")
        font_stack.insert(0, "'CF_GujBold'")
    if lat_font_path:
        lat_fname = os.path.basename(lat_font_path)
        font_css_rules.append(f"@font-face {{ font-family: 'CF_LatBold'; src: url('{lat_fname}'); font-weight: 700; }}")
        font_stack.insert(1, "'CF_LatBold'")
    base_css = "\n".join(font_css_rules)
    stack_str = ", ".join(font_stack)

    cb_set = set(req.checkboxKeys or [])
    for fld in req.fields:
        fk = str(fld.get("field_key") or "")
        ftype = str(fld.get("field_type") or "text")
        fk_lower = fk.lower()
        if fk_lower.startswith("sig_") or fk_lower.endswith("_signature") or fk_lower.startswith("signature_"):
            continue
        placements = _parse_placements_list(fld)
        if not placements:
            continue
        if ftype == "photo":
            if not (req.hasPhotoBox and req.photoDataUrl and "," in req.photoDataUrl):
                continue
            try:
                _, b64 = req.photoDataUrl.split(",", 1)
                im = Image.open(io.BytesIO(base64.b64decode(b64))).convert("RGB")
                buf = io.BytesIO()
                im.save(buf, format="JPEG", quality=92)
                img_bytes = buf.getvalue()
            except Exception as exc:
                raise HTTPException(status_code=400, detail=f"Invalid photoDataUrl: {exc}") from exc
            for p in placements:
                pg_idx = max(0, int(p.get("page") or 1) - 1)
                if pg_idx < len(doc):
                    pg = doc[pg_idx]
                    rw, rh = pg.rect.width, pg.rect.height
                    r = fitz.Rect(
                        float(p["x_pct"]) * rw + 2,
                        float(p["y_pct"]) * rh + 2,
                        (float(p["x_pct"]) + float(p["w_pct"])) * rw - 2,
                        (float(p["y_pct"]) + float(p["h_pct"])) * rh - 2,
                    )
                    pg.insert_image(r, stream=img_bytes, keep_proportion=True)
            continue
        if ftype == "checkbox" or fk in cb_set:
            if str(req.values.get(fk, "")).strip().lower() not in ("true", "1", "yes", "checked", "on"):
                continue
            for p in placements:
                pg_idx = max(0, int(p.get("page") or 1) - 1)
                if pg_idx < len(doc):
                    pg = doc[pg_idx]
                    rw, rh = pg.rect.width, pg.rect.height
                    bx, by = float(p["x_pct"]) * rw, float(p["y_pct"]) * rh
                    bw, bh = max(6.0, float(p["w_pct"]) * rw), max(6.0, float(p["h_pct"]) * rh)
                    side = min(bw, bh)
                    cx, cy, rad = bx + bw / 2.0, by + bh / 2.0, side * 0.32
                    pts = [
                        fitz.Point(cx - rad * 0.85, cy + rad * 0.05),
                        fitz.Point(cx - rad * 0.18, cy + rad * 0.72),
                        fitz.Point(cx + rad * 0.90, cy - rad * 0.65),
                    ]
                    pg.draw_polyline(pts, color=(0, 0, 0), width=max(1.5, side * 0.14), lineCap=1, lineJoin=1)
            continue
        disp_val = _format_display_value(ftype, str(req.values.get(fk, "")))
        if not disp_val:
            continue
        is_date = ftype == "date" or fk_lower.endswith("_date") or fk_lower == "date_of_birth" or fk_lower.endswith("_dob")
        for p in placements:
            pg_idx = max(0, int(p.get("page") or 1) - 1)
            if pg_idx >= len(doc):
                continue
            pg = doc[pg_idx]
            rw, rh = pg.rect.width, pg.rect.height
            ps = rw / 595.3 if rw > 850 else 1.0
            x0, y0 = float(p["x_pct"]) * rw, float(p["y_pct"]) * rh
            bw, bh = max(6.0, float(p["w_pct"]) * rw), max(6.0, float(p["h_pct"]) * rh)
            x1, y1 = x0 + bw, y0 + bh
            if is_date:
                _mask_date_skeletons_in_box(pg, x0, y0, x1, y1)
            pad_x = max(1.2 * ps, min(3.5 * ps, bw * 0.03))
            base_pt = float(p.get("font_size_pt") or fld.get("font_size_pt") or 10.5) * ps
            align = str(p.get("align") or fld.get("text_align") or "left")
            v_align = str(p.get("v_align") or "auto")
            multiline = bool(p.get("multiline"))
            line_ratio = float(fld.get("line_height") or 1.22)
            escaped = html_lib.escape(disp_val).replace("\n", "<br/>")
            dot_ys = _detect_dot_baselines_in_box(pg, x0, y0, x1, y1 + 4.0 * ps)
            if dot_ys and (multiline or len(dot_ys) >= 2):
                eff_y0 = max(0.0, dot_ys[0] - base_pt * 1.24 - 2.8 * ps)
                eff_y1 = max(y1, dot_ys[-1] + 2.0 * ps)
                box = fitz.Rect(x0 + pad_x, eff_y0, x1 - pad_x, eff_y1)
                if len(dot_ys) >= 2:
                    avg_pitch = (dot_ys[-1] - dot_ys[0]) / max(1, len(dot_ys) - 1)
                    line_ratio = max(1.15, min(1.55, avg_pitch / max(7.0, base_pt)))
            elif len(dot_ys) == 1 and not multiline:
                eff_y0 = max(0.0, min(y0, dot_ys[0] - base_pt * 1.26 - 2.4 * ps))
                box = fitz.Rect(x0 + pad_x, eff_y0, x1 - pad_x, max(y1, dot_ys[0] + 1.0 * ps))
            else:
                if v_align == "auto":
                    v_align = "middle" if (not multiline and bh <= base_pt * 2.5) else "top"
                if v_align == "bottom":
                    top_y = max(y0, y1 - base_pt * 1.35 - 3.2 * ps)
                    box = fitz.Rect(x0 + pad_x, top_y, x1 - pad_x, y1)
                elif v_align == "middle":
                    mid_top = y0 + max(0.0, (bh - base_pt * 1.30) / 2.0)
                    box = fitz.Rect(x0 + pad_x, mid_top, x1 - pad_x, y1)
                else:
                    box = fitz.Rect(x0 + pad_x, y0 + 2.2 * ps, x1 - pad_x, y1 - 1.0 * ps)
            size_pt = min(24.0 * ps, max(6.5 * ps, base_pt))
            frag = (
                f"<style>{base_css} p {{ margin:0; padding:0; font-family:{stack_str}; "
                f"font-weight:700; font-size:{size_pt:.2f}pt; line-height:{line_ratio:.2f}; "
                f"color:#000000; text-align:{align}; }}</style><p>{escaped}</p>"
            )
            pg.insert_htmlbox(box, frag, scale_low=0.52, archive=archive, overlay=True)

    out_bytes = doc.tobytes(garbage=3, deflate=True)
    pg_count = len(doc)
    doc.close()
    return out_bytes, pg_count


@app.get("/health")
def health():
    soffice_path = shutil.which(SOFFICE_BIN)
    chrome_path = _find_chrome_bin()
    guj_font, lat_font = _find_gujarati_bold_fonts()
    return {
        "ok": True,
        "service": "court-forms-pdf-renderer",
        "libreoffice_found": bool(soffice_path),
        "libreoffice_path": soffice_path,
        "chromium_found": bool(chrome_path),
        "chromium_path": chrome_path,
        "vector_overlay": True,
        "gujarati_bold_font": guj_font,
        "latin_bold_font": lat_font,
    }


@app.post("/render-overlay-pdf")
def render_overlay_pdf(req: RenderOverlayRequest, authorization: Optional[str] = Header(default=None)):
    _verify_auth(authorization)
    try:
        pdf_bytes, page_count = _render_overlay_pdf_bytes(req)
        if not pdf_bytes.startswith(b"%PDF-"):
            raise RuntimeError("Vector overlay did not produce valid %PDF- output")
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
        raise HTTPException(status_code=500, detail=f"Overlay vector render failed: {exc}") from exc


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
