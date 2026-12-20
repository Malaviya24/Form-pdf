import { Mail, Phone, ShieldCheck } from 'lucide-react';
import { SectionWatermark } from '../components/SectionWatermark';
import { useLang } from '../lib/LanguageContext';

export function AboutPage() {
  const { t } = useLang();
  return (
    <div className="container-app py-8 max-w-3xl space-y-4">
      <SectionWatermark title={t('અમારા વિશે', 'About Court Forms')} />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 text-sm text-slate-700 leading-relaxed">
        <p>
          <strong>Court Forms</strong>{' '}
          {t(
            'ગુજરાતના નાગરિકો, વકીલો અને જનસેવા કેન્દ્રો માટે કોર્ટ, મહેસૂલ, રેશનકાર્ડ અને સોગંધનામાના PDF ફોર્મ ભરવાનું સરળ પોર્ટલ છે.',
            'is an independent platform for preparing aligned Gujarat Court, Revenue, Ration, and Affidavit form PDFs.',
          )}
        </p>
        <p>
          {t(
            'તમારા ભરેલા ફોર્મ અને તૈયાર PDF તમારા ડિવાઇસમાં જ સુરક્ષિત રહે છે.',
            'Your filled details and generated PDFs stay privately on your device.',
          )}
        </p>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  const { t } = useLang();
  return (
    <div className="container-app py-8 max-w-3xl space-y-4">
      <SectionWatermark title={t('પ્રાઇવસી પોલિસી', 'Privacy Policy')} />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 text-sm text-slate-700 leading-relaxed">
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1">
          <p className="font-bold text-slate-900">{t('લોકલ ડિવાઇસ સ્ટોરેજ', 'Local Device Storage')}</p>
          <p className="text-xs text-slate-600">
            {t(
              'તમારા બનાવેલા PDF, પ્રોફાઇલ અને ડ્રાફ્ટ ફક્ત તમારા ડિવાઇસ પર જ રહે છે. "મારી PDF" માંથી Export Backup લઈ શકાય છે.',
              'Created PDFs, saved profiles, and drafts remain on your own device only. Use Export Backup in My PDFs to keep a copy.',
            )}
          </p>
        </div>
        <h2 className="font-bold text-base text-brand-blue flex items-center gap-2">
          <ShieldCheck className="w-5 h-5" /> {t('ડેટા સુરક્ષા', 'Data Handling')}
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{t('એકાઉન્ટ માટે માત્ર નામ, મોબાઇલ નંબર અને પાસવર્ડ સચવાય છે.', 'Account storage keeps only Name, 10-digit Mobile Number, and hashed password.')}</li>
          <li>{t('ફોર્મમાં ભરેલી વિગતો કે આધાર નંબર સર્વર પર સેવ થતા નથી.', 'Applicant answers, Aadhaar numbers, photos, and generated PDFs are never stored on our server.')}</li>
        </ul>
      </div>
    </div>
  );
}

export function TermsPage() {
  const { t } = useLang();
  return (
    <div className="container-app py-8 max-w-3xl space-y-4">
      <SectionWatermark title={t('નિયમો અને અસ્વીકરણ', 'Terms & Disclaimer')} />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 text-sm text-slate-700 leading-relaxed">
        <p><strong>{t('સરકારી વેબસાઇટ નથી:', 'Not a Government Website:')}</strong> {t('આ સ્વતંત્ર પ્રાઇવેટ યુટિલિટી પોર્ટલ છે.', 'Court Forms is an independent private utility for preparing clean printable PDFs.')}</p>
        <p><strong>{t('ઓફલાઇન રજૂઆત:', 'Submission:')}</strong> {t('તૈયાર PDF પ્રિન્ટ કરીને જરૂરી સહી સાથે સંબંધિત કચેરીમાં રજૂ કરવાની રહેશે.', 'Print the generated PDF, sign physically where required, and submit at the respective office.')}</p>
      </div>
    </div>
  );
}

export function ContactPage() {
  const { t } = useLang();
  return (
    <div className="container-app py-8 max-w-3xl space-y-4">
      <SectionWatermark title={t('સંપર્ક અને મદદ', 'Support & Contact')} />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 text-sm text-slate-700">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center gap-3">
            <Phone className="w-5 h-5 text-brand-blue shrink-0" />
            <div>
              <p className="text-xs text-slate-500">WhatsApp / Helpline</p>
              <a href="tel:+818866353250" className="font-bold text-slate-900 hover:text-brand-blue">+81 88663 53250</a>
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex items-center gap-3">
            <Mail className="w-5 h-5 text-brand-blue shrink-0" />
            <div>
              <p className="text-xs text-slate-500">Email Support</p>
              <a href="mailto:malaviyadhruv02@gmail.com" className="font-bold text-slate-900 hover:text-brand-blue break-all">malaviyadhruv02@gmail.com</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
