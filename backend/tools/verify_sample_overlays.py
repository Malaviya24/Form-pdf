"""Generate and render sample filled PDFs for visual alignment verification."""

import json
import sys
from pathlib import Path

import fitz

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))

from app.calibrated_fields import CALIBRATED_OFFICIAL_FIELDS  # noqa: E402
from app.pdf_filler import fill_pdf_server_side  # noqa: E402

OUT_DIR = Path(
    r"C:\Users\malav\.gemini\antigravity\brain\0b558b4a-e7b0-4ce2-9355-82aef7152c74\scratch\verified_samples"
)
OUT_DIR.mkdir(parents=True, exist_ok=True)
ASSETS = ROOT / "android" / "app" / "src" / "main" / "assets"
CATALOG = json.loads((ASSETS / "seed_catalog.json").read_text(encoding="utf-8"))

TARGET_SAMPLES = [
    ("income-certificate-application", 1),
    ("ews-certificate-state-gujarat", 0),
    ("ration-card-name-addition", 0),
    ("ration-card-new-form-2", 0),
    ("ration-card-correction-form-6a", 0),
    ("na-permission-section-65-bharuch", 1),
    ("bin-anamat-jati-pramanpatra", 0),
]

DUMMY_VALUES = {
    "taluka": "Daskroi",
    "taluka_zone": "Daskroi Zone",
    "district": "Ahmedabad",
    "addr_taluka": "Daskroi",
    "addr_district": "Ahmedabad",
    "card_taluka": "Daskroi",
    "card_district": "Ahmedabad",
    "land_taluka": "Bharuch",
    "land_district": "Bharuch",
    "land_village": "Zadeshwar",
    "applicant_name": "Patel Rajeshkumar Rameshbhai",
    "applicant_name_aadhaar": "Patel Rajeshkumar (1234-5678-9012)",
    "applicant_name_addr_phone": "Patel Rajeshkumar, Navrangpura, 9876543210",
    "card_holder_name": "Patel Rajeshkumar Rameshbhai",
    "holder_name_address": "Patel Rajeshkumar, Sector-11, Bharuch",
    "father_name": "Rameshbhai Manilal Patel",
    "mother_name": "Kamlaben Rameshbhai Patel",
    "residence_address": "B-204 Shantiniketan Soc., Navrangpura, Ahmedabad",
    "current_address": "B-204 Shantiniketan Society, Navrangpura",
    "address_phone": "B-204 Shantiniketan Soc., Ahmedabad, 9876543210",
    "address_house": "B-204 Shantiniketan",
    "house_number": "B-204 Shantiniketan",
    "street_society": "Near University Road",
    "ward_number": "Ward 14",
    "ward_no": "14",
    "village_city": "Ahmedabad",
    "pin_code": "380009",
    "native_address": "At Po. Mansa, Ta. Mansa, Dist. Gandhinagar",
    "native_place": "Mansa, Gandhinagar",
    "occupation": "Private Service",
    "annual_income": "1,40,000/-",
    "family_annual_income": "2,40,000/-",
    "mobile_number": "9876543210",
    "application_date": "05/12/2026",
    "place": "Ahmedabad",
    "purpose": "Scholarship & Admission",
    "caste_subcaste": "Patel (Unreserved)",
    "caste_subcaste_religion": "Hindu - Patel",
    "intro_caste": "Patel",
    "ration_card_number": "GJ-0123-4567-8901",
    "curr_name": "Patel Rajesh",
    "new_name": "Patel Rajeshkumar",
    "corr_aadhaar": "123456789012",
    "corr_mobile": "9876543210",
    "survey_number": "452/1",
    "land_area_sqm": "1250 Sq.M.",
    "purpose_residential": "true",
    "has_lpg_yes": "true",
    "member1_name": "Patel Aarav Rajeshkumar",
    "member1_dob": "12/04/2015",
    "member1_gender": "Male",
    "member1_relation": "Son",
}


def main() -> None:
    forms_by_slug = {f["slug"]: f for f in CATALOG["forms"]}
    for slug, preview_page in TARGET_SAMPLES:
        form = forms_by_slug[slug]
        pdf_rel = form["file"]["file_name"]
        pdf_path = ASSETS / "official_pdfs" / pdf_rel
        fields = CALIBRATED_OFFICIAL_FIELDS[slug]
        filled_bytes = fill_pdf_server_side(
            blank_pdf_path=pdf_path,
            render_mode="pdf_overlay",
            title=form["title_en"],
            flow_template="",
            fields=fields,
            values=DUMMY_VALUES,
        )
        doc = fitz.open(stream=filled_bytes, filetype="pdf")
        page = doc[preview_page]
        pix = page.get_pixmap(dpi=150)
        out_png = OUT_DIR / f"{form['id']:03d}_{slug}_p{preview_page}.png"
        pix.save(str(out_png))
        doc.close()
        print(f"Rendered {out_png.name} ({pix.width}x{pix.height})")


if __name__ == "__main__":
    main()
