import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, FileText, Image as ImageIcon, Lock, Mountain, Search, Wrench, X } from 'lucide-react';
import { api } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import type { AuthUser, ToolItem } from '../types';
import { BrandLoader } from '../components/BrandLoader';

const CATEGORY_TABS = [
  { slug: 'all', gu: 'બધા ટૂલ્સ', en: 'All tools' },
  { slug: 'pdf', gu: 'PDF', en: 'PDF' },
  { slug: 'image', gu: 'ફોટો / ઈમેજ', en: 'Image' },
  { slug: 'land', gu: 'જમીન / ડ્યુટી', en: 'Land & Duty' },
  { slug: 'calculator', gu: 'કેલ્ક્યુલેટર', en: 'Calculators' },
];

function toolCategoryIcon(cat: string) {
  if (cat === 'pdf') return FileText;
  if (cat === 'image') return ImageIcon;
  if (cat === 'land') return Mountain;
  if (cat === 'calculator') return Calculator;
  return Wrench;
}

export function ToolsPage({ user }: { user?: AuthUser | null }) {
  const { lang, t } = useLang();
  const [tools, setTools] = useState<ToolItem[]>([]);
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getTools({ category: cat, q })
      .then((r) => setTools(r.tools))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [cat, q]);

  const badgeTone = (badge?: string) => {
    if (!badge) return '';
    if (badge === 'Most Used' || badge === 'Popular') return 'bg-orange-100 text-brand-orange border-orange-200';
    if (badge === 'Trending') return 'bg-blue-100 text-brand-blue border-blue-200';
    if (badge === 'New') return 'bg-indigo-100 text-indigo-700 border-indigo-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  return (
    <div className="container-app py-6 sm:py-8 space-y-5 max-w-6xl">
      {/* Header Strip matching APK ToolsScreen.kt */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-900 font-exo">{t('ટૂલ્સ', 'Tools')}</h1>
            <span className="rounded-xl bg-[#dbeafe] px-2.5 py-0.5 text-xs font-bold text-brand-blue">
              {tools.length} {t('ટૂલ્સ', 'tools')}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {t(
              'PDF બનાવવા, ફોટો/સહી સાઈઝ ઘટાડવા, જમીન માપ અને સ્ટેમ્પ ડ્યુટી ગણવા માટેના ૧૫ ફ્રી ટૂલ્સ — સીધા તમારા ડિવાઇસમાં કામ કરે છે.',
              '15 fast utility tools for PDFs, Passport Photo, Land Area, Stamp Duty & Calculators — everything runs privately on your device.',
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setQ('');
            setCat('all');
          }}
          className="text-xs sm:text-sm font-bold text-brand-orange hover:underline cursor-pointer"
        >
          {t('રીસેટ', 'Reset')}
        </button>
      </div>

      {!user && (
        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-2 font-semibold text-amber-900">
            <Lock className="w-4 h-4 text-brand-orange shrink-0" />
            {t(
              'તમે બધા ટૂલ્સ જોઈ શકો છો. કોઈપણ ટૂલ વાપરવા માટે લૉગિન અથવા રજીસ્ટર જરૂરી છે.',
              'Browse all 15 tools below. Login or Register is required to open and run any tool.',
            )}
          </span>
          <div className="flex gap-2 shrink-0">
            <Link to="/login?next=%2Ftools&reason=auth_required" className="rounded-lg bg-brand-blue px-3 py-1.5 font-bold text-white">
              {t('લૉગિન', 'Login')}
            </Link>
            <Link to="/register?next=%2Ftools" className="rounded-lg bg-brand-orange px-3 py-1.5 font-bold text-white">
              {t('રજીસ્ટર', 'Register')}
            </Link>
          </div>
        </div>
      )}

      {/* Search Box matching APK */}
      <div className="relative">
        <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-3.5" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('ટૂલ્સ શોધો...', 'Search tools...')}
          className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-10 py-2.5 text-sm shadow-xs focus:border-brand-blue outline-none"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ('')}
            aria-label="Clear"
            className="absolute right-3 top-3 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Category Filter Chips matching APK */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.slug}
            type="button"
            onClick={() => setCat(tab.slug)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold border transition cursor-pointer ${
              cat === tab.slug
                ? 'bg-brand-blue text-white border-brand-blue'
                : 'bg-white text-slate-700 border-slate-300 hover:border-brand-blue'
            }`}
          >
            {lang === 'en' ? tab.en : tab.gu}
          </button>
        ))}
      </div>

      {/* Tools Grid matching APK Card Layout */}
      {loading && tools.length === 0 ? (
        <BrandLoader label={t('ટૂલ્સ લોડ થઈ રહ્યા છે...', 'Loading tools...')} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {tools.map((tool) => {
            const Icon = toolCategoryIcon(tool.category_slug);
            return (
              <div
                key={tool.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs hover:border-brand-blue transition flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  {/* Top Badge Strip matching APK */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-lg bg-[#ffedd5] flex items-center justify-center text-brand-orange shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      {tool.badge && (
                        <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${badgeTone(tool.badge)}`}>
                          {tool.badge}
                        </span>
                      )}
                    </div>
                    <span className="rounded-md bg-[#dcfce7] px-2 py-0.5 text-[11px] font-bold text-[#166534]">
                      {t('ફ્રી ટૂલ', 'Free tool')}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-bold text-sm text-slate-900">
                      {lang === 'en' ? tool.title_en : tool.title_gu}
                    </h2>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {lang === 'en' ? tool.description_en : tool.description_gu}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <Link
                    to={`/tools/${tool.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 hover:bg-green-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition"
                  >
                    <span>{t('ટૂલ વાપરો', 'Use tool')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
