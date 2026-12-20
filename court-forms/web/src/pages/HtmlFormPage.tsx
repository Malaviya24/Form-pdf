import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  Zap,
} from 'lucide-react';
import { forms } from '../../forms/registry.js';
import { HtmlA4Preview } from '../components/HtmlA4Preview';
import { PdfPagesCanvasPreview } from '../components/PdfPagesCanvasPreview';
import { apiUrl, getAuthToken } from '../lib/api';
import { downloadBlobFile } from '../lib/downloadFile';
import { buildQuestionSteps, type FormSchemaField } from '../lib/formSteps';
import { buildRandomHtmlFormData } from '../lib/htmlFormDemoFill';
import { useLang } from '../lib/LanguageContext';
import { saveCreatedPdfToVault } from '../lib/localVault';

const IS_PREVIEW_BUILD = import.meta.env.VITE_IS_PREVIEW === 'true';

function parseNumericValue(raw: string): number {
  const normalized = raw
    .trim()
    .replace(/[૦-૯]/g, (d) => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d)));
  if (!normalized || !/^\d+(\.\d+)?$/.test(normalized)) return Number.NaN;
  return Number(normalized);
}

type FormDef = {
  id: string;
  title: string;
  titleEn: string;
  version: string;
  updatedAt: string;
  status: 'draft' | 'approved';
  officialSourceUrl: string;
  officialSourceLabel: string;
  schema: FormSchemaField[];
  template: (data: Record<string, string>) => string;
};

