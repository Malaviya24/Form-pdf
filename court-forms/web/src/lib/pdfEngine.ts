import { PDFDocument, type PDFPage, StandardFonts, degrees, rgb } from 'pdf-lib';
import type { FormField, Placement } from '../types';
import { dedupeRepeatedText, shouldDedupeField } from './textDedupe';

const NON_ASCII_RE = /[^\x20-\x7E\r\n]/;

export function parsePlacements(field: FormField): Placement[] {
  try {
    const parsed = JSON.parse(field.placements_json || '[]') as Placement[] | Placement;
    const rawList = Array.isArray(parsed) ? parsed : [parsed];
    const out: Placement[] = [];
    for (const p of rawList) {
      if (!p || typeof p !== 'object') continue;
      out.push(p);
      if (Array.isArray(p.extra_placements)) {
        for (const ep of p.extra_placements) {
          if (ep && typeof ep === 'object') out.push(ep);
        }
      }
    }
    return out;
  } catch {
    return [];
  }
}

export interface DotBaselineHint {
  x0Pct: number;
  x1Pct: number;
  yBottomPct: number;
}

export interface DateSkeletonHint {
  x0Pct: number;
  x1Pct: number;
  yTopPct: number;
  yBottomPct: number;
  text?: string;
}

export interface VisualPdfPlacement {
  /** Width and height in the viewer's upright horizontal/vertical axis (pt). */
  boxW: number;
  boxH: number;
  /** Origin (bottom-left of visual box) mapped into unrotated PDF page space (pt). */
  pdfX: number;
  pdfY: number;
  /** Counter-clockwise degrees argument for pdf-lib drawImage/drawText. */
  rotateDeg: 0 | 90 | 180 | 270;
  /** Direct upright PDF coords when rotateDeg === 0. */
  yTop: number;
  /** Visual full page height in pt for dot-grid baseline calculations. */
  visH: number;
  /** Font/padding scale factor relative to A4 (~595pt width) for oversized scanned PDFs. */
  pageScale?: number;
}

/**
 * Converts viewer-relative top-left percentage coordinates (x_pct, y_pct, w_pct, h_pct)
 * into exact unrotated PDF page coordinates respecting CropBox offset AND /Rotate (0/90/180/270).
 * Matches pdfjs-dist / Android PdfRenderer visual page space 1:1.
 */
export function pctToVisualPdfRect(page: PDFPage, p: Placement): VisualPdfPlacement {
  const crop = page.getCropBox();
  const rawAngle = ((page.getRotation().angle % 360) + 360) % 360;
  const rot: 0 | 90 | 180 | 270 =
    rawAngle === 90 ? 90 : rawAngle === 180 ? 180 : rawAngle === 270 ? 270 : 0;

  const cw = crop.width;
  const ch = crop.height;
  const cx = crop.x;
  const cy = crop.y;

  const visW = rot === 90 || rot === 270 ? ch : cw;
  const visH = rot === 90 || rot === 270 ? cw : ch;
  const pageScale = visW > 850 ? visW / 595.3 : 1;

  const boxW = Math.max(4, p.w_pct * visW);
  const boxH = Math.max(4, p.h_pct * visH);

  const x0 = Math.max(0, Math.min(1, p.x_pct));
  const y0 = Math.max(0, Math.min(1, p.y_pct));
  const yBottomPct = y0 + p.h_pct;

  if (rot === 90) {
    return {
      boxW,
      boxH,
      pdfX: cx + yBottomPct * cw,
      pdfY: cy + x0 * ch,
      rotateDeg: 90,
      yTop: 0,
      visH,
      pageScale,
    };
  }
  if (rot === 180) {
    return {
      boxW,
      boxH,
      pdfX: cx + (1 - x0) * cw,
      pdfY: cy + yBottomPct * ch,
      rotateDeg: 180,
      yTop: 0,
      visH,
      pageScale,
    };
  }
  if (rot === 270) {
    return {
      boxW,
      boxH,
      pdfX: cx + (1 - yBottomPct) * cw,
      pdfY: cy + (1 - x0) * ch,
      rotateDeg: 270,
      yTop: 0,
      visH,
      pageScale,
    };
  }

  const pdfX = cx + x0 * cw;
  const yTop = cy + ch * (1 - y0);
  const pdfY = yTop - boxH;
  return { boxW, boxH, pdfX, pdfY, rotateDeg: 0, yTop, visH, pageScale };
}

function wrapMeasuredText(
  text: string,
  maxWidth: number,
  measure: (s: string) => number,
): { lines: string[]; maxLineWidth: number } {
  const out: string[] = [];
  let maxLineWidth = 0;

  const pushWrappedToken = (word: string, current: string): string => {
    const candidate = current ? `${current} ${word}` : word;
    if (measure(candidate) <= maxWidth) return candidate;

    if (current) {
      out.push(current);
      maxLineWidth = Math.max(maxLineWidth, measure(current));
    }
    if (measure(word) <= maxWidth) return word;

    // Hard break long unspaced tokens (URLs, ID numbers, continuous text) so they never spill horizontally
    let chunk = '';
    for (const ch of Array.from(word)) {
      const nextChunk = chunk + ch;
      if (measure(nextChunk) <= maxWidth || !chunk) {
        chunk = nextChunk;
      } else {
        out.push(chunk);
        maxLineWidth = Math.max(maxLineWidth, measure(chunk));
        chunk = ch;
      }
    }
    return chunk;
  };

  for (const para of text.split(/\r?\n/)) {
    const words = para.split(/\s+/).filter((w, i, arr) => w.length > 0 || arr.length === 1);
    let current = '';
    for (const word of words) {
      current = pushWrappedToken(word, current);
    }
    out.push(current);
    maxLineWidth = Math.max(maxLineWidth, measure(current));
  }

  return { lines: out.length ? out : [''], maxLineWidth };
}

