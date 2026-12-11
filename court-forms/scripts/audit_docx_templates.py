import os
import re
import sys
import zipfile
from xml.etree import ElementTree as ET

ROOT = r"e:\Paid Project\court-forms"
DOCX_DIR = os.path.join(ROOT, "templates", "docx")
MIGRATIONS_DIR = os.path.join(ROOT, "worker", "migrations")


def load_sql_fields(slug: str) -> set[str]:
    fields = set()
    # resolve form_id for slug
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
    with zipfile.ZipFile(path, "r") as zf:
        for name in zf.namelist():
            if not re.match(r"word/(document|header\d*|footer\d*)\.xml$", name):
                continue
            xml_bytes = zf.read(name)
            root = ET.fromstring(xml_bytes)
            ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
            for p in root.findall(".//w:p", ns):
                runs = p.findall(".//w:r", ns)
                full_text = "".join((t.text or "") for t in p.findall(".//w:t", ns))
                for m in re.finditer(r"\{\{([^{}]+)\}\}", full_text):
                    key = m.group(1).strip().lstrip("%")
                    placeholders.add(key)
                # verify placeholder runs are bold
                for r in runs:
                    rt = "".join((t.text or "") for t in r.findall("w:t", ns))
                    if "{{" in rt:
                        rPr = r.find("w:rPr", ns)
                        is_bold = rPr is not None and rPr.find("w:b", ns) is not None
                        if not is_bold:
                            unbolded.append(rt)
    return placeholders, unbolded


def main():
    if not os.path.isdir(DOCX_DIR):
        print("No templates/docx directory found.")
        return 0
    errors = 0
    for slug in sorted(os.listdir(DOCX_DIR)):
        for ver in sorted(os.listdir(os.path.join(DOCX_DIR, slug))):
            docx_path = os.path.join(DOCX_DIR, slug, ver, "template.docx")
            if not os.path.isfile(docx_path):
                continue
            phs, unbolded = inspect_docx(docx_path)
            db_fields = load_sql_fields(slug)
            missing = sorted(db_fields - phs)
            orphan = sorted(phs - db_fields - {"photo"})
            print(f"[{slug}/{ver}] placeholders={len(phs)} db_fields={len(db_fields)} missing={missing} orphan={orphan} unbolded={unbolded}")
            if missing or orphan or unbolded:
                errors += 1
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
