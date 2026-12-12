import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument, degrees } from 'pdf-lib';

export const A4_PORTRAIT_W = 595.28;
export const A4_PORTRAIT_H = 841.89;
export const A4_LANDSCAPE_W = 841.89;
export const A4_LANDSCAPE_H = 595.28;

export interface PdfNormalizationResult {
  pdfBytes: Uint8Array;
  pageCount: number;
  deskewedPages: Array<{ page: number; angleDeg: number }>;
  tonedScanPages: number[];
  resizedA4Pages: number[];
  unchangedPages: number[];
}

export interface A4FitRect {
  targetW: number;
  targetH: number;
  scale: number;
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
  alreadyA4: boolean;
}

/** Compute exact proportional A4 fit rectangle (Portrait or Landscape). */
export function computeA4FitRect(visW: number, visH: number, rotDeg = 0): A4FitRect {
  const isLandscape = visW > visH * 1.05;
  const targetW = isLandscape ? A4_LANDSCAPE_W : A4_PORTRAIT_W;
  const targetH = isLandscape ? A4_LANDSCAPE_H : A4_PORTRAIT_H;
  const alreadyA4 = Math.abs(visW - targetW) < 6 && Math.abs(visH - targetH) < 6 && ((rotDeg % 360) + 360) % 360 === 0;
  const scale = Math.min(targetW / Math.max(1, visW), targetH / Math.max(1, visH));
  const drawW = visW * scale;
  const drawH = visH * scale;
  const drawX = (targetW - drawW) / 2;
  const drawY = (targetH - drawH) / 2;
  return { targetW, targetH, scale, drawX, drawY, drawW, drawH, alreadyA4 };
}

/**
 * Estimate clockwise tilt angle (degrees in [-4, +4]) from a grayscale luminance buffer
 * via horizontal projection-profile variance. Rotating the canvas by `-angleDeg` makes lines horizontal.
 */
export function estimateSkewFromLuma(luma: Uint8Array, width: number, height: number): number {
  const step = Math.max(1, Math.floor(Math.max(width, height) / 700));
  const sw = Math.max(8, Math.floor(width / step));
  const sh = Math.max(8, Math.floor(height / step));
  const mx = Math.max(2, Math.floor(sw * 0.05));
  const my = Math.max(2, Math.floor(sh * 0.05));
  if (sw - mx * 2 < 8 || sh - my * 2 < 8) return 0;

  const bin = new Uint8Array(sw * sh);
  let darkCount = 0;
  for (let y = my; y < sh - my; y++) {
    const sy = y * step;
    for (let x = mx; x < sw - mx; x++) {
      const sx = x * step;
      if (luma[sy * width + sx] < 185) {
        bin[y * sw + x] = 1;
        darkCount++;
      }
    }
  }
  if (darkCount < 80) return 0;

  const cx = sw / 2;
  const cy = sh / 2;
  const proj = new Float64Array(sh);

  const scoreAngle = (deg: number): number => {
    proj.fill(0);
    // Rotate sample coordinates counter-clockwise by deg in y-down space (lines sloping down-right give deg > 0)
    const rad = (deg * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);
    for (let y = my; y < sh - my; y++) {
      const dy = y - cy;
      for (let x = mx; x < sw - mx; x++) {
        if (!bin[y * sw + x]) continue;
        const dx = x - cx;
        // Image y-down CCW rotation by `rad`: y' = cy - dx*sin(rad) + dy*cos(rad)
        const ny = Math.round(cy - dx * sinA + dy * cosA);
        if (ny >= 0 && ny < sh) proj[ny] += 1;
      }
    }
    let varianceScore = 0;
    for (let y = 0; y < sh; y++) varianceScore += proj[y] * proj[y];
    return varianceScore;
  };

  let bestA = 0;
  let bestS = -1;
  for (let a = -4.0; a <= 4.001; a += 0.25) {
    const s = scoreAngle(a);
    if (s > bestS) {
      bestS = s;
      bestA = a;
    }
  }
  for (let a = bestA - 0.3; a <= bestA + 0.301; a += 0.05) {
    const s = scoreAngle(a);
    if (s > bestS) {
      bestS = s;
      bestA = a;
    }
  }
  return Math.round(bestA * 100) / 100;
}

/**
 * Clean scanned paper background noise (>= 205 -> pure white #FFFFFF) and tone printed
 * form ink cleanly to minor black (#374151 = RGB 55,65,81) so bold #000000 user answers stand out.
 */
