# Court Forms DOCX-to-PDF Renderer

Stateless container service that fills official `.docx` form templates via `docxtpl` (XML-safe Jinja2 + bold runs + checkboxes + passport photo injection) and exports vector PDFs with LibreOffice Writer + Noto Gujarati fonts. Zero user data is persisted on disk.

## Local Build & Run (Docker)
```bash
docker build -t court-forms-pdf-renderer .
docker run -p 8080:8080 -e RENDERER_API_SECRET="change-me-strong-secret" court-forms-pdf-renderer
```

## Deploy to Cloud Run / Fly.io / Railway
1. Deploy this `pdf-renderer/` directory as a container service on port `8080` with `RENDERER_API_SECRET` set.
2. Configure Cloudflare Pages / Worker secrets:
   - `DOCX_RENDER_SERVICE_URL=https://<your-renderer-host>/render-docx-pdf`
   - `PDF_RENDER_SERVICE_TOKEN=<same RENDERER_API_SECRET>`
3. Upload verified `.docx` templates in `/admin` (or R2 `templates/<slug>/v1/template.docx`) and set `render_mode = 'docx_flow'`.
