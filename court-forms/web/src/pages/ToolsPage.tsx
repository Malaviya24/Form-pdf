import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, ChevronRight, FileText, Image as ImageIcon, Mountain, Search, Wrench, X } from 'lucide-react';
import { api, toUserFriendlyError } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import type { AuthUser, ToolItem } from '../types';
import { BrandLoader } from '../components/BrandLoader';

const TOOL_SECTIONS = [
  { slug: 'pdf', gu: 'PDF', en: 'PDF' },
  { slug: 'image', gu: 'ફોટો અને સહી', en: 'Photo & Signature' },
  { slug: 'land', gu: 'જમીન અને મિલકત', en: 'Land & Stamp Duty' },
  { slug: 'calculator', gu: 'કેલ્ક્યુલેટર', en: 'Calculators' },
];

function toolCategoryMeta(cat: string) {
  if (cat === 'pdf') return { Icon: FileText, tint: 'bg-rose-50 text-rose-500' };
  if (cat === 'image') return { Icon: ImageIcon, tint: 'bg-violet-50 text-violet-600' };
  if (cat === 'land') return { Icon: Mountain, tint: 'bg-emerald-50 text-emerald-600' };
  if (cat === 'calculator') return { Icon: Calculator, tint: 'bg-blue-50 text-brand-blue' };
  return { Icon: Wrench, tint: 'bg-blue-50 text-brand-blue' };
}

