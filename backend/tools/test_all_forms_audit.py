"""Fast all-in-one QA command:
1) Fill all 28 official PDFs with random realistic data + test photo (and optionally render PNGs).
2) Check bounds, same-page field overlaps, and left-start printed-ink collisions.
3) Scan PDF pages for unmapped fillable blank spaces (dotted/underscore lines & trailing colons) not asked by our app.

Usage:
  backend\\.venv\\Scripts\\python.exe backend\\tools\\test_all_forms_audit.py
  backend\\.venv\\Scripts\\python.exe backend\\tools\\test_all_forms_audit.py --render out_pngs
"""

from __future__ import annotations

import argparse
import json
import random
import re
import sys
import tempfile
from pathlib import Path

import fitz
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))

from app.calibrated_fields import CALIBRATED_OFFICIAL_FIELDS  # noqa: E402
from app.pdf_filler import fill_pdf_server_side  # noqa: E402

ASSETS = ROOT / "android" / "app" / "src" / "main" / "assets"
CATALOG = json.loads((ASSETS / "seed_catalog.json").read_text(encoding="utf-8"))

NAMES = ["Malaviya Dhruv", "Patel Rajeshkumar", "Shah Narendrabhai", "Desai Krunalbhai", "Parmar Maheshbhai"]
CITIES = ["Surat", "Ahmedabad", "Vadodara", "Rajkot", "Gandhinagar"]
TALUKAS = ["Chorasi", "Daskroi", "Vadodara City", "Ghatlodia", "Gandhinagar"]
ADDRESSES = ["B-204 Shantiniketan, Ahmedabad", "12 Gokul Society, Vadodara", "Laxmi Enclave, Katargam, Surat"]

# Printed signature / official-use keywords that must stay blank for physical pen/stamp after printing.
NON_FILLABLE_HINTS = (
    "સહી", "અંગુઠા", "અંગૂઠા", "તલાટી", "નોટરી", "મેજીસ્ટ્રેટ", "અધિકારી", "કચેરીના ઉપયોગ",
    "બાર-કોડ", "બારકોડ", "સ્ટેમ્પ", "ફોટો", "sign of", "witness", "signature", "thumb",
    "magistrate", "notary", "talati", "officer", "office use", ";CL", "V\\U]9", "GM8ZL",
    "D[Ò:", "T,F8L", "SF[8\"", "VZHNFZGL ;CL", "અરજદારની", "સાક્ષીઓ", "સ્વીકારનાર", "સાક્ષી",
    "જન સેવા", "અરજીપત્ર", "પંચ", "નાગરિક ક્રમાંક", "ફોર્મ નં.",
)
DOT_BLANK_RE = re.compile(r"(\.{6,}|…{3,}|_{5,}|P{6,})")


def create_temp_photo_png() -> Path:
    img = Image.new("RGB", (180, 220), (225, 236, 250))
    d = ImageDraw.Draw(img)
    d.rectangle([4, 4, 175, 215], outline=(40, 80, 140), width=3)
    d.ellipse([55, 36, 125, 106], fill=(220, 180, 150), outline=(90, 70, 60), width=2)
    d.pieslice([30, 118, 150, 220], 180, 360, fill=(45, 95, 165))
    tmp = Path(tempfile.gettempdir()) / "gujarat_forms_qa_photo.png"
    img.save(tmp, format="PNG")
    return tmp


def random_value(fld: dict, rng: random.Random, photo_path: str) -> str:
    key = fld["field_key"]
    ft = fld["field_type"]
    tokens = set(key.split("_"))
    if ft == "photo":
        return photo_path
    if ft == "checkbox":
        return "true"
    if ft == "date" or "date" in tokens:
        return "05/12/2026"
    if ft == "phone" or "mobile" in tokens:
        return "9876543210"
    if "pin" in tokens or key == "pin_code":
        return rng.choice(["395004", "380009", "390007"])
    if "name" in tokens:
        return rng.choice(NAMES)
    if "aadhaar" in tokens:
        return "452189340127"
    if "age" in tokens:
        return str(rng.randint(21, 58))
    if "income" in tokens or "salary" in tokens:
        return "2,40,000/-"
    if "members" in tokens or key in ("family_members", "total_members"):
        return str(rng.randint(2, 6))
    if "years" in tokens:
        return str(rng.randint(10, 30))
    if "electricity" in tokens:
        return "1,250/-"
    if "telephone" in tokens:
        return "450/-"
    if "cable" in tokens:
        return "250/-"
    if "taluka" in tokens:
        return rng.choice(TALUKAS)
    if "district" in tokens:
        return rng.choice(CITIES)
    if "village" in tokens or "city" in tokens or "place" in tokens or "residing" in tokens:
        return rng.choice(CITIES)
    if "ward" in tokens:
        return str(rng.randint(1, 25))
    if "address" in tokens or "addr" in tokens:
        return rng.choice(ADDRESSES)
    if ft == "number":
        return "1,200/-"
    return fld.get("placeholder_en") or "Sample Value"


