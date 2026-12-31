import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, Download, FileCheck2, FileText, Home, Info, LogOut, Menu, Phone, Share2, Smartphone, UserCheck, Wrench, X } from 'lucide-react';
import { SkewButton } from './SkewButton';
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

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 min-w-0">
      <svg viewBox="0 0 48 48" className="h-8 w-8 sm:h-9 sm:w-9 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#0f4ba1" />
        <circle cx="24" cy="24" r="18.5" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.1" fill="none" />
        <line x1="24" y1="11" x2="24" y2="35" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="17" y1="35" x2="31" y2="35" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="12" y1="15.5" x2="36" y2="15.5" stroke="#fb923c" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M13 15.5l-3.8 8.5h7.6L13 15.5Z" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" fill="none" />
        <path d="M9.2 24c0 2.2 1.7 3.5 3.8 3.5s3.8-1.3 3.8-3.5" stroke="#ffffff" strokeWidth="1.5" fill="none" />
        <path d="M35 15.5l-3.8 8.5h7.6L35 15.5Z" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" fill="none" />
        <path d="M31.2 24c0 2.2 1.7 3.5 3.8 3.5s3.8-1.3 3.8-3.5" stroke="#ffffff" strokeWidth="1.5" fill="none" />
      </svg>
      <span className="flex flex-col leading-tight min-w-0">
        <span className="font-exo font-extrabold text-[15px] sm:text-lg tracking-tight text-brand-blue whitespace-nowrap">
          COURT <span className="text-brand-orange">FORMS</span>
        </span>
        {!compact && (
          <span className="text-[9.5px] sm:text-[11px] font-semibold text-slate-600 truncate pt-0.5 leading-snug">
            કોર્ટ • જનસેવા • મહેસૂલ પોર્ટલ
          </span>
        )}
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
  const [shareMsg, setShareMsg] = useState('');
  const { lang, setLang, t } = useLang();
  const { isApk } = useAppMode();
  const navigate = useNavigate();
  const location = useLocation();
  const isProfilePage =
    location.pathname === '/profiles' ||
    location.pathname.startsWith('/profiles/') ||
    (!user && location.pathname === '/login');

  const handleGoHome = () => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const homeTarget = user ? '/all-forms' : '/';

  const navLinks = [
    ...(user ? [] : [{ to: '/', label: t('હોમ', 'Home'), icon: Home }]),
    { to: '/all-forms', label: t('બધા ફોર્મ', 'All Forms'), icon: FileText },
    { to: '/tools', label: t('ટૂલ્સ', 'Tools'), icon: Wrench },
    { to: '/my-pdfs', label: t('મારી PDF', 'My PDFs'), icon: FileCheck2 },
    { to: '/about', label: t('અમારા વિશે', 'About'), icon: Info },
    { to: '/contact-us', label: t('સંપર્ક', 'Contact'), icon: Phone },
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

  const handleShareApp = async () => {
    const shareUrl = `${window.location.origin}/downloads/CourtForms.apk`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Court Forms Android App (.APK)',
          text: t(
            'ગુજરાત કોર્ટ અને સરકારી ફોર્મ ભરવા માટે Court Forms Android App (APK) ડાઉનલોડ કરો:',
            'Download the official Court Forms Android App (.APK):',
          ),
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setShareMsg(t('APK લિંક કોપી થઈ ગઈ!', 'APK link copied!'));
        window.setTimeout(() => setShareMsg(''), 2500);
      }
    } catch {
      // user cancelled share sheet
    }
  };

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
      className="inline-flex items-center rounded-lg border border-slate-300 bg-slate-100 p-0.5 text-xs font-bold shrink-0"
    >
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`rounded-md px-2 py-1 transition cursor-pointer ${
          lang === 'en' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-600 hover:text-brand-blue'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('gu')}
        className={`rounded-md px-2 py-1 transition cursor-pointer ${
          lang === 'gu' ? 'bg-brand-orange text-white shadow-xs' : 'text-slate-600 hover:text-brand-orange'
        }`}
      >
        ગુ
      </button>
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-xs safe-top">
        <div className="container-app flex h-14 sm:h-16 items-center justify-between gap-2 sm:gap-3">
          <Link
            to={homeTarget}
            onClick={handleGoHome}
            aria-label={user ? 'Court Forms All Forms' : 'Court Forms Home'}
            className="flex items-center shrink-0 min-w-0 cursor-pointer hover:opacity-90 active:scale-[0.98] transition"
          >
            <BrandMark />
          </Link>

        <nav className="hidden lg:flex items-center gap-5 xl:gap-6">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative inline-flex items-center gap-1.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive ? 'text-brand-blue' : 'text-slate-700 hover:text-brand-blue'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-brand-orange' : 'text-brand-blue/80'}`} />
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute bottom-0 inset-x-0 h-0.5 rounded-full bg-brand-orange" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {/* Top-Right Language Switcher always visible on both Mobile & Desktop */}
          <LangToggle />

          <div className="hidden lg:flex items-center gap-2">
            {user ? (
              <>
                <Link
                  to="/profiles"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-bold text-slate-800 hover:border-brand-blue"
                >
                  <UserCheck className="w-4 h-4 text-brand-blue" />
                  <span className="max-w-28 truncate">{user.display_name}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-bold text-[#c2410c] hover:bg-orange-50 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" /> {t('લૉગઆઉટ', 'Logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-brand-blue/30 px-4 py-1.5 text-sm font-bold text-brand-blue transition hover:bg-brand-blue/5"
                >
                  {t('લૉગિન', 'Login')}
                </Link>
                <Link to="/register">
                  <SkewButton>{t('રજીસ્ટર', 'Register')}</SkewButton>
                </Link>
              </>
            )}
          </div>

          {isProfilePage && (
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-brand-blue hover:text-brand-blue transition cursor-pointer"
              aria-label="Open Navigation Menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          )}
        </div>
      </div>
      </header>

      {/* Backdrop overlay rendered outside sticky header so it sits above bottom nav */}
      <div
        aria-hidden={!mobileOpen}
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-[1px] transition-opacity duration-300 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Right-to-Left Slide-In Hamburger Drawer */}
      <aside
        aria-label="Navigation Drawer"
        aria-hidden={!mobileOpen}
        className={`fixed top-0 right-0 bottom-0 z-50 w-[84%] max-w-sm bg-white shadow-2xl border-l border-slate-200 flex flex-col transform transition-transform duration-300 ease-out safe-top safe-bottom ${
          mobileOpen ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between px-4 h-14 sm:h-16 border-b border-slate-200 shrink-0">
          <Link to={homeTarget} onClick={handleGoHome} className="flex items-center gap-2 min-w-0 cursor-pointer">
            <BrandMark compact />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close Menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive ? 'bg-orange-50 text-[#c2410c]' : 'text-slate-700 hover:bg-slate-50'
                }`
              }
            >
              <span>{item.label}</span>
              <ChevronRight className="w-4 h-4 opacity-50" />
            </NavLink>
          ))}

          <Link
            to="/profiles"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <span className="flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-brand-blue" /> {t('સેવ કરેલી પ્રોફાઇલ', 'Saved Profiles')}
            </span>
            <ChevronRight className="w-4 h-4 opacity-50" />
          </Link>

          {/* Android App APK Download + Share moved cleanly inside Hamburger Drawer */}
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 border border-blue-100">
                <Smartphone className="w-4.5 h-4.5 text-brand-blue" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 font-exo">
                  {t('Court Forms Android App', 'Court Forms Android App')}
                </p>
                <p className="text-[11px] text-slate-500 leading-snug">
                  {t('સીધી APK ડાઉનલોડ કરો અથવા મિત્રોને શેર કરો', 'Download APK or share with friends')}
                </p>
              </div>
            </div>
            {shareMsg && <p className="text-[11px] font-bold text-green-700">{shareMsg}</p>}
            <div className="flex items-center gap-2">
              {!isApk && (
                <a
                  href="/downloads/CourtForms.apk"
                  download="CourtForms.apk"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-brand-orange px-3 text-xs font-bold text-white shadow-sm hover:bg-[#c2410c] transition"
                >
                  <Download className="w-4 h-4" />
                  <span>{t('Android APK ડાઉનલોડ', 'Download APK')}</span>
                </a>
              )}
              <button
                type="button"
                onClick={handleShareApp}
                className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-bold text-brand-blue hover:bg-blue-50 cursor-pointer ${
                  isApk ? 'w-full' : 'shrink-0'
                }`}
                aria-label="Share Android App APK"
              >
                <Share2 className="w-4 h-4" />
                <span>{t('શેર કરો', 'Share')}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/70 shrink-0">
          {user ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-700">
                <UserCheck className="w-4 h-4 text-brand-blue shrink-0" />
                <span className="font-bold truncate">{user.display_name}</span>
                <span className="text-slate-400">({user.mobile})</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white hover:bg-red-700 cursor-pointer"
              >
                {t('લૉગઆઉટ', 'Logout')}
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center rounded-xl border border-brand-blue py-2.5 text-sm font-bold text-brand-blue hover:bg-blue-50"
              >
                {t('લૉગિન', 'Login')}
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                <SkewButton className="w-full py-2.5">{t('રજીસ્ટર', 'Register')}</SkewButton>
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
