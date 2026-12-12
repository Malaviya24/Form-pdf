#!/usr/bin/env python3
"""
Deskew tilted scanned official PDFs and normalize all non-A4 pages to straight
ISO A4 (Portrait 595.28 x 841.89 pt, or Landscape 841.89 x 595.28 pt for wide tables)
with rotation=0 baked cleanly.

Generates versioned `v2/blank.pdf` files under `court-forms/r2-seed/pdfs/<slug>/`
and writes `court-forms/worker/migrations/0012_deskew_and_a4_normalize_pdfs.sql`
with exact affinely-mapped field placements so overlay coordinates remain locked.
"""

from __future__ import annotations

import hashlib
import io
import json
import math
import os
from typing import Any, Dict, List, Tuple

import fitz
import numpy as np
from PIL import Image

A4_PORTRAIT = (595.28, 841.89)
A4_LANDSCAPE = (841.89, 595.28)

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R2_PDFS_DIR = os.path.join(ROOT_DIR, "r2-seed", "pdfs")
LIVE_FIELDS_JSON = r"C:\Users\malav\.gemini\antigravity\brain\0b558b4a-e7b0-4ce2-9355-82aef7152c74\scratch\live_fields.json"
OUT_MIGRATION = os.path.join(ROOT_DIR, "worker", "migrations", "0012_deskew_and_a4_normalize_pdfs.sql")

TARGET_SLUGS = {
    "apostille-document-verification": "form-34",
    "bin-anamat-jati-pramanpatra": "form-89",
    "ews-10-percent-income-asset-form": "form-20",
    "ews-certificate-state-gujarat": "form-2",
    "marriage-declaration-bride-groom-gu": "form-30",
    "marriage-registration-form-gujarat": "form-29",
    "na-permission-section-65-bharuch": "form-35",
    "nationality-certificate-vadodara": "form-19",
    "ration-card-correction-form-6a": "form-24",
    "ration-card-division-form-5": "form-23",
    "ration-card-member-deletion-form-4": "form-22",
    "ration-card-name-addition": "form-6",
    "ration-card-new-form-2": "form-21",
    "ration-card-transfer-form-6b": "form-25",
    "revenue-certified-copy-application": "form-33",
    "rti-first-appeal-prescribed-format": "form-32",
}


def estimate_fine_skew(page: fitz.Page) -> float:
    """Measure clockwise scan tilt (degrees) via projection profile variance."""
    if not page.get_images():
        return 0.0
    pix = page.get_pixmap(dpi=150, colorspace=fitz.csGRAY)
    im = Image.frombytes("L", (pix.width, pix.height), pix.samples)
    w, h = im.size
    sc = min(1.0, 1000.0 / max(1, w))
    if sc < 1.0:
        im = im.resize((int(w * sc), int(h * sc)), Image.Resampling.BILINEAR)
    arr = np.array(im, dtype=np.uint8)
    mh, mw = max(10, int(arr.shape[0] * 0.05)), max(10, int(arr.shape[1] * 0.05))
    crop = arr[mh:-mh, mw:-mw]
    bin_arr = ((crop < 185).astype(np.uint8) * 255)
    if bin_arr.sum() < 500:
        return 0.0

    def score(ang: float) -> float:
        rot = Image.fromarray(bin_arr).rotate(-ang, resample=Image.Resampling.BILINEAR, fillcolor=0)
        ra = np.asarray(rot, dtype=np.float32)
        proj = ra.sum(axis=1)
        return float(np.sum(proj * proj))

    best_a, best_s = 0.0, -1.0
    for a in np.arange(-4.0, 4.01, 0.2):
        s = score(float(a))
        if s > best_s:
            best_s, best_a = s, float(a)
    for a in np.arange(best_a - 0.25, best_a + 0.26, 0.02):
        s = score(float(a))
        if s > best_s:
            best_s, best_a = s, float(a)
    return round(best_a, 2)


def clean_scan_edges(im: Image.Image, margin_frac: float = 0.008) -> Image.Image:
    """Mask thin black scanner-bed edge lines along the outermost 0.8% border."""
    arr = np.array(im, dtype=np.uint8)
    h, w = arr.shape[:2]
    mh = max(2, int(h * margin_frac))
    mw = max(2, int(w * margin_frac))
    arr[:mh, :, :] = 255
    arr[-mh:, :, :] = 255
    arr[:, :mw, :] = 255
    arr[:, -mw:, :] = 255
    return Image.fromarray(arr)


