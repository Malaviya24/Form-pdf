"""
Coordinate Grid Calibration Helper for Official Government PDFs.

Usage:
    .\.venv\Scripts\python.exe tools\calibrate_pdf_grid.py path\to\official_form.pdf

Outputs `official_form_grid.pdf` next to the input file with a 0.00..1.00
normalized (x_pct, y_pct) coordinate grid on every page so an admin can read
exact box placements for `FormField.placement_json`.
"""

import io
import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas


def generate_grid_pdf(input_pdf: Path, output_pdf: Path) -> None:
    reader = PdfReader(str(input_pdf))
    writer = PdfWriter()

    for page_idx, page in enumerate(reader.pages):
        w = float(page.mediabox.width)
        h = float(page.mediabox.height)
        buf = io.BytesIO()
        c = canvas.Canvas(buf, pagesize=(w, h))

        # Draw 5% grid lines and 10% labeled ticks (top-down y_pct)
        for step in range(0, 101, 5):
            pct = step / 100.0
            is_major = step % 10 == 0
            c.setStrokeColor(HexColor("#DC2626") if is_major else HexColor("#FCA5A5"))
            c.setLineWidth(0.7 if is_major else 0.3)

            x = pct * w
            c.line(x, 0, x, h)

            y_from_bottom = h * (1.0 - pct)
            c.line(0, y_from_bottom, w, y_from_bottom)

            if is_major and 0 < step < 100:
                c.setFillColor(HexColor("#B91C1C"))
                c.setFont("Helvetica-Bold", 7)
                c.drawString(x + 2, h - 12, f"x={pct:.1f}")
                c.drawString(4, y_from_bottom + 2, f"y={pct:.1f}")

        c.setFillColor(HexColor("#B91C1C"))
        c.setFont("Helvetica-Bold", 8)
        c.drawString(12, 10, f"Page index={page_idx} | Normalized (x_pct, y_pct) top-down")
        c.save()

        buf.seek(0)
        overlay = PdfReader(buf)
        out_page = writer.add_page(page)
        out_page.merge_page(overlay.pages[0])

    with output_pdf.open("wb") as f:
        writer.write(f)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python tools/calibrate_pdf_grid.py <input.pdf>")
        sys.exit(1)
    src = Path(sys.argv[1]).resolve()
    dst = src.with_name(f"{src.stem}_grid.pdf")
    generate_grid_pdf(src, dst)
    print(f"Created calibration grid PDF: {dst}")
