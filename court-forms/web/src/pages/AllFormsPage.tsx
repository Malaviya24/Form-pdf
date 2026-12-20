import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileDown, Search } from 'lucide-react';
import { api } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import type { AuthUser, Category, FormItem } from '../types';
import { SectionWatermark } from '../components/SectionWatermark';
import { BrandLoader } from '../components/BrandLoader';

export function AllFormsPage({ user }: { user?: AuthUser | null }) {
  const { lang, t } = useLang();
  const [forms, setForms] = useState<FormItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCategories().then((r) => setCategories(r.categories)).catch(() => undefined);
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .getForms({ q: q || undefined, category: cat !== 'all' ? cat : undefined, limit: 100 })
      .then((res) => setForms(res.forms))
      .finally(() => setLoading(false));
  }, [q, cat]);

  return (
    <div className="container-app py-8">
      <SectionWatermark
        watermark="ALL FORMS"
        title={t('બધા કોર્ટ અને સરકારી ફોર્મ્સની યાદી', 'Complete Directory of Calibrated Court & Gov Forms')}
      />

      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between mb-6">
        <div className="relative flex-1 max-w-xl">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('ફોર્મ નામ અથવા કોડ શોધો (CF-001, આવક, જાતિ)...', 'Search by name or code (e.g. CF-001, Income, Caste)...')}
            className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-2.5 text-sm shadow-xs focus:border-brand-blue outline-none"
          />
        </div>
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
        >
          <option value="all">{t('બધી શ્રેણીઓ', 'All Categories')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {lang === 'en' ? c.name_en : c.name_gu} ({c.form_count ?? 0})
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#ffad7a] bg-white shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-[#ffad7a] bg-[#ffad7a] text-sm font-bold uppercase text-[#572905]">
              <tr>
                <th className="px-4 py-3.5">{t('કોડ', 'Code')}</th>
                <th className="px-4 py-3.5">{t('ફોર્મનું નામ', 'Form Name')}</th>
                <th className="hidden sm:table-cell px-4 py-3.5">{t('શ્રેણી અને પેજ', 'Category & Pages')}</th>
                <th className="px-4 py-3.5 text-center">{t('ક્રિયા', 'Action')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ffad7a]">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-4">
                    <BrandLoader label={t('ફોર્મ લોડ થઈ રહ્યા છે...', 'Loading forms...')} />
                  </td>
                </tr>
              ) : (
                forms.map((f) => (
                  <tr key={f.id} className="hover:bg-orange-50/50 transition-colors">
                    <td className="px-4 py-3.5 text-xs font-bold text-brand-blue whitespace-nowrap">{f.official_form_code}</td>
                    <td className="px-4 py-3.5">
                      <Link to={`/forms/${f.slug}`} className="font-bold text-slate-800 hover:text-brand-blue block">
                        {lang === 'en' ? f.title_en : f.title_gu}
                      </Link>
                      <span className="text-xs text-slate-500">{lang === 'en' ? f.title_gu : f.title_en}</span>
                    </td>
                    <td className="hidden sm:table-cell px-4 py-3.5 text-xs text-slate-600">
                      <span className="font-semibold text-brand-orange">{lang === 'en' ? f.category_name_en : f.category_name_gu}</span> • {f.page_count} {t('પેજ', 'pages')}
                      {f.has_photo_box ? ' • Photo Box' : ''}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <Link
                        to={`/forms/${f.slug}/fill`}
                        title={user ? t('PDF બનાવો', 'Create PDF') : t('લૉગિન જરૂરી', 'Login required')}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border-2 border-green-700 bg-green-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-green-700"
                      >
                        <FileDown className="w-3.5 h-3.5" /> {t('PDF બનાવો', 'Create PDF')}
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
