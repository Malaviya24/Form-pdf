import json
from pathlib import Path
from sqlalchemy.orm import Session

from app.config import settings
from app.models import AppConfig, Category, Form, FormField, FormFile, ToolItem
from app.calibrated_fields import CALIBRATED_OFFICIAL_FIELDS
from app.full_gujarat_forms import CATEGORIES_12, FULL_FORMS_CATALOG
from app.official_catalog import EXTRA_OFFICIAL_FORMS
from app.pdf_templates import generate_fillable_blank_pdf


CATEGORY_ALIAS = {
    "revenue-certificates": "janseva",
    "gram-panchayat": "panchayat",
    "land-edhara": "land-jamin",
    "ration-card": "puravatha-ration",
    "transport-rto": "other-applications",
    "affidavits-rti": "sogandnamu-affidavits",
}


def _build_flow_form_entry(row: tuple) -> dict:
    slug, cat_slug, title_gu, title_en, summary_gu, summary_en, badge, aliases, _ = row
    base_fields = list(_standard_applicant_fields()[:9])
    extra_lines_en = []
    extra_lines_gu = []

    if cat_slug in ("land-jamin", "dilr", "revenue"):
        base_fields.extend([
            {
                "section_id": "land",
                "section_title_en": "Survey & Record Details",
                "section_title_gu": "જમીન / સરવે વિગતો",
                "field_key": "survey_number",
                "label_en": "Survey / Block Number",
                "label_gu": "સરવે / બ્લોક નંબર",
                "field_type": "text",
                "is_required": True,
                "placement": {},
            },
            {
                "section_id": "land",
                "section_title_en": "Survey & Record Details",
                "section_title_gu": "જમીન / સરવે વિગતો",
                "field_key": "khata_number",
                "label_en": "Khata Number",
                "label_gu": "ખાતા નંબર",
                "field_type": "text",
                "is_required": False,
                "placement": {},
            },
        ])
        extra_lines_en.append("Survey / Block No.: {{survey_number}}  |  Khata No.: {{khata_number}}")
        extra_lines_gu.append("સરવે / બ્લોક નંબર: {{survey_number}}  |  ખાતા નંબર: {{khata_number}}")
    elif cat_slug == "puravatha-ration":
        base_fields.append({
            "section_id": "ration",
            "section_title_en": "Ration Card Details",
            "section_title_gu": "રેશન કાર્ડ વિગતો",
            "field_key": "ration_card_no",
            "label_en": "Ration Card Number",
            "label_gu": "રેશન કાર્ડ નંબર",
            "field_type": "text",
            "is_required": True,
            "placement": {},
        })
        extra_lines_en.append("Ration Card Number: {{ration_card_no}}")
        extra_lines_gu.append("રેશન કાર્ડ નંબર: {{ration_card_no}}")
    elif cat_slug == "gp-election":
        base_fields.append({
            "section_id": "election",
            "section_title_en": "Ward & Seat Details",
            "section_title_gu": "વોર્ડ અને બેઠક વિગત",
            "field_key": "ward_number",
            "label_en": "Ward / Seat Number",
            "label_gu": "વોર્ડ / બેઠક નંબર",
            "field_type": "text",
            "is_required": True,
            "placement": {},
        })
        extra_lines_en.append("Ward / Seat No.: {{ward_number}}")
        extra_lines_gu.append("વોર્ડ / બેઠક નંબર: {{ward_number}}")

    base_fields.extend([
        {
            "section_id": "details",
            "section_title_en": "Application / Certificate Details",
            "section_title_gu": "અરજી / દાખલાની વિગતો",
            "field_key": "purpose_details",
            "label_en": "Purpose / Statement Details",
            "label_gu": "વિગત / હેતુ / નોંધ",
            "placeholder_en": "Enter specific details, dates, or amounts...",
            "placeholder_gu": "ચોક્કસ વિગતો, તારીખ કે રકમ લખો...",
            "field_type": "multiline",
            "is_required": True,
            "placement": {},
        },
        {
            "section_id": "details",
            "section_title_en": "Application / Certificate Details",
            "section_title_gu": "અરજી / દાખલાની વિગતો",
            "field_key": "application_date",
            "label_en": "Date",
            "label_gu": "તારીખ",
            "placeholder_en": "DD/MM/YYYY",
            "placeholder_gu": "દિન/માસ/વર્ષ",
            "field_type": "date",
            "is_required": True,
            "placement": {},
        },
        _standard_applicant_fields()[-1],
    ])

    extra_en_block = ("\n" + "\n".join(extra_lines_en)) if extra_lines_en else ""
    extra_gu_block = ("\n" + "\n".join(extra_lines_gu)) if extra_lines_gu else ""

    return {
        "slug": slug,
        "category": cat_slug,
        "title_en": title_en,
        "title_gu": title_gu,
        "summary_en": summary_en,
        "summary_gu": summary_gu,
        "department_en": "Gujarat Citizen / Panchayat Format",
        "department_gu": "ગુજરાત નાગરિક / પંચાયત ફોર્મેટ",
        "required_docs_en": ["Aadhaar Card", "Supporting Proof / ID"],
        "required_docs_gu": ["આધાર કાર્ડ", "સંબંધિત પુરાવો"],
        "instructions_en": "Fill all details accurately, preview PDF, print, and submit to the concerned office.",
        "instructions_gu": "તમામ વિગતો ચોકસાઈથી ભરો, PDF પ્રિન્ટ કરો અને સંબંધિત કચેરીએ રજૂ કરો.",
        "official_portal_url": "https://www.digitalgujarat.gov.in/",
        "submission_type": "offline_print",
        "render_mode": "flow_template",
        "badge": badge,
        "search_aliases": aliases,
        "flow_template_en": (
            f"{title_en.upper()}\n\n"
            "Applicant Name: {{full_name}}\n"
            "Father / Husband Name: {{father_husband_name}}\n"
            "DOB: {{dob}}  |  Mobile: {{mobile}}\n"
            "Address: {{address}}, {{village_city}}, Ta. {{taluka}}, Dist. {{district}} - {{pin_code}}"
            f"{extra_en_block}\n\n"
            "Details / Statement:\n{{purpose_details}}\n\n"
            "I declare that the information provided above is true and correct.\n\n"
            "Place: {{village_city}}    Date: {{application_date}}"
        ),
        "flow_template_gu": (
            f"{title_gu}\n\n"
            "અરજદારનું નામ: {{full_name}}\n"
            "પિતા / પતિનું નામ: {{father_husband_name}}\n"
            "જન્મ તારીખ: {{dob}}  |  મોબાઇલ: {{mobile}}\n"
            "સરનામું: {{address}}, ગામ/શહેર {{village_city}}, તા. {{taluka}}, જિ. {{district}} - {{pin_code}}"
            f"{extra_gu_block}\n\n"
            "અરજી / વિગત:\n{{purpose_details}}\n\n"
            "ઉપરોક્ત જણાવેલ તમામ વિગતો મારી જાણ મુજબ સાચી છે.\n\n"
            "સ્થળ: {{village_city}}    તારીખ: {{application_date}}"
        ),
        "download_count": 1250,
        "view_count": 2400,
        "fields": base_fields,
    }


