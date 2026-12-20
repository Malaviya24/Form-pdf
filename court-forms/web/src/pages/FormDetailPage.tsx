import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, FileDown } from 'lucide-react';
import { api } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import type { AuthUser, FormItem } from '../types';
import { BrandLoader } from '../components/BrandLoader';

export function FormDetailPage({ user }: { user?: AuthUser | null }) {
  const { slug = '' } = useParams();
  const { lang, t } = useLang();
  const [form, setForm] = useState<FormItem | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getFormDetail(slug)
      .then((res) => setForm(res.form))
      .catch((e) => setError(e.message));
  }, [slug]);

  if (error) {
    return (
      <div className="container-app py-12 text-center">
        <p className="text-red-600 font-bold">{error}</p>
        <Link to="/all-forms" className="text-brand-blue underline mt-3 inline-block">
          {t('બધા ફોર્મ જુઓ', 'Back to All Forms')}
        </Link>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="container-app py-10">
        <BrandLoader label={t('ફોર્મ લોડ થઈ રહ્યું છે...', 'Loading form...')} />
      </div>
    );
  }

  let docsGu: string[] = [];
  let docsEn: string[] = [];
  try {
    const parsed = JSON.parse(form.required_docs_json || '{}') as { gu?: string[]; en?: string[] };
    docsGu = parsed.gu ?? [];
    docsEn = parsed.en ?? [];
  } catch {
    // ignore malformed json
  }
  const docsList = lang === 'en' ? (docsEn.length ? docsEn : docsGu) : (docsGu.length ? docsGu : docsEn);

  return (
    <div className="container-app py-6 sm:py-8 max-w-3xl space-y-4">
      <Link to="/all-forms" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline">
        <ArrowLeft className="w-4 h-4" /> {t('બધા ફોર્મ', 'All Forms')}
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="space-y-2">
          <span className="inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
            {lang === 'en' ? form.category_name_en : form.category_name_gu}
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-brand-blue">
            {lang === 'en' ? form.title_en : form.title_gu}
          </h1>
        </div>

        {docsList.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h2 className="font-bold text-sm text-slate-800 mb-2">{t('જરૂરી દસ્તાવેજો', 'Required Documents')}</h2>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {docsList.map((doc, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Link
          to={`/forms/${form.slug}/fill`}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-green-600 hover:bg-green-700 px-6 text-sm font-bold text-white transition"
        >
          <FileDown className="w-4 h-4" />
          {user ? t('ફોર્મ ભરો', 'Start') : t('ફોર્મ ભરો', 'Start')}
        </Link>
      </div>
    </div>
  );
}