def pl_box(pl: dict) -> tuple[float, float, float, float]:
    w = pl.get("w_pct", pl.get("width_pct", 0.2))
    h = pl.get("h_pct", pl.get("height_pct", 0.02))
    x = pl["x_pct"]
    y = pl["y_pct"]
    return x, y, x + w, y + h


def rects_overlap_ratio(a: tuple[float, float, float, float], b: tuple[float, float, float, float]) -> float:
    ix0, iy0 = max(a[0], b[0]), max(a[1], b[1])
    ix1, iy1 = min(a[2], b[2]), min(a[3], b[3])
    if ix1 <= ix0 or iy1 <= iy0:
        return 0.0
    inter = (ix1 - ix0) * (iy1 - iy0)
    min_area = min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1]))
    return inter / max(1e-9, min_area)


def check_ink_at_start(pix: fitz.Pixmap, box: tuple[float, float, float, float]) -> float:
    """Return fraction of vertical stroke columns at the left edge of a box on the blank PDF."""
    pw, ph = pix.width, pix.height
    x0 = max(0, min(pw - 1, int(box[0] * pw)))
    x1 = max(x0 + 1, min(pw, x0 + 22))
    h = box[3] - box[1]
    y0 = max(0, min(ph - 1, int((box[1] + min(0.002, h * 0.1)) * ph)))
    y1 = max(y0 + 1, min(ph, int((box[1] + min(0.015, h * 0.65)) * ph)))
    samples, stride, n = pix.samples, pix.stride, pix.n
    tall_cols = 0
    for x in range(x0, x1):
        dark_px = sum(1 for y in range(y0, y1) if samples[y * stride + x * n] < 140)
        if dark_px >= 4:
            tall_cols += 1
    return tall_cols / max(1, (x1 - x0))


def is_non_fillable(line_text: str) -> bool:
    low = line_text.lower()
    return any(h in low or h in line_text for h in NON_FILLABLE_HINTS)


