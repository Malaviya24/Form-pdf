import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, Search, X } from 'lucide-react';
import { api } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import type { Category, FormItem } from '../types';
import { BrandLoader } from './BrandLoader';

interface FormsCatalogSectionProps {
  initialLimit?: number;
}

export function FormsCatalogSection({ initialLimit = 18 }: FormsCatalogSectionProps) {
  const { lang, t } = useLang();
  const [forms, setForms] = useState<FormItem[]>([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'most_downloaded' | 'trending'>('all');
  const [activeCat, setActiveCat] = useState('all');
  const [limit, setLimit] = useState(initialLimit);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCategories().then((r) => setCategories(r.categories)).catch(() => undefined);
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .getForms({
        q: query.trim() || undefined,
        category: activeCat !== 'all' ? activeCat : undefined,
        filter: activeFilter !== 'all' ? activeFilter : undefined,
        limit,
        offset: 0,
      })
      .then((res) => {
        setForms(res.forms);
        setTotal(res.total);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [query, activeFilter, activeCat, limit]);

  const hasActiveFilters = Boolean(query.trim() || activeCat !== 'all' || activeFilter !== 'all');

  const resetFilters = () => {
    setQuery('');
    setActiveCat('all');
    setActiveFilter('all');
  };

  return (
    <section id="forms" className="container-app py-6 sm:py-8 space-y-5">
      {/* Search + Quick Filters + Reset */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label={t('ફોર્મ શોધો', 'Search forms')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('ફોર્મ શોધો (દા.ત. આવક, જાતિ, રેશન, લગ્ન)...', 'Search forms (Income, Caste, Ration, Marriage)...')}
              className="w-full min-h-11 rounded-xl border border-slate-300 bg-white pl-10 pr-10 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveFilter(activeFilter === 'most_downloaded' ? 'all' : 'most_downloaded')}
              aria-pressed={activeFilter === 'most_downloaded'}
              className={`min-h-11 rounded-xl px-3.5 text-xs sm:text-sm font-bold border transition cursor-pointer ${
                activeFilter === 'most_downloaded'
                  ? 'bg-brand-orange text-white border-brand-orange'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-brand-orange'
              }`}
            >
              {t('વધુ વપરાતા', 'Popular')}
            </button>
            <button
              type="button"
              onClick={() => setActiveFilter(activeFilter === 'trending' ? 'all' : 'trending')}
              aria-pressed={activeFilter === 'trending'}
              className={`min-h-11 rounded-xl px-3.5 text-xs sm:text-sm font-bold border transition cursor-pointer ${
                activeFilter === 'trending'
                  ? 'bg-brand-orange text-white border-brand-orange'
                  : 'bg-white text-slate-700 border-slate-300 hover:border-brand-orange'
              }`}
            >
              {t('ટ્રેન્ડિંગ', 'Trending')}
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3.5 text-xs sm:text-sm font-bold text-slate-800 hover:bg-slate-200 transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t('રીસેટ', 'Reset')}
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills (clean wrapping across mobile/tablet/desktop, zero clipping or overflow) */}
        {categories.length > 0 && (
          <div
            role="group"
            aria-label={t('શ્રેણી ફિલ્ટર', 'Category filters')}
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setActiveCat('all')}
              aria-pressed={activeCat === 'all'}
              className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                activeCat === 'all'
                  ? 'bg-brand-blue text-white border-brand-blue'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue'
              }`}
            >
              {t('બધી શ્રેણીઓ', 'All')}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(activeCat === cat.slug ? 'all' : cat.slug)}
                aria-pressed={activeCat === cat.slug}
                className={`min-h-9 rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                  activeCat === cat.slug
                    ? 'bg-brand-blue text-white border-brand-blue'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue'
                }`}
              >
                {lang === 'en' ? cat.name_en : cat.name_gu}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Standardized Responsive Card Grid: 1 col mobile, 2 cols tablet (768px), 3 cols desktop (1280px+) */}
      {loading && forms.length === 0 ? (
        <BrandLoader label={t('ફોર્મ લોડ થઈ રહ્યા છે...', 'Loading forms...')} />
      ) : forms.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <p className="text-sm font-bold text-slate-700">
            {t('કોઈ ફોર્મ મળ્યું નથી.', 'No matching forms found.')}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-blue px-4 text-xs font-bold text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t('બધા ફોર્મ બતાવો', 'Show All Forms')}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {forms.map((form) => (
            <div
              key={form.id}
              className="h-full rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-brand-blue transition"
            >
              <div className="space-y-2.5">
                <span className="inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  {lang === 'en' ? form.category_name_en : form.category_name_gu}
                </span>
                <h2 className="text-base font-bold text-slate-900 leading-snug">
                  {lang === 'en' ? form.title_en : form.title_gu}
                </h2>
              </div>

              <Link
                to={`/forms/${form.slug}/fill`}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-green-600 hover:bg-green-700 px-4 text-sm font-bold text-white transition"
              >
                <span>{t('ફોર્મ ભરો', 'Start')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      )}

      {forms.length < total && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setLimit((prev) => prev + 24)}
            className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-6 text-sm font-bold text-brand-blue hover:border-brand-blue cursor-pointer"
          >
            {t(`વધુ ફોર્મ જુઓ (${total - forms.length})`, `Show More (${total - forms.length})`)}
          </button>
        </div>
      )}
    </section>
  );
}
