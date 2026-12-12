// Pure calendar & DD/MM/YYYY date helpers shared by DatePickerInput

export interface ParsedDate {
  day: number;
  month: number; // 1-12
  year: number;
}

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDisplayDate(d: ParsedDate): string {
  return `${pad2(d.day)}/${pad2(d.month)}/${d.year}`;
}

export function parseDisplayDate(raw: string | undefined | null): ParsedDate | null {
  if (!raw) return null;
  const s = raw.trim();
  if (!s) return null;

  // DD/MM/YYYY or DD-MM-YYYY
  let m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (m) {
    const day = Number(m[1]);
    const month = Number(m[2]);
    const year = Number(m[3]);
    if (isValidCalendarDate(year, month, day)) {
      return { day, month, year };
    }
    return null;
  }

  // ISO YYYY-MM-DD
  m = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})$/);
  if (m) {
    const year = Number(m[1]);
    const month = Number(m[2]);
    const day = Number(m[3]);
    if (isValidCalendarDate(year, month, day)) {
      return { day, month, year };
    }
  }
  return null;
}

export function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const dt = new Date(year, month - 1, day);
  return dt.getFullYear() === year && dt.getMonth() === month - 1 && dt.getDate() === day;
}

/** Returns 42 calendar grid slots (6 weeks x 7 days starting Sunday) for a 1-based month. */
export function buildCalendarGrid(year: number, month: number): Array<{ day: number | null }> {
  const firstWeekday = new Date(year, month - 1, 1).getDay(); // 0=Sun..6=Sat
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: Array<{ day: number | null }> = [];
  for (let i = 0; i < firstWeekday; i++) {
    cells.push({ day: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: null });
  }
  return cells;
}