export function toneRgbaScanToMinorBlack(rgba: Uint8ClampedArray, width: number, height: number, borderFrac = 0.008): void {
  const mh = Math.max(2, Math.floor(height * borderFrac));
  const mw = Math.max(2, Math.floor(width * borderFrac));

  for (let y = 0; y < height; y++) {
    const inBorderY = y < mh || y >= height - mh;
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      if (inBorderY || x < mw || x >= width - mw) {
        rgba[idx] = 255;
        rgba[idx + 1] = 255;
        rgba[idx + 2] = 255;
        rgba[idx + 3] = 255;
        continue;
      }
      const lum = rgba[idx] * 0.299 + rgba[idx + 1] * 0.587 + rgba[idx + 2] * 0.114;
      if (lum >= 205) {
        rgba[idx] = 255;
        rgba[idx + 1] = 255;
        rgba[idx + 2] = 255;
        rgba[idx + 3] = 255;
      } else {
        const rawT = Math.max(0, Math.min(1, (205 - lum) / (205 - 65)));
        const t = Math.pow(rawT, 0.85);
        rgba[idx] = Math.round(255 - t * (255 - 55));
        rgba[idx + 1] = Math.round(255 - t * (255 - 65));
        rgba[idx + 2] = Math.round(255 - t * (255 - 81));
        rgba[idx + 3] = 255;
      }
    }
  }
}

/**
 * Normalize any admin-uploaded PDF directly in the browser:
 * - Tilted / scanned pages: auto-deskews, cleans scanner haze to pure #FFFFFF, tones form text to minor black #374151
 * - Non-A4 or 90/180/270-rotated vector pages: scales & centers cleanly onto straight ISO A4 (rotation=0)
 * - Already straight A4 vector pages: copies losslessly without rasterization.
 */
