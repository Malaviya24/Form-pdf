import { Check } from 'lucide-react';

export interface TopToggleFieldDef {
  id: string;
  label: string;
  checkedValue?: string;
  uncheckedValue?: string;
}

interface Props {
  fields: TopToggleFieldDef[];
  values: Record<string, string>;
  onToggle: (fieldId: string, nextValue: string) => void;
}

/**
 * Full-width rounded white card rendered right below the form title/subtitle
 * for mode toggles (checkbox positioned inline right beside the label).
 */
export function FormToggleCard({ fields, values, onToggle }: Props) {
  if (!fields.length) return null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 sm:px-5 sm:py-3.5 shadow-xs divide-y divide-slate-100">
      {fields.map((f, idx) => {
        const checkedVal = f.checkedValue ?? 'હા';
        const uncheckedVal = f.uncheckedValue ?? '';
        const checked = String(values[f.id] ?? '') === checkedVal;
        return (
          <div key={f.id} className={idx === 0 ? (fields.length > 1 ? 'pb-2.5' : '') : 'pt-2.5'}>
            <button
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => onToggle(f.id, checked ? uncheckedVal : checkedVal)}
              className="inline-flex max-w-full items-center gap-3 text-left min-h-10 cursor-pointer select-none rounded-lg px-1 py-0.5 transition hover:bg-orange-50/60 focus:outline-none focus:ring-2 focus:ring-brand-blue/25"
            >
              <span
                className={`${
                  idx === 0
                    ? 'text-[13px] sm:text-[15.5px] font-extrabold text-brand-orange'
                    : 'text-[12.5px] sm:text-sm font-bold text-slate-700'
                } leading-snug break-words`}
              >
                {f.label}
              </span>
              <span
                aria-hidden="true"
                className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors ${
                  checked
                    ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                    : 'border-slate-400 bg-white text-transparent'
                }`}
              >
                <Check className="h-3.5 w-3.5 stroke-[3.5]" />
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
