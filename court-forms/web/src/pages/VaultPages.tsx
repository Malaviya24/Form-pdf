import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Download, FileKey2, Lock, LogOut, ShieldCheck, Trash2, UserCheck } from 'lucide-react';
import {
  decryptBytesWithPassphrase,
  listCreatedPdfsForCurrentUser,
  vaultDb,
  type CreatedPdfRecord,
} from '../lib/localVault';
import { api } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import { downloadBlobFile } from '../lib/downloadFile';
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

  return (
    <div className="container-app py-5 sm:py-8 space-y-6">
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
