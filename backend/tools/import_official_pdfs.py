"""
Official Government of Gujarat Blank PDF Importer & APK Asset Bundler.

Usage:
    .\.venv\Scripts\python.exe tools\import_official_pdfs.py

1. Downloads all curated public blank PDFs from official NIC / Gujarat Govt portals
   (surat.nic.in, rajkot.nic.in, ahmedabad.nic.in, vadodara.nic.in, bhavnagar.nic.in, gandhinagar.nic.in).
2. Extracts AcroForm widget coordinates automatically if present, or generates a
   coordinate calibration grid PDF in `uploads/official_grids/` for flat PDFs.
3. Attaches each verified official blank PDF to its matching Form record in SQLite.
4. Copies downloaded official PDFs to `android/app/src/main/assets/official_pdfs/`
   so they work 100% offline inside the APK.
"""

import hashlib
import shutil
import sys
from pathlib import Path

import httpx
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.models import Form, FormFile
from app.official_catalog import EXTRA_OFFICIAL_FORMS
from app.seed import seed_database
from tools.calibrate_pdf_grid import generate_grid_pdf

CORE_OFFICIAL_SOURCES = [
    {
        "slug": "income-certificate-application",
        "url": "https://cdn.s3waas.gov.in/s38d317bdcf4aafcfc22149d77babee96d/uploads/2018/08/2018080526.pdf",
        "portal_page": "https://surat.nic.in/en/forms/",
        "filename": "official_income_certificate_form36.pdf",
    },
    {
        "slug": "non-creamy-layer-certificate",
        "url": "https://cdn.s3waas.gov.in/s38d317bdcf4aafcfc22149d77babee96d/uploads/2018/08/2018080552.pdf",
        "portal_page": "https://surat.nic.in/en/forms/",
        "filename": "official_non_creamy_layer_form37.pdf",
    },
    {
        "slug": "caste-certificate-application",
        "url": "https://cdn.s3waas.gov.in/s3ccb0989662211f61edae2e26d58ea92f/uploads/2018/08/2018081061.pdf",
        "portal_page": "https://bhavnagar.nic.in/en/forms/",
        "filename": "official_caste_certificate_form40.pdf",
    },
    {
        "slug": "domicile-residence-certificate",
        "url": "https://cdn.s3waas.gov.in/s38d317bdcf4aafcfc22149d77babee96d/uploads/2018/08/2018080518.pdf",
        "portal_page": "https://surat.nic.in/en/forms/",
        "filename": "official_domicile_certificate_form42.pdf",
    },
    {
        "slug": "ews-certificate-state-gujarat",
        "url": "https://cdn.s3waas.gov.in/s3839ab46820b524afda05122893c2fe8e/uploads/2020/10/2020102037.pdf",
        "portal_page": "https://rajkot.nic.in/en/forms/",
        "filename": "official_ews_certificate_gog.pdf",
    },
    {
        "slug": "ration-card-name-addition",
        "url": "https://cdn.s3waas.gov.in/s34558dbb6f6f8bb2e16d03b85bde76e2c/uploads/2018/10/2018100616.pdf",
        "portal_page": "https://ahmedabad.nic.in/en/forms/",
        "filename": "official_ration_card_form3.pdf",
    },
]

OFFICIAL_SOURCES = CORE_OFFICIAL_SOURCES + [
    {
        "slug": f["slug"],
        "url": f["official_pdf_url"],
        "portal_page": f["official_portal_url"],
        "filename": f["official_pdf_name"],
    }
    for f in EXTRA_OFFICIAL_FORMS
    if f.get("official_pdf_url")
]


def extract_acroform_fields(pdf_path: Path) -> list[dict]:
    reader = PdfReader(str(pdf_path))
    extracted = []
    for page_idx, page in enumerate(reader.pages):
        w = float(page.mediabox.width)
        h = float(page.mediabox.height)
        annots = page.get("/Annots") or []
        for annot_ref in annots:
            annot = annot_ref.get_object()
            if annot.get("/Subtype") != "/Widget":
                continue
            rect = annot.get("/Rect")
            name = str(annot.get("/T") or f"field_{len(extracted) + 1}")
            if not rect or len(rect) != 4:
                continue
            x1, y1, x2, y2 = [float(v) for v in rect]
            extracted.append(
                {
                    "field_key": name.lower().replace(" ", "_"),
                    "label_en": name,
                    "placement": {
                        "page": page_idx,
                        "x_pct": round(max(0.0, min(1.0, x1 / w)), 4),
                        "y_pct": round(max(0.0, min(1.0, 1.0 - (y2 / h))), 4),
                        "w_pct": round(max(0.02, min(1.0, (x2 - x1) / w)), 4),
                        "h_pct": round(max(0.015, min(1.0, (y2 - y1) / h)), 4),
                        "font_size_pt": 10.5,
                        "align": "left",
                    },
                }
            )
    return extracted


def run_import() -> None:
    Base.metadata.create_all(bind=engine)
    official_dir = Path(settings.upload_dir) / "official"
    grid_dir = Path(settings.upload_dir) / "official_grids"
    android_assets_dir = ROOT.parent / "android" / "app" / "src" / "main" / "assets" / "official_pdfs"
    official_dir.mkdir(parents=True, exist_ok=True)
    grid_dir.mkdir(parents=True, exist_ok=True)
    android_assets_dir.mkdir(parents=True, exist_ok=True)

    db = SessionLocal()
    imported = 0
    try:
        seed_database(db)
        for item in OFFICIAL_SOURCES:
            form = db.query(Form).filter(Form.slug == item["slug"]).first()
            if not form:
                print(f"[SKIP] Form slug not found: {item['slug']}")
                continue

            dst = official_dir / item["filename"]
            if dst.exists() and dst.read_bytes().startswith(b"%PDF"):
                raw = dst.read_bytes()
            else:
                try:
                    with httpx.Client(timeout=12.0, follow_redirects=True, headers={"User-Agent": "Mozilla/5.0"}) as hc:
                        resp = hc.get(item["url"])
                        resp.raise_for_status()
                        raw = resp.content
                    if not raw.startswith(b"%PDF"):
                        print(f"[WARN] Non-PDF response for {item['slug']} from {item['url']}", flush=True)
                        continue
                    dst.write_bytes(raw)
                except Exception as exc:
                    print(f"[WARN] Could not fetch {item['url']}: {exc}", flush=True)
                    continue

            reader = PdfReader(str(dst))
            pages = len(reader.pages)
            sha = hashlib.sha256(raw).hexdigest()
            acro = extract_acroform_fields(dst)

            grid_path = grid_dir / f"{dst.stem}_grid.pdf"
            if not grid_path.exists():
                generate_grid_pdf(dst, grid_path)

            # Copy into Android APK assets so it works 100% offline
            shutil.copy2(dst, android_assets_dir / item["filename"])

            form.files.clear()
            db.flush()
            db.add(
                FormFile(
                    form_id=form.id,
                    file_type="official_blank_pdf",
                    file_name=item["filename"],
                    storage_path=str(dst),
                    mime_type="application/pdf",
                    file_size_bytes=len(raw),
                    sha256_hash=sha,
                    page_count=pages,
                )
            )
            if not form.official_portal_url:
                form.official_portal_url = item["portal_page"]
            form.version += 1
            imported += 1
            print(f"[OK] {item['slug']} -> {item['filename']} ({len(raw)//1024} KB, {pages}p, acro={len(acro)})", flush=True)

        db.commit()
        print(f"Total official PDFs attached & bundled: {imported}")
    finally:
        db.close()


if __name__ == "__main__":
    run_import()
