import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ArrowLeft, CheckCircle2, Download, ExternalLink, FileText, Image as ImageIcon, Loader2, Printer, UserCheck, Zap } from 'lucide-react';
import { api, apiUrl } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import { activeVaultUserId, vaultDb, saveCreatedPdfToVault, type SavedProfile } from '../lib/localVault';
import { fillPdfOverlayInBrowser, generateRandomQaData, getFieldGuidance } from '../lib/pdfEngine';
import { compileFlowHtml } from '../lib/flowTemplate';
import { buildFlowPdfInBrowser, printFlowHtml } from '../lib/flowPdfClient';
import type { FormField, FormItem } from '../types';
import { SkewButton } from '../components/SkewButton';
import { BrandLoader } from '../components/BrandLoader';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

function PdfPagesCanvasPreview({ pdfBytes }: { pdfBytes: Uint8Array }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const box = containerRef.current;
      if (!box) return;
      box.innerHTML = '';
      setRendering(true);
      try {
        const doc = await pdfjsLib.getDocument({ data: pdfBytes.slice() }).promise;
        for (let pageNo = 1; pageNo <= doc.numPages; pageNo++) {
          if (cancelled) break;
          const page = await doc.getPage(pageNo);
          const viewport = page.getViewport({ scale: 1.35 });
          const wrapper = document.createElement('div');
          wrapper.className = 'mb-3 rounded-lg border border-slate-200 bg-white overflow-hidden shadow-xs';
          const label = document.createElement('div');
          label.className = 'bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600 border-b border-slate-200';
          label.textContent = `Page ${pageNo} of ${doc.numPages}`;
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.className = 'w-full h-auto block';
          wrapper.appendChild(label);
          wrapper.appendChild(canvas);
          box.appendChild(wrapper);
          const ctx = canvas.getContext('2d');
          if (ctx) await page.render({ canvasContext: ctx, viewport }).promise;
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pdfBytes]);

  return (
    <div>
      {rendering && (
        <p className="text-xs font-semibold text-brand-blue mb-2 flex items-center gap-1.5">
          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Rendering PDF pages cleanly...
        </p>
      )}
      <div ref={containerRef} className="max-h-[650px] overflow-y-auto pr-1" />
    </div>
  );
}