export async function normalizeUploadedPdfToStraightA4(
  rawBytes: Uint8Array,
  opts: { cleanScans?: boolean } = {},
): Promise<PdfNormalizationResult> {
  const cleanScans = opts.cleanScans !== false;
  const pdfjsDoc = await pdfjsLib.getDocument({ data: rawBytes.slice() }).promise;
  const srcPdf = await PDFDocument.load(rawBytes, { ignoreEncryption: true });
  const outPdf = await PDFDocument.create();

  const deskewedPages: Array<{ page: number; angleDeg: number }> = [];
  const tonedScanPages: number[] = [];
  const resizedA4Pages: number[] = [];
  const unchangedPages: number[] = [];

  for (let i = 0; i < pdfjsDoc.numPages; i++) {
    const pageNo = i + 1;
    const jsPage = await pdfjsDoc.getPage(pageNo);
    const vp1 = jsPage.getViewport({ scale: 1 });
    const visW = Math.max(1, vp1.width);
    const visH = Math.max(1, vp1.height);
    const fit = computeA4FitRect(visW, visH, vp1.rotation);

    const textContent = await jsPage.getTextContent().catch(() => ({ items: [] }));
    const textCount = textContent.items.filter((it) => 'str' in it && String(it.str || '').trim().length > 0).length;
    const opList = await jsPage.getOperatorList().catch(() => ({ fnArray: [] as number[] }));
    const hasImageOp = opList.fnArray.some(
      (fn) =>
        fn === pdfjsLib.OPS.paintImageXObject ||
        fn === pdfjsLib.OPS.paintInlineImageXObject ||
        fn === pdfjsLib.OPS.paintImageMaskXObject,
    );

    // Treat as scanned raster if image-heavy and lacking rich native vector text (or explicit low text count)
    const isScanned = cleanScans && hasImageOp && textCount < 30;

    if (isScanned) {
      const renderScale = Math.min(3.0, Math.max(1.5, 1950 / visW));
      const vpR = jsPage.getViewport({ scale: renderScale });
      const cw = Math.max(16, Math.round(vpR.width));
      const ch = Math.max(16, Math.round(vpR.height));

      const rawCanvas = document.createElement('canvas');
      rawCanvas.width = cw;
      rawCanvas.height = ch;
      const rawCtx = rawCanvas.getContext('2d');
      if (!rawCtx) throw new Error('Could not initialize 2D canvas for PDF normalization');
      rawCtx.fillStyle = '#ffffff';
      rawCtx.fillRect(0, 0, cw, ch);
      await jsPage.render({ canvasContext: rawCtx, viewport: vpR }).promise;

      const imgData = rawCtx.getImageData(0, 0, cw, ch);
      const luma = new Uint8Array(cw * ch);
      for (let k = 0; k < luma.length; k++) {
        luma[k] = Math.round(imgData.data[k * 4] * 0.299 + imgData.data[k * 4 + 1] * 0.587 + imgData.data[k * 4 + 2] * 0.114);
      }

      const skewDeg = estimateSkewFromLuma(luma, cw, ch);
      let finalCanvas = rawCanvas;

      if (Math.abs(skewDeg) >= 0.2) {
        deskewedPages.push({ page: pageNo, angleDeg: skewDeg });
        const rotCanvas = document.createElement('canvas');
        rotCanvas.width = cw;
        rotCanvas.height = ch;
        const rotCtx = rotCanvas.getContext('2d');
        if (rotCtx) {
          rotCtx.fillStyle = '#ffffff';
          rotCtx.fillRect(0, 0, cw, ch);
          rotCtx.translate(cw / 2, ch / 2);
          rotCtx.rotate((-skewDeg * Math.PI) / 180);
          rotCtx.drawImage(rawCanvas, -cw / 2, -ch / 2);
          finalCanvas = rotCanvas;
        }
      }

      const fCtx = finalCanvas.getContext('2d');
      if (fCtx) {
        const cleanData = fCtx.getImageData(0, 0, cw, ch);
        toneRgbaScanToMinorBlack(cleanData.data, cw, ch, 0.008);
        fCtx.putImageData(cleanData, 0, 0);
        tonedScanPages.push(pageNo);
      }

      const jpegBlob = await new Promise<Blob | null>((resolve) => finalCanvas.toBlob(resolve, 'image/jpeg', 0.9));
      if (!jpegBlob) throw new Error(`Failed encoding cleaned scan page ${pageNo}`);
      const jpgImg = await outPdf.embedJpg(new Uint8Array(await jpegBlob.arrayBuffer()));

      const outPage = outPdf.addPage([fit.targetW, fit.targetH]);
      outPage.setRotation(degrees(0));
      outPage.drawImage(jpgImg, {
        x: fit.drawX,
        y: fit.drawY,
        width: fit.drawW,
        height: fit.drawH,
      });
      if (!fit.alreadyA4) resizedA4Pages.push(pageNo);
      continue;
    }

    if (fit.alreadyA4) {
      const [copied] = await outPdf.copyPages(srcPdf, [i]);
      outPdf.addPage(copied);
      unchangedPages.push(pageNo);
    } else {
      const srcPage = srcPdf.getPage(i);
      const rotAngle = ((srcPage.getRotation().angle % 360) + 360) % 360;
      const embedded = await outPdf.embedPage(srcPage);
      const outPage = outPdf.addPage([fit.targetW, fit.targetH]);
      outPage.setRotation(degrees(0));
      if (rotAngle === 0) {
        outPage.drawPage(embedded, {
          x: fit.drawX,
          y: fit.drawY,
          width: fit.drawW,
          height: fit.drawH,
        });
      } else {
        // Fallback: preserve page dimensions accurately by rotating coordinate space
        const cw = srcPage.getCropBox().width;
        const ch = srcPage.getCropBox().height;
        const sc = fit.scale;
        if (rotAngle === 90) {
          outPage.drawPage(embedded, {
            x: fit.drawX + ch * sc,
            y: fit.drawY,
            width: cw * sc,
            height: ch * sc,
            rotate: degrees(-90),
          });
        } else if (rotAngle === 270) {
          outPage.drawPage(embedded, {
            x: fit.drawX,
            y: fit.drawY + cw * sc,
            width: cw * sc,
            height: ch * sc,
            rotate: degrees(90),
          });
        } else {
          outPage.drawPage(embedded, {
            x: fit.drawX + cw * sc,
            y: fit.drawY + ch * sc,
            width: cw * sc,
            height: ch * sc,
            rotate: degrees(180),
          });
        }
      }
      resizedA4Pages.push(pageNo);
    }
  }

  return {
    pdfBytes: await outPdf.save(),
    pageCount: pdfjsDoc.numPages,
    deskewedPages,
    tonedScanPages,
    resizedA4Pages,
    unchangedPages,
  };
}
