"""
Renders all pages of all official PDFs in android/app/src/main/assets/seed_catalog.json
to grid-annotated PNGs inside scratch/pdf_grids/<id>_<slug>/page_<n>.png
for exact visual calibration of fields, photo boxes, and text sizing.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
WORKSPACE = ROOT.parent
SEED_PATH = WORKSPACE / "android" / "app" / "src" / "main" / "assets" / "seed_catalog.json"
PDFS_DIR = WORKSPACE / "android" / "app" / "src" / "main" / "assets" / "official_pdfs"


def render_all(out_root: Path) -> None:
    out_root.mkdir(parents=True, exist_ok=True)
    data = json.loads(SEED_PATH.read_text(encoding="utf-8"))

    for form in data["forms"]:
        fname = (form.get("file") or {}).get("file_name", "")
        pdf_path = PDFS_DIR / fname
        if not pdf_path.exists():
            continue

        fdir = out_root / f"{form['id']:03d}_{form['slug']}"
        fdir.mkdir(parents=True, exist_ok=True)

        doc = pymupdf.open(str(pdf_path))
        fields = form.get("fields", [])
        for page_idx, page in enumerate(doc):
            rect = page.rect
            w, h = rect.width, rect.height

            shape = page.new_shape()
            # Draw 5% grid lines (major every 10%)
            for step in range(5, 100, 5):
                pct = step / 100.0
                is_major = step % 10 == 0
                col = (0.85, 0.15, 0.15) if is_major else (0.95, 0.65, 0.65)
                lw = 0.7 if is_major else 0.35

                x = pct * w
                shape.draw_line(pymupdf.Point(x, 0), pymupdf.Point(x, h))
                shape.finish(color=col, width=lw)

                y = pct * h
                shape.draw_line(pymupdf.Point(0, y), pymupdf.Point(w, y))
                shape.finish(color=col, width=lw)

            # Draw current configured boxes in blue
            for fld in fields:
                pl = fld.get("placement") or {}
                if pl.get("page", 0) == page_idx:
                    bx = pl.get("x_pct", 0.3) * w
                    by = pl.get("y_pct", 0.2) * h
                    bw = pl.get("w_pct", 0.3) * w
                    bh = pl.get("h_pct", 0.03) * h
                    shape.draw_rect(pymupdf.Rect(bx, by, bx + bw, by + bh))
                    shape.finish(color=(0.06, 0.31, 0.64), width=1.1)

            shape.commit()

            # Label major ticks
            for step in range(10, 100, 10):
                pct = step / 100.0
                page.insert_text(pymupdf.Point(pct * w + 2, 11), f"{pct:.1f}", fontsize=7, color=(0.75, 0.05, 0.05))
                page.insert_text(pymupdf.Point(2, pct * h - 2), f"{pct:.1f}", fontsize=7, color=(0.75, 0.05, 0.05))

            pix = page.get_pixmap(dpi=130)
            pix.save(str(fdir / f"page_{page_idx}.png"))

        print(f"ID={form['id']:03d} | {form['slug']:42s} | pages={len(doc)} | size={w:.0f}x{h:.0f}")


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else (ROOT / "uploads" / "inspect_grids")
    render_all(target)
