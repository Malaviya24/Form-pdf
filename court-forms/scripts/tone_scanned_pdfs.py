#!/usr/bin/env python3
"""
Apply crisp pure-white paper cleanup (#FFFFFF) and minor-black (#374151) anti-aliased
ink toning to all image-bearing pages across the 15 scanned official forms while
keeping exact straight ISO A4 dimensions and zero coordinate shift.
"""

from __future__ import annotations

import glob
import hashlib
import io
import json
import os
import re
from typing import Dict, List

import fitz
import numpy as np
from PIL import Image

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R2_PDFS_DIR = os.path.join(ROOT_DIR, "r2-seed", "pdfs")
MIGRATIONS_DIR = os.path.join(ROOT_DIR, "worker", "migrations")
OUT_MIGRATION = os.path.join(MIGRATIONS_DIR, "0014_clean_minor_black_scans.sql")


def load_slug_to_form_id() -> Dict[str, str]:
    out: Dict[str, str] = {}
    for fn in sorted(os.listdir(MIGRATIONS_DIR)):
        if not fn.endswith(".sql"):
            continue
        sql = open(os.path.join(MIGRATIONS_DIR, fn), "r", encoding="utf-8").read()
        for fid, sl in re.findall(r"\(\s*'(form-\d+)',\s*'([a-z0-9-]+)'", sql):
            out[sl] = fid
    return out


def tone_scan_page_to_minor_black(page: fitz.Page, dpi: int = 240) -> bytes:
    pix = page.get_pixmap(dpi=dpi, colorspace=fitz.csGRAY, alpha=False)
    arr = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width).astype(np.float32)

    # Whiten background scanner grain >= 205 -> 255; tone printed dark text cleanly to #374151 (55, 65, 81)
    t = np.clip((205.0 - arr) / (205.0 - 65.0), 0.0, 1.0)
    t = np.power(t, 0.85)
    r = np.clip(255.0 - t * (255.0 - 55.0), 0, 255).astype(np.uint8)
    g = np.clip(255.0 - t * (255.0 - 65.0), 0, 255).astype(np.uint8)
    b = np.clip(255.0 - t * (255.0 - 81.0), 0, 255).astype(np.uint8)
    rgb = np.stack([r, g, b], axis=-1)

    buf = io.BytesIO()
    Image.fromarray(rgb, mode="RGB").save(buf, format="JPEG", quality=88, optimize=True)
    return buf.getvalue()


def sql_str(v: str) -> str:
    return "'" + v.replace("'", "''") + "'"


def main() -> int:
    slug_to_id = load_slug_to_form_id()
    sql_lines: List[str] = [
        "-- Migration 0014: Clean white paper + crisp minor-black (#374151) ink toning for all 15 scanned PDFs",
        "-- Zero layout or coordinate changes; ensures user #000000 bold answers pop cleanly on Web & APK.",
        "",
    ]

    processed = 0
    for slug_dir in sorted(glob.glob(os.path.join(R2_PDFS_DIR, "*"))):
        slug = os.path.basename(slug_dir)
        vers = sorted(
            int(d[1:])
            for d in os.listdir(slug_dir)
            if d.startswith("v") and os.path.isdir(os.path.join(slug_dir, d))
        )
        cur_v = vers[-1]
        cur_path = os.path.join(slug_dir, f"v{cur_v}", "blank.pdf")
        src_doc = fitz.open(cur_path)
        if not any(bool(pg.get_images()) for pg in src_doc):
            src_doc.close()
            continue

        next_v = cur_v + 1
        next_dir = os.path.join(slug_dir, f"v{next_v}")
        os.makedirs(next_dir, exist_ok=True)
        next_path = os.path.join(next_dir, "blank.pdf")

        out_doc = fitz.open()
        page_meta = []
        toned_pages = []
        for idx, page in enumerate(src_doc):
            W, H = float(page.rect.width), float(page.rect.height)
            out_pg = out_doc.new_page(width=W, height=H)
            if page.get_images():
                jpeg_bytes = tone_scan_page_to_minor_black(page, dpi=240)
                out_pg.insert_image(out_pg.rect, stream=jpeg_bytes, keep_proportion=False)
                toned_pages.append(idx + 1)
            else:
                out_pg.show_pdf_page(out_pg.rect, src_doc, idx)
            page_meta.append({"page": idx + 1, "rotation": 0, "width": round(W, 2), "height": round(H, 2)})

        out_doc.save(next_path, garbage=4, deflate=True)
        out_doc.close()
        src_doc.close()

        raw_bytes = open(next_path, "rb").read()
        sha = hashlib.sha256(raw_bytes).hexdigest()
        sz = len(raw_bytes)
        r2_key = f"pdfs/{slug}/v{next_v}/blank.pdf"
        form_id = slug_to_id[slug]
        pm_json = json.dumps(page_meta)

        print(f"[{slug}] v{cur_v}->v{next_v} ({sz//1024}KB) toned_pages={toned_pages}")
        sql_lines.append(
            f"UPDATE forms SET current_version = {next_v}, pdf_r2_key = {sql_str(r2_key)}, "
            f"pdf_sha256 = {sql_str(sha)}, pdf_size_bytes = {sz}, "
            f"page_meta_json = {sql_str(pm_json)}, updated_at = datetime('now') WHERE id = {sql_str(form_id)};"
        )
        sql_lines.append(
            f"INSERT OR REPLACE INTO form_versions (id, form_id, version, pdf_r2_key, pdf_sha256, fields_snapshot_json, created_by_admin_id, render_mode) "
            f"VALUES ({sql_str(f'{form_id}-v{next_v}')}, {sql_str(form_id)}, {next_v}, {sql_str(r2_key)}, {sql_str(sha)}, '[]', 'admin-seed', 'overlay');"
        )
        sql_lines.append("")
        processed += 1

    with open(OUT_MIGRATION, "w", encoding="utf-8") as f:
        f.write("\n".join(sql_lines))
    print(f"DONE: toned {processed} scanned PDFs -> wrote {OUT_MIGRATION}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
