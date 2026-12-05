"""Render filled PNGs of EVERY form page across all 28 official PDFs with realistic random test data + synthetic photo."""

import base64
import io
import json
import random
import sys
from pathlib import Path

import fitz
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))

from app.calibrated_fields import CALIBRATED_OFFICIAL_FIELDS  # noqa: E402
from app.pdf_filler import fill_pdf_server_side  # noqa: E402

OUT_DIR = Path(
    r"C:\Users\malav\.gemini\antigravity\brain\0b558b4a-e7b0-4ce2-9355-82aef7152c74\scratch\all_28_filled"
)
OUT_DIR.mkdir(parents=True, exist_ok=True)
ASSETS = ROOT / "android" / "app" / "src" / "main" / "assets"
CATALOG = json.loads((ASSETS / "seed_catalog.json").read_text(encoding="utf-8"))

NAMES = ["Patel Rajeshkumar", "Shah Narendrabhai", "Desai Krunalbhai", "Parmar Maheshbhai", "Modi Hiteshbhai"]
CITIES = ["Ahmedabad", "Vadodara", "Surat", "Rajkot", "Gandhinagar"]
TALUKAS = ["Daskroi", "Vadodara City", "Chorasi", "Ghatlodia", "Gandhinagar"]
ADDRESSES = ["B-204 Shantiniketan, Ahmedabad", "12, Gokul Society, Vadodara", "A-45 Shivam Park, Surat"]


def make_test_photo_data_uri() -> str:
    img = Image.new("RGB", (180, 220), (230, 238, 250))
    d = ImageDraw.Draw(img)
    d.rectangle([4, 4, 175, 215], outline=(40, 80, 140), width=3)
    d.ellipse([55, 36, 125, 106], fill=(225, 185, 155), outline=(90, 70, 60), width=2)
    d.pieslice([30, 118, 150, 220], 180, 360, fill=(45, 95, 165))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


PHOTO_URI = make_test_photo_data_uri()


def random_for_field(fld: dict, rng: random.Random) -> str:
    key = fld["field_key"]
    ft = fld["field_type"]
    tokens = set(key.split("_"))
    if ft == "photo":
        return PHOTO_URI
    if ft == "checkbox":
        return "true"
    if ft == "date" or "date" in tokens:
        return "05/12/2026"
    if ft == "phone" or "mobile" in tokens:
        return "9876543210"
    if "pin" in tokens or key == "pin_code":
        return rng.choice(["380009", "390007", "395007"])
    if "name" in tokens:
        return rng.choice(NAMES)
    if "aadhaar" in tokens:
        return "452189340127"
    if "age" in tokens:
        return str(rng.randint(21, 58))
    if "income" in tokens or "salary" in tokens or "business" in tokens and "income" in key:
        return "1,80,000/-"
    if "members" in tokens or key == "family_members" or key == "total_members":
        return "4"
    if "years" in tokens:
        return "22"
    if "electricity" in tokens:
        return "1,250/-"
    if "telephone" in tokens:
        return "450/-"
    if "cable" in tokens:
        return "250/-"
    if "address" in tokens or "addr" in tokens:
        return rng.choice(ADDRESSES)
    if "taluka" in tokens:
        return rng.choice(TALUKAS)
    if "district" in tokens:
        return rng.choice(CITIES)
    if "village" in tokens or "city" in tokens or "place" in tokens or "residing" in tokens:
        return rng.choice(CITIES)
    if ft == "number":
        return "1,200/-"
    return fld.get("placeholder_en") or "Sample Value"


def main() -> None:
    rng = random.Random(2026)
    for form in CATALOG["forms"]:
        slug = form["slug"]
        fid = form["id"]
        pdf_path = ASSETS / "official_pdfs" / form["file"]["file_name"]
        fields = CALIBRATED_OFFICIAL_FIELDS[slug]
        values = {f["field_key"]: random_for_field(f, rng) for f in fields}

        filled_bytes = fill_pdf_server_side(
            blank_pdf_path=pdf_path,
            render_mode="pdf_overlay",
            title=form["title_en"],
            flow_template="",
            fields=fields,
            values=values,
        )
        doc = fitz.open(stream=filled_bytes, filetype="pdf")
        pages_used = set()
        for fld in fields:
            p = fld["placement"]
            pages_used.add(p["page"])
            for ep in p.get("extra_placements", []):
                pages_used.add(ep["page"])

        form_dir = OUT_DIR / f"{fid:03d}_{slug}"
        form_dir.mkdir(parents=True, exist_ok=True)
        for pno in sorted(pages_used):
            if 0 <= pno < len(doc):
                pix = doc[pno].get_pixmap(dpi=120)
                pix.save(str(form_dir / f"p{pno}.png"))
        doc.close()
    print("Rendered all 28 filled forms (with random realistic data & test photos) to", OUT_DIR)


if __name__ == "__main__":
    main()
