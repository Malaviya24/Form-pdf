import * as pdfjsLib from 'pdfjs-dist';
import { parsePlacements } from './pdfEngine';
import type { FormField } from '../types';

export interface PrintedDotLine {
  x0Pct: number;
  x1Pct: number;
  yBottomPct: number;
}

export interface PrintedDateSkeleton {
  x0Pct: number;
  x1Pct: number;
  yTopPct: number;
  yBottomPct: number;
  text: string;
}

export interface PrintedPdfHints {
  dotLines: Map<number, PrintedDotLine[]>;
  dateSkeletons: Map<number, PrintedDateSkeleton[]>;
}

const DOT_TOKEN_RE = /(?:P{5,}|\.{5,}|_{5,}|-{5,}|…{2,})/g;
// Matches pre-printed placeholder date skeletons like 00/00/20__, __/__/20__, DD/MM/YYYY, /   /20, /   /૨૦, / /૨૦૧
const DATE_SKELETON_RE =
  /(?:(?:0{1,2}|_{1,4}|P{2,4}|\.{2,4}|D{1,2}|[ ]{2,})?\s*\/\s*(?:0{1,2}|_{1,4}|P{2,4}|\.{2,4}|M{1,2}|[ ]{2,})\s*\/\s*(?:20|૨૦)?(?:1|[_\dP.\sY]{0,5}))/g;
// Matches isolated placeholder tokens inside/adjacent to a date field box (e.g. split "/", "/૨૦", "૨૦", "/20", "00", "__")
const DATE_FRAGMENT_RE = /^(?:[/.:\-_]{1,6}|\/?\s*(?:20|૨૦|૨૦૧|20__|00|__)\d?)$/;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function approxCharWeight(ch: string): number {
  if (ch === ' ') return 0.28;
  if ('.,:;/|-_iIl1!'.includes(ch)) return 0.36;
  return 1.0;
}

function approxStrWeight(s: string): number {
  let sum = 0;
  for (const ch of s) sum += approxCharWeight(ch);
  return sum;
}

