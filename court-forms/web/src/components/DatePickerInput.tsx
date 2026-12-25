import React, { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { buildCalendarGrid, formatDisplayDate, pad2, parseDisplayDate } from '../lib/dateUtils';

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTHS_GU = [
  'જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન',
  'જુલાઈ', 'ઓગસ્ટ', 'સપ્ટેમ્બર', 'ઓક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર',
];

const WEEKDAYS_EN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const WEEKDAYS_GU = ['રવિ', 'સોમ', 'મંગળ', 'બુધ', 'ગુરુ', 'શુક્ર', 'શનિ'];

const YEARS: number[] = [];
for (let y = 2035; y >= 1925; y--) {
  YEARS.push(y);
}

interface DatePickerInputProps {
  id?: string;
  value: string;
  onChange: (next: string) => void;
  required?: boolean;
  lang: 'gu' | 'en';
  label?: string;
  placeholder?: string;
  outputFormat?: 'DD/MM/YYYY' | 'YYYY-MM-DD';
  inputClassName?: string;
}

export function DatePickerInput({
  id,
  value,
  onChange,
  required = false,
  lang,
  label,
  placeholder,
  outputFormat = 'DD/MM/YYYY',
  inputClassName,
}: DatePickerInputProps) {
  const today = new Date();
  const parsed = parseDisplayDate(value);
  const displayValue = parsed ? formatDisplayDate(parsed) : value;
  const formatOutput = (d: { day: number; month: number; year: number }) =>
    outputFormat === 'YYYY-MM-DD' ? `${d.year}-${pad2(d.month)}-${pad2(d.day)}` : formatDisplayDate(d);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState<number>(parsed?.year ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(parsed?.month ?? today.getMonth() + 1);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const months = lang === 'en' ? MONTHS_EN : MONTHS_GU;
  const weekdays = lang === 'en' ? WEEKDAYS_EN : WEEKDAYS_GU;
  const cells = buildCalendarGrid(viewYear, viewMonth);

  const prevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => Math.max(1925, y - 1));
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => Math.min(2035, y + 1));
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const pickDay = (day: number) => {
    onChange(formatOutput({ day, month: viewMonth, year: viewYear }));
    setOpen(false);
  };

  const pickToday = () => {
    const now = new Date();
    onChange(formatOutput({ day: now.getDate(), month: now.getMonth() + 1, year: now.getFullYear() }));
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth() + 1);
    setOpen(false);
  };

  const displayPlaceholder =
    placeholder ||
    (lang === 'en' ? 'Tap to select date (DD/MM/YYYY)' : 'કેલેન્ડરમાંથી તારીખ પસંદ કરો (DD/MM/YYYY)');

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        <input
          id={id}
          type="text"
          inputMode="none"
          aria-label={label || 'Select date'}
          required={required}
          value={displayValue}
          placeholder={displayPlaceholder}
          onChange={() => undefined}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setOpen((o) => !o);
            } else if (e.key !== 'Tab') {
              e.preventDefault();
            }
          }}
          onPaste={(e) => e.preventDefault()}
          onClick={() => setOpen((o) => !o)}
          className={
            inputClassName ||
            'w-full rounded-xl border border-slate-300 bg-white pl-3 pr-16 py-2 text-sm font-medium text-slate-900 caret-transparent cursor-pointer focus:border-brand-blue outline-none'
          }
        />
        <div className="absolute right-2 flex items-center gap-1">
          {value && (
            <button
              type="button"
              aria-label={lang === 'en' ? 'Clear date' : 'તારીખ સાફ કરો'}
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            aria-label={lang === 'en' ? 'Open calendar' : 'કેલેન્ડર ખોલો'}
            onClick={() => setOpen((o) => !o)}
            className="p-1.5 rounded-lg bg-blue-50 text-brand-blue hover:bg-blue-100 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
          </button>
        </div>
      </div>

      {open && (
        <div
          role="dialog"
          aria-label={lang === 'en' ? 'Date calendar picker' : 'તારીખ પસંદગી કેલેન્ડર'}
          className="absolute left-0 z-40 mt-1.5 w-72 sm:w-80 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl"
        >
          <div className="flex items-center justify-between gap-1.5 mb-3">
            <button
              type="button"
              aria-label="Previous month"
              onClick={prevMonth}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 flex-1">
              <select
                aria-label="Month"
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold text-slate-800 outline-none focus:border-brand-blue"
              >
                {months.map((mName, idx) => (
                  <option key={mName} value={idx + 1}>
                    {mName}
                  </option>
                ))}
              </select>
              <select
                aria-label="Year"
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-bold text-slate-800 outline-none focus:border-brand-blue"
              >
                {YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              aria-label="Next month"
              onClick={nextMonth}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {weekdays.map((wd) => (
              <div key={wd} className="text-[11px] font-bold text-slate-500 py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {cells.map((cell, idx) => {
              if (!cell.day) {
                return <div key={`empty-${idx}`} className="h-8" />;
              }
              const isSelected =
                parsed?.day === cell.day && parsed?.month === viewMonth && parsed?.year === viewYear;
              const isToday =
                today.getDate() === cell.day &&
                today.getMonth() + 1 === viewMonth &&
                today.getFullYear() === viewYear;
              return (
                <button
                  key={`d-${cell.day}`}
                  type="button"
                  onClick={() => pickDay(cell.day!)}
                  className={`h-8 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    isSelected
                      ? 'bg-brand-blue text-white font-bold shadow-xs'
                      : isToday
                        ? 'bg-blue-50 text-brand-blue ring-1 ring-brand-blue/40 font-bold'
                        : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={pickToday}
              className="font-bold text-brand-blue hover:underline cursor-pointer"
            >
              {lang === 'en' ? 'Today' : 'આજની તારીખ'}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              {lang === 'en' ? 'Close' : 'બંધ કરો'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
