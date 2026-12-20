import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronRight, Download, FileCheck2, LogOut, Menu, UserCheck, X } from 'lucide-react';
import type { AuthUser } from '../types';
import { api } from '../lib/api';
import { useAppMode } from '../lib/appMode';
import { useLang } from '../lib/LanguageContext';

interface NavbarProps {
  user: AuthUser | null;
  onUserChange: (u: AuthUser | null) => void;
  drawerOpen?: boolean;
  onDrawerChange?: (open: boolean) => void;
}

function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2 min-w-0">
      <svg viewBox="0 0 48 48" className="h-8 w-8 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#0f4ba1" />
        <line x1="24" y1="11" x2="24" y2="35" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="17" y1="35" x2="31" y2="35" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="12" y1="15.5" x2="36" y2="15.5" stroke="#ff6200" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M13 15.5l-3.8 8.5h7.6L13 15.5Z" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" fill="none" />
        <path d="M9.2 24c0 2.2 1.7 3.5 3.8 3.5s3.8-1.3 3.8-3.5" stroke="#ffffff" strokeWidth="1.5" fill="none" />
        <path d="M35 15.5l-3.8 8.5h7.6L35 15.5Z" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" fill="none" />
        <path d="M31.2 24c0 2.2 1.7 3.5 3.8 3.5s3.8-1.3 3.8-3.5" stroke="#ffffff" strokeWidth="1.5" fill="none" />
      </svg>
      <span className="font-exo font-extrabold text-base sm:text-lg tracking-tight text-brand-blue whitespace-nowrap">
        COURT <span className="text-brand-orange">FORMS</span>
      </span>
    </span>
  );
}

export function Navbar({ user, onUserChange, drawerOpen, onDrawerChange }: NavbarProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const mobileOpen = drawerOpen ?? internalOpen;
  const setMobileOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === 'function' ? next(mobileOpen) : next;
    setInternalOpen(resolved);
    onDrawerChange?.(resolved);
  };
  const { lang, setLang, t } = useLang();
  const { isApk } = useAppMode();
  const navigate = useNavigate();

  const handleGoHome = () => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { to: '/', label: t('હોમ', 'Home') },
    { to: '/all-forms', label: t('બધા ફોર્મ', 'All Forms') },
    { to: '/tools', label: t('ટૂલ્સ', 'Tools') },
    { to: '/my-pdfs', label: t('મારી PDF', 'My PDFs') },
  ];

  const drawerExtraLinks = [
    { to: '/profiles', label: t('પ્રોફાઇલ્સ', 'Profiles') },
    { to: '/about', label: t('અમારા વિશે', 'About') },
    { to: '/contact-us', label: t('સંપર્ક', 'Contact') },
  ];

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    await api.logout();
    onUserChange(null);
    setMobileOpen(false);
    navigate('/');
  };

  const LangToggle = () => (
    <div
      role="group"
      aria-label="Language switcher"
      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold shrink-0"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`rounded-md px-2 py-1 transition cursor-pointer ${
          lang === 'en' ? 'bg-brand-blue text-white' : 'text-slate-600 hover:text-brand-blue'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('gu')}
        className={`rounded-md px-2 py-1 transition cursor-pointer ${
          lang === 'gu' ? 'bg-brand-orange text-white' : 'text-slate-600 hover:text-brand-orange'
        }`}
      >
        ગુ
      </button>
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 safe-top">
        <div className="container-app flex h-14 sm:h-16 items-center justify-between gap-2 sm:gap-4">
          <Link
            to="/"
            onClick={handleGoHome}
            aria-label="Court Forms Home"
            className="flex items-center shrink-0 min-w-0 cursor-pointer"
          >
            <BrandMark />
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive ? 'text-brand-blue' : 'text-slate-700 hover:text-brand-blue'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 inset-x-0 h-0.5 bg-brand-orange rounded-full" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <LangToggle />

            <div className="hidden lg:flex items-center gap-2">
              {user ? (
                <>
                  <Link
                    to="/profiles"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-800 hover:border-brand-blue"
                  >
                    <UserCheck className="w-4 h-4 text-brand-blue" />
                    <span className="max-w-28 truncate">{user.display_name}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-red-700 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" /> {t('લૉગઆઉટ', 'Logout')}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-bold text-brand-blue hover:bg-slate-50 transition"
                  >
                    {t('લૉગિન', 'Login')}
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex h-9 items-center rounded-lg bg-brand-orange hover:bg-orange-600 px-4 text-sm font-bold text-white transition"
                  >
                    {t('રજીસ્ટર', 'Register')}
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-brand-blue cursor-pointer"
              aria-label="Open Navigation Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <div
        aria-hidden={!mobileOpen}
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-50 bg-slate-900/40 transition-opacity duration-200 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="Navigation Drawer"
        aria-hidden={!mobileOpen}
        className={`fixed top-0 right-0 bottom-0 z-50 w-[82%] max-w-xs bg-white border-l border-slate-200 flex flex-col transform transition-transform duration-200 ease-out safe-top safe-bottom ${
          mobileOpen ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between px-4 h-14 border-b border-slate-200 shrink-0">
          <Link to="/" onClick={handleGoHome} className="flex items-center cursor-pointer">
            <BrandMark />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close Menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {[...navLinks, ...drawerExtraLinks].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold transition ${
                  isActive ? 'bg-blue-50 text-brand-blue' : 'text-slate-700 hover:bg-slate-50'
                }`
              }
            >
              <span>{item.label}</span>
              <ChevronRight className="w-4 h-4 opacity-40" />
            </NavLink>
          ))}

          {!isApk && (
            <a
              href="/downloads/CourtForms.apk"
              download="CourtForms.apk"
              onClick={() => setMobileOpen(false)}
              className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-bold text-brand-blue hover:bg-slate-100"
            >
              <Download className="w-4 h-4" />
              <span>{t('Android APK ડાઉનલોડ', 'Download Android APK')}</span>
            </a>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 bg-slate-50 shrink-0">
          {user ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <FileCheck2 className="w-4 h-4 text-brand-blue shrink-0" />
                <span className="font-bold truncate">{user.display_name}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full min-h-11 rounded-xl bg-slate-900 text-sm font-bold text-white cursor-pointer"
              >
                {t('લૉગઆઉટ', 'Logout')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-blue text-sm font-bold text-brand-blue"
              >
                {t('લૉગિન', 'Login')}
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-orange text-sm font-bold text-white"
              >
                {t('રજીસ્ટર', 'Register')}
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
