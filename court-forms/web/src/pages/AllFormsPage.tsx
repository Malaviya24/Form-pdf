import { FormsCatalogSection } from '../components/FormsCatalogSection';
import { SectionWatermark } from '../components/SectionWatermark';
import { useLang } from '../lib/LanguageContext';
import type { AuthUser } from '../types';

export function AllFormsPage({ user: _user }: { user?: AuthUser | null }) {
  const { t } = useLang();

  return (
    <div className="py-6 sm:py-8">
      <div className="container-app">
        <SectionWatermark title={t('બધા ફોર્મ', 'All Forms')} />
      </div>
      <FormsCatalogSection initialLimit={100} />
    </div>
  );
}
