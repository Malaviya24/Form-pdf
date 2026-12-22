import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  FileUp,
  FolderKanban,
  History,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Users,
  Zap,
} from 'lucide-react';
import { apiUrl, fetchWithTimeout, FRIENDLY_MESSAGES, getAdminToken, setAdminToken, toUserFriendlyError } from '../lib/api';
import { normalizeUploadedPdfToStraightA4 } from '../lib/pdfA4Normalizer';
import { scanPdfForBlanks } from '../lib/pdfBlankScanner';
import type { Category, FormField, FormItem } from '../types';
import { SectionWatermark } from '../components/SectionWatermark';
import { AdminPdfMapper } from '../components/AdminPdfMapper';
import { AdminFiltersManager } from '../components/AdminFiltersManager';
import { AdminFormStudio } from '../components/AdminFormStudio';

const ADMIN_API = import.meta.env.VITE_ADMIN_API_PREFIX || '/api/cf-ctrl-8f4k9m2x7p';

interface AdminUserItem {
  id: string;
  mobile: string;
  display_name: string;
  force_password_change: number;
  failed_login_count: number;
  locked_until: string | null;
  is_active: number;
  created_at: string;
}

interface AuditLogItem {
  id: string;
  admin_id: string;
  action: string;
  target_type: string;
  target_id: string;
  details_json: string;
  created_at: string;
}

function filenameToTitle(name: string): { slug: string; title: string } {
  const base = name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim() || 'Court Form';
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `form-${Date.now().toString().slice(-6)}`;
  const title = base.replace(/\b\w/g, (c) => c.toUpperCase());
  return { slug, title };
}