function isDateField(f: FormField): boolean {
  const fk = (f.field_key || '').toLowerCase();
  return f.field_type === 'date' || fk.endsWith('_date') || fk === 'date_of_birth' || fk.endsWith('_dob');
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
 * Extracts both printed dot/underline baselines (for multiline address alignment)
 * and pre-printed date skeletons (00/00/20__, __/__/20__, /  /૨૦) for overlap-free masking.
 */
export async function extractPrintedPdfHints(pdfBytes: Uint8Array, fields: FormField[]): Promise<PrintedPdfHints> {
  const dotLines = new Map<number, PrintedDotLine[]>();
  const dateSkeletons = new Map<number, PrintedDateSkeleton[]>();

  const multiBoxesByPage = new Map<number, Array<{ x_pct: number; y_pct: number; w_pct: number; h_pct: number }>>();
  const dateBoxesByPage = new Map<number, Array<{ x_pct: number; y_pct: number; w_pct: number; h_pct: number }>>();
  const pagesToInspect = new Set<number>();

  for (const f of fields) {
    if (f.field_type === 'photo' || f.field_type === 'checkbox') continue;
    const isDate = isDateField(f);
    for (const p of parsePlacements(f)) {
      const pageNo = Math.max(1, p.page || 1);
      if (isDate) {
        pagesToInspect.add(pageNo);
        const dList = dateBoxesByPage.get(pageNo) ?? [];
        dList.push({ x_pct: p.x_pct, y_pct: p.y_pct, w_pct: p.w_pct, h_pct: p.h_pct });
        dateBoxesByPage.set(pageNo, dList);
      }
      if (p.multiline || p.h_pct >= 0.024) {
        pagesToInspect.add(pageNo);
        const list = multiBoxesByPage.get(pageNo) ?? [];
        list.push({ x_pct: p.x_pct, y_pct: p.y_pct, w_pct: p.w_pct, h_pct: p.h_pct });
        multiBoxesByPage.set(pageNo, list);
      }
    }
  }

  if (pagesToInspect.size === 0) return { dotLines, dateSkeletons };

  try {
    const doc = await pdfjsLib.getDocument({ data: pdfBytes.slice() }).promise;
    for (const pageNo of pagesToInspect) {
      if (pageNo > doc.numPages) continue;
      const page = await doc.getPage(pageNo);
      const vp = page.getViewport({ scale: 1 });
      const visW = Math.max(1, vp.width);
      const visH = Math.max(1, vp.height);

      const pageDots: PrintedDotLine[] = [];
      const pageSkels: PrintedDateSkeleton[] = [];
      const textContent = await page.getTextContent();
      const pageDateBoxes = dateBoxesByPage.get(pageNo) ?? [];

      type SpanBox = { str: string; x0: number; x1: number; yBase: number; yTop: number; yBot: number };
      const spans: SpanBox[] = [];

      for (const item of textContent.items) {
        if (!('str' in item) || !item.str) continue;
        const m = pdfjsLib.Util.transform(vp.transform, item.transform);
        const fontPt = Math.max(6, Math.hypot(m[0], m[1]));
        const itemX0 = m[4] / visW;
        const itemYBase = m[5] / visH;
        const itemW = Math.max(0.005, (item.width || 0) / visW);
        const spanH = Math.max(0.012, ((item.height || fontPt) * 1.1) / visH);
        const totalW = Math.max(1, approxStrWeight(item.str));
        const yTop = clamp01(itemYBase - spanH * 0.9);
        const yBot = clamp01(itemYBase + spanH * 0.25);

        spans.push({ str: item.str, x0: itemX0, x1: clamp01(itemX0 + itemW), yBase: itemYBase, yTop, yBot });

        DOT_TOKEN_RE.lastIndex = 0;
        let match: RegExpExecArray | null;
        while ((match = DOT_TOKEN_RE.exec(item.str)) !== null) {
          const preW = approxStrWeight(item.str.slice(0, match.index));
          const tokW = approxStrWeight(match[0]);
          const subX0 = clamp01(itemX0 + itemW * (preW / totalW));
          const subX1 = clamp01(itemX0 + itemW * ((preW + tokW) / totalW));
          pageDots.push({
            x0Pct: subX0,
            x1Pct: Math.max(subX0 + 0.02, subX1),
            yBottomPct: clamp01(itemYBase),
          });
        }

        DATE_SKELETON_RE.lastIndex = 0;
        while ((match = DATE_SKELETON_RE.exec(item.str)) !== null) {
          const matchedText = match[0];
          // Require either two slashes or explicit placeholder tokens + slash so random fractions aren't matched
          const slashCount = (matchedText.match(/\//g) || []).length;
          if (slashCount < 2 && !/^(?:\s*\/\s*(?:20|૨૦)\d?)$/.test(matchedText.trim())) continue;
          const preW = approxStrWeight(item.str.slice(0, match.index));
          const tokW = approxStrWeight(matchedText);
          const subX0 = clamp01(itemX0 + itemW * (preW / totalW));
          const subX1 = clamp01(itemX0 + itemW * ((preW + tokW) / totalW));
          pageSkels.push({
            x0Pct: subX0,
            x1Pct: Math.max(subX0 + 0.03, subX1),
            yTopPct: yTop,
            yBottomPct: yBot,
            text: matchedText.trim(),
          });
        }

        // Handle PDF.js split fragments (e.g. separate "/", "/", "૨૦" items) inside any date field box
        const trimmed = item.str.trim();
        if (trimmed && DATE_FRAGMENT_RE.test(trimmed)) {
          const spanYc = (yTop + yBot) / 2;
          const nearDateBox = pageDateBoxes.some((db) => {
            const boxYc = db.y_pct + db.h_pct / 2;
            return (
              itemX0 <= db.x_pct + db.w_pct + 0.04 &&
              itemX0 + itemW >= db.x_pct - 0.02 &&
              Math.abs(spanYc - boxYc) <= Math.max(0.02, db.h_pct + 0.008)
            );
          });
          if (nearDateBox) {
            pageSkels.push({
              x0Pct: clamp01(itemX0),
              x1Pct: clamp01(itemX0 + itemW),
              yTopPct: yTop,
              yBottomPct: yBot,
              text: trimmed,
            });
          }
        }
      }

      // Merge adjacent horizontal spans on the same row so split "/  /૨૦" clusters are also caught page-wide
      spans.sort((a, b) => a.yBase - b.yBase || a.x0 - b.x0);
      for (let i = 0; i < spans.length; i++) {
        const s0 = spans[i];
        if (!/[/0_]/.test(s0.str)) continue;
        let combined = s0.str;
        let maxX1 = s0.x1;
        let minTop = s0.yTop;
        let maxBot = s0.yBot;
        for (let j = i + 1; j < Math.min(i + 5, spans.length); j++) {
          const sj = spans[j];
          if (Math.abs(sj.yBase - s0.yBase) > 0.01) break;
          if (sj.x0 - maxX1 > 0.075) break;
          combined += (sj.x0 > maxX1 ? '  ' : '') + sj.str;
          maxX1 = Math.max(maxX1, sj.x1);
          minTop = Math.min(minTop, sj.yTop);
          maxBot = Math.max(maxBot, sj.yBot);
          if ((combined.match(/\//g) || []).length >= 2 && DATE_SKELETON_RE.test(combined)) {
            DATE_SKELETON_RE.lastIndex = 0;
            const mm = DATE_SKELETON_RE.exec(combined);
            if (mm) {
              pageSkels.push({
                x0Pct: clamp01(s0.x0),
                x1Pct: clamp01(maxX1),
                yTopPct: minTop,
                yBottomPct: maxBot,
                text: mm[0].trim(),
              });
              break;
            }
          }
        }
      }

      const pageBoxes = multiBoxesByPage.get(pageNo) ?? [];
      const missingBoxes = pageBoxes.filter((box) => {
        const hits = pageDots.filter(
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
            pageDots.push(...scanCanvasForDotBaselines(imgData, missingBoxes));
          }
        } catch {
          // safe ignore if offscreen render unavailable
        }
      }

      if (pageDots.length) dotLines.set(pageNo, pageDots);
      if (pageSkels.length) dateSkeletons.set(pageNo, pageSkels);
    }
  } catch {
    // graceful fallback when pdfjs worker unavailable
  }

  return { dotLines, dateSkeletons };
}

export async function extractPrintedDotLines(
  pdfBytes: Uint8Array,
  fields: FormField[],
): Promise<Map<number, PrintedDotLine[]>> {
  const hints = await extractPrintedPdfHints(pdfBytes, fields);
  return hints.dotLines;
}
