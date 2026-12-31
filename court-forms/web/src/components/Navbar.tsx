import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FileCheck2, FileText, Home, Info, LogOut, Phone, UserCheck, Wrench } from 'lucide-react';
import { SkewButton } from './SkewButton';
import type { AuthUser } from '../types';
import { api } from '../lib/api';
import { useLang } from '../lib/LanguageContext';

interface NavbarProps {
  user: AuthUser | null;
  onUserChange: (u: AuthUser | null) => void;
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

export function Navbar({ user, onUserChange }: NavbarProps) {
  const { lang, setLang, t } = useLang();
  const navigate = useNavigate();

  const handleGoHome = () => {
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

  const handleLogout = async () => {
    await api.logout();
    onUserChange(null);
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
        </div>
      </div>
    </header>
  );
}