function ToolCard({ tool, lang, compact = false }: { tool: ToolItem; lang: 'gu' | 'en'; compact?: boolean }) {
  const { Icon, tint } = toolCategoryMeta(tool.category_slug);
  const title = lang === 'en' ? tool.title_en : tool.title_gu;
  const desc = lang === 'en' ? tool.description_en : tool.description_gu;

  return (
    <Link
      to={`/tools/${tool.slug}`}
      className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-2xs hover:border-brand-blue/50 hover:shadow-xs transition"
    >
      <div className="flex items-start gap-3 min-w-0">
        <div className={`w-10 h-10 rounded-xl ${tint} flex items-center justify-center shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-brand-blue leading-snug">
              {title}
            </h3>
            {tool.badge === 'New' && (
              <span className="rounded bg-orange-50 border border-orange-200 px-1.5 py-0.5 text-[10px] font-bold text-[#c2410c]">
                New
              </span>
            )}
          </div>
          {!compact && (
            <p className="mt-1 text-xs text-slate-600 leading-relaxed line-clamp-2">
              {desc}
            </p>
          )}
        </div>
      </div>
      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-brand-blue shrink-0" />
    </Link>
  );
}

export function ToolsPage({ user }: { user?: AuthUser | null }) {
  const { lang, t } = useLang();
  const [allTools, setAllTools] = useState<ToolItem[]>([]);
  const [cat, setCat] = useState('all');
  const [filterMode, setFilterMode] = useState<'all' | 'most_used' | 'new'>('all');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    setLoading(true);
    setLoadError('');
    api
      .getTools({ category: 'all' })
      .then((r) => setAllTools(r.tools))
      .catch((err) => setLoadError(toUserFriendlyError(err)))
      .finally(() => setLoading(false));
  }, [retryTick]);

  const filteredTools = useMemo(() => {
    const query = q.trim().toLowerCase();
    return allTools.filter((tool) => {
      if (cat !== 'all' && tool.category_slug !== cat) return false;
      if (filterMode === 'most_used' && tool.is_most_used !== 1) return false;
      if (filterMode === 'new' && tool.badge !== 'New') return false;
      if (!query) return true;
      const hay = `${tool.title_gu} ${tool.title_en} ${tool.description_gu} ${tool.description_en} ${tool.slug}`.toLowerCase();
      return hay.includes(query);
    });
  }, [allTools, cat, filterMode, q]);

  const mostUsedTools = useMemo(() => allTools.filter((t) => t.is_most_used === 1).slice(0, 4), [allTools]);
  const isDefaultView = !q.trim() && cat === 'all' && filterMode === 'all';

  return (
    <div className="container-app py-6 sm:py-8 space-y-6">
      {/* Header + Inline Search & Dropdown Filters (matching gujaratforms.com/tools) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold text-brand-blue font-exo leading-snug">
            {t('રોજના કામ સરળ બનાવતા ઓનલાઈન Tools', 'Online Tools for Everyday Tasks')}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            <span className="font-bold text-brand-orange">{allTools.length || 15} {t('મફત tools', 'free tools')}</span>{' '}
            {t(
              'થી PDF, ફોટો, સ્ટેમ્પ ડ્યુટી અને ગણતરીના કામ તમારા ડિવાઇસ પર જ પૂરાં કરો.',
              'for PDF, Photo, Stamp Duty & Calculators right on your device.',
            )}
            {!user && (
              <>
                {' • '}
                <Link to="/login?next=%2Ftools&reason=auth_required" className="font-bold text-brand-blue hover:underline">
                  {t('વાપરવા લૉગિન કરો', 'Login to use')}
                </Link>
              </>
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[minmax(200px,1fr)_auto_auto] gap-2.5 w-full lg:w-auto shrink-0">
          <div className="relative min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('Tool શોધો', 'Search tool')}
              className="w-full min-h-10 rounded-xl border border-slate-300 bg-white pl-9 pr-8 text-sm text-slate-800 shadow-2xs focus:border-brand-blue outline-none"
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

          <select
            aria-label={t('ટૂલ પ્રકાર', 'Tool category')}
            value={cat}
            onChange={(e) => setCat(e.target.value)}
            className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm font-semibold text-slate-700 shadow-2xs focus:border-brand-blue outline-none cursor-pointer"
          >
            <option value="all">
              {t(`બધા પ્રકાર (${allTools.length || 15})`, `All Categories (${allTools.length || 15})`)}
            </option>
            {TOOL_SECTIONS.map((s) => (
              <option key={s.slug} value={s.slug}>
                {lang === 'en' ? s.en : s.gu}
              </option>
            ))}
          </select>

          <select
            aria-label={t('ટૂલ ફિલ્ટર', 'Tool filter')}
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value as 'all' | 'most_used' | 'new')}
            className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm font-semibold text-slate-700 shadow-2xs focus:border-brand-blue outline-none cursor-pointer"
          >
            <option value="all">{t('બધા tools', 'All tools')}</option>
            <option value="most_used">{t('સૌથી વધુ વપરાતા', 'Most Used')}</option>
            <option value="new">{t('નવા tools', 'New tools')}</option>
          </select>
        </div>
      </div>

      {loading && allTools.length === 0 ? (
        <BrandLoader label={t('ટૂલ્સ લોડ થઈ રહ્યા છે...', 'Loading tools...')} />
      ) : loadError && allTools.length === 0 ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center space-y-3">
          <p className="text-sm font-bold text-red-700">{loadError}</p>
          <button
            type="button"
            onClick={() => setRetryTick((n) => n + 1)}
            className="rounded-xl bg-brand-blue px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            {t('ફરી પ્રયાસ કરો', 'Retry')}
          </button>
        </div>
      ) : isDefaultView ? (
        <div className="space-y-7">
          {mostUsedTools.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base font-extrabold text-brand-blue font-exo">
                {t('સૌથી વધુ વપરાતા', 'Most Used')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {mostUsedTools.map((tool) => (
                  <ToolCard key={`most-${tool.id}`} tool={tool} lang={lang} compact />
                ))}
              </div>
            </section>
          )}

          {TOOL_SECTIONS.map((sec) => {
            const items = allTools.filter((t) => t.category_slug === sec.slug);
            if (!items.length) return null;
            return (
              <section key={sec.slug} className="space-y-3">
                <h2 className="text-base font-extrabold text-brand-blue font-exo">
                  {lang === 'en' ? sec.en : sec.gu}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {items.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} lang={lang} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-600">
              {filteredTools.length} {t('ટૂલ્સ મળ્યા', 'tools found')}
            </span>
            <button
              type="button"
              onClick={() => {
                setQ('');
                setCat('all');
                setFilterMode('all');
              }}
              className="font-bold text-brand-orange hover:underline cursor-pointer"
            >
              {t('રીસેટ', 'Reset')}
            </button>
          </div>

          {filteredTools.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
              {t('કોઈ ટૂલ મળ્યું નથી.', 'No matching tools found.')}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} lang={lang} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
