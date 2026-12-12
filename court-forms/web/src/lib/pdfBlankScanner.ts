import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { FormField, Placement } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export interface ScannedBlankField {
  field_key: string;
  label_en: string;
  label_gu: string;
  field_type: FormField['field_type'];
  section_id: string;
  section_en: string;
  section_gu: string;
  is_required: boolean;
  font_size_pt: number;
  text_align: 'left' | 'center' | 'right';
  placements: Placement[];
  confidence: 'high' | 'medium';
  reason: string;
}

export interface PdfScanResult {
  pageCount: number;
  hasPhotoBox: boolean;
  skippedSignatures: number;
  detectedFields: ScannedBlankField[];
}

interface TextSpanBox {
  text: string;
  x0: number; // 0..1
  y0: number; // 0..1 (top)
  x1: number; // 0..1
  y1: number; // 0..1 (bottom)
  fontPt: number;
}

interface RawCandidate {
  page: number;
  x_pct: number;
  y_pct: number;
  w_pct: number;
  h_pct: number;
  field_type: FormField['field_type'];
  align: 'left' | 'center' | 'right';
  v_align: Placement['v_align'];
  multiline?: boolean;
  font_size_pt: number;
  labelRaw: string;
  signatureContext?: string;
  options?: string[];
  confidence: 'high' | 'medium';
  priority: number;
  reason: string;
}

