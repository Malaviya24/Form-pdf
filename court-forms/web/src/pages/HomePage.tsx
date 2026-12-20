import { FormsCatalogSection } from '../components/FormsCatalogSection';
import { useLang } from '../lib/LanguageContext';
import type { AuthUser } from '../types';

export function HomePage({ user: _user }: { user?: AuthUser | null }) {
  const { t } = useLang();

  return (
    <div>
      <section className="bg-white border-b border-slate-200 py-7 sm:py-10">
        <div className="container-app text-center space-y-2">
          <h1 className="text-2xl sm:text-4xl font-extrabold text-brand-blue font-exo leading-tight">
            {t('ફોર્મ ભરો. તૈયાર PDF મેળવો.', 'Fill Forms. Get Ready PDFs.')}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
            {t(
              'તમારું જરૂરી ફોર્મ પસંદ કરો, વિગતો ભરો અને તૈયાર PDF મેળવો.',
              'Choose a form, answer guided questions, and download your A4 PDF.',
            )}
          </p>
        </div>
      </section>

      <FormsCatalogSection initialLimit={24} />
    </div>
  );
}
