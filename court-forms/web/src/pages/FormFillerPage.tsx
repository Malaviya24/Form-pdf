import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { ArrowLeft, CheckCircle2, Download, ExternalLink, FileText, Image as ImageIcon, Info, Loader2, Printer, RotateCcw, UserCheck, X, Zap } from 'lucide-react';
import { api, apiUrl, fetchWithTimeout, PDF_TIMEOUT_MS, toUserFriendlyError } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import { GUJARAT_DISTRICTS, findDistrictByTaluka, findDistrictEntry, findTalukaEntry } from '../lib/gujaratLocations';
import { activeVaultUserId, vaultDb, saveCreatedPdfToVault, type SavedProfile } from '../lib/localVault';
import { fillPdfOverlayInBrowser, generateRandomQaData, getFieldGuidance } from '../lib/pdfEngine';
import { extractPrintedPdfHints } from '../lib/pdfDotGrid';
import { detectNumericConstraint, sanitizeByConstraint, validateByConstraint } from '../lib/fieldConstraints';
import { dedupeFormValues, dedupeRepeatedText, hasDuplicateText, shouldDedupeField } from '../lib/textDedupe';
import { compileFlowHtml } from '../lib/flowTemplate';
import { buildFlowPdfInBrowser, printFlowHtml } from '../lib/flowPdfClient';
import type { FormField, FormItem } from '../types';
import { SkewButton } from '../components/SkewButton';
import { BrandLoader } from '../components/BrandLoader';
import { DatePickerInput } from '../components/DatePickerInput';
import { ImportantNoticeCheckbox } from '../components/ImportantNoticeCheckbox';
import { PdfPagesCanvasPreview } from '../components/PdfPagesCanvasPreview';
import { downloadBlobFile } from '../lib/downloadFile';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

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
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [customLocFields, setCustomLocFields] = useState<Record<string, boolean>>({});
  const [standaloneTalukaDistrict, setStandaloneTalukaDistrict] = useState<Record<string, string>>({});
  const [expandedOptionalSections, setExpandedOptionalSections] = useState<Record<string, boolean>>({});
  const [sameNativeAddr, setSameNativeAddr] = useState(false);
  const [sameBusinessAddr, setSameBusinessAddr] = useState(false);
  const [noticeAccepted, setNoticeAccepted] = useState(false);
  const [showNoticeError, setShowNoticeError] = useState(false);
  const [downloadingBlank, setDownloadingBlank] = useState(false);
  const noticeRef = useRef<HTMLDivElement | null>(null);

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
      .catch((e) => setError(toUserFriendlyError(e)));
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
      const constraint = detectNumericConstraint(f);
      if (f.profile_binding && profile.fields[f.profile_binding]) {
        next[f.field_key] = sanitizeByConstraint(constraint, profile.fields[f.profile_binding]);
      } else if (profile.fields[f.field_key]) {
        next[f.field_key] = sanitizeByConstraint(constraint, profile.fields[f.field_key]);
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

  const resetForm = () => {
    setValues({});
    setPhotoDataUrl(undefined);
    setLastPdfBytes(null);
    setLastCompiledHtml(null);
    setSameNativeAddr(false);
    setSameBusinessAddr(false);
    setCustomLocFields({});
    setStandaloneTalukaDistrict({});
    setStatusMsg(t('ફોર્મ સાફ કરવામાં આવ્યું છે. નવી વિગતો ભરો.', 'Form reset. You can enter fresh details now.'));
    setError('');
  };

  const getPairedDistrictKey = (talukaKey: string): string | undefined => {
    const k = talukaKey.toLowerCase();
    const candidates: string[] = [];
    if (k === 'taluka' || k === 'taluka_zone') {
      candidates.push('district');
    } else if (k.endsWith('_taluka')) {
      const prefix = k.slice(0, -'_taluka'.length);
      candidates.push(`${prefix}_district`, 'district');
    }
    for (const cKey of candidates) {
      const match = fields.find((f) => f.field_key.toLowerCase() === cKey);
      if (match) return match.field_key;
    }
    return undefined;
  };

  const toggleSameNativeAddress = (checked: boolean) => {
    setSameNativeAddr(checked);
    if (!checked) return;
    const next = { ...values };
    const srcAddr = next.residence_address || next.current_address || '';
    if (srcAddr) {
      if ('native_address' in next || fields.some((f) => f.field_key === 'native_address')) next.native_address = srcAddr;
      if ('permanent_address' in next || fields.some((f) => f.field_key === 'permanent_address')) next.permanent_address = srcAddr;
    }
    if (next.current_village && fields.some((f) => f.field_key === 'permanent_village')) next.permanent_village = next.current_village;
    if (next.current_taluka && fields.some((f) => f.field_key === 'permanent_taluka')) next.permanent_taluka = next.current_taluka;
    if (next.current_district && fields.some((f) => f.field_key === 'permanent_district')) next.permanent_district = next.current_district;
    setValues(next);
  };

  const toggleSameBusinessAddress = (checked: boolean) => {
    setSameBusinessAddr(checked);
    if (!checked) return;
    const srcAddr = values.residence_address || values.current_address || '';
    if (srcAddr) {
      setValues((v) => ({ ...v, business_address: srcAddr }));
    }
  };

  const handleDownloadBlankPdf = async () => {
    if (!form) return;
    if (!noticeAccepted) {
      setShowNoticeError(true);
      noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setDownloadingBlank(true);
    setError('');
    setStatusMsg('');
    try {
      const pdfUrl = apiUrl(`/api/cdn/pdfs/${form.slug}/v${form.current_version}/blank.pdf`);
      const resp = await fetchWithTimeout(pdfUrl, {}, PDF_TIMEOUT_MS);
      if (!resp.ok) {
        throw new Error(t('ખાલી PDF ઉપલબ્ધ નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.', 'Blank PDF is unavailable right now. Please try again shortly.'));
      }
      const bytes = new Uint8Array(await resp.arrayBuffer());
      const blob = new Blob([bytes], { type: 'application/pdf' });
      await downloadBlobFile(blob, `${form.slug}-blank.pdf`, 'application/pdf');
      setStatusMsg(t('ખાલી PDF ડાઉનલોડ થઈ ગઈ છે.', 'Blank PDF downloaded.'));
    } catch (err) {
      setError(toUserFriendlyError(err));
    } finally {
      setDownloadingBlank(false);
    }
  };

  const generatePdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;

    if (!noticeAccepted) {
      setShowNoticeError(true);
      noticeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    for (const f of fields) {
      const constraint = detectNumericConstraint(f);
      if (!constraint) continue;
      const errMsg = validateByConstraint(
        constraint,
        values[f.field_key] ?? '',
        lang === 'en' ? f.label_en : f.label_gu,
        lang,
      );
      if (errMsg) {
        setError(errMsg);
        return;
      }
    }

    setGenerating(true);
    setError('');
    setStatusMsg('');
    setLastCompiledHtml(null);
    try {
      let pdfBytes: Uint8Array;
      let pageCount = form.page_count || 1;
      let usedFallbackOverlay = false;

      // Auto-detect and remove repeated/duplicate text (especially in addresses) before generating PDF
      const { cleaned: dedupedValues, changedKeys } = dedupeFormValues(values, fields);
      if (changedKeys.length > 0) {
        setValues(dedupedValues);
      }

      // Auto-compose combined postal address for Form 3 (Page 1 left address & Page 4 acknowledgment)
      const effectiveValues: Record<string, string> = { ...dedupedValues };
      if (!effectiveValues.full_postal_address && (effectiveValues.address_building || effectiveValues.address_street)) {
        effectiveValues.full_postal_address = dedupeRepeatedText(
          [
            effectiveValues.address_building,
            effectiveValues.address_street,
            effectiveValues.address_local_body,
            effectiveValues.address_town_city,
            effectiveValues.address_taluka,
            effectiveValues.address_district,
            effectiveValues.pin_code ? `PIN: ${effectiveValues.pin_code}` : '',
          ]
            .filter(Boolean)
            .join(', '),
        );
      }

      if (form.render_mode === 'docx_flow') {
        let serverPdfBytes: Uint8Array | null = null;
        try {
          const genResp = await fetchWithTimeout(
            apiUrl(`/api/forms/${form.slug}/generate-pdf`),
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ values: effectiveValues, photoDataUrl: photoDataUrl || null }),
            },
            PDF_TIMEOUT_MS,
          );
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
          const resp = await fetchWithTimeout(pdfUrl);
          if (!resp.ok) throw new Error('ફોર્મની PDF ફાઇલ લોડ થઈ શકી નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.');
          const blankBytes = new Uint8Array(await resp.arrayBuffer());
          const hints = await extractPrintedPdfHints(blankBytes, fields);
          const overlaid = await fillPdfOverlayInBrowser({
            blankPdfBytes: blankBytes,
            fields,
            values: effectiveValues,
            hasPhotoBox: form.has_photo_box === 1,
            photoDataUrl,
            printedDotLines: hints.dotLines,
            printedDateSkeletons: hints.dateSkeletons,
          });
          pdfBytes = overlaid.pdfBytes;
          pageCount = overlaid.pageCount;
          usedFallbackOverlay = true;
        }
      } else if (form.render_mode === 'html_flow') {
        let serverPdfBytes: Uint8Array | null = null;
        let compiledHtml: string | null = null;

        try {
          const genResp = await fetchWithTimeout(
            apiUrl(`/api/forms/${form.slug}/generate-pdf`),
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ values: effectiveValues, photoDataUrl: photoDataUrl || null }),
            },
            PDF_TIMEOUT_MS,
          );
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
          const tplResp = await fetchWithTimeout(tplUrl);
          if (!tplResp.ok) throw new Error('ફોર્મનું ટેમ્પલેટ લોડ થઈ શક્યું નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.');
          const templateHtml = await tplResp.text();
          compiledHtml = compileFlowHtml({
            templateHtml,
            values: effectiveValues,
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
        let serverPdfBytes: Uint8Array | null = null;
        let serverPageHeader = 0;
        let serverValidationError: string | null = null;

        try {
          const genResp = await fetchWithTimeout(
            apiUrl(`/api/forms/${form.slug}/generate-pdf`),
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ values: effectiveValues, photoDataUrl: photoDataUrl || null }),
            },
            PDF_TIMEOUT_MS,
          );
          const ct = genResp.headers.get('content-type') || '';
          if (genResp.ok && ct.includes('application/pdf')) {
            serverPdfBytes = new Uint8Array(await genResp.arrayBuffer());
            const hdr = Number(genResp.headers.get('x-page-count') || '0');
            if (Number.isFinite(hdr) && hdr > 0) serverPageHeader = hdr;
          } else if (genResp.status === 400 && ct.includes('application/json')) {
            const payload = (await genResp.json().catch(() => ({}))) as { error?: string };
            if (payload.error) serverValidationError = payload.error;
          }
        } catch {
          // Network or server renderer unavailable -> fall back cleanly to in-browser official PDF overlay
        }

        if (serverValidationError) {
          throw new Error(serverValidationError);
        }

        if (serverPdfBytes) {
          pdfBytes = serverPdfBytes;
          if (serverPageHeader > 0) {
            pageCount = serverPageHeader;
          } else {
            const doc = await pdfjsLib.getDocument({ data: serverPdfBytes.slice() }).promise.catch(() => null);
            if (doc) pageCount = doc.numPages;
          }
        } else {
          const pdfUrl = apiUrl(`/api/cdn/pdfs/${form.slug}/v${form.current_version}/blank.pdf`);
          const resp = await fetchWithTimeout(pdfUrl);
          if (!resp.ok) throw new Error('ફોર્મની PDF ફાઇલ લોડ થઈ શકી નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.');
          const blankBytes = new Uint8Array(await resp.arrayBuffer());
          const hints = await extractPrintedPdfHints(blankBytes, fields);

          const overlaid = await fillPdfOverlayInBrowser({
            blankPdfBytes: blankBytes,
            fields,
            values: effectiveValues,
            hasPhotoBox: form.has_photo_box === 1,
            photoDataUrl,
            printedDotLines: hints.dotLines,
            printedDateSkeletons: hints.dateSkeletons,
          });
          pdfBytes = overlaid.pdfBytes;
          pageCount = overlaid.pageCount;
        }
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
      const dedupeNotice =
        changedKeys.length > 0
          ? t(
              ' (એક જ લાઇનમાં બે વાર લખેલ ડુપ્લિકેટ લખાણ આપોઆપ ૧ જ વાર રાખ્યું)',
              ' (Repeated duplicate text was automatically kept once)',
            )
          : '';
      setStatusMsg(
        (usedFallbackOverlay
          ? t(
              'તમારી સત્તાવાર PDF તૈયાર છે (ઓફિશિયલ ફોર્મેટ મોડ) અને "મારી PDF" માં સેવ થઈ ગઈ છે!',
              'Your official PDF is ready (Official PDF format fallback) and saved securely to My PDFs!',
            )
          : t(
              'તમારી PDF તૈયાર છે અને "મારી PDF" માં સુરક્ષિત રીતે સેવ થઈ ગઈ છે!',
              'Your PDF is ready and saved securely to My PDFs on this device!',
            )) + dedupeNotice,
      );
    } catch (err) {
      setError(
        toUserFriendlyError(
          err,
          'PDF બનાવવામાં ભૂલ આવી. તમારી ભરેલી વિગતો સુરક્ષિત છે — કૃપા કરીને ફરી પ્રયાસ કરો.',
        ),
      );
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
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/all-forms" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline">
            <ArrowLeft className="w-4 h-4" /> {t('All Forms પર પાછા જાઓ', 'Back to All Forms')}
          </Link>
          <span className="text-slate-300">|</span>
          <Link to={`/forms/${form.slug}`} className="text-xs font-semibold text-slate-600 hover:text-brand-blue hover:underline">
            {t('ફોર્મ વિગત', 'Form Summary')}
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setShowGuideModal(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-brand-blue/30 bg-blue-50 px-3 py-1.5 text-xs font-bold text-brand-blue hover:bg-blue-100 cursor-pointer"
        >
          <Info className="w-3.5 h-3.5" /> {t('ફોર્મ સૂચના જુઓ', 'Form Instructions')}
        </button>
      </div>

      {showGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-label={t('સૂચના', 'Instructions')}>
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="text-base font-extrabold text-brand-blue">{t('સૂચના', 'Form Instructions')}</h2>
              <button type="button" onClick={() => setShowGuideModal(false)} aria-label="Close instructions" className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
              <p className="font-semibold text-slate-800">
                {t('આ એક મહત્વપૂર્ણ સત્તાવાર ફોર્મ છે. કૃપા કરીને બધી વિગતો ઉદાહરણ મુજબ કાળજીપૂર્વક અને ચોકસાઈથી ભરો.', 'This is an official form. Please fill all details carefully following the examples shown.')}
              </p>
              <ul className="list-disc pl-4 space-y-1">
                <li>{t('નાના ખાલી ભાગોમાં માત્ર માંગેલી ટૂંકી વિગત (દા.ત. મકાન નંબર, પીનકોડ, વર્ષ, ઉંમર) જ લખો.', 'For small blanks, enter only concise values matching the character hint (e.g. house no, PIN, year).')}</li>
                <li>{t('જીલ્લો પસંદ કર્યા પછી તાલુકો આપમેળે લિસ્ટમાં આવશે (અથવા "જાતે લખો" પસંદ કરી શકો છો).', 'Pick District first to filter Talukas cleanly, or switch to manual typing anytime.')}</li>
                <li>{t('તમારી ભરેલી વિગતો ફક્ત તમારા ડિવાઇસમાં જ પ્રોસેસ થાય છે અને સર્વર પર સેવ થતી નથી.', 'Your filled answers are processed safely and never stored on the server.')}</li>
              </ul>
              {(() => {
                try {
                  const docs = JSON.parse(form.required_docs_json || '{}') as { gu?: string[]; en?: string[] };
                  const list = lang === 'en' ? docs.en || docs.gu || [] : docs.gu || docs.en || [];
                  if (!list.length) return null;
                  return (
                    <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 space-y-1">
                      <p className="font-bold text-brand-blue">{t('સાથે જોડવાના જરૂરી આધાર-પુરાવા:', 'Required Supporting Documents:')}</p>
                      <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-slate-700">
                        {list.map((d) => <li key={d}>{d}</li>)}
                      </ul>
                    </div>
                  );
                } catch {
                  return null;
                }
              })()}
            </div>
            <div className="flex justify-end pt-1">
              <button type="button" onClick={() => setShowGuideModal(false)} className="rounded-lg bg-brand-blue px-4 py-1.5 text-xs font-bold text-white cursor-pointer">
                {t('સમજાયું', 'Got it')}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={generatePdf} className="lg:col-span-7 space-y-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
            <div className="h-1 w-full bg-gradient-to-r from-brand-blue via-brand-blue to-brand-orange" />
            <div className="p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <Link
                  to="/all-forms"
                  aria-label="Back to forms"
                  className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-brand-blue hover:border-brand-blue hover:bg-blue-50 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Link>
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-bold text-brand-orange">{form.official_form_code} • v{form.current_version}</span>
                  <h1 className="text-[15px] sm:text-xl font-extrabold text-[#0a2540] leading-snug break-words">{lang === 'en' ? form.title_en : form.title_gu}</h1>
                  <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 break-words">{lang === 'en' ? form.title_gu : form.title_en}</p>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setValues(generateRandomQaData(fields))}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 hover:border-brand-blue hover:text-brand-blue transition cursor-pointer whitespace-nowrap"
                >
                  <Zap className="w-3.5 h-3.5 text-brand-orange shrink-0" /> {t('ડેમો ભરો', 'Demo Fill')}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-orange-200/90 bg-orange-50 px-3 text-xs font-bold text-[#c2410c] hover:bg-orange-100 transition cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" /> {t('નવું ફોર્મ ભરો', 'Reset')}
                </button>
              </div>
            </div>

            <div className="sm:hidden border-t border-slate-100 bg-slate-50/80 px-2.5 py-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setValues(generateRandomQaData(fields))}
                className="inline-flex min-h-9.5 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-2 text-xs font-bold text-slate-700 active:bg-slate-100 transition cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5 text-brand-orange shrink-0" /> {t('ડેમો ભરો', 'Demo Fill')}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex min-h-9.5 items-center justify-center gap-1 rounded-xl border border-orange-200/90 bg-orange-50/90 px-2 text-xs font-bold text-[#c2410c] active:bg-orange-100 transition cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" /> {t('નવું ફોર્મ', 'Reset')}
              </button>
            </div>

            {profiles.length > 0 && (
              <div className="px-3.5 sm:px-5 pb-3.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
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

          {sections.map(([sid, sec]) => {
            const isOptionalTableSection =
              ['family_table', 'multi_employer', 'land_details', 'members_table'].includes(sid) &&
              sec.fields.length >= 4 &&
              sec.fields.every((sf) => sf.is_required === 0);
            const hasSectionData = sec.fields.some((sf) => Boolean((values[sf.field_key] || '').trim()));
            const isSectionOpen = !isOptionalTableSection || expandedOptionalSections[sid] || hasSectionData;

            return (
              <div key={sid} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <h2 className="font-bold text-sm text-brand-blue">{sec.title}</h2>
                  {isOptionalTableSection && (
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSectionOpen}
                        onChange={(e) => setExpandedOptionalSections((prev) => ({ ...prev, [sid]: e.target.checked }))}
                        className="h-4 w-4 accent-brand-orange"
                      />
                      <span>{t('વધારાની / સભ્યોની વિગત ઉમેરવી હોય તો ટીક કરો', 'Add optional table details')}</span>
                    </label>
                  )}
                </div>
                {isSectionOpen && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {sec.fields.map((f) => {
                      const fkLower = f.field_key.toLowerCase();
                      const showSameNativeCopy =
                        (fkLower === 'native_address' || fkLower === 'permanent_address') &&
                        Boolean(fields.some((x) => x.field_key === 'residence_address' || x.field_key === 'current_address'));
                      const showSameBizCopy =
                        fkLower === 'business_address' &&
                        Boolean(fields.some((x) => x.field_key === 'residence_address' || x.field_key === 'current_address'));

                      if (f.field_type === 'photo') {
                        return (
                          <label
                            key={f.id}
                            className="sm:col-span-2 rounded-xl border-2 border-dashed border-brand-blue/50 bg-blue-50/40 hover:bg-blue-50/80 hover:border-brand-blue p-4 flex flex-col sm:flex-row items-center gap-4 cursor-pointer transition select-none"
                          >
                            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                            <div className="w-20 h-24 rounded-lg border border-slate-300 bg-white flex items-center justify-center overflow-hidden shrink-0">
                              {photoDataUrl ? (
                                <img src={photoDataUrl} alt="Passport preview" className="w-full h-full object-cover" />
                              ) : (
                                <ImageIcon className="w-7 h-7 text-slate-400" />
                              )}
                            </div>
                            <div className="flex-1 text-xs space-y-2 text-center sm:text-left">
                              <p className="font-bold text-slate-800">{f.label_gu} ({f.label_en})</p>
                              <p className="text-slate-500">
                                {t(
                                  'આ બોક્સમાં ગમે ત્યાં ક્લિક કરીને ફોટો પસંદ કરો (ફક્ત તમારા ડિવાઇસ પર જ રહેશે).',
                                  'Click anywhere in this box to choose photo (processed locally on your device).',
                                )}
                              </p>
                              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-0.5">
                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-3 py-1.5 text-[11px] font-bold text-white">
                                  <ImageIcon className="w-3.5 h-3.5" />
                                  {photoDataUrl
                                    ? t('ફોટો બદલો', 'Change Photo')
                                    : t('ફોટો પસંદ કરો', 'Choose Image')}
                                </span>
                                {photoDataUrl && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setPhotoDataUrl(undefined);
                                    }}
                                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                                  >
                                    <X className="w-3 h-3" /> {t('દૂર કરો', 'Remove')}
                                  </button>
                                )}
                              </div>
                            </div>
                          </label>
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
                      const numConstraint = detectNumericConstraint(f);
                      const curVal = values[f.field_key] ?? '';
                      const isDistrictField =
                        f.field_type === 'text' &&
                        (fkLower === 'district' || fkLower.endsWith('_district') || fkLower.includes('jillo'));
                      const isTalukaField =
                        f.field_type === 'text' &&
                        (fkLower === 'taluka' || fkLower === 'taluka_zone' || fkLower.endsWith('_taluka'));
                      const isDateField =
                        f.field_type === 'date' ||
                        fkLower.endsWith('_date') ||
                        fkLower === 'date_of_birth' ||
                        fkLower.endsWith('_dob') ||
                        fkLower === 'thirty_days_expiry' ||
                        fkLower === 'last_date_appeal';
                      const pairedDistrictKey = isTalukaField ? getPairedDistrictKey(f.field_key) : undefined;
                      const activeDistrictValue = pairedDistrictKey
                        ? values[pairedDistrictKey] || ''
                        : standaloneTalukaDistrict[f.field_key] || findDistrictByTaluka(curVal)?.[lang === 'en' ? 'en' : 'gu'] || '';
                      const pairedDistrict = isTalukaField ? findDistrictEntry(activeDistrictValue) : undefined;
                      const matchedTaluka = isTalukaField && pairedDistrict ? findTalukaEntry(pairedDistrict, curVal) : undefined;
                      const matchedDistrict = isDistrictField ? findDistrictEntry(curVal) : undefined;
                      const useManualInput = Boolean(customLocFields[f.field_key]);

                      return (
                        <React.Fragment key={f.id}>
                          {showSameNativeCopy && (
                            <label className="sm:col-span-2 flex items-center gap-2.5 rounded-xl bg-blue-50/70 border border-blue-200 px-3.5 py-2 cursor-pointer text-xs font-bold text-brand-blue">
                              <input
                                type="checkbox"
                                checked={sameNativeAddr}
                                onChange={(e) => toggleSameNativeAddress(e.target.checked)}
                                className="h-4 w-4 accent-brand-blue"
                              />
                              <span>{t('હાલનું અને મૂળ વતનનું / કાયમી સરનામું સરખું હોય તો ટીક કરો.', 'Same as current / residence address')}</span>
                            </label>
                          )}
                          {showSameBizCopy && (
                            <label className="sm:col-span-2 flex items-center gap-2.5 rounded-xl bg-blue-50/70 border border-blue-200 px-3.5 py-2 cursor-pointer text-xs font-bold text-brand-blue">
                              <input
                                type="checkbox"
                                checked={sameBusinessAddr}
                                onChange={(e) => toggleSameBusinessAddress(e.target.checked)}
                                className="h-4 w-4 accent-brand-blue"
                              />
                              <span>{t('ધંધાનું સરનામું રહેઠાણના સરનામા જેવું જ છે.', 'Business address is same as residence address')}</span>
                            </label>
                          )}
                          <div className={f.field_key.includes('address') ? 'sm:col-span-2' : ''}>
                            <div className="flex flex-wrap items-start justify-between gap-1 mb-1">
                              <label className="block text-xs font-bold text-slate-700">
                                {lang === 'en' ? f.label_en : f.label_gu}
                                <span className="block text-[11px] font-normal text-slate-500">{lang === 'en' ? f.label_gu : f.label_en}</span>
                              </label>
                              <div className="flex items-center gap-1.5">
                                {(isDistrictField || isTalukaField) && (
                                  <button
                                    type="button"
                                    onClick={() => setCustomLocFields((prev) => ({ ...prev, [f.field_key]: !useManualInput }))}
                                    className="text-[10px] font-bold text-brand-blue underline cursor-pointer"
                                  >
                                    {useManualInput ? t('લિસ્ટમાંથી પસંદ કરો', 'Use List') : t('જાતે લખો', 'Type Manually')}
                                  </button>
                                )}
                                {numConstraint === 'age' && (
                                  <span className="inline-flex items-center rounded-md bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-[10px] font-bold text-brand-blue">
                                    {t('ફક્ત સંખ્યા (0–199)', 'Digits only (0–199)')}
                                  </span>
                                )}
                                {numConstraint === 'mobile' && (
                                  <span className="inline-flex items-center rounded-md bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-[10px] font-bold text-brand-blue">
                                    {t(`ફક્ત 10 અંક (${curVal.length}/10)`, `10 digits only (${curVal.length}/10)`)}
                                  </span>
                                )}
                              </div>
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
                            ) : isDistrictField && !useManualInput ? (
                              <select
                                required={f.is_required === 1}
                                value={matchedDistrict ? matchedDistrict[lang === 'en' ? 'en' : 'gu'] : curVal}
                                onChange={(e) => {
                                  const nextDist = e.target.value;
                                  const nextDistEntry = findDistrictEntry(nextDist);
                                  setValues((v) => {
                                    const next = { ...v, [f.field_key]: nextDist };
                                    for (const tf of fields) {
                                      const tfLower = tf.field_key.toLowerCase();
                                      if (
                                        (tfLower === 'taluka' || tfLower === 'taluka_zone' || tfLower.endsWith('_taluka')) &&
                                        getPairedDistrictKey(tf.field_key) === f.field_key &&
                                        next[tf.field_key] &&
                                        (!nextDistEntry || !findTalukaEntry(nextDistEntry, next[tf.field_key]))
                                      ) {
                                        next[tf.field_key] = '';
                                      }
                                    }
                                    return next;
                                  });
                                }}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-blue outline-none"
                              >
                                <option value="">{t('-- જીલ્લો પસંદ કરો --', '-- Select District --')}</option>
                                {curVal && !matchedDistrict && <option value={curVal}>{curVal}</option>}
                                {GUJARAT_DISTRICTS.map((d) => {
                                  const val = lang === 'en' ? d.en : d.gu;
                                  return (
                                    <option key={d.en} value={val}>
                                      {d.gu} ({d.en})
                                    </option>
                                  );
                                })}
                              </select>
                            ) : isTalukaField && !useManualInput ? (
                              <div className="space-y-2">
                                {!pairedDistrictKey && (
                                  <select
                                    aria-label={t('જીલ્લો પસંદ કરો (તાલુકો શોધવા માટે)', 'Select District (to filter Taluka)')}
                                    value={findDistrictEntry(activeDistrictValue)?.[lang === 'en' ? 'en' : 'gu'] || ''}
                                    onChange={(e) => {
                                      const nextDist = e.target.value;
                                      const nextDistEntry = findDistrictEntry(nextDist);
                                      setStandaloneTalukaDistrict((prev) => ({ ...prev, [f.field_key]: nextDist }));
                                      if (curVal && (!nextDistEntry || !findTalukaEntry(nextDistEntry, curVal))) {
                                        setValues((v) => ({ ...v, [f.field_key]: '' }));
                                      }
                                    }}
                                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm focus:border-brand-blue outline-none"
                                  >
                                    <option value="">{t('-- જીલ્લો પસંદ કરો --', '-- Select District --')}</option>
                                    {GUJARAT_DISTRICTS.map((d) => {
                                      const val = lang === 'en' ? d.en : d.gu;
                                      return (
                                        <option key={d.en} value={val}>
                                          {d.gu} ({d.en})
                                        </option>
                                      );
                                    })}
                                  </select>
                                )}
                                <select
                                  required={f.is_required === 1}
                                  disabled={!pairedDistrict}
                                  value={matchedTaluka ? (lang === 'en' ? matchedTaluka.en : matchedTaluka.gu) : curVal}
                                  onChange={(e) => setValues((v) => ({ ...v, [f.field_key]: e.target.value }))}
                                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-blue outline-none disabled:bg-slate-100 disabled:text-slate-500"
                                >
                                  <option value="">
                                    {pairedDistrict
                                      ? t('-- તાલુકો પસંદ કરો --', '-- Select Taluka --')
                                      : t('પહેલા જીલ્લો પસંદ કરો', 'Select District first')}
                                  </option>
                                  {pairedDistrict && curVal && !matchedTaluka && <option value={curVal}>{curVal}</option>}
                                  {pairedDistrict?.talukas.map((tk) => {
                                    const val = lang === 'en' ? tk.en : tk.gu;
                                    return (
                                      <option key={tk.gu} value={val}>
                                        {tk.gu} ({tk.en})
                                      </option>
                                    );
                                  })}
                                </select>
                              </div>
                            ) : isDateField ? (
                              <>
                                <DatePickerInput
                                  value={curVal}
                                  onChange={(next) => setValues((v) => ({ ...v, [f.field_key]: next }))}
                                  required={f.is_required === 1}
                                  lang={lang}
                                  label={lang === 'en' ? f.label_en : f.label_gu}
                                />
                                <p className="mt-1 text-[11px] text-slate-500">
                                  {t('ઉદાહરણ:', 'Example:')}{' '}
                                  <span className="font-semibold text-slate-700">{guidance.exampleText}</span>
                                </p>
                              </>
                            ) : (
                              <>
                                <input
                                  type={numConstraint ? 'text' : f.field_type === 'number' ? 'number' : f.field_type === 'phone' ? 'tel' : 'text'}
                                  inputMode={numConstraint || f.field_type === 'number' || f.field_type === 'phone' ? 'numeric' : undefined}
                                  required={f.is_required === 1}
                                  maxLength={
                                    numConstraint === 'age'
                                      ? 3
                                      : numConstraint === 'mobile'
                                        ? 10
                                        : undefined
                                  }
                                  minLength={numConstraint === 'mobile' ? 10 : undefined}
                                  pattern={
                                    numConstraint === 'mobile'
                                      ? '\\d{10}'
                                      : numConstraint === 'age'
                                        ? '\\d{1,3}'
                                        : undefined
                                  }
                                  title={
                                    numConstraint === 'mobile'
                                      ? t('બરાબર 10 અંકનો મોબાઇલ નંબર દાખલ કરો (ઉદા. 8866353250)', 'Enter an exact 10-digit mobile number (e.g. 8866353250)')
                                      : numConstraint === 'age'
                                        ? t('0 થી 199 વચ્ચેની ઉંમર (ફક્ત સંખ્યા) દાખલ કરો', 'Enter age between 0 and 199 (digits only)')
                                        : undefined
                                  }
                                  placeholder={
                                    numConstraint === 'mobile'
                                      ? t('ઉદાહરણ: 8866353250', 'Example: 8866353250')
                                      : t(`ઉદાહરણ: ${guidance.exampleText}`, `Example: ${guidance.exampleText}`)
                                  }
                                  value={curVal}
                                  onChange={(e) => {
                                    const nextVal = numConstraint ? sanitizeByConstraint(numConstraint, e.target.value) : e.target.value;
                                    setValues((v) => ({ ...v, [f.field_key]: nextVal }));
                                  }}
                                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-blue outline-none"
                                />
                                <p className="mt-1 text-[11px] text-slate-500">
                                  {t('ઉદાહરણ:', 'Example:')}{' '}
                                  <span className="font-semibold text-slate-700">
                                    {numConstraint === 'mobile' ? '8866353250' : guidance.exampleText}
                                  </span>
                                </p>
                                {!numConstraint && shouldDedupeField(f) && hasDuplicateText(curVal) && (
                                  <div className="mt-1 flex items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] text-slate-800">
                                    <span>
                                      {t(
                                        'એક જ લાઇનમાં બે વાર લખાણ છે — PDF માં ૧ વાર જ આવશે.',
                                        'Repeated text detected — PDF will write it once.',
                                      )}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setValues((v) => ({ ...v, [f.field_key]: dedupeRepeatedText(curVal) }))
                                      }
                                      className="shrink-0 font-bold text-brand-blue underline cursor-pointer"
                                    >
                                      {t('સાફ કરો', 'Clean Now')}
                                    </button>
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </React.Fragment>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          <ImportantNoticeCheckbox
            checked={noticeAccepted}
            onChange={(checked) => {
              setNoticeAccepted(checked);
              if (checked) setShowNoticeError(false);
            }}
            showError={showNoticeError}
            containerRef={noticeRef}
            id={`notice-legacy-${slug}`}
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            {error && <p className="text-xs font-bold text-red-600">{error}</p>}
            {statusMsg && (
              <p className="flex items-center gap-1.5 text-xs font-bold text-green-700">
                <CheckCircle2 className="w-4 h-4 shrink-0" /> {statusMsg}
              </p>
            )}
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={downloadingBlank}
                onClick={handleDownloadBlankPdf}
                className="order-2 sm:order-1 min-h-12 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border-2 border-brand-blue bg-white px-5 py-2 text-sm font-bold text-brand-blue hover:bg-blue-50 disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {downloadingBlank ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <Download className="w-4 h-4 shrink-0" />}
                <span>{downloadingBlank ? t('ખાલી PDF...', 'Loading...') : t('ખાલી ફોર્મ ડાઉનલોડ કરો', 'Download Blank Form')}</span>
              </button>
              <SkewButton type="submit" size="lg" disabled={generating} className="order-1 sm:order-2 min-h-12 w-full sm:w-auto rounded-xl">
                {generating ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <FileText className="w-4 h-4 shrink-0" />}
                <span>{generating ? t('PDF બની રહી છે...', 'Generating PDF...') : t('PDF બનાવો અને ડાઉનલોડ કરો', 'Generate & Download PDF')}</span>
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

        {/* Sticky Live Multi-Page Canvas PDF Preview Section */}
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
