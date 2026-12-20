import { Link } from 'react-router-dom';
import { Download, Mail, MapPin, Phone, Smartphone } from 'lucide-react';
import { useAppMode } from '../lib/appMode';
import { useLang } from '../lib/LanguageContext';

export function Footer() {
  const { t } = useLang();
  const { isApk, isAppShell } = useAppMode();

  return (
    <footer className="bg-footer text-white text-sm font-medium mt-10 safe-bottom">
      {/* Compact native-style mobile footer inside APK / Add-to-Home-Screen PWA */}
      {isAppShell && (
        <div className="md:hidden container-app pt-5 pb-6 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-exo font-extrabold text-sm">
              COURT <span className="text-brand-orange">FORMS</span>
            </span>
            <div className="flex items-center gap-3 text-slate-200">
              <a href="tel:+818866353250" className="inline-flex items-center gap-1 hover:text-brand-orange">
                <Phone className="w-3.5 h-3.5 text-brand-orange" /> +81 88663 53250
              </a>
              <a href="mailto:malaviyadhruv02@gmail.com" className="inline-flex items-center gap-1 hover:text-brand-orange">
                <Mail className="w-3.5 h-3.5 text-brand-orange" /> Support
              </a>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-300">
            <Link to="/about" className="hover:text-brand-orange">{t('પ્લેટફોર્મ વિશે', 'About')}</Link>
            <Link to="/privacy" className="hover:text-brand-orange">{t('પ્રાઇવસી', 'Privacy')}</Link>
            <Link to="/terms" className="hover:text-brand-orange">{t('નિયમો', 'Terms')}</Link>
            <Link to="/contact-us" className="hover:text-brand-orange">{t('સપોર્ટ', 'Contact')}</Link>
          </div>
          <div className="border-t border-brand-orange/60 pt-2.5 text-[11px] text-slate-400">
            {t('સ્વતંત્ર પ્રાઇવેટ યુટિલિટી પોર્ટલ. સરકારી વેબસાઇટ નથી.', 'Independent private utility platform. Not an official government website.')}
          </div>
        </div>
      )}

      {/* Desktop & Web Footer inspired directly by gujaratforms.com */}
      <div className={`${isAppShell ? 'hidden md:block ' : ''}container-app pt-10 pb-6`}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Left Circular Rotating Brand Stamp */}
          <div className="md:col-span-4 flex flex-col items-start">
            <div className="flex flex-col items-center">
              <div className="relative w-28 h-28">
                <svg viewBox="0 0 500 500" className="w-full h-full animate-rotateSlow">
                  <defs>
                    <path id="cfFooterRing" d="M250,400 a150,150 0 0,1 0,-300a150,150 0 0,1 0,300Z" />
                  </defs>
                  <text className="fill-brand-orange text-[40px] font-bold tracking-[3px] uppercase font-exo">
                    <textPath href="#cfFooterRing" textLength="900">
                      * COURT FORMS * GUJARAT PDF *
                    </textPath>
                  </text>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center shadow-md">
                    <span className="font-exo font-extrabold text-xl text-brand-blue">CF</span>
                  </div>
                </div>
              </div>
              <p className="mt-2 text-xs font-semibold text-slate-200 tracking-wide">
                સરળ | સુરક્ષિત | વિશ્વસનીય
              </p>
            </div>
          </div>

          {/* Useful Links */}
          <div className="md:col-span-2 space-y-3">
            <div>
              <h4 className="font-exo text-base font-bold text-white">{t('Useful Links', 'Useful Links')}</h4>
              <span className="mt-1 block h-0.5 w-14 bg-brand-orange rounded-full" />
            </div>
            <ul className="space-y-2 text-sm text-slate-200">
              <li><Link to="/about" className="hover:text-brand-orange transition">{t('About us', 'About us')}</Link></li>
              <li><Link to="/privacy" className="hover:text-brand-orange transition">{t('Privacy Policy', 'Privacy Policy')}</Link></li>
              <li><Link to="/terms" className="hover:text-brand-orange transition">{t('Terms & Conditions', 'Terms & Conditions')}</Link></li>
              {!isApk && (
                <li>
                  <a href="/downloads/CourtForms.apk" download="CourtForms.apk" className="inline-flex items-center gap-1.5 text-orange-300 hover:text-white font-semibold">
                    <Download className="w-3.5 h-3.5" /> Android App
                  </a>
                </li>
              )}
            </ul>
          </div>

          {/* Help & Support */}
          <div className="md:col-span-3 space-y-3">
            <div>
              <h4 className="font-exo text-base font-bold text-white">{t('Help & Support', 'Help & Support')}</h4>
              <span className="mt-1 block h-0.5 w-14 bg-brand-orange rounded-full" />
            </div>
            <ul className="space-y-2 text-sm text-slate-200">
              <li><Link to="/all-forms" className="hover:text-brand-orange transition">{t('બધા ફોર્મ', 'All Forms')}</Link></li>
              <li><Link to="/tools" className="hover:text-brand-orange transition">{t('PDF અને ફોટો ટૂલ્સ', 'Free Tools')}</Link></li>
              <li><Link to="/forgot-password" className="hover:text-brand-orange transition">{t('પાસવર્ડ મદદ', 'Password Reset')}</Link></li>
              <li><Link to="/contact-us" className="hover:text-brand-orange transition">{t('Contact Us', 'Contact Us')}</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="md:col-span-3 space-y-3">
            <div>
              <h4 className="font-exo text-base font-bold text-white">{t('Contact Info', 'Contact Info')}</h4>
              <span className="mt-1 block h-0.5 w-14 bg-brand-orange rounded-full" />
            </div>
            <div className="space-y-2.5 text-sm text-slate-200">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-brand-orange shrink-0 mt-1" />
                <div>
                  <a href="tel:+818866353250" className="font-bold hover:text-brand-orange block">+81 88663 53250</a>
                  <span className="text-xs text-slate-400">{t('Customer support', 'Customer support')}</span>
                </div>
              </div>
              <a href="mailto:malaviyadhruv02@gmail.com" className="flex items-center gap-2.5 text-brand-orange hover:text-orange-300 underline decoration-dotted break-all">
                <Mail className="w-4 h-4 shrink-0" />
                <span>malaviyadhruv02@gmail.com</span>
              </a>
              <p className="flex items-center gap-2.5 text-slate-200">
                <MapPin className="w-4 h-4 text-brand-orange shrink-0" />
                <span>Gujarat, India</span>
              </p>
            </div>
          </div>
        </div>

        {/* Orange Horizontal Divider & Bottom Copyright Bar */}
        <div className="mt-8 pt-4 border-t border-brand-orange/70 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-300">
          <div className="text-center sm:text-left space-y-0.5">
            <p>© {new Date().getFullYear()} <strong className="text-white">Court Forms</strong> All Rights Reserved</p>
            <p className="text-[11px] text-slate-400">
              {t('સ્વતંત્ર પ્રાઇવેટ યુટિલિટી પોર્ટલ — સરકારી વેબસાઇટ નથી.', 'Independent private utility platform — not an official government website.')}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <a
              href="tel:+818866353250"
              aria-label="Phone Support"
              className="w-9 h-9 rounded-full border border-brand-orange/60 bg-white/5 hover:bg-brand-orange/20 flex items-center justify-center text-brand-orange transition"
            >
              <Phone className="w-4 h-4" />
            </a>
            <a
              href="mailto:malaviyadhruv02@gmail.com"
              aria-label="Email Support"
              className="w-9 h-9 rounded-full border border-brand-orange/60 bg-white/5 hover:bg-brand-orange/20 flex items-center justify-center text-brand-orange transition"
            >
              <Mail className="w-4 h-4" />
            </a>
            {!isApk && (
              <a
                href="/downloads/CourtForms.apk"
                download="CourtForms.apk"
                aria-label="Download Android App"
                className="w-9 h-9 rounded-full border border-brand-orange/60 bg-white/5 hover:bg-brand-orange/20 flex items-center justify-center text-brand-orange transition"
              >
                <Smartphone className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