// Includes Unicode Gujarati, English, and Shree-Lipi/Harikrishna legacy Gujarati ';CL' (સહી)
const SIGNATURE_RE = /(?:^|[\s(.:/-])(સહી|સહી\s*કરો|સહી\/નામ|સહી\/અંગુઠો|અંગુઠા|signature|applicant\s*sign|sign\b|thumb\s*impression)|;CL(?:q|[^a-z]|$)/i;
// Compound dates (00/00/20__, __/__/20__, DD/MM/YYYY, /   /૨૦), underscores, long dots, legacy Gujarati 'P{5,}' dotted lines, dashes, empty brackets
const DATE_PATTERN_RE = /(?:(?:0{1,2}|_{2,}|D{1,2}|\.{2,4}|P{2,4}|[ ]{2,})\s*[/\-]\s*(?:0{1,2}|_{2,}|M{1,2}|\.{2,4}|P{2,4}|[ ]{2,})\s*[/\-]\s*(?:20|૨૦)?(?:1|[_\dP.Y]{0,5}))/;
const BLANK_TOKEN_RE = /((?:0{1,2}|_{2,}|D{1,2}|\.{2,4}|P{2,4})\s*[/\-]\s*(?:0{1,2}|_{2,}|M{1,2}|\.{2,4}|P{2,4})\s*[/\-]\s*(?:20|૨૦)?(?:1|[_\dP.Y]{0,5})|_{3,}|\.{6,}|P{5,}(?:\s+P{4,})*|…{2,}|-{5,}|\[[\s._-]{1,8}\]|\([\s._-]{2,8}\))/g;
const NON_PHOTO_STAMP_BOX_RE = /(કોર્ટ\s*ફી|સ્ટેમ્પ|બાર\s*કોડ|બારકોડ|barcode|court\s*fee|stamp|AFZvSM0|SF\[8|DF8\[GL)/i;
const PHOTO_LABEL_RE = /(ફોટો|photo|passport|5F;5M8|OM8M|OM8F)/i;

function clamp(v: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, v));
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

function charWeight(ch: string): number {
  if (ch === ' ' || ch === '.' || ch === ',' || ch === ':' || ch === ';' || ch === '|' || ch === 'i' || ch === 'l') return 0.36;
  if (ch === 'P' || ch === '_' || ch === '-') return 0.56;
  if (/[\u0A80-\u0AFF]/.test(ch)) return 1.15;
  if (/[A-Z0-9]/.test(ch)) return 1.0;
  return 0.85;
}

function weightedWidth(str: string): number {
  let sum = 0;
  for (const ch of Array.from(str)) sum += charWeight(ch);
  return sum;
}

function translateQuickHint(gu: string, ft: FormField['field_type']): string {
  if (/નામ/.test(gu)) return 'Full Name';
  if (/પિતા|પતિ/.test(gu)) return 'Father / Husband Name';
  if (/સરનામ/.test(gu)) return 'Address';
  if (/તાલુક/.test(gu)) return 'Taluka';
  if (/જિલ્લ/.test(gu)) return 'District';
  if (/ગામ|શહેર/.test(gu)) return 'Village / City';
  if (/તારીખ|તા\./.test(gu)) return 'Date';
  if (/મોબાઇલ|મોબાઈલ|ફોન/.test(gu)) return 'Mobile Number';
  if (/ઉંમર/.test(gu)) return 'Age';
  if (/આવક/.test(gu)) return 'Annual Income';
  if (/પિન/.test(gu)) return 'PIN Code';
  if (/આધાર/.test(gu)) return 'Aadhaar Number';
  if (/ફોટો/.test(gu)) return 'Passport Photo';
  if (/ધંધો|વ્યવસાય/.test(gu)) return 'Occupation';
  if (/કારણ|હેતુ/.test(gu)) return 'Reason / Purpose';
  if (ft === 'photo') return 'Passport Photo';
  if (ft === 'checkbox') return 'Checkbox Option';
  return 'Detail Field';
}

function inferFieldMeta(label: string, fallbackType: FormField['field_type']): {
  field_type: FormField['field_type'];
  label_en: string;
  label_gu: string;
  keyBase: string;
} {
  const clean = label.replace(/[:：\-_.…\s]+$/g, '').replace(/^[\d.)\-\s]+/, '').trim();
  const lower = clean.toLowerCase();

  let field_type = fallbackType;
  if (field_type === 'text') {
    if (/(તારીખ|તા\.|જન્મ\s*તારીખ|date|dob|__\/__|TFZLB)/i.test(lower)) field_type = 'date';
    else if (/(મોબાઇલ|મોબાઈલ|મો\.|ફોન|સંપર્ક|mobile|phone|contact)/i.test(lower)) field_type = 'phone';
    else if (/(ઉંમર|ઉમર|આવક|પિન|આધાર|રકમ|નં\.|નંબર|સર્વે|age|income|pin|aadhaar|amount|survey|no\b)/i.test(lower)) {
      field_type = 'number';
    } else if (PHOTO_LABEL_RE.test(lower)) {
      field_type = 'photo';
    }
  }

  let slug = clean
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (!slug || slug.length < 2) {
    if (field_type === 'photo') slug = 'applicant_photo';
    else if (field_type === 'checkbox') slug = 'checkbox_item';
    else if (field_type === 'date') slug = 'date_value';
    else if (field_type === 'phone') slug = 'mobile_no';
    else if (field_type === 'number') slug = 'number_value';
    else slug = 'blank_field';
  }

  const hasGujarati = /[\u0A80-\u0AFF]/.test(clean);
  const label_gu = clean || (field_type === 'photo' ? 'પાસપોર્ટ ફોટો' : field_type === 'checkbox' ? 'ચેકબોક્સ' : 'ખાલી જગ્યા');
  const label_en = hasGujarati
    ? translateQuickHint(clean, field_type)
    : clean || (field_type === 'photo' ? 'Passport Photo' : field_type === 'checkbox' ? 'Checkbox' : 'Blank Field');

  return { field_type, label_en, label_gu, keyBase: slug.slice(0, 32) };
}

function findNearbyText(
  spans: TextSpanBox[],
  box: { x0: number; y0: number; x1: number; y1: number },
): { label: string; belowText: string; rowOverlapText: string } {
  const boxCy = (box.y0 + box.y1) / 2;
  let bestLeft: { span: TextSpanBox; dist: number } | null = null;
  let bestRight: { span: TextSpanBox; dist: number } | null = null;
  let bestAbove: { span: TextSpanBox; dist: number } | null = null;
  let bestBelow: { span: TextSpanBox; dist: number } | null = null;
  const rowOverlapParts: string[] = [];

  for (const sp of spans) {
    const t = sp.text.trim();
    if (!t || /^[_\-.\s/\\|…:：P]+$/.test(t)) continue;
    const spCy = (sp.y0 + sp.y1) / 2;

    if (Math.abs(spCy - boxCy) <= Math.max(0.018, (box.y1 - box.y0) * 0.85)) {
      if (sp.x0 < box.x0 && sp.x1 >= box.x0 - 0.01) {
        rowOverlapParts.push(t);
      }
      if (sp.x1 <= box.x0 + 0.025) {
        const dist = box.x0 - sp.x1;
        if (dist >= -0.025 && dist < 0.36 && (!bestLeft || dist < bestLeft.dist)) {
          bestLeft = { span: sp, dist };
        }
      } else if (sp.x0 >= box.x1 - 0.02 && sp.x0 - box.x1 < 0.14) {
        const dist = sp.x0 - box.x1;
        if (!bestRight || dist < bestRight.dist) bestRight = { span: sp, dist };
      }
    }

    const hOverlap = Math.min(sp.x1, box.x1) - Math.max(sp.x0, box.x0);
    if (sp.y1 <= box.y0 + 0.008 && box.y0 - sp.y1 < 0.038 && hOverlap > 0.0) {
      const dist = box.y0 - sp.y1;
      if (!bestAbove || dist < bestAbove.dist) bestAbove = { span: sp, dist };
    }
    if (sp.y0 >= box.y1 - 0.006 && sp.y0 - box.y1 < 0.038 && hOverlap > 0.01) {
      const dist = sp.y0 - box.y1;
      if (!bestBelow || dist < bestBelow.dist) bestBelow = { span: sp, dist };
    }
  }

  return {
    label: bestLeft?.span.text.trim() || bestAbove?.span.text.trim() || bestRight?.span.text.trim() || '',
    belowText: bestBelow?.span.text.trim() || '',
    rowOverlapText: rowOverlapParts.join(' '),
  };
}

function boxOverlapsAnyText(
  spans: TextSpanBox[],
  box: { x0: number; y0: number; x1: number; y1: number },
): string {
  const hits: string[] = [];
  for (const sp of spans) {
    if (!sp.text.trim()) continue;
    const xOverlap = Math.min(sp.x1, box.x1) - Math.max(sp.x0, box.x0);
    const yOverlap = Math.min(sp.y1, box.y1) - Math.max(sp.y0, box.y0);
    if (xOverlap > 0.004 && yOverlap > 0.004) {
      hits.push(sp.text.trim());
    }
  }
  return hits.join(' ').trim();
}

function overlaps(a: RawCandidate, b: RawCandidate): boolean {
  if (a.page !== b.page) return false;
  const ax1 = a.x_pct + a.w_pct;
  const ay1 = a.y_pct + a.h_pct;
  const bx1 = b.x_pct + b.w_pct;
  const by1 = b.y_pct + b.h_pct;

  const ix0 = Math.max(a.x_pct, b.x_pct);
  const iy0 = Math.max(a.y_pct, b.y_pct);
  const ix1 = Math.min(ax1, bx1);
  const iy1 = Math.min(ay1, by1);
  if (ix1 <= ix0 || iy1 <= iy0) return false;

  const inter = (ix1 - ix0) * (iy1 - iy0);
  const areaA = Math.max(0.00001, a.w_pct * a.h_pct);
  const areaB = Math.max(0.00001, b.w_pct * b.h_pct);
  return inter / Math.min(areaA, areaB) > 0.35;
}

/**
 * Pixel-level scanner on rendered PDF canvas:
 * Detects standalone underlines and enclosed empty rectangles (grid cells, checkboxes, photo boxes),
 * working on both vector and scanned/rotated raster PDFs.
 */
function scanCanvasPixelsForBlanks(
  img: ImageData,
  pageNo: number,
  spans: TextSpanBox[],
): RawCandidate[] {
  const { width: W, height: H, data } = img;
  const out: RawCandidate[] = [];

  // Luminance < 212 picks up thin anti-aliased underscores and scanned gray lines cleanly
  const dark = new Uint8Array(W * H);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    const lum = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    if (data[i + 3] > 30 && lum < 212) dark[p] = 1;
  }

  // 1. Collect all horizontal line segments (>= 12px)
  interface HSeg {
    y: number;
    x0: number;
    x1: number;
  }
  const rawH: HSeg[] = [];
  for (let y = 6; y < H - 6; y++) {
    let x = 6;
    while (x < W - 6) {
      if (dark[y * W + x]) {
        const start = x;
        let gaps = 0;
        while (x < W - 6) {
          if (dark[y * W + x]) {
            gaps = 0;
            x++;
          } else if (gaps < 2 && x + 1 < W - 6 && dark[y * W + x + 1]) {
            gaps++;
            x++;
          } else {
            break;
          }
        }
        if (x - start >= 12) rawH.push({ y, x0: start, x1: x });
      } else {
        x++;
      }
    }
  }

  const mergedH: HSeg[] = [];
  for (const s of rawH) {
    const match = mergedH.find(
      (m) => Math.abs(m.y - s.y) <= 3 && Math.abs(m.x0 - s.x0) <= 6 && Math.abs(m.x1 - s.x1) <= 6,
    );
    if (match) {
      match.x0 = Math.min(match.x0, s.x0);
      match.x1 = Math.max(match.x1, s.x1);
    } else {
      mergedH.push({ ...s });
    }
  }

  // 2. Collect vertical segments (>= 12px) at x += 1
  interface VSeg {
    x: number;
    y0: number;
    y1: number;
  }
  const rawV: VSeg[] = [];
  for (let x = 6; x < W - 6; x++) {
    let y = 6;
    while (y < H - 6) {
      if (dark[y * W + x]) {
        const start = y;
        let gaps = 0;
        while (y < H - 6) {
          if (dark[y * W + x]) {
            gaps = 0;
            y++;
          } else if (gaps < 2 && y + 1 < H - 6 && dark[(y + 1) * W + x]) {
            gaps++;
            y++;
          } else {
            break;
          }
        }
        if (y - start >= 12) rawV.push({ x, y0: start, y1: y });
      } else {
        y++;
      }
    }
  }

  const mergedV: VSeg[] = [];
  for (const v of rawV) {
    const match = mergedV.find(
      (m) => Math.abs(m.x - v.x) <= 3 && Math.abs(m.y0 - v.y0) <= 6 && Math.abs(m.y1 - v.y1) <= 6,
    );
    if (match) {
      match.y0 = Math.min(match.y0, v.y0);
      match.y1 = Math.max(match.y1, v.y1);
    } else {
      mergedV.push({ ...v });
    }
  }

  const hasVerticalWallNear = (xTarget: number, yRef: number): boolean =>
    mergedV.some(
      (v) =>
        Math.abs(v.x - xTarget) <= 5 &&
        (Math.abs(v.y0 - yRef) <= 5 || Math.abs(v.y1 - yRef) <= 5),
    );

  // 3A. Standalone Blank Underlines (skip horizontal segments attached to vertical walls!)
  const minUnderlineW = Math.round(W * 0.065);
  const maxUnderlineW = Math.round(W * 0.75);
  for (const s of mergedH) {
    const w = s.x1 - s.x0;
    if (w < minUnderlineW || w > maxUnderlineW) continue;
    if (hasVerticalWallNear(s.x0, s.y) || hasVerticalWallNear(s.x1, s.y)) continue;

    const bandTop = Math.max(0, s.y - 20);
    const bandBot = Math.max(0, s.y - 4);
    if (bandBot <= bandTop + 5) continue;

    let inkPixels = 0;
    const totalPixels = (bandBot - bandTop) * Math.max(1, w - 8);
    for (let yy = bandTop; yy < bandBot; yy++) {
      for (let xx = s.x0 + 4; xx < s.x1 - 4; xx++) {
        if (dark[yy * W + xx]) inkPixels++;
      }
    }
    if (inkPixels / Math.max(1, totalPixels) < 0.028) {
      const x_pct = clamp((s.x0 + 2) / W);
      const w_pct = clamp((w - 4) / W, 0.05, 0.85);
      // Anchor box strictly ABOVE the pixel underline (s.y - 2px) so typed text never drops below or onto the rule
      const h_pct = clamp(19 / H, 0.016, 0.023);
      const boxBottom = clamp((s.y - 2) / H, h_pct, 1);
      const y_pct = clamp(boxBottom - h_pct);
      const nearby = findNearbyText(spans, { x0: x_pct, y0: y_pct, x1: x_pct + w_pct, y1: boxBottom });
      out.push({
        page: pageNo,
        x_pct: round4(x_pct),
        y_pct: round4(y_pct),
        w_pct: round4(w_pct),
        h_pct: round4(h_pct),
        field_type: 'text',
        align: 'left',
        v_align: 'bottom',
        font_size_pt: 10.5,
        labelRaw: nearby.label,
        signatureContext: `${nearby.label} ${nearby.belowText} ${nearby.rowOverlapText}`,
        confidence: 'medium',
        priority: 4,
        reason: 'Blank underline detected',
      });
    }
  }

  // 3B. Direct Horizontal-Pair Enclosed Rectangle Detector (handles table grids, checkboxes, and photo boxes)
  const checkEdgeV = (x: number, y0: number, y1: number): boolean => {
    let hits = 0;
    for (let y = y0; y <= y1; y++) {
      for (let dx = -3; dx <= 3; dx++) {
        const xx = Math.max(0, Math.min(W - 1, x + dx));
        if (dark[y * W + xx]) {
          hits++;
          break;
        }
      }
    }
    return hits / Math.max(1, y1 - y0 + 1) >= 0.68;
  };

  const sortedH = [...mergedH].sort((a, b) => a.y - b.y || a.x0 - b.x0);
  for (let i = 0; i < sortedH.length; i++) {
    const top = sortedH[i];
    const bwTop = top.x1 - top.x0;
    if (bwTop < 14) continue;

    for (let j = i + 1; j < sortedH.length; j++) {
      const bot = sortedH[j];
      const bh = bot.y - top.y;
      if (bh < 14) continue;
      if (bh > Math.round(H * 0.35)) break;

      // Match opposing horizontal borders sharing left & right corners (within 8px)
      if (Math.abs(top.x0 - bot.x0) > 8 || Math.abs(top.x1 - bot.x1) > 8) continue;

      const x0 = Math.max(top.x0, bot.x0);
      const x1 = Math.min(top.x1, bot.x1);
      const bw = x1 - x0;
      if (bw < 14 || bw > Math.round(W * 0.94)) continue;

      if (!checkEdgeV(x0, top.y, bot.y) || !checkEdgeV(x1, top.y, bot.y)) continue;

      const pad = bw <= 38 && bh <= 38 ? 2 : 3;
      const x_pct = clamp((x0 + pad) / W);
      const y_pct = clamp((top.y + pad) / H);
      const w_pct = clamp((bw - pad * 2) / W, 0.012, 0.92);
      const h_pct = clamp((bh - pad * 2) / H, 0.012, 0.34);

      const overlappingText = boxOverlapsAnyText(spans, {
        x0: x_pct,
        y0: y_pct,
        x1: x_pct + w_pct,
        y1: y_pct + h_pct,
      });

      const aspect = bw / bh;
      const isPhotoShape =
        bw >= 50 &&
        bw <= 220 &&
        bh >= 62 &&
        bh <= 270 &&
        aspect >= 0.55 &&
        aspect <= 0.98 &&
        y_pct < 0.65;
      const isPhotoLabel = PHOTO_LABEL_RE.test(overlappingText);

      // Ignore stamp/barcode/header boxes and text glyphs (like 'O' in COURT)
      if (NON_PHOTO_STAMP_BOX_RE.test(overlappingText)) continue;
      if (overlappingText && !(isPhotoShape && isPhotoLabel)) continue;

      // Verify empty paper interior
      const margin = Math.min(5, Math.max(2, Math.floor(Math.min(bw, bh) / 5)));
      const iw = Math.max(1, bw - margin * 2);
      const ih = Math.max(1, bh - margin * 2);
      let insideInk = 0;
      for (let yy = top.y + margin; yy < bot.y - margin; yy++) {
        for (let xx = x0 + margin; xx < x1 - margin; xx++) {
          if (dark[yy * W + xx]) insideInk++;
        }
      }
      const insideDensity = insideInk / (iw * ih);
      if (!isPhotoLabel && insideDensity > 0.025) continue;

      let field_type: FormField['field_type'] = 'text';
      let reason = 'Enclosed empty grid box';

      if (bw <= 36 && bh <= 36 && aspect >= 0.65 && aspect <= 1.5) {
        field_type = 'checkbox';
        reason = 'Empty checkbox square';
      } else if (isPhotoShape) {
        field_type = 'photo';
        reason = 'Passport photo box';
      } else if (bw < 46) {
        continue;
      }

      const nearby = findNearbyText(spans, { x0: x_pct, y0: y_pct, x1: x_pct + w_pct, y1: y_pct + h_pct });
      // Multi-line / taller table cells align top so answers start level with Line 1 of the left question
      const isTall = bh > 28 && field_type === 'text';
      out.push({
        page: pageNo,
        x_pct: round4(x_pct),
        y_pct: round4(y_pct),
        w_pct: round4(w_pct),
        h_pct: round4(h_pct),
        field_type,
        align: field_type === 'checkbox' ? 'center' : 'left',
        v_align: field_type === 'checkbox' ? 'middle' : isTall ? 'top' : 'middle',
        multiline: bh > 42 && field_type === 'text',
        font_size_pt: isTall ? 10 : 10.5,
        labelRaw: overlappingText || nearby.label,
        signatureContext: `${overlappingText} ${nearby.label} ${nearby.belowText}`,
        confidence: 'high',
        priority: field_type === 'photo' || field_type === 'checkbox' ? 9 : 8,
        reason,
      });
    }
  }

  return out;
}

