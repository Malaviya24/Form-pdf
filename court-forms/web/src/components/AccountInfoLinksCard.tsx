import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Download,
  FileText,
  Globe,
  Info,
  Phone,
  Share2,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useAppMode } from '../lib/appMode';
import { useLang } from '../lib/LanguageContext';

interface AccountInfoLinksCardProps {
  showLanguageRow?: boolean;
}

export function AccountInfoLinksCard({ showLanguageRow = false }: AccountInfoLinksCardProps) {
  const { lang, setLang, t } = useLang();
  const { isApk } = useAppMode();
  const [shareMsg, setShareMsg] = useState('');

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

  const links = [
    {
      to: '/about',
      label: t('અમારા વિશે', 'About Us'),
      icon: Info,
      iconClass: 'bg-blue-50 text-brand-blue',
    },
    {
      to: '/contact-us',
      label: t('સંપર્ક કરો', 'Contact Us'),
      icon: Phone,
      iconClass: 'bg-orange-50 text-brand-orange',
    },
    {
      to: '/privacy',
      label: t('ગોપનીયતા નીતિ', 'Privacy Policy'),
      icon: ShieldCheck,
      iconClass: 'bg-emerald-50 text-emerald-700',
    },
    {
      to: '/terms',
      label: t('નિયમો અને શરતો', 'Terms & Conditions'),
      icon: FileText,
      iconClass: 'bg-slate-100 text-slate-700',
    },
  ];

  return (
    <div className="space-y-4">
      <section className="space-y-1.5">
        <h3 className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {t('મદદ અને માહિતી', 'Help & Info')}
        </h3>
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden divide-y divide-slate-100">
          {showLanguageRow && (
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                  <Globe className="w-4 h-4" />
                </span>
                <span className="text-sm font-semibold text-slate-800 leading-snug truncate">
                  {t('ભાષા (Language)', 'Language')}
                </span>
              </div>
              <div
                role="group"
                aria-label="Language setting"
                className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-bold shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                    lang === 'en' ? 'bg-brand-blue text-white shadow-xs' : 'text-slate-600 hover:text-brand-blue'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('gu')}
                  className={`rounded-md px-2.5 py-1 transition cursor-pointer ${
                    lang === 'gu' ? 'bg-brand-orange text-white shadow-xs' : 'text-slate-600 hover:text-brand-orange'
                  }`}
                >
                  ગુ
                </button>
              </div>
            </div>
          )}

          {links.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 active:bg-slate-100 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.iconClass}`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-sm font-semibold text-slate-800 leading-snug truncate">
                    {item.label}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 border border-blue-100">
            <Smartphone className="w-5 h-5 text-brand-blue" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 font-exo leading-snug">
              {t('Court Forms Android App', 'Court Forms Android App')}
            </p>
            <p className="text-xs text-slate-500 leading-snug">
              {t('સીધી APK ડાઉનલોડ કરો અથવા મિત્રોને શેર કરો', 'Download APK or share with friends')}
            </p>
          </div>
        </div>

        {shareMsg && <p className="text-xs font-bold text-emerald-700">{shareMsg}</p>}

        <div className="flex items-center gap-2">
          {!isApk && (
            <a
              href="/downloads/CourtForms.apk"
              download="CourtForms.apk"
              className="flex-1 min-w-0 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-brand-orange px-3 text-xs font-bold text-white shadow-xs hover:bg-[#c2410c] transition"
            >
              <Download className="w-4 h-4 shrink-0" />
              <span className="truncate">{t('APK ડાઉનલોડ', 'Download APK')}</span>
            </a>
          )}
          <button
            type="button"
            onClick={handleShareApp}
            className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-bold text-brand-blue hover:bg-blue-50 active:bg-blue-100 transition cursor-pointer ${
              isApk ? 'w-full' : 'shrink-0'
            }`}
            aria-label="Share Android App APK"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>{t('શેર કરો', 'Share')}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
