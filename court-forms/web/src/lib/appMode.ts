import { useEffect, useState } from 'react';

function detectApk(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const src = params.get('source');
  const hasBridge = Boolean((window as unknown as { AndroidBlobDownloader?: unknown }).AndroidBlobDownloader);
  const hasUa = navigator.userAgent.includes('CourtFormsAPK');
  if (src === 'apk' || hasBridge || hasUa) {
    try {
      sessionStorage.setItem('cf_is_apk', '1');
    } catch {
      // ignore
    }
    return true;
  }
  try {
    return sessionStorage.getItem('cf_is_apk') === '1';
  } catch {
    return false;
  }
}

function detectStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  const src = params.get('source');
  const standaloneMatch =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true;
  if (src === 'pwa' || standaloneMatch) {
    try {
      sessionStorage.setItem('cf_is_pwa', '1');
    } catch {
      // ignore
    }
    return true;
  }
  try {
    return sessionStorage.getItem('cf_is_pwa') === '1';
  } catch {
    return false;
  }
}

export function useAppMode(): { isApk: boolean; isPwa: boolean; isAppShell: boolean } {
  const [state, setState] = useState(() => {
    const isApk = detectApk();
    const isPwa = detectStandalonePwa();
    return { isApk, isPwa, isAppShell: isApk || isPwa };
  });

  useEffect(() => {
    const isApk = detectApk();
    const isPwa = detectStandalonePwa();
    setState({ isApk, isPwa, isAppShell: isApk || isPwa });
  }, []);

  return state;
}
