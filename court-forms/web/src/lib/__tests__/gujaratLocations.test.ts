import { describe, expect, it } from 'vitest';
import { GUJARAT_DISTRICTS, findDistrictEntry } from '../gujaratLocations';

describe('gujaratLocations', () => {
  it('contains all 33 Gujarat districts and resolves Gujarati/English names cleanly', () => {
    expect(GUJARAT_DISTRICTS.length).toBe(33);

    const kheda = findDistrictEntry('ખેડા');
    expect(kheda?.en).toBe('Kheda');
    expect(kheda?.talukas.some((t) => t.gu === 'ગળતેશ્વર')).toBe(true);

    const ahmedabad = findDistrictEntry('Ahmedabad');
    expect(ahmedabad?.gu).toBe('અમદાવાદ');
    expect(ahmedabad?.talukas.some((t) => t.en === 'Daskroi')).toBe(true);
  });
});
