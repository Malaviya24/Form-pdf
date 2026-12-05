import hashlib
from pathlib import Path
from typing import Any, List
from pypdf import PdfReader
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas


def generate_fillable_blank_pdf(
    output_path: Path,
    header_title: str,
    header_subtitle: str,
    fields: List[dict[str, Any]],
) -> tuple[int, str, int]:
    """
    Generate a clean A4 blank template PDF with labeled boxes at exact
    normalized top-down coordinates (x_pct, y_pct, w_pct, h_pct).
    Returns (file_size_bytes, sha256_hash, page_count).
    """
    output_path.parent.mkdir(parents=True, exist_ok=True)
    page_w, page_h = A4  # 595.27 x 841.89 pt
    c = canvas.Canvas(str(output_path), pagesize=A4)

    # Group fields by page
    max_page = max((f.get("placement", {}).get("page", 0) for f in fields), default=0)
    for page_idx in range(max_page + 1):
        # Border
        c.setStrokeColor(HexColor("#0F4EA3"))
        c.setLineWidth(1.2)
        c.rect(24, 24, page_w - 48, page_h - 48)

        if page_idx == 0:
            # Header bar
            c.setFillColor(HexColor("#0F4EA3"))
            c.rect(24, page_h - 94, page_w - 48, 70, fill=1, stroke=0)
            c.setFillColor(HexColor("#FFFFFF"))
            c.setFont("Helvetica-Bold", 15)
            c.drawString(38, page_h - 54, header_title)
            c.setFont("Helvetica", 9.5)
            c.drawString(38, page_h - 72, header_subtitle)
        else:
            c.setFillColor(HexColor("#0F4EA3"))
            c.setFont("Helvetica-Bold", 11)
            c.drawString(38, page_h - 48, f"{header_title} (Page {page_idx + 1})")

        page_fields = [f for f in fields if f.get("placement", {}).get("page", 0) == page_idx]
        for f in page_fields:
            p = f.get("placement", {})
            if not p:
                continue
            x_pct = float(p.get("x_pct", 0.30))
            y_pct = float(p.get("y_pct", 0.20))
            w_pct = float(p.get("w_pct", 0.60))
            h_pct = float(p.get("h_pct", 0.035))

            box_x = x_pct * page_w
            box_w = w_pct * page_w
            box_h = h_pct * page_h
            box_y_bottom = page_h * (1.0 - y_pct - h_pct)

            # Label to the left (unless box is wide or image/signature)
            c.setFillColor(HexColor("#1E293B"))
            c.setFont("Helvetica-Bold", 9)
            ftype = f.get("field_type", "text")
            label = f.get("label_en", f.get("field_key", ""))
            if ftype in ("photo", "signature"):
                c.setStrokeColor(HexColor("#64748B"))
                c.setDash(3, 2)
                c.rect(box_x, box_y_bottom, box_w, box_h)
                c.setDash()
                c.setFont("Helvetica", 8)
                c.setFillColor(HexColor("#475569"))
                c.drawCentredString(box_x + box_w / 2, box_y_bottom - 11, label)
            else:
                if x_pct > 0.22:
                    c.drawString(38, box_y_bottom + max(3, box_h * 0.28), f"{label}:")
                c.setStrokeColor(HexColor("#94A3B8"))
                c.setLineWidth(0.75)
                c.rect(box_x, box_y_bottom, box_w, box_h)

        # Footer
        c.setFillColor(HexColor("#64748B"))
        c.setFont("Helvetica", 8)
        c.drawString(36, 34, "Clean-room sample template generated for Gujarat Forms Assistant")
        c.drawRightString(page_w - 36, 34, f"Page {page_idx + 1} of {max_page + 1}")
        c.showPage()

    c.save()
    raw = output_path.read_bytes()
    sha = hashlib.sha256(raw).hexdigest()
    pages = len(PdfReader(str(output_path)).pages)
    return len(raw), sha, pages
