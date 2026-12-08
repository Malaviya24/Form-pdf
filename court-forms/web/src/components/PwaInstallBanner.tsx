import { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PwaInstallBanner() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(() => sessionStorage.getItem('cf_pwa_dismissed') === '1');

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setPromptEvent(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (dismissed || !promptEvent) return null;

  const handleInstall = async () => {
    await promptEvent.prompt();
    const res = await promptEvent.userChoice;
    if (res.outcome === 'accepted') setPromptEvent(null);
  };

  return (
    <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
      <div className="relative flex items-start gap-3 p-4">
        <button
          type="button"
          aria-label="Close install banner"
          onClick={() => {
            sessionStorage.setItem('cf_pwa_dismissed', '1');
            setDismissed(true);
          }}
          className="absolute top-2.5 right-2.5 text-slate-400 hover:text-slate-600"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50 ring-1 ring-orange-100">
          <Smartphone className="w-6 h-6 text-brand-orange" />
        </div>
        <div className="min-w-0 flex-1 pr-5">
          <p className="text-[15px] font-black leading-5 text-slate-950 font-exo">Install Court Forms</p>
          <p className="mt-1 text-xs font-medium leading-4.5 text-slate-600">
            Home screen par app jevu open karo. Forms ane tools fast & offline access thase.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-[1fr_auto] gap-2 border-t border-slate-100 bg-slate-50/70 p-3">
        <button
          type="button"
          onClick={handleInstall}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-orange px-4 text-sm font-bold text-white shadow-lg shadow-orange-200/70 transition hover:bg-orange-600 cursor-pointer"
        >
          <Download className="w-4 h-4" /> Install App
        </button>
        <button
          type="button"
          onClick={() => {
            sessionStorage.setItem('cf_pwa_dismissed', '1');
            setDismissed(true);
          }}
          className="rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
        >
          Later
        </button>
      </div>
    </div>
  );
}