export function FormFillerPage() {
  const { slug = '' } = useParams();
  const { lang, t } = useLang();
  const [form, setForm] = useState<FormItem | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const [values, setValues] = useState<Record<string, string>>({});
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>();
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [lastPdfBytes, setLastPdfBytes] = useState<Uint8Array | null>(null);
  const [lastCompiledHtml, setLastCompiledHtml] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const uid = activeVaultUserId();
    Promise.all([
      api.getFormDetail(slug),
      vaultDb.profiles.where('userId').equals(uid).toArray(),
      vaultDb.drafts.get(`${uid}:${slug}`),
    ])
      .then(([detail, profs, draft]) => {
        setForm(detail.form);
        setFields(detail.fields.filter((f) => (f.field_type as string) !== 'signature'));
        setProfiles(profs);
        if (draft) {
          setValues(draft.values || {});
          setPhotoDataUrl(draft.photoDataUrl);
          setStatusMsg('Loaded your saved local draft.');
        }
      })
      .catch((e) => setError(e.message));
  }, [slug]);

  useEffect(() => {
    if (!form) return;
    const uid = activeVaultUserId();
    const timer = window.setTimeout(() => {
      vaultDb.drafts
        .put({
          id: `${uid}:${form.slug}`,
          userId: uid,
          formSlug: form.slug,
          formVersion: form.current_version,
          values,
          photoDataUrl,
          updatedAt: new Date().toISOString(),
        })
        .catch(() => undefined);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [form, values, photoDataUrl]);

  const sections = useMemo(() => {
    const map = new Map<string, { title: string; fields: FormField[] }>();
    for (const f of fields) {
      if (f.field_type === 'photo' && form?.has_photo_box !== 1) continue;
      const sid = f.section_id || 'applicant';
      if (!map.has(sid)) {
        map.set(sid, { title: f.section_gu || f.section_en || 'Details', fields: [] });
      }
      map.get(sid)!.fields.push(f);
    }
    return Array.from(map.entries());
  }, [fields, form]);

  const applyProfile = (profile: SavedProfile) => {
    const next = { ...values };
    for (const f of fields) {
      if (f.profile_binding && profile.fields[f.profile_binding]) {
        next[f.field_key] = profile.fields[f.profile_binding];
      } else if (profile.fields[f.field_key]) {
        next[f.field_key] = profile.fields[f.field_key];
      }
    }
    if (form?.has_photo_box === 1 && profile.photoDataUrl) {
      setPhotoDataUrl(profile.photoDataUrl);
    }
    setValues(next);
    setStatusMsg(`Filled from local profile "${profile.label}"!`);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoDataUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const generatePdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setGenerating(true);
    setError('');
    setStatusMsg('');
    setLastCompiledHtml(null);
    try {
      let pdfBytes: Uint8Array;
      let pageCount = form.page_count || 1;
      let usedFallbackOverlay = false;

      // Auto-compose combined postal address for Form 3 (Page 1 left address & Page 4 acknowledgment)
      const effectiveValues: Record<string, string> = { ...values };
      if (!effectiveValues.full_postal_address && (effectiveValues.address_building || effectiveValues.address_street)) {
        effectiveValues.full_postal_address = [
          effectiveValues.address_building,
          effectiveValues.address_street,
          effectiveValues.address_local_body,
          effectiveValues.address_town_city,
          effectiveValues.address_taluka,
          effectiveValues.address_district,
          effectiveValues.pin_code ? `PIN: ${effectiveValues.pin_code}` : '',
        ]
          .filter(Boolean)
          .join(', ');
      }

      if (form.render_mode === 'docx_flow') {
        let serverPdfBytes: Uint8Array | null = null;
        try {
          const genResp = await fetch(apiUrl(`/api/forms/${form.slug}/generate-pdf`), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ values: effectiveValues, photoDataUrl: photoDataUrl || null }),
          });
          const ct = genResp.headers.get('content-type') || '';
          if (genResp.ok && ct.includes('application/pdf')) {
            serverPdfBytes = new Uint8Array(await genResp.arrayBuffer());
          }
        } catch {
          // Network or offline error -> gracefully fall back to client overlay if blank.pdf exists
        }

        if (serverPdfBytes) {
          pdfBytes = serverPdfBytes;
          const doc = await pdfjsLib.getDocument({ data: serverPdfBytes.slice() }).promise.catch(() => null);
          if (doc) pageCount = doc.numPages;
        } else {
          const pdfUrl = apiUrl(`/api/cdn/pdfs/${form.slug}/v${form.current_version}/blank.pdf`);
          const resp = await fetch(pdfUrl);
          if (!resp.ok) throw new Error(`DOCX renderer unavailable and could not fetch blank PDF (${resp.status}).`);
          const blankBytes = new Uint8Array(await resp.arrayBuffer());
          const overlaid = await fillPdfOverlayInBrowser({
            blankPdfBytes: blankBytes,
            fields,
            values: effectiveValues,
            hasPhotoBox: form.has_photo_box === 1,
            photoDataUrl,
          });
          pdfBytes = overlaid.pdfBytes;
          pageCount = overlaid.pageCount;
          usedFallbackOverlay = true;
        }
      } else if (form.render_mode === 'html_flow') {
        let serverPdfBytes: Uint8Array | null = null;
        let compiledHtml: string | null = null;

        try {
          const genResp = await fetch(apiUrl(`/api/forms/${form.slug}/generate-pdf`), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ values, photoDataUrl: photoDataUrl || null }),
          });
          const ct = genResp.headers.get('content-type') || '';
          if (genResp.ok && ct.includes('application/pdf')) {
            serverPdfBytes = new Uint8Array(await genResp.arrayBuffer());
          } else if (ct.includes('application/json')) {
            const payload = (await genResp.json().catch(() => ({}))) as { compiled_html?: string };
            if (payload.compiled_html) compiledHtml = payload.compiled_html;
          }
        } catch {
          // Offline or network error -> fall back cleanly to cached/local template compile
        }

        if (!compiledHtml) {
          const tplUrl = apiUrl(`/api/cdn/templates/${form.slug}/v${form.current_version}/template.html`);
          const tplResp = await fetch(tplUrl);
          if (!tplResp.ok) throw new Error(`Could not fetch flow template (${tplResp.status}).`);
          const templateHtml = await tplResp.text();
          compiledHtml = compileFlowHtml({
            templateHtml,
            values,
            photoDataUrl,
            hasPhotoBox: form.has_photo_box === 1,
            embedGoogleFonts: true,
          });
        }
        setLastCompiledHtml(compiledHtml);

        if (serverPdfBytes) {
          pdfBytes = serverPdfBytes;
          const doc = await pdfjsLib.getDocument({ data: serverPdfBytes.slice() }).promise.catch(() => null);
          if (doc) pageCount = doc.numPages;
        } else {
          const built = await buildFlowPdfInBrowser({ compiledHtml });
          pdfBytes = built.pdfBytes;
          pageCount = built.pageCount;
        }
      } else {
        const pdfUrl = apiUrl(`/api/cdn/pdfs/${form.slug}/v${form.current_version}/blank.pdf`);
        const resp = await fetch(pdfUrl);
        if (!resp.ok) throw new Error(`Could not fetch blank PDF (${resp.status}).`);
        const blankBytes = new Uint8Array(await resp.arrayBuffer());

        const overlaid = await fillPdfOverlayInBrowser({
          blankPdfBytes: blankBytes,
          fields,
          values: effectiveValues,
          hasPhotoBox: form.has_photo_box === 1,
          photoDataUrl,
        });
        pdfBytes = overlaid.pdfBytes;
        pageCount = overlaid.pageCount;
      }

      setLastPdfBytes(pdfBytes);

      const fileName = `${form.slug}-${new Date().toISOString().slice(0, 10)}.pdf`;
      await saveCreatedPdfToVault({
        formId: form.id,
        formSlug: form.slug,
        formTitleEn: form.title_en,
        formTitleGu: form.title_gu,
        fileName,
        pageCount,
        pdfBytes,
      });
      await api.trackDownload(form.slug);
      setStatusMsg(
        usedFallbackOverlay
          ? t(
              'તમારી સત્તાવાર PDF તૈયાર છે (ઓફિશિયલ ફોર્મેટ મોડ) અને "મારી PDF" માં સેવ થઈ ગઈ છે!',
              'Your official PDF is ready (Official PDF format fallback) and saved securely to My PDFs!',
            )
          : t(
              'તમારી PDF તૈયાર છે અને "મારી PDF" માં સુરક્ષિત રીતે સેવ થઈ ગઈ છે!',
              'Your PDF is ready and saved securely to My PDFs on this device!',
            ),
      );
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  const downloadNow = () => {
    if (!lastPdfBytes || !form) return;
    const url = URL.createObjectURL(new Blob([lastPdfBytes as unknown as BlobPart], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${form.slug}-filled.pdf`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  };

  const openNewTab = () => {
    if (!lastPdfBytes) return;
    const url = URL.createObjectURL(new Blob([lastPdfBytes as unknown as BlobPart], { type: 'application/pdf' }));
    window.open(url, '_blank');
  };

  if (error && !form) {
    return (
      <div className="container-app py-12 text-center">
        <p className="text-red-600 font-bold">{error}</p>
        <Link to="/all-forms" className="text-brand-blue underline mt-3 inline-block">
          Back to All Forms
        </Link>
      </div>
    );
  }
  if (!form) {
    return (
      <div className="container-app py-10">
        <BrandLoader label={t('ફોર્મ વિઝાર્ડ તૈયાર થઈ રહ્યું છે...', 'Preparing form wizard...')} />
      </div>
    );
  }

  return (
    <div className="container-app py-8">
      {generating && (
        <BrandLoader
          fullScreen
          label={t('તૈયાર PDF બની રહી છે...', 'Generating print-ready PDF...')}
          sublabel={t('કૃપા કરી થોડી સેકન્ડ રાહ જુઓ', 'Please wait a moment')}
        />
      )}
      <Link to={`/forms/${form.slug}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline mb-4">
        <ArrowLeft className="w-4 h-4" /> {t('ફોર્મ વિગત પર પાછા જાઓ', 'Back to Form Summary')}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={generatePdf} className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl border border-[#ffad7a] bg-white p-5 shadow-md">
            <div className="flex flex-wrap justify-between items-start gap-2">
              <div>
                <span className="text-xs font-bold text-brand-orange">{form.official_form_code} • v{form.current_version}</span>
                <h1 className="text-xl font-extrabold text-brand-blue">{lang === 'en' ? form.title_en : form.title_gu}</h1>
                <p className="text-xs text-slate-500">{lang === 'en' ? form.title_gu : form.title_en}</p>
              </div>
              <button
                type="button"
                onClick={() => setValues(generateRandomQaData(fields))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-brand-orange cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-brand-orange" /> {t('ડેમો ભરો', 'Sample Demo Fill')}
              </button>
            </div>

            {profiles.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-600 flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-brand-blue" /> Fill from Saved Profile:
                </span>
                {profiles.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyProfile(p)}
                    className="rounded-full bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-brand-blue hover:bg-brand-blue hover:text-white transition cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {sections.map(([sid, sec]) => (
            <div key={sid} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <h2 className="font-bold text-sm text-brand-blue border-b border-slate-100 pb-2">{sec.title}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {sec.fields.map((f) => {
                  if (f.field_type === 'photo') {
                    return (
                      <div key={f.id} className="sm:col-span-2 rounded-xl border border-dashed border-brand-blue/50 bg-blue-50/40 p-4 flex flex-col sm:flex-row items-center gap-4">
                        <div className="w-20 h-24 rounded-lg border border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
                          {photoDataUrl ? (
                            <img src={photoDataUrl} alt="Passport preview" className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-7 h-7 text-slate-400" />
                          )}
                        </div>
                        <div className="flex-1 text-xs space-y-2">
                          <p className="font-bold text-slate-800">{f.label_gu} ({f.label_en})</p>
                          <p className="text-slate-500">Processed locally on your device — never uploaded to server.</p>
                          <input type="file" accept="image/*" onChange={handlePhotoUpload} className="block text-xs" />
                        </div>
                      </div>
                    );
                  }

                  if (f.field_type === 'checkbox') {
                    const checked = values[f.field_key] === 'true';
                    return (
                      <label key={f.id} className="sm:col-span-2 flex items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-2.5 cursor-pointer hover:bg-slate-50">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => setValues((v) => ({ ...v, [f.field_key]: e.target.checked ? 'true' : '' }))}
                          className="h-4 w-4 accent-brand-orange"
                        />
                        <span className="text-xs font-semibold text-slate-700">{f.label_gu} ({f.label_en})</span>
                      </label>
                    );
                  }

                  let opts: string[] = [];
                  if (f.field_type === 'dropdown') {
                    try {
                      opts = JSON.parse(f.options_json || '[]') as string[];
                    } catch {
                      opts = [];
                    }
                  }

                  const guidance = getFieldGuidance(f, lang);
                  const curVal = values[f.field_key] ?? '';

                  return (
                    <div key={f.id} className={f.field_key.includes('address') ? 'sm:col-span-2' : ''}>
                      <div className="flex flex-wrap items-start justify-between gap-1 mb-1">
                        <label className="block text-xs font-bold text-slate-700">
                          {lang === 'en' ? f.label_en : f.label_gu}
                          <span className="block text-[11px] font-normal text-slate-500">{lang === 'en' ? f.label_gu : f.label_en}</span>
                        </label>
                        {guidance.isShortBlank && guidance.maxChars && (
                          <span className="inline-flex items-center rounded-md bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            {t(`નાનો ખાલી ભાગ: ટૂંકું લખો (${curVal.length}/${guidance.maxChars})`, `Short blank (${curVal.length}/${guidance.maxChars})`)}
                          </span>
                        )}
                      </div>
                      {f.field_type === 'dropdown' && opts.length > 0 ? (
                        <select
                          required={f.is_required === 1}
                          value={curVal}
                          onChange={(e) => setValues((v) => ({ ...v, [f.field_key]: e.target.value }))}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-blue outline-none"
                        >
                          <option value="">-- પસંદ કરો --</option>
                          {opts.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      ) : (
                        <>
                          <input
                            type={f.field_type === 'number' ? 'number' : f.field_type === 'phone' ? 'tel' : 'text'}
                            required={f.is_required === 1}
                            maxLength={guidance.isShortBlank && guidance.maxChars ? guidance.maxChars : undefined}
                            placeholder={t(`દા.ત. ${guidance.exampleText}`, `e.g. ${guidance.exampleText}`)}
                            value={curVal}
                            onChange={(e) => setValues((v) => ({ ...v, [f.field_key]: e.target.value }))}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-blue outline-none"
                          />
                          <p className="mt-1 text-[11px] text-slate-500">
                            {t('ઉદાહરણ:', 'Example:')}{' '}
                            <span className="font-semibold text-slate-700">{guidance.exampleText}</span>
                          </p>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            {error && <p className="text-xs font-bold text-red-600">{error}</p>}
            {statusMsg && (
              <p className="flex items-center gap-1.5 text-xs font-bold text-green-700">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> {statusMsg}
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-1">
              <SkewButton type="submit" size="lg" disabled={generating}>
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                {generating ? t('PDF બની રહી છે...', 'Generating PDF...') : t('PDF બનાવો અને સેવ કરો', 'Generate & Save PDF')}
              </SkewButton>
              {lastPdfBytes && (
                <>
                  <button
                    type="button"
                    onClick={downloadNow}
                    className="inline-flex items-center gap-2 rounded-[0.3rem] border-2 border-green-700 bg-green-600 px-5 py-2 text-sm font-bold text-white hover:bg-green-700 cursor-pointer"
                  >
                    <Download className="w-4 h-4" /> {t('PDF ડાઉનલોડ કરો', 'Download Filled PDF')}
                  </button>
                  <button
                    type="button"
                    onClick={openNewTab}
                    className="inline-flex items-center gap-1.5 rounded-[0.3rem] border border-brand-blue px-4 py-2 text-sm font-bold text-brand-blue hover:bg-blue-50 cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" /> {t('નવી ટેબમાં ખોલો', 'Open Tab')}
                  </button>
                  {lastCompiledHtml && (
                    <button
                      type="button"
                      onClick={() => printFlowHtml(lastCompiledHtml)}
                      className="inline-flex items-center gap-1.5 rounded-[0.3rem] border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-bold text-slate-800 hover:border-brand-orange cursor-pointer"
                    >
                      <Printer className="w-4 h-4" /> {t('પ્રિન્ટ / વેક્ટર PDF', 'Print / Vector PDF')}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </form>

        {/* Sticky Live Multi-Page Canvas PDF Preview */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-md">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
            <h3 className="font-bold text-sm text-brand-blue font-exo">{t('PDF પ્રીવ્યૂ', 'PDF Preview')}</h3>
            <span className="text-[11px] font-semibold text-slate-500">{t('સીધું તમારા ડિવાઇસ પર', 'Instant On-Device Preview')}</span>
          </div>
          {lastPdfBytes ? (
            <PdfPagesCanvasPreview pdfBytes={lastPdfBytes} />
          ) : (
            <div className="h-[420px] rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center p-6 text-slate-500 text-xs space-y-2">
              <FileText className="w-10 h-10 text-brand-blue/40" />
              <p className="font-bold text-slate-700">
                {t('વિગતો ભરો અથવા "ડેમો ભરો" પર ક્લિક કરી "PDF બનાવો અને સેવ કરો" દબાવો.', 'Fill fields or click "Sample Demo Fill", then press "Generate & Save PDF".')}
              </p>
              <p>{t('તમામ ગુજરાતી અને અંગ્રેજી વિગતો સીધી તમારા ડિવાઇસ પર જ PDF માં ગોઠવાશે.', 'All Gujarati & English entries align cleanly onto every PDF page on your device.')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
