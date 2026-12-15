import React, { useEffect, useMemo, useRef, useState } from 'react';
import printCss from '../../shared/print.css.js';
import { buildPaginatedSheetsInDocument } from '../lib/a4Paginator';

export const A4_PORTRAIT_PX = 794; // 210mm at 96 DPI
export const A4_LANDSCAPE_PX = 1123; // 297mm at 96 DPI

export function computeSheetZooms(containerWidth: number) {
  const usable = Math.max(220, (containerWidth || 320) - 20);
  return {
    portraitZoom: Math.min(1, usable / A4_PORTRAIT_PX),
    landscapeZoom: Math.min(1, usable / A4_LANDSCAPE_PX),
  };
}

const PREVIEW_SHELL_CSS = `
html, body {
  margin: 0 !important;
  padding: 0 !important;
  background: #cbd5e1 !important;
  width: 100% !important;
}
.a4-desk {
  padding: 10px 8px 14px 8px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  align-items: center;
}
.a4-card {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.a4-card-hdr {
  font-family: system-ui, -apple-system, 'Segoe UI', Arial, sans-serif;
  font-size: 11px;
  font-weight: 700;
  color: #334155;
  margin-bottom: 4px;
  align-self: flex-start;
}
.a4-sheet {
  background: #ffffff;
  color: #000000;
  border: 1px solid #94a3b8;
  box-shadow: 0 3px 12px rgba(15, 23, 42, 0.16);
  box-sizing: border-box;
  overflow-x: hidden;
  font-family: 'Noto Serif Gujarati', serif;
  font-size: 11pt;
  line-height: 1.8;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.a4-sheet.portrait {
  width: 210mm;
  min-height: 297mm;
  zoom: var(--a4-port-zoom, 0.5);
}
.a4-sheet.landscape {
  width: 297mm;
  min-height: 210mm;
  zoom: var(--a4-land-zoom, 0.35);
}
`;

export function HtmlA4Preview({
  formId,
  bodyHtml,
}: {
  formId: string;
  bodyHtml: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(520);
  const [frameHeight, setFrameHeight] = useState(640);

  const basePrintCss = useMemo(
    () => String(printCss || '').replace(/@page(?:\s+[a-zA-Z0-9_-]+)?\s*\{[^}]*\}/gi, ''),
    [],
  );

  const baseSrcDoc = useMemo(
    () => `<!doctype html><html lang="gu"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Gujarati:wght@400;700&display=swap" rel="stylesheet">
<style>${basePrintCss}\n${PREVIEW_SHELL_CSS}</style>
<style id="tpl-styles"></style>
</head><body><div id="a4-desk" class="a4-desk"></div></body></html>`,
    [formId, basePrintCss],
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => {
      const next = el.clientWidth;
      if (next > 0) setContainerWidth(next);
    };
    updateWidth();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { portraitZoom, landscapeZoom } = computeSheetZooms(containerWidth);

  const measureFrameHeight = () => {
    const d = iframeRef.current?.contentDocument;
    if (!d) return;
    const desk = d.getElementById('a4-desk');
    const h = Math.max(320, (desk?.scrollHeight || d.documentElement?.scrollHeight || 640) + 4);
    setFrameHeight((prev) => (prev === h ? prev : h));
  };

  const applyZoomVars = () => {
    const d = iframeRef.current?.contentDocument;
    if (!d?.documentElement) return;
    d.documentElement.style.setProperty('--a4-port-zoom', String(portraitZoom));
    d.documentElement.style.setProperty('--a4-land-zoom', String(landscapeZoom));
    requestAnimationFrame(measureFrameHeight);
  };

  const syncPaginatedContent = () => {
    const frame = iframeRef.current;
    const doc = frame?.contentDocument;
    if (!doc) return;

    const { styleHtml, sheets } = buildPaginatedSheetsInDocument(doc, bodyHtml);
    const tplStyles = doc.getElementById('tpl-styles');
    if (tplStyles) {
      const stripped = styleHtml.replace(/<\/?style[^>]*>/gi, '');
      if (tplStyles.textContent !== stripped) {
        tplStyles.textContent = stripped;
      }
    }

    const desk = doc.getElementById('a4-desk');
    if (desk) {
      const total = sheets.length || 1;
      desk.innerHTML = sheets
        .map(
          (s) => `
          <div class="a4-card">
            <div class="a4-card-hdr">પાન ${s.pageNumber} / ${total} • A4 ${s.orientation === 'landscape' ? 'Landscape' : 'Portrait'}</div>
            <div class="a4-sheet ${s.orientation}" style="padding:${s.margin};">${s.html}</div>
          </div>`,
        )
        .join('');
    }

    applyZoomVars();
    window.setTimeout(measureFrameHeight, 120);
    if (doc.fonts && typeof doc.fonts.ready?.then === 'function') {
      doc.fonts.ready.then(measureFrameHeight).catch(() => {});
    }
  };

  useEffect(() => {
    syncPaginatedContent();
  }, [bodyHtml, formId]);

  useEffect(() => {
    applyZoomVars();
  }, [portraitZoom, landscapeZoom]);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden rounded-xl border border-slate-300 bg-slate-300"
    >
      <iframe
        ref={iframeRef}
        title="Form A4 Preview"
        srcDoc={baseSrcDoc}
        onLoad={syncPaginatedContent}
        scrolling="no"
        className="border-0 block w-full bg-slate-300"
        style={{ height: `${frameHeight}px` }}
      />
    </div>
  );
}
