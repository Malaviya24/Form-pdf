import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const A4_W_PT = 595.28;
const A4_H_PT = 841.89;
const MARGIN_X_PT = 38;
const MARGIN_TOP_PT = 36;
const MARGIN_BOTTOM_PT = 38;
const PRINTABLE_W_PT = A4_W_PT - MARGIN_X_PT * 2;
const PRINTABLE_H_PT = A4_H_PT - MARGIN_TOP_PT - MARGIN_BOTTOM_PT;

function isAscii(s: string): boolean {
  for (let i = 0; i < s.length; i++) {
    const code = s.charCodeAt(i);
    if (code < 0x20 || code > 0x7e) return false;
  }
  return true;
}

function parseColor(cssColor: string): { r: number; g: number; b: number; hex: string } {
  const m = cssColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return { r: 0.06, g: 0.09, b: 0.15, hex: '#111827' };
  const r = Number(m[1]);
  const g = Number(m[2]);
  const b = Number(m[3]);
  const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  return { r: r / 255, g: g / 255, b: b / 255, hex };
}

interface TextLineBox {
  text: string;
  left: number;
  top: number;
  width: number;
  height: number;
  fontSizePx: number;
  fontWeight: number;
  fontFamily: string;
  color: { r: number; g: number; b: number; hex: string };
}

/** Splits a DOM Text node cleanly into visual line boxes as laid out by Blink/Chromium. */
function extractVisualLinesForTextNode(
  doc: Document,
  node: Text,
  parentStyle: CSSStyleDeclaration,
  sheetLeft: number,
  sheetTop: number,
): TextLineBox[] {
  const full = node.textContent ?? '';
  if (!full.trim()) return [];

  const color = parseColor(parentStyle.color);
  const fontSizePx = parseFloat(parentStyle.fontSize) || 14;
  const fwRaw = parentStyle.fontWeight;
  const fontWeight = fwRaw === 'bold' ? 700 : fwRaw === 'normal' ? 400 : parseInt(fwRaw, 10) || 400;
  const fontFamily = parentStyle.fontFamily || '"Noto Serif Gujarati", "Noto Sans Gujarati", serif';

  const fullRange = doc.createRange();
  fullRange.selectNodeContents(node);
  const fullRects = Array.from(fullRange.getClientRects()).filter((r) => r.width > 0.5 && r.height > 0.5);
  if (fullRects.length === 0) return [];

  // Single visual line fast-path (covers ~90% of spans & table cells)
  if (fullRects.length === 1) {
    const r = fullRects[0];
    const clean = full.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    return [
      {
        text: clean,
        left: r.left - sheetLeft,
        top: r.top - sheetTop,
        width: r.width,
        height: r.height,
        fontSizePx,
        fontWeight,
        fontFamily,
        color,
      },
    ];
  }

  // Multi-line wrapping inside paragraphs/cells: segment by visual top-band per word token
  const lines: TextLineBox[] = [];
  let curStart = 0;
  let curEnd = 0;
  let curTop = -9999;

  const tokenRe = /\S+\s*/g;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(full)) !== null) {
    const wStart = m.index;
    const wEnd = m.index + m[0].length;
    const wr = doc.createRange();
    wr.setStart(node, wStart);
    wr.setEnd(node, Math.min(full.length, wEnd));
    const rect = wr.getClientRects()[0] || wr.getBoundingClientRect();
    if (!rect || rect.height <= 0.5) continue;

    if (curTop < -9000) {
      curStart = wStart;
      curEnd = wEnd;
      curTop = rect.top;
    } else if (Math.abs(rect.top - curTop) <= Math.max(4, fontSizePx * 0.45)) {
      curEnd = wEnd;
    } else {
      const segRange = doc.createRange();
      segRange.setStart(node, curStart);
      segRange.setEnd(node, curEnd);
      const sr = segRange.getBoundingClientRect();
      const clean = full.slice(curStart, curEnd).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
      if (clean && sr.width > 0.5) {
        lines.push({
          text: clean,
          left: sr.left - sheetLeft,
          top: sr.top - sheetTop,
          width: sr.width,
          height: sr.height,
          fontSizePx,
          fontWeight,
          fontFamily,
          color,
        });
      }
      curStart = wStart;
      curEnd = wEnd;
      curTop = rect.top;
    }
  }
  if (curEnd > curStart && curTop > -9000) {
    const segRange = doc.createRange();
    segRange.setStart(node, curStart);
    segRange.setEnd(node, curEnd);
    const sr = segRange.getBoundingClientRect();
    const clean = full.slice(curStart, curEnd).replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean && sr.width > 0.5) {
      lines.push({
        text: clean,
        left: sr.left - sheetLeft,
        top: sr.top - sheetTop,
        width: sr.width,
        height: sr.height,
        fontSizePx,
        fontWeight,
        fontFamily,
        color,
      });
    }
  }
  return lines;
}

