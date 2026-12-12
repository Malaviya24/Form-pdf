import { describe, expect, it } from 'vitest';
import { buildCalendarGrid, formatDisplayDate, parseDisplayDate } from '../dateUtils';

describe('dateUtils', () => {
  it('parses DD/MM/YYYY and ISO dates and formats cleanly to DD/MM/YYYY', () => {
    expect(parseDisplayDate('15/08/1996')).toEqual({ day: 15, month: 8, year: 1996 });
    expect(parseDisplayDate('2026-12-08')).toEqual({ day: 8, month: 12, year: 2026 });
    expect(parseDisplayDate('31/02/2026')).toBeNull();
    expect(formatDisplayDate({ day: 5, month: 4, year: 2026 })).toBe('05/04/2026');
  });

  it('builds calendar grid with leading blanks matching weekday of the 1st', () => {
    // Dec 2026: Dec 1 is Tuesday (weekday=2), 31 days
    const grid = buildCalendarGrid(2026, 12);
    expect(grid[0].day).toBeNull();
    expect(grid[1].day).toBeNull();
    expect(grid[2].day).toBe(1);
    expect(grid.filter((c) => c.day !== null).length).toBe(31);
    expect(grid.length % 7).toBe(0);
  });
});
