import React, { createContext, useContext, useState } from 'react';

export type AppLang = 'gu' | 'en';

interface LanguageContextValue {
  lang: AppLang;
  setLang: (l: AppLang) => void;
  t: (gu: string, en: string) => string;
}

const STORAGE_KEY = 'court_forms_lang';

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'gu',
  setLang: () => undefined,
  t: (gu) => gu,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLang>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'en' ? 'en' : 'gu';
  });

  const setLang = (next: AppLang) => {
    setLangState(next);
    localStorage.setItem(STORAGE_KEY, next);
  };

  const t = (gu: string, en: string) => (lang === 'en' ? en : gu);

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  return useContext(LanguageContext);
}