export async function scanPdfForBlanks(pdfBytes: Uint8Array): Promise<PdfScanResult> {
  const doc = await pdfjsLib.getDocument({ data: pdfBytes.slice() }).promise;
  const pageCount = doc.numPages;
  const allCandidates: RawCandidate[] = [];

  for (let pageNo = 1; pageNo <= pageCount; pageNo++) {
    const page = await doc.getPage(pageNo);
    const baseViewport = page.getViewport({ scale: 1 });
    const visW = Math.max(1, baseViewport.width);
    const visH = Math.max(1, baseViewport.height);

    // 1. Collect normalized non-empty text spans (drop whitespace-only spans)
    const textContent = await page.getTextContent();
    const spans: TextSpanBox[] = [];
    for (const item of textContent.items) {
      if (!('str' in item) || !item.str || !item.str.trim()) continue;
      const m = pdfjsLib.Util.transform(baseViewport.transform, item.transform);
      const fontPt = Math.max(6, Math.hypot(m[0], m[1]));
      const x0 = clamp(m[4] / visW);
      const yBase = m[5] / visH;
      const hNorm = clamp((item.height || fontPt) / visH, 0.008, 0.06);
      const wNorm = clamp(Math.max(0.004, item.width / visW), 0.004, 0.96);
      const y0 = clamp(yBase - hNorm * 0.85);
      spans.push({
        text: item.str,
        x0,
        y0,
        x1: clamp(x0 + wNorm),
        y1: clamp(y0 + hNorm),
        fontPt,
      });
    }

    // 2. Pass A — Native AcroForm Widget Annotations
    try {
      const anns = await page.getAnnotations();
      for (const ann of anns) {
        if (ann.subtype !== 'Widget' || !ann.rect) continue;
        const vr = baseViewport.convertToViewportRectangle(ann.rect);
        const rx0 = clamp(Math.min(vr[0], vr[2]) / visW);
        const rx1 = clamp(Math.max(vr[0], vr[2]) / visW);
        const ry0 = clamp(Math.min(vr[1], vr[3]) / visH);
        const ry1 = clamp(Math.max(vr[1], vr[3]) / visH);
        const w_pct = Math.max(0.015, rx1 - rx0);
        const h_pct = Math.max(0.015, ry1 - ry0);
        const isCheck = Boolean(ann.checkBox || ann.radioButton);
        const opts = Array.isArray(ann.options)
          ? ann.options.map((o: { displayValue?: string; exportValue?: string }) => o.displayValue || o.exportValue || '').filter(Boolean)
          : undefined;
        const isMulti = Boolean(ann.multiLine) || h_pct > 0.04;
        const nearby = findNearbyText(spans, { x0: rx0, y0: ry0, x1: rx1, y1: ry1 });
        allCandidates.push({
          page: pageNo,
          x_pct: round4(rx0),
          y_pct: round4(ry0),
          w_pct: round4(w_pct),
          h_pct: round4(h_pct),
          field_type: isCheck ? 'checkbox' : opts?.length ? 'dropdown' : 'text',
          align: isCheck ? 'center' : 'left',
          v_align: isCheck ? 'middle' : isMulti ? 'top' : 'middle',
          multiline: isMulti,
          font_size_pt: 11,
          labelRaw: ann.alternativeText || ann.fieldName || nearby.label,
          signatureContext: `${ann.alternativeText || ''} ${ann.fieldName || ''} ${nearby.label} ${nearby.belowText}`,
          options: opts,
          confidence: 'high',
          priority: 10,
          reason: 'AcroForm widget',
        });
      }
    } catch {
      // ignore missing annotations
    }

    // 3. Pass B — Vector Text Blank Tokens & Colon Right-Space Detector
    const rows: TextSpanBox[][] = [];
    const sortedSpans = [...spans].sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
    for (const sp of sortedSpans) {
      const lastRow = rows[rows.length - 1];
      if (lastRow && Math.abs(lastRow[0].y0 - sp.y0) <= 0.012) {
        lastRow.push(sp);
        lastRow.sort((a, b) => a.x0 - b.x0);
      } else {
        rows.push([sp]);
      }
    }

    for (const row of rows) {
      for (let i = 0; i < row.length; i++) {
        const sp = row[i];
        const totalWeight = Math.max(1, weightedWidth(sp.text));
        const spanW = Math.max(0.01, sp.x1 - sp.x0);
        const nextInRow = row[i + 1];
        const prevInRow = i > 0 ? row[i - 1] : null;
        const maxRightInRow = nextInRow ? nextInRow.x0 - 0.004 : 0.94;

        // B1: Explicit blank tokens (dates ____/____/20__, underscores ___, long dots ......, legacy 'PPPPPP')
        BLANK_TOKEN_RE.lastIndex = 0;
        let match: RegExpExecArray | null;
        let prevMatchEnd = 0;
        while ((match = BLANK_TOKEN_RE.exec(sp.text)) !== null) {
          const prefixFromSpan = sp.text.slice(0, match.index);
          const localPrefixStr = sp.text.slice(prevMatchEnd, match.index);
          prevMatchEnd = match.index + match[0].length;

          const prefixWeight = weightedWidth(prefixFromSpan);
          const tokenWeight = weightedWidth(match[0]);
          const hasTextBefore = localPrefixStr.trim().length > 0;
          const bx0 = clamp(sp.x0 + spanW * (prefixWeight / totalWeight) + (hasTextBefore ? 0.004 : 0));
          const rawBw = spanW * (tokenWeight / totalWeight);
          const bwLimit = Math.max(0.03, maxRightInRow - bx0);
          const bw = clamp(Math.min(rawBw, bwLimit), DATE_PATTERN_RE.test(match[0]) ? 0.13 : 0.04, 0.85);
          const isBracketCheck = match[0].startsWith('[') || match[0].startsWith('(');
          const isDateToken = DATE_PATTERN_RE.test(match[0]);

          const nearby = findNearbyText(spans, { x0: bx0, y0: sp.y0, x1: bx0 + bw, y1: sp.y1 });
          const cleanLocalPrefix = localPrefixStr.replace(/^[\s._\-P:：o]+/, '').trim();
          const leftLabel =
            cleanLocalPrefix && !/^[_\-.\s:：oP]+$/.test(cleanLocalPrefix)
              ? cleanLocalPrefix
              : prevInRow?.text.trim() || nearby.label;

          // Lift text box cleanly above printed dots/underscores so text sits ON/above dots rather than struck through or below
          const spanH = Math.max(0.012, sp.y1 - sp.y0);
          const boxH = clamp(Math.max(0.017, spanH * 1.15), 0.016, 0.024);
          const baselineLift = isBracketCheck ? 0 : isDateToken ? 0.003 : 0.0035;
          const boxY = isBracketCheck
            ? clamp((sp.y0 + sp.y1) / 2 - boxH / 2)
            : clamp(sp.y1 - boxH - baselineLift);

          allCandidates.push({
            page: pageNo,
            x_pct: round4(bx0),
            y_pct: round4(boxY),
            w_pct: round4(bw),
            h_pct: round4(boxH),
            field_type: isBracketCheck ? 'checkbox' : isDateToken ? 'date' : 'text',
            align: isBracketCheck ? 'center' : 'left',
            v_align: isBracketCheck ? 'middle' : 'bottom',
            font_size_pt: Math.round(Math.min(11.5, Math.max(9.0, sp.fontPt)) * 2) / 2,
            labelRaw: leftLabel,
            signatureContext: `${leftLabel} ${nearby.label} ${nearby.belowText}`,
            confidence: 'high',
            priority: 9,
            reason: isDateToken ? 'Date pattern blank' : `Inline blank "${match[0].slice(0, 8)}"`,
          });
        }

        // B2: Colon separator (":" OR ":-" OR Harikrishna standalone "o" OR ending with " o") with open right whitespace
        const trimmed = sp.text.trim();
        const isStandaloneColon = /^[:：o]\s*-?\s*$/.test(trimmed);
        const endsWithColon = (/[:：]\s*-?\s*$/.test(trimmed) || /\s+o$/.test(trimmed)) && trimmed.length >= 2;
        if ((isStandaloneColon && i > 0) || endsWithColon) {
          const next = row[i + 1];
          const rightBound = next ? next.x0 - 0.008 : 0.92;
          const gapStart = clamp(sp.x1 + 0.008);
          const gapW = rightBound - gapStart;

          const nextStartsBlank = next && next.x0 - sp.x1 < 0.06 && /^(?:_{3,}|\.{6,}|P{5,}|-{5,})/.test(next.text.trim());
          if (gapW >= 0.14 && !nextStartsBlank) {
            const leftLabelSpan = isStandaloneColon
              ? [...row.slice(0, i)].reverse().find((s) => s.text.trim().length >= 2 && !/^[\d.)\-:\so]+$/.test(s.text.trim()))
              : sp;
            const labelSpanText = leftLabelSpan ? leftLabelSpan.text.replace(/\s+o$/, '').trim() : '';
            const labelOk = labelSpanText.length >= 2 && !/^[\d.)\-:\so]+$/.test(labelSpanText);
            if (labelOk) {
              // Lock exact vertical center of answer box to the printed colon/question row center (zero drift)
              const labelRef = leftLabelSpan || sp;
              const labelYc = (labelRef.y0 + labelRef.y1) / 2;
              const boxH = clamp(Math.max(0.018, (labelRef.y1 - labelRef.y0) * 1.22), 0.018, 0.024);
              const boxY = clamp(labelYc - boxH / 2);
              const nearby = findNearbyText(spans, { x0: gapStart, y0: sp.y0, x1: rightBound, y1: sp.y1 });
              allCandidates.push({
                page: pageNo,
                x_pct: round4(gapStart),
                y_pct: round4(boxY),
                w_pct: round4(clamp(Math.min(gapW, 0.54), 0.12, 0.65)),
                h_pct: round4(boxH),
                field_type: 'text',
                align: 'left',
                v_align: 'middle',
                font_size_pt: Math.round(Math.min(11, Math.max(9.5, sp.fontPt)) * 2) / 2,
                labelRaw: labelSpanText,
                signatureContext: `${labelSpanText} ${nearby.belowText}`,
                confidence: 'medium',
                priority: 5,
                reason: 'Open space after colon label',
              });
            }
          }
        }
      }
    }

    // B3: Two-column Question–Answer Layout without colons (e.g. numbered "(1) / ૧. / (ક)" on left <= 0.60 with blank right column >= 0.62)
    const qaRows = rows.filter((row) => {
      const joined = row.map((s) => s.text.trim()).join(' ').trim();
      const rowMaxX = Math.max(...row.map((s) => s.x1));
      const rowMinX = Math.min(...row.map((s) => s.x0));
      const startsNumbered = /^(?:\(?(?:\d+|[\u0AE6-\u0AEF]+|[a-eA-E]|ક|ખ|ગ|ઘ|ચ|છ|જ|ઝ|s[!@#$%\^&\*f]|!P|ZP|#P|\$P)\)?[\s.)])/.test(joined);
      const hasRightColClear = !spans.some(
        (sp) => sp.x0 >= 0.61 && Math.abs((sp.y0 + sp.y1) / 2 - (row[0].y0 + row[0].y1) / 2) <= 0.014,
      );
      return startsNumbered && rowMinX < 0.25 && rowMaxX <= 0.61 && hasRightColClear;
    });
    if (qaRows.length >= 2) {
      for (let qIdx = 0; qIdx < qaRows.length; qIdx++) {
        const row = qaRows[qIdx];
        const first = row[0];
        const nextRow = qaRows[qIdx + 1];
        const maxGap = nextRow ? Math.max(0.019, nextRow[0].y0 - first.y0 - 0.004) : 0.024;
        const isMulti = maxGap >= 0.028;
        const boxH = clamp(isMulti ? Math.min(maxGap, 0.044) : Math.max(0.018, (first.y1 - first.y0) * 1.2), 0.018, 0.044);
        const boxY = isMulti ? clamp(first.y0 - 0.001) : clamp((first.y0 + first.y1) / 2 - boxH / 2);
        const labelTxt = row.map((s) => s.text.trim()).join(' ').trim();
        if (boxOverlapsAnyText(spans, { x0: 0.625, y0: boxY, x1: 0.915, y1: boxY + boxH })) continue;
        allCandidates.push({
          page: pageNo,
          x_pct: 0.625,
          y_pct: round4(boxY),
          w_pct: 0.29,
          h_pct: round4(boxH),
          field_type: 'text',
          align: 'left',
          v_align: isMulti ? 'top' : 'middle',
          multiline: isMulti,
          font_size_pt: 10.0,
          labelRaw: labelTxt,
          signatureContext: labelTxt,
          confidence: 'medium',
          priority: 4,
          reason: 'Open right column for numbered question',
        });
      }
    }

    // 4. Pass C — Offscreen Canvas Visual Scanner (vector & scanned raster underlines, empty boxes, checkboxes, photo boxes)
    if (typeof document !== 'undefined') {
      try {
        const renderScale = 900 / visW;
        const renderVp = page.getViewport({ scale: renderScale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(200, Math.round(renderVp.width));
        canvas.height = Math.max(200, Math.round(renderVp.height));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: renderVp }).promise;
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const pixelCands = scanCanvasPixelsForBlanks(imgData, pageNo, spans);
          allCandidates.push(...pixelCands);
        }
      } catch {
        // ignore if canvas rendering unavailable
      }
    }
  }

  // Drop colon-gap candidates that merely act as titles directly above an enclosed empty grid box
  const gridBoxes = allCandidates.filter((c) => c.reason === 'Enclosed empty grid box');
  const filteredCandidates = allCandidates.filter((c) => {
    if (c.reason !== 'Open space after colon label') return true;
    const hasBoxDirectlyBelow = gridBoxes.some(
      (gb) =>
        gb.page === c.page &&
        gb.y_pct >= c.y_pct + c.h_pct - 0.005 &&
        gb.y_pct - (c.y_pct + c.h_pct) <= 0.032 &&
        Math.min(gb.x_pct + gb.w_pct, c.x_pct + c.w_pct) - Math.max(gb.x_pct, c.x_pct) > 0.05,
    );
    return !hasBoxDirectlyBelow;
  });

  // Merge, filter signatures, and sort in reading order
  const sortedByPriority = [...filteredCandidates].sort((a, b) => b.priority - a.priority);
  const kept: RawCandidate[] = [];
  let skippedSignatures = 0;

  for (const cand of sortedByPriority) {
    const sigText = `${cand.labelRaw || ''} ${cand.signatureContext || ''}`.trim();
    if (sigText && SIGNATURE_RE.test(sigText)) {
      skippedSignatures++;
      continue;
    }
    if (kept.some((k) => overlaps(k, cand))) continue;
    kept.push(cand);
  }

  kept.sort((a, b) => a.page - b.page || a.y_pct - b.y_pct || a.x_pct - b.x_pct);

  // Merge split adjacent blanks on the exact same line (e.g. "PPPPPPPP PP PP" across spans)
  const mergedHoriz: RawCandidate[] = [];
  for (const cand of kept) {
    const prev = mergedHoriz[mergedHoriz.length - 1];
    if (
      prev &&
      prev.page === cand.page &&
      prev.field_type === 'text' &&
      cand.field_type === 'text' &&
      prev.reason.startsWith('Inline blank') &&
      cand.reason.startsWith('Inline blank') &&
      Math.abs(prev.y_pct - cand.y_pct) <= 0.006 &&
      cand.x_pct - (prev.x_pct + prev.w_pct) >= -0.01 &&
      cand.x_pct - (prev.x_pct + prev.w_pct) <= 0.025
    ) {
      const rightEdge = Math.max(prev.x_pct + prev.w_pct, cand.x_pct + cand.w_pct);
      prev.w_pct = round4(rightEdge - prev.x_pct);
    } else {
      mergedHoriz.push(cand);
    }
  }

  // Merge vertically stacked unlabeled continuation dotted/underline lines (e.g. multi-line address blanks)
  const mergedKept: RawCandidate[] = [];
  let prevLastRowY = 0;
  for (const cand of mergedHoriz) {
    const prev = mergedKept[mergedKept.length - 1];
    const candLabelEmpty = !cand.labelRaw.trim() || cand.labelRaw.trim() === prev?.labelRaw.trim();
    const rowGap = prev ? cand.y_pct - prevLastRowY : 1;
    if (
      prev &&
      prev.page === cand.page &&
      prev.field_type === 'text' &&
      cand.field_type === 'text' &&
      candLabelEmpty &&
      Math.abs(prev.x_pct - cand.x_pct) <= 0.08 &&
      Math.min(prev.w_pct, cand.w_pct) >= 0.14 &&
      rowGap >= 0.011 &&
      rowGap <= 0.026
    ) {
      const bottomEdge = Math.max(prev.y_pct + prev.h_pct, cand.y_pct + cand.h_pct);
      prev.x_pct = round4(Math.min(prev.x_pct, cand.x_pct));
      prev.w_pct = round4(Math.max(prev.w_pct, cand.w_pct));
      prev.h_pct = round4(bottomEdge - prev.y_pct);
      prev.v_align = 'top';
      prev.multiline = true;
      prevLastRowY = cand.y_pct;
    } else {
      mergedKept.push(cand);
      prevLastRowY = cand.y_pct;
    }
  }

  const usedKeys = new Set<string>();
  let hasPhotoBox = false;
  const detectedFields: ScannedBlankField[] = mergedKept.map((cand, idx) => {
    const meta = inferFieldMeta(cand.labelRaw, cand.field_type);
    if (meta.field_type === 'photo') hasPhotoBox = true;

    let key = meta.keyBase;
    if (usedKeys.has(key)) {
      key = `${meta.keyBase}_p${cand.page}_${idx + 1}`;
    }
    let counter = 2;
    while (usedKeys.has(key)) {
      key = `${meta.keyBase}_${counter++}`;
    }
    usedKeys.add(key);

    return {
      field_key: key,
      label_en: meta.label_en,
      label_gu: meta.label_gu,
      field_type: meta.field_type,
      section_id: meta.field_type === 'photo' ? 'attachments' : 'applicant',
      section_en: meta.field_type === 'photo' ? 'Applicant Photo' : 'Form Details',
      section_gu: meta.field_type === 'photo' ? 'અરજદારનો ફોટો' : 'ફોર્મની વિગતો',
      is_required: meta.field_type !== 'checkbox',
      font_size_pt: cand.font_size_pt,
      text_align: cand.align,
      placements: [
        {
          page: cand.page,
          x_pct: cand.x_pct,
          y_pct: cand.y_pct,
          w_pct: cand.w_pct,
          h_pct: cand.h_pct,
          font_size_pt: cand.font_size_pt,
          align: cand.align,
          v_align: cand.v_align,
          multiline: cand.multiline,
          source: 'auto',
        },
      ],
      confidence: cand.confidence,
      reason: cand.reason,
    };
  });

  return {
    pageCount,
    hasPhotoBox,
    skippedSignatures,
    detectedFields,
  };
}
