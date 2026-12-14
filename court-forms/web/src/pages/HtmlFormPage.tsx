import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, Download, ExternalLink, Eye, FileText, Loader2, Plus, RotateCcw, ShieldAlert, Trash2, Zap } from 'lucide-react';
import { forms } from '../../forms/registry.js';
import printCss from '../../shared/print.css.js';
import { apiUrl, getAuthToken } from '../lib/api';
import { buildRandomHtmlFormData } from '../lib/htmlFormDemoFill';

const IS_PREVIEW_BUILD = import.meta.env.VITE_IS_PREVIEW === 'true';

type SchemaField = {
  id: string;
  label: string;
  example?: string;
  type: 'text' | 'textarea' | 'date' | 'tel' | 'number' | 'select';
  options?: string[];
  required?: boolean;
  min?: number;
  minError?: string;
  extraGroup?: string;
  extraGroupLabel?: string;
};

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

export function HtmlFormPage({ forcedId }: { forcedId?: string } = {}) {
  const { id: paramId = '' } = useParams();
  const id = forcedId || paramId;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const previewKey = (searchParams.get('previewKey') || '').trim();

  const form = (Object.hasOwn(forms, id) ? (forms as Record<string, FormDef>)[id] : null) ?? null;
  const canAccess = Boolean(form && (form.status === 'approved' || previewKey));

  const [values, setValues] = useState<Record<string, string>>({});
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const previewDocHtml = useMemo(() => {
    if (!form) return '';
    return `<!doctype html><html lang="gu"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Gujarati:wght@400;700&display=swap" rel="stylesheet">
<style>${printCss}</style></head><body>${form.template(values)}</body></html>`;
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
    setValues((prev) => ({ ...prev, [fieldId]: nextVal }));
    if (fieldErrors[fieldId]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[fieldId];
        return copy;
      });
    }
    setFormError(null);
  };

  const validateRequired = (): boolean => {
    const errors: Record<string, string> = {};
    for (const f of form.schema) {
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

  const handlePreview = () => {
    if (!validateRequired()) return;
    setShowPreview(true);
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
  };

  const handleReset = () => {
    setValues({});
    setExpandedGroups({});
    setFieldErrors({});
    setFormError(null);
    setShowPreview(false);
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
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${form.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="container-app py-5 max-w-2xl space-y-5 font-sans">
      <div className="flex items-center justify-between gap-2">
        <Link to="/all-forms" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-blue">
          <ArrowLeft className="w-4 h-4" /> પાછા જાઓ
        </Link>
        {form.status === 'draft' && (
          <span className="rounded-full bg-amber-100 text-amber-800 px-3 py-1 text-xs font-bold">
            DRAFT PREVIEW v{form.version}
          </span>
        )}
      </div>

      {/* Play Store Non-Government Disclaimer + Official Source */}
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 space-y-1.5">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <p className="font-bold">
              અસ્વીકરણ (Disclaimer): અમે સરકારી સંસ્થા નથી અને સરકારનું પ્રતિનિધિત્વ કરતા નથી.
            </p>
            <p className="mt-1">
              સત્તાવાર સ્ત્રોત:{' '}
              <a
                href={form.officialSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-brand-blue underline inline-flex items-center gap-1"
              >
                {form.officialSourceLabel} <ExternalLink className="w-3 h-3" />
              </a>{' '}
              •{' '}
              <Link to="/privacy" className="font-bold text-brand-blue underline">
                Privacy Policy
              </Link>
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-snug">{form.title}</h1>
            <p className="text-xs text-slate-500 mt-1">
              {form.titleEn} • આવૃત્તિ v{form.version} ({form.updatedAt})
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-slate-400 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> સાફ કરો
            </button>
            {IS_PREVIEW_BUILD && (
              <button
                type="button"
                onClick={handleDemoFill}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-orange cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-brand-orange" /> ડેમો ભરો (Auto-Fill)
              </button>
            )}
          </div>
        </div>

        {formError && (
          <div className="rounded-xl border border-red-300 bg-red-50 p-3.5 text-sm font-semibold text-red-800 flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <div className="space-y-4">
          {(() => {
            const seenCollapsed = new Set<string>();
            const seenExpandedHeader = new Set<string>();

            return form.schema.map((f) => {
              if (f.extraGroup && !expandedGroups[f.extraGroup]) {
                if (seenCollapsed.has(f.extraGroup)) return null;
                seenCollapsed.add(f.extraGroup);
                return (
                  <button
                    key={`add-${f.extraGroup}`}
                    type="button"
                    onClick={() => setExpandedGroups((prev) => ({ ...prev, [f.extraGroup!]: true }))}
                    className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-brand-blue/50 bg-blue-50/50 px-3 py-2.5 text-sm font-bold text-brand-blue hover:bg-blue-50 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> {f.extraGroupLabel || 'Add member'}
                  </button>
                );
              }

              const showGroupHeader = Boolean(f.extraGroup && !seenExpandedHeader.has(f.extraGroup));
              if (f.extraGroup) seenExpandedHeader.add(f.extraGroup);

              const val = values[f.id] ?? '';
              const err = fieldErrors[f.id];
              const inputCls = `w-full rounded-xl border px-3.5 py-3 text-[16px] leading-normal text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue ${
                err ? 'border-red-500 bg-red-50/40' : 'border-slate-300'
              }`;

              return (
                <div key={f.id} className="space-y-1.5">
                  {showGroupHeader && f.extraGroup && (
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="text-xs font-extrabold text-brand-blue uppercase tracking-wide">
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
                  <label htmlFor={`hf-${f.id}`} className="block text-[15px] font-bold text-slate-800">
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

                  {f.example && f.type !== 'select' && f.type !== 'date' && (
                    <p className="text-xs text-slate-500">{f.example}</p>
                  )}
                  {err && <p className="text-xs font-bold text-red-600">{err}</p>}
                </div>
              );
            });
          })()}
        </div>

        <div className="pt-2 space-y-3">
          <button
            type="button"
            onClick={handlePreview}
            className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-brand-blue bg-blue-50 text-brand-blue font-bold text-[16px] py-3.5 px-4 active:scale-[0.99] transition"
          >
            <Eye className="w-5 h-5" /> PDF ડાઉનલોડ પહેલા પૂર્વાવલોકન જુઓ (Preview)
          </button>

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPdf}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand-blue text-white font-bold text-[16px] py-3.5 px-4 shadow-md disabled:opacity-60 active:scale-[0.99] transition"
          >
            {downloading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
            {downloading ? 'A4 PDF બની રહી છે...' : 'A4 PDF ડાઉનલોડ કરો (Download PDF)'}
          </button>
        </div>
      </div>

      {showPreview && (
        <div className="rounded-2xl border border-slate-300 bg-white p-4 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">પૂર્વાવલોકન (A4 Print Preview)</h2>
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="text-xs font-bold text-slate-600 underline"
            >
              બંધ કરો
            </button>
          </div>
          <div className="border border-slate-300 rounded-xl overflow-hidden bg-slate-100">
            <iframe
              title="Form A4 Preview"
              srcDoc={previewDocHtml}
              className="w-full h-[640px] bg-white border-0"
            />
          </div>
        </div>
      )}
    </div>
  );
}
