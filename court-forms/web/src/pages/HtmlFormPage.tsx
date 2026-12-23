import React, { useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Info,
  Loader2,
  Plus,
  RotateCcw,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import { forms } from '../../forms/registry.js';
import { HtmlA4Preview } from '../components/HtmlA4Preview';
import { ImportantNoticeCheckbox } from '../components/ImportantNoticeCheckbox';
import { PdfPagesCanvasPreview } from '../components/PdfPagesCanvasPreview';
import { apiUrl, fetchWithTimeout, FRIENDLY_MESSAGES, getAuthToken, PDF_TIMEOUT_MS, toUserFriendlyError } from '../lib/api';
import { downloadBlobFile } from '../lib/downloadFile';
import { buildRandomHtmlFormData } from '../lib/htmlFormDemoFill';
import { applyCascadingFieldChange, resolveDynamicSelectOptions } from '../lib/gujaratLocations';
import {
  compressImageFileToDataUrl,
  parsePhotoDataUrls,
  validatePhotoFiles,
} from '../lib/photoUpload';
import { saveCreatedPdfToVault } from '../lib/localVault';

type ShowWhen = {
  field: string;
  equals?: string;
  startsWith?: string;
  in?: string[];
};

type SchemaField = {
  id: string;
  label: string;
  example?: string;
  type: 'text' | 'textarea' | 'date' | 'tel' | 'number' | 'select' | 'photo_upload';
  options?: string[];
  optionsSource?: 'gujarat_districts' | 'gujarat_talukas';
  dependsOn?: string;
  maxFiles?: number;
  maxFileMb?: number;
  maxTotalMb?: number;
  required?: boolean;
  min?: number;
  minError?: string;
  extraGroup?: string;
  extraGroupLabel?: string;
  showWhen?: ShowWhen;
};

function isFieldVisible(
  f: SchemaField,
  values: Record<string, string>,
  schemaById: Map<string, SchemaField>,
  seen = new Set<string>(),
): boolean {
  if (!f.showWhen) return true;
  if (seen.has(f.id)) return true;
  seen.add(f.id);
  const parent = schemaById.get(f.showWhen.field);
  if (parent && !isFieldVisible(parent, values, schemaById, seen)) return false;
  const actual = String(values[f.showWhen.field] ?? '').trim();
  if (f.showWhen.equals !== undefined && actual !== f.showWhen.equals) return false;
  if (f.showWhen.startsWith !== undefined && !actual.startsWith(f.showWhen.startsWith)) return false;
  if (f.showWhen.in !== undefined && !f.showWhen.in.includes(actual)) return false;
  return true;
}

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
  schema: SchemaField[];
  template: (data: Record<string, string>) => string;
};