def _standard_applicant_fields(include_income: bool = False, include_land: bool = False) -> list[dict]:
    fields = [
        {
            "section_id": "applicant",
            "section_title_en": "Applicant Details",
            "section_title_gu": "અરજદારની વિગતો",
            "field_key": "full_name",
            "label_en": "Full Name",
            "label_gu": "અરજદારનું પૂરું નામ",
            "placeholder_en": "e.g. Patel Rameshbhai Maganbhai",
            "placeholder_gu": "દા.ત. પટેલ રમેશભાઈ મગનભાઈ",
            "field_type": "text",
            "is_required": True,
            "profile_binding": "applicant.full_name",
            "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.16, "w_pct": 0.44, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
        },
        {
            "section_id": "applicant",
            "section_title_en": "Applicant Details",
            "section_title_gu": "અરજદારની વિગતો",
            "field_key": "father_husband_name",
            "label_en": "Father / Husband Name",
            "label_gu": "પિતા / પતિનું નામ",
            "placeholder_en": "Full name",
            "placeholder_gu": "પૂરું નામ",
            "field_type": "text",
            "is_required": True,
            "profile_binding": "applicant.father_name",
            "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.21, "w_pct": 0.44, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
        },
        {
            "section_id": "applicant",
            "section_title_en": "Applicant Details",
            "section_title_gu": "અરજદારની વિગતો",
            "field_key": "dob",
            "label_en": "Date of Birth",
            "label_gu": "જન્મ તારીખ",
            "placeholder_en": "DD/MM/YYYY",
            "placeholder_gu": "દિન/માસ/વર્ષ",
            "field_type": "date",
            "is_required": True,
            "profile_binding": "applicant.dob",
            "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.26, "w_pct": 0.22, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
        },
        {
            "section_id": "applicant",
            "section_title_en": "Applicant Details",
            "section_title_gu": "અરજદારની વિગતો",
            "field_key": "mobile",
            "label_en": "Mobile Number",
            "label_gu": "મોબાઇલ નંબર",
            "placeholder_en": "10-digit mobile",
            "placeholder_gu": "૧૦ અંકનો મોબાઇલ નંબર",
            "field_type": "number",
            "is_required": True,
            "profile_binding": "applicant.mobile",
            "validation_regex": r"^[0-9]{10}$",
            "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.31, "w_pct": 0.25, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
        },
        {
            "section_id": "address",
            "section_title_en": "Address & Location",
            "section_title_gu": "સરનામું અને સ્થળ",
            "field_key": "address",
            "label_en": "Full Address",
            "label_gu": "સંપૂર્ણ સરનામું",
            "placeholder_en": "House No, Street, Society",
            "placeholder_gu": "મકાન નં., શેરી, સોસાયટી",
            "field_type": "multiline",
            "is_required": True,
            "profile_binding": "applicant.address",
            "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.36, "w_pct": 0.62, "h_pct": 0.065, "font_size_pt": 10.5, "align": "left"},
        },
        {
            "section_id": "address",
            "section_title_en": "Address & Location",
            "section_title_gu": "સરનામું અને સ્થળ",
            "field_key": "village_city",
            "label_en": "Village / City",
            "label_gu": "ગામ / શહેર",
            "placeholder_en": "Village or City",
            "placeholder_gu": "ગામ અથવા શહેર",
            "field_type": "text",
            "is_required": True,
            "profile_binding": "applicant.village",
            "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.445, "w_pct": 0.30, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
        },
        {
            "section_id": "address",
            "section_title_en": "Address & Location",
            "section_title_gu": "સરનામું અને સ્થળ",
            "field_key": "taluka",
            "label_en": "Taluka",
            "label_gu": "તાલુકો",
            "placeholder_en": "Taluka name",
            "placeholder_gu": "તાલુકાનું નામ",
            "field_type": "text",
            "is_required": True,
            "profile_binding": "applicant.taluka",
            "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.495, "w_pct": 0.30, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
        },
        {
            "section_id": "address",
            "section_title_en": "Address & Location",
            "section_title_gu": "સરનામું અને સ્થળ",
            "field_key": "district",
            "label_en": "District",
            "label_gu": "જિલ્લો",
            "placeholder_en": "District name",
            "placeholder_gu": "જિલ્લાનું નામ",
            "field_type": "text",
            "is_required": True,
            "profile_binding": "applicant.district",
            "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.545, "w_pct": 0.30, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
        },
        {
            "section_id": "address",
            "section_title_en": "Address & Location",
            "section_title_gu": "સરનામું અને સ્થળ",
            "field_key": "pin_code",
            "label_en": "PIN Code",
            "label_gu": "પિન કોડ",
            "placeholder_en": "380001",
            "placeholder_gu": "૩૮૦૦૦૧",
            "field_type": "number",
            "is_required": True,
            "profile_binding": "applicant.pin_code",
            "validation_regex": r"^[0-9]{6}$",
            "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.595, "w_pct": 0.20, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
        },
    ]

    if include_income:
        fields.extend([
            {
                "section_id": "purpose",
                "section_title_en": "Income & Purpose",
                "section_title_gu": "આવક અને હેતુ",
                "field_key": "annual_income",
                "label_en": "Annual Family Income (INR)",
                "label_gu": "વાર્ષિક કુટુંબની આવક (રૂ.)",
                "placeholder_en": "e.g. 120000",
                "placeholder_gu": "દા.ત. ૧૨૦૦૦૦",
                "field_type": "number",
                "is_required": True,
                "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.645, "w_pct": 0.28, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
            },
            {
                "section_id": "purpose",
                "section_title_en": "Income & Purpose",
                "section_title_gu": "આવક અને હેતુ",
                "field_key": "purpose",
                "label_en": "Purpose of Certificate",
                "label_gu": "દાખલાનો હેતુ",
                "placeholder_en": "Scholarship / Government Scheme",
                "placeholder_gu": "શિષ્યવૃત્તિ / સરકારી યોજના",
                "field_type": "text",
                "is_required": True,
                "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.695, "w_pct": 0.62, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
            },
        ])

    if include_land:
        fields.extend([
            {
                "section_id": "land",
                "section_title_en": "Land Record Details",
                "section_title_gu": "જમીનની વિગતો",
                "field_key": "survey_number",
                "label_en": "Survey / Block Number",
                "label_gu": "સરવે / બ્લોક નંબર",
                "placeholder_en": "e.g. 142 / 2",
                "placeholder_gu": "દા.ત. ૧૪૨ / ૨",
                "field_type": "text",
                "is_required": True,
                "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.645, "w_pct": 0.30, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
            },
            {
                "section_id": "land",
                "section_title_en": "Land Record Details",
                "section_title_gu": "જમીનની વિગતો",
                "field_key": "khata_number",
                "label_en": "Khata Number",
                "label_gu": "ખાતા નંબર",
                "placeholder_en": "e.g. 48",
                "placeholder_gu": "દા.ત. ૪૮",
                "field_type": "text",
                "is_required": True,
                "placement": {"page": 0, "x_pct": 0.30, "y_pct": 0.695, "w_pct": 0.30, "h_pct": 0.032, "font_size_pt": 11, "align": "left"},
            },
        ])

    fields.extend([
        {
            "section_id": "media",
            "section_title_en": "Photo & Signature",
            "section_title_gu": "ફોટો અને સહી",
            "field_key": "applicant_photo",
            "label_en": "Passport Photo",
            "label_gu": "પાસપોર્ટ ફોટો",
            "field_type": "photo",
            "is_required": False,
            "profile_binding": "applicant.photo_uri",
            "placement": {"page": 0, "x_pct": 0.78, "y_pct": 0.14, "w_pct": 0.14, "h_pct": 0.13},
        },
        {
            "section_id": "media",
            "section_title_en": "Photo & Signature",
            "section_title_gu": "ફોટો અને સહી",
            "field_key": "applicant_signature",
            "label_en": "Applicant Signature",
            "label_gu": "અરજદારની સહી",
            "field_type": "signature",
            "is_required": False,
            "profile_binding": "applicant.signature_uri",
            "placement": {"page": 0, "x_pct": 0.66, "y_pct": 0.81, "w_pct": 0.25, "h_pct": 0.075},
        },
    ])
    return fields


