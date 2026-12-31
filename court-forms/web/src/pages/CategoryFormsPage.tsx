import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ChevronRight, FileDown, FolderOpen, LayoutGrid, RefreshCw, Search, X } from 'lucide-react';
import { api, apiUrl, fetchWithTimeout, isRequestAborted } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import { FOLDER_TILE_ORANGE_STYLE } from '../lib/categoryAppearance';
import type { AuthUser, Category, FormItem } from '../types';
import { BrandLoader } from '../components/BrandLoader';

export function CategoryFormsPage({ user }: { user?: AuthUser | null }) {
  const { slug = 'all' } = useParams();
  const navigate = useNavigate();
  const { lang, t } = useLang();

  const [categories, setCategories] = useState<Category[]>([]);
  const [forms, setForms] = useState<FormItem[]>([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryTick, setRetryTick] = useState(0);

  const isAll = slug === 'all';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setQ('');
  }, [slug]);

  useEffect(() => {
    api
      .getCategories()
      .then((r) => setCategories(r.categories))
      .catch(() => undefined);
  }, [retryTick]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    const timer = window.setTimeout(() => {
      const sp = new URLSearchParams();
      if (!isAll) {
        sp.set('category', slug);
        if (q.trim()) sp.set('include_subfolders', '1');
      }
      if (q.trim()) sp.set('q', q.trim());
      sp.set('limit', '100');
      sp.set('offset', '0');

      fetchWithTimeout(apiUrl(`/api/forms?${sp.toString()}`), { cache: 'no-store', signal: controller.signal })
        .then(async (r) => {
          if (!r.ok) throw new Error('Could not load forms.');
          return (await r.json()) as { forms: FormItem[]; total: number };
        })
        .then((res) => {
          if (cancelled) return;
          setForms(res.forms);
          setTotal(res.total);
        })
        .catch((err) => {
          if (cancelled || isRequestAborted(err)) return;
          setError((err as Error).message || t('ફોર્મ લોડ કરવામાં ભૂલ આવી.', 'Could not load forms.'));
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, q.trim() ? 160 : 0);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [slug, isAll, q, retryTick, t]);

  const activeCategory = useMemo(
    () => (isAll ? null : categories.find((c) => c.slug === slug) ?? null),
    [categories, isAll, slug],
  );

  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const breadcrumbs = useMemo(() => {
    if (!activeCategory) return [];
    const chain: Category[] = [];
    const seen = new Set<string>();
    let cur: Category | undefined = activeCategory;
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      chain.unshift(cur);
      cur = cur.parent_id ? catById.get(cur.parent_id) : undefined;
    }
    return chain;
  }, [activeCategory, catById]);

  const childFolders = useMemo(() => {
    if (isAll || !activeCategory) return [];
    return categories.filter((c) => c.parent_id === activeCategory.id);
  }, [categories, isAll, activeCategory]);

  const HeaderIcon = isAll ? LayoutGrid : FolderOpen;
  const headerColor = isAll
    ? { iconBg: 'bg-brand-blue', iconText: 'text-white', countBg: 'bg-blue-50', countText: 'text-brand-blue' }
    : FOLDER_TILE_ORANGE_STYLE;

  const categoryTitle = isAll
    ? t('બધા ફોર્મ', 'All Forms')
    : activeCategory
      ? lang === 'en'
        ? activeCategory.name_en || activeCategory.name_gu
        : activeCategory.name_gu
      : decodeURIComponent(slug).replace(/-/g, ' ');

  const handleBack = () => {
    if (breadcrumbs.length > 1) {
      navigate(`/category/${encodeURIComponent(breadcrumbs[breadcrumbs.length - 2].slug)}`);
    } else if (activeCategory) {
      navigate(user ? '/all-forms' : '/');
    } else if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(user ? '/all-forms' : '/');
    }
  };

  return (
    <div className="flex-1 bg-[#f8fafc] py-4 sm:py-6">
      <div className="container-app space-y-4">
        {/* Top bar: Back button + Category heading */}
        <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-xs space-y-3">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={handleBack}
              aria-label={t('પાછા જાઓ', 'Back')}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-slate-700 hover:border-brand-blue hover:text-brand-blue shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            </button>

            <span
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${headerColor.iconBg} ${headerColor.iconText}`}
            >
              <HeaderIcon className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
            </span>

            <div className="min-w-0 flex-1">
              <h1 className="text-[15px] sm:text-lg font-extrabold text-[#0a2540] leading-snug line-clamp-2 break-words">
                {categoryTitle}
              </h1>
              {!loading && !error && (
                <p className="text-[11px] sm:text-xs font-semibold text-slate-500">
                  {childFolders.length > 0 && !q.trim()
                    ? t(
                        `${childFolders.length} ફોલ્ડર • ${activeCategory?.form_count ?? total} ફોર્મ`,
                        `${childFolders.length} folders • ${activeCategory?.form_count ?? total} forms`,
                      )
                    : `${total} ${t('ફોર્મ', total === 1 ? 'form' : 'forms')}`}
                </p>
              )}
            </div>
          </div>

          {/* Breadcrumb Trail (unlimited nested folder path) */}
          {!isAll && breadcrumbs.length > 0 && (
            <nav aria-label="Folder breadcrumb" className="flex items-center gap-1 overflow-x-auto pb-0.5 text-xs font-semibold text-slate-600">
              <Link to={user ? '/all-forms' : '/'} className="shrink-0 hover:text-brand-blue whitespace-nowrap">
                {t('બધા ફોલ્ડર', 'All Folders')}
              </Link>
              {breadcrumbs.map((bc, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                const label = lang === 'en' ? bc.name_en || bc.name_gu : bc.name_gu;
                return (
                  <span key={bc.id} className="inline-flex items-center gap-1 shrink-0">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    {isLast ? (
                      <span className="font-extrabold text-[#c2410c] whitespace-nowrap">{label}</span>
                    ) : (
                      <Link
                        to={`/category/${encodeURIComponent(bc.slug)}`}
                        className="hover:text-brand-blue whitespace-nowrap"
                      >
                        {label}
                      </Link>
                    )}
                  </span>
                );
              })}
            </nav>
          )}

          {/* Search inside this category */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              inputMode="search"
              enterKeyHint="search"
              aria-label={t('આ કેટેગરીમાં શોધો', 'Search in this category')}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={
                isAll
                  ? t('બધા ફોર્મમાં શોધો...', 'Search all forms...')
                  : t(`${categoryTitle} માં શોધો...`, `Search in ${categoryTitle}...`)
              }
              className="w-full min-h-11 rounded-xl border border-slate-300 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none"
            />
            {q && (
              <button
                type="button"
                aria-label={t('શોધ સાફ કરો', 'Clear search')}
                onClick={() => setQ('')}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Nested Subfolders Grid (folder -> folder -> folder -> file) */}
        {!q.trim() && childFolders.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500 px-0.5">
              {t('ફોલ્ડર', 'Subfolders')} ({childFolders.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
              {childFolders.map((sub) => {
                const count = sub.form_count ?? 0;
                const subCount = sub.child_folder_count ?? 0;
                return (
                  <Link
                    key={sub.id}
                    to={`/category/${encodeURIComponent(sub.slug)}`}
                    className={`min-h-[88px] sm:min-h-[96px] min-w-0 rounded-2xl border ${FOLDER_TILE_ORANGE_STYLE.tileBg} ${FOLDER_TILE_ORANGE_STYLE.tileBorder} p-3 sm:p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.05)] active:scale-[0.98] transition flex flex-col justify-between gap-2`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <span className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${FOLDER_TILE_ORANGE_STYLE.iconBg} ${FOLDER_TILE_ORANGE_STYLE.iconText}`}>
                        <FolderOpen className="w-5 h-5 sm:w-5.5 sm:h-5.5 stroke-[2]" />
                      </span>
                      <span className={`rounded-full px-1.5 sm:px-2 py-0.5 text-[10.5px] sm:text-[11px] font-bold shrink-0 ${FOLDER_TILE_ORANGE_STYLE.countBg} ${FOLDER_TILE_ORANGE_STYLE.countText}`}>
                        {count}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block text-[13px] sm:text-[14px] font-bold leading-snug text-slate-900 line-clamp-2 break-words">
                        {lang === 'en' ? sub.name_en || sub.name_gu : sub.name_gu}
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
          </div>
        )}

        {/* Loading / Error / Empty / Forms */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <BrandLoader label={t('ફોર્મ લોડ થઈ રહ્યા છે...', 'Loading forms...')} />
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center space-y-3">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-red-100 text-red-600">
              <AlertCircle className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-red-800">{error}</p>
            <button
              type="button"
              onClick={() => setRetryTick((n) => n + 1)}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brand-blue px-4 text-xs font-bold text-white cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              {t('ફરી પ્રયત્ન કરો', 'Retry')}
            </button>
          </div>
        ) : forms.length === 0 && (childFolders.length === 0 || q.trim()) ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
            <p className="text-sm font-semibold text-slate-700">
              {q.trim()
                ? t('આ શોધ માટે કોઈ ફોર્મ મળ્યું નથી.', 'No forms matched your search.')
                : t('ટૂંક સમયમાં ઉપલબ્ધ — આ ફોલ્ડરમાં હાલમાં કોઈ ફોર્મ ઉપલબ્ધ નથી.', 'Coming soon — no forms are available in this folder yet.')}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {q.trim() && (
                <button
                  type="button"
                  onClick={() => setQ('')}
                  className="min-h-10 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  {t('શોધ સાફ કરો', 'Clear search')}
                </button>
              )}
              <button
                type="button"
                onClick={handleBack}
                className="min-h-10 rounded-xl bg-brand-blue px-4 text-xs font-bold text-white cursor-pointer"
              >
                {t('કેટેગરી પર પાછા જાઓ', 'Back to categories')}
              </button>
            </div>
          </div>
        ) : forms.length > 0 ? (
          <>
            {/* Mobile compact cards */}
            <div className="md:hidden space-y-2.5">
              {forms.map((f) => (
                <div
                  key={f.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs flex items-center justify-between gap-3"
                >
                  <Link
                    to={f.id.startsWith('reg-') ? `/forms/${f.slug}/fill` : `/forms/${f.slug}`}
                    className="min-w-0 flex-1"
                  >
                    <p className="text-[14px] font-bold text-slate-900 leading-snug">
                      {lang === 'en' ? f.title_en : f.title_gu}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {lang === 'en' ? f.title_gu : f.title_en}
                    </p>
                    {isAll && (f.category_name_gu || f.category_name_en) && (
                      <span className="inline-block mt-1 text-[11px] font-semibold text-brand-blue/85">
                        {lang === 'en' ? f.category_name_en : f.category_name_gu}
                      </span>
                    )}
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

            {/* Desktop table (if user opens /category/:slug directly on desktop) */}
            <div className="hidden md:block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left">
                <thead className="border-b-2 border-brand-orange bg-brand-blue text-sm font-bold uppercase text-white">
                  <tr>
                    <th className="px-4 py-3.5">{t('TITLE', 'TITLE')}</th>
                    <th className="px-4 py-3.5">{t('DESCRIPTION', 'DESCRIPTION')}</th>
                    <th className="w-40 px-4 py-3.5 text-center">{t('ACTION', 'ACTION')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {forms.map((f) => (
                    <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-4">
                        <Link
                          to={f.id.startsWith('reg-') ? `/forms/${f.slug}/fill` : `/forms/${f.slug}`}
                          className="font-bold text-[15px] text-slate-900 hover:text-brand-blue block"
                        >
                          {lang === 'en' ? f.title_en : f.title_gu}
                        </Link>
                        <span className="text-xs text-slate-500 mt-0.5 block">
                          {lang === 'en' ? f.title_gu : f.title_en}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-sm text-slate-600">
                        <p className="line-clamp-2">{lang === 'en' ? f.summary_en || f.summary_gu : f.summary_gu || f.summary_en}</p>
                        <span className="inline-block mt-1 text-[11px] font-semibold text-brand-blue/80">
                          {lang === 'en' ? f.category_name_en : f.category_name_gu} • {f.page_count} {t('પેજ', 'pages')}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center">
                        <Link
                          to={`/forms/${f.slug}/fill`}
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border-2 border-green-700 bg-green-600 px-3.5 text-xs font-bold text-white hover:bg-green-700 transition"
                        >
                          <FileDown className="w-4 h-4 shrink-0" />
                          <span>{t('Create PDF', 'Create PDF')}</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
