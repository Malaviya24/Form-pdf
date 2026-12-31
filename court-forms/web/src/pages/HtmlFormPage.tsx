import React, { useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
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
import { DatePickerInput } from '../components/DatePickerInput';
import { FormGateCard } from '../components/FormGateCard';
import { FormToggleCard } from '../components/FormToggleCard';
import { HtmlA4Preview } from '../components/HtmlA4Preview';
import { ImportantNoticeCheckbox } from '../components/ImportantNoticeCheckbox';
import { PdfPagesCanvasPreview } from '../components/PdfPagesCanvasPreview';
import { apiUrl, fetchWithTimeout, FRIENDLY_MESSAGES, getAuthToken, PDF_TIMEOUT_MS, toUserFriendlyError } from '../lib/api';
import { downloadBlobFile } from '../lib/downloadFile';
import { buildRandomHtmlFormData } from '../lib/htmlFormDemoFill';
import {
  applyCascadingFieldChange,
  resolveDynamicSelectOptions,
  resolveEffectiveCascadingFields,
} from '../lib/gujaratLocations';
import {
  compressImageFileToDataUrl,
  parsePhotoDataUrls,
  validatePhotoFiles,
} from '../lib/photoUpload';
import { saveCreatedPdfToVault } from '../lib/localVault';

type ShowWhen = {
  field: string;
  equals?: string;
  notEquals?: string;
  startsWith?: string;
  in?: string[];
};

type SchemaField = {
  id: string;
  section?: string;
  sectionFn?: (values: Record<string, string>) => string;
  colSpanFn?: (values: Record<string, string>) => number;
  orderFn?: (values: Record<string, string>) => number;
  label: string;
  labelFn?: (values: Record<string, string>) => string;
  example?: string;
  placeholder?: string;
  type: 'text' | 'textarea' | 'date' | 'tel' | 'number' | 'select' | 'photo_upload' | 'checkbox' | 'radio_checkbox' | 'radio_cards' | 'dynamic_table';
  defaultValue?: string;
  uncheckedValue?: string;
  isTopToggle?: boolean;
  isToggleCard?: boolean;
  isInlineOrangeCheckbox?: boolean;
  inlineField?: boolean;
  isGate?: boolean;
  visibleFn?: (values: Record<string, string>) => boolean;
  tableGroup?: string;
  tableGroupLabel?: string;
  tableRow?: number;
  tableColLabel?: string;
  tableColWidth?: string;
  tableColumns?: Array<{
    key: string;
    label: string;
    example?: string;
    placeholder?: string;
    type?: 'text' | 'number';
    width?: string;
    required?: boolean;
  }>;
  minRows?: number;
  addRowLabel?: string;
  options?: string[];
  optionLabels?: Record<string, string>;
  optionsSource?: 'gujarat_districts' | 'gujarat_talukas';
  dependsOn?: string;
  maxFiles?: number;
  maxFileMb?: number;
  maxTotalMb?: number;
  required?: boolean;
  requiredFn?: (values: Record<string, string>) => boolean;
  exactDigits?: number;
  exactDigitsError?: string;
  maxLength?: number;
  autoUppercase?: boolean;
  pattern?: string;
  patternError?: string;
  min?: number;
  minError?: string;
  extraGroup?: string;
  extraGroupLabel?: string;
  showWhen?: ShowWhen;
};

function buildInitialValues(schema: readonly SchemaField[]): Record<string, string> {
  const init: Record<string, string> = {};
  for (const f of schema) {
    if (f.defaultValue !== undefined) init[f.id] = f.defaultValue;
  }
  return init;
}

function resolveFieldSection(f: SchemaField, values: Record<string, string>): string {
  if (typeof f.sectionFn === 'function') return f.sectionFn(values);
  return f.section || 'અરજદાર અને ફોર્મની વિગતો';
}

function resolveFieldLabel(f: SchemaField, values: Record<string, string>): string {
  return typeof f.labelFn === 'function' ? f.labelFn(values) : f.label;
}

function resolveFieldRequired(f: SchemaField, values: Record<string, string>): boolean {
  return typeof f.requiredFn === 'function' ? f.requiredFn(values) : Boolean(f.required);
}

function isFieldVisible(
  f: SchemaField,
  values: Record<string, string>,
  schemaById: Map<string, SchemaField>,
  seen = new Set<string>(),
): boolean {
  if (typeof f.visibleFn === 'function' && !f.visibleFn(values)) return false;
  if (!f.showWhen) return true;
  if (seen.has(f.id)) return true;
  seen.add(f.id);
  const parent = schemaById.get(f.showWhen.field);
  if (parent && !isFieldVisible(parent, values, schemaById, seen)) return false;
  const actual = String(values[f.showWhen.field] ?? '').trim();
  if (f.showWhen.equals !== undefined && actual !== f.showWhen.equals) return false;
  if (f.showWhen.notEquals !== undefined && actual === f.showWhen.notEquals) return false;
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
  gateFields?: string[];
  gateHint?: string;
  sectionGridCols?: Record<string, number>;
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

  const [values, setValues] = useState<Record<string, string>>(() =>
    form ? buildInitialValues(form.schema) : {},
  );
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadingBlank, setDownloadingBlank] = useState(false);
  const [noticeAccepted, setNoticeAccepted] = useState(false);
  const [showNoticeError, setShowNoticeError] = useState(false);
  const noticeRef = useRef<HTMLDivElement | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [lastPdf, setLastPdf] = useState<{ blob: Blob; bytes: Uint8Array; fileName: string } | null>(null);
  const [previewMode, setPreviewMode] = useState<'live' | 'pdf'>('live');

  const effectiveSchema = useMemo(
    () => (form ? resolveEffectiveCascadingFields(form.schema) : []),
    [form],
  );

  const schemaById = useMemo(() => {
    const map = new Map<string, SchemaField>();
    for (const f of effectiveSchema) map.set(f.id, f);
    return map;
  }, [effectiveSchema]);

  const previewBodyHtml = useMemo(() => {
    if (!form) return '';
    try {
      const visibleValues: Record<string, string> = {};
      for (const f of effectiveSchema) {
        if (isFieldVisible(f, values, schemaById) && values[f.id] !== undefined) {
          visibleValues[f.id] = values[f.id];
        }
      }
      return form.template(visibleValues);
    } catch {
      return '';
    }
  }, [form, effectiveSchema, schemaById, values]);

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
    setValues((prev) => applyCascadingFieldChange(effectiveSchema, prev, fieldId, nextVal));
    if (fieldErrors[fieldId]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[fieldId];
        return copy;
      });
    }
    setFormError(null);
  };

  const topToggleFields = useMemo(
    () => form.schema.filter((f) => f.isTopToggle),
    [form],
  );

  const gateFieldDefs = useMemo(() => {
    if (!form?.gateFields?.length) return [];
    return form.gateFields
      .map((gid) => schemaById.get(gid))
      .filter((x): x is SchemaField => Boolean(x));
  }, [form, schemaById]);

  const gateFieldIdSet = useMemo(() => new Set(gateFieldDefs.map((f) => f.id)), [gateFieldDefs]);
  const gateLocked =
    gateFieldDefs.length > 0 &&
    gateFieldDefs.some((gf) => !String(values[gf.id] ?? '').trim());

  const validateRequired = (): boolean => {
    const errors: Record<string, string> = {};
    for (const f of form.schema) {
      if (f.isTopToggle || f.isToggleCard || f.isGate || gateFieldIdSet.has(f.id)) continue;
      if (!isFieldVisible(f, values, schemaById)) continue;
      const raw = String(values[f.id] ?? '').trim();
      const displayLabel = resolveFieldLabel(f, values);
      const isReq = resolveFieldRequired(f, values);
      if (f.type === 'dynamic_table') {
        const cols = f.tableColumns || [];
        let rows: Array<Record<string, string>> = [];
        try {
          const parsed = raw ? JSON.parse(raw) : [];
          rows = Array.isArray(parsed) ? parsed : [];
        } catch {
          rows = [];
        }
        const effectiveRows = rows.length > 0 ? rows : [{}];
        if (isReq) {
          for (let rIdx = 0; rIdx < effectiveRows.length; rIdx++) {
            const row = effectiveRows[rIdx] || {};
            for (const col of cols) {
              if (col.required && !String(row[col.key] ?? '').trim()) {
                errors[f.id] = `કૃપા કરીને "${displayLabel}" ની પંક્તિ ${rIdx + 1} માં "${col.label}" ભરો.`;
                break;
              }
            }
            if (errors[f.id]) break;
          }
        }
        continue;
      }
      if (isReq && !raw) {
        errors[f.id] = `કૃપા કરીને "${displayLabel}" ભરો.`;
        continue;
      }
      if (raw && typeof f.exactDigits === 'number') {
        const digitsOnly = raw
          .replace(/[૦-૯]/g, (d) => String('૦૧૨૩૪૫૬૭૮૯'.indexOf(d)))
          .replace(/[\s-]/g, '');
        if (!/^\d+$/.test(digitsOnly) || digitsOnly.length !== f.exactDigits) {
          errors[f.id] =
            f.exactDigitsError || `"${displayLabel}" બરાબર ${f.exactDigits} અંકનો હોવો જરૂરી છે.`;
          continue;
        }
      }
      if (raw && f.pattern) {
        try {
          const rx = new RegExp(f.pattern);
          if (!rx.test(raw)) {
            errors[f.id] = f.patternError || `"${displayLabel}" માન્ય ફોર્મેટમાં નથી.`;
            continue;
          }
        } catch {
          // ignore invalid regex
        }
      }
      if (raw && typeof f.min === 'number') {
        const num = parseNumericValue(raw);
        if (Number.isNaN(num) || num < f.min) {
          errors[f.id] = f.minError || `"${displayLabel}" ઓછામાં ઓછું ${f.min} હોવું જરૂરી છે.`;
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

  const handleDemoFill = () => {
    const demo = buildRandomHtmlFormData(effectiveSchema);
    if (gateFieldDefs.length > 0) {
      for (const gf of gateFieldDefs) {
        const existing = String(values[gf.id] ?? '').trim();
        demo[gf.id] = existing || (gf.options?.[0] ?? '');
      }
    }
    setValues(demo);
    const allGroups: Record<string, boolean> = {};
    for (const f of form.schema) {
      if (f.extraGroup) allGroups[f.extraGroup] = true;
    }
    setExpandedGroups(allGroups);
    setFieldErrors({});
    setFormError(null);
  };

  const handleReset = () => {
    setValues(buildInitialValues(form.schema));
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
    if (!noticeAccepted) {
      setShowNoticeError(true);
      noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
        {/* Designer Form Header Card (accent stripe + Back + Info + Demo Fill + Reset) */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          <div className="h-1 w-full bg-gradient-to-r from-brand-blue via-brand-blue to-brand-orange" />

          <div className="p-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Title row with inline Back pill on mobile */}
            <div className="flex items-start gap-2.5 sm:gap-3 min-w-0">
              <Link
                to="/all-forms"
                aria-label="Back to forms"
                className="mt-0.5 inline-flex h-9 w-9 sm:w-auto sm:px-3 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 text-brand-blue hover:border-brand-blue hover:bg-blue-50 text-xs font-bold transition whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">પાછા</span>
              </Link>

              <div className="min-w-0 flex-1">
                <h1 className="text-[15px] sm:text-xl font-extrabold text-[#0a2540] leading-snug break-words">
                  {form.title}
                </h1>
                {form.titleEn && (
                  <p className="text-[11px] sm:text-xs font-medium text-slate-500 mt-0.5 leading-snug break-words">
                    {form.titleEn}
                  </p>
                )}
              </div>
            </div>

            {/* Desktop inline utility controls */}
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Form source and info"
                onClick={() => setShowInfoModal(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-blue-200/80 bg-blue-50 px-3 text-xs font-bold text-brand-blue hover:bg-blue-100 transition cursor-pointer whitespace-nowrap"
              >
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span>માહિતી</span>
              </button>
              <button
                type="button"
                onClick={handleDemoFill}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue transition cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5 text-brand-orange shrink-0" />
                <span>ડેમો ભરો</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-orange-200/90 bg-orange-50 px-3 text-xs font-bold text-[#c2410c] hover:bg-orange-100 transition cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                <span>નવું ફોર્મ ભરો</span>
              </button>
            </div>
          </div>

          {/* Mobile balanced 3-segment action strip (zero ugly wrapping!) */}
          <div className="sm:hidden border-t border-slate-100 bg-slate-50/80 px-2.5 py-2 grid grid-cols-3 gap-1.5">
            <button
              type="button"
              aria-label="Form source and info"
              onClick={() => setShowInfoModal(true)}
              className="inline-flex min-h-9.5 items-center justify-center gap-1 rounded-xl border border-blue-200/80 bg-blue-50/90 px-1.5 text-[11.5px] font-bold text-brand-blue active:bg-blue-100 transition cursor-pointer whitespace-nowrap"
            >
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>માહિતી</span>
            </button>
            <button
              type="button"
              onClick={handleDemoFill}
              className="inline-flex min-h-9.5 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-1.5 text-[11.5px] font-bold text-slate-700 active:bg-slate-100 transition cursor-pointer whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5 text-brand-orange shrink-0" />
              <span>ડેમો ભરો</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="નવું ફોર્મ ભરો"
              className="inline-flex min-h-9.5 items-center justify-center gap-1 rounded-xl border border-orange-200/90 bg-orange-50/90 px-1.5 text-[11.5px] font-bold text-[#c2410c] active:bg-orange-100 transition cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" />
              <span>નવું ફોર્મ</span>
            </button>
          </div>
        </div>

        {/* First-step Gate Card (shown only when form declares gateFields) */}
        {gateFieldDefs.length > 0 && (
          <>
            <FormGateCard
              fields={gateFieldDefs}
              values={values}
              onSelect={handleChange}
              hint={form.gateHint}
            />
            {gateLocked && (
              <div className="space-y-3">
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
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={downloadingBlank}
                    onClick={handleDownloadBlankPdf}
                    className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-brand-blue bg-white hover:bg-blue-50 text-brand-blue font-bold text-sm px-4 shadow-xs disabled:opacity-60 transition cursor-pointer"
                  >
                    {downloadingBlank ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    {downloadingBlank ? 'ખાલી PDF...' : 'ખાલી ફોર્મ ડાઉનલોડ કરો'}
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Optional Top Toggle Card (e.g. Form #61 self-patient toggle) */}
        {!gateLocked && topToggleFields.length > 0 && (
          <FormToggleCard
            fields={topToggleFields}
            values={values}
            onToggle={handleChange}
          />
        )}

        {/* Full-Width Sectioned Form Cards (3-column responsive grid, no Preview pane) */}
        {!gateLocked && (
        <div className="space-y-4">
            {formError && (
              <div className="rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-semibold text-red-800 flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {(() => {
              type RenderBlock =
                | { type: 'section'; title: string; fields: SchemaField[] }
                | { type: 'toggle'; field: SchemaField };

              const blocks: RenderBlock[] = [];
              const sectionIndexMap = new Map<string, number>();

              for (const f of effectiveSchema) {
                if (f.isTopToggle || f.isGate || gateFieldIdSet.has(f.id)) continue;
                if (!isFieldVisible(f, values, schemaById)) continue;
                if (f.isToggleCard) {
                  blocks.push({ type: 'toggle', field: f });
                  continue;
                }
                const sec = resolveFieldSection(f, values);
                const existingIdx = sectionIndexMap.get(sec);
                if (existingIdx === undefined) {
                  sectionIndexMap.set(sec, blocks.length);
                  blocks.push({ type: 'section', title: sec, fields: [f] });
                } else {
                  const target = blocks[existingIdx];
                  if (target.type === 'section') target.fields.push(f);
                }
              }

              let renderedSectionCount = 0;

              return blocks.map((block) => {
                if (block.type === 'toggle') {
                  const tf = block.field;
                  return (
                    <FormToggleCard
                      key={`toggle-${tf.id}`}
                      fields={[
                        {
                          id: tf.id,
                          label: resolveFieldLabel(tf, values),
                          checkedValue: 'હા',
                          uncheckedValue: tf.uncheckedValue ?? '',
                        },
                      ]}
                      values={values}
                      onToggle={handleChange}
                    />
                  );
                }

                const secTitle = block.title;
                const secFields = [...block.fields].sort((a, b) => {
                  const oa = typeof a.orderFn === 'function' ? a.orderFn(values) : 0;
                  const ob = typeof b.orderFn === 'function' ? b.orderFn(values) : 0;
                  return oa - ob;
                });
                const secIdx = renderedSectionCount++;
                const secCols = form.sectionGridCols?.[secTitle] ?? 3;
                const gridCls =
                  secCols === 12
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-start'
                    : secCols === 4
                      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start'
                      : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start';
                const seenCollapsed = new Set<string>();
                const seenExpandedHeader = new Set<string>();
                const seenTableGroups = new Set<string>();

                return (
                  <div
                    key={secTitle}
                    className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                      <h2 className="border-l-4 border-brand-blue pl-2.5 text-sm sm:text-base font-extrabold text-brand-blue">
                        {secTitle}
                      </h2>
                      {secIdx === 0 && (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-brand-orange cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> સાફ કરો
                        </button>
                      )}
                    </div>

                    <div className={gridCls}>
                      {secFields.map((f) => {
                        if (f.tableGroup) {
                          if (seenTableGroups.has(f.tableGroup)) return null;
                          seenTableGroups.add(f.tableGroup);
                          const groupFields = secFields.filter((gf) => gf.tableGroup === f.tableGroup);
                          const colOrder: string[] = [];
                          const colWidths: Record<string, string> = {};
                          const colRequired: Record<string, boolean> = {};
                          const rowMap = new Map<number, Map<string, SchemaField>>();
                          for (const gf of groupFields) {
                            const colKey = gf.tableColLabel || gf.label;
                            if (!colOrder.includes(colKey)) {
                              colOrder.push(colKey);
                              if (gf.tableColWidth) colWidths[colKey] = gf.tableColWidth;
                            }
                            if (resolveFieldRequired(gf, values)) colRequired[colKey] = true;
                            const rNum = gf.tableRow ?? 1;
                            if (!rowMap.has(rNum)) rowMap.set(rNum, new Map());
                            rowMap.get(rNum)!.set(colKey, gf);
                          }
                          const sortedRows = Array.from(rowMap.entries()).sort((a, b) => a[0] - b[0]);

                          return (
                            <div key={`tbl-${f.tableGroup}`} className="col-span-full space-y-3">
                              {/* Mobile stacked cards (< 768px) — zero horizontal scrolling */}
                              <div className="md:hidden space-y-3">
                                {sortedRows.map(([rowNum, cells]) => (
                                  <div
                                    key={`m-${rowNum}`}
                                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 space-y-2.5"
                                  >
                                    <div className="text-xs font-extrabold text-brand-blue">ક્રમ નં. {rowNum}</div>
                                    {colOrder.map((colKey) => {
                                      const cellField = cells.get(colKey);
                                      if (!cellField) return null;
                                      const cellErr = fieldErrors[cellField.id];
                                      return (
                                        <div key={`m-${rowNum}-${colKey}`} className="space-y-1">
                                          <label
                                            htmlFor={`hfm-${cellField.id}`}
                                            className="block text-xs font-bold text-slate-700"
                                          >
                                            {colKey}
                                            {colRequired[colKey] && <span className="text-red-600 ml-0.5">*</span>}
                                          </label>
                                          <input
                                            id={`hfm-${cellField.id}`}
                                            type={cellField.type === 'number' ? 'text' : cellField.type}
                                            inputMode={cellField.type === 'number' ? 'numeric' : undefined}
                                            value={values[cellField.id] ?? ''}
                                            placeholder={cellField.example || cellField.placeholder || ''}
                                            onChange={(e) => handleChange(cellField.id, e.target.value)}
                                            className={`w-full min-h-10 rounded-lg border px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue ${
                                              cellErr ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                                            }`}
                                          />
                                          {cellErr && <p className="text-xs font-bold text-red-600">{cellErr}</p>}
                                        </div>
                                      );
                                    })}
                                  </div>
                                ))}
                              </div>

                              {/* Desktop/tablet bordered table (>= 768px) */}
                              <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200">
                                <table className="w-full min-w-[540px] border-collapse text-sm">
                                  <thead>
                                    <tr className="bg-slate-50 text-slate-800">
                                      <th className="w-16 border-b border-r border-slate-200 px-3 py-2.5 text-center text-xs sm:text-sm font-extrabold">
                                        ક્રમ નં.
                                      </th>
                                      {colOrder.map((colKey, cIdx) => (
                                        <th
                                          key={colKey}
                                          style={colWidths[colKey] ? { width: colWidths[colKey] } : undefined}
                                          className={`border-b border-slate-200 px-3 py-2.5 text-center text-xs sm:text-sm font-extrabold ${
                                            cIdx < colOrder.length - 1 ? 'border-r' : ''
                                          }`}
                                        >
                                          {colKey}
                                          {colRequired[colKey] && <span className="text-red-600 ml-0.5">*</span>}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {sortedRows.map(([rowNum, cells], rIdx) => (
                                      <tr key={rowNum} className="bg-white">
                                        <td
                                          className={`border-r border-slate-200 px-3 py-2.5 text-center text-sm font-extrabold text-slate-800 ${
                                            rIdx < sortedRows.length - 1 ? 'border-b' : ''
                                          }`}
                                        >
                                          {rowNum}
                                        </td>
                                        {colOrder.map((colKey, cIdx) => {
                                          const cellField = cells.get(colKey);
                                          const cellErr = cellField ? fieldErrors[cellField.id] : undefined;
                                          return (
                                            <td
                                              key={colKey}
                                              className={`px-3 py-2 align-top ${
                                                cIdx < colOrder.length - 1 ? 'border-r border-slate-200' : ''
                                              } ${rIdx < sortedRows.length - 1 ? 'border-b border-slate-200' : ''}`}
                                            >
                                              {cellField ? (
                                                <div className="space-y-1">
                                                  <input
                                                    id={`hf-${cellField.id}`}
                                                    type={cellField.type === 'number' ? 'text' : cellField.type}
                                                    inputMode={cellField.type === 'number' ? 'numeric' : undefined}
                                                    value={values[cellField.id] ?? ''}
                                                    placeholder={cellField.example || cellField.placeholder || ''}
                                                    aria-label={`${rowNum}. ${colKey}`}
                                                    onChange={(e) => handleChange(cellField.id, e.target.value)}
                                                    className={`w-full min-h-10 rounded-lg border px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue ${
                                                      cellErr ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                                                    }`}
                                                  />
                                                  {cellErr && (
                                                    <p className="text-xs font-bold text-red-600">{cellErr}</p>
                                                  )}
                                                </div>
                                              ) : null}
                                            </td>
                                          );
                                        })}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          );
                        }

                        if (f.extraGroup && !expandedGroups[f.extraGroup]) {
                          if (seenCollapsed.has(f.extraGroup)) return null;
                          seenCollapsed.add(f.extraGroup);
                          return (
                            <button
                              key={`add-${f.extraGroup}`}
                              type="button"
                              onClick={() => setExpandedGroups((prev) => ({ ...prev, [f.extraGroup!]: true }))}
                              className="col-span-full w-full min-h-11 flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand-blue/50 bg-blue-50/40 px-3 py-2.5 text-sm font-bold text-brand-blue hover:bg-blue-50 cursor-pointer"
                            >
                              <Plus className="w-4 h-4 shrink-0" /> {f.extraGroupLabel || 'વધારાની વિગત ઉમેરો'}
                            </button>
                          );
                        }

                        const showGroupHeader = Boolean(f.extraGroup && !seenExpandedHeader.has(f.extraGroup));
                        if (f.extraGroup) seenExpandedHeader.add(f.extraGroup);

                        const val = values[f.id] ?? '';
                        const err = fieldErrors[f.id];
                        const isWide =
                          !f.inlineField &&
                          (f.type === 'textarea' ||
                            f.type === 'photo_upload' ||
                            f.type === 'checkbox' ||
                            f.type === 'radio_cards' ||
                            f.type === 'dynamic_table');
                        const dynSpan = typeof f.colSpanFn === 'function' ? f.colSpanFn(values) : 1;
                        const spanCls = isWide
                          ? 'col-span-full'
                          : secCols === 12
                            ? dynSpan >= 12
                              ? 'col-span-full'
                              : dynSpan === 6
                                ? 'sm:col-span-2 lg:col-span-6'
                                : dynSpan === 4
                                  ? 'sm:col-span-1 lg:col-span-4'
                                  : dynSpan === 2
                                    ? 'sm:col-span-1 lg:col-span-2'
                                    : 'sm:col-span-1 lg:col-span-3'
                            : dynSpan >= 3
                              ? 'col-span-full'
                              : dynSpan === 2
                                ? 'md:col-span-2 lg:col-span-2'
                                : '';
                        const inputCls = `w-full min-h-11 rounded-xl border px-3.5 py-2.5 text-[15px] leading-normal text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue ${
                          err ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
                        }`;

                        return (
                          <React.Fragment key={f.id}>
                            {showGroupHeader && f.extraGroup && (
                              <div className="col-span-full flex items-center justify-between pt-3 mt-1 border-t border-slate-200">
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
                            <div className={`space-y-1.5 ${spanCls}`}>
                              {f.type === 'checkbox' ? (
                                f.isInlineOrangeCheckbox ? (
                                  <div className={f.inlineField ? 'pt-6' : ''}>
                                    <button
                                      type="button"
                                      role="checkbox"
                                      aria-checked={val === 'હા'}
                                      onClick={() => handleChange(f.id, val === 'હા' ? '' : 'હા')}
                                      className={`inline-flex max-w-full items-center gap-2.5 text-left cursor-pointer select-none rounded-xl transition focus:outline-none focus:ring-2 focus:ring-brand-blue/25 ${
                                        f.inlineField
                                          ? 'w-full min-h-12 justify-between border border-slate-300 bg-white px-3.5 py-2 hover:border-brand-orange/60'
                                          : 'min-h-9 py-1 hover:bg-orange-50/70'
                                      }`}
                                    >
                                      <span className="text-sm font-extrabold text-brand-orange leading-snug">
                                        {resolveFieldLabel(f, values)}
                                      </span>
                                      <span
                                        aria-hidden="true"
                                        className={`inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border-2 transition-colors ${
                                          val === 'હા'
                                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                                            : 'border-slate-500 bg-white text-transparent'
                                        }`}
                                      >
                                        <svg viewBox="0 0 12 10" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.5">
                                          <path d="M1 5l3.2 3.2L11 1.5" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                      </span>
                                    </button>
                                  </div>
                                ) : (
                                  <label
                                    htmlFor={`hf-${f.id}`}
                                    className="inline-flex min-h-11 max-w-full cursor-pointer select-none items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-bold text-slate-900 hover:border-brand-blue transition"
                                  >
                                    <input
                                      id={`hf-${f.id}`}
                                      type="checkbox"
                                      checked={val === 'હા'}
                                      onChange={(e) => handleChange(f.id, e.target.checked ? 'હા' : '')}
                                      className="h-5 w-5 shrink-0 cursor-pointer accent-brand-blue"
                                    />
                                    <span>{resolveFieldLabel(f, values)}</span>
                                  </label>
                                )
                              ) : f.type === 'dynamic_table' ? null : (
                                <label htmlFor={`hf-${f.id}`} className="block text-sm font-bold text-slate-800">
                                  {resolveFieldLabel(f, values)}
                                  {resolveFieldRequired(f, values) && <span className="text-red-600 ml-1">*</span>}
                                </label>
                              )}

                        {f.type === 'checkbox' ? null : f.type === 'dynamic_table' ? (
                          (() => {
                            const cols = f.tableColumns || [];
                            const minRows = f.minRows ?? 1;
                            let rows: Array<Record<string, string>> = [];
                            try {
                              const parsed = val ? JSON.parse(val) : [];
                              rows = Array.isArray(parsed) && parsed.length > 0 ? parsed : [{}];
                            } catch {
                              rows = [{}];
                            }
                            const setRows = (nextRows: Array<Record<string, string>>) => {
                              handleChange(f.id, JSON.stringify(nextRows));
                            };
                            const updateCell = (rIdx: number, colKey: string, nextVal: string) => {
                              const next = rows.map((r, i) => (i === rIdx ? { ...r, [colKey]: nextVal } : r));
                              setRows(next);
                            };
                            const addRow = () => setRows([...rows, {}]);
                            const removeRow = (rIdx: number) => {
                              if (rows.length <= minRows) {
                                setRows([{}]);
                                return;
                              }
                              setRows(rows.filter((_, i) => i !== rIdx));
                            };
                            return (
                              <div className="space-y-3">
                                {/* Mobile stacked cards (< 768px) */}
                                <div className="md:hidden space-y-3">
                                  {rows.map((row, rIdx) => (
                                    <div key={`dm-${rIdx}`} className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 space-y-2.5">
                                      <div className="flex items-center justify-between">
                                        <span className="text-xs font-extrabold text-brand-blue">ક્રમ {rIdx + 1}</span>
                                        <button
                                          type="button"
                                          aria-label={`પંક્તિ ${rIdx + 1} કાઢો`}
                                          onClick={() => removeRow(rIdx)}
                                          className="inline-flex h-8 w-10 items-center justify-center rounded-lg bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                      {cols.map((col) => (
                                        <div key={`dm-${rIdx}-${col.key}`} className="space-y-1">
                                          <label className="block text-xs font-bold text-slate-700">
                                            {col.label}
                                            {col.required && <span className="text-red-600 ml-0.5">*</span>}
                                          </label>
                                          <input
                                            type={col.type === 'number' ? 'text' : 'text'}
                                            inputMode={col.type === 'number' ? 'numeric' : undefined}
                                            value={row[col.key] ?? ''}
                                            placeholder={col.example || col.placeholder || ''}
                                            onChange={(e) => updateCell(rIdx, col.key, e.target.value)}
                                            className="w-full min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                                          />
                                        </div>
                                      ))}
                                    </div>
                                  ))}
                                </div>

                                {/* Desktop bordered dynamic table (>= 768px) */}
                                <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200">
                                  <table className="w-full min-w-[600px] border-collapse text-sm">
                                    <thead>
                                      <tr className="bg-slate-50 text-slate-800">
                                        <th className="w-14 border-b border-r border-slate-200 px-2.5 py-2.5 text-center text-xs sm:text-sm font-extrabold">ક્રમ</th>
                                        {cols.map((col) => (
                                          <th
                                            key={col.key}
                                            style={col.width ? { width: col.width } : undefined}
                                            className="border-b border-r border-slate-200 px-3 py-2.5 text-center text-xs sm:text-sm font-extrabold"
                                          >
                                            {col.label}
                                            {col.required && <span className="text-red-600 ml-0.5">*</span>}
                                          </th>
                                        ))}
                                        <th className="w-20 border-b border-slate-200 px-2.5 py-2.5 text-center text-xs sm:text-sm font-extrabold">નિકાલ</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {rows.map((row, rIdx) => (
                                        <tr key={`dd-${rIdx}`} className="bg-white">
                                          <td className={`border-r border-slate-200 px-2.5 py-2 text-center text-sm font-extrabold text-slate-800 ${rIdx < rows.length - 1 ? 'border-b' : ''}`}>
                                            {rIdx + 1}
                                          </td>
                                          {cols.map((col) => (
                                            <td
                                              key={`dd-${rIdx}-${col.key}`}
                                              className={`border-r border-slate-200 px-3 py-2 ${rIdx < rows.length - 1 ? 'border-b' : ''}`}
                                            >
                                              <input
                                                id={rIdx === 0 ? `hf-${f.id}-${col.key}` : undefined}
                                                type="text"
                                                inputMode={col.type === 'number' ? 'numeric' : undefined}
                                                value={row[col.key] ?? ''}
                                                placeholder={col.example || col.placeholder || ''}
                                                aria-label={`${rIdx + 1}. ${col.label}`}
                                                onChange={(e) => updateCell(rIdx, col.key, e.target.value)}
                                                className="w-full min-h-10 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue"
                                              />
                                            </td>
                                          ))}
                                          <td className={`px-2.5 py-2 text-center ${rIdx < rows.length - 1 ? 'border-b border-slate-200' : ''}`}>
                                            <button
                                              type="button"
                                              aria-label={`પંક્તિ ${rIdx + 1} કાઢો`}
                                              onClick={() => removeRow(rIdx)}
                                              className="inline-flex h-9 w-12 items-center justify-center rounded-lg bg-red-600 text-white hover:bg-red-700 transition cursor-pointer"
                                            >
                                              <Trash2 className="w-4 h-4" />
                                            </button>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>

                                <div className="flex justify-end">
                                  <button
                                    type="button"
                                    onClick={addRow}
                                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-brand-blue hover:bg-blue-800 px-3.5 py-2 text-xs sm:text-sm font-bold text-white shadow-xs transition cursor-pointer"
                                  >
                                    <Plus className="w-4 h-4 text-brand-orange" /> {f.addRowLabel || 'પંક્તિ ઉમેરો'}
                                  </button>
                                </div>
                              </div>
                            );
                          })()
                        ) : f.type === 'radio_cards' ? (
                          <div
                            role="radiogroup"
                            aria-label={resolveFieldLabel(f, values)}
                            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                          >
                            {(f.options || []).map((opt) => {
                              const optLabel = f.optionLabels?.[opt] || opt;
                              const selected = val === opt;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  role="radio"
                                  aria-checked={selected}
                                  onClick={() => handleChange(f.id, opt)}
                                  className={`flex min-h-12 w-full items-center gap-3 rounded-xl border-2 px-4 py-2.5 text-left text-sm font-bold transition cursor-pointer ${
                                    selected
                                      ? 'border-[#1d4ed8] bg-blue-50/50 text-[#0a2540]'
                                      : 'border-slate-300 bg-white text-slate-700 hover:border-brand-blue/50'
                                  }`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className={`inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border-2 ${
                                      selected ? 'border-[#1d4ed8]' : 'border-slate-400'
                                    }`}
                                  >
                                    {selected && <span className="h-2.5 w-2.5 rounded-full bg-[#1d4ed8]" />}
                                  </span>
                                  <span>{optLabel}</span>
                                </button>
                              );
                            })}
                          </div>
                        ) : f.type === 'photo_upload' ? (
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
                            maxLength={f.maxLength}
                            placeholder={f.example || f.placeholder || ''}
                            onChange={(e) => {
                              const next = f.autoUppercase ? e.target.value.toUpperCase() : e.target.value;
                              handleChange(f.id, next);
                            }}
                            className={inputCls}
                          />
                        ) : f.type === 'select' || f.optionsSource ? (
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
                        ) : f.type === 'date' ? (
                          <DatePickerInput
                            id={`hf-${f.id}`}
                            value={val}
                            onChange={(next) => handleChange(f.id, next)}
                            required={resolveFieldRequired(f, values)}
                            lang="gu"
                            label={resolveFieldLabel(f, values)}
                            placeholder={f.example || f.placeholder || 'તારીખ પસંદ કરો (DD/MM/YYYY)'}
                            outputFormat="YYYY-MM-DD"
                            inputClassName={`${inputCls} pr-16 caret-transparent cursor-pointer`}
                          />
                        ) : (
                          <input
                            id={`hf-${f.id}`}
                            type={f.type === 'number' ? 'text' : f.type}
                            inputMode={f.type === 'tel' ? 'tel' : f.type === 'number' ? 'numeric' : undefined}
                            value={val}
                            maxLength={f.maxLength}
                            placeholder={f.example || f.placeholder || ''}
                            onChange={(e) => {
                              const next = f.autoUppercase ? e.target.value.toUpperCase() : e.target.value;
                              handleChange(f.id, next);
                            }}
                            className={inputCls}
                          />
                        )}

                              {err && <p className="text-xs font-bold text-red-600">{err}</p>}
                            </div>
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>
                );
              });
            })()}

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

            {/* Bottom Actions — ONLY 2 clean equal-height buttons */}
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center sm:justify-end gap-2.5">
                <button
                  type="button"
                  disabled={downloadingBlank}
                  onClick={handleDownloadBlankPdf}
                  className="order-2 sm:order-1 min-h-12 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border-2 border-brand-blue bg-white hover:bg-blue-50 text-brand-blue font-bold text-sm px-5 shadow-xs disabled:opacity-60 transition cursor-pointer whitespace-nowrap"
                >
                  {downloadingBlank ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
                  <span>{downloadingBlank ? 'ખાલી PDF...' : 'ખાલી ફોર્મ ડાઉનલોડ કરો'}</span>
                </button>
                <button
                  type="button"
                  disabled={downloading}
                  onClick={handleDownloadPdf}
                  className="order-1 sm:order-2 min-h-12 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand-blue hover:bg-blue-800 text-white font-bold text-sm px-6 shadow-sm disabled:opacity-60 transition cursor-pointer whitespace-nowrap"
                >
                  {downloading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
                  <span>{downloading ? 'PDF બની રહી છે...' : 'PDF ડાઉનલોડ કરો'}</span>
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

            {/* Live True-A4 Preview Section (no Preview button, always visible below form) */}
            <div
              id="form-a4-preview"
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                <h2 className="border-l-4 border-brand-blue pl-2.5 text-sm sm:text-base font-extrabold text-brand-blue">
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
              <div className="rounded-xl">
                {previewMode === 'pdf' && lastPdf ? (
                  <PdfPagesCanvasPreview pdfBytes={lastPdf.bytes} />
                ) : (
                  <HtmlA4Preview formId={form.id} bodyHtml={previewBodyHtml} />
                )}
              </div>
            </div>
        </div>
        )}
      </div>
    </div>
  );
}