def is_grayscale_image(im: Image.Image) -> bool:
    arr = np.asarray(im, dtype=np.int16)
    diff_rg = np.abs(arr[:, :, 0] - arr[:, :, 1]).mean()
    diff_gb = np.abs(arr[:, :, 1] - arr[:, :, 2]).mean()
    return float(max(diff_rg, diff_gb)) < 2.2


def transform_box(p: Dict[str, Any], tf: Tuple[float, float, float, float, float, float, float, float]) -> Dict[str, Any]:
    W0, H0, W1, H1, theta_ccw, scale, off_x, off_y = tf
    cx0 = (float(p["x_pct"]) + float(p["w_pct"]) / 2.0) * W0
    cy0 = (float(p["y_pct"]) + float(p["h_pct"]) / 2.0) * H0
    dx = cx0 - W0 / 2.0
    dy = cy0 - H0 / 2.0
    rad = math.radians(theta_ccw)
    cx_rot = W0 / 2.0 + dx * math.cos(rad) + dy * math.sin(rad)
    cy_rot = H0 / 2.0 - dx * math.sin(rad) + dy * math.cos(rad)
    cx1 = cx_rot * scale + off_x
    cy1 = cy_rot * scale + off_y
    w1 = float(p["w_pct"]) * W0 * scale
    h1 = float(p["h_pct"]) * H0 * scale

    out = dict(p)
    x_new = max(0.0, min(0.99, (cx1 - w1 / 2.0) / W1))
    y_new = max(0.0, min(0.99, (cy1 - h1 / 2.0) / H1))
    w_new = max(0.005, min(1.0 - x_new, w1 / W1))
    h_new = max(0.005, min(1.0 - y_new, h1 / H1))
    out["x_pct"] = round(x_new, 4)
    out["y_pct"] = round(y_new, 4)
    out["w_pct"] = round(w_new, 4)
    out["h_pct"] = round(h_new, 4)
    if "font_size_pt" in out and out["font_size_pt"] is not None:
        # Shrink font slightly if horizontal scale shrinks significantly (e.g. 1008->841.89)
        if W0 <= 1050 and scale < 0.96:
            out["font_size_pt"] = round(max(6.5, float(out["font_size_pt"]) * scale), 1)
    return out


def sql_str(val: str) -> str:
    return "'" + val.replace("'", "''") + "'"


