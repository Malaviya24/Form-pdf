import base64
import io
import os
import zipfile
from unittest.mock import patch

from docx import Document
from fastapi.testclient import TestClient

import app as renderer_app

client = TestClient(renderer_app.app)


def _make_sample_docx() -> bytes:
    doc = Document()
    p = doc.add_paragraph("અરજદારનું નામ: ")
    run = p.add_run("{{applicant_name}}")
    run.bold = True
    p2 = doc.add_paragraph("Agreed: {{is_agreed}}")
    p3 = doc.add_paragraph("Photo: {{applicant_photo}}")
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def test_health_endpoint():
    resp = client.get("/health")
    assert resp.status_code == 200
    assert resp.json()["ok"] is True


def test_auth_rejects_wrong_token(monkeypatch):
    monkeypatch.setattr(renderer_app, "RENDERER_SECRET", "top-secret-123")
    docx_b64 = base64.b64encode(_make_sample_docx()).decode("ascii")
    resp = client.post(
        "/render-docx-pdf",
        json={"slug": "test", "templateBase64": docx_b64, "values": {"applicant_name": "Test"}},
        headers={"Authorization": "Bearer wrong-token"},
    )
    assert resp.status_code == 401


def test_render_docx_fills_bold_unicode_checkbox_and_photo(monkeypatch):
    monkeypatch.setattr(renderer_app, "RENDERER_SECRET", "top-secret-123")
    captured = {}

    def fake_convert(docx_path: str, out_dir: str) -> bytes:
        with zipfile.ZipFile(docx_path, "r") as zf:
            xml = zf.read("word/document.xml").decode("utf-8")
            captured["xml"] = xml
            captured["has_media"] = any(n.startswith("word/media/") for n in zf.namelist())
        captured["work_dir"] = out_dir
        return b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF"

    # tiny 1x1 PNG
    png_b64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
    with patch.object(renderer_app, "_convert_docx_to_pdf", side_effect=fake_convert):
        resp = client.post(
            "/render-docx-pdf",
            json={
                "slug": "form-3",
                "templateBase64": base64.b64encode(_make_sample_docx()).decode("ascii"),
                "values": {
                    "applicant_name": "પટેલ & રાજ <Test>",
                    "is_agreed": "true",
                },
                "checkboxKeys": ["is_agreed"],
                "photoDataUrl": f"data:image/png;base64,{png_b64}",
            },
            headers={"Authorization": "Bearer top-secret-123"},
        )

    assert resp.status_code == 200
    assert resp.headers["content-type"] == "application/pdf"
    assert resp.content.startswith(b"%PDF-")
    # Escaped XML & Gujarati text preserved
    assert "પટેલ &amp; રાજ &lt;Test&gt;" in captured["xml"]
    assert "☑" in captured["xml"]
    assert captured["has_media"] is True
    # Zero data retention: temp work_dir removed after request
    assert not os.path.exists(captured["work_dir"])


def test_render_html_to_pdf_auth_and_cleanup(monkeypatch):
    monkeypatch.setattr(renderer_app, "RENDERER_SECRET", "top-secret-123")
    captured = {}

    def fake_html_convert(html: str, out_dir: str) -> bytes:
        captured["html"] = html
        captured["work_dir"] = out_dir
        return b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF"

    with patch.object(renderer_app, "_convert_html_to_pdf", side_effect=fake_html_convert):
        resp = client.post(
            "/render-html-pdf",
            json={"slug": "income-certificate-application", "html": "<html><body><p>રમેશ</p></body></html>"},
            headers={"Authorization": "Bearer top-secret-123"},
        )

    assert resp.status_code == 200
    assert resp.headers["content-type"] == "application/pdf"
    assert resp.content.startswith(b"%PDF-")
    assert "રમેશ" in captured["html"]
    assert not os.path.exists(captured["work_dir"])