export function HtmlFormPage({
  forcedId,
  dynamicForm,
}: {
  forcedId?: string;
  dynamicForm?: FormDef;
} = {}) {
  const { id: paramId = '' } = useParams();
  const id = dynamicForm?.id || forcedId || paramId;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const previewKey = (searchParams.get('previewKey') || '').trim();

  const form = dynamicForm ?? ((Object.hasOwn(forms, id) ? (forms as Record<string, FormDef>)[id] : null) ?? null);
  const canAccess = Boolean(form && (form.status === 'approved' || previewKey));

  const [values, setValues] = useState<Record<string, string>>({});
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const previewSectionRef = useRef<HTMLDivElement | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadingBlank, setDownloadingBlank] = useState(false);
  const [noticeAccepted, setNoticeAccepted] = useState(false);
  const [showNoticeError, setShowNoticeError] = useState(false);
  const noticeRef = useRef<HTMLDivElement | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [lastPdf, setLastPdf] = useState<{ blob: Blob; bytes: Uint8Array; fileName: string } | null>(null);
  const [previewMode, setPreviewMode] = useState<'live' | 'pdf'>('live');

  const schemaById = useMemo(() => {
    const map = new Map<string, SchemaField>();
    if (form) {
      for (const f of form.schema) map.set(f.id, f);
    }
    return map;
  }, [form]);

  const previewBodyHtml = useMemo(() => {
    if (!form) return '';
    return form.template(values);
  }, [form, values]);

  if (!form || !canAccess) {
    return (
      <div className="container-app py-10 max-w-xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-3 shadow-sm">
          <FileText className="w-10 h-10 text-slate-400 mx-auto" />
          <h1 className="text-lg font-bold text-slate-900">ફોર્મ ઉપલબ્ધ નથી (Form Not Available)</h1>
          <p className="text-sm text-slate-600">
            આ ફોર્મ હજી મંજૂરી માટે બાકી (Draft) છે અથવા લિંક ખોટી છે.
          </p>
          <Link
            to="/all-forms"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-blue text-white px-5 py-3 text-sm font-bold"
          >
            <ArrowLeft className="w-4 h-4" /> બધા ફોર્મ્સ જુઓ
          </Link>
        </div>
      </div>
    );
  }

  const handleChange = (fieldId: string, nextVal: string) => {
    setValues((prev) => applyCascadingFieldChange(form.schema, prev, fieldId, nextVal));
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

  const validateRequired = (): boolean => {
    const errors: Record<string, string> = {};
    for (const f of form.schema) {
      if (!isFieldVisible(f, values, schemaById)) continue;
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
    setFieldErrors(errors);
    const errorMessages = Object.values(errors);
    if (errorMessages.length > 0) {
      setFormError(
        errorMessages.length === 1
          ? errorMessages[0]
          : `કૃપા કરીને નીચે દર્શાવેલ ${errorMessages.length} વિગતો સુધારો / ભરો.`,
      );
      return false;
    }
    return true;
  };

  const scrollToPreview = () => {
    previewSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    setNoticeAccepted(false);
    setShowNoticeError(false);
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

  const handleDownloadBlankPdf = async () => {
    const token = getAuthToken();
    if (!token) {
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}&reason=auth_required`);
      return;
    }
    setDownloadingBlank(true);
    setFormError(null);
    setDownloadStatus(null);
    try {
      const resp = await fetchWithTimeout(
        apiUrl('/api/pdf'),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            formId: form.id,
            blank: true,
            data: {},
            ...(previewKey ? { previewKey } : {}),
          }),
        },
        PDF_TIMEOUT_MS,
      );
      if (resp.status === 401) {
        throw new Error(FRIENDLY_MESSAGES.auth);
      }
      const ct = resp.headers.get('content-type') || '';
      if (!resp.ok || !ct.includes('application/pdf')) {
        const errPayload = (await resp.json().catch(() => ({}))) as { error?: string };
        const cleanServerMsg = errPayload.error ? toUserFriendlyError(errPayload.error, '') : '';
        throw new Error(
          resp.status >= 500 || !cleanServerMsg
            ? 'ખાલી PDF બનાવવામાં તકનીકી ખામી આવી છે. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.'
            : cleanServerMsg,
        );
      }
      const pdfBytes = new Uint8Array(await resp.arrayBuffer());
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const fileName = `${form.id}-blank.pdf`;
      await downloadBlobFile(blob, fileName, 'application/pdf');
      setDownloadStatus('ખાલી PDF ડાઉનલોડ થઈ ગઈ છે.');
    } catch (err) {
      setFormError(toUserFriendlyError(err));
    } finally {
      setDownloadingBlank(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!validateRequired()) return;
    if (!noticeAccepted) {
      setShowNoticeError(true);
      noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const token = getAuthToken();
    if (!token) {
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}&reason=auth_required`);
      return;
    }
    setDownloading(true);
    setFormError(null);
    setDownloadStatus(null);
    const slowTimer = window.setTimeout(() => {
      setDownloadStatus('ઇન્ટરનેટ ધીમું છે, PDF બની રહી છે — કૃપા કરીને થોડી રાહ જુઓ...');
    }, 8000);
    try {
      const payloadData: Record<string, string> = {};
      for (const f of form.schema) {
        if (isFieldVisible(f, values, schemaById) && values[f.id] !== undefined) {
          payloadData[f.id] = values[f.id];
        }
      }
      const resp = await fetchWithTimeout(
        apiUrl('/api/pdf'),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            formId: form.id,
            data: payloadData,
            ...(previewKey ? { previewKey } : {}),
          }),
        },
        PDF_TIMEOUT_MS,
      );
      if (resp.status === 401) {
        throw new Error(FRIENDLY_MESSAGES.auth);
      }
      const ct = resp.headers.get('content-type') || '';
      if (!resp.ok || !ct.includes('application/pdf')) {
        const errPayload = (await resp.json().catch(() => ({}))) as { error?: string };
        const cleanServerMsg = errPayload.error ? toUserFriendlyError(errPayload.error, '') : '';
        throw new Error(
          resp.status >= 500 || !cleanServerMsg
            ? 'PDF બનાવવામાં તકનીકી ખામી આવી છે. તમારી ભરેલી વિગતો સુરક્ષિત છે — કૃપા કરીને ફરી પ્રયાસ કરો.'
            : cleanServerMsg,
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
          ? 'PDF તૈયાર છે! ફોનના Downloads/CourtForms ફોલ્ડરમાં અને એપના "મારી PDF" વિભાગમાં સેવ થઈ ગઈ છે.'
          : 'PDF તૈયાર છે! ડાઉનલોડ શરૂ થઈ ગયો છે અને "મારી PDF" વિભાગમાં પણ સેવ થઈ ગઈ છે.',
      );
    } catch (err) {
      setDownloadStatus(null);
      setFormError(
        toUserFriendlyError(
          err,
          'PDF બનાવવામાં ભૂલ આવી. તમારી ભરેલી વિગતો સુરક્ષિત છે — કૃપા કરીને ફરી પ્રયાસ કરો.',
        ),
      );
    } finally {
      window.clearTimeout(slowTimer);
      setDownloading(false);
    }
  };

  return (
    <div className="flex-1 bg-[#f8fafc]">
      {/* Info / Source & Disclaimer Modal */}
      {showInfoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowInfoModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="text-base font-extrabold text-brand-blue">ફોર્મ માહિતી અને અસ્વીકરણ</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowInfoModal(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs text-slate-700 leading-relaxed space-y-2">
              <p className="font-bold text-slate-900">
                અસ્વીકરણ (Disclaimer): અમે સરકારી સંસ્થા નથી અને સરકારનું પ્રતિનિધિત્વ કરતા નથી.
              </p>
              <p>
                સત્તાવાર સ્ત્રોત:{' '}
                <a
                  href={form.officialSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-brand-blue underline inline-flex items-center gap-1"
                >
                  {form.officialSourceLabel} <ExternalLink className="w-3 h-3" />
                </a>
              </p>
              <p>
                <Link to="/privacy" className="font-bold text-brand-blue underline">
                  Privacy Policy
                </Link>{' '}
                • આવૃત્તિ v{form.version} ({form.updatedAt})
              </p>
            </div>
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowInfoModal(false)}
                className="rounded-lg bg-brand-blue px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                બંધ કરો
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="container-app py-5 sm:py-6 max-w-7xl space-y-4 font-sans">
        {/* Form Title Header (royal orange left bar + blue Back + orange Info icon) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="border-l-4 border-brand-orange pl-3.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-[#0a2540] leading-snug">
                {form.title}
              </h1>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">{form.titleEn}</p>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 shrink-0">
            <Link
              to="/all-forms"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 text-xs sm:text-sm font-bold text-brand-blue hover:border-brand-blue hover:bg-blue-50 transition"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </Link>
            <button
              type="button"
              aria-label="Form source and info"
              onClick={() => setShowInfoModal(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-orange text-white hover:bg-[#c2410c] shadow-xs transition cursor-pointer"
            >
              <Info className="w-4.5 h-4.5" />
            </button>
            <button
              type="button"
              onClick={handleDemoFill}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 text-xs font-bold text-slate-700 hover:border-brand-orange hover:text-[#c2410c] transition cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-brand-orange" /> ડેમો ભરો
            </button>
          </div>
        </div>

        {/* 2-Column Split: Guided Single-Page Form (Left) + True-A4 Preview (Right Sticky) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 space-y-4">
            {formError && (
              <div className="rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-semibold text-red-800 flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {/* Main Questions Card with signature left brand-blue bar */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <h2 className="border-l-3 border-brand-blue pl-2.5 text-sm sm:text-base font-extrabold text-brand-blue">
                  અરજદાર અને ફોર્મની વિગતો
                </h2>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-brand-orange cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> સાફ કરો
                </button>
              </div>

              <div className="space-y-4">
                {(() => {
                  const seenCollapsed = new Set<string>();
                  const seenExpandedHeader = new Set<string>();

                  return form.schema.map((f) => {
                    if (!isFieldVisible(f, values, schemaById)) return null;
                    if (f.extraGroup && !expandedGroups[f.extraGroup]) {
                      if (seenCollapsed.has(f.extraGroup)) return null;
                      seenCollapsed.add(f.extraGroup);
                      return (
                        <button
                          key={`add-${f.extraGroup}`}
                          type="button"
                          onClick={() => setExpandedGroups((prev) => ({ ...prev, [f.extraGroup!]: true }))}
                          className="w-full min-h-11 flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand-blue/50 bg-blue-50/40 px-3 py-2.5 text-sm font-bold text-brand-blue hover:bg-blue-50 cursor-pointer"
                        >
                          <Plus className="w-4 h-4 shrink-0" /> {f.extraGroupLabel || 'વધારાની વિગત ઉમેરો'}
                        </button>
                      );
                    }

                    const showGroupHeader = Boolean(f.extraGroup && !seenExpandedHeader.has(f.extraGroup));
                    if (f.extraGroup) seenExpandedHeader.add(f.extraGroup);

                    const val = values[f.id] ?? '';
                    const err = fieldErrors[f.id];
                    const inputCls = `w-full min-h-11 rounded-xl border px-3.5 py-2.5 text-[16px] leading-normal text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue ${
                      err ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                    }`;

                    return (
                      <div key={f.id} className="space-y-1.5">
                        {showGroupHeader && f.extraGroup && (
                          <div className="flex items-center justify-between pt-3 mt-1 border-t border-slate-200">
                            <span className="border-l-3 border-brand-blue pl-2 text-xs font-extrabold text-brand-blue">
                              {f.extraGroupLabel || 'વધારાના સભ્યની વિગત'}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeExtraGroup(f.extraGroup!)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> દૂર કરો
                            </button>
                          </div>
                        )}
                        <label htmlFor={`hf-${f.id}`} className="block text-sm font-bold text-slate-800">
                          {f.label}
                          {f.required && <span className="text-red-600 ml-1">*</span>}
                        </label>

                        {f.type === 'photo_upload' ? (
                          (() => {
                            const maxFiles = f.maxFiles ?? 2;
                            const maxFileMb = f.maxFileMb ?? 10;
                            const maxTotalMb = f.maxTotalMb ?? 20;
                            const photos = parsePhotoDataUrls(val, maxFiles);

                            const onSelectPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
                              const fileList = Array.from(e.target.files || []);
                              e.target.value = '';
                              if (!fileList.length) return;
                              const check = validatePhotoFiles(fileList, photos.length, {
                                maxFiles,
                                maxFileMb,
                                maxTotalMb,
                              });
                              if (!check.ok) {
                                setFieldErrors((prev) => ({ ...prev, [f.id]: check.error }));
                                return;
                              }
                              try {
                                const compressed = await Promise.all(
                                  fileList.map((file) => compressImageFileToDataUrl(file)),
                                );
                                handleChange(f.id, JSON.stringify([...photos, ...compressed].slice(0, maxFiles)));
                              } catch (photoErr) {
                                setFieldErrors((prev) => ({
                                  ...prev,
                                  [f.id]:
                                    photoErr instanceof Error
                                      ? photoErr.message
                                      : 'ફોટો પ્રોસેસ કરવામાં ભૂલ આવી. ફરી પ્રયાસ કરો.',
                                }));
                              }
                            };

                            const onRemovePhoto = (removeIdx: number) => {
                              const next = photos.filter((_, idx) => idx !== removeIdx);
                              handleChange(f.id, next.length > 0 ? JSON.stringify(next) : '');
                            };

                            return (
                              <div className="space-y-2.5">
                                {photos.length < maxFiles && (
                                  <label
                                    htmlFor={`hf-${f.id}`}
                                    className="flex flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 hover:bg-blue-50/40 hover:border-brand-blue px-4 py-4 text-center cursor-pointer transition"
                                  >
                                    <span className="text-sm font-bold text-brand-blue">
                                      + ફોટો પસંદ કરો ({photos.length}/{maxFiles})
                                    </span>
                                    <span className="text-xs text-slate-500">
                                      JPG / PNG / WebP • દરેક વધુમાં વધુ {maxFileMb} MB • કુલ {maxTotalMb} MB
                                    </span>
                                    <input
                                      id={`hf-${f.id}`}
                                      type="file"
                                      accept="image/jpeg,image/png,image/webp"
                                      multiple={maxFiles > 1}
                                      onChange={onSelectPhotos}
                                      className="sr-only"
                                    />
                                  </label>
                                )}
                                {photos.length > 0 && (
                                  <div className="grid grid-cols-2 gap-2.5">
                                    {photos.map((src, idx) => (
                                      <div
                                        key={`${idx}-${src.slice(0, 32)}`}
                                        className="relative rounded-xl border border-slate-200 bg-white overflow-hidden"
                                      >
                                        <img
                                          src={src}
                                          alt={`ફોટો ${idx + 1}`}
                                          className="w-full h-28 object-contain bg-slate-50"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => onRemovePhoto(idx)}
                                          aria-label={`ફોટો ${idx + 1} દૂર કરો`}
                                          className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center shadow hover:bg-red-700 cursor-pointer"
                                        >
                                          <X className="w-4 h-4" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })()
                        ) : f.type === 'textarea' ? (
                          <textarea
                            id={`hf-${f.id}`}
                            rows={3}
                            value={val}
                            placeholder={f.example || ''}
                            onChange={(e) => handleChange(f.id, e.target.value)}
                            className={inputCls}
                          />
                        ) : f.type === 'select' ? (
                          (() => {
                            const dynamicOpts = resolveDynamicSelectOptions(f, values);
                            const waitingForParent = Boolean(
                              f.optionsSource === 'gujarat_talukas' &&
                              f.dependsOn &&
                              !String(values[f.dependsOn] ?? '').trim(),
                            );
                            return (
                              <select
                                id={`hf-${f.id}`}
                                value={val}
                                disabled={waitingForParent}
                                onChange={(e) => handleChange(f.id, e.target.value)}
                                className={`${inputCls} ${waitingForParent ? 'opacity-65 cursor-not-allowed bg-slate-100' : ''}`}
                              >
                                <option value="">
                                  {waitingForParent ? '-- પહેલા જીલ્લો પસંદ કરો --' : '-- પસંદ કરો --'}
                                </option>
                                {dynamicOpts.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            );
                          })()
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
                  });
                })()}
              </div>
            </div>

            {/* Compulsory Important Notice Checklist Gate */}
            <ImportantNoticeCheckbox
              checked={noticeAccepted}
              onChange={(checked) => {
                setNoticeAccepted(checked);
                if (checked) setShowNoticeError(false);
              }}
              showError={showNoticeError}
              containerRef={noticeRef}
              id={`notice-${form.id}`}
            />

            {/* Bottom Actions */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={scrollToPreview}
                className="lg:hidden w-full min-h-11 flex items-center justify-center gap-2 rounded-xl border-2 border-brand-blue bg-blue-50 text-brand-blue font-bold text-sm"
              >
                <Eye className="w-4 h-4" /> નીચે A4 પૂર્વાવલોકન જુઓ (A4 Preview)
              </button>

              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={downloadingBlank}
                  onClick={handleDownloadBlankPdf}
                  className="flex-1 sm:flex-initial min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-brand-blue bg-white hover:bg-blue-50 text-brand-blue font-bold text-sm px-4 shadow-xs disabled:opacity-60 transition cursor-pointer"
                >
                  {downloadingBlank ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  {downloadingBlank ? 'ખાલી PDF...' : 'ખાલી ફોર્મ ડાઉનલોડ કરો'}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex-1 sm:flex-initial min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-orange hover:bg-[#c2410c] text-white font-bold text-sm px-5 shadow-xs transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> નવું ફોર્મ ભરો
                </button>
                <button
                  type="button"
                  disabled={downloading}
                  onClick={handleDownloadPdf}
                  className="flex-1 sm:flex-initial min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue hover:bg-blue-800 text-white font-bold text-sm px-6 shadow-sm disabled:opacity-60 transition cursor-pointer"
                >
                  {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  {downloading ? 'PDF બની રહી છે...' : 'PDF ડાઉનલોડ કરો'}
                </button>
              </div>

              {downloadStatus && !lastPdf && (
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-emerald-950 flex items-center gap-2 text-sm font-bold">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{downloadStatus}</span>
                </div>
              )}

              {downloadStatus && lastPdf && (
                <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3.5 text-emerald-950 space-y-2.5">
                  <div className="flex items-start gap-2 text-sm font-bold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{downloadStatus}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => downloadBlobFile(lastPdf.blob, lastPdf.fileName, 'application/pdf')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 text-white px-3.5 py-2 text-xs font-bold shadow-sm cursor-pointer"
                    >
                      <Download className="w-4 h-4" /> PDF ફરી ડાઉનલોડ કરો
                    </button>
                    <Link
                      to="/my-pdfs"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 bg-white text-emerald-800 px-3.5 py-2 text-xs font-bold"
                    >
                      <FileText className="w-4 h-4" /> મારી PDF જુઓ
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Right-Side True-A4 Preview (Desktop) / Inline Below (Mobile) */}
          <div
            ref={previewSectionRef}
            id="form-a4-preview"
            className="lg:col-span-6 lg:sticky lg:top-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <h2 className="border-l-3 border-brand-blue pl-2.5 text-sm sm:text-base font-bold text-slate-900">
                પૂર્વાવલોકન (A4 Preview)
              </h2>
              {lastPdf ? (
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPreviewMode('pdf')}
                    className={`px-2.5 py-1 rounded-md transition cursor-pointer ${previewMode === 'pdf' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-600'}`}
                  >
                    અસલ PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode('live')}
                    className={`px-2.5 py-1 rounded-md transition cursor-pointer ${previewMode === 'live' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-600'}`}
                  >
                    લાઇવ ફોર્મ
                  </button>
                </div>
              ) : (
                <span className="shrink-0 whitespace-nowrap rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-bold text-brand-blue">
                  A4 સાઇઝ • આ જ પેજ પર
                </span>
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
      </div>
    </div>
  );
}
