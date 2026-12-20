import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, ChevronRight, FileText, Image as ImageIcon, Mountain, RotateCcw, Search, Wrench, X } from 'lucide-react';
import { api } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import type { AuthUser, ToolItem } from '../types';
import { BrandLoader } from '../components/BrandLoader';

const CATEGORY_TABS = [
  { slug: 'all', gu: 'બધા ટૂલ્સ', en: 'All Tools' },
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

export function ToolsPage({ user: _user }: { user?: AuthUser | null }) {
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

  const hasFilters = Boolean(q.trim() || cat !== 'all');

  return (
    <div className="container-app py-6 sm:py-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-extrabold text-brand-blue font-exo">
          {t('ઉપયોગી ટૂલ્સ', 'Utility Tools')}
        </h1>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setQ('');
              setCat('all');
            }}
            className="inline-flex min-h-9 self-start items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-bold text-slate-700 hover:border-brand-blue cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> {t('રીસેટ', 'Reset')}
          </button>
        )}
      </div>

      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('ટૂલ્સ શોધો...', 'Search tools...')}
            className="w-full min-h-11 rounded-xl border border-slate-300 bg-white pl-10 pr-10 text-sm focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              aria-label="Clear"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              onClick={() => setCat(tab.slug)}
              className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                cat === tab.slug
                  ? 'bg-brand-blue text-white border-brand-blue'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue'
              }`}
            >
              {lang === 'en' ? tab.en : tab.gu}
            </button>
          ))}
        </div>
      </div>

      {loading && tools.length === 0 ? (
        <BrandLoader label={t('ટૂલ્સ લોડ થઈ રહ્યા છે...', 'Loading tools...')} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {tools.map((tool) => {
            const Icon = toolCategoryIcon(tool.category_slug);
            return (
              <Link
                key={tool.id}
                to={`/tools/${tool.slug}`}
                className="h-full rounded-xl border border-slate-200 bg-white p-4 hover:border-brand-blue transition flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-brand-blue shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-bold text-sm text-slate-900 leading-snug">
                      {lang === 'en' ? tool.title_en : tool.title_gu}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {lang === 'en' ? tool.description_en : tool.description_gu}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