def seed_database(db: Session) -> None:
    if db.query(Category).count() > 0:
        return

    # 1. App Config
    configs = [
        ("app_info", {
            "app_name_en": "Gujarat Forms Assistant",
            "app_name_gu": "ગુજરાત ફોર્મ્સ સહાયક",
            "disclaimer_en": "Independent form preparation assistant. Always verify final submissions on official portals.",
            "disclaimer_gu": "સ્વતંત્ર ફોર્મ તૈયારી સહાયક. અંતિમ સબમિશન પહેલાં સત્તાવાર પોર્ટલ પર ચકાસો.",
            "min_supported_version_code": 1,
        }),
        ("homepage_announcement", {
            "enabled": True,
            "title_en": "Offline Bilingual Form Filling Ready",
            "title_gu": "ઓફલાઇન ગુજરાતી અને અંગ્રેજી ફોર્મ ભરવાની સુવિધા",
            "message_en": "Save your Applicant Profile once and auto-fill supported forms in seconds.",
            "message_gu": "તમારી પ્રોફાઇલ એકવાર સાચવો અને ફોર્મ તરત જ ઓટો-ફિલ કરો.",
        }),
    ]
    for k, v in configs:
        db.add(AppConfig(key=k, value_json=json.dumps(v, ensure_ascii=False)))

    # 2. Categories (12 exact categories)
    cats = {}
    for slug, en, gu, icon, order in CATEGORIES_12:
        c = Category(slug=slug, name_en=en, name_gu=gu, icon_name=icon, sort_order=order)
        db.add(c)
        db.flush()
        cats[slug] = c

    # 3. Forms
    forms_data = [
        {
            "slug": "income-certificate-application",
            "category": "revenue-certificates",
            "title_en": "Income Certificate Application",
            "title_gu": "આવકના દાખલા માટેની અરજી",
            "summary_en": "Application format for family annual income certificate for scholarships and welfare schemes.",
            "summary_gu": "શિષ્યવૃત્તિ અને સરકારી યોજનાઓ માટે કુટુંબની વાર્ષિક આવકનો દાખલો મેળવવા માટેનું ફોર્મ.",
            "department_en": "Revenue Department / Mamlatdar",
            "department_gu": "મહેસૂલ વિભાગ / મામલતદાર કચેરી",
            "required_docs_en": ["Aadhaar Card", "Ration Card", "Electricity Bill", "Self-Declaration / Talati Report"],
            "required_docs_gu": ["આધાર કાર્ડ", "રેશન કાર્ડ", "વીજળી બિલ", "સ્વ-ઘોષણા / તલાટી અહેવાલ"],
            "instructions_en": "Fill applicant details accurately, attach supporting copies, and submit at Jan Seva Kendra or Digital Gujarat.",
            "instructions_gu": "અરજદારની વિગતો ચોકસાઈથી ભરો, જરૂરી પુરાવા જોડો અને જન સેવા કેન્દ્ર અથવા ડિજિટલ ગુજરાત પર રજૂ કરો.",
            "official_portal_url": "https://www.digitalgujarat.gov.in/",
            "submission_type": "both",
            "render_mode": "pdf_overlay",
            "badge": "popular",
            "search_aliases": "aavak, avak, dakhlo, income, certificate, mamlatdar, scholarship",
            "download_count": 4820,
            "view_count": 9100,
            "fields": _standard_applicant_fields(include_income=True),
        },
        {
            "slug": "ews-certificate-state-gujarat",
            "category": "revenue-certificates",
            "title_en": "EWS Certificate (State Govt)",
            "title_gu": "EWS પ્રમાણપત્ર (રાજ્ય સરકાર માટે)",
            "summary_en": "Application format for Economically Weaker Section (EWS) eligibility certificate.",
            "summary_gu": "રાજ્ય સરકારની યોજનાઓ અને પ્રવેશ માટે બિનઅનામત (EWS) પ્રમાણપત્ર મેળવવાનું ફોર્મ.",
            "department_en": "Social Justice & Empowerment / Mamlatdar",
            "department_gu": "સામાજિક ન્યાય અને અધિકારીતા / મામલતદાર",
            "required_docs_en": ["Aadhaar Card", "Income Proof", "School Leaving Certificate", "Ration Card"],
            "required_docs_gu": ["આધાર કાર્ડ", "આવકનો પુરાવો", "શાળા છોડ્યાનું પ્રમાણપત્ર", "રેશન કાર્ડ"],
            "instructions_en": "Verify family income limit eligibility and attach self-declaration.",
            "instructions_gu": "કુટુંબની આવક મર્યાદાની પાત્રતા ચકાસી સ્વ-ઘોષણાપત્ર સાથે અરજી કરો.",
            "official_portal_url": "https://www.digitalgujarat.gov.in/",
            "submission_type": "both",
            "render_mode": "pdf_overlay",
            "badge": "new",
            "search_aliases": "ews, binanamat, economic, certificate, reservation",
            "download_count": 3150,
            "view_count": 6400,
            "fields": _standard_applicant_fields(include_income=True),
        },
        {
            "slug": "aadhaar-address-sarpanch-certificate",
            "category": "gram-panchayat",
            "title_en": "Sarpanch Address Certificate for Aadhaar",
            "title_gu": "આધારકાર્ડ સરનામું સુધારવા સરપંચ દાખલો",
            "summary_en": "Gram Panchayat Sarpanch residence certificate format for Aadhaar address update.",
            "summary_gu": "આધાર કાર્ડમાં સરનામું સુધારવા અથવા નવા આધાર કાર્ડ માટે સરપંચનો રહેઠાણ દાખલો.",
            "department_en": "Gram Panchayat",
            "department_gu": "ગ્રામ પંચાયત કચેરી",
            "required_docs_en": ["Passport Photo", "Ration Card / Voter ID", "Electricity Bill"],
            "required_docs_gu": ["પાસપોર્ટ ફોટો", "રેશન કાર્ડ / ચૂંટણી કાર્ડ", "વીજળી બિલ"],
            "instructions_en": "Generate PDF, paste/print photo, and obtain Sarpanch seal & signature.",
            "instructions_gu": "તૈયાર PDF પ્રિન્ટ કરી સરપંચશ્રીના સહી-સિક્કા મેળવો.",
            "official_portal_url": "https://uidai.gov.in/",
            "submission_type": "offline_print",
            "render_mode": "pdf_overlay",
            "badge": "trending",
            "search_aliases": "aadhar, aadhaar, sarpanch, address, dakhlo, residence, gram panchayat",
            "download_count": 5640,
            "view_count": 10200,
            "fields": _standard_applicant_fields(),
        },
        {
            "slug": "pedhinamu-varsai-gram-panchayat",
            "category": "gram-panchayat",
            "title_en": "Pedhinamu / Family Lineage Tree",
            "title_gu": "પેઢીનામું / વારસાઈ આંબો (ગ્રામ પંચાયત)",
            "summary_en": "Talati / Gram Panchayat lineage pedigree declaration format for inheritance records.",
            "summary_gu": "ગ્રામ પંચાયત કક્ષાએથી તલાટી દ્વારા તૈયાર કરવાનું પેઢીનામું અને વારસાઈ આંબો.",
            "department_en": "Talati-cum-Mantri / Gram Panchayat",
            "department_gu": "તલાટી કમ મંત્રી / ગ્રામ પંચાયત",
            "required_docs_en": ["Death Certificate", "Heirs Aadhaar Copies", "7/12 & 8A Extract", "Panch Witness Signatures"],
            "required_docs_gu": ["મરણનો દાખલો", "વારસદારોના આધાર કાર્ડ", "૭/૧૨ અને ૮-અ ઉતારો", "પંચ સાક્ષીની સહી"],
            "instructions_en": "Use the Family Tree Maker tool for multi-generation diagrams, or fill this form for formal submission.",
            "instructions_gu": "બહુ-પેઢી ચાર્ટ માટે વંશાવળી ટૂલ વાપરો અથવા અરજી માટે આ ફોર્મ ભરો.",
            "official_portal_url": "https://anyror.gujarat.gov.in/",
            "submission_type": "offline_print",
            "render_mode": "pdf_overlay",
            "badge": "trending",
            "search_aliases": "pedhinamu, varsai, varasai, aambo, lineage, talati, family tree",
            "download_count": 6210,
            "view_count": 11900,
            "fields": _standard_applicant_fields(include_land=True),
        },
        {
            "slug": "agri-land-consolidation-application",
            "category": "land-edhara",
            "title_en": "Agricultural Land Consolidation Application",
            "title_gu": "ખેતીની જમીન એકત્ર કરવા અંગેની અરજી",
            "summary_en": "Application to merge adjacent old-tenure agricultural survey numbers into a single survey block.",
            "summary_gu": "જૂની શરતની એક જ શેઢે આવેલી ખેતીની જમીનો એકત્ર કરી એક સરવે નંબર બનાવવાની અરજી.",
            "department_en": "Revenue / e-Dhara Kendra",
            "department_gu": "મહેસૂલ / ઇ-ધરા કેન્દ્ર",
            "required_docs_en": ["7/12 & 8A Copies", "Village Map Copy", "Co-owners Consent"],
            "required_docs_gu": ["૭/૧૨ અને ૮-અ ની નકલ", "ગામના નકશાની નકલ", "સહ-ખાતેદારોની સંમતિ"],
            "instructions_en": "Enter exact survey & khata numbers before printing and submitting to Taluka Mamlatdar.",
            "instructions_gu": "સરવે અને ખાતા નંબરની ચોક્કસ વિગત ભરી મામલતદાર કચેરીએ રજૂ કરો.",
            "official_portal_url": "https://iora.gujarat.gov.in/",
            "submission_type": "both",
            "render_mode": "pdf_overlay",
            "badge": "new",
            "search_aliases": "kheti, jamin, land, ekatra, consolidation, edhara, survey, 7/12",
            "download_count": 2190,
            "view_count": 4800,
            "fields": _standard_applicant_fields(include_land=True),
        },
        {
            "slug": "ration-card-name-addition",
            "category": "ration-card",
            "title_en": "Ration Card Member Addition Form",
            "title_gu": "રેશન કાર્ડમાં નવું નામ ઉમેરવા માટેનું ફોર્મ",
            "summary_en": "Application format to add a newborn or family member to an existing Gujarat Ration Card.",
            "summary_gu": "હાલના રેશન કાર્ડમાં નવું નામ ઉમેરવા અથવા સુધારો કરવા માટેની અરજી.",
            "department_en": "Food & Civil Supplies",
            "department_gu": "અન્ન અને નાગરિક પુરવઠા વિભાગ",
            "required_docs_en": ["Original Ration Card", "Birth Certificate / Marriage Certificate", "Aadhaar Card"],
            "required_docs_gu": ["મૂળ રેશન કાર્ડ", "જન્મ/લગ્ન નોંધણી પ્રમાણપત્ર", "આધાર કાર્ડ"],
            "instructions_en": "Prepare filled PDF and verify details with Digital Gujarat Ration Card service.",
            "instructions_gu": "વિગતો ભરી PDF તૈયાર કરો અને ડિજિટલ ગુજરાત મારફતે અરજી સબમિટ કરો.",
            "official_portal_url": "https://www.digitalgujarat.gov.in/",
            "submission_type": "online_assisted",
            "render_mode": "pdf_overlay",
            "badge": "popular",
            "search_aliases": "ration, nfsa, name add, form 2, form 3, civil supplies",
            "download_count": 4120,
            "view_count": 7900,
            "fields": _standard_applicant_fields(),
        },
        {
            "slug": "self-declaration-affidavit-flow",
            "category": "affidavits-rti",
            "title_en": "General Self-Declaration (Swa-Ghoshana)",
            "title_gu": "સામાન્ય સ્વ-ઘોષણાપત્ર (Self-Declaration)",
            "summary_en": "Auto-formatted printable self-declaration document with dynamic paragraph layout.",
            "summary_gu": "અરજદારની વિગતો મુજબ આપમેળે ગોઠવાતું સ્વ-ઘોષણાપત્ર (PDF પ્રિન્ટ માટે તૈયાર).",
            "department_en": "Self-Attested Document",
            "department_gu": "સ્વ-પ્રમાણિત દસ્તાવેજ",
            "required_docs_en": ["Aadhaar Card Copy"],
            "required_docs_gu": ["આધાર કાર્ડની નકલ"],
            "instructions_en": "Fill your personal details and declaration statement; the app formats a clean multi-line PDF.",
            "instructions_gu": "તમારી વિગતો અને ઘોષણા લખો; એપ સ્વચ્છ PDF બનાવી આપશે.",
            "official_portal_url": "",
            "submission_type": "offline_print",
            "render_mode": "flow_template",
            "badge": "trending",
            "search_aliases": "swa ghoshana, self declaration, affidavit, sogandnamu, bahindhari",
            "flow_template_en": (
                "SELF-DECLARATION\n\n"
                "I, {{full_name}}, Son/Daughter/Wife of {{father_husband_name}}, "
                "Date of Birth {{dob}}, residing at {{address}}, Village/City {{village_city}}, "
                "Taluka {{taluka}}, District {{district}} - {{pin_code}} (Mobile: {{mobile}}), "
                "do hereby solemnly declare as follows:\n\n"
                "{{declaration_body}}\n\n"
                "I declare that the information stated above is true and correct to the best of my knowledge.\n\n"
                "Place: {{village_city}}\n"
                "Date: {{declaration_date}}"
            ),
            "flow_template_gu": (
                "સ્વ-ઘોષણાપત્ર\n\n"
                "હું નીચે સહી કરનાર {{full_name}}, પિતા/પતિનું નામ {{father_husband_name}}, "
                "જન્મ તારીખ {{dob}}, રહેવાસી: {{address}}, ગામ/શહેર {{village_city}}, "
                "તાલુકો {{taluka}}, જિલ્લો {{district}} - {{pin_code}} (મોબાઇલ: {{mobile}}), "
                "આથી સત્યપૂર્વક જાહેર કરું છું કે:\n\n"
                "{{declaration_body}}\n\n"
                "ઉપરોક્ત જણાવેલ તમામ વિગતો મારી જાણ અને સમજ મુજબ સાચી અને ખરી છે.\n\n"
                "સ્થળ: {{village_city}}\n"
                "તારીખ: {{declaration_date}}"
            ),
            "download_count": 3890,
            "view_count": 7200,
            "fields": [
                *_standard_applicant_fields()[:9],
                {
                    "section_id": "declaration",
                    "section_title_en": "Declaration Statement",
                    "section_title_gu": "ઘોષણાની વિગત",
                    "field_key": "declaration_body",
                    "label_en": "Declaration Statement",
                    "label_gu": "ઘોષણાનું લખાણ",
                    "placeholder_en": "State the purpose and facts clearly...",
                    "placeholder_gu": "ઘોષણાનો હેતુ અને વિગતો લખો...",
                    "field_type": "multiline",
                    "is_required": True,
                    "placement": {},
                },
                {
                    "section_id": "declaration",
                    "section_title_en": "Declaration Statement",
                    "section_title_gu": "ઘોષણાની વિગત",
                    "field_key": "declaration_date",
                    "label_en": "Declaration Date",
                    "label_gu": "તારીખ",
                    "placeholder_en": "DD/MM/YYYY",
                    "placeholder_gu": "દિન/માસ/વર્ષ",
                    "field_type": "date",
                    "is_required": True,
                    "placement": {},
                },
                _standard_applicant_fields()[-1],  # signature
            ],
        },
        {
            "slug": "rti-information-request-gujarat",
            "category": "affidavits-rti",
            "title_en": "RTI Application (Right to Information)",
            "title_gu": "માહિતી અધિકાર અરજી (RTI - ૨૦૦૫)",
            "summary_en": "Cleanly formatted RTI application addressed to the Public Information Officer (PIO).",
            "summary_gu": "જાહેર માહિતી અધિકારીશ્રીને સંબોધીને લખવાની RTI અરજીનું તૈયાર ફોર્મેટ.",
            "department_en": "Public Information Officer (Any Dept)",
            "department_gu": "જાહેર માહિતી અધિકારી",
            "required_docs_en": ["Rs. 20 Court Fee Stamp / IPO"],
            "required_docs_gu": ["રૂ. ૨૦ ની કોર્ટ ફી ટિકિટ / પોસ્ટલ ઓર્ડર"],
            "instructions_en": "Enter the department address and specific questions, export PDF, affix court fee stamp.",
            "instructions_gu": "વિભાગનું નામ અને સ્પષ્ટ પ્રશ્નો ભરી PDF પ્રિન્ટ કરો અને નિયત ફી ટિકિટ લગાવો.",
            "official_portal_url": "https://onlinerti.gujarat.gov.in/",
            "submission_type": "both",
            "render_mode": "flow_template",
            "badge": "upcoming",
            "search_aliases": "rti, mahiti adhikar, pio, information, 2005",
            "flow_template_en": (
                "APPLICATION UNDER RIGHT TO INFORMATION ACT, 2005\n\n"
                "To,\nThe Public Information Officer (PIO),\n{{pio_office}}\n\n"
                "Applicant: {{full_name}}\n"
                "Address: {{address}}, {{village_city}}, Ta. {{taluka}}, Dist. {{district}} - {{pin_code}}\n"
                "Mobile: {{mobile}}\n\n"
                "Subject: Request for information under RTI Act, 2005.\n\n"
                "Information Requested:\n{{rti_questions}}\n\n"
                "I have attached the prescribed application fee."
            ),
            "flow_template_gu": (
                "માહિતી મેળવવાના અધિકાર અધિનિયમ - ૨૦૦૫ હેઠળ અરજી\n\n"
                "પ્રતિ,\nજાહેર માહિતી અધિકારીશ્રી,\n{{pio_office}}\n\n"
                "અરજદાર: {{full_name}}\n"
                "સરનામું: {{address}}, {{village_city}}, તા. {{taluka}}, જિ. {{district}} - {{pin_code}}\n"
                "મોબાઇલ: {{mobile}}\n\n"
                "વિષય: RTI અધિનિયમ-૨૦૦૫ હેઠળ માહિતી પૂરી પાડવા બાબત.\n\n"
                "માંગેલ માહિતીની વિગત:\n{{rti_questions}}\n\n"
                "નિયત અરજી ફી આ સાથે સામેલ કરેલ છે."
            ),
            "download_count": 1750,
            "view_count": 3600,
            "fields": [
                *_standard_applicant_fields()[:9],
                {
                    "section_id": "rti",
                    "section_title_en": "RTI Details",
                    "section_title_gu": "RTI વિગતો",
                    "field_key": "pio_office",
                    "label_en": "Department / PIO Office Name",
                    "label_gu": "કચેરી / વિભાગનું નામ",
                    "placeholder_en": "e.g. Mamlatdar Office, Taluka...",
                    "placeholder_gu": "દા.ત. મામલતદાર કચેરી, તાલુકો...",
                    "field_type": "text",
                    "is_required": True,
                    "placement": {},
                },
                {
                    "section_id": "rti",
                    "section_title_en": "RTI Details",
                    "section_title_gu": "RTI વિગતો",
                    "field_key": "rti_questions",
                    "label_en": "Questions / Information Requested",
                    "label_gu": "માંગવાની થતી માહિતી (પ્રશ્નો)",
                    "placeholder_en": "1. ... \n2. ...",
                    "placeholder_gu": "૧. ...\n૨. ...",
                    "field_type": "multiline",
                    "is_required": True,
                    "placement": {},
                },
                _standard_applicant_fields()[-1],
            ],
        },
        {
            "slug": "non-creamy-layer-certificate",
            "category": "revenue-certificates",
            "title_en": "Non-Creamy Layer Certificate (SEBC/OBC)",
            "title_gu": "નોન-ક્રીમી લેયર પ્રમાણપત્ર (SEBC/OBC)",
            "summary_en": "Application format for State/Central SEBC Non-Creamy Layer eligibility certificate.",
            "summary_gu": "સામાજિક અને શૈક્ષણિક પછાત વર્ગ (SEBC) માટે નોન-ક્રીમી લેયર પ્રમાણપત્ર મેળવવાનું ફોર્મ.",
            "department_en": "Social Welfare / Mamlatdar",
            "department_gu": "સમાજ કલ્યાણ / મામલતદાર કચેરી",
            "required_docs_en": ["Caste Certificate", "3 Years Income Proof", "Aadhaar Card", "School Leaving Certificate"],
            "required_docs_gu": ["જાતિનો દાખલો", "૩ વર્ષના આવકના પુરાવા", "આધાર કાર્ડ", "શાળા છોડ્યાનું પ્રમાણપત્ર"],
            "instructions_en": "Include last 3 financial years family income details and submit at Jan Seva Kendra.",
            "instructions_gu": "છેલ્લા ૩ નાણાકીય વર્ષની આવકની વિગત ભરી જન સેવા કેન્દ્ર પર રજૂ કરો.",
            "official_portal_url": "https://www.digitalgujarat.gov.in/",
            "submission_type": "both",
            "render_mode": "pdf_overlay",
            "badge": "popular",
            "search_aliases": "non creamy layer, ncl, sebc, obc, bakshipanch",
            "download_count": 4450,
            "view_count": 8300,
            "fields": _standard_applicant_fields(include_income=True),
        },
        {
            "slug": "caste-certificate-application",
            "category": "revenue-certificates",
            "title_en": "Caste Certificate (SC / ST / SEBC)",
            "title_gu": "જાતિ અંગેનો દાખલો (SC / ST / SEBC)",
            "summary_en": "Application format for official Caste Certificate in Gujarat.",
            "summary_gu": "SC, ST અથવા SEBC જાતિનું પ્રમાણપત્ર મેળવવા માટેની અરજીનું ફોર્મ.",
            "department_en": "Social Justice & Tribal Development",
            "department_gu": "સામાજિક ન્યાય / આદિજાતિ વિકાસ",
            "required_docs_en": ["Father/Relative School LC", "Ration Card", "Aadhaar Card", "Pedhinamu"],
            "required_docs_gu": ["પિતા/કાકાનું શાળા છોડ્યાનું પ્રમાણપત્ર", "રેશન કાર્ડ", "આધાર કાર્ડ", "પેઢીનામું"],
            "instructions_en": "Attach lineage proof mentioning caste and verify on Digital Gujarat.",
            "instructions_gu": "જાતિ દર્શાવતા પારિવારિક પુરાવા જોડી ડિજિટલ ગુજરાત પર અરજી કરો.",
            "official_portal_url": "https://www.digitalgujarat.gov.in/",
            "submission_type": "both",
            "render_mode": "pdf_overlay",
            "badge": "popular",
            "search_aliases": "jati, caste, dakhlo, sc, st, sebc, obc",
            "download_count": 3980,
            "view_count": 7600,
            "fields": _standard_applicant_fields(),
        },
        {
            "slug": "domicile-residence-certificate",
            "category": "revenue-certificates",
            "title_en": "Domicile Certificate (Gujarat Residence)",
            "title_gu": "ડોમિસાઇલ / રહેઠાણ પ્રમાણપત્ર",
            "summary_en": "Application format certifying 10+ years continuous residence in Gujarat.",
            "summary_gu": "ગુજરાતમાં ૧૦+ વર્ષના કાયમી વસવાટ માટેનું ડોમિસાઇલ પ્રમાણપત્ર ફોર્મ.",
            "department_en": "Mamlatdar / Police Commissionerate",
            "department_gu": "મામલતદાર / પોલીસ કમિશનર કચેરી",
            "required_docs_en": ["10 Years Residence Proof", "School LC / Marksheets", "Electricity Bill", "Aadhaar Card"],
            "required_docs_gu": ["૧૦ વર્ષના રહેઠાણના પુરાવા", "શાળાનું પ્રમાણપત્ર", "વીજળી બિલ", "આધાર કાર્ડ"],
            "instructions_en": "Compile continuous residence proof for the last 10 years before submission.",
            "instructions_gu": "છેલ્લા ૧૦ વર્ષના વસવાટના પુરાવા સાથે અરજી તૈયાર કરો.",
            "official_portal_url": "https://www.digitalgujarat.gov.in/",
            "submission_type": "both",
            "render_mode": "pdf_overlay",
            "badge": "new",
            "search_aliases": "domicile, rahethan, residence, mul nivasi",
            "download_count": 2840,
            "view_count": 5200,
            "fields": _standard_applicant_fields(),
        },
        {
            "slug": "sarpanch-character-certificate",
            "category": "gram-panchayat",
            "title_en": "Character Certificate (Sarpanch)",
            "title_gu": "ચારિત્ર્ય અંગેનો દાખલો (ગ્રામ પંચાયત)",
            "summary_en": "Good character certificate issued by Gram Panchayat Sarpanch for employment/verification.",
            "summary_gu": "નોકરી કે વેરિફિકેશન માટે ગ્રામ પંચાયત સરપંચ દ્વારા અપાતો સારા ચારિત્ર્યનો દાખલો.",
            "department_en": "Gram Panchayat",
            "department_gu": "ગ્રામ પંચાયત કચેરી",
            "required_docs_en": ["Aadhaar Card", "Passport Photo", "Voter ID"],
            "required_docs_gu": ["આધાર કાર્ડ", "પાસપોર્ટ ફોટો", "ચૂંટણી કાર્ડ"],
            "instructions_en": "Print filled PDF and obtain Sarpanch / Talati endorsement.",
            "instructions_gu": "ભરેલી PDF પ્રિન્ટ કરી સરપંચશ્રીની સહી-સિક્કા કરાવો.",
            "official_portal_url": "",
            "submission_type": "offline_print",
            "render_mode": "pdf_overlay",
            "badge": "new",
            "search_aliases": "charitra, character, sarpanch, dakhlo",
            "download_count": 2310,
            "view_count": 4100,
            "fields": _standard_applicant_fields(),
        },
        {
            "slug": "gram-panchayat-voucher-form-15",
            "category": "gram-panchayat",
            "title_en": "Namuno 15 (Gram Panchayat Voucher Form)",
            "title_gu": "નમુનો - ૧૫ (ગ્રામ પંચાયત વાઉચર ફોર્મ)",
            "summary_en": "Financial expenditure voucher form No. 15 for Gram Panchayat accounting with bills.",
            "summary_gu": "ગ્રામ પંચાયત નાણાકીય હિસાબ અને બિલ ચૂકવણી માટેનું નમુનો નં. ૧૫ વાઉચર ફોર્મ.",
            "department_en": "Gram Panchayat Accounts",
            "department_gu": "ગ્રામ પંચાયત હિસાબી શાખા",
            "required_docs_en": ["Original Bill / Invoice", "Gram Sabha / Committee Resolution"],
            "required_docs_gu": ["મૂળ બિલ / રસીદ", "પંચાયત ઠરાવની નકલ"],
            "instructions_en": "Fill payee & expenditure details, export PDF, and attach supporting bills.",
            "instructions_gu": "ખર્ચ અને લેનારની વિગત ભરી PDF સાથે બિલ જોડો.",
            "official_portal_url": "",
            "submission_type": "offline_print",
            "render_mode": "pdf_overlay",
            "badge": "trending",
            "search_aliases": "namuno 15, voucher, gram panchayat, bill, hisab",
            "download_count": 3420,
            "view_count": 6800,
            "fields": _standard_applicant_fields(include_income=True),
        },
        {
            "slug": "hayati-ma-hakk-dakhal-land",
            "category": "land-edhara",
            "title_en": "Hayati Ma Hakk Dakhal (Co-Share Addition)",
            "title_gu": "હયાતીમાં હક્ક દાખલ કરવાની અરજી",
            "summary_en": "e-Dhara application for adding family heirs' names to agricultural land during owner's lifetime.",
            "summary_gu": "ખેતીની જમીનમાં ખાતેદારની હયાતીમાં વારસદારોના નામ દાખલ કરવા માટેની ઇ-ધરા અરજી.",
            "department_en": "Revenue / e-Dhara Kendra",
            "department_gu": "મહેસૂલ / ઇ-ધરા કેન્દ્ર",
            "required_docs_en": ["7/12 & 8A Extract", "Pedhinamu", "Consent Affidavit", "Aadhaar Cards"],
            "required_docs_gu": ["૭/૧૨ અને ૮-અ ઉતારો", "પેઢીનામું", "સંમતિ સોગંદનામું", "આધાર કાર્ડ"],
            "instructions_en": "Enter survey & khata details, print, and submit with notarized consent at e-Dhara.",
            "instructions_gu": "સરવે અને ખાતા નંબર ભરી સંમતિપત્ર સાથે ઇ-ધરા કેન્દ્ર પર રજૂ કરો.",
            "official_portal_url": "https://iora.gujarat.gov.in/",
            "submission_type": "offline_print",
            "render_mode": "pdf_overlay",
            "badge": "trending",
            "search_aliases": "hayati, hakk dakhal, edhara, jamin, 7/12, mutation",
            "download_count": 4190,
            "view_count": 7800,
            "fields": _standard_applicant_fields(include_land=True),
        },
        {
            "slug": "varsai-mutation-entry-edhara",
            "category": "land-edhara",
            "title_en": "Varsai (Inheritance) Mutation Entry Form",
            "title_gu": "વારસાઈ નોંધ દાખલ કરવાની અરજી",
            "summary_en": "e-Dhara inheritance mutation form to transfer deceased holder's land to legal heirs.",
            "summary_gu": "મૃતક ખાતેદારની જમીનમાં વારસદારોના નામ દાખલ કરવા માટેની વારસાઈ અરજી.",
            "department_en": "Revenue / e-Dhara Kendra",
            "department_gu": "મહેસૂલ / ઇ-ધરા કેન્દ્ર",
            "required_docs_en": ["Death Certificate", "Pedhinamu (Talati)", "7/12 & 8A", "Heirs IDs"],
            "required_docs_gu": ["મરણનો દાખલો", "તલાટીનું પેઢીનામું", "૭/૧૨ અને ૮-અ", "વારસદારોના પુરાવા"],
            "instructions_en": "Attach Talati-certified Pedhinamu and death certificate before submitting at e-Dhara.",
            "instructions_gu": "તલાટી પ્રમાણિત પેઢીનામું અને મરણના દાખલા સાથે ઇ-ધરામાં રજૂ કરો.",
            "official_portal_url": "https://anyror.gujarat.gov.in/",
            "submission_type": "offline_print",
            "render_mode": "pdf_overlay",
            "badge": "popular",
            "search_aliases": "varsai, varasai, inheritance, nondh, edhara, 7/12",
            "download_count": 4780,
            "view_count": 8900,
            "fields": _standard_applicant_fields(include_land=True),
        },
        {
            "slug": "rto-learning-driving-license-prep",
            "category": "transport-rto",
            "title_en": "RTO Form 2 (Learner / Driving Licence Prep)",
            "title_gu": "RTO ફોર્મ નં. ૨ (લર્નિંગ / ડ્રાઇવિંગ લાઇસન્સ)",
            "summary_en": "Applicant preparation sheet for Gujarat RTO Learner/Driving Licence & Sarathi portal.",
            "summary_gu": "ગુજરાત RTO લર્નિંગ અને ડ્રાઇવિંગ લાઇસન્સ અરજી માટેની તૈયારી વિગતોનું ફોર્મ.",
            "department_en": "Regional Transport Office (RTO)",
            "department_gu": "પ્રાદેશિક વાહન વ્યવહાર કચેરી (RTO)",
            "required_docs_en": ["Aadhaar Card", "Age Proof (LC/Birth Cert)", "Form 1A Medical (if 40+)", "Passport Photo"],
            "required_docs_gu": ["આધાર કાર્ડ", "ઉંમરનો પુરાવો", "ફોર્મ ૧-અ મેડિકલ (૪૦+ માટે)", "પાસપોર્ટ ફોટો"],
            "instructions_en": "Prepare all details, resize photo/signature using Tools, then submit via Parivahan Sarathi.",
            "instructions_gu": "વિગતો ભરી ટૂલ્સથી ફોટો/સહી સાઈઝ તૈયાર કરી પરિવહન સારથી પોર્ટલ પર અરજી કરો.",
            "official_portal_url": "https://sarathi.parivahan.gov.in/",
            "submission_type": "online_assisted",
            "render_mode": "pdf_overlay",
            "badge": "upcoming",
            "search_aliases": "rto, driving, license, licence, sarathi, form 2, parivahan",
            "download_count": 1950,
            "view_count": 3900,
            "fields": _standard_applicant_fields(),
        },
        *[
            {
                **extra,
                "category": (
                    "marriage-registration"
                    if "marriage" in extra["slug"]
                    else CATEGORY_ALIAS.get(extra["category"], extra["category"])
                ),
                "fields": _standard_applicant_fields(
                    include_land=("land" in extra["category"] or "ews" in extra["slug"])
                ),
            }
            for extra in EXTRA_OFFICIAL_FORMS
        ],
    ]

    existing_slugs = {item["slug"] for item in forms_data}
    for row in FULL_FORMS_CATALOG:
        if row[0] not in existing_slugs:
            forms_data.append(_build_flow_form_entry(row))
            existing_slugs.add(row[0])

    uploads_root = Path(settings.upload_dir)
    for item in forms_data:
        cat_key = CATEGORY_ALIAS.get(item["category"], item["category"])
        if item["slug"] == "aadhaar-address-sarpanch-certificate":
            cat_key = "gp-certificates"
        elif item["slug"] == "sarpanch-character-certificate":
            cat_key = "gp-certificates"
        cat = cats[cat_key]
        f = Form(
            slug=item["slug"],
            category_id=cat.id,
            title_en=item["title_en"],
            title_gu=item["title_gu"],
            summary_en=item["summary_en"],
            summary_gu=item["summary_gu"],
            department_en=item["department_en"],
            department_gu=item["department_gu"],
            required_docs_en=json.dumps(item["required_docs_en"], ensure_ascii=False),
            required_docs_gu=json.dumps(item["required_docs_gu"], ensure_ascii=False),
            instructions_en=item["instructions_en"],
            instructions_gu=item["instructions_gu"],
            official_portal_url=item["official_portal_url"],
            submission_type="offline_form" if item["slug"] in CALIBRATED_OFFICIAL_FIELDS else item["submission_type"],
            render_mode="pdf_overlay" if item["slug"] in CALIBRATED_OFFICIAL_FIELDS else item["render_mode"],
            badge=item["badge"],
            language="both",
            search_aliases=item["search_aliases"],
            flow_template_en=item.get("flow_template_en", ""),
            flow_template_gu=item.get("flow_template_gu", ""),
            is_fillable=True,
            version=1,
            download_count=item["download_count"],
            view_count=item["view_count"],
        )
        db.add(f)
        db.flush()

        effective_fields = CALIBRATED_OFFICIAL_FIELDS.get(item["slug"], item["fields"])
        for idx, fld in enumerate(effective_fields):
            db.add(
                FormField(
                    form_id=f.id,
                    section_id=fld.get("section_id", "general"),
                    section_title_en=fld.get("section_title_en", "General"),
                    section_title_gu=fld.get("section_title_gu", "સામાન્ય"),
                    field_key=fld["field_key"],
                    label_en=fld["label_en"],
                    label_gu=fld["label_gu"],
                    placeholder_en=fld.get("placeholder_en", ""),
                    placeholder_gu=fld.get("placeholder_gu", ""),
                    field_type=fld.get("field_type", "text"),
                    is_required=fld.get("is_required", True),
                    options_json=json.dumps(fld.get("options", []), ensure_ascii=False),
                    profile_binding=fld.get("profile_binding", ""),
                    validation_regex=fld.get("validation_regex", ""),
                    placement_json=json.dumps(fld.get("placement", {})),
                    sort_order=idx,
                )
            )

        # Generate sample PDF template for pdf_overlay forms (flow_template forms render directly)
        if item["render_mode"] == "pdf_overlay":
            pdf_path = uploads_root / f"{f.slug}.pdf"
            size, sha, pages = generate_fillable_blank_pdf(
                output_path=pdf_path,
                header_title=item["title_en"],
                header_subtitle=f"Department: {item['department_en']}  |  Sample Blank Template",
                fields=effective_fields,
            )
            db.add(
                FormFile(
                    form_id=f.id,
                    file_type="blank_pdf",
                    file_name=f"{f.slug}.pdf",
                    storage_path=str(pdf_path),
                    mime_type="application/pdf",
                    file_size_bytes=size,
                    sha256_hash=sha,
                    page_count=pages,
                )
            )

    # 4. All 18 Utility Tools (aligned with observed /tools catalog)
    tools_data = [
        ("images-to-pdf", "Images to PDF", "ઈમેજમાંથી PDF બનાવો", "Convert gallery photos into a clean multi-page PDF.", "એક કે વધુ ફોટામાંથી સરળતાથી PDF બનાવો.", "pdf", "Most Used"),
        ("pdf-merge", "PDF Merge", "PDF ફાઈલો મર્જ કરો", "Combine multiple PDF documents into one file.", "એકથી વધુ PDF ફાઈલોને જોડીને એક PDF બનાવો.", "pdf", "Most Used"),
        ("pdf-page-organizer", "PDF Page Organizer", "PDF પાનાં ગોઠવો", "Reorder, rotate, or remove pages in a PDF.", "PDFનાં પાનાંનો ક્રમ બદલો અથવા દૂર કરો.", "pdf", "New"),
        ("compress-pdf", "Compress PDF", "PDF સાઇઝ ઘટાડો", "Reduce PDF file size for portal uploads.", "ઓનલાઈન અપલોડ માટે PDFની સાઇઝ ઘટાડો.", "pdf", "New"),
        ("reduce-image-size", "Image Size Reducer (KB/MB)", "ઈમેજ સાઈઝ KB/MB માં ઘટાડો", "Compress JPG/PNG/WebP to an exact target KB.", "ફોટાની સાઈઝ જરૂરી KB મુજબ ઓછી કરો.", "image", "Recommended"),
        ("passport-photo-maker", "Passport Photo Maker", "પાસપોર્ટ સાઈઝ ફોટો બનાવો", "Crop photo to passport size and export JPG or PDF sheet.", "ફોટો ક્રોપ કરી પાસપોર્ટ સાઈઝ JPG અથવા PDF બનાવો.", "image", "Popular"),
        ("signature-resizer", "Signature Resizer", "સિગ્નેચર રિસાઈઝર", "Resize signature to required pixel dimensions and KB size.", "સરકારી ફોર્મ માટે સહી જરૂરી px અને KB માં તૈયાર કરો.", "image", "Recommended"),
        ("area-unit-converter", "Area Unit Converter", "વિસ્તાર એકમ રૂપાંતર", "Convert Vigha, Guntha, Acre, Hectare, Sq.Ft & Sq.Meter.", "વીઘા, ગુંઠા, એકર, હેક્ટર અને ચો.ફૂટનું રૂપાંતર કરો.", "land", "Popular"),
        ("market-value-stamp-duty", "Market Value & Stamp Duty", "માર્કેટ વેલ્યુ પરથી સ્ટેમ્પ ડ્યુટી", "Calculate estimated Gujarat stamp duty & registration fee.", "મિલકતની કિંમત મુજબ સ્ટેમ્પ ડ્યુટી અને રજીસ્ટ્રેશન ફી ગણો.", "land", "Trending"),
        ("mortgage-stamp-duty", "Mortgage Stamp Duty Calculator", "મોર્ટગેજ સ્ટેમ્પ ડ્યુટી ગણો", "Estimate mortgage stamp duty from loan amount.", "લોન રકમ પરથી અંદાજિત મોર્ટગેજ સ્ટેમ્પ ડ્યુટી ગણો.", "land", "Trending"),
        ("open-land-stamp-duty", "Agri / Open Land Stamp Duty", "ખેતી / બિનખેતી જમીન સ્ટેમ્પ ડ્યુટી", "Estimate stamp duty for agricultural or NA open land.", "ખેતી તથા બિનખેતી ખુલ્લી જમીનની સ્ટેમ્પ ડ્યુટી ગણો.", "land", "Recommended"),
        ("cash-denomination-calculator", "Cash Denomination Calculator", "નોટ ગણતરી કેલ્ક્યુલેટર", "Tally currency notes (₹500, ₹200, ₹100...) and coins.", "રોકડ રકમની નોટ મુજબ ઝડપી ગણતરી કરો.", "calculator", "New"),
        ("qr-code-generator", "QR Code Generator", "QR કોડ બનાવો", "Create and share QR codes for URLs, phones, or text.", "લિંક, મોબાઈલ નંબર કે લખાણ માટે તરત QR કોડ બનાવો.", "calculator", "New"),
        ("all-in-one-calculator", "All-in-One Calculator", "ઓલ-ઇન-વન કેલ્ક્યુલેટર", "Age, Loan EMI, SIP, and BMI calculators in one screen.", "ઉંમર, EMI, SIP અને BMI કેલ્ક્યુલેટર એક જ જગ્યાએ.", "calculator", "Popular"),
        ("family-tree-maker", "Family Tree Maker (Pedhinamu)", "વંશાવળી બનાવો", "Build generation-wise family tree and export clean PDF.", "પેઢીવાર કુટુંબની વિગતો સાથે સુંદર વંશાવળી PDF બનાવો.", "pdf", "New"),
    ]
    for idx, (slug, t_en, t_gu, d_en, d_gu, tag, badge) in enumerate(tools_data, start=1):
        db.add(
            ToolItem(
                slug=slug,
                title_en=t_en,
                title_gu=t_gu,
                description_en=d_en,
                description_gu=d_gu,
                category_tag=tag,
                badge=badge,
                execution_mode="on_device",
                sort_order=idx,
            )
        )

    db.commit()
