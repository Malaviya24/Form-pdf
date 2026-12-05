"""Dump exact vector text span & rectangle coordinates for calibration verification."""

import sys
from pathlib import Path
import pymupdf

ROOT = Path(__file__).resolve().parents[2]
OFFICIAL = ROOT / "android" / "app" / "src" / "main" / "assets" / "official_pdfs"


def dump_pdf(fname: str, pages: list[int] | None = None) -> None:
    doc = pymupdf.open(str(OFFICIAL / fname))
    target_pages = pages if pages is not None else list(range(len(doc)))
    for pno in target_pages:
        p = doc[pno]
        w, h = p.rect.width, p.rect.height
        print(f"=== {fname} p{pno} ({w:.0f}x{h:.0f}) ===")
        rows = []
        for b in p.get_text("dict")["blocks"]:
            if b["type"] != 0:
                continue
            for l in b["lines"]:
                spans = [
                    (
                        s["bbox"][0] / w,
                        s["bbox"][1] / h,
                        s["bbox"][2] / w,
                        s["bbox"][3] / h,
                        s["text"],
                    )
                    for s in l["spans"]
                    if s["text"].strip()
                ]
                if not spans:
                    continue
                y0 = min(s[1] for s in spans)
                y1 = max(s[3] for s in spans)
                rows.append((y0, y1, spans))
        rows.sort(key=lambda r: r[0])
        for y0, y1, spans in rows:
            parts = " | ".join(f"{t!r}[{sx0:.3f}-{sx1:.3f}]" for sx0, _, sx1, _, t in spans)
            print(f"  y={y0:.4f}..{y1:.4f} | {parts}")

        rects = [dr["rect"] for dr in p.get_drawings() if dr.get("rect")]
        vx = sorted({round(r.x0 / w, 4) for r in rects if r.height > 20} | {round(r.x1 / w, 4) for r in rects if r.height > 20})
        vy = sorted({round(r.y0 / h, 4) for r in rects if r.width > 40} | {round(r.y1 / h, 4) for r in rects if r.width > 40})
        if vx:
            print("  RECT_X:", vx)
        if vy:
            print("  RECT_Y:", vy[:25])


if __name__ == "__main__":
    arg = sys.argv[1]
    pgs = [int(x) for x in sys.argv[2:]] if len(sys.argv) > 2 else None
    dump_pdf(arg, pgs)
