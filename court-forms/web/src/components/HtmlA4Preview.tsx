import React, { useEffect, useMemo, useRef, useState } from 'react';
import printCss from '../../shared/print.css.js';

const A4_PORTRAIT_PX = 794; // 210mm at 96 DPI
const DESK_PADDING_PX = 24;
const DEFAULT_FRAME_WIDTH = A4_PORTRAIT_PX + DESK_PADDING_PX;

const PREVIEW_ONLY_CSS = `
html {
  background: #e2e8f0;
  padding: 12px 0;
}
body {
  width: 210mm;
  min-height: 297mm;
  margin: 0 auto !important;
  padding: 16mm 18mm !important;
  background: #ffffff !important;
  border: 1px solid #cbd5e1;
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.14);
}
.new-page {
  margin-top: 22px !important;
  padding-top: 22px !important;
  border-top: 2px dashed #94a3b8;
}
`;

export function computeA4PreviewMetrics(containerWidth: number, docWidth: number, docHeight: number) {
  const safeContainer = Math.max(240, containerWidth || 240);
  const virtualWidth = Math.max(DEFAULT_FRAME_WIDTH, docWidth || DEFAULT_FRAME_WIDTH);
  const scale = Math.min(1, safeContainer / virtualWidth);
  const safeHeight = Math.max(1123, docHeight || 1123);
  return {
    virtualWidth,
    scale,
    scaledHeight: Math.ceil(safeHeight * scale),
    docHeight: safeHeight,
  };
}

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
  const [docSize, setDocSize] = useState({ width: DEFAULT_FRAME_WIDTH, height: 1147 });

  const baseSrcDoc = useMemo(
    () => `<!doctype html><html lang="gu"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Gujarati:wght@400;700&display=swap" rel="stylesheet">
<style>${printCss}\n${PREVIEW_ONLY_CSS}</style></head><body><div id="preview-root"></div></body></html>`,
    [formId],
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

  const syncContentAndSize = () => {
    const frame = iframeRef.current;
    const doc = frame?.contentDocument;
    if (!doc) return;
    const root = doc.getElementById('preview-root');
    if (root) {
      root.innerHTML = bodyHtml;
    }
    const measure = () => {
      if (!frame?.contentDocument) return;
      const d = frame.contentDocument;
      const w = Math.max(DEFAULT_FRAME_WIDTH, d.documentElement?.scrollWidth || DEFAULT_FRAME_WIDTH);
      const h = Math.max(1147, d.documentElement?.scrollHeight || 1147);
      setDocSize((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };
    requestAnimationFrame(() => {
      measure();
      window.setTimeout(measure, 120);
    });
    if (doc.fonts && typeof doc.fonts.ready?.then === 'function') {
      doc.fonts.ready.then(measure).catch(() => {});
    }
  };

  useEffect(() => {
    syncContentAndSize();
  }, [bodyHtml, formId]);

  const metrics = computeA4PreviewMetrics(containerWidth, docSize.width, docSize.height);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden rounded-xl border border-slate-300 bg-slate-200/80"
      style={{ height: `${metrics.scaledHeight}px` }}
    >
      <iframe
        ref={iframeRef}
        title="Form A4 Preview"
        srcDoc={baseSrcDoc}
        onLoad={syncContentAndSize}
        scrolling="no"
        className="border-0 block bg-slate-200"
        style={{
          width: `${metrics.virtualWidth}px`,
          height: `${metrics.docHeight}px`,
          transform: `scale(${metrics.scale})`,
          transformOrigin: 'top left',
        }}
      />
    </div>
  );
}
