import { useEffect, useState } from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useLang } from '../lib/LanguageContext';

export function NetworkStatusBanner() {
  const { t } = useLang();
  const [online, setOnline] = useState<boolean>(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine !== false,
  );
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    let hideTimer: number | undefined;
    const handleOffline = () => {
      if (hideTimer) window.clearTimeout(hideTimer);
      setJustReconnected(false);
      setOnline(false);
    };
    const handleOnline = () => {
      setOnline(true);
      setJustReconnected(true);
      hideTimer = window.setTimeout(() => setJustReconnected(false), 3000);
    };
    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);
    return () => {
      if (hideTimer) window.clearTimeout(hideTimer);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  if (online && !justReconnected) return null;

  if (!online) {
    return (
      <div
        role="alert"
        className="sticky top-0 z-50 bg-amber-50 border-b border-amber-300 px-3 py-2 text-amber-950 shadow-xs"
      >
        <div className="container-app flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
          <div className="flex items-center gap-2 min-w-0">
            <WifiOff className="w-4 h-4 text-amber-700 shrink-0" />
            <span className="leading-snug">
              {t(
                'ઇન્ટરનેટ બંધ છે. કૃપા કરીને Wi-Fi અથવા મોબાઇલ ડેટા ચાલુ કરો.',
                'No internet connection. Please turn on Wi-Fi or mobile data.',
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-amber-700 hover:bg-amber-800 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            {t('ફરી ચકાસો', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      role="status"
      className="sticky top-0 z-50 bg-green-600 px-3 py-1.5 text-white shadow-xs"
    >
      <div className="container-app flex items-center justify-center gap-1.5 text-xs font-bold">
        <Wifi className="w-3.5 h-3.5 shrink-0" />
        <span>{t('ઇન્ટરનેટ ફરી ચાલુ થઈ ગયું છે.', 'Back online.')}</span>
      </div>
    </div>
  );
}
