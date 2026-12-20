import { AlertTriangle, Mail, Phone, ShieldCheck } from 'lucide-react';
import { SectionWatermark } from '../components/SectionWatermark';

export function AboutPage() {
  return (
    <div className="container-app py-8 max-w-4xl space-y-6">
      <SectionWatermark watermark="ABOUT US" title="About Court Forms Platform" />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm space-y-4 text-sm text-slate-700 leading-relaxed">
        <p>
          <strong>Court Forms (કોર્ટ ફોર્મ્સ)</strong> is an independent web & Android TWA platform designed for fast, clean preparation of Gujarat legal, revenue, court, Janseva, ration, and affidavit form PDFs.
        </p>
        <p>
          Built on a <strong>zero-server-PDF privacy model</strong>: blank government formats load from high-speed CDN storage, while every personal answer, passport photo, draft, and generated PDF stays privately on your own device only.
        </p>
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="container-app py-8 max-w-4xl space-y-6">
      <SectionWatermark watermark="PRIVACY" title="Privacy Policy & Local Storage Notice" />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm space-y-4 text-sm text-slate-700 leading-relaxed">
        <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 p-4 text-amber-900">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Important Device Data-Loss Warning:</p>
            <p className="text-xs mt-1">
              Because all created PDFs, saved family profiles, and drafts stay strictly on your own device and are never backed up to our server, clearing browser site data, uninstalling the app, or losing your phone deletes unexported items. Use the <strong>Backup Export</strong> option inside My PDFs to keep a personal copy.
            </p>
          </div>
        </div>
        <h2 className="font-bold text-base text-brand-blue flex items-center gap-2">
          <ShieldCheck className="w-5 h-5" /> What Data We Store vs What Never Leaves Your Device
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong>Account Storage:</strong> Only your Full Name, 10-digit Mobile Number, and securely hashed password + published blank form templates.</li>
          <li><strong>Never Sent to Server:</strong> Applicant form answers, Aadhaar/ration numbers typed into forms, passport photos, saved profiles, or generated PDF files.</li>
        </ul>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="container-app py-8 max-w-4xl space-y-6">
      <SectionWatermark watermark="DISCLAIMER" title="Terms of Use & Official Form Disclaimer" />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm space-y-3 text-sm text-slate-700 leading-relaxed">
        <p><strong>Not a Government Website:</strong> Court Forms is an independent private utility tool helping citizens prepare legible, well-aligned PDF prints of publicly used application formats.</p>
        <p><strong>No Electronic Filing:</strong> Generated PDFs must be printed, signed physically where required, and submitted at the respective Court, Talati, Mamlatdar, or Jan Seva office.</p>
        <p><strong>Zero Digital Signature Storage:</strong> This platform intentionally omits signature pads and never captures user signatures.</p>
      </div>
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="container-app py-8 max-w-3xl">
      <SectionWatermark watermark="CONTACT" title="Support & Admin Helpdesk" />
      <div className="rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-md space-y-4 text-sm text-slate-700">
        <p>Need a password reset, new official court PDF added, or correction reported on an existing form overlay? Contact the Admin Desk:</p>
        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <div className="rounded-xl bg-blue-50 p-4 flex items-center gap-3">
            <Phone className="w-5 h-5 text-brand-blue" />
            <div>
              <p className="text-xs text-slate-500">WhatsApp / Helpline</p>
              <a href="tel:+818866353250" className="font-bold text-slate-800 hover:text-brand-blue">+81 88663 53250</a>
            </div>
          </div>
          <div className="rounded-xl bg-orange-50 p-4 flex items-center gap-3">
            <Mail className="w-5 h-5 text-brand-orange" />
            <div>
              <p className="text-xs text-slate-500">Email Support</p>
              <a href="mailto:malaviyadhruv02@gmail.com" className="font-bold text-slate-800 hover:text-brand-orange break-all">malaviyadhruv02@gmail.com</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
