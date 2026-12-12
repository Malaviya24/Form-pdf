import os
import re
import sys
import zipfile
from xml.etree import ElementTree as ET

ROOT = r"e:\Paid Project\court-forms"
DOCX_DIR = os.path.join(ROOT, "templates", "docx")
WORD_DIR = os.path.join(ROOT, "word-forms")
MIGRATIONS_DIR = os.path.join(ROOT, "worker", "migrations")

RAW_DATE_SKEL_RE = re.compile(
    r"(?:\b0{1,2}\s*/\s*0{1,2}\s*/\s*(?:20|૨૦|00)[_\d]*|_{2,}\s*/\s*_{2,}\s*/\s*(?:20|૨૦)?[_\d]*|\bDD\s*/\s*MM\s*/\s*YYYY\b)",
    re.IGNORECASE,
)


def load_sql_fields(slug: str) -> set[str]:
    fields = set()
    form_id = None
    for fn in sorted(os.listdir(MIGRATIONS_DIR)):
        if not fn.endswith(".sql"):
            continue
        sql = open(os.path.join(MIGRATIONS_DIR, fn), "r", encoding="utf-8").read()
        m = re.search(rf"\(\s*'(form-\d+)',\s*'{re.escape(slug)}'", sql, re.MULTILINE)
        if m:
            form_id = m.group(1)
    if not form_id:
        return fields

    for fn in sorted(os.listdir(MIGRATIONS_DIR)):
        if not fn.endswith(".sql"):
            continue
        sql = open(os.path.join(MIGRATIONS_DIR, fn), "r", encoding="utf-8").read()
        for fk in re.findall(rf"\('{form_id}-[^']+',\s*'{form_id}',\s*'([^']+)'", sql):
            fields.add(fk)
        for fk in re.findall(rf"DELETE FROM form_fields WHERE form_id = '{form_id}' AND field_key = '([^']+)'", sql):
            fields.discard(fk)
    return fields


def inspect_docx(path: str):
    placeholders = set()
    unbolded = []
    bad_color_ans = []
    heavy_static = []
    raw_date_skels = []
    with zipfile.ZipFile(path, "r") as zf:
        for name in zf.namelist():
            if not re.match(r"word/(document|header\d*|footer\d*)\.xml$", name):
                continue
            xml_bytes = zf.read(name)
            root = ET.fromstring(xml_bytes)
            ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
            w_val = f"{{{ns['w']}}}val"
            for p in root.findall(".//w:p", ns):
                runs = p.findall(".//w:r", ns)
                full_text = "".join((t.text or "") for t in p.findall(".//w:t", ns))
                for m in re.finditer(r"\{\{([^{}]+)\}\}", full_text):
                    key = m.group(1).strip().lstrip("%")
                    placeholders.add(key)
                if RAW_DATE_SKEL_RE.search(full_text):
                    raw_date_skels.append(full_text.strip()[:60])
                for r in runs:
                    rt = "".join((t.text or "") for t in r.findall("w:t", ns))
                    rPr = r.find("w:rPr", ns)
                    col_el = rPr.find("w:color", ns) if rPr is not None else None
                    col_val = (col_el.attrib.get(w_val) or "").upper() if col_el is not None else ""
                    if "{{" in rt:
                        is_bold = rPr is not None and rPr.find("w:b", ns) is not None
                        is_bcs = rPr is not None and rPr.find("w:bCs", ns) is not None
                        if not (is_bold and is_bcs):
                            unbolded.append(rt)
                        if col_val != "000000":
                            bad_color_ans.append((rt, col_val))
                    elif rt.strip():
                        if col_val == "000000":
                            heavy_static.append(rt.strip()[:40])
    return placeholders, unbolded, bad_color_ans, heavy_static, raw_date_skels


def main():
    if not os.path.isdir(DOCX_DIR):
        print("No templates/docx directory found.")
        return 1
    errors = 0
    checked = 0
    for slug in sorted(os.listdir(DOCX_DIR)):
        for ver in sorted(os.listdir(os.path.join(DOCX_DIR, slug))):
            docx_path = os.path.join(DOCX_DIR, slug, ver, "template.docx")
            if not os.path.isfile(docx_path):
                continue
            checked += 1
            phs, unbolded, bad_col, heavy_stat, raw_dates = inspect_docx(docx_path)
            db_fields = load_sql_fields(slug)
            missing = sorted(db_fields - phs)
            orphan = sorted(phs - db_fields - {"photo"})
            word_copy = os.path.join(WORD_DIR, f"{slug}.docx")
            has_word_copy = os.path.isfile(word_copy)
            ok = not (missing or orphan or unbolded or bad_col or heavy_stat or raw_dates or not has_word_copy)
            if not ok:
                errors += 1
                print(
                    f"[FAIL {slug}/{ver}] missing={missing} orphan={orphan} "
                    f"unbolded={unbolded} bad_col={bad_col} heavy_static={heavy_stat[:3]} "
                    f"raw_dates={raw_dates} word_copy={has_word_copy}"
                )
    print(f"AUDITED {checked} templates across templates/docx & word-forms | failures={errors}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
