import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, ExternalLink, FileDown, ShieldCheck } from 'lucide-react';
import { api, apiUrl } from '../lib/api';
import { useLang } from '../lib/LanguageContext';
import type { AuthUser, FormField, FormItem } from '../types';
import { SkewButton } from '../components/SkewButton';
import { BrandLoader } from '../components/BrandLoader';

export function FormDetailPage({ user }: { user?: AuthUser | null }) {
  const { slug = '' } = useParams();
  const { lang, t } = useLang();
  const [form, setForm] = useState<FormItem | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getFormDetail(slug)
      .then((res) => {
        setForm(res.form);
        setFields(res.fields);
      })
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
        <BrandLoader label={t('ફોર્મની માહિતી લોડ થઈ રહી છે...', 'Loading form details...')} />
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
    <div className="container-app py-8 max-w-4xl">
      <Link to="/all-forms" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue hover:underline mb-4">
        <ArrowLeft className="w-4 h-4" /> {t('ફોર્મ યાદી પર પાછા જાઓ', 'Back to Forms')}
      </Link>

      <div className="rounded-2xl border border-[#ffad7a] bg-white p-6 md:p-8 shadow-lg">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold mb-3">
          <span className="rounded-full bg-brand-blue/10 text-brand-blue px-3 py-1">{form.official_form_code}</span>
          <span className="rounded-full bg-orange-100 text-brand-orange px-3 py-1">
            {lang === 'en' ? form.category_name_en : form.category_name_gu}
          </span>
          <span className="rounded-full bg-slate-100 text-slate-700 px-3 py-1">
            v{form.current_version} • {form.page_count} {t('પેજ', 'Pages')}
          </span>
          {form.has_photo_box === 1 && (
            <span className="rounded-full bg-emerald-100 text-emerald-800 px-3 py-1">
              {t('પાસપોર્ટ ફોટો જરૂરી', 'Passport Photo Included')}
            </span>
          )}
        </div>

        <h1 className="text-2xl md:text-3xl font-extrabold text-brand-blue">
          {lang === 'en' ? form.title_en : form.title_gu}
        </h1>
        <p className="text-base font-semibold text-slate-600 mt-1">
          {lang === 'en' ? form.title_gu : form.title_en}
        </p>
        <p className="mt-4 text-sm text-slate-600 leading-relaxed">
          {lang === 'en' ? form.summary_en || form.summary_gu : form.summary_gu || form.summary_en}
        </p>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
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

          <div className="rounded-xl border border-slate-200 bg-blue-50/50 p-4 space-y-2 text-xs text-slate-700">
            <h2 className="font-bold text-sm text-brand-blue flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" /> {t('ફોર્મ અને પ્રાઇવસી વિગત', 'Source & Privacy Info')}
            </h2>
            <p><strong>{t('કચેરી', 'Authority')}:</strong> {form.issuing_authority || 'Gujarat State Department'}</p>
            <p><strong>{t('ફીલ્ડ્સ', 'Mapped Fields')}:</strong> {fields.filter((f) => (f.field_type as string) !== 'signature').length}</p>
            <p><strong>{t('પ્રાઇવસી', 'PDF Privacy')}:</strong> {t('ફક્ત તમારા મોબાઇલ/કમ્પ્યુટર પર જ તૈયાર અને સેવ થાય છે.', 'Generated & saved privately on your device only.')}</p>
            {form.source_url && (
              <a
                href={form.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-brand-blue font-semibold hover:underline"
              >
                {t('સરકારી પોર્ટલ', 'Official Portal')} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/forms/${form.slug}/fill`}>
            <SkewButton size="lg">
              <FileDown className="w-4 h-4" />
              {user ? t('ફોર્મ ભરો અને PDF બનાવો', 'Fill Form & Generate PDF') : t('PDF બનાવવા લૉગિન કરો', 'Login to Fill & Create PDF')}
            </SkewButton>
          </Link>
          <a
            href={apiUrl(`/api/cdn/pdfs/${form.slug}/v${form.current_version}/blank.pdf`)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-[0.3rem] border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            {t('કોરું PDF જુઓ', 'Preview Blank PDF')}
          </a>
        </div>
      </div>
    </div>
  );
}
