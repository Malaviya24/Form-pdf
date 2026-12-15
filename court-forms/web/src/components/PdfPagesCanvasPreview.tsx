import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export function PdfPagesCanvasPreview({ pdfBytes }: { pdfBytes: Uint8Array }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const box = containerRef.current;
      if (!box) return;
      box.innerHTML = '';
      setRendering(true);
      try {
        const doc = await pdfjsLib.getDocument({ data: pdfBytes.slice() }).promise;
        for (let pageNo = 1; pageNo <= doc.numPages; pageNo++) {
          if (cancelled) break;
          const page = await doc.getPage(pageNo);
          const viewport = page.getViewport({ scale: 1.5 });
          const wrapper = document.createElement('div');
          wrapper.className = 'mb-3 rounded-lg border border-slate-300 bg-white overflow-hidden shadow-sm';
          const label = document.createElement('div');
          label.className = 'bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-700 border-b border-slate-200 flex items-center justify-between';
          label.textContent = `પાન ${pageNo} / ${doc.numPages} (A4 અસલ PDF)`;
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.className = 'w-full h-auto block';
          wrapper.appendChild(label);
          wrapper.appendChild(canvas);
          box.appendChild(wrapper);
          const ctx = canvas.getContext('2d');
          if (ctx) await page.render({ canvasContext: ctx, viewport }).promise;
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pdfBytes]);

  return (
    <div className="bg-slate-200/80 rounded-xl p-2.5 border border-slate-300">
      {rendering && (
        <p className="text-xs font-semibold text-brand-blue mb-2 flex items-center gap-1.5">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> અસલ A4 PDF પાનાં લોડ થઈ રહ્યા છે...
        </p>
      )}
      <div ref={containerRef} />
    </div>
  );
}
