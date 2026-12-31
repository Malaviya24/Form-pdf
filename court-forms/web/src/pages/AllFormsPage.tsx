import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileDown,
  FolderOpen,
  LayoutGrid,
  RotateCcw,
  Search,
  TrendingUp,
  X,
} from 'lucide-react';
import { api, isRequestAborted, toUserFriendlyError } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import { FOLDER_TILE_ORANGE_STYLE, resolveCategoryIcon } from '../lib/categoryAppearance';
import type { AuthUser, Category, FormItem } from '../types';
import { BrandLoader } from '../components/BrandLoader';
import { MobileCategoryFolders } from '../components/MobileCategoryFolders';

const PAGE_SIZE = 10;

export function AllFormsPage({ user }: { user?: AuthUser | null }) {
  const { lang, t } = useLang();
  const [forms, setForms] = useState<FormItem[]>([]);
  const [total, setTotal] = useState(0);
  const [allCount, setAllCount] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [tab, setTab] = useState<'all' | 'most_downloaded' | 'upcoming'>('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [formsError, setFormsError] = useState('');
  const [formsRetryTick, setFormsRetryTick] = useState(0);
  const [catsLoading, setCatsLoading] = useState(true);
  const [catsError, setCatsError] = useState('');
  const [catsRetryTick, setCatsRetryTick] = useState(0);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [expandedFolderIds, setExpandedFolderIds] = useState<Set<string>>(() => new Set());
  const dropdownRef = useRef<HTMLDivElement | null>(null);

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
        if (!cancelled && r.stats?.available_forms > 0) setAllCount(r.stats.available_forms);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [catsRetryTick]);

  useEffect(() => {
    setPage(1);
  }, [q, cat, tab]);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);
    setFormsError('');
    const trimmed = q.trim();
    const timer = window.setTimeout(() => {
      api
        .getForms({
          q: trimmed || undefined,
          category: cat !== 'all' ? cat : undefined,
          include_subfolders: cat !== 'all' && Boolean(trimmed || tab !== 'all') ? true : undefined,
          filter: tab !== 'all' ? tab : undefined,
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE,
          signal: controller.signal,
        })
        .then((res) => {
          if (cancelled) return;
          setForms(res.forms);
          setTotal(res.total);
          if (!trimmed && cat === 'all' && tab === 'all' && res.total > 0) {
            setAllCount(res.total);
          }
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
  }, [q, cat, tab, page, formsRetryTick]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [dropdownOpen]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const startIdx = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(total, page * PAGE_SIZE);

  const displayCategories = categories;

  const activeCategoryObj = useMemo(
    () => displayCategories.find((c) => c.slug === cat) || null,
    [displayCategories, cat],
  );

  const childFolders = useMemo(() => {
    if (!activeCategoryObj) return [];
    return displayCategories.filter((c) => c.parent_id === activeCategoryObj.id);
  }, [displayCategories, activeCategoryObj]);

  useEffect(() => {
    if (!activeCategoryObj) return;
    setExpandedFolderIds((prev) => {
      if (prev.has(activeCategoryObj.id)) return prev;
      const next = new Set(prev);
      next.add(activeCategoryObj.id);
      return next;
    });
  }, [activeCategoryObj]);

  const activeCategoryLabel = activeCategoryObj
    ? `${lang === 'en' ? activeCategoryObj.name_en : activeCategoryObj.name_gu} (${activeCategoryObj.form_count ?? 0})`
    : t(`બધી કેટેગરી (${allCount || total})`, `All categories (${allCount || total})`);

  const handleReset = () => {
    setQ('');
    setCat('all');
    setTab('all');
    setPage(1);
    setDropdownOpen(false);
  };

  const pageNumbers = useMemo(() => {
    const out: number[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - page) <= 2) {
        out.push(i);
      }
    }
    return out;
  }, [totalPages, page]);

  return (
    <div className="flex-1 bg-[#f8fafc] py-4 sm:py-7">
      <div className="container-app">
        {/* MOBILE (< 768px): Folder-style categories FIRST */}
        <div className="md:hidden">
          <MobileCategoryFolders
            categories={displayCategories}
            allCount={allCount || total}
            loadingCategories={catsLoading}
            categoriesError={catsError}
            onRetryCategories={() => setCatsRetryTick((n) => n + 1)}
          />
        </div>

        {/* DESKTOP (>= 768px): Existing dropdown (768–1023px), sidebar (1024px+), and forms table */}
        <div className="hidden md:grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4 lg:gap-5 items-start">
          {/* Desktop Left Sticky Categories Sidebar */}
          <aside className="hidden lg:block sticky top-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex items-start justify-between gap-2 pb-2 border-b border-slate-100">
              <div>
                <h2 className="text-base font-extrabold text-[#0a2540] font-exo">
                  {t('Categories', 'Categories')}
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {t('કેટેગરી પ્રમાણે શોધો', 'Browse by category')}
                </p>
              </div>
              <span className="rounded-full bg-orange-50 border border-orange-200 px-2 py-0.5 text-[11px] font-bold text-[#c2410c]">
                {displayCategories.length}
              </span>
            </div>

            <div className="space-y-1.5 max-h-[calc(100vh-14rem)] overflow-y-auto pr-0.5">
              <button
                type="button"
                onClick={() => setCat('all')}
                className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition cursor-pointer ${
                  cat === 'all'
                    ? 'bg-brand-blue text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <LayoutGrid className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t('All categories', 'All categories')}</span>
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[11px] font-bold shrink-0 ${
                    cat === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {allCount || total}
                </span>
              </button>

              {(() => {
                const byParent = new Map<string | null, Category[]>();
                for (const c of displayCategories) {
                  const pid = c.parent_id ?? null;
                  const arr = byParent.get(pid) ?? [];
                  arr.push(c);
                  byParent.set(pid, arr);
                }
                const renderTree = (parentId: string | null, depth: number): React.ReactNode => {
                  const rows = byParent.get(parentId) ?? [];
                  return rows.map((c) => {
                    const isActive = cat === c.slug;
                    const CatIcon = resolveCategoryIcon(c.icon_name);
                    const kids = byParent.get(c.id) ?? [];
                    const isExpanded = expandedFolderIds.has(c.id);
                    return (
                      <div key={c.id} className="space-y-1">
                        <div
                          className="flex items-center gap-0.5"
                          style={{ paddingLeft: `${Math.min(depth, 6) * 12}px` }}
                        >
                          {kids.length > 0 ? (
                            <button
                              type="button"
                              aria-label={isExpanded ? 'Collapse folder' : 'Expand folder'}
                              onClick={() =>
                                setExpandedFolderIds((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(c.id)) next.delete(c.id);
                                  else next.add(c.id);
                                  return next;
                                })
                              }
                              className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:bg-slate-100 shrink-0 cursor-pointer"
                            >
                              <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                            </button>
                          ) : (
                            <span className="w-6 shrink-0" />
                          )}
                          <button
                            type="button"
                            onClick={() => setCat(c.slug)}
                            className={`flex-1 min-w-0 flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold transition cursor-pointer ${
                              isActive
                                ? 'bg-brand-blue text-white shadow-xs'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <CatIcon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : FOLDER_TILE_ORANGE_STYLE.iconText}`} />
                              <span className="truncate">{lang === 'en' ? c.name_en : c.name_gu}</span>
                            </span>
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-bold shrink-0 ${
                                isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {c.form_count ?? 0}
                            </span>
                          </button>
                        </div>
                        {kids.length > 0 && isExpanded && renderTree(c.id, depth + 1)}
                      </div>
                    );
                  });
                };
                return renderTree(null, 0);
              })()}
            </div>
          </aside>

          {/* Right Main Area */}
          <div className="space-y-4 min-w-0">
            {/* Mobile Custom Category Dropdown (inspired by gujaratforms.com mobile) */}
            <div ref={dropdownRef} className="lg:hidden relative">
              <button
                type="button"
                aria-expanded={dropdownOpen}
                onClick={() => setDropdownOpen((v) => !v)}
                className="w-full min-h-11 flex items-center justify-between gap-2 rounded-xl border border-brand-blue/60 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs cursor-pointer"
              >
                <span className="truncate">{activeCategoryLabel}</span>
                {dropdownOpen ? (
                  <ChevronUp className="w-4 h-4 text-brand-orange shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-brand-orange shrink-0" />
                )}
              </button>

              {dropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-2xl border border-slate-200 bg-white shadow-xl py-1.5 max-h-80 overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setCat('all');
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
                      cat === 'all' ? 'bg-brand-blue text-white' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {t(`બધી કેટેગરી (${allCount || total})`, `All categories (${allCount || total})`)}
                  </button>
                  {(() => {
                    const byParent = new Map<string | null, Category[]>();
                    for (const c of displayCategories) {
                      const pid = c.parent_id ?? null;
                      const arr = byParent.get(pid) ?? [];
                      arr.push(c);
                      byParent.set(pid, arr);
                    }
                    const rows: Array<{ c: Category; depth: number }> = [];
                    const walk = (parentId: string | null, depth: number, seen = new Set<string>()) => {
                      for (const c of byParent.get(parentId) ?? []) {
                        if (seen.has(c.id)) continue;
                        seen.add(c.id);
                        rows.push({ c, depth });
                        walk(c.id, depth + 1, seen);
                      }
                    };
                    walk(null, 0);
                    return rows.map(({ c, depth }) => {
                      const isActive = cat === c.slug;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setCat(c.slug);
                            setDropdownOpen(false);
                          }}
                          style={{ paddingLeft: `${16 + Math.min(depth, 5) * 14}px` }}
                          className={`w-full text-left pr-4 py-2.5 text-sm font-semibold transition cursor-pointer ${
                            isActive ? 'bg-brand-blue text-white' : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {depth > 0 ? '↳ ' : ''}
                          {lang === 'en' ? c.name_en : c.name_gu} ({c.form_count ?? 0})
                        </button>
                      );
                    });
                  })()}
                </div>
              )}
            </div>

            {/* White Toolbar Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <h1 className="text-base sm:text-lg font-extrabold text-[#0a2540] font-exo truncate">
                    {activeCategoryObj
                      ? lang === 'en' ? activeCategoryObj.name_en : activeCategoryObj.name_gu
                      : t('All forms', 'All forms')}
                  </h1>
                  <span className="rounded-lg bg-blue-50 border border-blue-100 px-2.5 py-0.5 text-xs font-bold text-brand-blue shrink-0">
                    {childFolders.length > 0 && !q.trim() && tab === 'all'
                      ? `${childFolders.length} ${t('ફોલ્ડર', 'folders')} • ${activeCategoryObj?.form_count ?? total} ${t('ફોર્મ', 'forms')}`
                      : `${total} ${t('forms', 'forms')}`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-brand-orange hover:bg-[#c2410c] px-3 sm:px-3.5 text-xs sm:text-sm font-bold text-white shadow-xs transition cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('Reset', 'Reset')}</span>
                </button>
              </div>

              <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center">
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder={t('તમારું જરૂરી ફોર્મ અહીં શોધો...', 'Search your required form...')}
                    className="w-full min-h-10 rounded-xl border border-slate-300 bg-white pl-9 pr-8 text-sm text-slate-800 focus:border-brand-blue outline-none"
                  />
                  {q && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setQ('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 md:flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setTab('all')}
                    className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3.5 text-xs font-bold transition cursor-pointer ${
                      tab === 'all'
                        ? 'bg-brand-blue text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100 border border-slate-200 md:border-transparent'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t('All forms', 'All forms')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('most_downloaded')}
                    className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3.5 text-xs font-bold transition cursor-pointer ${
                      tab === 'most_downloaded'
                        ? 'bg-brand-blue text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100 border border-slate-200 md:border-transparent'
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate md:hidden">{t('Most', 'Most')}</span>
                    <span className="hidden md:inline whitespace-nowrap">{t('Most Downloaded', 'Most Downloaded')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('upcoming')}
                    className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl px-2.5 sm:px-3.5 text-xs font-bold transition cursor-pointer ${
                      tab === 'upcoming'
                        ? 'bg-brand-blue text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100 border border-slate-200 md:border-transparent'
                    }`}
                  >
                    <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{t('Upcoming', 'Upcoming')}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Nested Subfolders Grid when browsing a parent folder directly */}
            {!q.trim() && tab === 'all' && childFolders.length > 0 && (
              <div className="space-y-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wide text-slate-500 px-0.5">
                  {t('ફોલ્ડર', 'Subfolders')} ({childFolders.length})
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                  {childFolders.map((sub) => {
                    const count = sub.form_count ?? 0;
                    const subCount = sub.child_folder_count ?? 0;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setCat(sub.slug)}
                        className={`text-left min-h-[86px] min-w-0 rounded-2xl border ${FOLDER_TILE_ORANGE_STYLE.tileBg} ${FOLDER_TILE_ORANGE_STYLE.tileBorder} p-3 shadow-[0_1px_3px_rgba(15,23,42,0.05)] hover:border-brand-blue/50 active:scale-[0.98] transition flex flex-col justify-between gap-2 cursor-pointer`}
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${FOLDER_TILE_ORANGE_STYLE.iconBg} ${FOLDER_TILE_ORANGE_STYLE.iconText}`}>
                            <FolderOpen className="w-5 h-5 stroke-[2]" />
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold shrink-0 ${FOLDER_TILE_ORANGE_STYLE.countBg} ${FOLDER_TILE_ORANGE_STYLE.countText}`}>
                            {count}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[13.5px] font-bold leading-snug text-slate-900 line-clamp-2 break-words">
                            {lang === 'en' ? sub.name_en || sub.name_gu : sub.name_gu}
                          </span>
                          <span className="block text-[11px] font-medium text-slate-500 mt-0.5 leading-tight">
                            {subCount > 0
                              ? t(`${subCount} ફોલ્ડર • ${count} ફોર્મ`, `${subCount} folders • ${count} forms`)
                              : count === 0
                                ? t('ટૂંક સમયમાં ઉપલબ્ધ', 'Coming soon')
                                : `${count} ${t('ફોર્મ', count === 1 ? 'form' : 'forms')}`}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Royal Blue & Action Orange Table */}
            {(forms.length > 0 || loading || Boolean(formsError) || childFolders.length === 0 || Boolean(q.trim()) || tab !== 'all') && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-b-2 border-brand-orange bg-brand-blue text-xs sm:text-sm font-bold uppercase text-white">
                    <tr>
                      <th className="px-4 py-3.5">{t('TITLE', 'TITLE')}</th>
                      <th className="hidden md:table-cell px-4 py-3.5">{t('DESCRIPTION', 'DESCRIPTION')}</th>
                      <th className="w-24 sm:w-40 px-3 sm:px-4 py-3.5 text-center">{t('ACTION', 'ACTION')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {loading && forms.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-6 py-4">
                          <BrandLoader label={t('ફોર્મ લોડ થઈ રહ્યા છે...', 'Loading forms...')} />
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
                            className="rounded-lg bg-brand-blue px-4 py-2 text-xs font-bold text-white cursor-pointer"
                          >
                            {t('ફરી પ્રયાસ કરો', 'Retry')}
                          </button>
                        </td>
                      </tr>
                    ) : forms.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="px-6 py-10 text-center space-y-3">
                          <p className="text-sm font-semibold text-slate-600">
                            {tab === 'upcoming'
                              ? t('નવા કોર્ટ અને સરકારી ફોર્મ ટૂંક સમયમાં ઉમેરવામાં આવશે!', 'New court & department forms are coming soon!')
                              : cat !== 'all' && !q.trim()
                                ? t('ટૂંક સમયમાં ઉપલબ્ધ — આ ફોલ્ડરમાં હાલમાં કોઈ ફોર્મ ઉપલબ્ધ નથી.', 'Coming soon — no forms are available in this folder yet.')
                                : t('કોઈ ફોર્મ મળ્યું નથી.', 'No matching forms found.')}
                          </p>
                          <button
                            type="button"
                            onClick={handleReset}
                            className="rounded-lg bg-brand-blue px-4 py-2 text-xs font-bold text-white cursor-pointer"
                          >
                            {t('બધા ફોર્મ જુઓ', 'Show All Forms')}
                          </button>
                        </td>
                      </tr>
                    ) : (
                      forms.map((f) => (
                        <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                          <td className="relative px-4 pb-4 pt-5">
                            {f.is_new === 1 ? (
                              <span className="absolute -top-[1px] left-0 rounded-r-sm bg-brand-orange px-2 py-0.5 text-[10px] font-semibold text-white">
                                New
                              </span>
                            ) : f.is_trending === 1 ? (
                              <span className="absolute -top-[1px] left-0 rounded-r-sm bg-brand-blue px-2 py-0.5 text-[10px] font-semibold text-white">
                                TRENDING
                              </span>
                            ) : null}
                            <Link
                              to={f.id.startsWith('reg-') ? `/forms/${f.slug}/fill` : `/forms/${f.slug}`}
                              className="font-bold text-sm sm:text-[15px] text-slate-900 hover:text-brand-blue block leading-snug"
                            >
                              {lang === 'en' ? f.title_en : f.title_gu}
                            </Link>
                            <span className="text-xs text-slate-500 mt-0.5 block">
                              {lang === 'en' ? f.title_gu : f.title_en}
                            </span>
                          </td>
                          <td className="hidden md:table-cell px-4 py-4 text-sm text-slate-600">
                            <p className="line-clamp-2">{lang === 'en' ? f.summary_en || f.summary_gu : f.summary_gu || f.summary_en}</p>
                            <span className="inline-block mt-1 text-[11px] font-semibold text-brand-blue/80">
                              {lang === 'en' ? f.category_name_en : f.category_name_gu} • {f.page_count} {t('પેજ', 'pages')}
                            </span>
                          </td>
                          <td className="px-3 sm:px-4 py-4 text-center">
                            <Link
                              to={`/forms/${f.slug}/fill`}
                              title={user ? t('PDF બનાવો', 'Create PDF') : t('લૉગિન જરૂરી', 'Login required')}
                              className="inline-flex min-h-9 sm:min-h-10 items-center justify-center gap-1.5 rounded-lg border-2 border-green-700 bg-green-600 px-2.5 sm:px-3.5 text-xs font-bold text-white hover:bg-green-700 transition"
                            >
                              <FileDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                              <span className="sm:hidden">PDF</span>
                              <span className="hidden sm:inline whitespace-nowrap">{t('Create PDF', 'Create PDF')}</span>
                            </Link>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            )}

            {/* Numbered Pagination Footer Card */}
            {total > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-slate-600">
                  Showing <strong className="text-slate-900">{startIdx}–{endIdx}</strong> of{' '}
                  <strong className="text-slate-900">{total}</strong> forms
                </p>

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    aria-label="Previous page"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-brand-blue disabled:opacity-40 cursor-pointer disabled:cursor-default"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  {pageNumbers.map((num, idx) => {
                    const prev = pageNumbers[idx - 1];
                    const showEllipsis = prev !== undefined && num - prev > 1;
                    return (
                      <span key={num} className="inline-flex items-center gap-1.5">
                        {showEllipsis && <span className="px-1 text-xs text-slate-400">…</span>}
                        <button
                          type="button"
                          onClick={() => setPage(num)}
                          className={`inline-flex h-8 min-w-8 px-2 items-center justify-center rounded-lg text-xs font-bold transition cursor-pointer ${
                            num === page
                              ? 'bg-brand-blue text-white shadow-xs'
                              : 'border border-slate-200 bg-white text-slate-700 hover:border-brand-blue'
                          }`}
                        >
                          {num}
                        </button>
                      </span>
                    );
                  })}
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    aria-label="Next page"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-brand-blue disabled:opacity-40 cursor-pointer disabled:cursor-default"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
