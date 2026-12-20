import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, FileKey2, Lock, Plus, Trash2, Upload, UserPlus } from 'lucide-react';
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
import { downloadBlobFile } from '../lib/downloadFile';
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
      await downloadBlobFile(blob, rec.fileName, 'application/pdf');
      setMsg(t('PDF ફાઈલ ડાઉનલોડ થઈ ગઈ છે.', 'PDF downloaded.'));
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
    setMsg(t('બેકઅપ ડાઉનલોડ થઈ ગયો.', 'Backup exported.'));
  };

  const handleBackupImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importLocalBackupJson(text);
      setMsg(t(`${res.profiles} પ્રોફાઈલ અને ${res.drafts} ડ્રાફ્ટ પુનઃસ્થાપિત થયા.`, `Restored ${res.profiles} profiles and ${res.drafts} drafts.`));
    } catch (err) {
      setMsg(`Import error: ${(err as Error).message}`);
    }
  };

  const handleClearDevice = async () => {
    if (!window.confirm(t('શું તમે આ ડિવાઇસ પરથી બધી બનાવેલી PDF, પ્રોફાઈલ અને ડ્રાફ્ટ દૂર કરવા માંગો છો?', 'Remove all saved PDFs, profiles, and drafts from this device?'))) return;
    await clearAllLocalDataForUser();
    load();
    setMsg(t('ડિવાઇસ ડેટા સાફ થઈ ગયો છે.', 'Device data cleared.'));
  };

  return (
    <div className="container-app py-6 sm:py-8 space-y-5">
      <SectionWatermark title={t('મારી PDF', 'My PDFs')} />

      <div className="rounded-xl border border-slate-200 bg-white p-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleBackupExport}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-brand-blue px-3.5 text-xs font-bold text-white cursor-pointer hover:bg-blue-800"
          >
            <Download className="w-3.5 h-3.5" /> {t('બેકઅપ સેવ કરો', 'Export Backup')}
          </button>
          <label className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 text-xs font-bold text-slate-700 cursor-pointer hover:border-brand-blue">
            <Upload className="w-3.5 h-3.5" /> {t('બેકઅપ લાવો', 'Restore Backup')}
            <input type="file" accept="application/json" onChange={handleBackupImport} className="hidden" />
          </label>
        </div>
        <button
          type="button"
          onClick={handleClearDevice}
          className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 hover:bg-red-100 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> {t('સાફ કરો', 'Clear Data')}
        </button>
      </div>

      {msg && <p className="text-xs font-bold text-brand-blue">{msg}</p>}

      {records.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <p className="text-sm font-bold text-slate-700">{t('હજી સુધી કોઈ PDF સેવ થયેલ નથી.', 'No saved PDFs yet.')}</p>
          <Link to="/all-forms" className="inline-flex min-h-10 items-center rounded-xl bg-green-600 hover:bg-green-700 px-5 text-xs font-bold text-white">
            {t('બધા ફોર્મ જુઓ', 'Browse Forms')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {records.map((rec) => (
            <div key={rec.id} className="h-full rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs mb-1.5">
                  <span className="font-semibold text-slate-500">{rec.pageCount} {t('પેજ', 'Pages')} • {Math.round(rec.sizeBytes / 1024)} KB</span>
                  {rec.isLocked && (
                    <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-brand-blue">
                      <Lock className="w-3 h-3" /> Locked
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-sm text-slate-900">{rec.formTitleGu}</h3>
                <p className="text-xs text-slate-500 truncate mt-0.5">{rec.fileName}</p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleDownload(rec)}
                  className="flex-1 min-h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-green-600 px-3 text-xs font-bold text-white hover:bg-green-700 cursor-pointer"
                >
                  {rec.isLocked ? <FileKey2 className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
                  {t('ડાઉનલોડ', 'Download')}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(rec.id)}
                  className="min-h-10 w-10 inline-flex items-center justify-center rounded-xl border border-slate-200 text-red-600 hover:bg-red-50 cursor-pointer"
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
      setMobileError(t('મોબાઇલ નંબર બરાબર 10 અંકનો હોવો જોઈએ.', 'Mobile number must be exactly 10 digits.'));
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
    <div className="container-app py-6 sm:py-8 space-y-5 max-w-4xl">
      <SectionWatermark title={t('સેવ કરેલી પ્રોફાઈલ', 'Saved Profiles')} />

      <form onSubmit={addProfile} className="rounded-2xl border border-slate-200 bg-white p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <h2 className="sm:col-span-2 font-bold text-sm text-brand-blue flex items-center gap-1.5">
          <UserPlus className="w-4 h-4" /> {t('નવી પ્રોફાઈલ ઉમેરો', 'Add New Profile')}
        </h2>
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder={t('પ્રોફાઈલ નામ (Self / Client)', 'Profile Label')} className="min-h-11 rounded-xl border border-slate-300 px-3.5 text-base" />
        <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={t('પૂર્ણ નામ', 'Full Name')} className="min-h-11 rounded-xl border border-slate-300 px-3.5 text-base" />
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
          className="min-h-11 rounded-xl border border-slate-300 px-3.5 text-base"
        />
        <input value={taluka} onChange={(e) => setTaluka(e.target.value)} placeholder={t('તાલુકો', 'Taluka')} className="min-h-11 rounded-xl border border-slate-300 px-3.5 text-base" />
        <input value={district} onChange={(e) => setDistrict(e.target.value)} placeholder={t('જિલ્લો', 'District')} className="min-h-11 rounded-xl border border-slate-300 px-3.5 text-base" />
        <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder={t('સરનામું', 'Address')} className="min-h-11 rounded-xl border border-slate-300 px-3.5 text-base" />
        {mobileError && <p className="sm:col-span-2 text-xs font-bold text-red-600">{mobileError}</p>}
        <button type="submit" className="sm:col-span-2 min-h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-blue text-sm font-bold text-white hover:bg-blue-800 cursor-pointer">
          <Plus className="w-4 h-4" /> {t('પ્રોફાઈલ સેવ કરો', 'Save Profile')}
        </button>
      </form>

      <div className="grid sm:grid-cols-2 gap-4">
        {profiles.map((p) => (
          <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-4 flex justify-between items-start gap-3">
            <div className="text-xs space-y-1">
              <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">{p.label}</span>
              <p className="font-bold text-sm text-slate-900 pt-1">{p.fields['applicant.full_name']}</p>
              <p className="text-slate-600">{p.fields['applicant.taluka']} {p.fields['applicant.district']}</p>
              <p className="text-slate-500">{p.fields['applicant.address']}</p>
            </div>
            <button
              type="button"
              onClick={() => vaultDb.profiles.delete(p.id).then(load)}
              className="text-red-600 hover:text-red-700 cursor-pointer"
              aria-label="Delete profile"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