function resolveEffectiveVAlign(
  vAlign: Placement['v_align'] | undefined,
  multiline: boolean | undefined,
  lineCount: number,
  boxH: number,
  fontSize: number,
): 'top' | 'middle' | 'bottom' {
  if (vAlign === 'top' || vAlign === 'middle' || vAlign === 'bottom') return vAlign;
  // Single-line short answer boxes & table cells center vertically; multi-line / tall boxes align top.
  if (!multiline && lineCount <= 1 && boxH <= fontSize * 2.5) return 'middle';
  return 'top';
}

function resolveDotOffsetsForPlacement(
  p: Placement,
  pageDots: DotBaselineHint[] | undefined,
  nextFieldTopPct: number | undefined,
  visH: number,
  ps: number,
): number[] {
  if (!pageDots?.length) return [];
  const pX0 = p.x_pct;
  const pX1 = p.x_pct + p.w_pct;
  const minY = p.y_pct + 0.004;
  const maxY = Math.min(p.y_pct + p.h_pct + 0.008, (nextFieldTopPct ?? 1) - 0.002);

  const hits = pageDots
    .filter((d) => {
      const overlapW = Math.min(d.x1Pct, pX1) - Math.max(d.x0Pct, pX0);
      return overlapW >= Math.min(0.04, p.w_pct * 0.4) && d.yBottomPct >= minY && d.yBottomPct <= maxY;
    })
    .sort((a, b) => a.yBottomPct - b.yBottomPct);

  const deduped: number[] = [];
  const minGapPct = Math.max(0.006, (6 * ps) / Math.max(1, visH));
  for (const h of hits) {
    if (deduped.length === 0 || h.yBottomPct - deduped[deduped.length - 1] >= minGapPct) {
      deduped.push(h.yBottomPct);
    }
  }
  return deduped.map((yp) => (yp - p.y_pct) * visH);
}

interface ComputedLineLayout {
  size: number;
  lines: string[];
  /** Visual distance in pt downward from box top to each line's text baseline. */
  baselinesFromTop: number[];
  /** Required render height in pt (may slightly exceed boxH if bottom dot line was 2-4pt lower). */
  effectiveH: number;
}

/**
 * Shared layout solver for both Gujarati Canvas & ASCII vector text so multi-line
 * wrapped answers (addresses, descriptions) snap cleanly ABOVE each printed dotted line.
 */
function computeFieldTextLayout(opts: {
  text: string;
  availW: number;
  boxH: number;
  basePt: number;
  maxPt: number;
  multiline?: boolean;
  vAlign: Placement['v_align'];
  lineRatio: number;
  pageScale: number;
  dotOffsetsFromTopPt: number[];
  measure: (candidate: string, sizePt: number) => number;
  ascentFactor?: (sizePt: number) => { ascent: number; descent: number };
}): ComputedLineLayout {
  const {
    text,
    availW,
    boxH,
    basePt,
    maxPt,
    multiline,
    vAlign,
    lineRatio,
    pageScale: ps,
    dotOffsetsFromTopPt,
    measure,
    ascentFactor,
  } = opts;

  const minSize = 4.5 * ps;
  const step = 0.5 * ps;
  let size = Math.max(minSize, Math.min(maxPt, basePt * ps));
  let wrapped = { lines: [text], maxLineWidth: 0 };

  const hasDetectedDots = dotOffsetsFromTopPt.length >= 2;
  const isCompactMultiBox = !hasDetectedDots && (Boolean(multiline) || boxH >= 23 * ps) && boxH <= 78 * ps;
  const slotRows = hasDetectedDots
    ? dotOffsetsFromTopPt.length
    : isCompactMultiBox
      ? Math.max(2, Math.round(boxH / (14.5 * ps)))
      : 0;

  while (size >= minSize) {
    wrapped = wrapMeasuredText(text, availW, (s) => measure(s, size));
    const effLineRatio = multiline ? Math.max(lineRatio, 1.25) : lineRatio;
    const neededH = wrapped.lines.length * (size * effLineRatio);
    const fitsH = neededH <= boxH + 2 * ps;
    const fitsSingleLineIfShort = Boolean(multiline) || boxH > size * 2.5 || wrapped.lines.length <= 1;
    const fitsSlotRows =
      slotRows > 0 && (multiline || wrapped.lines.length >= 2) ? wrapped.lines.length <= slotRows || size <= 5.5 * ps : true;

    if ((fitsH && fitsSingleLineIfShort && fitsSlotRows) || size <= minSize) break;
    size -= step;
  }

  const lines = wrapped.lines;
  const dotLift = 3.2 * ps;

  // Case 1: Locked directly to real printed dotted/underline lines detected in blank.pdf
  if (hasDetectedDots && (multiline || lines.length >= 2)) {
    const anchors = [...dotOffsetsFromTopPt];
    const diffs: number[] = [];
    for (let i = 1; i < anchors.length; i++) diffs.push(anchors[i] - anchors[i - 1]);
    const avgPitch = diffs.length ? diffs.reduce((a, b) => a + b, 0) / diffs.length : 14.5 * ps;
    while (anchors.length < lines.length) {
      anchors.push(anchors[anchors.length - 1] + avgPitch);
    }
    const baselinesFromTop = lines.map((_, idx) => Math.max(size * 0.78, anchors[idx] - dotLift));
    const effectiveH = Math.max(boxH, baselinesFromTop[baselinesFromTop.length - 1] + 4 * ps);
    return { size, lines, baselinesFromTop, effectiveH };
  }

  // Case 2: Standard 2-5 row dotted/address box without vector dot hints
  if (isCompactMultiBox && (multiline || lines.length >= 2)) {
    const rowCount = Math.max(slotRows, lines.length);
    const slotH = Math.max(size * 1.18, boxH / rowCount);
    const baselinesFromTop = lines.map((_, idx) => Math.max(size * 0.78, (idx + 1) * slotH - dotLift));
    const effectiveH = Math.max(boxH, baselinesFromTop[baselinesFromTop.length - 1] + 4 * ps);
    return { size, lines, baselinesFromTop, effectiveH };
  }

  // Case 3: Single-line answers or large open boxes (> 78pt)
  const effLineRatio = multiline ? Math.max(lineRatio, 1.32) : lineRatio;
  const lineH = size * effLineRatio;
  const metrics = ascentFactor ? ascentFactor(size) : { ascent: size * 0.78, descent: size * 0.22 };
  const visualHeight = Math.max(metrics.ascent + metrics.descent, (lines.length - 1) * lineH + metrics.ascent + metrics.descent);
  const effV = resolveEffectiveVAlign(vAlign, multiline, lines.length, boxH, size);

  let firstBaselineFromTop: number;
  if (effV === 'middle') {
    firstBaselineFromTop = (boxH - visualHeight) / 2 + metrics.ascent;
  } else if (effV === 'bottom') {
    firstBaselineFromTop = Math.max(metrics.ascent + 0.5 * ps, boxH - 4.2 * ps - (lines.length - 1) * lineH);
  } else {
    firstBaselineFromTop = 1.5 * ps + metrics.ascent;
  }

  const baselinesFromTop = lines.map((_, idx) => firstBaselineFromTop + idx * lineH);
  return { size, lines, baselinesFromTop, effectiveH: boxH };
}

