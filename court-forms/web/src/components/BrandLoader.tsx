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
          <path d="M15 9h12.5L34 15.5V36a2.5 2.5 0 0 1-2.5 2.5H15a2.5 2.5 0 0 1-2.5-2.5V11.5A2.5 2.5 0 0 1 15 9Z" fill="#ffffff" />
          <path d="M27.5 9v5a1.5 1.5 0 0 0 1.5 1.5h5L27.5 9Z" fill="#ea580c" />
          <path d="M19.2 20h4.6l-1.1 2h-3.3c-.9 0-1.3.4-1.3 1.3v3.4c0 .9.4 1.3 1.3 1.3h4.4v2h-4.6c-2.1 0-3.3-1.1-3.3-3.2v-3.6c0-2.1 1.2-3.2 3.3-3.2Z" fill="#0f4ba1" />
          <path d="M26.2 20h7.3l-1.2 2h-3.9v2.2h3.8l-1.2 1.9h-2.6V30h-2.2V20Z" fill="#0f4ba1" />
          <path d="M34 29.8v2.7l-2.1 2.1-2-2 2.8-2.8H34Z" fill="#ea580c" />
          <path d="M29.4 33.1l2 2-1.5 2.3-4.9 1 1-4.8 3.4-.5Z" fill="#ea580c" />
          <circle cx="28.3" cy="35.2" r="0.8" fill="#ffffff" />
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
