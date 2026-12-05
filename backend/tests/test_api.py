from pathlib import Path
from fastapi.testclient import TestClient
import pytest

from app import database
from app.config import settings


@pytest.fixture()
def client(tmp_path: Path, monkeypatch):
    test_db = tmp_path / "test_gf.db"
    test_uploads = tmp_path / "uploads"
    test_uploads.mkdir(parents=True, exist_ok=True)
    monkeypatch.setattr(settings, "upload_dir", str(test_uploads))
    test_engine = database.create_engine(
        f"sqlite:///{test_db.as_posix()}",
        connect_args={"check_same_thread": False},
        future=True,
    )
    test_session = database.sessionmaker(autocommit=False, autoflush=False, bind=test_engine, future=True)
    monkeypatch.setattr(database, "engine", test_engine)
    monkeypatch.setattr(database, "SessionLocal", test_session)

    from app import main as main_mod
    monkeypatch.setattr(main_mod, "engine", test_engine)
    monkeypatch.setattr(main_mod, "SessionLocal", test_session)

    with TestClient(main_mod.app) as c:
        yield c


def test_health_and_bootstrap(client: TestClient):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"

    b = client.get("/api/v1/bootstrap")
    assert b.status_code == 200
    data = b.json()
    assert len(data["categories"]) == 12
    assert len(data["tools"]) == 15
    assert data["stats"]["available_forms"] >= 110
    assert "homepage_announcement" in data["app_config"]


def test_home_sections(client: TestClient):
    r = client.get("/api/v1/home")
    assert r.status_code == 200
    body = r.json()
    assert len(body["most_downloaded"]) > 0
    assert len(body["trending"]) > 0


def test_bilingual_and_phonetic_search(client: TestClient):
    r1 = client.get("/api/v1/forms", params={"q": "aavak"})
    assert r1.status_code == 200
    assert any(x["slug"] == "income-certificate-application" for x in r1.json()["items"])

    r2 = client.get("/api/v1/forms", params={"q": "આવક"})
    assert r2.status_code == 200
    assert any(x["slug"] == "income-certificate-application" for x in r2.json()["items"])


def test_form_detail_pdf_download_etag_and_events(client: TestClient):
    forms = client.get("/api/v1/forms").json()["items"]
    first_id = forms[0]["id"]

    detail = client.get(f"/api/v1/forms/{first_id}")
    assert detail.status_code == 200
    d = detail.json()
    assert len(d["fields"]) > 0
    assert len(d["required_docs_gu"]) > 0

    pdf_resp = client.get(f"/api/v1/forms/{first_id}/file")
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"
    assert pdf_resp.content.startswith(b"%PDF")
    etag = pdf_resp.headers["etag"]

    cached_resp = client.get(f"/api/v1/forms/{first_id}/file", headers={"If-None-Match": etag})
    assert cached_resp.status_code == 304

    ev = client.post(f"/api/v1/forms/{first_id}/events", json={"event": "download"})
    assert ev.status_code == 200
    assert ev.json()["download_count"] == d["download_count"] + 1


def test_sync_and_admin_guard(client: TestClient):
    sync = client.get("/api/v1/sync")
    assert sync.status_code == 200
    assert len(sync.json()["forms"]) >= 110

    unauth = client.post(
        "/api/v1/admin/forms",
        json={
            "slug": "test-unauth-form",
            "category_id": 1,
            "title_en": "Test",
            "title_gu": "ટેસ્ટ",
        },
    )
    assert unauth.status_code == 401

    auth = client.post(
        "/api/v1/admin/forms",
        headers={"X-Admin-Key": settings.admin_api_key},
        json={
            "slug": "test-custom-form",
            "category_id": 1,
            "title_en": "Custom Test Form",
            "title_gu": "કસ્ટમ ટેસ્ટ ફોર્મ",
            "fields": [
                {
                    "field_key": "full_name",
                    "label_en": "Full Name",
                    "label_gu": "પૂરું નામ",
                    "field_type": "text",
                }
            ],
        },
    )
    assert auth.status_code == 200
    assert auth.json()["slug"] == "test-custom-form"


def test_server_side_fill_and_grid_calibration(client: TestClient, tmp_path: Path):
    forms = client.get("/api/v1/forms").json()["items"]
    overlay_form = next(f for f in forms if f["render_mode"] == "pdf_overlay")
    flow_form = next(f for f in forms if f["render_mode"] == "flow_template")

    for target in (overlay_form, flow_form):
        r = client.post(
            f"/api/v1/forms/{target['id']}/fill",
            json={
                "lang": "en",
                "values": {
                    "full_name": "Patel Rameshbhai",
                    "father_husband_name": "Maganbhai",
                    "village_city": "Anand",
                    "district": "Anand",
                },
            },
        )
        assert r.status_code == 200
        assert r.headers["content-type"] == "application/pdf"
        assert r.content.startswith(b"%PDF")

    from tools.calibrate_pdf_grid import generate_grid_pdf

    blank_pdf = client.get(f"/api/v1/forms/{overlay_form['id']}/file").content
    src = tmp_path / "blank.pdf"
    dst = tmp_path / "blank_grid.pdf"
    src.write_bytes(blank_pdf)
    generate_grid_pdf(src, dst)
    assert dst.exists() and dst.read_bytes().startswith(b"%PDF")


def test_mobile_password_auth_flow(client: TestClient):
    # Reject invalid mobile
    bad = client.post(
        "/api/v1/auth/register",
        json={"full_name": "Test", "mobile": "12345", "password": "secret123"},
    )
    assert bad.status_code == 422

    # Register succeeds with mobile + password (no OTP in demo)
    reg = client.post(
        "/api/v1/auth/register",
        json={"full_name": "Ramesh Patel", "mobile": "+91 98765 43210", "password": "secret123"},
    )
    assert reg.status_code == 200
    reg_data = reg.json()
    assert reg_data["user"]["mobile"] == "9876543210"
    assert reg_data["user"]["plan_tier"] == "free"

    # Duplicate registration rejected
    dup = client.post(
        "/api/v1/auth/register",
        json={"full_name": "Ramesh Patel", "mobile": "9876543210", "password": "secret123"},
    )
    assert dup.status_code == 409

    # Wrong password rejected
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"mobile": "9876543210", "password": "wrongpassword"},
    )
    assert bad_login.status_code == 401

    # Valid password login + /auth/me check
    login = client.post(
        "/api/v1/auth/login",
        json={"mobile": "9876543210", "password": "secret123"},
    )
    assert login.status_code == 200
    token = login.json()["token"]
    me = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["mobile"] == "9876543210"