/**
 * Renders Gujarati / Unicode / rotated text onto a transparent crisp high-DPI Canvas
 * with exact horizontal & printed-dot-line vertical alignment, auto shrink-to-fit, and clipping.
 */
async function renderUnicodeTextPng(opts: {
  text: string;
  widthPt: number;
  heightPt: number;
  fontSizePt: number;
  align: 'left' | 'center' | 'right';
  vAlign: Placement['v_align'];
  multiline?: boolean;
  lineHeightRatio: number;
  pageScale?: number;
  dotOffsetsFromTopPt?: number[];
}): Promise<{ pngBytes: Uint8Array; drawW: number; drawH: number } | null> {
  const {
    text,
    widthPt,
    heightPt,
    fontSizePt,
    align,
    vAlign,
    multiline,
    lineHeightRatio,
    pageScale = 1,
    dotOffsetsFromTopPt = [],
  } = opts;
  const scale = pageScale > 1.8 ? 3 : 5;
  const boxW = Math.max(12, widthPt);
  const boxH = Math.max(10, heightPt);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const padX = Math.max(1.2 * pageScale, Math.min(3.5 * pageScale, boxW * 0.03));
  const availW = Math.max(8 * pageScale, boxW - padX * 2);
  const setFont = (pt: number) => {
    ctx.font = `700 ${pt}px "Noto Serif Gujarati", "Noto Sans Gujarati", "Nirmala UI", "Shruti", "Segoe UI", sans-serif`;
  };

  const layout = computeFieldTextLayout({
    text,
    availW,
    boxH,
    basePt: fontSizePt,
    maxPt: 28 * pageScale,
    multiline,
    vAlign,
    lineRatio: lineHeightRatio,
    pageScale,
    dotOffsetsFromTopPt,
    measure: (s, pt) => {
      setFont(pt);
      return ctx.measureText(s).width;
    },
    ascentFactor: (pt) => {
      setFont(pt);
      const m = ctx.measureText(text.split('\n')[0] || 'Hg');
      return {
        ascent: m.actualBoundingBoxAscent > 0 ? m.actualBoundingBoxAscent : pt * 0.78,
        descent: m.actualBoundingBoxDescent > 0 ? m.actualBoundingBoxDescent : pt * 0.22,
      };
    },
  });

  const drawH = layout.effectiveH;
  canvas.width = Math.ceil(boxW * scale);
  canvas.height = Math.ceil(drawH * scale);
  const drawCtx = canvas.getContext('2d');
  if (!drawCtx) return null;

  drawCtx.scale(scale, scale);
  drawCtx.clearRect(0, 0, boxW, drawH);
  drawCtx.fillStyle = '#000000';
  drawCtx.textBaseline = 'alphabetic';
  drawCtx.font = `700 ${layout.size}px "Noto Serif Gujarati", "Noto Sans Gujarati", "Nirmala UI", "Shruti", "Segoe UI", sans-serif`;

  layout.lines.forEach((line, idx) => {
    const baselineY = layout.baselinesFromTop[idx];
    if (baselineY - layout.size * 0.78 > drawH + 1 * pageScale) return;
    const textW = drawCtx.measureText(line).width;
    let drawX = padX;
    if (align === 'center') drawX = Math.max(padX, (boxW - textW) / 2);
    else if (align === 'right') drawX = Math.max(padX, boxW - textW - padX);
    drawCtx.fillText(line, drawX, baselineY);
  });

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return null;
  return {
    pngBytes: new Uint8Array(await blob.arrayBuffer()),
    drawW: boxW,
    drawH,
  };
}

