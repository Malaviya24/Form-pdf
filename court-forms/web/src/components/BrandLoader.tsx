interface BrandLoaderProps {
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
}

export function BrandLoader({ label, sublabel, fullScreen = false }: BrandLoaderProps) {
  const content = (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center text-center select-none px-4"
    >
      <div className="relative flex h-20 w-20 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-[3.5px] border-slate-200 border-t-brand-orange border-r-brand-blue animate-spin" />
        <svg viewBox="0 0 48 48" className="h-13 w-13" aria-hidden="true">
          <circle cx="24" cy="24" r="22" fill="#0f4ba1" />
          <circle cx="24" cy="24" r="18.5" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="1.1" fill="none" />
          <line x1="24" y1="11" x2="24" y2="35" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="17" y1="35" x2="31" y2="35" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="12" y1="15.5" x2="36" y2="15.5" stroke="#ff6200" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M13 15.5l-3.8 8.5h7.6L13 15.5Z" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" fill="none" />
          <path d="M9.2 24c0 2.2 1.7 3.5 3.8 3.5s3.8-1.3 3.8-3.5" stroke="#ffffff" strokeWidth="1.5" fill="none" />
          <path d="M35 15.5l-3.8 8.5h7.6L35 15.5Z" stroke="#ffffff" strokeWidth="1.4" strokeLinejoin="round" fill="none" />
          <path d="M31.2 24c0 2.2 1.7 3.5 3.8 3.5s3.8-1.3 3.8-3.5" stroke="#ffffff" strokeWidth="1.5" fill="none" />
        </svg>
      </div>

      <p className="mt-3 font-exo text-lg font-extrabold tracking-wide text-brand-blue">
        COURT <span className="text-brand-orange">FORMS</span>
      </p>
      {label && <p className="mt-1 text-sm font-semibold text-slate-700">{label}</p>}
      {sublabel && <p className="mt-0.5 text-xs text-slate-500">{sublabel}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-white/90 backdrop-blur-xs safe-top safe-bottom">
        {content}
      </div>
    );
  }

  return <div className="py-10 flex items-center justify-center">{content}</div>;
}
