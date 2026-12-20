import { Link } from 'react-router-dom';
import { Download, Mail, Phone, ShieldAlert } from 'lucide-react';
import { useAppMode } from '../lib/appMode';
import { useLang } from '../lib/LanguageContext';

export function Footer() {
  const { t } = useLang();
  const { isApk, isAppShell } = useAppMode();

  return (
    <footer className="relative bg-footer text-white text-[15px] font-medium mt-8 sm:mt-14 overflow-hidden safe-bottom">
      <div className="w-full overflow-hidden leading-none">
        <svg viewBox="0 0 1440 48" className="w-full h-6 sm:h-8 md:h-11 text-app-bg fill-current" preserveAspectRatio="none">
          <path d="M0,0 L1440,0 L1440,14 C1080,54 360,54 0,14 Z" />
        </svg>
      </div>

      {/* Compact native-style mobile footer inside APK / Add-to-Home-Screen PWA */}
      {isAppShell && (
        <div className="md:hidden container-app pt-4 pb-6 space-y-3 text-xs">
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
          <p className="text-[11px] text-slate-400 leading-relaxed">
            {t('સ્વતંત્ર પ્રાઇવેટ યુટિલિટી પોર્ટલ. સરકારી વેબસાઇટ નથી.', 'Independent private utility platform. Not an official Gujarat Government or e-Courts website.')}
          </p>
        </div>
      )}

      <div className={`${isAppShell ? 'hidden md:block ' : ''}container-app pt-6 sm:pt-8 pb-8 md:pb-10`}>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
          <div className="md:col-span-5 flex flex-col items-start">
            <div className="flex items-center gap-4">
              <div className="relative hidden sm:block w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                <svg viewBox="0 0 500 500" className="w-full h-full animate-rotateSlow">
                  <defs>
                    <path id="cfCirclePath" d="M250,400 a150,150 0 0,1 0,-300a150,150 0 0,1 0,300Z" />
                  </defs>
                  <text className="fill-brand-orange text-[42px] font-bold tracking-[3px] uppercase font-exo">
                    <textPath href="#cfCirclePath" textLength="900">
                      * COURT FORMS * GUJARAT PDF *
                    </textPath>
                  </text>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-exo font-extrabold text-lg text-white">CF</span>
                </div>
              </div>
              <div>
                <h3 className="font-exo text-xl sm:text-2xl font-extrabold tracking-wide">
                  COURT <span className="text-brand-orange">FORMS</span>
                </h3>
                <p className="mt-1 text-orange-300 font-semibold text-sm">સરળ | સુરક્ષિત | વિશ્વસનીય</p>
                <p className="mt-2 text-xs text-slate-300 max-w-sm leading-relaxed">
                  {t(
                    'તમામ ભરેલા ફોર્મ અને તૈયાર PDF ફક્ત તમારા મોબાઇલ/કમ્પ્યુટરમાં જ સુરક્ષિત રહે છે — સર્વર પર અપલોડ થતા નથી.',
                    'All filled answers and generated PDFs stay 100% privately on your device and are never uploaded to our server.',
                  )}
                </p>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h4 className="font-exo text-sm font-bold uppercase tracking-wider text-orange-300">{t('ઉપયોગી લિંક્સ', 'Useful Links')}</h4>
            <ul className="space-y-1.5 text-sm text-slate-200">
              <li><Link to="/" className="hover:text-brand-orange">{t('હોમ', 'Home')}</Link></li>
              <li><Link to="/all-forms" className="hover:text-brand-orange">{t('બધા ફોર્મ', 'All Forms')}</Link></li>
              <li><Link to="/tools" className="hover:text-brand-orange">{t('PDF અને ફોટો ટૂલ્સ', 'Free PDF & Photo Tools')}</Link></li>
              <li><Link to="/my-pdfs" className="hover:text-brand-orange">{t('મારી PDF', 'My Created PDFs')}</Link></li>
              {!isApk && (
                <li>
                  <a href="/downloads/CourtForms.apk" download="CourtForms.apk" className="inline-flex items-center gap-1 text-orange-300 hover:text-white font-bold">
                    <Download className="w-3.5 h-3.5" /> {t('Android App (.APK)', 'Download App (.APK)')}
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <h4 className="font-exo text-sm font-bold uppercase tracking-wider text-orange-300">{t('મદદ અને નિયમો', 'Help & Policy')}</h4>
            <ul className="space-y-1.5 text-sm text-slate-200">
              <li><Link to="/about" className="hover:text-brand-orange">{t('પ્લેટફોર્મ વિશે', 'About Platform')}</Link></li>
              <li><Link to="/privacy" className="hover:text-brand-orange">{t('પ્રાઇવસી પોલિસી', 'Privacy & Local Storage')}</Link></li>
              <li><Link to="/terms" className="hover:text-brand-orange">{t('નિયમો અને શરતો', 'Terms & Disclaimer')}</Link></li>
              <li><Link to="/forgot-password" className="hover:text-brand-orange">{t('પાસવર્ડ મદદ', 'Password Reset Help')}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h4 className="font-exo text-sm font-bold uppercase tracking-wider text-orange-300">{t('સપોર્ટ અને રીસેટ', 'Support & Reset')}</h4>
            <p className="flex items-center gap-2 text-sm text-slate-200">
              <Phone className="w-4 h-4 text-brand-orange shrink-0" />
              <a href="tel:+818866353250" className="hover:text-brand-orange">+81 88663 53250</a>
            </p>
            <p className="flex items-center gap-2 text-sm text-slate-200">
              <Mail className="w-4 h-4 text-brand-orange shrink-0" />
              <a href="mailto:malaviyadhruv02@gmail.com" className="hover:text-brand-orange break-all">malaviyadhruv02@gmail.com</a>
            </p>
            <p className="flex items-start gap-2 text-xs text-slate-300 pt-1">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{t('સ્વતંત્ર પ્રાઇવેટ યુટિલિટી પોર્ટલ. સરકારી વેબસાઇટ નથી.', 'Independent private utility platform. Not an official Gujarat Government or e-Courts website.')}</span>
            </p>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-white/15 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-300">
          <span>© {new Date().getFullYear()} Court Forms Platform. All rights reserved.</span>
          <span>100% Client-Side PDF Engine</span>
        </div>
      </div>
    </footer>
  );
}