async function renderCheckmarkPng(boxW: number, boxH: number): Promise<Uint8Array | null> {
  const scale = 3;
  const w = Math.max(10, boxW);
  const h = Math.max(10, boxH);
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(scale, scale);
  ctx.clearRect(0, 0, w, h);
  const side = Math.min(w, h);
  const cx = w / 2;
  const cy = h / 2;
  const r = side * 0.34;

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(1.5, side * 0.14);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.85, cy + r * 0.05);
  ctx.lineTo(cx - r * 0.18, cy + r * 0.72);
  ctx.lineTo(cx + r * 0.9, cy - r * 0.65);
  ctx.stroke();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return null;
  return new Uint8Array(await blob.arrayBuffer());
}

export async function fillPdfOverlayInBrowser(opts: {
  blankPdfBytes: Uint8Array;
  fields: FormField[];
  values: Record<string, string>;
  hasPhotoBox: boolean;
  photoDataUrl?: string;
  printedDotLines?: Map<number, DotBaselineHint[]>;
  printedDateSkeletons?: Map<number, DateSkeletonHint[]>;
}): Promise<{ pdfBytes: Uint8Array; pageCount: number }> {
  const pdfDoc = await PDFDocument.load(opts.blankPdfBytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const helvetica = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Index all placement Y coordinates per page to bound multiline dot detection above next fields
  const pagePlacementsMap = new Map<number, Placement[]>();
  for (const f of opts.fields) {
    for (const pl of parsePlacements(f)) {
      const pg = Math.max(1, pl.page || 1);
      const list = pagePlacementsMap.get(pg) ?? [];
      list.push(pl);
      pagePlacementsMap.set(pg, list);
    }
  }

  let embeddedPhoto: Awaited<ReturnType<PDFDocument['embedPng']>> | null = null;
  const allowsPhoto = opts.hasPhotoBox || opts.fields.some((f) => f.field_type === 'photo');
  if (allowsPhoto && opts.photoDataUrl) {
    const res = await fetch(opts.photoDataUrl);
    const bytes = await res.arrayBuffer();
    if (opts.photoDataUrl.includes('image/png')) {
      embeddedPhoto = await pdfDoc.embedPng(bytes);
    } else {
      embeddedPhoto = await pdfDoc.embedJpg(bytes);
    }
  }

  for (const field of opts.fields) {
    // Enforce zero-signature invariant
    if ((field.field_type as string) === 'signature') continue;

    const placements = parsePlacements(field);
    if (!placements.length) continue;

    if (field.field_type === 'photo') {
      if (!embeddedPhoto) continue;
      for (const p of placements) {
        const pageIdx = Math.max(0, (p.page || 1) - 1);
        const page = pages[pageIdx];
        if (!page) continue;
        const vp = pctToVisualPdfRect(page, p);
        // Preserve aspect ratio & center cleanly inside box (matches APK fitInsideRect)
        const scale = Math.min(vp.boxW / Math.max(1, embeddedPhoto.width), vp.boxH / Math.max(1, embeddedPhoto.height));
        const drawW = embeddedPhoto.width * scale;
        const drawH = embeddedPhoto.height * scale;
        const dx = (vp.boxW - drawW) / 2;
        const dy = (vp.boxH - drawH) / 2;
        let photoX = vp.pdfX + dx;
        let photoY = vp.pdfY + dy;
        if (vp.rotateDeg === 90) {
          photoX = vp.pdfX - dy;
          photoY = vp.pdfY + dx;
        } else if (vp.rotateDeg === 180) {
          photoX = vp.pdfX - dx;
          photoY = vp.pdfY - dy;
        } else if (vp.rotateDeg === 270) {
          photoX = vp.pdfX + dy;
          photoY = vp.pdfY - dx;
        }
        page.drawImage(embeddedPhoto, {
          x: photoX,
          y: photoY,
          width: drawW,
          height: drawH,
          rotate: vp.rotateDeg ? degrees(vp.rotateDeg) : undefined,
        });
      }
      continue;
    }

    const rawInput = (opts.values[field.field_key] ?? '').trim();
    const rawVal = rawInput && shouldDedupeField(field) ? dedupeRepeatedText(rawInput) : rawInput;
    if (!rawVal) continue;

    if (field.field_type === 'checkbox') {
      const checked = rawVal === 'true' || rawVal === '1' || rawVal.toLowerCase() === 'yes';
      if (!checked) continue;
      for (const p of placements) {
        const page = pages[Math.max(0, (p.page || 1) - 1)];
        if (!page) continue;
        const vp = pctToVisualPdfRect(page, p);
        const tickPng = typeof document !== 'undefined' ? await renderCheckmarkPng(vp.boxW, vp.boxH) : null;
        if (tickPng) {
          const img = await pdfDoc.embedPng(tickPng);
          page.drawImage(img, {
            x: vp.pdfX,
            y: vp.pdfY,
            width: vp.boxW,
            height: vp.boxH,
            rotate: vp.rotateDeg ? degrees(vp.rotateDeg) : undefined,
          });
        } else {
          // Node/Vitest fallback without canvas
          const side = Math.min(vp.boxW, vp.boxH);
          const sz = Math.min(13, Math.max(7.5, side * 0.72));
          const tw = helvetica.widthOfTextAtSize('X', sz);
          page.drawText('X', {
            x: vp.pdfX + (vp.boxW - tw) / 2,
            y: vp.pdfY + (vp.boxH - sz * 0.72) / 2,
            size: sz,
            font: helvetica,
            color: rgb(0.06, 0.1, 0.18),
            rotate: vp.rotateDeg ? degrees(vp.rotateDeg) : undefined,
          });
        }
      }
      continue;
    }

    for (const p of placements) {
      const pageNo = Math.max(1, p.page || 1);
      const pageIdx = pageNo - 1;
      const page = pages[pageIdx];
      if (!page) continue;

      const vp = pctToVisualPdfRect(page, p);
      const ps = vp.pageScale ?? 1;
      const basePt = p.font_size_pt || field.font_size_pt || 10.5;
      const align = p.align || field.text_align || 'left';
      const vAlign = p.v_align || 'auto';
      const lineRatio = field.line_height || 1.22;

      const otherBelowTop = (pagePlacementsMap.get(pageNo) ?? [])
        .filter((op) => {
          if (op === p || op.y_pct < p.y_pct + 0.012) return false;
          const overlapW = Math.min(op.x_pct + op.w_pct, p.x_pct + p.w_pct) - Math.max(op.x_pct, p.x_pct);
          return overlapW > 0.02;
        })
        .reduce<number | undefined>((minY, op) => (minY === undefined ? op.y_pct : Math.min(minY, op.y_pct)), undefined);

      const dotOffsetsFromTopPt =
        p.multiline || vp.boxH >= 23 * ps
          ? resolveDotOffsetsForPlacement(p, opts.printedDotLines?.get(pageNo), otherBelowTop, vp.visH, ps)
          : [];

      const fkLower = field.field_key.toLowerCase();
      const isDateFld =
        field.field_type === 'date' || fkLower.endsWith('_date') || fkLower === 'date_of_birth' || fkLower.endsWith('_dob');
      if (isDateFld && vp.rotateDeg === 0) {
        const skels = (opts.printedDateSkeletons?.get(pageNo) ?? []).filter((sk) => {
          const xOver = Math.min(sk.x1Pct, p.x_pct + p.w_pct + 0.04) - Math.max(sk.x0Pct, p.x_pct - 0.02);
          const yCenterSk = (sk.yTopPct + sk.yBottomPct) / 2;
          const yCenterBox = p.y_pct + p.h_pct / 2;
          return xOver > 0.002 && Math.abs(yCenterSk - yCenterBox) <= Math.max(0.02, p.h_pct);
        });
        for (const sk of skels) {
          const skVp = pctToVisualPdfRect(page, {
            page: pageNo,
            x_pct: sk.x0Pct,
            y_pct: sk.yTopPct,
            w_pct: Math.max(0.01, sk.x1Pct - sk.x0Pct),
            h_pct: Math.max(0.01, sk.yBottomPct - sk.yTopPct),
          });
          page.drawRectangle({
            x: Math.max(vp.pdfX - 2 * ps, skVp.pdfX - 1.5 * ps),
            y: skVp.pdfY - 2 * ps,
            width: skVp.boxW + 3.5 * ps,
            height: skVp.boxH + 4 * ps,
            color: rgb(1, 1, 1),
          });
        }
      }

      if (NON_ASCII_RE.test(rawVal) || vp.rotateDeg !== 0) {
        // High-DPI HarfBuzz Canvas PNG overlay handles Gujarati conjuncts & rotated pages accurately
        const rendered = await renderUnicodeTextPng({
          text: rawVal,
          widthPt: vp.boxW,
          heightPt: vp.boxH,
          fontSizePt: basePt,
          align,
          vAlign,
          multiline: p.multiline,
          lineHeightRatio: lineRatio,
          pageScale: ps,
          dotOffsetsFromTopPt,
        });
        if (rendered) {
          const img = await pdfDoc.embedPng(rendered.pngBytes);
          const extraH = rendered.drawH - vp.boxH;
          page.drawImage(img, {
            x: vp.pdfX,
            y: vp.pdfY - (vp.rotateDeg === 0 ? extraH : 0),
            width: rendered.drawW,
            height: rendered.drawH,
            rotate: vp.rotateDeg ? degrees(vp.rotateDeg) : undefined,
          });
        }
      } else {
        // Crisp ASCII vector text aligned cleanly above printed dot baselines
        const padX = Math.max(1.2 * ps, Math.min(3.5 * ps, vp.boxW * 0.03));
        const availW = Math.max(10 * ps, vp.boxW - padX * 2);
        const layout = computeFieldTextLayout({
          text: rawVal,
          availW,
          boxH: vp.boxH,
          basePt,
          maxPt: 24 * ps,
          multiline: p.multiline,
          vAlign,
          lineRatio,
          pageScale: ps,
          dotOffsetsFromTopPt,
          measure: (s, pt) => helvetica.widthOfTextAtSize(s, pt),
        });

        const minAllowedY = vp.yTop - layout.effectiveH - layout.size * 0.25;
        layout.lines.forEach((line, idx) => {
          const baselineY = vp.yTop - layout.baselinesFromTop[idx];
          if (baselineY < minAllowedY) return;
          const tw = helvetica.widthOfTextAtSize(line, layout.size);
          let drawX = vp.pdfX + padX;
          if (align === 'center') drawX = vp.pdfX + Math.max(padX, (vp.boxW - tw) / 2);
          else if (align === 'right') drawX = vp.pdfX + Math.max(padX, vp.boxW - tw - padX);
          page.drawText(line, {
            x: drawX,
            y: baselineY,
            size: layout.size,
            font: helvetica,
            color: rgb(0, 0, 0),
          });
        });
      }
    }
  }

  const outBytes = await pdfDoc.save();
  return { pdfBytes: outBytes, pageCount: pages.length };
}

export interface FieldGuidance {
  maxChars: number | null;
  isShortBlank: boolean;
  exampleText: string;
}

export function getFieldGuidance(field: FormField, lang: 'gu' | 'en' = 'gu'): FieldGuidance {
  const placements = parsePlacements(field);
  const singleWidths = placements
    .filter((p) => !p.multiline && p.h_pct <= 0.034 && p.w_pct > 0)
    .map((p) => p.w_pct * 595.28);

  let maxChars: number | null = null;
  if (singleWidths.length > 0) {
    const minW = Math.min(...singleWidths);
    const pt = Math.max(7.5, Math.min(13, field.font_size_pt || 10));
    maxChars = Math.max(4, Math.floor((minW - 4) / (pt * 0.54)));
  }
  const isShortBlank = maxChars !== null && maxChars <= 20;

  const explicit = lang === 'en' ? field.placeholder_en : field.placeholder_gu || field.placeholder_en;
  const cleanExplicit =
    explicit && explicit.trim().length >= 1 && !/^(enter|type|select|upload)/i.test(explicit.trim())
      ? explicit.trim()
      : '';

  const k = `${field.field_key} ${field.label_en} ${field.label_gu}`.toLowerCase();
  let exampleText = cleanExplicit;
  if (!exampleText) {
    if (field.field_type === 'date' || k.includes('date') || k.includes('તારીખ')) {
      exampleText = k.includes('birth') || k.includes('dob') ? '15/08/1996' : '11/12/2026';
    } else if (k.includes('pin') || k.includes('પિન')) {
      exampleText = '388245';
    } else if (k.includes('standing_period')) {
      exampleText = '01/04/2010';
    } else if (k.includes('turnover') || k.includes('હેરફેર')) {
      exampleText = '250,000/-';
    } else if (k.includes('factory_workers') || k.includes('establishment_employees') || k.includes('motor_vehicles') || k.includes('other_places')) {
      exampleText = '0';
    } else if (k.includes('coop_society')) {
      exampleText = lang === 'en' ? 'Not Applicable' : 'લાગુ પડતું નથી';
    } else if (k.includes('sales_tax') || k.includes('gst_') || k.includes('cst_')) {
      exampleText = '0';
    } else if (k.includes('enrolment_cert')) {
      exampleText = 'ERA-3631538';
    } else if (k.includes('revision_grounds')) {
      exampleText = lang === 'en' ? 'Proprietor' : 'પ્રોપરાઈટર';
    } else if (k.includes('building') || k.includes('house_no') || k.includes('મકાન')) {
      exampleText = '1665';
    } else if (k.includes('street') || k.includes('લત્તો')) {
      exampleText = lang === 'en' ? 'Main Bazaar Road' : 'સેવાલીયા બજાર';
    } else if (k.includes('local_body') || k.includes('પંચાયત')) {
      exampleText = lang === 'en' ? 'Pali Gram Panchayat' : 'પાલી ગ્રામ પંચાયત';
    } else if (k.includes('town_city') || k.includes('residing_city') || k.includes('village') || k.includes('place') || k.includes('સ્થળ') || k.includes('ગામ')) {
      exampleText = lang === 'en' ? 'Anand' : 'પાલી';
    } else if (k.includes('taluka') || k.includes('તાલુકો')) {
      exampleText = lang === 'en' ? 'Anand' : 'ગળતેશ્વર';
    } else if (k.includes('district') || k.includes('જિલ્લો')) {
      exampleText = lang === 'en' ? 'Kheda' : 'ખેડા';
    } else if (/\bage\b/.test(k) || k.includes('ઉંમર')) {
      exampleText = '28';
    } else if (k.includes('years') || k.includes('વર્ષ')) {
      exampleText = '18';
    } else if (field.field_type === 'phone' || k.includes('mobile') || k.includes('phone') || k.includes('મોબાઇલ') || k.includes('મોબાઈલ')) {
      exampleText = '8866353250';
    } else if (k.includes('aadhaar') || k.includes('આધાર')) {
      exampleText = '4512 7890 1234';
    } else if (k.includes('ration') || k.includes('રેશન')) {
      exampleText = 'GJ-1029384756';
    } else if (k.includes('income') || k.includes('આવક')) {
      exampleText = '1,40,000';
    } else if (k.includes('count') || k.includes('earning') || k.includes('members') || k.includes('સંખ્યા')) {
      exampleText = '4';
    } else if (k.includes('profession_trade')) {
      exampleText = lang === 'en' ? 'Arzoo Electric Stores' : 'આરઝૂ ઇલેક્ટ્રિક સ્ટોર્સ';
    } else if (k.includes('occupation') || k.includes('ધંધો')) {
      exampleText = lang === 'en' ? 'Business' : 'વેપાર';
    } else if (k.includes('purpose') || k.includes('હેતુ')) {
      exampleText = lang === 'en' ? 'Scholarship' : 'શિષ્યવૃત્તિ માટે';
    } else if (k.includes('caste') || k.includes('જાતિ')) {
      exampleText = 'SEBC';
    } else if (k.includes('religion') || k.includes('ધર્મ')) {
      exampleText = lang === 'en' ? 'Hindu' : 'હિન્દુ';
    } else if (k.includes('address') || k.includes('સરનામ')) {
      exampleText = maxChars && maxChars <= 24 ? (lang === 'en' ? '14, Shantinagar, Anand' : '૧૪, શાંતિનગર, આણંદ') : (lang === 'en' ? '14, Shantinagar Society, Anand' : '૧૪, શાંતિનગર સોસાયટી, આણંદ');
    } else if (k.includes('name') || k.includes('નામ')) {
      exampleText = lang === 'en' ? 'Patel Rameshbhai' : 'પટેલ રમેશભાઈ';
    } else if (field.field_type === 'number') {
      exampleText = '0';
    } else {
      exampleText = lang === 'en' ? 'As applicable' : 'લાગુ પડતી વિગત';
    }
  }

  const isLocationField =
    k.includes('taluka') ||
    k.includes('district') ||
    k.includes('jillo') ||
    k.includes('તાલુકો') ||
    k.includes('જિલ્લો') ||
    k.includes('જીલ્લો');
  if (maxChars !== null && !isLocationField && exampleText.length > maxChars) {
    exampleText = exampleText.slice(0, maxChars).trim();
  }
  return { maxChars, isShortBlank, exampleText };
}

export function generateRandomQaData(fields: FormField[]): Record<string, string> {
  const names = ['Patel Rajeshbhai Arvindbhai', 'પટેલ રમેશભાઈ મગનભાઈ', 'Shah Mehulbhai Kirtibhai', 'Solanki Bhaveshbhai Devjibhai'];
  const occupations = ['Private Service', 'Agriculture / Farming', 'Small Business', 'વેપાર / નોકરી'];
  const places = ['Ahmedabad', 'Anand', 'Vadodara', 'Gandhinagar', 'Rajkot'];
  const districtTalukaPairs = [
    { district: 'ખેડા', taluka: 'ગળતેશ્વર' },
    { district: 'મહેસાણા', taluka: 'વિસનગર' },
    { district: 'અમદાવાદ', taluka: 'દશક્રોઈ' },
    { district: 'આણંદ', taluka: 'આણંદ' },
    { district: 'વડોદરા', taluka: 'પાદરા' },
  ];
  const purposes = ['Scholarship / EWS', 'Higher Education', 'Government Scheme', 'બેંક લોન / શિષ્યવૃત્તિ'];
  const relations = ['Self', 'Father', 'Mother', 'Wife', 'Son'];
  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
  const demoLoc = pick(districtTalukaPairs);

  const values: Record<string, string> = {};
  for (const f of fields) {
    const k = `${f.field_key} ${f.label_en} ${f.label_gu}`.toLowerCase();
    if (f.field_type === 'photo') continue;

    if (f.field_type === 'checkbox') {
      const fk = f.field_key.toLowerCase();
      // Keep mutually exclusive Yes/No or housing-type checkboxes realistic during QA fill
      const isNoOrAlt =
        fk.endsWith('_no') ||
        fk.includes('rented') ||
        fk.includes('slum') ||
        fk.includes('commercial') ||
        fk.includes('migration');
      values[f.field_key] = isNoOrAlt ? 'false' : 'true';
    } else if (f.field_type === 'dropdown') {
      try {
        const opts = JSON.parse(f.options_json || '[]') as string[];
        values[f.field_key] = opts[0] || 'Self';
      } catch {
        values[f.field_key] = 'Self';
      }
    } else if (f.field_type === 'date' || k.includes('date') || k.includes('તારીખ')) {
      values[f.field_key] = '08/12/2026';
    } else if (k.includes('marital') || k.includes('પરણિત')) {
      values[f.field_key] = 'Married';
    } else if (k.includes('children') || k.includes('બાળકો')) {
      values[f.field_key] = '1 Son (Std 4)';
    } else if (k.includes('sibling') || k.includes('ભાઈ-બહેન')) {
      values[f.field_key] = '1 Brother (B.Com, Service)';
    } else if (k.includes('acres') || k.includes('area_sqft') || k.includes('ચો.ફુટ') || k.includes('એકર')) {
      values[f.field_key] = k.includes('sqft') ? '950 Sq.Ft' : '2.5 Acres';
    } else if (k.includes('order_no') || k.includes('order_number') || k.includes('હુકમ નં')) {
      values[f.field_key] = 'REV/1245/2026';
    } else if (k.includes('state') || k.includes('રાજ્ય')) {
      values[f.field_key] = 'Gujarat';
    } else if (k.includes('financial_year') || k.includes('નાણાકીય વર્ષ')) {
      values[f.field_key] = '2025-26';
    } else if (k.includes('years') || k.includes('વર્ષ')) {
      values[f.field_key] = '18';
    } else if (k.includes('school') || k.includes('શાળા')) {
      values[f.field_key] = 'Saraswati Vidyalaya, Ahmedabad';
    } else if (k.includes('ward') || k.includes('વૉર્ડ') || k.includes('વોર્ડ')) {
      values[f.field_key] = '12';
    } else if (k.includes('locality') || k.includes('residing_city') || k.includes('residing_place')) {
      values[f.field_key] = 'Navrangpura';
    } else if (k.includes('income') || k.includes('આવક')) {
      values[f.field_key] = '140000';
    } else if (k.includes('proof') || k.includes('પુરાવો')) {
      values[f.field_key] = 'Ration Card & Aadhaar Card';
    } else if (k.includes('purpose') || k.includes('reason') || k.includes('હેતુ') || k.includes('કારણ')) {
      values[f.field_key] = pick(purposes);
    } else if (k.includes('turnover') || k.includes('હેરફેર')) {
      values[f.field_key] = '250,000/-';
    } else if (k.includes('standing_period') || k.includes('સ્થાયી')) {
      values[f.field_key] = '01/04/2010';
    } else if (k.includes('factory_workers') || k.includes('establishment_employees') || k.includes('motor_vehicles') || k.includes('other_places')) {
      values[f.field_key] = '0';
    } else if (k.includes('coop_society') || k.includes('સહકારી')) {
      values[f.field_key] = 'લાગુ પડતું નથી';
    } else if (k.includes('sales_tax') || k.includes('gst_') || k.includes('cst_')) {
      values[f.field_key] = '0';
    } else if (k.includes('enrolment_cert') || k.includes('નોંધણી પ્રમાણપત્ર')) {
      values[f.field_key] = 'ERA-3631538';
    } else if (k.includes('revision_grounds')) {
      values[f.field_key] = 'Proprietor';
    } else if (k.includes('salary') || k.includes('પગાર')) {
      values[f.field_key] = k.includes('total') ? '0' : '';
    } else if (k.includes('other_place')) {
      values[f.field_key] = '';
    } else if (k.includes('profession_trade') || k.includes('occupation') || k.includes('business') || (k.includes('work') && !k.includes('other_place')) || k.includes('ધંધો') || k.includes('વ્યવસાય')) {
      values[f.field_key] = k.includes('profession_trade') ? 'આરઝૂ ઇલેક્ટ્રિક એન્ડ મશીનરી સ્ટોર્સ' : pick(occupations);
    } else if (k.includes('building') || k.includes('મકાન')) {
      values[f.field_key] = '1665';
    } else if (k.includes('street') || k.includes('લત્તો')) {
      values[f.field_key] = 'Shantinagar Bazaar Road';
    } else if (k.includes('local_body') || k.includes('પંચાયત')) {
      values[f.field_key] = 'Pali Gram Panchayat';
    } else if (k.includes('town_city') || k.includes('નગર')) {
      values[f.field_key] = 'Sevaliya (Pali)';
    } else if (k.includes('taluka') || k.includes('તાલુકો')) {
      values[f.field_key] = demoLoc.taluka;
    } else if (k.includes('district') || k.includes('jillo') || k.includes('જિલ્લો') || k.includes('જીલ્લો')) {
      values[f.field_key] = demoLoc.district;
    } else if (k.includes('address') || k.includes('સરનામ')) {
      values[f.field_key] = '14, Shantinagar Society, Near Taluka Panchayat Office, Gujarat - 380015';
    } else if (k.includes('bill') || k.includes('charge') || k.includes('expense') || k.includes('બિલ') || k.includes('ખર્ચ') || k.includes('ચાર્જ')) {
      values[f.field_key] = k.includes('electric') || k.includes('વીજ') ? '6000' : '2400';
    } else if (k.includes('earning') || k.includes('કમાતા')) {
      values[f.field_key] = '2';
    } else if (k.includes('count') || k.includes('family_size') || k.includes('સભ્યોની સંખ્યા') || k.includes('વ્યક્તિઓ')) {
      values[f.field_key] = '4';
    } else if (f.field_type === 'phone' || k.includes('mobile') || k.includes('મોબાઇલ') || k.includes('મોબાઈલ') || k.includes('contact_no') || k.includes('phone')) {
      values[f.field_key] = '8866353250';
    } else if (k.includes('pin') || k.includes('પિન')) {
      values[f.field_key] = '380015';
    } else if (/\bage\b/.test(k) || k.includes('ઉંમર')) {
      values[f.field_key] = k.includes('table') || k.includes('row') ? '32' : '34';
    } else if (k.includes('aadhaar') || k.includes('આધાર')) {
      values[f.field_key] = k.includes('name') && !k.includes('aadhaar_no') ? pick(names) : '4512 7890 1234';
    } else if (/\bration\b|ration_|રેશન/.test(k)) {
      values[f.field_key] = 'GJ-1029384756';
    } else if (k.includes('relation') || k.includes('સંબંધ')) {
      values[f.field_key] = pick(relations);
    } else if (k.includes('occupation') || k.includes('business') || (k.includes('work') && !k.includes('other_place')) || k.includes('ધંધો') || k.includes('વ્યવસાય')) {
      values[f.field_key] = pick(occupations);
    } else if (k.includes('vehicle') || k.includes('appliance') || k.includes('વાહન') || k.includes('ઉપકરણ')) {
      values[f.field_key] = '1 Two-wheeler, TV, Fridge';
    } else if (k.includes('caste') || k.includes('jati') || k.includes('જાતિ')) {
      values[f.field_key] = 'SEBC / OBC';
    } else if (k.includes('religion') || k.includes('ધર્મ')) {
      values[f.field_key] = 'Hindu';
    } else if (f.field_type === 'number') {
      values[f.field_key] = '18';
    } else if (k.includes('place') || k.includes('village') || k.includes('city') || k.includes('સ્થળ') || k.includes('ગામ')) {
      values[f.field_key] = pick(places);
    } else if (k.includes('name') || k.includes('નામ')) {
      values[f.field_key] = pick(names);
    } else if (f.placeholder_en && f.placeholder_en.length >= 2 && !/enter|type/i.test(f.placeholder_en)) {
      values[f.field_key] = f.placeholder_en;
    } else {
      values[f.field_key] = pick(names);
    }

    const fkLower = f.field_key.toLowerCase();
    const isLocationKey =
      fkLower === 'district' ||
      fkLower.endsWith('_district') ||
      fkLower.includes('jillo') ||
      fkLower === 'taluka' ||
      fkLower === 'taluka_zone' ||
      fkLower.endsWith('_taluka');
    const guidance = getFieldGuidance(f, 'gu');
    if (!isLocationKey && guidance.maxChars !== null && values[f.field_key] && values[f.field_key].length > guidance.maxChars) {
      values[f.field_key] = guidance.exampleText || values[f.field_key].slice(0, guidance.maxChars).trim();
    }
  }
  return values;
}
