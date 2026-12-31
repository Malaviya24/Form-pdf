import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ChevronRight, FileDown, LayoutGrid, RefreshCw, Search, X } from 'lucide-react';
import { api, isRequestAborted } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import { FOLDER_TILE_ORANGE_STYLE, resolveCategoryIcon } from '../lib/categoryAppearance';
import type { Category, FormItem } from '../types';
import { BrandLoader } from './BrandLoader';

interface Props {
  categories: Category[];
  allCount: number;
  loadingCategories: boolean;
  categoriesError: string;
  onRetryCategories: () => void;
  heading?: string;
}

export function MobileCategoryFolders({
  categories,
  allCount,
  loadingCategories,
  categoriesError,
  onRetryCategories,
  heading,
}: Props) {
  const { lang, t } = useLang();
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<FormItem[]>([]);
  const [searchTotal, setSearchTotal] = useState(0);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [retryTick, setRetryTick] = useState(0);

  const trimmed = query.trim();

  useEffect(() => {
    if (!trimmed) {
      setSearchResults([]);
      setSearchTotal(0);
      setSearchError('');
      setSearching(false);
      return;
    }

    let cancelled = false;
    const controller = new AbortController();
    setSearching(true);
    setSearchError('');
    const timer = window.setTimeout(() => {
      api
        .getForms({ q: trimmed, limit: 50, offset: 0, signal: controller.signal })
        .then((res) => {
          if (cancelled) return;
          setSearchResults(res.forms);
          setSearchTotal(res.total);
        })
        .catch((err) => {
          if (cancelled || isRequestAborted(err)) return;
          setSearchError((err as Error).message || t('શોધવામાં ભૂલ આવી.', 'Search failed.'));
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [trimmed, retryTick, t]);

  return (
    <div className="space-y-3.5 min-w-0">
      {heading && (
        <h1 className="text-lg font-extrabold text-[#0a2540] font-exo px-0.5">{heading}</h1>
      )}

      {/* 1. Search Box (searches across ALL categories) */}
      <div className="relative">
        <Search className="w-4.5 h-4.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          aria-label={t('બધી કેટેગરીમાંથી ફોર્મ શોધો', 'Search forms across all categories')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('તમારું જરૂરી ફોર્મ અહીં શોધો...', 'Search forms across all categories...')}
          className="w-full min-h-12 rounded-2xl border border-slate-300 bg-white pl-10 pr-11 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none"
        />
        {query && (
          <button
            type="button"
            aria-label={t('શોધ સાફ કરો', 'Clear search')}
            onClick={() => setQuery('')}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        )}
      </div>

      {/* Live Search Results from ALL categories */}
      {trimmed ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className="text-xs font-bold text-slate-600">
              {t('બધી કેટેગરીમાંથી પરિણામ', 'Results from all categories')}{' '}
              {!searching && !searchError ? `(${searchTotal})` : ''}
            </span>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs font-bold text-brand-orange cursor-pointer"
            >
              {t('ફોલ્ડર પર પાછા', 'Back to folders')}
            </button>
          </div>

          {searching ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <BrandLoader label={t('ફોર્મ શોધી રહ્યા છીએ...', 'Searching forms...')} />
            </div>
          ) : searchError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-center space-y-2.5">
              <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-red-100 text-red-600">
                <AlertCircle className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-red-800">{searchError}</p>
              <button
                type="button"
                onClick={() => setRetryTick((n) => n + 1)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-brand-blue px-4 text-xs font-bold text-white cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {t('ફરી પ્રયત્ન કરો', 'Retry')}
              </button>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-2.5">
              <p className="text-sm font-semibold text-slate-700">
                {t('કોઈ મેળ ખાતું ફોર્મ મળ્યું નથી.', 'No matching forms found.')}
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="min-h-10 rounded-xl bg-brand-blue px-4 text-xs font-bold text-white cursor-pointer"
              >
                {t('બધી કેટેગરી જુઓ', 'Show folders')}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {searchResults.map((f) => (
                <div
                  key={f.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs flex items-center justify-between gap-3"
                >
                  <Link
                    to={f.id.startsWith('reg-') ? `/forms/${f.slug}/fill` : `/forms/${f.slug}`}
                    className="min-w-0 flex-1"
                  >
                    <p className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                      {lang === 'en' ? f.title_en : f.title_gu}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {lang === 'en' ? f.category_name_en : f.category_name_gu}
                    </p>
                  </Link>
                  <Link
                    to={`/forms/${f.slug}/fill`}
                    className="shrink-0 inline-flex min-h-10 items-center gap-1 rounded-xl border border-green-700 bg-green-600 px-3 text-xs font-bold text-white active:bg-green-700"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* 2. Full-width "બધા ફોર્મ" (All forms) tile right after search, then 2-column category folders */
        <div className="space-y-3">
          <Link
            to="/category/all"
            className="min-h-[88px] rounded-2xl border border-blue-200 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.06)] active:scale-[0.99] transition flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-11 h-11 rounded-xl bg-brand-blue text-white flex items-center justify-center shrink-0 shadow-xs">
                <LayoutGrid className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-[15px] font-extrabold text-[#0a2540]">
                  {t('બધા ફોર્મ', 'All Forms')}
                </span>
                <span className="block text-xs font-medium text-slate-500">
                  {t(
                    `${allCount} ઉપલબ્ધ ફોર્મ જુઓ`,
                    `Browse all ${allCount} available forms`,
                  )}
                </span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-brand-orange shrink-0" />
          </Link>

          {loadingCategories ? (
            <div className="grid grid-cols-2 gap-3" aria-label={t('કેટેગરી લોડ થઈ રહી છે', 'Loading categories')}>
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="min-h-[96px] rounded-2xl border border-slate-200 bg-white p-3.5 animate-pulse flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-xl bg-slate-200" />
                    <div className="w-8 h-5 rounded-full bg-slate-100" />
                  </div>
                  <div className="h-4 w-3/4 rounded bg-slate-200 mt-3" />
                </div>
              ))}
            </div>
          ) : categoriesError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center space-y-2.5">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-red-100 text-red-600">
                <AlertCircle className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-red-800">{categoriesError}</p>
              <button
                type="button"
                onClick={onRetryCategories}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-blue px-4 text-xs font-bold text-white cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                {t('ફરી પ્રયત્ન કરો', 'Retry')}
              </button>
            </div>
          ) : categories.filter((c) => !c.parent_id).length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center text-sm font-semibold text-slate-600">
              {t('હાલમાં કોઈ કેટેગરી ઉપલબ્ધ નથી.', 'No active categories available right now.')}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {categories.filter((c) => !c.parent_id).map((c) => {
                const Icon = resolveCategoryIcon(c.icon_name);
                const color = FOLDER_TILE_ORANGE_STYLE;
                const count = c.form_count ?? 0;
                const subCount = c.child_folder_count ?? 0;
                return (
                  <Link
                    key={c.id}
                    to={`/category/${encodeURIComponent(c.slug)}`}
                    className={`min-h-[88px] sm:min-h-[100px] min-w-0 rounded-2xl border ${color.tileBg} ${color.tileBorder} p-3 sm:p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] active:scale-[0.98] transition flex flex-col justify-between gap-2`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <span
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${color.iconBg} ${color.iconText}`}
                      >
                        <Icon className="w-5 h-5 sm:w-5.5 sm:h-5.5 stroke-[2]" />
                      </span>
                      <span
                        className={`rounded-full px-1.5 sm:px-2 py-0.5 text-[10.5px] sm:text-[11px] font-bold shrink-0 ${color.countBg} ${color.countText}`}
                      >
                        {count}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[13px] sm:text-[14px] font-bold leading-snug text-slate-900 line-clamp-2 break-words">
                        {lang === 'en' ? c.name_en || c.name_gu : c.name_gu}
                      </span>
                      <span className="block text-[10.5px] sm:text-[11px] font-medium text-slate-500 mt-0.5 leading-tight">
                        {subCount > 0
                          ? t(`${subCount} ફોલ્ડર • ${count} ફોર્મ`, `${subCount} folders • ${count} forms`)
                          : count === 0
                            ? t('ટૂંક સમયમાં ઉપલબ્ધ', 'Coming soon')
                            : `${count} ${t('ફોર્મ', count === 1 ? 'form' : 'forms')}`}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
