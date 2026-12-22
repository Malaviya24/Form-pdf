import { useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Code2,
  ExternalLink,
  Eye,
  FileText,
  FileUp,
  History,
  ListChecks,
  Loader2,
  Plus,
  Rocket,
  RotateCcw,
  Save,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DEFAULT_STARTER_TEMPLATE_HTML,
  auditDynamicFormDraft,
  buildSyntheticTestCases,
  renderDynamicFormHtml,
} from '../../shared/dynamicFormEngine.js';
import { HtmlA4Preview } from './HtmlA4Preview';
import { apiUrl, fetchWithTimeout, toUserFriendlyError } from '../lib/api';
import type { Category } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface StudioField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'date' | 'tel' | 'number' | 'select' | 'photo_upload';
  required?: boolean;
  example?: string;
  options?: string[];
  optionsSource?: 'gujarat_districts' | 'gujarat_talukas';
  dependsOn?: string;
  maxFiles?: number;
  maxFileMb?: number;
  maxTotalMb?: number;
  extraGroup?: string;
  extraGroupLabel?: string;
  showWhen?: { field: string; equals?: string };
}

interface StudioFormListItem {
  id: string;
  slug: string;
  category_id: string;
  category_name_gu: string;
  title_en: string;
  title_gu: string;
  official_form_code: string;
  current_version: number;
  page_count: number;
  status: string;
  source_pdf_r2_key: string;
  updated_at: string;
}

interface StudioVersion {
  id: string;
  version: number;
  status_at_snapshot: string;
  typo_notes: string;
  created_by_admin_id: string;
  created_at: string;
}

interface ReviewChecks {
  empty_ok?: boolean;
  normal_ok?: boolean;
  long_ok?: boolean;
  verbatim_ok?: boolean;
  page_count_ok?: boolean;
  no_sample_data_ok?: boolean;
  source_page_count?: number;
  page_count_measured?: number;
}

interface Props {
  adminApiPrefix: string;
  authHeaders: () => HeadersInit;
  categories: Category[];
  onRefreshGlobal: () => Promise<void>;
}

const DEFAULT_STARTER_SCHEMA: StudioField[] = [
  { id: 'name', label: 'અરજદારનું નામ', type: 'text', required: true, example: 'દા.ત. પટેલ રમેશભાઈ મગનભાઈ' },
  { id: 'mobile', label: 'મોબાઇલ નંબર', type: 'tel', required: true, example: 'દા.ત. 9876543210' },
  { id: 'current_address', label: 'સરનામું', type: 'textarea', required: true, example: 'દા.ત. પાલી, તા. ગળતેશ્વર, જિ. ખેડા' },
  { id: 'date', label: 'તારીખ', type: 'date', required: false },
];

const CHECK_LABELS: Array<{ key: keyof ReviewChecks; label: string }> = [
  { key: 'empty_ok', label: 'Empty test PDF checked (clean dotted blanks, no dashes/undefined)' },
  { key: 'normal_ok', label: 'Normal test PDF checked (Gujarati formatting & alignment clean)' },
  { key: 'long_ok', label: 'Very Long test PDF checked (no clipping or extra spillover pages)' },
  { key: 'verbatim_ok', label: 'Official printed Gujarati text & flagged typos verified verbatim' },
  { key: 'page_count_ok', label: 'Page count matches the uploaded source PDF' },
  { key: 'no_sample_data_ok', label: 'Zero personal sample values, phone numbers, or watermarks left' },
];

function SourcePdfCanvasViewer({ pdfBytes }: { pdfBytes: Uint8Array | null }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    const box = containerRef.current;
    if (!box) return;
    box.innerHTML = '';
    if (!pdfBytes || pdfBytes.byteLength === 0) return;
    let cancelled = false;
    setRendering(true);
    (async () => {
      try {
        const doc = await pdfjsLib.getDocument({ data: pdfBytes.slice() }).promise;
        for (let p = 1; p <= doc.numPages; p += 1) {
          if (cancelled) break;
          const page = await doc.getPage(p);
          const vp = page.getViewport({ scale: 1.15 });
          const card = document.createElement('div');
          card.className = 'mb-3 rounded-lg border border-slate-300 bg-white overflow-hidden shadow-xs';
          const hdr = document.createElement('div');
          hdr.className = 'px-3 py-1 bg-slate-100 border-b border-slate-200 text-[11px] font-bold text-slate-600';
          hdr.textContent = `Source Page ${p} / ${doc.numPages}`;
          const canvas = document.createElement('canvas');
          canvas.width = vp.width;
          canvas.height = vp.height;
          canvas.className = 'w-full h-auto block';
          card.appendChild(hdr);
          card.appendChild(canvas);
          box.appendChild(card);
          const ctx = canvas.getContext('2d');
          if (ctx) await page.render({ canvasContext: ctx, viewport: vp }).promise;
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pdfBytes]);

  if (!pdfBytes) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs text-slate-500">
        No source PDF uploaded yet. Upload a reference PDF in Step 1 to compare side-by-side here.
      </div>
    );
  }
  return (
    <div>
      {rendering && (
        <p className="text-xs font-semibold text-brand-blue mb-2 flex items-center gap-1.5">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Rendering source PDF pages...
        </p>
      )}
      <div ref={containerRef} className="max-h-[760px] overflow-y-auto pr-1" />
    </div>
  );
}