async function renderUnicodeLinePng(opts: {
  text: string;
  fontSizePt: number;
  fontWeight: number;
  colorHex: string;
  targetWidthPt: number;
  targetHeightPt: number;
}): Promise<{ bytes: Uint8Array; drawW: number; drawH: number } | null> {
  const scale = 3;
  const padPt = 2;
  const boxW = Math.max(8, opts.targetWidthPt + padPt * 2);
  const boxH = Math.max(8, opts.targetHeightPt + padPt * 2);
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(boxW * scale);
  canvas.height = Math.ceil(boxH * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(scale, scale);
  ctx.clearRect(0, 0, boxW, boxH);
  ctx.fillStyle = opts.colorHex;
  ctx.textBaseline = 'alphabetic';
  ctx.font = `${opts.fontWeight >= 600 ? 700 : 400} ${opts.fontSizePt}px "Noto Serif Gujarati", "Noto Sans Gujarati", "Nirmala UI", "Shruti", sans-serif`;

  const measuredW = ctx.measureText(opts.text).width;
  const finalW = Math.max(boxW, measuredW + padPt * 2);
  if (finalW > boxW + 1) {
    canvas.width = Math.ceil(finalW * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, finalW, boxH);
    ctx.fillStyle = opts.colorHex;
    ctx.textBaseline = 'alphabetic';
    ctx.font = `${opts.fontWeight >= 600 ? 700 : 400} ${opts.fontSizePt}px "Noto Serif Gujarati", "Noto Sans Gujarati", "Nirmala UI", "Shruti", sans-serif`;
  }

  const m = ctx.measureText(opts.text || 'ક');
  const ascent = m.actualBoundingBoxAscent > 0 ? m.actualBoundingBoxAscent : opts.fontSizePt * 0.78;
  const descent = m.actualBoundingBoxDescent > 0 ? m.actualBoundingBoxDescent : opts.fontSizePt * 0.22;
  const topOffset = Math.max(0, (boxH - (ascent + descent)) / 2);
  ctx.fillText(opts.text, 0, topOffset + ascent);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return null;
  return { bytes: new Uint8Array(await blob.arrayBuffer()), drawW: finalW, drawH: boxH };
}

export async function buildFlowPdfInBrowser(opts: {
  compiledHtml: string;
}): Promise<{ pdfBytes: Uint8Array; pageCount: number }> {
  const iframe = document.createElement('iframe');
  iframe.style.cssText =
    'position:fixed;left:-12000px;top:0;width:680px;height:1120px;border:0;visibility:hidden;background:#fff;';
  document.body.appendChild(iframe);

  try {
    await new Promise<void>((resolve) => {
      iframe.onload = () => resolve();
      iframe.srcdoc = opts.compiledHtml;
    });

    const idoc = iframe.contentDocument;
    const iwin = iframe.contentWindow;
    if (!idoc || !iwin) throw new Error('Could not initialize offscreen HTML renderer');

    if (idoc.fonts && idoc.fonts.ready) {
      await Promise.race([idoc.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
    }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    const sheet = (idoc.querySelector('.cf-sheet') as HTMLElement) || idoc.body;
    const sheetRect = sheet.getBoundingClientRect();
    const sheetW = Math.max(300, sheetRect.width || 680);
    const ptPerPx = PRINTABLE_W_PT / sheetW;
    const maxPageHpx = PRINTABLE_H_PT / ptPerPx;

    // 1. Compute page slices honoring explicit .page-break & avoiding splitting tr/p/sig-row
    const explicitBreaks = Array.from(idoc.querySelectorAll('.page-break')).map(
      (el) => el.getBoundingClientRect().top - sheetRect.top,
    );
    const atomicBlocks = Array.from(
      idoc.querySelectorAll('tr, p, .sig-row, .declaration-box, .header-3col, .header-split, .center-title, li'),
    ).map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top - sheetRect.top, bottom: r.bottom - sheetRect.top };
    });

    const totalH = Math.max(sheet.scrollHeight, sheetRect.height);
    const slices: Array<{ startPx: number; endPx: number }> = [];
    let curStart = 0;

    while (curStart < totalH - 4) {
      let proposedEnd = curStart + maxPageHpx;
      // Check explicit page-break inside (curStart + 8, proposedEnd]
      const hitBreak = explicitBreaks.find((by) => by > curStart + 8 && by <= proposedEnd + 2);
      if (hitBreak !== undefined) {
        slices.push({ startPx: curStart, endPx: hitBreak });
        curStart = hitBreak;
        continue;
      }
      if (proposedEnd < totalH - 2) {
        // Snap above any atomic block that straddles proposedEnd
        const straddling = atomicBlocks.find(
          (b) => b.top > curStart + 20 && b.top < proposedEnd && b.bottom > proposedEnd + 1 && b.bottom - b.top < maxPageHpx * 0.85,
        );
        if (straddling) {
          proposedEnd = straddling.top - 2;
        }
      } else {
        proposedEnd = totalH;
      }
      if (proposedEnd <= curStart + 4) proposedEnd = Math.min(totalH, curStart + maxPageHpx);
      slices.push({ startPx: curStart, endPx: proposedEnd });
      curStart = proposedEnd;
    }
    if (slices.length === 0) slices.push({ startPx: 0, endPx: totalH });

    // 2. Collect visual primitives across the laid-out document
    const borders: Array<{
      x: number;
      y: number;
      w: number;
      h: number;
      dotted: boolean;
      side: 'top' | 'bottom' | 'left' | 'right' | 'bg';
      thickness: number;
      bgHex?: { r: number; g: number; b: number };
    }> = [];
    const imgs: Array<{ src: string; x: number; y: number; w: number; h: number }> = [];
    const textLines: TextLineBox[] = [];

    const allEls = Array.from(sheet.querySelectorAll('*')) as HTMLElement[];
    for (const el of allEls) {
      const cs = iwin.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0.2 && r.height <= 0.2) continue;
      const x = r.left - sheetRect.left;
      const y = r.top - sheetRect.top;

      if (el.tagName === 'TH') {
        borders.push({ x, y, w: r.width, h: r.height, dotted: false, side: 'bg', thickness: 0, bgHex: { r: 0.97, g: 0.98, b: 0.99 } });
      }
      const bt = parseFloat(cs.borderTopWidth) || 0;
      const bb = parseFloat(cs.borderBottomWidth) || 0;
      const bl = parseFloat(cs.borderLeftWidth) || 0;
      const br = parseFloat(cs.borderRightWidth) || 0;
      if (bt > 0 && cs.borderTopStyle !== 'none') {
        borders.push({ x, y, w: r.width, h: 0, dotted: cs.borderTopStyle === 'dotted', side: 'top', thickness: bt });
      }
      if (bb > 0 && cs.borderBottomStyle !== 'none') {
        borders.push({ x, y: y + r.height, w: r.width, h: 0, dotted: cs.borderBottomStyle === 'dotted', side: 'bottom', thickness: bb });
      }
      if (bl > 0 && cs.borderLeftStyle !== 'none') {
        borders.push({ x, y, w: 0, h: r.height, dotted: cs.borderLeftStyle === 'dotted', side: 'left', thickness: bl });
      }
      if (br > 0 && cs.borderRightStyle !== 'none') {
        borders.push({ x: x + r.width, y, w: 0, h: r.height, dotted: cs.borderRightStyle === 'dotted', side: 'right', thickness: br });
      }
      if (el.tagName === 'IMG') {
        const src = (el as HTMLImageElement).src;
        if (src && src.startsWith('data:image/')) {
          imgs.push({ src, x, y, w: r.width, h: r.height });
        }
      }
    }

    const walker = idoc.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || ['SCRIPT', 'STYLE'].includes(parent.tagName)) continue;
      const ps = iwin.getComputedStyle(parent);
      if (ps.display === 'none' || ps.visibility === 'hidden' || ps.color === 'rgba(0, 0, 0, 0)' || ps.color === 'transparent') continue;
      const extracted = extractVisualLinesForTextNode(idoc, node as Text, ps, sheetRect.left, sheetRect.top);
      textLines.push(...extracted);
    }

    // 3. Emit crisp vector + high-DPI Unicode PDF pages
    const pdfDoc = await PDFDocument.create();
    const helv = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helvBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    for (const slice of slices) {
      const page = pdfDoc.addPage([A4_W_PT, A4_H_PT]);
      const toPdfX = (px: number) => MARGIN_X_PT + px * ptPerPx;
      const toPdfY = (px: number) => A4_H_PT - MARGIN_TOP_PT - (px - slice.startPx) * ptPerPx;

      // Backgrounds first
      for (const b of borders) {
        if (b.side !== 'bg' || !b.bgHex) continue;
        if (b.y + b.h <= slice.startPx + 0.5 || b.y >= slice.endPx - 0.5) continue;
        const clampedTop = Math.max(b.y, slice.startPx);
        const clampedBot = Math.min(b.y + b.h, slice.endPx);
        const pdfTop = toPdfY(clampedTop);
        const pdfH = (clampedBot - clampedTop) * ptPerPx;
        page.drawRectangle({
          x: toPdfX(b.x),
          y: pdfTop - pdfH,
          width: b.w * ptPerPx,
          height: pdfH,
          color: rgb(b.bgHex.r, b.bgHex.g, b.bgHex.b),
        });
      }

      // Borders & dotted lines
      for (const b of borders) {
        if (b.side === 'bg') continue;
        const yEnd = b.y + b.h;
        if (yEnd < slice.startPx - 1 || b.y > slice.endPx + 1) continue;
        const thickness = Math.max(0.5, Math.min(1.8, b.thickness * ptPerPx));
        if (b.side === 'top' || b.side === 'bottom') {
          const py = toPdfY(b.y);
          page.drawLine({
            start: { x: toPdfX(b.x), y: py },
            end: { x: toPdfX(b.x + b.w), y: py },
            thickness,
            color: rgb(0.07, 0.09, 0.15),
            dashArray: b.dotted ? [1.4, 2.2] : undefined,
          });
        } else {
          const ct = Math.max(b.y, slice.startPx);
          const cb = Math.min(b.y + b.h, slice.endPx);
          if (cb <= ct) continue;
          const px = toPdfX(b.x);
          page.drawLine({
            start: { x: px, y: toPdfY(ct) },
            end: { x: px, y: toPdfY(cb) },
            thickness,
            color: rgb(0.07, 0.09, 0.15),
            dashArray: b.dotted ? [1.4, 2.2] : undefined,
          });
        }
      }

      // Images (Applicant passport photo)
      for (const im of imgs) {
        if (im.y + im.h < slice.startPx || im.y > slice.endPx) continue;
        const bytes = await (await fetch(im.src)).arrayBuffer();
        const embedded = im.src.includes('image/png') ? await pdfDoc.embedPng(bytes) : await pdfDoc.embedJpg(bytes);
        const wPt = im.w * ptPerPx;
        const hPt = im.h * ptPerPx;
        page.drawImage(embedded, {
          x: toPdfX(im.x),
          y: toPdfY(im.y) - hPt,
          width: wPt,
          height: hPt,
        });
      }

      // Text lines
      for (const tl of textLines) {
        const midY = tl.top + tl.height * 0.5;
        if (midY < slice.startPx || midY > slice.endPx) continue;
        const fsPt = Math.max(6, tl.fontSizePx * ptPerPx);
        const wPt = tl.width * ptPerPx;
        const hPt = tl.height * ptPerPx;
        const xPt = toPdfX(tl.left);
        const topPt = toPdfY(tl.top);

        if (isAscii(tl.text)) {
          const font = tl.fontWeight >= 600 ? helvBold : helv;
          page.drawText(tl.text, {
            x: xPt,
            y: topPt - hPt * 0.78,
            size: fsPt,
            font,
            color: rgb(tl.color.r, tl.color.g, tl.color.b),
          });
        } else {
          const png = await renderUnicodeLinePng({
            text: tl.text,
            fontSizePt: fsPt,
            fontWeight: tl.fontWeight,
            colorHex: tl.color.hex,
            targetWidthPt: wPt,
            targetHeightPt: hPt,
          });
          if (png) {
            const embedded = await pdfDoc.embedPng(png.bytes);
            page.drawImage(embedded, {
              x: xPt,
              y: topPt - png.drawH + (png.drawH - hPt) * 0.5,
              width: png.drawW,
              height: png.drawH,
            });
          }
        }
      }
    }

    const pdfBytes = await pdfDoc.save();
    return { pdfBytes, pageCount: slices.length };
  } finally {
    iframe.remove();
  }
}

export function printFlowHtml(compiledHtml: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(iframe);
  iframe.onload = () => {
    const win = iframe.contentWindow;
    const doc = iframe.contentDocument;
    if (!win || !doc) return;
    const trigger = () => {
      win.focus();
      win.print();
      setTimeout(() => iframe.remove(), 2500);
    };
    if (doc.fonts && doc.fonts.ready) {
      doc.fonts.ready.then(() => setTimeout(trigger, 120)).catch(trigger);
    } else {
      setTimeout(trigger, 250);
    }
  };
  iframe.srcdoc = compiledHtml;
}
