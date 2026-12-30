import React from 'react';
import { AlertCircle, Megaphone } from 'lucide-react';

export const IMPORTANT_NOTICE_TEXT_GU =
  'ફોર્મની વિગતો PDF બનાવવા માટે process થાય છે અને completed form record તરીકે ઇરાદાપૂર્વક store થતી નથી. સુરક્ષા, ભૂલ તપાસ અને કાયદાકીય જરૂરિયાત માટે મર્યાદિત technical records રહી શકે છે. ભરેલી વિગતોની ચોકસાઈની જવાબદારી તમારી રહેશે.';

interface Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
  showError?: boolean;
  id?: string;
  containerRef?: React.RefObject<HTMLDivElement | null>;
}

/**
 * Compulsory checklist notice gate shown on ALL form fillers (existing HTML forms,
 * legacy overlay PDF forms, and all future dynamic Admin Studio forms).
 * Users must check this box before creating/downloading ANY PDF (filled OR blank).
 */
export function ImportantNoticeCheckbox({
  checked,
  onChange,
  showError = false,
  id = 'important-notice-accept',
  containerRef,
}: Props) {
  return (
    <div
      ref={containerRef}
      className={`rounded-2xl border p-4 transition-colors ${
        showError && !checked
          ? 'border-red-400 bg-red-50/70 ring-2 ring-red-200'
          : checked
            ? 'border-emerald-300 bg-emerald-50/40'
            : 'border-amber-200 bg-[#fff8ed]'
      }`}
    >
      <div className="flex items-start gap-2 sm:gap-2.5 text-[12.5px] sm:text-sm leading-relaxed text-[#7c3f00]">
        <Megaphone className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 mt-0.5 text-brand-orange" aria-hidden="true" />
        <p className="min-w-0 break-words">
          <span className="font-extrabold">મહત્વપૂર્ણ સૂચના :</span>{' '}
          <span>{IMPORTANT_NOTICE_TEXT_GU}</span>
        </p>
      </div>

      <label
        htmlFor={id}
        className="mt-3 flex min-h-11 cursor-pointer select-none items-center gap-2.5 sm:gap-3 rounded-xl border border-amber-300/80 bg-white px-3 py-2 sm:px-3.5 sm:py-2.5 text-[12.5px] sm:text-sm font-bold text-slate-900 leading-snug shadow-2xs transition hover:border-brand-orange"
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="h-5 w-5 shrink-0 cursor-pointer rounded border-slate-400 accent-brand-blue"
        />
        <span>મેં ઉપરોક્ત મહત્વપૂર્ણ સૂચના વાંચી અને સમજી છે. (ફરજિયાત)</span>
      </label>

      {showError && !checked && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-red-700" role="alert">
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          PDF ડાઉનલોડ કરતા પહેલા કૃપા કરીને ઉપરોક્ત મહત્વપૂર્ણ સૂચના વાંચીને ચેકબોક્સ પર ટિક કરો.
        </p>
      )}
    </div>
  );
}
