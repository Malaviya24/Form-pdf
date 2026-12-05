import io
from pathlib import Path
from typing import Any

from pypdf import PdfReader, PdfWriter
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen import canvas


def _iter_placements(placement: dict[str, Any]) -> list[dict[str, Any]]:
    if not placement:
        return []
    out = [placement]
    extras = placement.get("extra_placements") or []
    if isinstance(extras, list):
        out.extend(x for x in extras if isinstance(x, dict))
    return out


def _draw_boxed_text(
    c: canvas.Canvas,
    val: str,
    x: float,
    y_top_pdf: float,
    w: float,
    h: float,
    font_size: float,
) -> None:
    """Wrap text inside [x, x+w] and auto-shrink if lines exceed box height h."""
    size = max(7.5, min(42.0, font_size))
    lines: list[str] = [val]
    while size >= 7.0:
        lines = []
        for raw_line in val.splitlines() or [""]:
            wrapped = simpleSplit(raw_line, "Helvetica", size, max(24.0, w - 6.0))
            lines.extend(wrapped or [""])
        total_h = len(lines) * (size * 1.18)
        if total_h <= h + 2.0 or size <= 7.0:
            break
        size -= 0.75

    line_h = size * 1.18
    total_h = len(lines) * line_h
    pad_top = max(0.0, min(6.0, (h - total_h) * 0.45)) if (len(lines) == 1 and h <= size * 2.1) else 1.5
    baseline_y = y_top_pdf - pad_top - size * 0.86

    c.setFont("Helvetica", size)
    for idx, line in enumerate(lines):
        ly = baseline_y - idx * line_h
        if ly < (y_top_pdf - h - 2.0):
            break
        c.drawString(x + 3.0, ly, line)


def fill_pdf_server_side(
    blank_pdf_path: Path | None,
    render_mode: str,
    title: str,
    flow_template: str,
    fields: list[dict[str, Any]],
    values: dict[str, str],
) -> bytes:
    """
    Server-side PDF filler:
    - For `pdf_overlay` with an existing blank official PDF: creates a transparent
      ReportLab overlay layer matching each page size and merges it onto the
      official template via pypdf.
    - For `flow_template` (or if no blank PDF exists): renders a clean A4 document.
    """
    if render_mode == "flow_template" or blank_pdf_path is None or not blank_pdf_path.exists():
        return _render_flow_or_summary_pdf(title, flow_template, fields, values)

    reader = PdfReader(str(blank_pdf_path))
    writer = PdfWriter()

    for page_idx, src_page in enumerate(reader.pages):
        media = src_page.mediabox
        page_w = float(media.width)
        page_h = float(media.height)

        packet = io.BytesIO()
        c = canvas.Canvas(packet, pagesize=(page_w, page_h))
        c.setFillColor(HexColor("#0F172A"))

        for fld in fields:
            key = fld["field_key"]
            val = str(values.get(key, "") or "").strip()
            if not val:
                continue
            ftype = fld.get("field_type", "text")
            if ftype in ("photo", "signature"):
                continue

            for p in _iter_placements(fld.get("placement", {})):
                if int(p.get("page", 0)) != page_idx:
                    continue
                x_pct = float(p.get("x_pct", 0.30))
                y_pct = float(p.get("y_pct", 0.20))
                w_pct = float(p.get("w_pct", 0.40))
                h_pct = float(p.get("h_pct", 0.024))
                font_size = float(p.get("font_size_pt", 11.5)) * (min(page_w, page_h) / 595.0)

                x = x_pct * page_w
                w = max(24.0, w_pct * page_w)
                h = max(12.0, h_pct * page_h)
                y_top_pdf = page_h * (1.0 - y_pct)

                if ftype == "checkbox":
                    if val.lower() in ("true", "1", "yes"):
                        tick_size = max(10.0, min(32.0, min(w, h) * 0.78))
                        c.setFont("Helvetica-Bold", tick_size)
                        c.drawCentredString(x + w / 2.0, y_top_pdf - h * 0.78, "X")
                else:
                    _draw_boxed_text(c, val, x, y_top_pdf, w, h, font_size)

        c.save()
        packet.seek(0)
        overlay_reader = PdfReader(packet)
        out_page = writer.add_page(src_page)
        out_page.merge_page(overlay_reader.pages[0])

    out = io.BytesIO()
    writer.write(out)
    return out.getvalue()


def _render_flow_or_summary_pdf(
    title: str,
    flow_template: str,
    fields: list[dict[str, Any]],
    values: dict[str, str],
) -> bytes:
    out = io.BytesIO()
    page_w, page_h = A4
    c = canvas.Canvas(out, pagesize=A4)
    c.setStrokeColor(HexColor("#0F4EA3"))
    c.rect(24, 24, page_w - 48, page_h - 48)
    c.setFont("Helvetica-Bold", 14)
    c.setFillColor(HexColor("#0F4EA3"))
    c.drawString(36, page_h - 52, title)

    c.setFillColor(HexColor("#0F172A"))
    c.setFont("Helvetica", 10.5)
    y = page_h - 86
    if flow_template.strip():
        text = flow_template
        for k, v in values.items():
            text = text.replace("{{" + k + "}}", v or "____________")
        for line in text.splitlines():
            if y < 56:
                c.showPage()
                y = page_h - 52
                c.setFont("Helvetica", 10.5)
            c.drawString(36, y, line[:95])
            y -= 16
    else:
        for fld in fields:
            if fld.get("field_type") in ("photo", "signature"):
                continue
            if y < 56:
                c.showPage()
                y = page_h - 52
                c.setFont("Helvetica", 10.5)
            label = fld.get("label_en", fld["field_key"])
            val = values.get(fld["field_key"], "-")
            c.drawString(36, y, f"{label}: {val}"[:95])
            y -= 18

    c.save()
    return out.getvalue()
