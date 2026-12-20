import { NavLink } from 'react-router-dom';
import { FileCheck2, FileText, Home, LogIn, UserCheck, Wrench } from 'lucide-react';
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
        { to: '/login', label: t('લૉગિન', 'Login'), icon: LogIn, end: false },
      ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-4px_18px_rgba(15,23,42,0.07)] safe-bottom"
    >
      <div className={`grid ${user ? 'grid-cols-4' : 'grid-cols-5'} h-14`}>
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
                  isActive ? 'text-brand-orange' : 'text-slate-600 hover:text-brand-blue'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex items-center justify-center rounded-full px-3 py-0.5 transition ${
                      isActive ? 'bg-orange-100/90 text-brand-orange' : ''
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </span>
                  <span className="truncate max-w-full px-1">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
