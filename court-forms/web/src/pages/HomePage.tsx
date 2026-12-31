import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileText,
  Flame,
  FolderOpen,
  Lock,
  Scale,
  Search,
  TrendingUp,
  UserCheck,
  X,
  Zap,
} from 'lucide-react';
import { api, isRequestAborted, toUserFriendlyError } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import type { AuthUser, Category, FormItem, PlatformStats } from '../types';
import { SectionWatermark } from '../components/SectionWatermark';
import { SkewButton } from '../components/SkewButton';
import { BrandLoader } from '../components/BrandLoader';
import { MobileCategoryFolders } from '../components/MobileCategoryFolders';

const TYPEWRITER_HINTS_GU = [
  'આવકનો દાખલો (Income Certificate)...',
  'જાતિ / OBC / EWS પ્રમાણપત્ર...',
  'જમીન વારસાઈ / હક્ક પત્રક...',
  'સોગંધનામું (Affidavit) / NOC...',
];

const TYPEWRITER_HINTS_EN = [
  'Income Certificate Application...',
  'Caste / OBC / EWS Certificate...',
  'Land Varasai / NA Permission...',
  'Court Affidavit / Police NOC...',
];

export function HomePage({ user }: { user?: AuthUser | null }) {
  const { lang, t } = useLang();
  const [forms, setForms] = useState<FormItem[]>([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [stats, setStats] = useState<PlatformStats>({ available_forms: 29, pdfs_generated: 4820, registered_users: 120 });
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'most_downloaded' | 'trending' | 'upcoming'>('all');
  const [activeCat, setActiveCat] = useState('all');
  const [limit, setLimit] = useState(12);
  const [loading, setLoading] = useState(true);
  const [formsError, setFormsError] = useState('');
  const [formsRetryTick, setFormsRetryTick] = useState(0);
  const [catsLoading, setCatsLoading] = useState(true);
  const [catsError, setCatsError] = useState('');
  const [catsRetryTick, setCatsRetryTick] = useState(0);
  const [hintText, setHintText] = useState('');
  const chipsRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateChipsScroll = useCallback(() => {
    const el = chipsRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const id = window.setTimeout(updateChipsScroll, 60);
    window.addEventListener('resize', updateChipsScroll);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('resize', updateChipsScroll);
    };
  }, [categories, lang, updateChipsScroll]);

  const scrollChips = (dir: -1 | 1) => {
    chipsRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  useEffect(() => {
    const hints = lang === 'en' ? TYPEWRITER_HINTS_EN : TYPEWRITER_HINTS_GU;
    let hintIdx = 0;
    let charIdx = 0;
    let deleting = false;
    const id = window.setInterval(() => {
      const target = hints[hintIdx % hints.length];
      if (!deleting) {
        charIdx++;
        setHintText(target.slice(0, charIdx));
        if (charIdx >= target.length) deleting = true;
      } else {
        charIdx = Math.max(0, charIdx - 2);
        setHintText(target.slice(0, charIdx));
        if (charIdx === 0) {
          deleting = false;
          hintIdx = (hintIdx + 1) % hints.length;
        }
      }
    }, 90);
    return () => window.clearInterval(id);
  }, [lang]);

  useEffect(() => {
    let cancelled = false;
    setCatsLoading(true);
    setCatsError('');
    api
      .getCategories()
      .then((r) => {
        if (!cancelled) setCategories(r.categories);
      })
      .catch((err) => {
        if (!cancelled) setCatsError(toUserFriendlyError(err));
      })
      .finally(() => {
        if (!cancelled) setCatsLoading(false);
      });
    api
      .getStats()
      .then((r) => {
        if (!cancelled) setStats(r.stats);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [catsRetryTick]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);
    setFormsError('');
    const trimmed = query.trim();
    const timer = window.setTimeout(() => {
      api
        .getForms({
          q: trimmed || undefined,
          category: activeCat !== 'all' ? activeCat : undefined,
          include_subfolders: activeCat !== 'all' && Boolean(trimmed || activeFilter !== 'all') ? true : undefined,
          filter: activeFilter !== 'all' ? activeFilter : undefined,
          limit,
          offset: 0,
          signal: controller.signal,
        })
        .then((res) => {
          if (cancelled) return;
          setForms(res.forms);
          setTotal(res.total);
        })
        .catch((err) => {
          if (cancelled || isRequestAborted(err)) return;
          setFormsError(toUserFriendlyError(err));
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, trimmed ? 180 : 0);
    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, activeFilter, activeCat, limit, formsRetryTick]);

  const displayCategories = categories;
  const rootCategories = displayCategories.filter((c) => !c.parent_id);
  const catById = new Map(displayCategories.map((c) => [c.id, c]));
  const activeCatObj = activeCat === 'all' ? null : displayCategories.find((c) => c.slug === activeCat) || null;
  const activeChain: Category[] = [];
  if (activeCatObj) {
    const seen = new Set<string>();
    let cur: Category | undefined = activeCatObj;
    while (cur && !seen.has(cur.id)) {
      seen.add(cur.id);
      activeChain.unshift(cur);
      cur = cur.parent_id ? catById.get(cur.parent_id) : undefined;
    }
  }
  const activeRootId = activeChain[0]?.id ?? null;
  const directChildFolders = activeCatObj
    ? displayCategories.filter((c) => c.parent_id === activeCatObj.id)
    : [];
  const displayAvailableForms = stats.available_forms;

  return (
    <div>
      {/* HERO SECTION — Clean Gujarat Legal & Citizen Stationery Portal */}
      <section className="bg-white border-b border-slate-200/80 pt-4 pb-6 sm:pt-10 sm:pb-12">
        <div className="container-app grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
          <div className="lg:col-span-8 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-md border border-brand-blue/25 bg-blue-50/70 px-3 py-1 text-xs font-bold text-brand-blue mb-3">
              <Scale className="w-3.5 h-3.5 text-brand-orange" />
              <span>{t('ગુજરાત કોર્ટ, મહેસૂલ અને જનસેવા PDF પોર્ટલ', 'Gujarat Court, Revenue & Jan Seva PDF Portal')}</span>
            </div>
            <h1 className="max-w-full text-[clamp(1.4rem,5vw,3.25rem)] font-extrabold leading-[1.24] text-brand-blue font-exo break-words">
              {t('ફોર્મ ભરો. તૈયાર PDF મેળવો.', 'Fill Forms Online. Get Ready PDFs.')}
            </h1>
            <p className="mt-2.5 sm:mt-3 max-w-2xl mx-auto lg:mx-0 text-[13px] sm:text-base lg:text-lg font-medium text-slate-600 leading-relaxed">
              {t(
                'રોજિંદા કોર્ટ, જનસેવા, આવક, સોગંધનામા અને જમીન સંબંધિત તમારું જરૂરી ફોર્મ પસંદ કરો, વિગતો ભરો અને તરત તૈયાર PDF તમારા જ ડિવાઇસ પર મેળવો.',
                'Select your required Court, Jan Seva, Income, Affidavit, or Land form, enter applicant details once, and generate print-ready aligned PDFs right on your device.',
              )}
            </p>
            <div className="mt-5 sm:mt-6 flex flex-wrap justify-center lg:justify-start gap-2 sm:gap-3">
              <a href="#forms">
                <SkewButton size="lg">{t('ફોર્મ જુઓ', 'Browse Forms')}</SkewButton>
              </a>
              <Link
                to="/tools"
                className="inline-flex items-center justify-center gap-2 rounded-[0.3rem] border-2 border-brand-blue px-3.5 py-2 text-xs sm:text-sm font-bold text-brand-blue hover:bg-brand-blue hover:text-white transition text-center"
              >
                {t('મફત PDF અને ફોટો ટૂલ્સ', 'Free PDF & Photo Tools')}
              </Link>
            </div>
          </div>

          {/* Crisp Authentic Legal Document Sheet Illustration */}
          <div className="lg:col-span-4 hidden sm:flex justify-center">
            <svg viewBox="0 0 280 230" className="w-64 h-auto drop-shadow-md" aria-hidden="true">
              <rect x="24" y="10" width="210" height="205" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
              <rect x="24" y="10" width="210" height="36" rx="8" fill="#0f4ba1" />
              <rect x="24" y="34" width="210" height="12" fill="#0f4ba1" />
              <text x="40" y="33" fontFamily="Exo, Arial, sans-serif" fontWeight="700" fontSize="13" fill="#ffffff">COURT FORMS • CF-001</text>
              <rect x="182" y="58" width="38" height="46" rx="3" fill="#f8fafc" stroke="#0f4ba1" strokeDasharray="3 2" strokeWidth="1.5" />
              <text x="201" y="84" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="8.5" fontWeight="700" fill="#64748b">PHOTO</text>
              <rect x="40" y="60" width="128" height="8" rx="2" fill="#e2e8f0" />
              <rect x="40" y="76" width="110" height="8" rx="2" fill="#0f4ba1" opacity="0.22" />
              <rect x="40" y="92" width="128" height="8" rx="2" fill="#e2e8f0" />
              <line x1="40" y1="118" x2="218" y2="118" stroke="#ea580c" strokeWidth="1.5" />
              <rect x="40" y="130" width="178" height="8" rx="2" fill="#f1f5f9" />
              <rect x="40" y="146" width="150" height="8" rx="2" fill="#0f4ba1" opacity="0.2" />
              <rect x="40" y="162" width="178" height="8" rx="2" fill="#f1f5f9" />
              <rect x="148" y="180" width="98" height="32" rx="6" fill="#16a34a" />
              <text x="197" y="200" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="12" fontWeight="700" fill="#ffffff">READY PDF</text>
            </svg>
          </div>
        </div>
      </section>

      {/* FORMS DIRECTORY, SEARCH & PEACH TABLE */}
      <section id="forms" className="mt-6 sm:mt-8 mb-10 container-app scroll-mt-20">
        {/* MOBILE (< 768px): Folder-style categories FIRST */}
        <div className="md:hidden">
          <MobileCategoryFolders
            categories={displayCategories}
            allCount={displayAvailableForms}
            loadingCategories={catsLoading}
            categoriesError={catsError}
            onRetryCategories={() => setCatsRetryTick((n) => n + 1)}
          />
        </div>

        {/* DESKTOP (>= 768px): Existing search, quick filters, category chips & forms table */}
        <div className="hidden md:block">
        <div className="mb-3 flex flex-col items-center justify-center gap-3 lg:flex-row lg:gap-4">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex min-h-12 w-full min-w-0 max-w-xl items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white pl-3.5 pr-1 shadow-sm lg:flex-1 focus-within:border-brand-blue focus-within:ring-2 focus-within:ring-brand-blue/15"
          >
            <div className="relative min-w-0 flex-1">
              <input
                type="text"
                aria-label="Search forms"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full min-w-0 border-none bg-transparent py-2 text-sm text-gray-800 outline-none"
              />
              {!query && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 flex items-center text-sm max-w-full overflow-hidden whitespace-nowrap text-gray-400"
                >
                  {hintText}
                  <span className="ml-0.5 inline-block h-4 w-px animate-pulse bg-gray-400 align-middle" />
                </span>
              )}
            </div>
            <div className="flex items-center">
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery('')}
                  className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="submit"
                aria-label="Search forms"
                onClick={() => document.getElementById('forms')?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-500 transition-colors hover:text-brand-orange"
              >
                <Search className="w-4.5 h-4.5" />
              </button>
            </div>
          </form>

          <div className="w-full max-w-xl lg:w-auto lg:max-w-none">
            <div role="group" aria-label="Quick form filters" className="grid grid-cols-3 sm:flex gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setActiveFilter(activeFilter === 'most_downloaded' ? 'all' : 'most_downloaded')}
                className={`inline-flex min-h-9 sm:min-h-10 items-center justify-center gap-1 rounded-md px-2 lg:px-3.5 py-1.5 text-[11px] sm:text-xs lg:text-sm font-semibold text-white shadow-sm transition cursor-pointer ${
                  activeFilter === 'most_downloaded' ? 'bg-brand-blue ring-2 ring-blue-300' : 'bg-brand-orange hover:bg-[#c2410c]'
                }`}
              >
                <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t('સૌથી વધુ વપરાતા', 'Most Downloaded')}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter(activeFilter === 'trending' ? 'all' : 'trending')}
                className={`inline-flex min-h-9 sm:min-h-10 items-center justify-center gap-1 rounded-md px-2 lg:px-3.5 py-1.5 text-[11px] sm:text-xs lg:text-sm font-semibold text-white shadow-sm transition cursor-pointer ${
                  activeFilter === 'trending' ? 'bg-brand-blue ring-2 ring-blue-300' : 'bg-brand-orange hover:bg-[#c2410c]'
                }`}
              >
                <Flame className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t('ટ્રેન્ડિંગ', 'Trending')}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveFilter(activeFilter === 'upcoming' ? 'all' : 'upcoming')}
                className={`inline-flex min-h-9 sm:min-h-10 items-center justify-center gap-1 rounded-md px-2 lg:px-3.5 py-1.5 text-[11px] sm:text-xs lg:text-sm font-semibold text-white shadow-sm transition cursor-pointer ${
                  activeFilter === 'upcoming' ? 'bg-brand-blue ring-2 ring-blue-300' : 'bg-brand-orange hover:bg-[#c2410c]'
                }`}
              >
                <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t('આગામી ફોર્મ', 'Upcoming Forms')}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Chips — single sleek horizontal swipe/scroll strip on all screens */}
        <div className="relative mt-3 flex items-center gap-1.5">
          {canScrollLeft && (
            <button
              type="button"
              aria-label={t('ડાબી બાજુ સ્ક્રોલ કરો', 'Scroll categories left')}
              onClick={() => scrollChips(-1)}
              className="hidden sm:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-brand-blue shadow-sm hover:border-brand-blue hover:bg-blue-50 transition cursor-pointer z-10"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          <div className="relative min-w-0 flex-1">
            {canScrollLeft && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-[#f8fafc] to-transparent z-[1]"
              />
            )}
            <div
              ref={chipsRef}
              onScroll={updateChipsScroll}
              className="flex flex-nowrap items-center justify-start gap-2 overflow-x-auto no-scrollbar py-1 snap-x snap-mandatory touch-pan-x scroll-smooth"
            >
              <button
                type="button"
                onClick={() => setActiveCat('all')}
                className={`shrink-0 whitespace-nowrap snap-start rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                  activeCat === 'all'
                    ? 'bg-brand-blue text-white border-brand-blue shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue'
                }`}
              >
                {t('બધી શ્રેણીઓ', 'All Categories')} ({displayAvailableForms})
              </button>
              {rootCategories.map((cat) => {
                const isSelected = activeCat === cat.slug || activeRootId === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCat(cat.slug)}
                    className={`shrink-0 whitespace-nowrap snap-start rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                      isSelected
                        ? 'bg-brand-blue text-white border-brand-blue shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-brand-blue'
                    }`}
                  >
                    {lang === 'en' ? cat.name_en : cat.name_gu} ({cat.form_count ?? 0})
                  </button>
                );
              })}
            </div>
            {canScrollRight && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#f8fafc] to-transparent z-[1]"
              />
            )}
          </div>
          {canScrollRight && (
            <button
              type="button"
              aria-label={t('જમણી બાજુ સ્ક્રોલ કરો', 'Scroll categories right')}
              onClick={() => scrollChips(1)}
              className="hidden sm:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-brand-blue shadow-sm hover:border-brand-blue hover:bg-blue-50 transition cursor-pointer z-10"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Subfolder drilldown chips & breadcrumbs when a parent folder is selected on Desktop */}
        {activeCatObj && !query.trim() && activeFilter === 'all' && (activeChain.length > 1 || directChildFolders.length > 0) && (
          <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-2.5">
            {activeChain.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-600">
                <button
                  type="button"
                  onClick={() => setActiveCat('all')}
                  className="hover:text-brand-blue cursor-pointer"
                >
                  {t('બધી શ્રેણીઓ', 'All')}
                </button>
                {activeChain.map((bc, idx) => (
                  <span key={bc.id} className="inline-flex items-center gap-1.5">
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    <button
                      type="button"
                      onClick={() => setActiveCat(bc.slug)}
                      className={`cursor-pointer ${
                        idx === activeChain.length - 1 ? 'font-extrabold text-[#c2410c]' : 'hover:text-brand-blue'
                      }`}
                    >
                      {lang === 'en' ? bc.name_en || bc.name_gu : bc.name_gu}
                    </button>
                  </span>
                ))}
              </div>
            )}
            {directChildFolders.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
                {directChildFolders.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setActiveCat(sub.slug)}
                    className="flex items-center justify-between gap-2 rounded-xl border border-orange-200 bg-orange-50/40 px-3 py-2 text-left text-xs font-bold text-slate-900 hover:border-brand-blue hover:bg-blue-50/40 transition cursor-pointer"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <FolderOpen className="w-4 h-4 text-[#ea580c] shrink-0" />
                      <span className="truncate">{lang === 'en' ? sub.name_en || sub.name_gu : sub.name_gu}</span>
                    </span>
                    <span className="rounded-full bg-white border border-orange-200 px-1.5 py-0.5 text-[10.5px] font-bold text-[#c2410c] shrink-0">
                      {sub.form_count ?? 0}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Royal Blue & Action Orange Bordered Table */}
        {(forms.length > 0 || loading || Boolean(formsError) || directChildFolders.length === 0 || Boolean(query.trim()) || activeFilter !== 'all') && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm my-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b-2 border-brand-orange bg-brand-blue text-sm font-bold uppercase text-white">
                <tr>
                  <th className="px-4 py-3.5 md:px-6">{t('ફોર્મનું નામ', 'Title')}</th>
                  <th className="hidden px-4 py-3.5 md:px-6 sm:table-cell">{t('માહિતી', 'Description')}</th>
                  <th className="w-28 px-3 py-3.5 text-center md:w-44 md:px-6">{t('ક્રિયા', 'Action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {loading && forms.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-4">
                      <BrandLoader label={t('ફોર્મ લોડ થઈ રહ્યા છે...', 'Loading forms catalog...')} />
                    </td>
                  </tr>
                ) : formsError ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-10 text-center space-y-3">
                      <p className="text-sm font-bold text-red-700">{formsError}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setFormsRetryTick((n) => n + 1);
                          setCatsRetryTick((n) => n + 1);
                        }}
                        className="rounded-full bg-brand-blue px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        {t('ફરી પ્રયાસ કરો', 'Retry')}
                      </button>
                    </td>
                  </tr>
                ) : forms.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-10 text-center space-y-3">
                      <p className="text-sm font-semibold text-slate-600">
                        {activeFilter === 'upcoming'
                          ? t('નવા કોર્ટ અને સરકારી ફોર્મ ટૂંક સમયમાં ઉમેરવામાં આવશે!', 'New court & department forms are being added soon in our 1,000+ rollout!')
                          : activeCat !== 'all' && !query.trim()
                            ? t('ટૂંક સમયમાં ઉપલબ્ધ — આ ફોલ્ડરમાં હાલમાં કોઈ ફોર્મ ઉપલબ્ધ નથી.', 'Coming soon — no forms are available in this folder yet.')
                            : t('કોઈ ફોર્મ મળ્યું નથી.', 'No matching forms found for this filter.')}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          setActiveFilter('all');
                          setActiveCat('all');
                        }}
                        className="rounded-full bg-brand-blue px-4 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        {t('બધા ફોર્મ જુઓ', 'Show All Forms')} ({displayAvailableForms})
                      </button>
                    </td>
                  </tr>
                ) : (
                  forms.map((form) => (
                    <tr key={form.id} className="transition-colors hover:bg-slate-50">
                      <td className="relative px-4 text-[15px] pb-4 pt-5 md:px-6">
                        {form.is_new === 1 ? (
                          <div className="absolute -top-[1px] left-0 z-10">
                            <span className="rounded-r-sm bg-brand-orange px-2 py-0.5 text-[11px] font-semibold text-white">New</span>
                          </div>
                        ) : form.is_trending === 1 ? (
                          <div className="absolute -top-[1px] left-0 z-10">
                            <span className="rounded-r-sm bg-brand-blue px-2 py-0.5 text-[11px] font-semibold text-white">TRENDING</span>
                          </div>
                        ) : null}
                        <Link to={form.id.startsWith('reg-') ? `/forms/${form.slug}/fill` : `/forms/${form.slug}`} className="block font-bold text-gray-800 hover:text-brand-blue">
                          {lang === 'en' ? form.title_en : form.title_gu}
                        </Link>
                        <span className="block text-xs text-slate-500 mt-0.5">{lang === 'en' ? form.title_gu : form.title_en}</span>
                      </td>
                      <td className="hidden px-4 py-4 text-sm text-gray-600 sm:table-cell md:px-6">
                        <p className="line-clamp-2">{lang === 'en' ? form.summary_en || form.summary_gu : form.summary_gu || form.summary_en}</p>
                        <span className="inline-block mt-1 text-[11px] font-semibold text-brand-blue/80">
                          {lang === 'en' ? form.category_name_en : form.category_name_gu} • {form.page_count} {t('પેજ', 'Pages')}
                        </span>
                      </td>
                      <td className="px-3 py-4 md:px-6">
                        <div className="flex items-center justify-center">
                          <Link
                            to={`/forms/${form.slug}/fill`}
                            className="inline-flex min-h-10 min-w-14 shrink-0 items-center justify-center gap-1.5 rounded-lg border-2 border-green-700 bg-green-600 px-3 py-2 text-white shadow-sm shadow-green-200 transition-all duration-200 hover:bg-green-700"
                            title={user ? t('PDF બનાવો', 'Create PDF') : t('PDF બનાવવા લૉગિન જરૂરી', 'Login required to create PDF')}
                          >
                            <FileDown className="w-4 h-4" />
                            <span className="text-xs font-bold md:hidden">PDF</span>
                            <span className="hidden text-xs font-bold md:inline">{t('PDF બનાવો', 'Create PDF')}</span>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        )}

        {forms.length < total && (
          <div className="flex justify-center items-center">
            <SkewButton onClick={() => setLimit((prev) => prev + 20)}>
              {t(`વધુ જુઓ (${total - forms.length})`, `Load More (${total - forms.length} more)`)}
            </SkewButton>
          </div>
        )}
        </div>
      </section>

      {!user && (
        <>
          {/* METRICS STRIP */}
          <section className="relative w-full py-10 bg-slate-50 border-y border-slate-200">
        <div className="container-app grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="p-2">
            <p className="text-4xl font-extrabold text-brand-blue font-exo">{stats.pdfs_generated.toLocaleString()}+</p>
            <p className="mt-1.5 text-sm md:text-base font-semibold text-slate-700">{t('તૈયાર થયેલ PDF', 'PDFs Generated')}</p>
          </div>
          <div className="p-2">
            <p className="text-4xl font-extrabold text-brand-blue font-exo">{stats.registered_users.toLocaleString()}+</p>
            <p className="mt-1.5 text-sm md:text-base font-semibold text-slate-700">{t('રજીસ્ટર્ડ યુઝર્સ', 'Registered Users')}</p>
          </div>
          <div className="p-2">
            <p className="text-4xl font-extrabold text-brand-blue font-exo">{displayAvailableForms}</p>
            <p className="mt-1.5 text-sm md:text-base font-semibold text-slate-700">{t('ઉપલબ્ધ ફોર્મ', 'Calibrated Official Forms')}</p>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="my-12 container-app">
        <SectionWatermark
          watermark="ABOUT US"
          title={t('કોર્ટ અને સરકારી ફોર્મ PDF બનાવવાની સરળ રીત', 'A Simpler Way To Prepare Court & Gov Form PDFs')}
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <p className="text-slate-600 leading-relaxed">
              {t(
                'Court Forms એ નાગરિકો, વકીલો, નોટરી અને જનસેવા કેન્દ્રો માટે ખાસ બનાવવામાં આવેલ પ્લેટફોર્મ છે જેથી બહુ-પેજ ફોર્મ લખાણની ભૂલો વગર ઝડપથી તૈયાર કરી શકાય.',
                'Court Forms is built for citizens, advocates, notaries, and Jan Seva operators across Gujarat to prepare complex multi-page forms cleanly without handwriting mistakes.',
              )}
            </p>
            <ul className="space-y-3 text-sm font-medium text-slate-700">
              <li className="flex items-start gap-2.5">
                <Lock className="w-5 h-5 text-brand-blue shrink-0 mt-0.5" />
                <span>{t('૧૦૦% લોકલ પ્રાઇવસી: તમારો ભરેલો ડેટા અને તૈયાર PDF ફક્ત તમારા ડિવાઇસમાં જ રહે છે.', '100% On-Device Privacy: Your filled details and generated PDFs never leave your browser.')}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Zap className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
                <span>{t('એક ક્લિક PDF ડાઉનલોડ: ફોર્મ ભરો અને તરત તૈયાર PDF તમારા ડિવાઇસ પર મેળવો.', 'One-Click PDF Download: Fill any form and save the ready-to-print PDF directly to your device.')}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <FileText className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                <span>{t('બહુ-પેજ સિંક: એક જ વાર નામ લખો અને અરજી, જવાબ તથા સોગંધનામા પર આપોઆપ ભરાય.', 'Multi-Page Sync: Enter name, address, or date once and mirror across affidavit and declaration pages.')}</span>
              </li>
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-exo font-bold text-lg text-brand-blue mb-3">{t('મુખ્ય સુવિધાઓ', 'Platform Highlights')}</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-blue-50 p-3.5">
                <p className="font-bold text-brand-blue text-sm">0 Server PDFs</p>
                <p className="text-slate-600 mt-1">{t('બધા PDF તમારા જ બ્રાઉઝરમાં તૈયાર થાય છે.', 'All PDF overlays render natively on device.')}</p>
              </div>
              <div className="rounded-xl bg-orange-50/70 p-3.5">
                <p className="font-bold text-[#c2410c] text-sm">Android APK</p>
                <p className="text-slate-600 mt-1">{t('સીધી APK ડાઉનલોડ કરી શેર કરો.', 'Download & share APK from your Downloads folder.')}</p>
              </div>
              <div className="rounded-xl bg-green-50 p-3.5">
                <p className="font-bold text-green-700 text-sm">Exact Layout</p>
                <p className="text-slate-600 mt-1">{t('ગુજરાતી જોડાક્ષર અને યોગ્ય અલાઇનમેન્ટ.', 'Top-anchored Gujarati & English placement.')}</p>
              </div>
              <div className="rounded-xl bg-slate-100 p-3.5">
                <p className="font-bold text-slate-800 text-sm">19 Free Tools</p>
                <p className="text-slate-600 mt-1">{t('PDF મર્જ, પાસપોર્ટ ફોટો અને જમીન કન્વર્ટર.', 'Merge/split PDF, passport photo & land tools.')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS CARDS */}
      <section className="py-12 bg-[#f9f9f980] border-y border-slate-100">
        <div className="container-app">
          <SectionWatermark watermark="OUR PROCESS" title={t('ફોર્મ પસંદ કરો. વિગતો ભરો. PDF મેળવો.', 'Choose A Form. Add Details. Get Your PDF.')} />
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: t('લૉગિન કરો અથવા રજીસ્ટર કરો', 'Login or Register'),
                desc: t('મોબાઇલ નંબર અને પાસવર્ડથી સુરક્ષિત એકાઉન્ટ બનાવો.', 'Create your account in seconds with Mobile + Password.'),
                icon: UserCheck,
              },
              {
                step: '2',
                title: t('ફોર્મ પસંદ કરી વિગતો ભરો', 'Select & Fill Your Form'),
                desc: t('માહિતી ભરો અને જરૂરી હોય ત્યાં પાસપોર્ટ ફોટો ઉમેરો.', 'Enter your details and upload a passport photo where required.'),
                icon: FileText,
              },
              {
                step: '3',
                title: t('તૈયાર PDF ડાઉનલોડ કરો', 'Download & Save PDF Locally'),
                desc: t('બધા પેજ ચકાસીને સીધી PDF તમારા ફોન/કમ્પ્યુટરમાં સેવ કરો.', 'Preview every page and save privately to your Downloads / My PDFs vault.'),
                icon: FileDown,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.step} className="relative pt-5">
                  <div className="relative h-full rounded-2xl border border-dashed border-brand-blue bg-white shadow-xl px-6 pt-10 pb-6 flex flex-col">
                    <div className="absolute -top-5 left-6 flex items-center gap-2">
                      <div className="w-11 h-11 bg-white border border-dashed border-brand-blue rounded-xl flex items-center justify-center text-brand-orange shadow-sm">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="rounded-full bg-brand-blue px-2.5 py-0.5 text-xs font-bold text-white font-exo">Step {card.step}</span>
                    </div>
                    <h3 className="font-semibold text-lg text-[#292626] font-exo">{card.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BOTTOM CTA BANNER */}
      <section className="my-10 container-app">
        <div className="relative bg-brand-blue overflow-hidden rounded-2xl px-6 py-7 lg:px-10 lg:py-9 shadow-xl">
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h2 className="text-white text-2xl lg:text-3xl font-semibold font-exo">
                {t('નવું કોર્ટ કે કચેરીનું ફોર્મ ઉમેરાવવું છે?', 'Need a Custom Court or Office Form Added?')}
              </h2>
              <p className="text-white/80 text-sm lg:text-base mt-1.5">
                {t('તમારું કોરું ફોર્મ અમને મોકલો અથવા Admin સપોર્ટનો સંપર્ક કરો.', 'Send your blank PDF format or reach Admin Support for rapid form onboarding.')}
              </p>
            </div>
            <Link to="/contact-us">
              <SkewButton size="lg">{t('સંપર્ક કરો', 'Contact Us')}</SkewButton>
            </Link>
          </div>
        </div>
      </section>
        </>
      )}
    </div>
  );
}
