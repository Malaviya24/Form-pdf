---
title: Court Forms PDF Renderer
emoji: 📄
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
---

# Court Forms HTML-to-PDF Renderer (Chromium)

Stateless Chromium PDF worker for Gujarati & English HTML forms (`Noto Serif Gujarati`).

## Required Hugging Face Space Secret
Add one Repository Secret in **Settings -> Variables and secrets**:
- `RENDERER_API_SECRET` = long random secret string (must match `HTML_PDF_RENDERER_TOKEN` in Cloudflare Pages)

## Endpoints
- `GET /health` — health and Chromium/font verification (returns JSON `200 OK`)
- `POST /render-html-pdf` — accepts `{"slug": "...", "html": "<!doctype html>..."}` with `Authorization: Bearer <RENDERER_API_SECRET>` and returns A4 `application/pdf` with `Cache-Control: no-store`.
