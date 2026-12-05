"""Sync CALIBRATED_OFFICIAL_FIELDS into android/app/src/main/assets/seed_catalog.json."""

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "backend"))

from app.calibrated_fields import CALIBRATED_OFFICIAL_FIELDS  # noqa: E402

CATALOG_PATH = ROOT / "android" / "app" / "src" / "main" / "assets" / "seed_catalog.json"


def main() -> None:
    data = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    forms = data["forms"]
    missing = [f["slug"] for f in forms if f["slug"] not in CALIBRATED_OFFICIAL_FIELDS]
    if missing:
        raise SystemExit(f"Missing slugs in CALIBRATED_OFFICIAL_FIELDS: {missing}")

    field_id = 1
    for form in forms:
        form["render_mode"] = "pdf_overlay"
        form["submission_type"] = "offline_form"
        calibrated = []
        for sort_idx, fld in enumerate(CALIBRATED_OFFICIAL_FIELDS[form["slug"]]):
            nf = dict(fld)
            nf["id"] = field_id
            nf["sort_order"] = sort_idx
            field_id += 1
            calibrated.append(nf)
        form["fields"] = calibrated

    CATALOG_PATH.write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    photo_count = sum(1 for f in forms if any(x["field_type"] == "photo" for x in f["fields"]))
    sig_count = sum(1 for f in forms if any(x["field_type"] == "signature" for x in f["fields"]))
    print(
        f"Synced {len(forms)} forms, {field_id - 1} total fields "
        f"(photo_forms={photo_count}, sig_forms={sig_count})."
    )


if __name__ == "__main__":
    main()