def main() -> int:
    raw_json = open(LIVE_FIELDS_JSON, "rb").read()
    txt = raw_json.decode("utf-16") if raw_json.startswith((b"\xff\xfe", b"\xfe\xff")) else raw_json.decode("utf-8-sig")
    d1_dump = json.loads(txt[txt.index("["):])
    fields_by_form: Dict[str, List[Dict[str, Any]]] = {}
    for row in d1_dump[0]["results"]:
        fields_by_form.setdefault(row["form_id"], []).append(row)

    sql_lines: List[str] = [
        "-- Migration 0012: Deskew tilted scanned PDFs and normalize all non-A4 pages to straight ISO A4 (v2/blank.pdf)",
        "-- Preserves 100% official government content while eliminating page slant and applying exact affine coordinate mapping.",
        "",
    ]

    for slug, form_id in sorted(TARGET_SLUGS.items()):
        v1_path = os.path.join(R2_PDFS_DIR, slug, "v1", "blank.pdf")
        v2_dir = os.path.join(R2_PDFS_DIR, slug, "v2")
        os.makedirs(v2_dir, exist_ok=True)
        v2_path = os.path.join(v2_dir, "blank.pdf")

        src_doc = fitz.open(v1_path)
        out_doc = fitz.open()
        page_tfs: Dict[int, Tuple[float, float, float, float, float, float, float, float]] = {}
        page_meta: List[Dict[str, Any]] = []
        deskewed_pages: List[str] = []

        for idx, page in enumerate(src_doc):
            page_no = idx + 1
            W0, H0 = float(page.rect.width), float(page.rect.height)
            W1, H1 = A4_LANDSCAPE if W0 > H0 * 1.05 else A4_PORTRAIT
            skew_deg = estimate_fine_skew(page)

            scale = min(W1 / W0, H1 / H0)
            off_x = (W1 - W0 * scale) / 2.0
            off_y = (H1 - H0 * scale) / 2.0
            target_rect = fitz.Rect(off_x, off_y, off_x + W0 * scale, off_y + H0 * scale)

            out_page = out_doc.new_page(width=W1, height=H1)
            theta_ccw = 0.0

            if page.get_images() and abs(skew_deg) >= 0.15:
                theta_ccw = -skew_deg
                dpi = 220 if W0 < 900 else int(round(220 * (595.28 / W0)))
                dpi = max(96, min(240, dpi))
                pix = page.get_pixmap(dpi=dpi, colorspace=fitz.csRGB, alpha=False)
                im = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
                rot_im = im.rotate(theta_ccw, resample=Image.Resampling.BICUBIC, fillcolor=(255, 255, 255))
                rot_im = clean_scan_edges(rot_im, margin_frac=0.008)
                buf = io.BytesIO()
                if is_grayscale_image(rot_im):
                    rot_im.convert("L").save(buf, format="JPEG", quality=88, optimize=True)
                else:
                    rot_im.save(buf, format="JPEG", quality=88, optimize=True)
                out_page.insert_image(target_rect, stream=buf.getvalue(), keep_proportion=False)
                deskewed_pages.append(f"p{page_no}({skew_deg:+.2f}deg)")
            else:
                out_page.show_pdf_page(target_rect, src_doc, idx)

            page_tfs[page_no] = (W0, H0, W1, H1, theta_ccw, scale, off_x, off_y)
            page_meta.append({"page": page_no, "rotation": 0, "width": round(W1, 2), "height": round(H1, 2)})

        out_doc.save(v2_path, garbage=4, deflate=True)
        out_doc.close()
        src_doc.close()

        raw_bytes = open(v2_path, "rb").read()
        sha = hashlib.sha256(raw_bytes).hexdigest()
        sz = len(raw_bytes)
        r2_key = f"pdfs/{slug}/v2/blank.pdf"
        pm_json = json.dumps(page_meta)

        print(f"[{slug}] v2={sz//1024}KB pages={len(page_meta)} deskewed={deskewed_pages or 'A4-only'}")

        sql_lines.append(f"-- {slug} ({form_id})")
        sql_lines.append(
            f"UPDATE forms SET current_version = 2, pdf_r2_key = {sql_str(r2_key)}, "
            f"pdf_sha256 = {sql_str(sha)}, pdf_size_bytes = {sz}, "
            f"page_meta_json = {sql_str(pm_json)}, updated_at = datetime('now') WHERE id = {sql_str(form_id)};"
        )
        sql_lines.append(
            f"INSERT OR REPLACE INTO form_versions (id, form_id, version, pdf_r2_key, pdf_sha256, fields_snapshot_json, created_by_admin_id, render_mode) "
            f"VALUES ({sql_str(form_id + '-v2')}, {sql_str(form_id)}, 2, {sql_str(r2_key)}, {sql_str(sha)}, '[]', 'admin-seed', 'overlay');"
        )

        for fld in fields_by_form.get(form_id, []):
            raw_pl = fld.get("placements_json") or "[]"
            pls = json.loads(raw_pl)
            changed = False
            new_pls = []
            for pl in pls:
                pg = int(pl.get("page") or 1)
                tf = page_tfs.get(pg)
                if tf:
                    npl = transform_box(pl, tf)
                    if "extra_placements" in npl and isinstance(npl["extra_placements"], list):
                        new_extras = []
                        for ep in npl["extra_placements"]:
                            epg = int(ep.get("page") or pg)
                            etf = page_tfs.get(epg)
                            new_extras.append(transform_box(ep, etf) if etf else ep)
                        npl["extra_placements"] = new_extras
                    if npl != pl:
                        changed = True
                    new_pls.append(npl)
                else:
                    new_pls.append(pl)
            if changed:
                sql_lines.append(
                    f"UPDATE form_fields SET placements_json = {sql_str(json.dumps(new_pls))} WHERE id = {sql_str(fld['id'])};"
                )
        sql_lines.append("")

    with open(OUT_MIGRATION, "w", encoding="utf-8") as f:
        f.write("\n".join(sql_lines))
    print(f"Wrote migration: {OUT_MIGRATION}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
