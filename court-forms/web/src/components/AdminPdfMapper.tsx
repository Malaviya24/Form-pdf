import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  CheckCircle2,
  CopyPlus,
  Crosshair,
  Eye,
  Loader2,
  MousePointerClick,
  Plus,
  Save,
  ScanSearch,
  Sparkles,
  Trash2,
  Upload,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { fillPdfOverlayInBrowser, generateRandomQaData, parsePlacements } from '../lib/pdfEngine';
import { extractPrintedPdfHints } from '../lib/pdfDotGrid';
import { scanPdfForBlanks, type ScannedBlankField } from '../lib/pdfBlankScanner';
import type { FormField, FormItem, Placement } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface Props {
  form: FormItem;
  fields: FormField[];
  pdfBytes: Uint8Array | null;
  loadingPdf: boolean;
  onChangeFields: React.Dispatch<React.SetStateAction<FormField[]>>;
  onTogglePhotoBox: (enabled: boolean) => void;
  onUploadPdfAndScan: (file: File) => Promise<void>;
  onSaveFields: () => Promise<void>;
  onPublish: (status: 'published' | 'draft') => Promise<void>;
  onStatusMessage: (msg: string) => void;
}

type DragAction =
  | { kind: 'move'; fieldIdx: number; plIdx: number; startX: number; startY: number; orig: Placement }
  | { kind: 'resize-se'; fieldIdx: number; plIdx: number; startX: number; startY: number; orig: Placement }
  | { kind: 'resize-e'; fieldIdx: number; plIdx: number; startX: number; startY: number; orig: Placement }
  | { kind: 'resize-s'; fieldIdx: number; plIdx: number; startX: number; startY: number; orig: Placement }
  | { kind: 'draw'; startXPct: number; startYPct: number; curXPct: number; curYPct: number };

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const round4 = (n: number) => Math.round(n * 10000) / 10000;

function scannedToFormFields(formId: string, scanned: ScannedBlankField[], startOrder = 0): FormField[] {
  return scanned.map((s, idx) => ({
    id: `fld-${crypto.randomUUID().slice(0, 8)}`,
    form_id: formId,
    field_key: s.field_key,
    label_en: s.label_en,
    label_gu: s.label_gu,
    field_type: s.field_type,
    section_id: s.section_id,
    section_en: s.section_en,
    section_gu: s.section_gu,
    is_required: s.is_required ? 1 : 0,
    profile_binding: s.field_type === 'photo' ? 'applicant.photo_uri' : null,
    placeholder_en: '',
    placeholder_gu: '',
    options_json: '[]',
    font_size_pt: s.font_size_pt,
    font_family: 'auto',
    text_align: s.text_align,
    line_height: 1.22,
    placements_json: JSON.stringify(s.placements),
    sort_order: startOrder + idx,
  }));
}

