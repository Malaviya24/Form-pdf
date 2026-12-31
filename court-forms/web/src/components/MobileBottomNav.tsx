import { NavLink } from 'react-router-dom';
import { FileCheck2, FileText, Home, UserCheck, Wrench } from 'lucide-react';
import { useLang } from '../lib/LanguageContext';
import type { AuthUser } from '../types';

export function MobileBottomNav({ user }: { user: AuthUser | null }) {
  const { t } = useLang();

  const tabs = user
    ? [
        { to: '/all-forms', label: t('ફોર્મ્સ', 'Forms'), icon: FileText, end: false },
        { to: '/tools', label: t('ટૂલ્સ', 'Tools'), icon: Wrench, end: false },
        { to: '/my-pdfs', label: t('મારી PDF', 'My PDFs'), icon: FileCheck2, end: false },
        { to: '/profiles', label: t('પ્રોફાઇલ', 'Profile'), icon: UserCheck, end: false },
      ]
    : [
        { to: '/', label: t('હોમ', 'Home'), icon: Home, end: true },
        { to: '/all-forms', label: t('ફોર્મ્સ', 'Forms'), icon: FileText, end: false },
        { to: '/tools', label: t('ટૂલ્સ', 'Tools'), icon: Wrench, end: false },
        { to: '/my-pdfs', label: t('મારી PDF', 'My PDFs'), icon: FileCheck2, end: false },
        { to: '/login', label: t('પ્રોફાઇલ', 'Profile'), icon: UserCheck, end: false },
      ];

  return (
    <div
      className="md:hidden fixed inset-x-0 bottom-0 z-40 pointer-events-none px-3"
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <nav
        aria-label="Mobile bottom navigation"
        className="pointer-events-auto mx-auto max-w-[420px] rounded-full bg-white/75 backdrop-blur-2xl backdrop-saturate-[180%] border border-white/80 ring-1 ring-slate-900/[0.06] shadow-[0_12px_34px_rgba(15,23,42,0.16),0_2px_8px_rgba(15,23,42,0.06),inset_0_1px_0_rgba(255,255,255,0.95)] p-1.5"
      >
        <div className={`grid ${user ? 'grid-cols-4' : 'grid-cols-5'} gap-0.5 h-[54px]`}>
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center gap-0.5 rounded-full text-[10px] leading-snug font-bold transition-all duration-200 ease-out active:scale-95 min-w-0 px-1 ${
                    isActive
                      ? 'bg-white text-[#0f4ba1] shadow-[0_2px_10px_rgba(15,23,42,0.12),inset_0_1px_0_rgba(255,255,255,1)] ring-1 ring-slate-900/[0.05]'
                      : 'text-slate-600 hover:text-brand-blue hover:bg-white/40'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-[18px] h-[18px] shrink-0 transition-transform duration-200 ${
                        isActive ? 'text-[#ea580c] stroke-[2.4]' : 'stroke-[1.9]'
                      }`}
                    />
                    <span className={`max-w-full overflow-hidden text-ellipsis whitespace-nowrap pt-[1px] pb-[1px] leading-tight tracking-[-0.01em] ${isActive ? 'font-extrabold' : 'font-semibold'}`}>
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
