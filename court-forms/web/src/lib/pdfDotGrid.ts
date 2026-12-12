import * as pdfjsLib from 'pdfjs-dist';
import { parsePlacements } from './pdfEngine';
import type { FormField } from '../types';

export interface PrintedDotLine {
  x0Pct: number;
  x1Pct: number;
  yBottomPct: number;
}

const DOT_TOKEN_RE = /(?:P{5,}|\.{5,}|_{5,}|-{5,}|…{2,})/g;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function scanCanvasForDotBaselines(
  img: ImageData,
  boxes: Array<{ x_pct: number; y_pct: number; w_pct: number; h_pct: number }>,
): PrintedDotLine[] {
  const { width: W, height: H, data } = img;
  const out: PrintedDotLine[] = [];

  for (const box of boxes) {
    const xStart = Math.max(2, Math.floor(box.x_pct * W));
    const xEnd = Math.min(W - 2, Math.ceil((box.x_pct + box.w_pct) * W));
    const yStart = Math.max(2, Math.floor((box.y_pct + 0.003) * H));
    const yEnd = Math.min(H - 2, Math.ceil((box.y_pct + box.h_pct + 0.012) * H));
    const bw = xEnd - xStart;
    if (bw < 20 || yEnd <= yStart) continue;

    // Measure horizontal dark-pixel density per y inside the field box
    const rowDark: number[] = [];
    for (let y = yStart; y <= yEnd; y++) {
      let cnt = 0;
      for (let x = xStart; x <= xEnd; x++) {
        const idx = (y * W + x) * 4;
        const lum = data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114;
        if (data[idx + 3] > 30 && lum < 210) cnt++;
      }
      rowDark.push(cnt);
    }

    // Printed dot/underscore rows are thin (1-4px) horizontal ink peaks covering >=18% width
    const peaks: number[] = [];
    for (let i = 1; i < rowDark.length - 1; i++) {
      const d = rowDark[i];
      if (d < bw * 0.18) continue;
      if (d >= rowDark[i - 1] && d >= rowDark[i + 1]) {
        const py = yStart + i;
        if (peaks.length === 0 || py - peaks[peaks.length - 1] >= Math.max(8, H * 0.01)) {
          peaks.push(py);
        }
      }
    }

    for (const py of peaks) {
      out.push({
        x0Pct: box.x_pct,
        x1Pct: box.x_pct + box.w_pct,
        yBottomPct: clamp01((py + 1.5) / H),
      });
    }
  }
  return out;
}

/**
 * Extracts exact printed dotted/underline row Y positions (normalized visual top-down pct)
 * from pages that contain multiline/tall fields so wrapped addresses sit cleanly ABOVE
 * every printed dotted line without drifting or colliding.
 */
export async function extractPrintedDotLines(
  pdfBytes: Uint8Array,
  fields: FormField[],
): Promise<Map<number, PrintedDotLine[]>> {
  const result = new Map<number, PrintedDotLine[]>();
  const boxesByPage = new Map<number, Array<{ x_pct: number; y_pct: number; w_pct: number; h_pct: number }>>();

  for (const f of fields) {
    if (f.field_type === 'photo' || f.field_type === 'checkbox') continue;
    for (const p of parsePlacements(f)) {
      if (p.multiline || p.h_pct >= 0.024) {
        const pageNo = Math.max(1, p.page || 1);
        const list = boxesByPage.get(pageNo) ?? [];
        list.push({ x_pct: p.x_pct, y_pct: p.y_pct, w_pct: p.w_pct, h_pct: p.h_pct });
        boxesByPage.set(pageNo, list);
      }
    }
  }

  if (boxesByPage.size === 0) return result;

  try {
    const doc = await pdfjsLib.getDocument({ data: pdfBytes.slice() }).promise;
    for (const [pageNo, pageBoxes] of boxesByPage.entries()) {
      if (pageNo > doc.numPages) continue;
      const page = await doc.getPage(pageNo);
      const vp = page.getViewport({ scale: 1 });
      const visW = Math.max(1, vp.width);
      const visH = Math.max(1, vp.height);

      const dotLines: PrintedDotLine[] = [];
      const textContent = await page.getTextContent();
      for (const item of textContent.items) {
        if (!('str' in item) || !item.str) continue;
        const m = pdfjsLib.Util.transform(vp.transform, item.transform);
        const itemX0 = m[4] / visW;
        const itemYBase = m[5] / visH;
        const itemW = Math.max(0.005, (item.width || 0) / visW);
        const totalLen = Math.max(1, item.str.length);

        DOT_TOKEN_RE.lastIndex = 0;
        let match: RegExpExecArray | null;
        while ((match = DOT_TOKEN_RE.exec(item.str)) !== null) {
          const subX0 = clamp01(itemX0 + itemW * (match.index / totalLen));
          const subX1 = clamp01(itemX0 + itemW * ((match.index + match[0].length) / totalLen));
          dotLines.push({
            x0Pct: subX0,
            x1Pct: Math.max(subX0 + 0.02, subX1),
            yBottomPct: clamp01(itemYBase),
          });
        }
      }

      // If any multiline box on this page still has < 2 vector dot lines (e.g. scanned/drawn line form),
      // probe canvas horizontal ink density inside those boxes cleanly.
      const missingBoxes = pageBoxes.filter((box) => {
        const hits = dotLines.filter(
          (d) =>
            Math.min(d.x1Pct, box.x_pct + box.w_pct) - Math.max(d.x0Pct, box.x_pct) > 0.04 &&
            d.yBottomPct >= box.y_pct + 0.004 &&
            d.yBottomPct <= box.y_pct + box.h_pct + 0.008,
        );
        return hits.length < 2;
      });

      if (missingBoxes.length > 0 && typeof document !== 'undefined') {
        try {
          const renderScale = 900 / visW;
          const rvp = page.getViewport({ scale: renderScale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(200, Math.round(rvp.width));
          canvas.height = Math.max(200, Math.round(rvp.height));
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            await page.render({ canvasContext: ctx, viewport: rvp }).promise;
            const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            dotLines.push(...scanCanvasForDotBaselines(imgData, missingBoxes));
          }
        } catch {
          // safe ignore if offscreen render unavailable
        }
      }

      result.set(pageNo, dotLines);
    }
  } catch {
    // graceful fallback when pdfjs worker unavailable
  }

  return result;
}