export function AdminPdfMapper({
  form,
  fields,
  pdfBytes,
  loadingPdf,
  onChangeFields,
  onTogglePhotoBox,
  onUploadPdfAndScan,
  onSaveFields,
  onPublish,
  onStatusMessage,
}: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(Math.max(1, form.page_count || 1));
  const [zoom, setZoom] = useState(1.15);
  const [drawMode, setDrawMode] = useState(false);
  const [previewSampleText, setPreviewSampleText] = useState(true);
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [qaTested, setQaTested] = useState(false);
  const [qaPreviewUrl, setQaPreviewUrl] = useState<string | null>(null);

  const [selectedFieldIdx, setSelectedFieldIdx] = useState(0);
  const [selectedPlacementIdx, setSelectedPlacementIdx] = useState(0);
  const [dragState, setDragState] = useState<DragAction | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectedFieldIdx(0);
    setSelectedPlacementIdx(0);
    setCurrentPage(1);
    setQaTested(false);
    setQaPreviewUrl(null);
  }, [form.id]);

  // Render current PDF page onto stage canvas
  useEffect(() => {
    if (!pdfBytes || !canvasRef.current) return;
    let cancelled = false;
    (async () => {
      try {
        const doc = await pdfjsLib.getDocument({ data: pdfBytes.slice() }).promise;
        if (cancelled) return;
        setTotalPages(doc.numPages);
        const safePage = Math.min(Math.max(1, currentPage), doc.numPages);
        if (safePage !== currentPage) setCurrentPage(safePage);
        const page = await doc.getPage(safePage);
        const viewport = page.getViewport({ scale: zoom * 1.2 });
        if (cancelled || !canvasRef.current) return;
        const canvas = canvasRef.current;
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
      } catch {
        // ignore transient render cancel
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pdfBytes, currentPage, zoom]);

  const samplePreviewMap = useMemo(() => generateRandomQaData(fields), [fields]);

  const safeFieldIdx = fields.length ? Math.min(selectedFieldIdx, fields.length - 1) : -1;
  const activeField = safeFieldIdx >= 0 ? fields[safeFieldIdx] : null;
  const activePlacements = useMemo(() => (activeField ? parsePlacements(activeField) : []), [activeField]);
  const safePlIdx = activePlacements.length ? Math.min(selectedPlacementIdx, activePlacements.length - 1) : -1;
  const activePlacement = safePlIdx >= 0 ? activePlacements[safePlIdx] : null;

  const updateField = (idx: number, patch: Partial<FormField>) => {
    onChangeFields((prev) => prev.map((f, i) => (i === idx ? { ...f, ...patch } : f)));
    setQaTested(false);
  };

  const updatePlacement = (fieldIdx: number, plIdx: number, patch: Partial<Placement>) => {
    onChangeFields((prev) =>
      prev.map((f, i) => {
        if (i !== fieldIdx) return f;
        const list = parsePlacements(f);
        const next = list.map((p, pi) => (pi === plIdx ? { ...p, ...patch } : p));
        return {
          ...f,
          text_align: patch.align ?? f.text_align,
          font_size_pt: patch.font_size_pt ?? f.font_size_pt,
          placements_json: JSON.stringify(next),
        };
      }),
    );
    setQaTested(false);
  };

  const addNewBlankField = (rect: { page: number; x_pct: number; y_pct: number; w_pct: number; h_pct: number }) => {
    const existingKeys = new Set(fields.map((f) => f.field_key));
    let n = fields.length + 1;
    let key = `blank_p${rect.page}_${n}`;
    while (existingKeys.has(key)) {
      n++;
      key = `blank_p${rect.page}_${n}`;
    }
    const isTall = rect.h_pct > 0.045;
    const isTinySquare = rect.w_pct <= 0.04 && rect.h_pct <= 0.035 && Math.abs(rect.w_pct - rect.h_pct * 1.4) < 0.02;

    const newField: FormField = {
      id: `fld-${crypto.randomUUID().slice(0, 8)}`,
      form_id: form.id,
      field_key: key,
      label_en: `Blank Field ${n}`,
      label_gu: `ખાલી જગ્યા ${n}`,
      field_type: isTinySquare ? 'checkbox' : 'text',
      section_id: 'applicant',
      section_en: 'Form Details',
      section_gu: 'ફોર્મની વિગતો',
      is_required: 1,
      profile_binding: null,
      placeholder_en: '',
      placeholder_gu: '',
      options_json: '[]',
      font_size_pt: 11,
      font_family: 'auto',
      text_align: isTinySquare ? 'center' : 'left',
      line_height: 1.22,
      placements_json: JSON.stringify([
        {
          page: rect.page,
          x_pct: round4(rect.x_pct),
          y_pct: round4(rect.y_pct),
          w_pct: round4(rect.w_pct),
          h_pct: round4(rect.h_pct),
          font_size_pt: 11,
          align: isTinySquare ? 'center' : 'left',
          v_align: isTall ? 'top' : 'middle',
          multiline: isTall,
          source: 'manual',
        } satisfies Placement,
      ]),
      sort_order: fields.length,
    };

    const nextIdx = fields.length;
    onChangeFields((prev) => [...prev, newField]);
    setSelectedFieldIdx(nextIdx);
    setSelectedPlacementIdx(0);
    setQaTested(false);
    setDrawMode(false);
    onStatusMessage(`Added manual blank "${newField.label_gu}" on Page ${rect.page}.`);
  };

  const addMirrorPlacementToActive = () => {
    if (!activeField || safeFieldIdx < 0) return;
    const list = parsePlacements(activeField);
    const mirror: Placement = {
      page: currentPage,
      x_pct: 0.2,
      y_pct: 0.25,
      w_pct: list[0]?.w_pct ?? 0.3,
      h_pct: list[0]?.h_pct ?? 0.025,
      font_size_pt: activeField.font_size_pt || 11,
      align: activeField.text_align || 'left',
      v_align: 'middle',
      source: 'manual',
    };
    const next = [...list, mirror];
    updateField(safeFieldIdx, { placements_json: JSON.stringify(next) });
    setSelectedPlacementIdx(next.length - 1);
    onStatusMessage(`Added mirrored blank box on Page ${currentPage} for "${activeField.label_gu}".`);
  };

  const removeField = (idx: number) => {
    const removed = fields[idx];
    onChangeFields((prev) => prev.filter((_, i) => i !== idx));
    setSelectedFieldIdx((prev) => Math.max(0, prev >= idx ? prev - 1 : prev));
    setSelectedPlacementIdx(0);
    setQaTested(false);
    if (removed) onStatusMessage(`Removed blank "${removed.label_gu || removed.field_key}".`);
  };

  const removePlacement = (fieldIdx: number, plIdx: number) => {
    const fld = fields[fieldIdx];
    if (!fld) return;
    const list = parsePlacements(fld);
    if (list.length <= 1) {
      removeField(fieldIdx);
      return;
    }
    const next = list.filter((_, i) => i !== plIdx);
    updateField(fieldIdx, { placements_json: JSON.stringify(next) });
    setSelectedPlacementIdx(0);
    onStatusMessage(`Removed box #${plIdx + 1} from "${fld.label_gu}".`);
  };

  const runAutoScan = async (mode: 'replace' | 'merge') => {
    if (!pdfBytes) {
      onStatusMessage('Upload a blank PDF first to scan blanks.');
      return;
    }
    setScanning(true);
    try {
      const scan = await scanPdfForBlanks(pdfBytes);
      setTotalPages(scan.pageCount);
      if (scan.hasPhotoBox) onTogglePhotoBox(true);

      if (mode === 'replace' || fields.length === 0) {
        const mapped = scannedToFormFields(form.id, scan.detectedFields, 0);
        onChangeFields(mapped);
        setSelectedFieldIdx(0);
        setSelectedPlacementIdx(0);
        onStatusMessage(
          `Auto-scan complete (${scan.pageCount} pages): found ${mapped.length} blanks` +
            (scan.skippedSignatures ? `, skipped ${scan.skippedSignatures} signature spot(s)` : '') +
            '. Add missed blanks or remove any unneeded box below.',
        );
      } else {
        // Merge only non-overlapping new blanks
        const existingPlacements = fields.flatMap((f) => parsePlacements(f));
        const novel = scan.detectedFields.filter((cand) => {
          const cp = cand.placements[0];
          if (!cp) return false;
          return !existingPlacements.some(
            (ep) =>
              ep.page === cp.page &&
              Math.abs(ep.x_pct - cp.x_pct) < 0.05 &&
              Math.abs(ep.y_pct - cp.y_pct) < 0.025,
          );
        });
        const existingKeys = new Set(fields.map((f) => f.field_key));
        const deduped = novel.map((s) => {
          let k = s.field_key;
          let i = 2;
          while (existingKeys.has(k)) k = `${s.field_key}_${i++}`;
          existingKeys.add(k);
          return { ...s, field_key: k };
        });
        const appended = scannedToFormFields(form.id, deduped, fields.length);
        onChangeFields((prev) => [...prev, ...appended]);
        onStatusMessage(`Scan added ${appended.length} new blank(s) while keeping your existing ${fields.length} fields.`);
      }
      setQaTested(false);
    } catch (err) {
      onStatusMessage(`PDF scan failed: ${(err as Error).message}`);
    } finally {
      setScanning(false);
    }
  };

  // Pointer drag/resize/draw handlers over the PDF canvas
  useEffect(() => {
    if (!dragState) return;
    const onMove = (ev: PointerEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      if (dragState.kind === 'draw') {
        setDragState({
          ...dragState,
          curXPct: clamp((ev.clientX - rect.left) / rect.width, 0, 1),
          curYPct: clamp((ev.clientY - rect.top) / rect.height, 0, 1),
        });
        return;
      }

      const dx = (ev.clientX - dragState.startX) / rect.width;
      const dy = (ev.clientY - dragState.startY) / rect.height;
      const o = dragState.orig;

      if (dragState.kind === 'move') {
        updatePlacement(dragState.fieldIdx, dragState.plIdx, {
          x_pct: round4(clamp(o.x_pct + dx, 0, 1 - o.w_pct)),
          y_pct: round4(clamp(o.y_pct + dy, 0, 1 - o.h_pct)),
        });
      } else if (dragState.kind === 'resize-se') {
        updatePlacement(dragState.fieldIdx, dragState.plIdx, {
          w_pct: round4(clamp(o.w_pct + dx, 0.018, 1 - o.x_pct)),
          h_pct: round4(clamp(o.h_pct + dy, 0.012, 1 - o.y_pct)),
        });
      } else if (dragState.kind === 'resize-e') {
        updatePlacement(dragState.fieldIdx, dragState.plIdx, {
          w_pct: round4(clamp(o.w_pct + dx, 0.018, 1 - o.x_pct)),
        });
      } else if (dragState.kind === 'resize-s') {
        updatePlacement(dragState.fieldIdx, dragState.plIdx, {
          h_pct: round4(clamp(o.h_pct + dy, 0.012, 1 - o.y_pct)),
        });
      }
    };

    const onUp = () => {
      if (dragState.kind === 'draw') {
        const x0 = Math.min(dragState.startXPct, dragState.curXPct);
        const y0 = Math.min(dragState.startYPct, dragState.curYPct);
        const w = Math.abs(dragState.curXPct - dragState.startXPct);
        const h = Math.abs(dragState.curYPct - dragState.startYPct);
        // If clicked without big drag, create comfortable default blank box; else use drawn rect
        addNewBlankField({
          page: currentPage,
          x_pct: x0,
          y_pct: y0,
          w_pct: w >= 0.02 ? w : 0.28,
          h_pct: h >= 0.014 ? h : 0.026,
        });
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragState, currentPage, fields]);

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drawMode || !stageRef.current) return;
    if ((e.target as HTMLElement).dataset.overlayControl === 'true') return;
    e.preventDefault();
    const rect = stageRef.current.getBoundingClientRect();
    const xPct = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    const yPct = clamp((e.clientY - rect.top) / rect.height, 0, 1);
    setDragState({ kind: 'draw', startXPct: xPct, startYPct: yPct, curXPct: xPct, curYPct: yPct });
  };

  const handleQaFillPreview = async () => {
    if (!pdfBytes) {
      onStatusMessage('Upload a blank PDF first to run QA preview.');
      return;
    }
    try {
      const qaVals = generateRandomQaData(fields);
      const hints = await extractPrintedPdfHints(pdfBytes, fields);
      const { pdfBytes: outBytes } = await fillPdfOverlayInBrowser({
        blankPdfBytes: pdfBytes,
        fields,
        values: qaVals,
        hasPhotoBox: form.has_photo_box === 1,
        printedDotLines: hints.dotLines,
        printedDateSkeletons: hints.dateSkeletons,
      });
      if (qaPreviewUrl) URL.revokeObjectURL(qaPreviewUrl);
      const url = URL.createObjectURL(new Blob([outBytes as unknown as BlobPart], { type: 'application/pdf' }));
      setQaPreviewUrl(url);
      window.open(url, '_blank');
      setQaTested(true);
      onStatusMessage('Generated real filled QA PDF using exact horizontal & vertical blank engine! Ready to Release/Publish.');
    } catch (err) {
      onStatusMessage(`QA preview error: ${(err as Error).message}`);
    }
  };

  const pageOverlayItems = useMemo(() => {
    const items: Array<{ field: FormField; fieldIdx: number; pl: Placement; plIdx: number }> = [];
    fields.forEach((field, fieldIdx) => {
      parsePlacements(field).forEach((pl, plIdx) => {
        if ((pl.page || 1) === currentPage) {
          items.push({ field, fieldIdx, pl, plIdx });
        }
      });
    });
    return items;
  }, [fields, currentPage]);

  return (
    <div className="space-y-4">
      {/* Top Action Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-orange">
            Visual Blank Detector & Coordinate Studio
          </span>
          <h3 className="text-base sm:text-lg font-extrabold text-brand-blue flex flex-wrap items-center gap-2">
            {form.title_gu || form.title_en}
            <span className="text-xs font-semibold text-slate-500">({form.title_en})</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                form.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'
              }`}
            >
              {form.status === 'published' ? 'Published to Users' : 'Draft'}
            </span>
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 rounded-xl bg-orange-50 border border-orange-300 px-3 py-2 text-xs font-bold text-brand-orange hover:bg-orange-100 cursor-pointer">
            <Upload className="w-3.5 h-3.5" /> Upload PDF & Auto-Scan
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) await onUploadPdfAndScan(file);
              }}
            />
          </label>

          <button
            type="button"
            disabled={scanning || !pdfBytes}
            onClick={() => runAutoScan(fields.length === 0 ? 'replace' : 'merge')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50 cursor-pointer"
          >
            {scanning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ScanSearch className="w-3.5 h-3.5" />}
            {fields.length === 0 ? 'Auto-Scan Blanks' : 'Find Missed Blanks'}
          </button>

          {fields.length > 0 && pdfBytes && (
            <button
              type="button"
              disabled={scanning}
              onClick={() => {
                if (window.confirm('Replace all current blank fields with a fresh full-PDF scan?')) {
                  runAutoScan('replace');
                }
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" /> Re-Scan All
            </button>
          )}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Interactive PDF Canvas + Overlay Boxes */}
        <div className="lg:col-span-7 xl:col-span-8 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 space-y-3 shadow-xs">
          {/* Canvas Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setDrawMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-bold cursor-pointer transition ${
                  drawMode
                    ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-300'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100'
                }`}
              >
                {drawMode ? <Crosshair className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                {drawMode ? 'Drag on PDF to Draw Blank (Esc / Click Cancel)' : '+ Add / Draw Blank Box'}
              </button>

              <button
                type="button"
                onClick={() => setPreviewSampleText((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 font-semibold border cursor-pointer ${
                  previewSampleText
                    ? 'bg-blue-50 text-brand-blue border-blue-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" /> {previewSampleText ? 'Live Text On' : 'Boxes Only'}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.15).toFixed(2))))}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="text-[11px] font-bold text-slate-600 w-11 text-center">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>

              <div className="h-4 w-px bg-slate-200 mx-1" />

              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 border border-slate-200 rounded-lg font-semibold disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              <span className="font-bold text-slate-700 px-1">
                Page {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 border border-slate-200 rounded-lg font-semibold disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <MousePointerClick className="w-3.5 h-3.5 text-brand-blue shrink-0" />
            {drawMode
              ? 'Click & drag anywhere on the PDF below to draw a blank box where users can type.'
              : 'Drag any box to reposition horizontally/vertically, drag its bottom-right handle to resize, or click × to remove.'}
          </p>

          {/* Interactive PDF Stage */}
          <div className="overflow-auto max-h-[740px] border border-slate-300 rounded-xl bg-slate-200/70 p-3 flex justify-center">
            {loadingPdf ? (
              <div className="py-24 text-center text-slate-500 text-xs font-semibold flex items-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-brand-blue" /> Loading PDF pages...
              </div>
            ) : !pdfBytes ? (
              <div className="py-24 px-6 text-center space-y-3 max-w-sm">
                <Upload className="w-10 h-10 text-brand-orange mx-auto" />
                <p className="text-sm font-bold text-slate-700">No Blank PDF Uploaded Yet</p>
                <p className="text-xs text-slate-500">
                  Click <strong>Upload PDF & Auto-Scan</strong> above to scan all blank lines, checkboxes & photo boxes automatically.
                </p>
              </div>
            ) : (
              <div
                ref={stageRef}
                onPointerDown={handleStagePointerDown}
                className={`relative inline-block shadow-lg bg-white select-none ${drawMode ? 'cursor-crosshair' : ''}`}
                style={{ touchAction: drawMode ? 'none' : 'pan-x pan-y' }}
              >
                <canvas ref={canvasRef} className="block" />

                {/* Interactive Overlay Blank Boxes */}
                {pageOverlayItems.map(({ field, fieldIdx, pl, plIdx }) => {
                  const isSelected = fieldIdx === safeFieldIdx && plIdx === safePlIdx;
                  const sampleVal =
                    field.field_type === 'checkbox'
                      ? '✓'
                      : field.field_type === 'photo'
                        ? 'PHOTO'
                        : samplePreviewMap[field.field_key] || field.label_gu;

                  const alignClass =
                    (pl.align || field.text_align) === 'center'
                      ? 'justify-center text-center'
                      : (pl.align || field.text_align) === 'right'
                        ? 'justify-end text-right'
                        : 'justify-start text-left';

                  const vAlignClass =
                    pl.v_align === 'top' || (pl.v_align !== 'middle' && pl.v_align !== 'bottom' && pl.multiline)
                      ? 'items-start pt-0.5'
                      : pl.v_align === 'bottom'
                        ? 'items-end pb-0.5'
                        : 'items-center';

                  return (
                    <div
                      key={`${field.id}-${plIdx}`}
                      onPointerDown={(e) => {
                        if (drawMode) return;
                        e.stopPropagation();
                        setSelectedFieldIdx(fieldIdx);
                        setSelectedPlacementIdx(plIdx);
                        setDragState({
                          kind: 'move',
                          fieldIdx,
                          plIdx,
                          startX: e.clientX,
                          startY: e.clientY,
                          orig: { ...pl },
                        });
                      }}
                      style={{
                        left: `${pl.x_pct * 100}%`,
                        top: `${pl.y_pct * 100}%`,
                        width: `${pl.w_pct * 100}%`,
                        height: `${pl.h_pct * 100}%`,
                        touchAction: 'none',
                      }}
                      className={`absolute rounded-[3px] transition-shadow group ${
                        drawMode ? 'pointer-events-none opacity-65' : 'cursor-move'
                      } ${
                        isSelected
                          ? 'border-2 border-brand-orange bg-orange-400/20 ring-2 ring-orange-300/60 z-20'
                          : 'border border-blue-600/80 bg-blue-500/12 hover:bg-blue-500/20 z-10'
                      }`}
                    >
                      {/* Floating Label Tag on Selected/Hover */}
                      <span
                        className={`absolute -top-4 left-0 whitespace-nowrap rounded px-1 py-0 text-[9px] font-bold leading-tight pointer-events-none ${
                          isSelected ? 'bg-brand-orange text-white' : 'bg-brand-blue/85 text-white opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {field.label_gu || field.field_key}
                      </span>

                      {/* Sample Text Alignment Preview inside Box */}
                      {previewSampleText && (
                        <div
                          className={`w-full h-full px-1 flex overflow-hidden pointer-events-none text-slate-900 font-semibold leading-tight ${alignClass} ${vAlignClass}`}
                          style={{ fontSize: `${Math.max(8, Math.min(13, (pl.font_size_pt || field.font_size_pt || 10.5) * 0.85 * zoom))}px` }}
                        >
                          <span className="truncate">{sampleVal}</span>
                        </div>
                      )}

                      {/* Direct Remove & Resize Controls on Selected Box */}
                      {isSelected && !drawMode && (
                        <>
                          <button
                            type="button"
                            data-overlay-control="true"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              removePlacement(fieldIdx, plIdx);
                            }}
                            title="Remove this blank box"
                            className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-red-600 text-white text-[11px] font-bold flex items-center justify-center shadow hover:bg-red-700 cursor-pointer z-30"
                          >
                            ×
                          </button>
                          {/* Right horizontal resize handle */}
                          <div
                            data-overlay-control="true"
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              setDragState({ kind: 'resize-e', fieldIdx, plIdx, startX: e.clientX, startY: e.clientY, orig: { ...pl } });
                            }}
                            title="Resize width"
                            className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-4 rounded-sm bg-brand-orange border border-white cursor-ew-resize z-30"
                          />
                          {/* Bottom vertical resize handle */}
                          <div
                            data-overlay-control="true"
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              setDragState({ kind: 'resize-s', fieldIdx, plIdx, startX: e.clientX, startY: e.clientY, orig: { ...pl } });
                            }}
                            title="Resize height"
                            className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-4 h-2.5 rounded-sm bg-brand-orange border border-white cursor-ns-resize z-30"
                          />
                          {/* Bottom-right corner resize handle */}
                          <div
                            data-overlay-control="true"
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              setDragState({ kind: 'resize-se', fieldIdx, plIdx, startX: e.clientX, startY: e.clientY, orig: { ...pl } });
                            }}
                            title="Resize width & height"
                            className="absolute -right-1.5 -bottom-1.5 w-3.5 h-3.5 rounded-sm bg-brand-blue border-2 border-white shadow cursor-nwse-resize z-30"
                          />
                        </>
                      )}
                    </div>
                  );
                })}

                {/* Active Draw Preview Rectangle */}
                {dragState?.kind === 'draw' && (
                  <div
                    style={{
                      left: `${Math.min(dragState.startXPct, dragState.curXPct) * 100}%`,
                      top: `${Math.min(dragState.startYPct, dragState.curYPct) * 100}%`,
                      width: `${Math.abs(dragState.curXPct - dragState.startXPct) * 100}%`,
                      height: `${Math.abs(dragState.curYPct - dragState.startYPct) * 100}%`,
                    }}
                    className="absolute border-2 border-dashed border-emerald-600 bg-emerald-400/25 pointer-events-none z-30"
                  />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Detected Blanks List + Properties + QA & Release */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-4">
          {/* Blank Fields List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-600">
                Detected / Mapped Blanks ({fields.length})
              </h4>
              <button
                type="button"
                onClick={() => addNewBlankField({ page: currentPage, x_pct: 0.22, y_pct: 0.2, w_pct: 0.32, h_pct: 0.025 })}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                <Plus className="w-3 h-3" /> Add Blank
              </button>
            </div>

            {fields.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                No blanks mapped yet. Click <strong>Auto-Scan Blanks</strong> or <strong>+ Add / Draw Blank Box</strong>.
              </div>
            ) : (
              <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
                {fields.map((fld, idx) => {
                  const pls = parsePlacements(fld);
                  const firstPage = pls[0]?.page || 1;
                  const active = idx === safeFieldIdx;
                  return (
                    <div
                      key={fld.id}
                      onClick={() => {
                        setSelectedFieldIdx(idx);
                        setSelectedPlacementIdx(0);
                        if (firstPage && firstPage !== currentPage) setCurrentPage(firstPage);
                      }}
                      className={`px-3 py-2 text-xs flex items-center justify-between gap-2 cursor-pointer ${
                        active ? 'bg-orange-50 text-brand-blue font-bold' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate">
                          {idx + 1}. {fld.label_gu || fld.label_en}
                        </p>
                        <p className="text-[10px] text-slate-500 font-normal truncate">
                          P{firstPage} • {fld.field_type} • {pls.length} box{pls.length > 1 ? 'es' : ''} • {fld.field_key}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeField(idx);
                        }}
                        title="Remove this blank field"
                        className="p-1 rounded-md text-red-500 hover:bg-red-50 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected Blank Editor */}
          {activeField && activePlacement && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs text-xs">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-brand-blue">Edit Selected Blank</h4>
                <button
                  type="button"
                  onClick={addMirrorPlacementToActive}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  <CopyPlus className="w-3.5 h-3.5" /> Mirror on Page {currentPage}
                </button>
              </div>

              {activePlacements.length > 1 && (
                <div className="flex flex-wrap gap-1">
                  {activePlacements.map((p, pi) => (
                    <button
                      key={pi}
                      type="button"
                      onClick={() => {
                        setSelectedPlacementIdx(pi);
                        setCurrentPage(p.page || 1);
                      }}
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold cursor-pointer ${
                        pi === safePlIdx ? 'bg-brand-orange text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Box #{pi + 1} (P{p.page || 1})
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label>
                  <span className="font-bold text-slate-600 block mb-0.5">Gujarati Label</span>
                  <input
                    value={activeField.label_gu}
                    onChange={(e) => updateField(safeFieldIdx, { label_gu: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                </label>
                <label>
                  <span className="font-bold text-slate-600 block mb-0.5">English Label</span>
                  <input
                    value={activeField.label_en}
                    onChange={(e) => updateField(safeFieldIdx, { label_en: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5"
                  />
                </label>
                <label>
                  <span className="font-bold text-slate-600 block mb-0.5">Field Key (unique)</span>
                  <input
                    value={activeField.field_key}
                    onChange={(e) =>
                      updateField(safeFieldIdx, {
                        field_key: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '_'),
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-[11px]"
                  />
                </label>
                <label>
                  <span className="font-bold text-slate-600 block mb-0.5">Input Type</span>
                  <select
                    value={activeField.field_type}
                    onChange={(e) => {
                      const nextType = e.target.value as FormField['field_type'];
                      if (nextType === 'photo') onTogglePhotoBox(true);
                      updateField(safeFieldIdx, { field_type: nextType });
                    }}
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 bg-white"
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="date">Date</option>
                    <option value="phone">Phone / Mobile</option>
                    <option value="checkbox">Checkbox (✓)</option>
                    <option value="dropdown">Dropdown</option>
                    <option value="photo">Passport Photo Box</option>
                  </select>
                </label>
              </div>

              {/* Horizontal & Vertical Alignment Controls */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="font-bold text-slate-600 block mb-1">Horizontal Align</span>
                  <div className="grid grid-cols-3 gap-1">
                    {(['left', 'center', 'right'] as const).map((a) => {
                      const cur = activePlacement.align || activeField.text_align || 'left';
                      return (
                        <button
                          key={a}
                          type="button"
                          onClick={() => updatePlacement(safeFieldIdx, safePlIdx, { align: a })}
                          className={`py-1 rounded-md border flex items-center justify-center cursor-pointer ${
                            cur === a ? 'bg-brand-blue text-white border-brand-blue' : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                          title={`Align ${a}`}
                        >
                          {a === 'left' ? <AlignLeft className="w-3.5 h-3.5" /> : a === 'center' ? <AlignCenter className="w-3.5 h-3.5" /> : <AlignRight className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="font-bold text-slate-600 block mb-1">Vertical Align</span>
                  <select
                    value={activePlacement.v_align || 'auto'}
                    onChange={(e) => updatePlacement(safeFieldIdx, safePlIdx, { v_align: e.target.value as Placement['v_align'] })}
                    className="w-full rounded-md border border-slate-300 px-2 py-1 bg-white text-[11px] font-semibold"
                  >
                    <option value="auto">Auto (APK Exact)</option>
                    <option value="middle">Middle (Center)</option>
                    <option value="top">Top (Multi-line)</option>
                    <option value="bottom">Bottom (Underline)</option>
                  </select>
                </div>
              </div>

              {/* Geometry Fine Tuning */}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 bg-slate-50 p-2 rounded-xl border border-slate-200 text-[11px]">
                <label>
                  <span className="font-bold text-slate-500 block">X %</span>
                  <input
                    type="number"
                    step="0.005"
                    value={activePlacement.x_pct}
                    onChange={(e) => updatePlacement(safeFieldIdx, safePlIdx, { x_pct: clamp(Number(e.target.value), 0, 0.98) })}
                    className="w-full rounded border border-slate-300 bg-white px-1.5 py-1"
                  />
                </label>
                <label>
                  <span className="font-bold text-slate-500 block">Y %</span>
                  <input
                    type="number"
                    step="0.005"
                    value={activePlacement.y_pct}
                    onChange={(e) => updatePlacement(safeFieldIdx, safePlIdx, { y_pct: clamp(Number(e.target.value), 0, 0.98) })}
                    className="w-full rounded border border-slate-300 bg-white px-1.5 py-1"
                  />
                </label>
                <label>
                  <span className="font-bold text-slate-500 block">Width %</span>
                  <input
                    type="number"
                    step="0.005"
                    value={activePlacement.w_pct}
                    onChange={(e) => updatePlacement(safeFieldIdx, safePlIdx, { w_pct: clamp(Number(e.target.value), 0.01, 1) })}
                    className="w-full rounded border border-slate-300 bg-white px-1.5 py-1"
                  />
                </label>
                <label>
                  <span className="font-bold text-slate-500 block">Height %</span>
                  <input
                    type="number"
                    step="0.005"
                    value={activePlacement.h_pct}
                    onChange={(e) => updatePlacement(safeFieldIdx, safePlIdx, { h_pct: clamp(Number(e.target.value), 0.01, 0.5) })}
                    className="w-full rounded border border-slate-300 bg-white px-1.5 py-1"
                  />
                </label>
                <label>
                  <span className="font-bold text-slate-500 block">Font pt</span>
                  <input
                    type="number"
                    step="0.5"
                    value={activePlacement.font_size_pt ?? activeField.font_size_pt ?? 11}
                    onChange={(e) => updatePlacement(safeFieldIdx, safePlIdx, { font_size_pt: clamp(Number(e.target.value), 6.5, 24) })}
                    className="w-full rounded border border-slate-300 bg-white px-1.5 py-1"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(activePlacement.multiline)}
                    onChange={(e) => updatePlacement(safeFieldIdx, safePlIdx, { multiline: e.target.checked })}
                  />
                  Multi-line box
                </label>
                <label className="inline-flex items-center gap-1.5 font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={activeField.is_required === 1}
                    onChange={(e) => updateField(safeFieldIdx, { is_required: e.target.checked ? 1 : 0 })}
                  />
                  Required field
                </label>
              </div>
            </div>
          )}

          {/* Save, QA Test & Release to Users */}
          <div className="rounded-2xl border border-[#ffad7a] bg-orange-50/40 p-4 space-y-2.5 shadow-xs">
            <p className="text-[11px] font-bold text-slate-700">
              Workflow: 1. Scan / Edit Blanks → 2. Save → 3. Test PDF (QA) → 4. Release to Users
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);
                  try {
                    await onSaveFields();
                  } finally {
                    setSaving(false);
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-blue px-3 py-2.5 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-50 cursor-pointer"
              >
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                Save All Blanks ({fields.length})
              </button>

              <button
                type="button"
                disabled={!pdfBytes}
                onClick={handleQaFillPreview}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-orange px-3 py-2.5 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-40 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" /> Test Generate PDF
              </button>
            </div>

            {form.status !== 'published' ? (
              <button
                type="button"
                disabled={(!qaTested && fields.length === 0) || !pdfBytes}
                onClick={() => onPublish('published')}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-green-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-45 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                {qaTested ? 'Release / Publish Form to All Users' : 'Save & Run QA Test (or Publish with Blanks)'}
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onPublish('published')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-green-600 px-3 py-2 text-xs font-bold text-white cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Live for Users
                </button>
                <button
                  type="button"
                  onClick={() => onPublish('draft')}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Move to Draft
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