export function HtmlFormPage({ forcedId }: { forcedId?: string } = {}) {
  const { id: paramId = '' } = useParams();
  const id = forcedId || paramId;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, t } = useLang();
  const previewKey = (searchParams.get('previewKey') || '').trim();

  const form = (Object.hasOwn(forms, id) ? (forms as Record<string, FormDef>)[id] : null) ?? null;
  const canAccess = Boolean(form && (form.status === 'approved' || previewKey || IS_PREVIEW_BUILD));

  const [values, setValues] = useState<Record<string, string>>({});
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [lastPdf, setLastPdf] = useState<{ blob: Blob; bytes: Uint8Array; fileName: string } | null>(null);
  const [previewMode, setPreviewMode] = useState<'live' | 'pdf'>('live');
  const formTopRef = useRef<HTMLDivElement | null>(null);

  const steps = useMemo(() => (form ? buildQuestionSteps(form.schema) : []), [form]);

  useEffect(() => {
    setCurrentStep(0);
    setValues({});
    setExpandedGroups({});
    setFieldErrors({});
    setFormError(null);
    setDownloadStatus(null);
    setLastPdf(null);
    setPreviewMode('live');
  }, [id]);

  const previewBodyHtml = useMemo(() => {
    if (!form) return '';
    return form.template(values);
  }, [form, values]);

  if (!form || !canAccess) {
    return (
      <div className="container-app py-10 max-w-xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-3">
          <FileText className="w-10 h-10 text-slate-400 mx-auto" />
          <h1 className="text-lg font-bold text-slate-900">{t('ફોર્મ ઉપલબ્ધ નથી', 'Form Not Available')}</h1>
          <Link
            to="/all-forms"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-blue text-white px-5 text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> {t('બધા ફોર્મ જુઓ', 'All Forms')}
          </Link>
        </div>
      </div>
    );
  }

  const activeStep = steps[Math.min(currentStep, Math.max(0, steps.length - 1))];
  const progressPct = steps.length > 0 ? Math.round(((currentStep + 1) / steps.length) * 100) : 100;

  const scrollStepTop = () => {
    formTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleChange = (fieldId: string, nextVal: string) => {
    setValues((prev) => ({ ...prev, [fieldId]: nextVal }));
    if (fieldErrors[fieldId]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[fieldId];
        return copy;
      });
    }
    setFormError(null);
    if (previewMode === 'pdf') setPreviewMode('live');
  };

  const validateFieldsList = (targetFields: FormSchemaField[]): Record<string, string> => {
    const errors: Record<string, string> = {};
    for (const f of targetFields) {
      const raw = String(values[f.id] ?? '').trim();
      if (f.required && !raw) {
        errors[f.id] = `કૃપા કરીને "${f.label}" ભરો.`;
        continue;
      }
      if (raw && typeof f.min === 'number') {
        const num = parseNumericValue(raw);
        if (Number.isNaN(num) || num < f.min) {
          errors[f.id] = f.minError || `"${f.label}" ઓછામાં ઓછું ${f.min} હોવું જરૂરી છે.`;
        }
      }
    }
    return errors;
  };

  const validateCurrentStep = (): boolean => {
    if (!activeStep) return true;
    const stepFields = [
      ...activeStep.fields,
      ...activeStep.extraGroups.flatMap((g) => g.fields),
    ];
    const errors = validateFieldsList(stepFields);
    setFieldErrors((prev) => {
      const next = { ...prev };
      for (const f of stepFields) delete next[f.id];
      return { ...next, ...errors };
    });
    const errorMessages = Object.values(errors);
    if (errorMessages.length > 0) {
      setFormError(
        errorMessages.length === 1
          ? errorMessages[0]
          : t(`કૃપા કરીને ${errorMessages.length} જરૂરી વિગતો ભરો.`, `Please complete ${errorMessages.length} required fields.`),
      );
      return false;
    }
    setFormError(null);
    return true;
  };

  const validateRequired = (): boolean => {
    const errors = validateFieldsList(form.schema);
    setFieldErrors(errors);
    const errorMessages = Object.values(errors);
    if (errorMessages.length > 0) {
      const firstErrorFieldId = Object.keys(errors)[0];
      const stepIdx = steps.findIndex(
        (s) =>
          s.fields.some((f) => f.id === firstErrorFieldId) ||
          s.extraGroups.some((g) => g.fields.some((f) => f.id === firstErrorFieldId)),
      );
      if (stepIdx >= 0) {
        setCurrentStep(stepIdx);
      }
      setFormError(
        errorMessages.length === 1
          ? errorMessages[0]
          : t(`કૃપા કરીને ${errorMessages.length} જરૂરી વિગતો સુધારો / ભરો.`, `Please fill or fix ${errorMessages.length} required fields.`),
      );
      scrollStepTop();
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (!validateCurrentStep()) return;
    setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1));
    scrollStepTop();
  };

  const handlePrevStep = () => {
    setFormError(null);
    setCurrentStep((prev) => Math.max(0, prev - 1));
    scrollStepTop();
  };

  const handleDemoFill = () => {
    setValues(buildRandomHtmlFormData(form.schema));
    const allGroups: Record<string, boolean> = {};
    for (const f of form.schema) {
      if (f.extraGroup) allGroups[f.extraGroup] = true;
    }
    setExpandedGroups(allGroups);
    setFieldErrors({});
    setFormError(null);
    if (previewMode === 'pdf') setPreviewMode('live');
  };

  const handleReset = () => {
    setValues({});
    setExpandedGroups({});
    setFieldErrors({});
    setFormError(null);
    setDownloadStatus(null);
    setLastPdf(null);
    setPreviewMode('live');
    setCurrentStep(0);
    scrollStepTop();
  };

  const removeExtraGroup = (groupKey: string) => {
    setExpandedGroups((prev) => ({ ...prev, [groupKey]: false }));
    setValues((prev) => {
      const next = { ...prev };
      for (const f of form.schema) {
        if (f.extraGroup === groupKey) delete next[f.id];
      }
      return next;
    });
  };

  const handleDownloadPdf = async () => {
    if (!validateRequired()) return;
    const token = getAuthToken();
    if (!token) {
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}&reason=auth_required`);
      return;
    }
    setDownloading(true);
    setFormError(null);
    setDownloadStatus(null);
    try {
      const resp = await fetch(apiUrl('/api/pdf'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          formId: form.id,
          data: values,
          ...(previewKey ? { previewKey } : {}),
        }),
      });
      if (resp.status === 401) {
        throw new Error('તમારું લૉગિન સત્ર સમાપ્ત થયું છે. કૃપા કરીને ફરી લૉગિન કરો.');
      }
      const ct = resp.headers.get('content-type') || '';
      if (!resp.ok || !ct.includes('application/pdf')) {
        const errPayload = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(
          errPayload.error || `PDF બનાવવામાં ભૂલ આવી (HTTP ${resp.status}). તમારી ભરેલી વિગતો સુરક્ષિત છે — ફરી પ્રયાસ કરો.`,
        );
      }
      const pdfBytes = new Uint8Array(await resp.arrayBuffer());
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const fileName = `${form.id}-${new Date().toISOString().slice(0, 10)}.pdf`;

      let pageCount = 1;
      try {
        const { PDFDocument } = await import('pdf-lib');
        const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
        pageCount = Math.max(1, doc.getPageCount());
      } catch {
        // Keep fallback 1 page if pdf-lib metadata inspection fails
      }

      try {
        await saveCreatedPdfToVault({
          formId: form.id,
          formSlug: form.id,
          formTitleEn: form.titleEn,
          formTitleGu: form.title,
          fileName,
          pageCount,
          pdfBytes,
        });
      } catch {
        // IndexedDB may be unavailable in private browsing; continue download
      }

      setLastPdf({ blob, bytes: pdfBytes, fileName });
      setPreviewMode('pdf');
      const mode = await downloadBlobFile(blob, fileName, 'application/pdf');
      setDownloadStatus(
        mode === 'android-bridge'
          ? 'PDF તૈયાર છે અને ફોનમાં સેવ થઈ ગઈ છે.'
          : 'PDF તૈયાર છે અને ડાઉનલોડ શરૂ થઈ ગયો છે.',
      );
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setDownloading(false);
    }
  };

  const renderFieldInput = (f: FormSchemaField) => {
    const val = values[f.id] ?? '';
    const err = fieldErrors[f.id];
    const inputCls = `w-full min-h-[46px] rounded-xl border px-3.5 py-2.5 text-[16px] leading-normal text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue ${
      err ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
    }`;

    return (
      <div key={f.id} className="space-y-1.5">
        <label htmlFor={`hf-${f.id}`} className="block text-sm font-bold text-slate-800">
          {f.label}
          {f.required && <span className="text-red-600 ml-1">*</span>}
        </label>

        {f.type === 'textarea' ? (
          <textarea
            id={`hf-${f.id}`}
            rows={3}
            value={val}
            placeholder={f.example || ''}
            onChange={(e) => handleChange(f.id, e.target.value)}
            className={inputCls}
          />
        ) : f.type === 'select' ? (
          <select
            id={`hf-${f.id}`}
            value={val}
            onChange={(e) => handleChange(f.id, e.target.value)}
            className={inputCls}
          >
            <option value="">-- પસંદ કરો --</option>
            {(f.options || []).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={`hf-${f.id}`}
            type={f.type === 'number' ? 'text' : f.type}
            inputMode={f.type === 'tel' ? 'tel' : f.type === 'number' ? 'numeric' : undefined}
            value={val}
            placeholder={f.example || ''}
            onChange={(e) => handleChange(f.id, e.target.value)}
            className={inputCls}
          />
        )}

        {err && <p className="text-xs font-bold text-red-600">{err}</p>}
      </div>
    );
  };

  const filledSummaryFields = form.schema.filter((f) => String(values[f.id] ?? '').trim().length > 0);
  const isFinalStep = currentStep === steps.length - 1;

  return (
    <div ref={formTopRef} className="container-app py-5 pb-28 lg:pb-8 max-w-7xl space-y-4 font-sans scroll-mt-16">
      {/* Top Minimal Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/all-forms" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-brand-blue hover:underline">
          <ArrowLeft className="w-4 h-4" /> {t('પાછા જાઓ', 'Back')}
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:border-slate-400 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> {t('સાફ કરો', 'Clear')}
          </button>
          {IS_PREVIEW_BUILD && (
            <button
              type="button"
              onClick={handleDemoFill}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-brand-orange/40 bg-white px-3 text-xs font-bold text-brand-orange hover:bg-orange-50 cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" /> {t('ડેમો ભરો (Auto-Fill)', 'Demo Fill')}
            </button>
          )}
        </div>
      </div>

      {/* Main Split: Guided Question Flow (Left) + True-A4 Preview (Right on Desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-4">
          {/* Form Title + Progress Header Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <h1 className="text-lg sm:text-xl font-extrabold text-brand-blue leading-snug">
              {lang === 'en' ? form.titleEn : form.title}
            </h1>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="text-brand-blue">
                  {t(`પગલું ${currentStep + 1} / ${steps.length}`, `Step ${currentStep + 1} of ${steps.length}`)} —{' '}
                  {lang === 'en' ? activeStep?.titleEn : activeStep?.titleGu}
                </span>
                <span className="text-slate-500">{progressPct}%</span>
              </div>

              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-brand-blue transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 pb-0.5">
                {steps.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setCurrentStep(idx);
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                      idx === currentStep
                        ? 'bg-brand-blue text-white'
                        : idx < currentStep
                          ? 'bg-blue-50 text-brand-blue hover:bg-blue-100'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}. {lang === 'en' ? s.titleEn : s.titleGu}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {formError && (
            <div className="rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-semibold text-red-800 flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Active Question Step Content */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5">
            {activeStep?.kind === 'fields' && (
              <div className="space-y-4">
                {activeStep.fields.map((f) => renderFieldInput(f))}
              </div>
            )}

            {activeStep?.kind === 'optional' && (
              <div className="space-y-3">
                {activeStep.extraGroups.map((group) => {
                  const isOpen = Boolean(expandedGroups[group.key]);
                  if (!isOpen) {
                    return (
                      <button
                        key={group.key}
                        type="button"
                        onClick={() => setExpandedGroups((prev) => ({ ...prev, [group.key]: true }))}
                        className="w-full min-h-11 flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-sm font-bold text-brand-blue hover:border-brand-blue hover:bg-blue-50/50 transition cursor-pointer"
                      >
                        <Plus className="w-4 h-4 shrink-0" />
                        <span className="text-left">{group.label}</span>
                      </button>
                    );
                  }
                  return (
                    <div key={group.key} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-4">
                      <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                        <span className="text-xs font-bold text-brand-blue">{group.label}</span>
                        <button
                          type="button"
                          onClick={() => removeExtraGroup(group.key)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> {t('દૂર કરો', 'Remove')}
                        </button>
                      </div>
                      {group.fields.map((f) => renderFieldInput(f))}
                    </div>
                  );
                })}
              </div>
            )}

            {activeStep?.kind === 'review' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-slate-900">
                    {t('ભરેલી વિગતો તપાસો', 'Review Filled Details')}
                  </h2>
                  <span className="text-xs font-bold text-brand-blue">
                    {filledSummaryFields.length} {t('વિગતો ભરી', 'answered')}
                  </span>
                </div>

                {filledSummaryFields.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">
                    {t('હજી સુધી કોઈ વિગત ભરી નથી. પાછળ જઈ વિગતો ભરો.', 'No answers entered yet. Go back to fill required questions.')}
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5">
                    {filledSummaryFields.slice(0, 12).map((f) => (
                      <div key={f.id} className="py-2 flex items-start justify-between gap-3 text-xs">
                        <span className="text-slate-600 font-medium">{f.label}</span>
                        <span className="text-slate-900 font-bold text-right break-words max-w-[55%]">
                          {values[f.id]}
                        </span>
                      </div>
                    ))}
                    {filledSummaryFields.length > 12 && (
                      <div className="py-2 text-xs text-slate-500 font-semibold">
                        +{filledSummaryFields.length - 12} {t('વધુ વિગતો A4 પ્રીવ્યૂમાં જુઓ', 'more answers shown in A4 preview')}
                      </div>
                    )}
                  </div>
                )}

                {downloadStatus && lastPdf && (
                  <div className="rounded-xl border border-green-300 bg-green-50 p-3.5 text-green-900 space-y-2.5">
                    <div className="flex items-start gap-2 text-sm font-bold">
                      <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                      <span>{downloadStatus}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => downloadBlobFile(lastPdf.blob, lastPdf.fileName, 'application/pdf')}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-green-600 hover:bg-green-700 text-white px-4 text-xs font-bold cursor-pointer"
                      >
                        <Download className="w-4 h-4" /> {t('ફરી ડાઉનલોડ કરો', 'Download Again')}
                      </button>
                      <Link
                        to="/my-pdfs"
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-green-700 bg-white text-green-800 px-4 text-xs font-bold"
                      >
                        <FileText className="w-4 h-4" /> {t('મારી PDF જુઓ', 'My PDFs')}
                      </Link>
                    </div>
                  </div>
                )}

                {/* Mobile Inline True-A4 Preview inside Final Review Step */}
                <div className="lg:hidden rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">{t('A4 પ્રીવ્યૂ', 'A4 Preview')}</span>
                    {lastPdf && (
                      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={() => setPreviewMode('pdf')}
                          className={`px-2 py-0.5 rounded ${previewMode === 'pdf' ? 'bg-brand-blue text-white' : 'text-slate-600'}`}
                        >
                          PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewMode('live')}
                          className={`px-2 py-0.5 rounded ${previewMode === 'live' ? 'bg-brand-blue text-white' : 'text-slate-600'}`}
                        >
                          Live
                        </button>
                      </div>
                    )}
                  </div>
                  {previewMode === 'pdf' && lastPdf ? (
                    <PdfPagesCanvasPreview pdfBytes={lastPdf.bytes} />
                  ) : (
                    <HtmlA4Preview formId={form.id} bodyHtml={previewBodyHtml} />
                  )}
                </div>
              </div>
            )}

            {/* Desktop Action Bar (Back / Next / Generate PDF) */}
            <div className="hidden lg:flex items-center justify-between gap-3 pt-3 border-t border-slate-100">
              {currentStep > 0 ? (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-700 hover:border-brand-blue cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> {t('પાછળ', 'Back')}
                </button>
              ) : (
                <span />
              )}

              {!isFinalStep ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-brand-blue hover:bg-blue-800 px-6 text-sm font-bold text-white transition cursor-pointer"
                >
                  <span>{t('આગળ', 'Next')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={downloading}
                  onClick={handleDownloadPdf}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-green-600 hover:bg-green-700 px-6 text-sm font-bold text-white transition cursor-pointer disabled:opacity-60"
                >
                  {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  {downloading ? t('PDF બની રહી છે...', 'Generating PDF...') : t('A4 PDF ડાઉનલોડ કરો', 'Generate PDF')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Sticky Right-Side True-A4 Preview */}
        <div
          id="form-a4-preview"
          className="hidden lg:block lg:col-span-6 lg:sticky lg:top-20 rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
            <h2 className="text-sm font-bold text-slate-900">{t('A4 પ્રીવ્યૂ', 'A4 Preview')}</h2>
            {lastPdf && (
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setPreviewMode('pdf')}
                  className={`px-2.5 py-1 rounded-md transition cursor-pointer ${previewMode === 'pdf' ? 'bg-brand-blue text-white' : 'text-slate-600'}`}
                >
                  {t('અસલ PDF', 'Final PDF')}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('live')}
                  className={`px-2.5 py-1 rounded-md transition cursor-pointer ${previewMode === 'live' ? 'bg-brand-blue text-white' : 'text-slate-600'}`}
                >
                  {t('લાઇવ ફોર્મ', 'Live')}
                </button>
              </div>
            )}
          </div>
          <div className="lg:max-h-[calc(100vh-9.5rem)] lg:overflow-y-auto rounded-xl">
            {previewMode === 'pdf' && lastPdf ? (
              <PdfPagesCanvasPreview pdfBytes={lastPdf.bytes} />
            ) : (
              <HtmlA4Preview formId={form.id} bodyHtml={previewBodyHtml} />
            )}
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 px-4 py-3 safe-bottom">
        <div className="flex items-center justify-between gap-3 max-w-xl mx-auto">
          {currentStep > 0 ? (
            <button
              type="button"
              onClick={handlePrevStep}
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700"
            >
              <ArrowLeft className="w-4 h-4" /> {t('પાછળ', 'Back')}
            </button>
          ) : (
            <div />
          )}

          {!isFinalStep ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue hover:bg-blue-800 px-5 text-sm font-bold text-white"
            >
              <span>{t('આગળ', 'Next')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={downloading}
              onClick={handleDownloadPdf}
              className="flex-1 min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 hover:bg-green-700 px-5 text-sm font-bold text-white disabled:opacity-60"
            >
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              {downloading ? t('PDF બની રહી છે...', 'Generating...') : t('A4 PDF ડાઉનલોડ કરો', 'Generate PDF')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