export function AdminFormStudio({ adminApiPrefix, authHeaders, categories, onRefreshGlobal }: Props) {
  const [studioForms, setStudioForms] = useState<StudioFormListItem[]>([]);
  const [aiStatus, setAiStatus] = useState<{ ai_configured: boolean; model: string | null }>({
    ai_configured: false,
    model: null,
  });
  const [loadingList, setLoadingList] = useState(false);
  const [banner, setBanner] = useState('');
  const [error, setError] = useState('');

  // Create form modal/drawer
  const [showCreate, setShowCreate] = useState(false);
  const [createTitleGu, setCreateTitleGu] = useState('');
  const [createTitleEn, setCreateTitleEn] = useState('');
  const [createSlug, setCreateSlug] = useState('');
  const [createCode, setCreateCode] = useState('');
  const [createCatId, setCreateCatId] = useState(categories[0]?.id || 'cat-6');
  const [createSourceFile, setCreateSourceFile] = useState<File | null>(null);
  const [creating, setCreating] = useState(false);

  // Active editor state
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeMeta, setActiveMeta] = useState<StudioFormListItem | null>(null);
  const [step, setStep] = useState<'source' | 'fields' | 'html' | 'verify'>('source');
  const [titleGu, setTitleGu] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [formCode, setFormCode] = useState('');
  const [summaryGu, setSummaryGu] = useState('');
  const [issuingAuthority, setIssuingAuthority] = useState('');
  const [selectedCatIds, setSelectedCatIds] = useState<string[]>([]);
  const [schema, setSchema] = useState<StudioField[]>(DEFAULT_STARTER_SCHEMA);
  const [showJsonMode, setShowJsonMode] = useState(false);
  const [schemaJsonDraft, setSchemaJsonDraft] = useState('');
  const [templateHtml, setTemplateHtml] = useState(DEFAULT_STARTER_TEMPLATE_HTML);
  const [typoNotes, setTypoNotes] = useState('');
  const [questionHint, setQuestionHint] = useState('');
  const [checks, setChecks] = useState<ReviewChecks>({});
  const [versions, setVersions] = useState<StudioVersion[]>([]);
  const [sourcePdfBytes, setSourcePdfBytes] = useState<Uint8Array | null>(null);
  const [loadingSourcePdf, setLoadingSourcePdf] = useState(false);
  const [previewCase, setPreviewCase] = useState<'empty' | 'normal' | 'veryLong'>('normal');
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [aiRunning, setAiRunning] = useState(false);
  const [uploadingSource, setUploadingSource] = useState(false);

  // Add/edit single field inline helper
  const [newFieldId, setNewFieldId] = useState('');
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldType, setNewFieldType] = useState<StudioField['type']>('text');
  const [newFieldRequired, setNewFieldRequired] = useState(true);
  const [newFieldOptions, setNewFieldOptions] = useState('');
  const [newFieldOptSource, setNewFieldOptSource] = useState<'' | 'gujarat_districts' | 'gujarat_talukas'>('');
  const [newFieldDependsOn, setNewFieldDependsOn] = useState('');

  const studioUrl = (p: string) => apiUrl(`${adminApiPrefix}/studio${p}`);

  const studioFetch = async <T,>(path: string, init?: RequestInit): Promise<T> => {
    const res = await fetchWithTimeout(studioUrl(path), {
      ...init,
      headers: { ...authHeaders(), ...(init?.headers || {}) },
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
    if (!res.ok) throw new Error(data.error || toUserFriendlyError('', 'Request failed'));
    return data;
  };

  const loadList = async () => {
    setLoadingList(true);
    try {
      const [statusRes, listRes] = await Promise.all([
        studioFetch<{ ai_configured: boolean; model: string | null }>('/status'),
        studioFetch<{ forms: StudioFormListItem[] }>('/forms'),
      ]);
      setAiStatus(statusRes);
      setStudioForms(listRes.forms || []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  const loadSourcePdfBytes = async (formId: string) => {
    setLoadingSourcePdf(true);
    setSourcePdfBytes(null);
    try {
      const res = await fetchWithTimeout(studioUrl(`/forms/${formId}/source-pdf`), {
        headers: authHeaders(),
      });
      if (res.ok) {
        setSourcePdfBytes(new Uint8Array(await res.arrayBuffer()));
      }
    } catch {
      // optional source PDF
    } finally {
      setLoadingSourcePdf(false);
    }
  };

  const openForm = async (id: string) => {
    setError('');
    setBanner('');
    try {
      const res = await studioFetch<{
        form: StudioFormListItem & { summary_gu?: string; issuing_authority?: string; typo_notes?: string };
        schema: StudioField[];
        template_html: string;
        review_checks: ReviewChecks;
        category_ids: string[];
        versions: StudioVersion[];
      }>(`/forms/${id}`);
      setActiveId(id);
      setActiveMeta(res.form);
      setTitleGu(res.form.title_gu || '');
      setTitleEn(res.form.title_en || '');
      setFormCode(res.form.official_form_code || '');
      setSummaryGu(res.form.summary_gu || '');
      setIssuingAuthority(res.form.issuing_authority || '');
      setSelectedCatIds(res.category_ids?.length ? res.category_ids : [res.form.category_id]);
      const loadedSchema = Array.isArray(res.schema) && res.schema.length > 0 ? res.schema : DEFAULT_STARTER_SCHEMA;
      setSchema(loadedSchema);
      setSchemaJsonDraft(JSON.stringify(loadedSchema, null, 2));
      setTemplateHtml(res.template_html || DEFAULT_STARTER_TEMPLATE_HTML);
      setTypoNotes(res.form.typo_notes || '');
      setChecks(res.review_checks || {});
      setVersions(res.versions || []);
      setStep('source');
      if (res.form.source_pdf_r2_key) {
        loadSourcePdfBytes(id);
      } else {
        setSourcePdfBytes(null);
      }
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const detectPdfPageCount = async (file: File): Promise<number> => {
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await pdfjsLib.getDocument({ data: bytes }).promise;
      return doc.numPages;
    } catch {
      return 1;
    }
  };

  const uploadSourcePdf = async (formId: string, file: File) => {
    setUploadingSource(true);
    setError('');
    try {
      const pageCount = await detectPdfPageCount(file);
      const fd = new FormData();
      fd.append('pdf', file);
      fd.append('page_count', String(pageCount));
      const res = await studioFetch<{ source_page_count: number }>(`/forms/${formId}/upload-source`, {
        method: 'POST',
        body: fd,
      });
      setChecks((prev) => ({ ...prev, source_page_count: res.source_page_count || pageCount }));
      const buf = new Uint8Array(await file.arrayBuffer());
      setSourcePdfBytes(buf);
      setBanner(`Source PDF uploaded (${res.source_page_count || pageCount} page(s), stored privately for admin review only).`);
      await loadList();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploadingSource(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBanner('');
    setCreating(true);
    try {
      const slug =
        createSlug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') ||
        `form-${Date.now().toString().slice(-6)}`;
      const created = await studioFetch<{ id: string }>('/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          category_id: createCatId || categories[0]?.id || 'cat-6',
          title_gu: createTitleGu.trim(),
          title_en: (createTitleEn || createTitleGu).trim(),
          official_form_code: createCode.trim(),
        }),
      });
      const fileToUpload = createSourceFile;
      setShowCreate(false);
      setCreateTitleGu('');
      setCreateTitleEn('');
      setCreateSlug('');
      setCreateCode('');
      setCreateSourceFile(null);
      await loadList();
      await openForm(created.id);
      if (fileToUpload) {
        await uploadSourcePdf(created.id, fileToUpload);
      }
      setBanner('Draft created! Upload/verify source PDF, configure questions & template, then verify and publish.');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCreating(false);
    }
  };

  const handleAiDraft = async () => {
    if (!activeId) return;
    setAiRunning(true);
    setError('');
    setBanner('');
    try {
      const res = await studioFetch<{
        draft: {
          title_gu: string;
          title_en: string;
          schema: StudioField[];
          template_html: string;
          typo_notes: string;
          warnings: string[];
        };
      }>(`/forms/${activeId}/ai-draft`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question_list_hint: questionHint }),
      });
      if (res.draft.title_gu) setTitleGu(res.draft.title_gu);
      if (res.draft.title_en) setTitleEn(res.draft.title_en);
      if (Array.isArray(res.draft.schema) && res.draft.schema.length > 0) {
        setSchema(res.draft.schema);
        setSchemaJsonDraft(JSON.stringify(res.draft.schema, null, 2));
      }
      if (res.draft.template_html) setTemplateHtml(res.draft.template_html);
      if (res.draft.typo_notes) setTypoNotes(res.draft.typo_notes);
      setBanner(
        `AI draft generated (${res.draft.schema.length} fields). Inspect carefully in Steps 2–4 before publishing!` +
          (res.draft.warnings.length ? ` Warnings: ${res.draft.warnings.join('; ')}` : ''),
      );
      setStep('verify');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setAiRunning(false);
    }
  };

  const handleSaveDraft = async (): Promise<boolean> => {
    if (!activeId) return false;
    setSaving(true);
    setError('');
    setBanner('');
    try {
      let nextSchema = schema;
      if (showJsonMode) {
        nextSchema = JSON.parse(schemaJsonDraft) as StudioField[];
        setSchema(nextSchema);
      }
      const res = await studioFetch<{
        template_html: string;
        schema: StudioField[];
        review_checks: ReviewChecks;
      }>(`/forms/${activeId}/draft`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title_gu: titleGu,
          title_en: titleEn,
          official_form_code: formCode,
          summary_gu: summaryGu,
          issuing_authority: issuingAuthority,
          category_ids: selectedCatIds,
          schema: nextSchema,
          template_html: templateHtml,
          typo_notes: typoNotes,
          review_checks: checks,
        }),
      });
      setTemplateHtml(res.template_html);
      setSchema(res.schema);
      setSchemaJsonDraft(JSON.stringify(res.schema, null, 2));
      setChecks(res.review_checks || checks);
      setBanner('Draft saved safely (live published version is untouched until you click Confirm & Publish).');
      await loadList();
      return true;
    } catch (err) {
      setError((err as Error).message);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!activeId) return;
    setPublishing(true);
    setError('');
    setBanner('');
    try {
      const saved = await handleSaveDraft();
      if (!saved) return;
      const res = await studioFetch<{ version: number; slug: string }>(`/forms/${activeId}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ review_checks: checks }),
      });
      setBanner(`Published v${res.version}! Live immediately at /forms/${res.slug}/fill and in All Forms.`);
      await Promise.all([loadList(), openForm(activeId), onRefreshGlobal()]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    if (!activeId) return;
    if (!window.confirm('Move this form back to Draft? It will be hidden from users immediately.')) return;
    try {
      await studioFetch(`/forms/${activeId}/unpublish`, { method: 'POST' });
      setBanner('Form moved back to Draft (hidden from public website).');
      await Promise.all([loadList(), openForm(activeId), onRefreshGlobal()]);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleRollback = async (ver: number) => {
    if (!activeId) return;
    if (!window.confirm(`Restore version v${ver}?`)) return;
    try {
      await studioFetch(`/forms/${activeId}/rollback/${ver}`, { method: 'POST' });
      setBanner(`Restored version v${ver}.`);
      await Promise.all([loadList(), openForm(activeId), onRefreshGlobal()]);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const addField = () => {
    setError('');
    const id = newFieldId.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
    if (!/^[a-z][a-z0-9_]{0,48}$/.test(id)) {
      setError('Field ID must start with a lowercase letter and use only a-z, 0-9, _.');
      return;
    }
    if (schema.some((f) => f.id === id)) {
      setError(`Field ID "${id}" already exists.`);
      return;
    }
    if (!newFieldLabel.trim()) {
      setError('Field Gujarati label is required.');
      return;
    }
    const item: StudioField = {
      id,
      label: newFieldLabel.trim(),
      type: newFieldType,
      required: newFieldRequired,
    };
    if (newFieldType === 'select') {
      if (newFieldOptSource) {
        item.optionsSource = newFieldOptSource;
        if (newFieldDependsOn.trim()) item.dependsOn = newFieldDependsOn.trim();
      } else {
        const opts = newFieldOptions.split(/[,|\n]/).map((s) => s.trim()).filter(Boolean);
        if (opts.length === 0) {
          setError('Add at least one option (comma-separated) or pick Gujarat District/Taluka source.');
          return;
        }
        item.options = opts;
      }
    }
    if (newFieldType === 'photo_upload') {
      item.maxFiles = 2;
      item.maxFileMb = 10;
      item.maxTotalMb = 20;
    }
    const next = [...schema, item];
    setSchema(next);
    setSchemaJsonDraft(JSON.stringify(next, null, 2));
    setNewFieldId('');
    setNewFieldLabel('');
    setNewFieldOptions('');
    setNewFieldOptSource('');
    setNewFieldDependsOn('');
  };

  const moveField = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= schema.length) return;
    const copy = [...schema];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    setSchema(copy);
    setSchemaJsonDraft(JSON.stringify(copy, null, 2));
  };

  const removeField = (idx: number) => {
    const copy = schema.filter((_, i) => i !== idx);
    setSchema(copy);
    setSchemaJsonDraft(JSON.stringify(copy, null, 2));
  };

  const liveAudit = useMemo(
    () =>
      auditDynamicFormDraft({
        templateHtml,
        schema,
        sourcePageCount: Number(checks.source_page_count || 0),
      }),
    [templateHtml, schema, checks.source_page_count],
  );

  const syntheticCases = useMemo(() => buildSyntheticTestCases(schema), [schema]);

  const renderedPreviewHtml = useMemo(
    () => renderDynamicFormHtml(templateHtml, schema, syntheticCases[previewCase] || {}),
    [templateHtml, schema, syntheticCases, previewCase],
  );

  const allChecksTicked = CHECK_LABELS.every((c) => Boolean(checks[c.key]));

  // ---------------- LIST VIEW ----------------
  if (!activeId) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div>
            <h2 className="text-lg font-extrabold text-brand-blue">PDF Form Studio (Dynamic Forms)</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Upload a source PDF → build/review questions &amp; template → verify Empty / Normal / Long side-by-side → Confirm &amp; Publish live with zero redeploy.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                aiStatus.ai_configured
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {aiStatus.ai_configured ? `AI Auto-Draft Ready (${aiStatus.model})` : 'Manual Mode (No GEMINI_API_KEY)'}
            </span>
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className="min-h-11 inline-flex items-center gap-1.5 rounded-xl bg-brand-blue text-white px-4 text-sm font-bold cursor-pointer hover:bg-[#1e3a8a]"
            >
              <Plus className="w-4 h-4" /> New Form from PDF
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</div>
        )}
        {banner && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">{banner}</div>
        )}

        {showCreate && (
          <form onSubmit={handleCreate} className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
            <h3 className="text-sm font-extrabold text-brand-blue">Create New Studio Draft</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gujarati Title *</label>
                <input
                  required
                  value={createTitleGu}
                  onChange={(e) => setCreateTitleGu(e.target.value)}
                  placeholder="દા.ત. જન્મ નોંધણી મોડું કરાવવાની અરજી"
                  className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">English Title</label>
                <input
                  value={createTitleEn}
                  onChange={(e) => setCreateTitleEn(e.target.value)}
                  placeholder="Delayed Birth Registration Application"
                  className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">URL Slug *</label>
                <input
                  required
                  value={createSlug}
                  onChange={(e) => setCreateSlug(e.target.value)}
                  placeholder="delayed-birth-registration-app"
                  className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                <select
                  value={createCatId}
                  onChange={(e) => setCreateCatId(e.target.value)}
                  className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name_gu} ({c.name_en})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Form Code (optional)</label>
                <input
                  value={createCode}
                  onChange={(e) => setCreateCode(e.target.value)}
                  placeholder="NEW-60"
                  className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Reference Source PDF (Private, Admin Only)</label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setCreateSourceFile(e.target.files?.[0] || null)}
                  className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="min-h-10 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="min-h-10 inline-flex items-center gap-1.5 rounded-xl bg-brand-orange text-white px-5 text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Create Draft &amp; Open Studio
              </button>
            </div>
          </form>
        )}

        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          {loadingList ? (
            <div className="p-8 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading studio forms...
            </div>
          ) : studioForms.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <FileUp className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No dynamic studio forms yet</p>
              <p className="text-xs text-slate-500">
                Click <strong>&ldquo;New Form from PDF&rdquo;</strong> above to upload a source PDF and publish it to the main website after review. Existing 60 live forms remain untouched.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {studioForms.map((f) => (
                <div key={f.id} className="p-4 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 truncate">{f.title_gu}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                          f.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {f.status}
                      </span>
                      <span className="text-[11px] text-slate-500 font-semibold">
                        v{f.current_version} • {f.page_count}p • {f.category_name_gu || f.category_id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-mono mt-0.5">{f.slug}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {f.status === 'published' && (
                      <a
                        href={`/forms/${f.slug}/fill`}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-10 inline-flex items-center gap-1 rounded-xl border border-emerald-300 bg-emerald-50 px-3 text-xs font-bold text-emerald-800"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Open Live
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openForm(f.id)}
                      className="min-h-10 rounded-xl bg-brand-blue text-white px-4 text-xs font-bold cursor-pointer"
                    >
                      Open Workbench
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---------------- WORKBENCH VIEW ----------------
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="min-h-10 inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-extrabold text-brand-blue truncate">{titleGu || activeMeta?.title_gu}</h2>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                  activeMeta?.status === 'published'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {activeMeta?.status} v{activeMeta?.current_version}
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-500 truncate">{activeMeta?.slug}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving}
            className="min-h-10 inline-flex items-center gap-1.5 rounded-xl bg-brand-blue text-white px-4 text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save Draft
          </button>
          {activeMeta?.status === 'published' && (
            <button
              type="button"
              onClick={handleUnpublish}
              className="min-h-10 rounded-xl border border-amber-300 bg-amber-50 px-3 text-xs font-bold text-amber-800 cursor-pointer"
            >
              Unpublish
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-bold text-red-700">{error}</div>
      )}
      {banner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-bold text-emerald-800">{banner}</div>
      )}

      {/* 4 Step Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: 'source', label: '1. Source & Meta', icon: FileText },
          { id: 'fields', label: `2. Fields (${schema.length})`, icon: ListChecks },
          { id: 'html', label: '3. Template HTML', icon: Code2 },
          { id: 'verify', label: '4. Verify & Publish', icon: Eye },
        ].map((t) => {
          const Icon = t.icon;
          const active = step === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setStep(t.id as typeof step)}
              className={`min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold cursor-pointer border transition ${
                active
                  ? 'bg-brand-orange text-white border-brand-orange shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* STEP 1: Source PDF & Metadata */}
      {step === 'source' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 shadow-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Gujarati Title *</label>
              <input value={titleGu} onChange={(e) => setTitleGu(e.target.value)} className="w-full min-h-11 rounded-xl border border-slate-300 px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">English Title</label>
              <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="w-full min-h-11 rounded-xl border border-slate-300 px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Form Code</label>
              <input value={formCode} onChange={(e) => setFormCode(e.target.value)} className="w-full min-h-11 rounded-xl border border-slate-300 px-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Issuing Authority / Label</label>
              <input value={issuingAuthority} onChange={(e) => setIssuingAuthority(e.target.value)} className="w-full min-h-11 rounded-xl border border-slate-300 px-3 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Summary (Gujarati)</label>
            <textarea rows={2} value={summaryGu} onChange={(e) => setSummaryGu(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Categories / Filters</label>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => {
                const checked = selectedCatIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setSelectedCatIds((prev) =>
                        prev.includes(c.id) ? prev.filter((x) => x !== c.id) : [...prev, c.id],
                      )
                    }
                    className={`min-h-9 rounded-full border px-3 text-xs font-bold cursor-pointer ${
                      checked
                        ? 'bg-brand-blue text-white border-brand-blue'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {checked ? '✓ ' : ''}{c.name_gu}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-brand-blue">Reference Source PDF (Private — Never Public)</h3>
                <p className="text-xs text-slate-600">
                  Detected pages: <strong>{checks.source_page_count || 0}</strong>
                  {loadingSourcePdf ? ' (loading preview...)' : sourcePdfBytes ? ' (loaded for side-by-side comparison)' : ''}
                </p>
              </div>
              <label className="min-h-10 inline-flex items-center gap-1.5 rounded-xl bg-brand-blue text-white px-4 text-xs font-bold cursor-pointer">
                {uploadingSource ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                {sourcePdfBytes ? 'Replace Source PDF' : 'Upload Source PDF'}
                <input
                  type="file"
                  accept="application/pdf"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f && activeId) uploadSourcePdf(activeId, f);
                  }}
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Optional Pasted Question List Hint (for AI Auto-Draft or Reference)</label>
              <textarea
                rows={4}
                value={questionHint}
                onChange={(e) => setQuestionHint(e.target.value)}
                placeholder="Paste your question list here (optional)..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleAiDraft}
                disabled={aiRunning || !sourcePdfBytes || !aiStatus.ai_configured}
                className="min-h-11 inline-flex items-center gap-1.5 rounded-xl bg-brand-orange text-white px-5 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {aiRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Auto-Draft Schema &amp; HTML with AI
              </button>
              {!aiStatus.ai_configured && (
                <p className="text-xs text-amber-800 font-semibold">
                  To turn on 1-click AI auto-draft, set secret <code>GEMINI_API_KEY</code> on Worker <code>court-forms-api</code>. Manual builder works right now!
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Visual Questions / Fields Builder */}
      {step === 'fields' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-brand-blue">Questions / Fields Schema</h3>
              <p className="text-xs text-slate-600">Supports cascading Gujarat districts/talukas, photo uploads, conditional rules &amp; zero signature fields.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!showJsonMode) {
                  setSchemaJsonDraft(JSON.stringify(schema, null, 2));
                } else {
                  try {
                    setSchema(JSON.parse(schemaJsonDraft) as StudioField[]);
                  } catch {
                    setError('Invalid JSON in schema editor.');
                    return;
                  }
                }
                setShowJsonMode((v) => !v);
              }}
              className="min-h-9 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 cursor-pointer"
            >
              {showJsonMode ? 'Switch to Visual Builder' : 'Advanced JSON'}
            </button>
          </div>

          {showJsonMode ? (
            <textarea
              rows={18}
              value={schemaJsonDraft}
              onChange={(e) => setSchemaJsonDraft(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-950 text-emerald-200 font-mono text-xs p-3"
            />
          ) : (
            <>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {schema.map((f, idx) => (
                  <div key={`${f.id}-${idx}`} className="p-3 flex flex-wrap items-center justify-between gap-2 bg-white">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-xs font-bold text-brand-blue">{f.id}</span>
                        <span className="text-xs font-bold text-slate-800">{f.label}</span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">{f.type}</span>
                        {f.required && <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">Required</span>}
                        {f.optionsSource && <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">{f.optionsSource}</span>}
                      </div>
                      {f.options && f.options.length > 0 && (
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">Options: {f.options.join(', ')}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveField(idx, -1)} className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => moveField(idx, 1)} className="w-8 h-8 rounded-lg border border-slate-200 flex items-center justify-center cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => removeField(idx)} className="w-8 h-8 rounded-lg border border-red-200 text-red-600 flex items-center justify-center cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Field */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
                <h4 className="text-xs font-extrabold text-slate-700">Add New Field</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  <input value={newFieldId} onChange={(e) => setNewFieldId(e.target.value)} placeholder="field_id (snake_case)" className="min-h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-mono" />
                  <input value={newFieldLabel} onChange={(e) => setNewFieldLabel(e.target.value)} placeholder="ગુજરાતી લેબલ" className="min-h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-xs" />
                  <select value={newFieldType} onChange={(e) => setNewFieldType(e.target.value as StudioField['type'])} className="min-h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-xs">
                    <option value="text">text</option>
                    <option value="textarea">textarea</option>
                    <option value="date">date</option>
                    <option value="tel">tel</option>
                    <option value="number">number</option>
                    <option value="select">select</option>
                    <option value="photo_upload">photo_upload (max 2)</option>
                  </select>
                  <label className="min-h-10 flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold">
                    <input type="checkbox" checked={newFieldRequired} onChange={(e) => setNewFieldRequired(e.target.checked)} />
                    Required
                  </label>
                </div>
                {newFieldType === 'select' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <select value={newFieldOptSource} onChange={(e) => setNewFieldOptSource(e.target.value as typeof newFieldOptSource)} className="min-h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-xs">
                      <option value="">Custom options</option>
                      <option value="gujarat_districts">Gujarat Districts (34)</option>
                      <option value="gujarat_talukas">Gujarat Talukas (305 cascading)</option>
                    </select>
                    {newFieldOptSource === 'gujarat_talukas' ? (
                      <input value={newFieldDependsOn} onChange={(e) => setNewFieldDependsOn(e.target.value)} placeholder="dependsOn district field_id" className="min-h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-mono sm:col-span-2" />
                    ) : !newFieldOptSource ? (
                      <input value={newFieldOptions} onChange={(e) => setNewFieldOptions(e.target.value)} placeholder="Option 1, Option 2, Option 3" className="min-h-10 rounded-lg border border-slate-300 bg-white px-2.5 text-xs sm:col-span-2" />
                    ) : null}
                  </div>
                )}
                <button type="button" onClick={addField} className="min-h-10 inline-flex items-center gap-1.5 rounded-xl bg-brand-blue text-white px-4 text-xs font-bold cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /> Add Field
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* STEP 3: Safe Declarative Template HTML Editor */}
      {step === 'html' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-brand-blue">Safe Declarative HTML Template</h3>
              <p className="text-xs text-slate-600">No JavaScript allowed — scripts/event handlers are stripped automatically for security.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
              Pages detected: {liveAudit.pageCountMeasured}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {schema.slice(0, 12).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() =>
                  setTemplateHtml((prev) =>
                    `${prev}\n${f.type === 'photo_upload' ? `<div class="df-photo-box">{{#photo ${f.id} 0}}</div>` : f.type === 'date' ? `{{${f.id}|date_gu|blank:100}}` : `{{${f.id}|blank:140}}`}`,
                  )
                }
                className="rounded-lg border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-mono font-bold text-brand-blue cursor-pointer"
              >
                + {f.id}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setTemplateHtml((prev) => `${prev}\n\n<div class="df-page">\n  <div class="df-frame">\n    <div class="df-title">નવું પેજ</div>\n  </div>\n</div>`)}
              className="rounded-lg border border-orange-200 bg-orange-50 px-2 py-1 text-[11px] font-bold text-brand-orange cursor-pointer"
            >
              + New A4 Page
            </button>
          </div>

          {liveAudit.strippedReasons.length > 0 && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-700 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <div>Blocked unsafe HTML: {liveAudit.strippedReasons.join(' • ')}</div>
            </div>
          )}

          <textarea
            rows={20}
            value={templateHtml}
            onChange={(e) => setTemplateHtml(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-950 text-slate-100 font-mono text-xs p-3 leading-relaxed"
          />
        </div>
      )}

      {/* STEP 4: Side-by-Side Verification Workbench & Publish Gate */}
      {step === 'verify' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-slate-700">Test Case:</span>
                {(['empty', 'normal', 'veryLong'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPreviewCase(mode)}
                    className={`min-h-9 rounded-xl px-3 text-xs font-bold border cursor-pointer ${
                      previewCase === mode
                        ? 'bg-brand-blue text-white border-brand-blue'
                        : 'bg-white text-slate-700 border-slate-300'
                    }`}
                  >
                    {mode === 'empty' ? 'Empty' : mode === 'normal' ? 'Normal (Synthetic)' : 'Very Long (Synthetic)'}
                  </button>
                ))}
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  checks.source_page_count && liveAudit.pageCountMeasured === checks.source_page_count
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                Source: {checks.source_page_count || '?'}p vs Draft: {liveAudit.pageCountMeasured}p
              </span>
            </div>

            {/* Side-by-side Source PDF vs Rendered A4 Draft */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-xs font-extrabold text-slate-700 mb-2">Original Source PDF (Admin Only)</div>
                <SourcePdfCanvasViewer pdfBytes={sourcePdfBytes} />
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-xs font-extrabold text-slate-700 mb-2">
                  Rendered A4 Draft — {previewCase === 'empty' ? 'Empty' : previewCase === 'normal' ? 'Normal' : 'Very Long'}
                </div>
                <HtmlA4Preview formId={activeMeta?.slug || 'studio-draft'} bodyHtml={renderedPreviewHtml} />
              </div>
            </div>
          </div>

          {/* Automated Quality Audit */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
            <h3 className="text-sm font-extrabold text-brand-blue">Automated Quality Audit</h3>
            {liveAudit.blockers.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 space-y-1">
                <div className="font-extrabold flex items-center gap-1.5"><ShieldAlert className="w-4 h-4" /> Blockers (must fix before publish):</div>
                {liveAudit.blockers.map((b, i) => <div key={i}>• {b}</div>)}
              </div>
            )}
            {liveAudit.warnings.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 space-y-1">
                <div className="font-extrabold flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" /> Warnings (please inspect):</div>
                {liveAudit.warnings.map((w, i) => <div key={i}>• {w}</div>)}
              </div>
            )}
            {liveAudit.blockers.length === 0 && liveAudit.warnings.length === 0 && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> All automated quality &amp; security checks passed!
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Advocate Typo / Verbatim Notes</label>
              <textarea
                rows={3}
                value={typoNotes}
                onChange={(e) => setTypoNotes(e.target.value)}
                placeholder="Log any verbatim meaning-changing typos here for advocate review..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div className="space-y-2 pt-1">
              <div className="text-xs font-extrabold text-slate-800">Admin Sign-off Checklist (all 6 required to publish):</div>
              {CHECK_LABELS.map((item) => (
                <label key={item.key} className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(checks[item.key])}
                    onChange={(e) => setChecks((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                    className="mt-0.5 w-4 h-4"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={handlePublish}
                disabled={publishing || !liveAudit.canPublish || !allChecksTicked}
                className="min-h-12 inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 text-sm font-extrabold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
              >
                {publishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
                Confirm &amp; Publish to Main Website
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={saving}
                className="min-h-12 inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <Save className="w-4 h-4" /> Save Draft Only
              </button>
            </div>
          </div>

          {/* Immutable Version History & Rollback */}
          {versions.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 shadow-xs">
              <h3 className="text-sm font-extrabold text-brand-blue flex items-center gap-1.5">
                <History className="w-4 h-4" /> Published Version History
              </h3>
              <div className="divide-y divide-slate-100">
                {versions.map((v) => (
                  <div key={v.id} className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">v{v.version}</span>{' '}
                      <span className="text-slate-500">({v.status_at_snapshot}) • {v.created_at}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRollback(v.version)}
                      className="min-h-8 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 font-bold text-slate-700 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> Rollback
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
