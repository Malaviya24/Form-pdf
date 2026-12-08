#!/usr/bin/env python3
"""
Converts the 28 verified calibrated forms from android/app/src/main/assets/seed_catalog.json
and official_pdfs/ into:
  1. court-forms/worker/migrations/0002_seed_28_forms.sql (D1 SQLite seed)
  2. court-forms/r2-seed/pdfs/<slug>/v1/blank.pdf (Immutable versioned R2 layout)
"""

from __future__ import annotations

import hashlib
import json
import os
import shutil
from pathlib import Path

ROOT = Path(r"e:\Paid Project")
CATALOG_PATH = ROOT / "android" / "app" / "src" / "main" / "assets" / "seed_catalog.json"
PDF_DIR = ROOT / "android" / "app" / "src" / "main" / "assets" / "official_pdfs"
OUT_SQL = ROOT / "court-forms" / "worker" / "migrations" / "0002_seed_28_forms.sql"
OUT_R2 = ROOT / "court-forms" / "r2-seed"


def sql_str(val: str | None) -> str:
    if val is None:
        return "NULL"
    return "'" + str(val).replace("'", "''") + "'"


TOOLS_SEED = [
    ("tool-1", "merge-pdf", "pdf", "Merge PDF", "PDF જોડો (મર્જ)", "Combine multiple PDF files into one sorted document.", "એકથી વધુ PDF ફાઈલોને એક સાથે જોડો.", '{"kind":"merge_pdf"}', 1, 1),
    ("tool-2", "split-pdf", "pdf", "Split PDF", "PDF અલગ કરો", "Extract selected pages or split a PDF into parts.", "PDF ના ચોક્કસ પેજ અલગ કરો અથવા વિભાજિત કરો.", '{"kind":"split_pdf"}', 1, 2),
    ("tool-3", "reorder-delete-pdf", "pdf", "Delete / Reorder Pages", "પેજ કાઢો / ક્રમ બદલો", "Remove unwanted pages or rearrange page order before filing.", "બિનજરૂરી પેજ દૂર કરો અથવા પેજનો ક્રમ બદલો.", '{"kind":"reorder_pdf"}', 0, 3),
    ("tool-4", "images-to-pdf", "pdf", "Images to PDF", "ફોટામાંથી PDF બનાવો", "Convert Aadhaar, Ration Card & photo scans into a compact PDF.", "આધાર, રેશન કાર્ડ અને દસ્તાવેજ ફોટાને PDF માં ફેરવો.", '{"kind":"images_to_pdf"}', 1, 4),
    ("tool-5", "pdf-info-compress", "pdf", "PDF Page Counter & Optimize", "PDF માહિતી અને કદ ઘટાડો", "Inspect PDF page dimensions and re-save compact client-side copies.", "PDF ના પેજ અને સાઈઝ તપાસો અને ફરી સેવ કરો.", '{"kind":"pdf_optimize"}', 0, 5),
    ("tool-6", "pdf-watermark", "pdf", "Add Stamp / Text Watermark", "PDF પર વોટરમાર્ક ઉમેરો", "Mark draft or self-attested copies cleanly on browser canvas.", "નકલ પર 'SELF ATTESTED' અથવા વોટરમાર્ક લખો.", '{"kind":"pdf_watermark"}', 0, 6),
    ("tool-7", "passport-photo", "photo", "Passport Photo Maker", "પાસપોર્ટ સાઇઝ ફોટો", "Crop & export 3.5x4.5cm passport photo ready for form upload.", "સરકારી અને કોર્ટ ફોર્મ માટે 3.5x4.5cm પાસપોર્ટ ફોટો બનાવો.", '{"kind":"passport_photo"}', 1, 7),
    ("tool-8", "photo-kb-compressor", "photo", "Photo KB Compressor", "ફોટો સાઇઝ KB ઘટાડો", "Compress JPG/PNG photos under 20KB, 50KB, or 100KB.", "અપલોડ માટે ફોટોની સાઇઝ 20KB, 50KB કે 100KB સુધી ઘટાડો.", '{"kind":"photo_compress"}', 0, 8),
    ("tool-9", "photo-sheet-a4", "photo", "Passport Photo Sheet (A4)", "A4 પ્રિન્ટ ફોટો શીટ", "Generate an 8-copy or 12-copy printable A4 photo sheet.", "પ્રિન્ટ કરવા માટે એક A4 પેજ પર 8 કે 12 પાસપોર્ટ ફોટા ગોઠવો.", '{"kind":"photo_sheet"}', 0, 9),
    ("tool-10", "doc-photo-clean", "photo", "Document Scan Enhancer", "દસ્તાવેજ ફોટો સાફ કરો", "Increase contrast and convert phone photos to crisp black-and-white.", "મોબાઇલથી પાડેલા દસ્તાવેજ ફોટોને સ્કેન જેવો સ્પષ્ટ બનાવો.", '{"kind":"doc_enhance"}', 0, 10),
    ("tool-11", "image-format-convert", "photo", "JPG / PNG / WebP Converter", "ફોટો ફોર્મેટ બદલો", "Convert images between JPG, PNG, and WebP locally.", "ફોટો ફોર્મેટ JPG, PNG કે WebP માં બદલો.", '{"kind":"image_convert"}', 0, 11),
    ("tool-12", "land-unit-converter", "land", "Gujarat Land Unit Converter", "જમીન માપ કન્વર્ટર (વીઘા/ગુંઠા)", "Convert Vigha (16 & 24 Guntha), Guntha, Acre, Hectare, Sq.Ft, Sq.Mt.", "વીઘા (16 અને 24 ગુંઠા), ગુંઠા, એકર, હેક્ટર, ચો.ફૂટ અને ચો.મી. ગણો.", '{"kind":"land_converter"}', 0, 12),
    ("tool-13", "jantri-stamp-calc", "land", "Stamp Duty & Registration Estimator", "સ્ટેમ્પ ડ્યુટી અંદાજ", "Estimate Gujarat stamp duty and registration charges for property deeds.", "જમીન/મકાન દસ્તાવેજ માટે અંદાજિત સ્ટેમ્પ ડ્યુટી ગણતરી કરો.", '{"kind":"stamp_estimator"}', 0, 13),
    ("tool-14", "khata-share-calc", "land", "Varasai / Land Share Calculator", "વારસાઈ હિસ્સો કેલ્ક્યુલેટર", "Split total land area cleanly among legal heirs in Acre-Guntha.", "વારસદારો વચ્ચે જમીનનો હિસ્સો એકર-ગુંઠામાં વહેંચો.", '{"kind":"land_share"}', 0, 14),
    ("tool-15", "area-rect-calc", "land", "Plot Area & Perimeter Calculator", "પ્લોટ ક્ષેત્રફળ ગણતરી", "Compute irregular/rectangular plot Sq.Ft & Sq.Var instantly.", "પ્લોટનું ક્ષેત્રફળ ચો.ફૂટ અને ચો.વારમાં ગણો.", '{"kind":"plot_area"}', 0, 15),
    ("tool-16", "age-calculator", "daily", "Exact Age Calculator", "ચોક્કસ ઉંમર કેલ્ક્યુલેટર", "Calculate exact Years, Months, Days for affidavits and court forms.", "અરજી અને સોગંધનામા માટે ચોક્કસ ઉંમર (વર્ષ-માસ-દિવસ) ગણો.", '{"kind":"age_calc"}', 0, 16),
    ("tool-17", "number-to-gujarati-words", "daily", "Amount in Words (Gujarati/English)", "રકમ શબ્દોમાં લખો", "Convert Rupee amounts into Gujarati & English legal wording.", "રૂપિયાની રકમને ગુજરાતી અને અંગ્રેજી શબ્દોમાં ફેરવો.", '{"kind":"amount_words"}', 0, 17),
    ("tool-18", "date-diff-limitation", "daily", "Date & Deadline Calculator", "તારીખ અને મુદત ગણતરી", "Compute days between dates or filing deadlines cleanly.", "બે તારીખો વચ્ચેના દિવસો અથવા અરજીની મુદત ગણો.", '{"kind":"date_diff"}', 0, 18),
    ("tool-19", "checklist-helper", "daily", "Court & Janseva Doc Checklist", "દસ્તાવેજ ચેકલિસ્ટ", "Quick printable list of common proofs before visiting Talati/Court/Mamlatdar.", "તલાટી, કોર્ટ કે મામલતદાર કચેરી જતા પહેલા જરૂરી પુરાવાની યાદી.", '{"kind":"doc_checklist"}', 0, 19),
]


