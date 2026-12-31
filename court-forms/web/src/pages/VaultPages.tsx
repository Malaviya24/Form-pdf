import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, FileKey2, Lock, LogOut, Plus, ShieldCheck, Trash2, Upload, UserCheck, UserPlus } from 'lucide-react';
import {
  activeVaultUserId,
  clearAllLocalDataForUser,
  decryptBytesWithPassphrase,
  exportLocalBackupJson,
  importLocalBackupJson,
  listCreatedPdfsForCurrentUser,
  vaultDb,
  type CreatedPdfRecord,
  type SavedProfile,
} from '../lib/localVault';
import { api } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import { downloadBlobFile } from '../lib/downloadFile';
import { sanitizeMobileInput } from '../lib/fieldConstraints';
import { AccountInfoLinksCard } from '../components/AccountInfoLinksCard';
import type { AuthUser } from '../types';

export function MyPdfsPage() {
  const { t } = useLang();
  const [records, setRecords] = useState<CreatedPdfRecord[]>([]);
  const [msg, setMsg] = useState('');

  const load = () => listCreatedPdfsForCurrentUser().then(setRecords);
  useEffect(() => {
    load();
  }, []);

  const handleDownload = async (rec: CreatedPdfRecord) => {
    try {
      let blob = rec.pdfBlob;
      if (rec.isLocked && rec.encryptedPayload) {
        const pin = window.prompt(t('આ PDF ખોલવા માટે તમારો PIN/પાસવર્ડ દાખલ કરો:', 'Enter your PDF unlock PIN/passphrase:'));
        if (!pin) return;
        const bytes = await decryptBytesWithPassphrase(rec.encryptedPayload, pin);
        blob = new Blob([bytes as unknown as BlobPart], { type: 'application/pdf' });
      }
      if (!blob) return;
      await downloadBlobFile(blob, rec.fileName, 'application/pdf');
      setMsg(t('PDF ફાઈલ ડાઉનલોડ થઈ ગઈ છે.', 'PDF downloaded to your device.'));
    } catch {
      window.alert(t('ખોટો PIN અથવા ફાઈલ ખૂલી શકી નથી.', 'Incorrect PIN or file could not be unlocked.'));
    }
  };

  const handleDelete = async (id: string) => {
    await vaultDb.createdPdfs.delete(id);
    load();
  };

  const handleBackupExport = async () => {
    const json = await exportLocalBackupJson(activeVaultUserId());
    await downloadBlobFile(
      new Blob([json], { type: 'application/json' }),
      `court-forms-backup-${new Date().toISOString().slice(0, 10)}.json`,
      'application/json',
    );
    setMsg(t('બેકઅપ ફાઈલ ડાઉનલોડ થઈ ગઈ છે.', 'Backup file downloaded safely to your device.'));
  };

  const handleBackupImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importLocalBackupJson(text);
      setMsg(t(`${res.profiles} પ્રોફાઈલ અને ${res.drafts} ડ્રાફ્ટ પુનઃસ્થાપિત થયા.`, `Restored ${res.profiles} profiles and ${res.drafts} drafts on this device.`));
    } catch {
      setMsg(t('બેકઅપ ફાઇલ વાંચી શકાઈ નથી. કૃપા કરીને સાચી બેકઅપ ફાઇલ પસંદ કરો.', 'Could not read this backup file. Please choose a valid backup file.'));
    }
  };

  const handleClearDevice = async () => {
    if (!window.confirm(t('શું તમે આ ડિવાઇસ પરથી બધી બનાવેલી PDF, પ્રોફાઈલ અને ડ્રાફ્ટ દૂર કરવા માંગો છો?', 'Remove all saved PDFs, profiles, and drafts from this device?'))) return;
    await clearAllLocalDataForUser();
    load();
    setMsg(t('આ એકાઉન્ટનો ડિવાઇસ ડેટા સાફ થઈ ગયો છે.', 'Device data cleared for this account.'));
  };

  return (
    <div className="container-app py-5 sm:py-8 space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleBackupExport}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-brand-blue px-2 sm:px-3.5 text-[11px] sm:text-xs font-bold text-white cursor-pointer hover:bg-blue-800 transition whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t('બેકઅપ ડાઉનલોડ', 'Export Backup')}</span>
          </button>
          <label className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-2 sm:px-3.5 text-[11px] sm:text-xs font-bold text-slate-700 cursor-pointer hover:bg-slate-100 transition whitespace-nowrap">
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t('બેકઅપ પાછું લાવો', 'Restore Backup')}</span>
            <input type="file" accept="application/json" onChange={handleBackupImport} className="hidden" />
          </label>
        </div>
        <button
          type="button"
          onClick={handleClearDevice}
          className="w-full sm:w-auto inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 text-xs font-bold text-red-700 hover:bg-red-100 transition cursor-pointer whitespace-nowrap"
        >
          <Trash2 className="w-3.5 h-3.5 shrink-0" />
          <span>{t('ડિવાઇસ ડેટા સાફ કરો', 'Clear Device Data')}</span>
        </button>
      </div>

      {msg && <p className="text-xs font-bold text-brand-blue">{msg}</p>}

      {records.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-3">
          <p className="text-sm font-bold text-slate-700">{t('આ ડિવાઇસમાં હજી સુધી કોઈ PDF સેવ થયેલ નથી.', 'No created PDFs saved on this device yet.')}</p>
          <Link to="/all-forms" className="inline-block rounded-full bg-brand-orange px-5 py-2 text-xs font-bold text-white">
            {t('બધા ફોર્મ જુઓ અને પ્રથમ PDF બનાવો', 'Browse Forms & Generate First PDF')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {records.map((rec) => (
            <div key={rec.id} className="rounded-2xl border border-blue-200 bg-white p-4 shadow-sm flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs mb-1">
                  <span className="font-bold text-brand-orange">{rec.pageCount} Pages • {Math.round(rec.sizeBytes / 1024)} KB</span>
                  {rec.isLocked && (
                    <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-brand-blue">
                      <Lock className="w-3 h-3" /> AES Locked
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-sm text-slate-800">{rec.formTitleGu}</h3>
                <p className="text-xs text-slate-500">{rec.fileName}</p>
                <p className="text-[11px] text-slate-400 mt-1">{new Date(rec.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleDownload(rec)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-green-700 cursor-pointer"
                >
                  {rec.isLocked ? <FileKey2 className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(rec.id)}
                  className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                  aria-label="Delete local PDF"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface ProfilesPageProps {
  user?: AuthUser | null;
  onUserChange?: (u: AuthUser | null) => void;
}

export function ProfilesPage({ user, onUserChange }: ProfilesPageProps) {
  const { t } = useLang();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [label, setLabel] = useState('Self');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [taluka, setTaluka] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [mobileError, setMobileError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  const firstGrapheme = (text: string): string => {
    const seg = (Intl as unknown as { Segmenter?: new (loc: string, opts: { granularity: 'grapheme' }) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter;
    if (seg) {
      const iter = new seg('gu', { granularity: 'grapheme' }).segment(text);
      const first = iter[Symbol.iterator]().next();
      if (!first.done) return first.value.segment;
    }
    return Array.from(text)[0] || '';
  };

  const initials = (user?.display_name || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => firstGrapheme(part).toUpperCase())
    .join('');

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await api.logout();
      onUserChange?.(null);
      navigate('/');
    } finally {
      setLoggingOut(false);
    }
  };

  const load = () => vaultDb.profiles.where('userId').equals(activeVaultUserId()).toArray().then(setProfiles);
  useEffect(() => {
    load();
  }, []);

  const addProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    const cleanMobile = sanitizeMobileInput(mobile);
    if (cleanMobile && !/^\d{10}$/.test(cleanMobile)) {
      setMobileError(t('મોબાઇલ નંબર બરાબર 10 અંકનો હોવો જોઈએ (ઉદા. 8866353250).', 'Mobile number must be exactly 10 digits (e.g. 8866353250).'));
      return;
    }
    setMobileError('');
    await vaultDb.profiles.put({
      id: `prof_${crypto.randomUUID()}`,
      userId: activeVaultUserId(),
      label: label.trim() || 'Profile',
      relation: 'self',
      fields: {
        'applicant.full_name': fullName.trim(),
        'applicant.mobile': cleanMobile,
        'applicant.taluka': taluka.trim(),
        'applicant.district': district.trim(),
        'applicant.address': address.trim(),
      },
      updatedAt: new Date().toISOString(),
    });
    setFullName('');
    setMobile('');
    setTaluka('');
    setDistrict('');
    setAddress('');
    load();
  };

  return (
    <div className="container-app py-5 sm:py-8 space-y-6 max-w-4xl">
      {user && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0f4ba1] to-[#1d64cc] text-base font-extrabold text-white shadow-sm">
              {initials || 'U'}
            </div>
            <div className="min-w-0">
              <p className="text-base font-extrabold text-slate-900 leading-snug truncate">
                {user.display_name}
              </p>
              <p className="text-xs font-medium text-slate-500 leading-snug truncate">
                {user.mobile}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700 shrink-0">
            <UserCheck className="w-3.5 h-3.5" />
            <span>{t('લૉગિન', 'Active')}</span>
          </span>
        </div>
      )}

      <form onSubmit={addProfile} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-3">
        <h2 className="sm:col-span-2 border-l-3 border-brand-blue pl-2.5 font-bold text-sm text-brand-blue flex items-center gap-1.5">
          <UserPlus className="w-4 h-4" /> {t('નવી ઓટોફિલ પ્રોફાઈલ ઉમેરો (ફક્ત તમારા ડિવાઇસ પર સેવ)', 'Add Saved Autofill Profile (Private to Your Device)')}
        </h2>
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Profile Label (Self / Father / Client)" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Applicant Full Name" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <input
          type="text"
          inputMode="numeric"
          maxLength={10}
          pattern="\d{10}"
          value={mobile}
          onChange={(e) => {
            setMobile(sanitizeMobileInput(e.target.value));
            if (mobileError) setMobileError('');
          }}
          placeholder={t('મોબાઇલ નંબર (10 digits)', 'Mobile Number (10 digits)')}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
        />
        <input value={taluka} onChange={(e) => setTaluka(e.target.value)} placeholder="Taluka" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="District" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Full Residential Address" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
        {mobileError && <p className="sm:col-span-2 text-xs font-bold text-red-600">{mobileError}</p>}
        <button type="submit" className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-blue py-2.5 text-sm font-bold text-white hover:bg-blue-800 cursor-pointer">
          <Plus className="w-4 h-4" /> Save Local Profile
        </button>
      </form>

      {profiles.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-4">
          {profiles.map((p) => (
            <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4 flex justify-between items-start gap-3">
              <div className="text-xs space-y-1 min-w-0">
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-bold text-brand-blue">{p.label}</span>
                <p className="font-bold text-sm text-slate-800 pt-1 break-words">{p.fields['applicant.full_name']}</p>
                <p className="text-slate-600 break-words">{p.fields['applicant.taluka']} {p.fields['applicant.district']}</p>
                <p className="text-slate-500 break-words">{p.fields['applicant.address']}</p>
              </div>
              <button
                type="button"
                onClick={() => vaultDb.profiles.delete(p.id).then(load)}
                className="text-red-500 hover:text-red-700 cursor-pointer shrink-0"
                aria-label="Delete saved profile"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <AccountInfoLinksCard showLanguageRow />

      {user && (
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border border-red-200 bg-white py-3 text-sm font-bold text-red-600 shadow-xs hover:bg-red-50 active:bg-red-100 transition cursor-pointer disabled:opacity-60"
        >
          <LogOut className="w-4 h-4" />
          <span>{loggingOut ? t('લૉગઆઉટ થઈ રહ્યું છે...', 'Logging out...') : t('લૉગઆઉટ', 'Logout')}</span>
        </button>
      )}
    </div>
  );
}
