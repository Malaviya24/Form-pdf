import base64
import io
import os
import zipfile
from unittest.mock import patch

from docx import Document
from docx.shared import RGBColor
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


def test_enforces_bold_cs_pure_black_on_answers_and_preserves_minor_black_labels(monkeypatch):
    monkeypatch.setattr(renderer_app, "RENDERER_SECRET", "")
    doc = Document()
    p = doc.add_paragraph()
    lbl = p.add_run("અરજદારનું નામ: ")
    lbl.bold = False
    lbl.font.color.rgb = RGBColor(55, 65, 81)  # #374151 minor black
    # Intentionally unbolded & gray placeholder simulating uncalibrated upload
    ans = p.add_run("{{applicant_name}}")
    ans.bold = False
    ans.font.color.rgb = RGBColor(100, 100, 100)
    buf = io.BytesIO()
    doc.save(buf)

    captured = {}

    def fake_convert(docx_path: str, out_dir: str) -> bytes:
        with zipfile.ZipFile(docx_path, "r") as zf:
            captured["xml"] = zf.read("word/document.xml").decode("utf-8")
        return b"%PDF-1.4\n%%EOF"

    with patch.object(renderer_app, "_convert_docx_to_pdf", side_effect=fake_convert):
        resp = client.post(
            "/render-docx-pdf",
            json={
                "slug": "form-test",
                "templateBase64": base64.b64encode(buf.getvalue()).decode("ascii"),
                "values": {"applicant_name": "પટેલ રમેશભાઈ"},
            },
        )

    assert resp.status_code == 200
    xml = captured["xml"]
    # Static label retains minor-black #374151 without bold
    assert '374151' in xml
    # Filled Gujarati answer run gets w:b, w:bCs, and pure #000000
    assert '<w:b/>' in xml or '<w:b ' in xml
    assert '<w:bCs' in xml
    assert '000000' in xml
    assert 'પટેલ રમેશભાઈ' in xml


def test_render_overlay_vector_pdf_preserves_pages_and_shapes_gujarati(monkeypatch):
    import json
    import fitz

    monkeypatch.setattr(renderer_app, "RENDERER_SECRET", "ovl-secret")
    doc = fitz.open()
    pg = doc.new_page(width=595.28, height=841.89)
    pg.insert_text((72, 100), "Applicant Name:")
    pg.insert_text((72, 140), "Date: 00/00/20__")
    pg.draw_rect(fitz.Rect(200, 170, 215, 185))
    blank_bytes = doc.tobytes()
    doc.close()

    resp = client.post(
        "/render-overlay-pdf",
        json={
            "slug": "ews-certificate-state-gujarat",
            "blankPdfBase64": base64.b64encode(blank_bytes).decode("ascii"),
            "fields": [
                {
                    "field_key": "applicant_name",
                    "field_type": "text",
                    "font_size_pt": 11,
                    "text_align": "left",
                    "line_height": 1.2,
                    "placements_json": json.dumps([
                        {"page": 1, "x_pct": 0.30, "y_pct": 0.10, "w_pct": 0.45, "h_pct": 0.03, "v_align": "middle"},
                    ]),
                },
                {
                    "field_key": "application_date",
                    "field_type": "date",
                    "font_size_pt": 10.5,
                    "text_align": "left",
                    "line_height": 1.2,
                    "placements_json": json.dumps([
                        {"page": 1, "x_pct": 0.18, "y_pct": 0.15, "w_pct": 0.25, "h_pct": 0.025, "v_align": "bottom"},
                    ]),
                },
                {
                    "field_key": "agree_cb",
                    "field_type": "checkbox",
                    "font_size_pt": 10,
                    "text_align": "center",
                    "line_height": 1.2,
                    "placements_json": json.dumps([
                        {"page": 1, "x_pct": 0.336, "y_pct": 0.202, "w_pct": 0.025, "h_pct": 0.018},
                    ]),
                },
            ],
            "values": {
                "applicant_name": "પટેલ રમેશભાઈ",
                "application_date": "2026-12-12",
                "agree_cb": "true",
            },
            "checkboxKeys": ["agree_cb"],
            "hasPhotoBox": False,
        },
        headers={"Authorization": "Bearer ovl-secret"},
    )

    assert resp.status_code == 200
    assert resp.headers["content-type"] == "application/pdf"
    assert resp.headers["x-page-count"] == "1"
    out_doc = fitz.open(stream=resp.content, filetype="pdf")
    assert len(out_doc) == 1
    assert abs(out_doc[0].rect.width - 595.28) < 1
    assert "12/12/2026" in out_doc[0].get_text()
    # Confirm vector Gujarati font embedded (not bitmap)
    font_names = [f[3] for f in out_doc[0].get_fonts()]
    assert any("Gujarati" in fn or "Nirmala" in fn for fn in font_names), font_names
