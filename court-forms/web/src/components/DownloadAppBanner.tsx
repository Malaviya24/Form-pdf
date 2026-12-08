import { useState } from 'react';
import { Download, Share2, Smartphone, X } from 'lucide-react';
import { useAppMode } from '../lib/appMode';
import { useLang } from '../lib/LanguageContext';

export function DownloadAppBanner() {
  const { t } = useLang();
  const { isAppShell } = useAppMode();
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem('cf_apk_banner_dismissed') === '1');
  const [sharedMsg, setSharedMsg] = useState('');

  if (dismissed || isAppShell) return null;

  const handleShareApk = async () => {
    const apkUrl = `${window.location.origin}/downloads/CourtForms.apk`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Court Forms Android App (APK)',
          text: t(
            'ગુજરાત કોર્ટ અને સરકારી ફોર્મ ભરવા માટે Court Forms Android App (APK) ડાઉનલોડ કરો:',
            'Download the official Court Forms Android App (.APK) directly:',
          ),
          url: apkUrl,
        });
      } else {
        await navigator.clipboard.writeText(apkUrl);
        setSharedMsg(t('APK લિંક કોપી થઈ ગઈ!', 'APK link copied!'));
        window.setTimeout(() => setSharedMsg(''), 2500);
      }
    } catch {
      // ignore user cancel
    }
  };

  return (
    <div className="hidden md:block fixed bottom-4 right-4 w-96 z-50 rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
      <div className="relative flex items-start gap-3 p-3.5">
        <button
          type="button"
          aria-label="Close app download banner"
          onClick={() => {
            sessionStorage.setItem('cf_apk_banner_dismissed', '1');
            setDismissed(true);
          }}
          className="absolute top-2.5 right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 border border-blue-100">
          <Smartphone className="w-5 h-5 text-brand-blue" />
        </div>
        <div className="min-w-0 flex-1 pr-5">
          <p className="text-sm font-bold text-slate-900 font-exo">
            {t('Court Forms Android App (APK)', 'Court Forms Android App (.APK)')}
          </p>
          <p className="mt-0.5 text-xs text-slate-600 leading-snug">
            {t(
              'સીધી APK ફાઈલ Downloads ફોલ્ડરમાં સેવ કરો અને WhatsApp પર શેર કરો.',
              'Downloads directly to your Downloads folder — install or share with anyone.',
            )}
          </p>
          {sharedMsg && <p className="mt-1 text-[11px] font-bold text-green-700">{sharedMsg}</p>}
        </div>
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-2 border-t border-slate-100 bg-slate-50 p-2.5">
        <a
          href="/downloads/CourtForms.apk"
          download="CourtForms.apk"
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-brand-orange px-3 text-xs font-bold text-white shadow-sm hover:bg-orange-600 transition"
        >
          <Download className="w-3.5 h-3.5" />
          {t('APK ડાઉનલોડ કરો', 'Download APK')}
        </a>
        <button
          type="button"
          onClick={handleShareApk}
          className="inline-flex h-9 items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-brand-blue hover:bg-blue-50 cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          {t('શેર', 'Share')}
        </button>
      </div>
    </div>
  );
}
