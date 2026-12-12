import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileKey2, Lock, Plus, ShieldCheck, Trash2, Upload, UserPlus } from 'lucide-react';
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
import { useLang } from '../lib/LanguageContext';
import { sanitizeMobileInput } from '../lib/fieldConstraints';
import { SectionWatermark } from '../components/SectionWatermark';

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
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = rec.fileName;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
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
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `court-forms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setMsg(t('બેકઅપ ફાઈલ ડાઉનલોડ થઈ ગઈ છે.', 'Backup file downloaded safely to your device.'));
  };

  const handleBackupImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importLocalBackupJson(text);
      setMsg(t(`${res.profiles} પ્રોફાઈલ અને ${res.drafts} ડ્રાફ્ટ પુનઃસ્થાપિત થયા.`, `Restored ${res.profiles} profiles and ${res.drafts} drafts on this device.`));
    } catch (err) {
      setMsg(`Import error: ${(err as Error).message}`);
    }
  };

  const handleClearDevice = async () => {
    if (!window.confirm(t('શું તમે આ ડિવાઇસ પરથી બધી બનાવેલી PDF, પ્રોફાઈલ અને ડ્રાફ્ટ દૂર કરવા માંગો છો?', 'Remove all saved PDFs, profiles, and drafts from this device?'))) return;
    await clearAllLocalDataForUser();
    load();
    setMsg(t('આ એકાઉન્ટનો ડિવાઇસ ડેટા સાફ થઈ ગયો છે.', 'Device data cleared for this account.'));
  };

  return (
    <div className="container-app py-8 space-y-6">
      <SectionWatermark watermark="MY PDFs" title={t('મારી બનાવેલી PDF (સુરક્ષિત લોકલ સેવ)', 'My Created PDFs (Saved Privately on Device)')} />

      <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 flex items-start gap-3 text-xs text-slate-700">
        <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-brand-blue" />
        <div>
          <p className="font-bold text-brand-blue">{t('100% પ્રાઇવેટ અને ઓટો-સેવ:', '100% Private Auto-Save:')}</p>
          <p className="mt-0.5">
            {t(
              'તમારી બનાવેલી તમામ PDF ફક્ત તમારા મોબાઇલ/કમ્પ્યુટરમાં જ આપમેળે સેવ થાય છે — અમારા સર્વર પર અપલોડ થતી નથી.',
              'All generated PDFs save automatically on your own device only and are never uploaded to any server.',
            )}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleBackupExport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-3.5 py-2 text-xs font-bold text-white cursor-pointer hover:bg-blue-800"
          >
            <Download className="w-3.5 h-3.5" /> {t('બેકઅપ ડાઉનલોડ કરો', 'Export Backup')}
          </button>
          <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 cursor-pointer hover:bg-slate-100">
            <Upload className="w-3.5 h-3.5" /> {t('બેકઅપ પાછું લાવો', 'Restore Backup')}
            <input type="file" accept="application/json" onChange={handleBackupImport} className="hidden" />
          </label>
        </div>
        <button
          type="button"
          onClick={handleClearDevice}
          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> {t('ડિવાઇસ ડેટા સાફ કરો', 'Clear Device Data')}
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
            <div key={rec.id} className="rounded-2xl border border-[#ffad7a] bg-white p-4 shadow-sm flex flex-col justify-between gap-3">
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

export function ProfilesPage() {
  const { t } = useLang();
  const [profiles, setProfiles] = useState<SavedProfile[]>([]);
  const [label, setLabel] = useState('Self');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [taluka, setTaluka] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');
  const [mobileError, setMobileError] = useState('');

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
    <div className="container-app py-8 space-y-6 max-w-4xl">
      <SectionWatermark watermark="PROFILES" title={t('સાચવેલા અરજદાર અને કુટુંબ પ્રોફાઈલ', 'Saved Family & Applicant Profiles')} />

      <form onSubmit={addProfile} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-3">
        <h2 className="sm:col-span-2 font-bold text-sm text-brand-blue flex items-center gap-1.5">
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
        <button type="submit" className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-orange py-2.5 text-sm font-bold text-white hover:bg-orange-600 cursor-pointer">
          <Plus className="w-4 h-4" /> Save Local Profile
        </button>
      </form>

      <div className="grid sm:grid-cols-2 gap-4">
        {profiles.map((p) => (
          <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4 flex justify-between items-start gap-3">
            <div className="text-xs space-y-1">
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-bold text-brand-blue">{p.label}</span>
              <p className="font-bold text-sm text-slate-800 pt-1">{p.fields['applicant.full_name']}</p>
              <p className="text-slate-600">{p.fields['applicant.taluka']} {p.fields['applicant.district']}</p>
              <p className="text-slate-500">{p.fields['applicant.address']}</p>
            </div>
            <button
              type="button"
              onClick={() => vaultDb.profiles.delete(p.id).then(load)}
              className="text-red-500 hover:text-red-700 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
