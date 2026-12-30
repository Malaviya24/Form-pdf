import { Check } from 'lucide-react';

export interface GateFieldDef {
  id: string;
  label: string;
  options?: string[];
  optionLabels?: Record<string, string>;
}

interface Props {
  fields: GateFieldDef[];
  values: Record<string, string>;
  onSelect: (fieldId: string, optionValue: string) => void;
  hint?: string;
}

/**
 * Reusable first-step Gate Card matching the brand-blue bar + bold orange labels +
 * square blue-checkbox radio indicators.
 *
 * Rules:
 * - Mutually exclusive single-select per group (role="radiogroup" / role="radio").
 * - Double-tapping an already-selected option keeps it selected.
 * - Shows helper hint until ALL gate fields have a non-empty value.
 */
export function FormGateCard({
  fields,
  values,
  onSelect,
  hint = 'આગળ વધવા માટે પહેલા વિસ્તારનો પ્રકાર પસંદ કરો.',
}: Props) {
  const allSelected = fields.every((f) => String(values[f.id] ?? '').trim().length > 0);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
      {fields.map((f) => {
        const current = String(values[f.id] ?? '').trim();
        const opts = f.options ?? [];
        return (
          <div key={f.id} className="space-y-3">
            <div className="border-b border-slate-200 pb-2">
              <h2 className="border-l-4 border-brand-blue pl-2.5 text-[14.5px] sm:text-lg font-extrabold text-[#0a2540] break-words">
                {f.label}
              </h2>
            </div>

            <div
              role="radiogroup"
              aria-label={f.label}
              className="flex flex-wrap items-center gap-x-6 gap-y-3"
            >
              {opts.map((opt) => {
                const selected = current === opt;
                const display = f.optionLabels?.[opt] ?? opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      if (!selected) onSelect(f.id, opt);
                    }}
                    className="inline-flex min-h-11 items-center gap-2.5 cursor-pointer select-none rounded-lg px-1.5 py-1 transition hover:bg-orange-50/70 focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
                  >
                    <span className="text-[13.5px] sm:text-base font-extrabold text-brand-orange leading-snug break-words">
                      {display}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded border-2 transition-colors ${
                        selected
                          ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                          : 'border-slate-400 bg-white text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3.5]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      {!allSelected && (
        <p className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-slate-500">
          {hint}
        </p>
      )}
    </div>
  );
}
