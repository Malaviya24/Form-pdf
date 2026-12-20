import { Link } from 'react-router-dom';
import { Mail, Phone } from 'lucide-react';
import { useAppMode } from '../lib/appMode';
import { useLang } from '../lib/LanguageContext';

export function Footer() {
  const { t } = useLang();
  const { isApk, isAppShell } = useAppMode();

  return (
    <footer className="bg-white border-t border-slate-200 text-slate-700 mt-10 safe-bottom">
      <div className="container-app py-6 sm:py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
            <span className="font-exo font-extrabold text-brand-blue">
              COURT <span className="text-brand-orange">FORMS</span>
            </span>
            <Link to="/all-forms" className="text-slate-600 hover:text-brand-blue">{t('બધા ફોર્મ', 'All Forms')}</Link>
            <Link to="/tools" className="text-slate-600 hover:text-brand-blue">{t('ટૂલ્સ', 'Tools')}</Link>
            <Link to="/about" className="text-slate-600 hover:text-brand-blue">{t('અમારા વિશે', 'About')}</Link>
            <Link to="/privacy" className="text-slate-600 hover:text-brand-blue">{t('પ્રાઇવસી', 'Privacy')}</Link>
            <Link to="/terms" className="text-slate-600 hover:text-brand-blue">{t('નિયમો', 'Terms')}</Link>
            <Link to="/contact-us" className="text-slate-600 hover:text-brand-blue">{t('સંપર્ક', 'Contact')}</Link>
            {!isApk && !isAppShell && (
              <a href="/downloads/CourtForms.apk" download="CourtForms.apk" className="text-brand-orange hover:underline">
                Android APK
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <a href="tel:+818866353250" className="inline-flex items-center gap-1.5 hover:text-brand-blue">
              <Phone className="w-3.5 h-3.5 text-brand-blue" /> +81 88663 53250
            </a>
            <a href="mailto:malaviyadhruv02@gmail.com" className="inline-flex items-center gap-1.5 hover:text-brand-blue">
              <Mail className="w-3.5 h-3.5 text-brand-blue" /> malaviyadhruv02@gmail.com
            </a>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs text-slate-500">
          <span>
            {t(
              'સ્વતંત્ર પ્રાઇવેટ યુટિલિટી પોર્ટલ — સરકારી વેબસાઇટ નથી.',
              'Independent private utility portal — not an official government website.',
            )}
          </span>
          <span>© {new Date().getFullYear()} Court Forms</span>
        </div>
      </div>
    </footer>
  );
}