def main() -> None:
    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    categories = catalog["categories"]
    forms = [f for f in catalog["forms"] if f.get("render_mode") == "pdf_overlay"]

    lines: list[str] = [
        "-- Auto-generated from android/app/src/main/assets/seed_catalog.json",
        "-- Seeds categories, 28 verified PDF overlay forms, calibrated placements, and 19 client-side tools.",
        "",
    ]

    for cat in categories:
        cat_id = f"cat-{cat['id']}"
        lines.append(
            "INSERT OR REPLACE INTO categories (id, slug, name_en, name_gu, icon_name, sort_order, is_active) VALUES ("
            f"{sql_str(cat_id)}, {sql_str(cat['slug'])}, {sql_str(cat['name_en'])}, {sql_str(cat['name_gu'])}, "
            f"{sql_str(cat.get('icon_name', 'folder'))}, {int(cat.get('sort_order', 0))}, 1);"
        )
    lines.append("")

    for idx, form in enumerate(forms):
        form_id = f"form-{form['id']}"
        slug = form["slug"]
        cat_id = f"cat-{form['category_id']}"
        file_meta = form["file"]
        src_pdf = PDF_DIR / file_meta["file_name"]
        if not src_pdf.exists():
            raise FileNotFoundError(f"Missing PDF: {src_pdf}")

        r2_key = f"pdfs/{slug}/v1/blank.pdf"
        dst_pdf = OUT_R2 / r2_key
        dst_pdf.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src_pdf, dst_pdf)

        raw_bytes = src_pdf.read_bytes()
        sha = hashlib.sha256(raw_bytes).hexdigest()
        size_bytes = len(raw_bytes)

        fields = form.get("fields", [])
        has_photo = 1 if any(fld.get("field_type") == "photo" for fld in fields) else 0
        is_trending = 1 if form.get("badge") == "popular" or idx < 8 else 0
        is_new = 1 if idx < 5 else 0

        required_docs = {
            "en": form.get("required_docs_en", []),
            "gu": form.get("required_docs_gu", []),
        }
        page_meta = [{"page": p + 1, "rotation": 0} for p in range(int(file_meta.get("page_count", 1)))]

        form_code = f"CF-{form['id']:03d}"
        lines.append(
            "INSERT OR REPLACE INTO forms ("
            "id, slug, category_id, title_en, title_gu, summary_en, summary_gu, required_docs_json, "
            "official_form_code, issuing_authority, source_url, verified_at, current_version, pdf_r2_key, "
            "pdf_sha256, pdf_size_bytes, page_count, page_meta_json, has_photo_box, is_trending, is_new, is_upcoming, status, download_count"
            ") VALUES ("
            f"{sql_str(form_id)}, {sql_str(slug)}, {sql_str(cat_id)}, {sql_str(form['title_en'])}, {sql_str(form['title_gu'])}, "
            f"{sql_str(form.get('summary_en', ''))}, {sql_str(form.get('summary_gu', ''))}, {sql_str(json.dumps(required_docs, ensure_ascii=False))}, "
            f"{sql_str(form_code)}, {sql_str(form.get('department_en', ''))}, {sql_str(form.get('official_portal_url', ''))}, "
            f"{sql_str(form.get('last_verified_at', ''))}, 1, {sql_str(r2_key)}, {sql_str(sha)}, {size_bytes}, "
            f"{int(file_meta.get('page_count', 1))}, {sql_str(json.dumps(page_meta))}, {has_photo}, {is_trending}, {is_new}, 0, 'published', {int(form.get('download_count', 0))}"
            ");"
        )

        # Normalize placements list: convert 0-indexed catalog pages -> 1-indexed web/D1 pages
        snapshot_fields = []
        for fld in fields:
            if fld.get("field_type") == "signature":
                continue
            placement = dict(fld.get("placement") or {})
            extras = placement.pop("extra_placements", []) or []
            placements = []
            for raw_p in [placement] + [dict(ep) for ep in extras]:
                np = dict(raw_p)
                np["page"] = int(np.get("page", 0)) + 1
                placements.append(np)
            font_pt = float(placement.get("font_size_pt", 10.5))
            align = placement.get("align", "left")

            fld_id = f"{form_id}-{fld['field_key']}"
            lines.append(
                "INSERT OR REPLACE INTO form_fields ("
                "id, form_id, field_key, label_en, label_gu, field_type, section_id, section_en, section_gu, "
                "is_required, profile_binding, placeholder_en, placeholder_gu, options_json, font_size_pt, "
                "font_family, text_align, line_height, placements_json, sort_order"
                ") VALUES ("
                f"{sql_str(fld_id)}, {sql_str(form_id)}, {sql_str(fld['field_key'])}, {sql_str(fld['label_en'])}, {sql_str(fld['label_gu'])}, "
                f"{sql_str(fld.get('field_type', 'text'))}, {sql_str(fld.get('section_id', 'applicant'))}, "
                f"{sql_str(fld.get('section_title_en', 'Details'))}, {sql_str(fld.get('section_title_gu', 'વિગતો'))}, "
                f"{1 if fld.get('is_required') else 0}, {sql_str(fld.get('profile_binding'))}, "
                f"{sql_str(fld.get('placeholder_en', ''))}, {sql_str(fld.get('placeholder_gu', ''))}, "
                f"{sql_str(json.dumps(fld.get('options', []), ensure_ascii=False))}, {font_pt}, 'auto', {sql_str(align)}, 1.25, "
                f"{sql_str(json.dumps(placements))}, {int(fld.get('sort_order', 0))}"
                ");"
            )
            snapshot_fields.append({"field_key": fld["field_key"], "placements": placements})

        lines.append(
            "INSERT OR REPLACE INTO form_versions (id, form_id, version, pdf_r2_key, pdf_sha256, fields_snapshot_json, created_by_admin_id) VALUES ("
            f"{sql_str(form_id + '-v1')}, {sql_str(form_id)}, 1, {sql_str(r2_key)}, {sql_str(sha)}, {sql_str(json.dumps(snapshot_fields))}, 'admin-seed');"
        )
        lines.append("")

    for t in TOOLS_SEED:
        lines.append(
            "INSERT OR REPLACE INTO tools (id, slug, category_slug, title_en, title_gu, description_en, description_gu, config_json, is_most_used, is_enabled, sort_order) VALUES ("
            f"{sql_str(t[0])}, {sql_str(t[1])}, {sql_str(t[2])}, {sql_str(t[3])}, {sql_str(t[4])}, {sql_str(t[5])}, {sql_str(t[6])}, {sql_str(t[7])}, {t[8]}, 1, {t[9]});"
        )

    OUT_SQL.parent.mkdir(parents=True, exist_ok=True)
    OUT_SQL.write_text("\n".join(lines), encoding="utf-8")
    print(f"Seeded {len(forms)} forms and {len(TOOLS_SEED)} tools -> {OUT_SQL}")


if __name__ == "__main__":
    main()