def find_unmapped_vector_blanks(page: fitz.Page, pno: int, mapped_boxes: list[tuple[float, float, float, float]]) -> list[tuple[int, float, float, float, str]]:
    pw, ph = page.rect.width, page.rect.height
    lines_info: list[tuple[float, float, float, str, list[dict]]] = []
    for b in page.get_text("dict").get("blocks", []):
        for line in b.get("lines", []):
            spans = [s for s in line.get("spans", []) if s.get("text", "").strip()]
            if not spans:
                continue
            full_text = " ".join(s["text"] for s in spans)
            y0 = min(s["bbox"][1] for s in spans) / ph
            y1 = max(s["bbox"][3] for s in spans) / ph
            x0 = min(s["bbox"][0] for s in spans) / pw
            lines_info.append((y0, y1, x0, full_text, spans))

    unmapped = []
    for idx, (ly0, ly1, lx0, full_text, spans) in enumerate(lines_info):
        if is_non_fillable(full_text):
            continue
        if DOT_BLANK_RE.fullmatch(full_text.replace(" ", "")) and (
            max(s["bbox"][2] for s in spans) - min(s["bbox"][0] for s in spans)
        ) / pw > 0.58:
            continue
        # Skip signature dotted lines whose label ("અરજદારની સહી", "તલાટીની સહી", etc.) sits just below
        if DOT_BLANK_RE.fullmatch(full_text.replace(" ", "")):
            below_non_fillable = any(
                0 <= (ny0 - ly1) <= 0.035 and is_non_fillable(ntxt)
                for (ny0, _ny1, _nx0, ntxt, _nsp) in lines_info
            )
            if below_non_fillable:
                continue
        for s in spans:
            txt = s["text"]
            m = DOT_BLANK_RE.search(txt)
            if not m:
                continue
            x0, y0, x1, y1 = s["bbox"]
            span_w = max(1e-6, x1 - x0)
            bx0 = (x0 + span_w * (m.start() / max(1, len(txt)))) / pw
            bx1 = (x0 + span_w * (m.end() / max(1, len(txt)))) / pw
            by0 = y0 / ph - 0.008
            by1 = y1 / ph + 0.008
            if bx1 - bx0 < 0.035:
                continue
            covered = any(
                not (box[2] < bx0 + 0.01 or box[0] > bx1 - 0.01 or box[3] < by0 or box[1] > by1)
                for box in mapped_boxes
            )
            if not covered:
                unmapped.append((pno, round(by0, 3), round(bx0, 3), round(bx1, 3), full_text.strip()[:70]))
    return unmapped


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--render", type=str, default="", help="Optional directory to save rendered filled PNGs")
    args = parser.parse_args()

    rng = random.Random(2026)
    photo_file = str(create_temp_photo_png())
    render_root = Path(args.render) if args.render else None
    if render_root:
        render_root.mkdir(parents=True, exist_ok=True)

    photo_forms = 0
    sig_forms = 0
    fill_errors: list[str] = []
    oob_issues: list[str] = []
    overlap_issues: list[str] = []
    ink_warnings: list[str] = []
    unmapped_blanks: list[str] = []

    for form in CATALOG["forms"]:
        fid = form["id"]
        slug = form["slug"]
        fields = CALIBRATED_OFFICIAL_FIELDS.get(slug, [])
        if any(f["field_type"] == "photo" for f in fields):
            photo_forms += 1
        if any(f["field_type"] == "signature" for f in fields):
            sig_forms += 1

        pdf_path = ASSETS / "official_pdfs" / form["file"]["file_name"]
        if not pdf_path.exists():
            fill_errors.append(f"[{fid:03d}] Missing blank PDF: {pdf_path}")
            continue

        # 1. Fill PDF with randomized realistic data
        values = {f["field_key"]: random_value(f, rng, photo_file) for f in fields}
        try:
            filled_bytes = fill_pdf_server_side(
                blank_pdf_path=pdf_path,
                render_mode=form["render_mode"],
                title=form["title_en"],
                flow_template="",
                fields=fields,
                values=values,
            )
            filled_doc = fitz.open(stream=filled_bytes, filetype="pdf")
            if len(filled_doc) == 0:
                fill_errors.append(f"[{fid:03d}] {slug}: generated 0-page PDF")
        except Exception as exc:  # noqa: BLE001
            fill_errors.append(f"[{fid:03d}] {slug}: {exc}")
            filled_doc = None

        # 2. Audit placements on blank PDF
        blank_doc = fitz.open(pdf_path)
        pix_cache: dict[int, fitz.Pixmap] = {}
        page_boxes: dict[int, list[tuple[str, str, tuple[float, float, float, float]]]] = {}

        for fld in fields:
            p = fld["placement"]
            for idx, pl in enumerate([p] + p.get("extra_placements", [])):
                pno = pl["page"]
                box = pl_box(pl)
                if box[0] < 0 or box[1] < 0 or box[2] > 1.005 or box[3] > 1.005 or pno < 0 or pno >= len(blank_doc):
                    oob_issues.append(f"[{fid:03d}] {slug} {fld['field_key']}#{idx} p{pno}: {box}")
                    continue
                page_boxes.setdefault(pno, []).append((fld["field_key"], fld["field_type"], box))
                if fld["field_type"] in ("photo", "checkbox"):
                    continue
                if pno not in pix_cache:
                    pix_cache[pno] = blank_doc[pno].get_pixmap(dpi=150)
                tall_frac = check_ink_at_start(pix_cache[pno], box)
                if tall_frac >= 0.30:
                    ink_warnings.append(
                        f"[{fid:03d}] {slug} p{pno} {fld['field_key']}#{idx} x={box[0]:.3f} y={box[1]:.3f} ink={tall_frac:.2f}"
                    )

        for pno, entries in page_boxes.items():
            for i in range(len(entries)):
                for j in range(i + 1, len(entries)):
                    r = rects_overlap_ratio(entries[i][2], entries[j][2])
                    if r > 0.25:
                        overlap_issues.append(
                            f"[{fid:03d}] {slug} p{pno} {entries[i][0]} <-> {entries[j][0]} ({r:.0%})"
                        )
            for ub in find_unmapped_vector_blanks(blank_doc[pno], pno, [e[2] for e in entries]):
                unmapped_blanks.append(f"[{fid:03d}] {slug} p{ub[0]} y={ub[1]} x=[{ub[2]}..{ub[3]}]: {ub[4]!r}")

        if render_root and filled_doc is not None:
            fdir = render_root / f"{fid:03d}_{slug}"
            fdir.mkdir(parents=True, exist_ok=True)
            for pno in sorted(page_boxes):
                filled_doc[pno].get_pixmap(dpi=120).save(str(fdir / f"p{pno}.png"))

        blank_doc.close()
        if filled_doc is not None:
            filled_doc.close()

    total_fields = sum(len(v) for v in CALIBRATED_OFFICIAL_FIELDS.values())
    print(f"=== GUJARAT FORMS ALL-28 QA SUMMARY ===")
    print(f"Forms audited : {len(CATALOG['forms'])} | Total fields: {total_fields}")
    print(f"Photo forms   : {photo_forms} (expected 12) | Signature forms: {sig_forms} (expected 0)")
    print(f"Fill errors   : {len(fill_errors)}")
    print(f"Out of bounds : {len(oob_issues)}")
    print(f"Box overlaps  : {len(overlap_issues)} (>25% area)")
    print(f"Ink collisions: {len(ink_warnings)} (>=30% tall ink at box start)")
    print(f"Unmapped dots : {len(unmapped_blanks)} (vector dotted/underline candidates)")

    for title, items in [
        ("FILL ERRORS", fill_errors),
        ("OUT OF BOUNDS", oob_issues),
        ("SEVERE OVERLAPS", overlap_issues),
        ("INK COLLISIONS", ink_warnings),
        ("UNMAPPED VECTOR BLANKS", unmapped_blanks),
    ]:
        if items:
            print(f"\n--- {title} ({len(items)}) ---")
            for line in items:
                print(" ", line)

    has_fatal = bool(fill_errors or oob_issues or photo_forms != 12 or sig_forms != 0)
    return 1 if has_fatal else 0


if __name__ == "__main__":
    raise SystemExit(main())