export function AdminPage() {
  const [token, setToken] = useState<string | null>(() => getAdminToken());
  const [useDevBypass, setUseDevBypass] = useState(false);
  const [email, setEmail] = useState('admin@courtforms.in');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [tab, setTab] = useState<'forms' | 'studio' | 'filters' | 'mapper' | 'users' | 'audit'>('forms');
  const [forms, setForms] = useState<FormItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [statusBanner, setStatusBanner] = useState('');
  const [statusError, setStatusError] = useState('');

  const [newSlug, setNewSlug] = useState('');
  const [newTitleEn, setNewTitleEn] = useState('');
  const [newTitleGu, setNewTitleGu] = useState('');
  const [newCatId, setNewCatId] = useState('cat-6');
  const [newPdfFile, setNewPdfFile] = useState<File | null>(null);
  const [autoNormalizePdf, setAutoNormalizePdf] = useState(true);
  const [creatingAndScanning, setCreatingAndScanning] = useState(false);

  const [mapperForm, setMapperForm] = useState<FormItem | null>(null);
  const [mapperFields, setMapperFields] = useState<FormField[]>([]);
  const [mapperPdfBytes, setMapperPdfBytes] = useState<Uint8Array | null>(null);
  const [loadingMapperPdf, setLoadingMapperPdf] = useState(false);

  const authHeaders = (): HeadersInit => {
    if (useDevBypass) return { 'X-Dev-Admin': 'court-forms-dev' };
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchJson = async <T,>(url: string, init?: RequestInit): Promise<T> => {
    const res = await fetchWithTimeout(apiUrl(url), {
      ...init,
      headers: { ...authHeaders(), ...(init?.headers || {}) },
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string } & T;
    if (!res.ok) {
      if (res.status >= 500) throw new Error(FRIENDLY_MESSAGES.server);
      throw new Error(toUserFriendlyError(data.error || '', FRIENDLY_MESSAGES.generic));
    }
    return data;
  };

  const refreshAll = async () => {
    try {
      const [fRes, cRes, uRes, lRes] = await Promise.all([
        fetchJson<{ forms: FormItem[] }>(`${ADMIN_API}/forms`),
        fetchJson<{ categories: Category[] }>('/api/categories'),
        fetchJson<{ users: AdminUserItem[] }>(`${ADMIN_API}/users`),
        fetchJson<{ logs: AuditLogItem[] }>(`${ADMIN_API}/audit-logs`),
      ]);
      setForms(fRes.forms);
      setCategories(cRes.categories);
      setUsers(uRes.users);
      setLogs(lRes.logs);
    } catch (e) {
      setAuthError((e as Error).message);
    }
  };

  useEffect(() => {
    if (token || useDevBypass) refreshAll();
  }, [token, useDevBypass]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await fetchJson<{ token: string }>(`${ADMIN_API}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      setAdminToken(res.token);
      setToken(res.token);
    } catch (err) {
      setAuthError((err as Error).message);
    }
  };

  const handleBootstrapAdmin = async () => {
    setAuthError('');
    try {
      await fetchJson(`${ADMIN_API}/bootstrap`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: password || 'Admin@2026!', display_name: 'Court Forms Admin' }),
      });
      setStatusBanner('Super Admin initialized! Click Sign In now.');
    } catch (err) {
      setAuthError((err as Error).message);
    }
  };

  const loadFormBlankPdf = async (form: FormItem) => {
    setLoadingMapperPdf(true);
    setMapperPdfBytes(null);
    try {
      const pdfUrl = apiUrl(`/api/cdn/pdfs/${form.slug}/v${form.current_version}/blank.pdf`);
      const resp = await fetch(pdfUrl);
      if (resp.ok) {
        setMapperPdfBytes(new Uint8Array(await resp.arrayBuffer()));
      }
    } catch {
      // draft form without PDF uploaded yet
    } finally {
      setLoadingMapperPdf(false);
    }
  };

  const openMapper = async (formId: string, overridePdfBytes?: Uint8Array) => {
    setStatusError('');
    setTab('mapper');
    const res = await fetchJson<{ form: FormItem; fields: FormField[] }>(`${ADMIN_API}/forms/${formId}`);
    setMapperForm(res.form);
    setMapperFields(res.fields);
    if (overridePdfBytes) {
      setMapperPdfBytes(overridePdfBytes);
    } else {
      await loadFormBlankPdf(res.form);
    }
  };

  const uploadAndScanOnForm = async (formId: string, file: File, autoReplaceFields: boolean) => {
    setStatusError('');
    const rawBytes = new Uint8Array(await file.arrayBuffer());
    let bytes = rawBytes;
    let uploadFile = file;
    let normNotes: string[] = [];

    if (autoNormalizePdf) {
      const norm = await normalizeUploadedPdfToStraightA4(rawBytes, { cleanScans: true });
      bytes = new Uint8Array(norm.pdfBytes);
      uploadFile = new File([bytes], file.name, { type: 'application/pdf' });
      if (norm.deskewedPages.length) {
        normNotes.push(`straightened ${norm.deskewedPages.length} tilted p.`);
      }
      if (norm.tonedScanPages.length) {
        normNotes.push(`cleaned & toned ${norm.tonedScanPages.length} scan p. to minor-black`);
      }
      if (norm.resizedA4Pages.length) {
        normNotes.push(`fitted ${norm.resizedA4Pages.length}p to ISO A4`);
      }
    }

    const scan = await scanPdfForBlanks(bytes);

    const fd = new FormData();
    fd.append('pdf', uploadFile);
    fd.append('page_count', String(scan.pageCount));
    const res = await fetchJson<{ version: number }>(`${ADMIN_API}/forms/${formId}/upload-pdf`, {
      method: 'POST',
      body: fd,
    });

    const scannedFields: FormField[] = scan.detectedFields.map((s, idx) => ({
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
      sort_order: idx,
    }));

    const formRes = await fetchJson<{ form: FormItem; fields: FormField[] }>(`${ADMIN_API}/forms/${formId}`);
    const nextForm: FormItem = {
      ...formRes.form,
      current_version: res.version,
      page_count: scan.pageCount,
      has_photo_box: scan.hasPhotoBox ? 1 : formRes.form.has_photo_box,
    };

    setMapperForm(nextForm);
    setMapperPdfBytes(bytes);
    if (autoReplaceFields || formRes.fields.length === 0) {
      setMapperFields(scannedFields);
      await fetchJson(`${ADMIN_API}/forms/${formId}/fields`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ has_photo_box: nextForm.has_photo_box === 1, fields: scannedFields }),
      });
    } else {
      setMapperFields(formRes.fields);
    }

    setTab('mapper');
    const normSummary = normNotes.length ? ` [${normNotes.join(', ')}]` : '';
    setStatusBanner(
      `Uploaded v${res.version} (${scan.pageCount} page${scan.pageCount > 1 ? 's' : ''})${normSummary} and auto-detected ${scannedFields.length} blank space(s)` +
        (scan.skippedSignatures ? ` (skipped ${scan.skippedSignatures} signature spot)` : '') +
        '. Review, add missed blanks or remove unneeded ones, then Save & Release!',
    );
    await refreshAll();
  };

  const handleCreateFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusError('');
    setStatusBanner('');
    setCreatingAndScanning(true);
    try {
      const created = await fetchJson<{ id: string }>(`${ADMIN_API}/forms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: newSlug,
          category_id: newCatId,
          title_en: newTitleEn,
          title_gu: newTitleGu || newTitleEn,
        }),
      });

      const uploadedFile = newPdfFile;
      setNewSlug('');
      setNewTitleEn('');
      setNewTitleGu('');
      setNewPdfFile(null);

      if (uploadedFile) {
        await uploadAndScanOnForm(created.id, uploadedFile, true);
      } else {
        setStatusBanner('Created draft form. Upload a blank PDF inside the Visual Mapper to auto-scan blanks.');
        await refreshAll();
        await openMapper(created.id);
      }
    } catch (err) {
      setStatusError((err as Error).message);
    } finally {
      setCreatingAndScanning(false);
    }
  };

  const saveMapperFields = async () => {
    if (!mapperForm) return;
    setStatusError('');
    try {
      await fetchJson(`${ADMIN_API}/forms/${mapperForm.id}/fields`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ has_photo_box: mapperForm.has_photo_box === 1, fields: mapperFields }),
      });
      setStatusBanner(`Saved ${mapperFields.length} blank field(s) for ${mapperForm.title_en}`);
      await refreshAll();
    } catch (err) {
      setStatusError((err as Error).message);
      throw err;
    }
  };

  const handlePublish = async (nextStatus: 'published' | 'draft') => {
    if (!mapperForm) return;
    setStatusError('');
    try {
      // Save latest blank placements before releasing to users
      await fetchJson(`${ADMIN_API}/forms/${mapperForm.id}/fields`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ has_photo_box: mapperForm.has_photo_box === 1, fields: mapperFields }),
      });
      await fetchJson(`${ADMIN_API}/forms/${mapperForm.id}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      setMapperForm((prev) => (prev ? { ...prev, status: nextStatus } : prev));
      setStatusBanner(
        nextStatus === 'published'
          ? `${mapperForm.title_en} is now PUBLISHED with ${mapperFields.length} blanks! Users can fill & generate PDFs now.`
          : `${mapperForm.title_en} moved back to Draft.`,
      );
      await refreshAll();
    } catch (err) {
      setStatusError((err as Error).message);
    }
  };

  const handleResetUserPassword = async (u: AdminUserItem) => {
    const res = await fetchJson<{ temporary_password: string }>(`${ADMIN_API}/users/${u.id}/reset-password`, { method: 'POST' });
    window.alert(
      `Temporary Password for ${u.display_name} (${u.mobile}):\n\n${res.temporary_password}\n\nShare this once with the user. They will be forced to change it immediately on next login.`,
    );
    refreshAll();
  };

  if (!token && !useDevBypass) {
    return (
      <div className="container-app py-10 px-4 max-w-md">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl space-y-4">
          <div className="flex items-center gap-2 text-brand-blue font-bold text-lg font-exo">
            <Shield className="w-6 h-6 text-brand-orange shrink-0" /> Admin Studio Login
          </div>
          <p className="text-xs text-slate-600">Protected by Cloudflare Access + Admin RBAC.</p>
          {authError && <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">{authError}</p>}
          {statusBanner && <p className="rounded-xl bg-green-50 border border-green-200 px-3 py-2 text-xs font-semibold text-green-700">{statusBanner}</p>}
          <form onSubmit={handleAdminLogin} className="space-y-3">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin Email" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Admin Password" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
            <button type="submit" className="w-full rounded-xl bg-brand-blue py-2.5 text-sm font-bold text-white cursor-pointer hover:bg-blue-800">
              Sign In to Admin Studio
            </button>
          </form>
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <button type="button" onClick={handleBootstrapAdmin} className="text-xs font-semibold text-slate-600 hover:text-brand-blue cursor-pointer">
              First-Time Setup: Bootstrap Super Admin
            </button>
            {import.meta.env.DEV && (
              <button type="button" onClick={() => setUseDevBypass(true)} className="text-xs font-bold text-brand-orange hover:underline cursor-pointer">
                Use Local Dev Admin Mode (wrangler dev)
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-6 sm:py-8 space-y-5">
      <SectionWatermark watermark="ADMIN STUDIO" title="Upload PDF, Auto-Scan Blanks, Map & Publish Forms" />

      {/* Responsive Scrollable Admin Nav */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3">
        <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'forms', label: `Forms (${forms.length})`, icon: FileText },
            { id: 'studio', label: 'PDF Form Studio', icon: FileUp },
            { id: 'filters', label: `Filters (${categories.length})`, icon: FolderKanban },
            { id: 'mapper', label: 'Visual Blank Studio', icon: Zap },
            { id: 'users', label: `Users (${users.length})`, icon: Users },
            { id: 'audit', label: 'Audit Logs', icon: History },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  tab === t.id ? 'bg-brand-blue text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </div>
        <button type="button" onClick={refreshAll} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-brand-blue hover:bg-blue-50 cursor-pointer shrink-0">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
        </button>
      </div>

      {statusBanner && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-xs font-bold text-green-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {statusBanner}
        </div>
      )}
      {statusError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {statusError}
        </div>
      )}

      {tab === 'studio' && (
        <AdminFormStudio
          adminApiPrefix={ADMIN_API}
          authHeaders={authHeaders}
          categories={categories}
          onRefreshGlobal={refreshAll}
        />
      )}

      {tab === 'filters' && (
        <AdminFiltersManager
          adminApi={ADMIN_API}
          fetchJson={fetchJson}
          onBanner={(msg) => {
            setStatusError('');
            setStatusBanner(msg);
          }}
          onError={(msg) => {
            setStatusBanner('');
            setStatusError(msg);
          }}
        />
      )}

      {tab === 'forms' && (
        <div className="space-y-5">
          {/* Upload PDF + Auto-Detect Blanks Card */}
          <form onSubmit={handleCreateFormSubmit} className="rounded-2xl border border-blue-200 bg-white p-4 sm:p-5 space-y-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-brand-blue flex items-center gap-1.5">
                  <FileUp className="w-4 h-4 text-brand-orange" /> Upload New Blank PDF & Auto-Scan Fillable Spaces
                </h2>
                <p className="text-[11px] text-slate-500">
                  Pick any PDF form — automatically deskews tilted scans, whitens background, tones form ink to crisp minor-black (#374151), normalizes to straight ISO A4, and detects blanks &amp; date skeletons. Or upload a calibrated <code>.docx</code> on any form row.
                </p>
                <label className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-blue cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoNormalizePdf}
                    onChange={(e) => setAutoNormalizePdf(e.target.checked)}
                    className="rounded border-slate-300 text-brand-orange focus:ring-brand-orange"
                  />
                  Auto-deskew scans, clean white/minor-black contrast &amp; normalize to straight A4 on upload
                </label>
              </div>
              <label className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-brand-blue bg-blue-50/70 px-3.5 py-2 text-xs font-bold text-brand-blue hover:bg-blue-100 cursor-pointer">
                <FileUp className="w-4 h-4" />
                {newPdfFile ? `Selected: ${newPdfFile.name}` : 'Choose Blank PDF (Optional)'}
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setNewPdfFile(f);
                    if (f) {
                      const info = filenameToTitle(f.name);
                      if (!newSlug) setNewSlug(info.slug);
                      if (!newTitleEn) setNewTitleEn(info.title);
                      if (!newTitleGu) setNewTitleGu(info.title);
                    }
                  }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <input required value={newSlug} onChange={(e) => setNewSlug(e.target.value)} placeholder="slug (e.g. court-vakalatnama)" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <input required value={newTitleEn} onChange={(e) => setNewTitleEn(e.target.value)} placeholder="English Title" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <input required value={newTitleGu} onChange={(e) => setNewTitleGu(e.target.value)} placeholder="Gujarati Title" className="rounded-xl border border-slate-300 px-3 py-2 text-xs" />
              <select value={newCatId} onChange={(e) => setNewCatId(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white">
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name_en}</option>
                ))}
              </select>
              <button
                type="submit"
                disabled={creatingAndScanning}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white cursor-pointer hover:bg-blue-800 disabled:opacity-50"
              >
                {creatingAndScanning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                {newPdfFile ? 'Upload, Scan & Open Studio' : 'Create & Open Studio'}
              </button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-brand-blue text-white font-bold uppercase border-b-2 border-brand-orange">
                <tr>
                  <th className="px-4 py-3">Code & Title</th>
                  <th className="hidden sm:table-cell px-4 py-3">Version / Blanks</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {forms.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-bold text-slate-800">{f.title_gu}</p>
                      <p className="text-slate-500">{f.official_form_code || f.slug} • {f.title_en}</p>
                    </td>
                    <td className="hidden sm:table-cell px-4 py-3 whitespace-nowrap">
                      v{f.current_version} • {f.page_count}p • {f.field_count ?? 0} blanks
                      <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {f.render_mode || 'overlay'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 font-bold ${f.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-brand-blue'}`}>
                        {f.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => openMapper(f.id)} className="rounded-lg bg-brand-blue px-3 py-1.5 text-white font-bold cursor-pointer hover:bg-blue-800">
                          Scan / Map Blanks
                        </button>
                        <label className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-indigo-700 font-bold cursor-pointer hover:bg-indigo-100">
                          Upload .docx
                          <input
                            type="file"
                            accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              setStatusError('');
                              setStatusBanner('');
                              try {
                                const fd = new FormData();
                                fd.append('docx', file);
                                fd.append('enable_docx_flow', window.confirm('Switch this form to Word (.docx) vector PDF engine after upload? (Click Cancel to upload & inspect placeholders first without changing live mode.)') ? 'true' : 'false');
                                const res = await fetchJson<{
                                  template_r2_key: string;
                                  render_mode: string;
                                  matched_fields: string[];
                                  missing_in_docx: string[];
                                  orphan_in_docx: string[];
                                  warnings?: string[];
                                }>(`${ADMIN_API}/forms/${f.id}/upload-docx`, { method: 'POST', body: fd });
                                const warnNote = res.warnings?.length
                                  ? ` Warning: raw date text (${res.warnings.join(', ')}) found — replace with {{application_date}}.`
                                  : '';
                                setStatusBanner(
                                  `Uploaded ${res.template_r2_key} (${res.render_mode}): ${res.matched_fields.length} matched, ${res.missing_in_docx.length} missing, ${res.orphan_in_docx.length} extra placeholders.${warnNote}`,
                                );
                                await refreshAll();
                              } catch (err) {
                                setStatusError((err as Error).message);
                              }
                            }}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetchJson(`${ADMIN_API}/forms/${f.id}`, { method: 'DELETE' });
                            refreshAll();
                          }}
                          className="rounded-lg border border-red-200 px-2.5 py-1.5 text-red-600 cursor-pointer"
                        >
                          Archive
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'mapper' && !mapperForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
          <Zap className="w-10 h-10 text-brand-orange mx-auto" />
          <p className="text-sm font-bold text-brand-blue">Select a Form to Open Visual Blank Studio</p>
          <p className="text-xs text-slate-500">Pick any form from the Forms tab and click &ldquo;Scan / Map Blanks&rdquo;, or upload a brand-new PDF there.</p>
          <button type="button" onClick={() => setTab('forms')} className="rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white cursor-pointer">
            Go to Forms List
          </button>
        </div>
      )}

      {tab === 'mapper' && mapperForm && (
        <AdminPdfMapper
          form={mapperForm}
          fields={mapperFields}
          pdfBytes={mapperPdfBytes}
          loadingPdf={loadingMapperPdf}
          onChangeFields={setMapperFields}
          onTogglePhotoBox={(enabled) => setMapperForm((prev) => (prev ? { ...prev, has_photo_box: enabled ? 1 : 0 } : prev))}
          onUploadPdfAndScan={async (file) => {
            await uploadAndScanOnForm(mapperForm.id, file, mapperFields.length === 0 || window.confirm('Auto-replace blank boxes with detected blanks from the new PDF? (Click Cancel to keep your existing fields.)'));
          }}
          onSaveFields={saveMapperFields}
          onPublish={handlePublish}
          onStatusMessage={(msg) => setStatusBanner(msg)}
        />
      )}

      {tab === 'users' && (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-brand-blue text-white font-bold uppercase border-b-2 border-brand-orange">
              <tr>
                <th className="px-4 py-3">User & Mobile</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-slate-800">{u.display_name}</p>
                    <p className="text-slate-500">{u.mobile}</p>
                  </td>
                  <td className="px-4 py-3">
                    {u.is_active === 1 ? 'Active' : 'Suspended'}
                    {u.force_password_change === 1 && ' • Must Change Password'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleResetUserPassword(u)}
                        className="inline-flex items-center gap-1 rounded-lg bg-brand-orange px-3 py-1.5 font-bold text-white cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5" /> Reset Password
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await fetchJson(`${ADMIN_API}/users/${u.id}/status`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ is_active: u.is_active !== 1, unlock: true }),
                          });
                          refreshAll();
                        }}
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-semibold cursor-pointer"
                      >
                        {u.is_active === 1 ? 'Suspend' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Delete user ${u.mobile}?`)) return;
                          await fetchJson(`${ADMIN_API}/users/${u.id}`, { method: 'DELETE' });
                          refreshAll();
                        }}
                        className="rounded-lg border border-red-200 px-2.5 py-1.5 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2 text-xs">
          {logs.length === 0 ? (
            <p className="text-slate-500 py-4 text-center">No admin actions recorded yet.</p>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="flex flex-wrap justify-between border-b border-slate-100 pb-2">
                <span className="font-bold text-brand-blue">{log.action} • {log.target_type}:{log.target_id}</span>
                <span className="text-slate-500">{log.created_at}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
