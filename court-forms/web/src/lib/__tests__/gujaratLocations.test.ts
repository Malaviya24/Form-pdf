import { describe, expect, it } from 'vitest';
import { GUJARAT_DISTRICTS, findDistrictByTaluka, findDistrictEntry, findTalukaEntry } from '../gujaratLocations';

describe('gujaratLocations', () => {
  it('contains all 34 Gujarat districts including Vav-Tharad and resolves aliases & talukas cleanly', () => {
    expect(GUJARAT_DISTRICTS.length).toBe(34);
    expect(GUJARAT_DISTRICTS.reduce((sum, d) => sum + d.talukas.length, 0)).toBe(305);

    const kheda = findDistrictEntry('ખેડા');
    expect(kheda?.en).toBe('Kheda');
    expect(findTalukaEntry(kheda, 'ગળતેશ્વર')?.en).toBe('Galteshwar');

    const vavTharad = findDistrictEntry('વાવ-થરાદ');
    expect(vavTharad?.en).toBe('Vav-Tharad');
    expect(vavTharad?.talukas.some((t) => t.gu === 'ધરણીધર')).toBe(true);

    expect(findDistrictEntry('જૂનાગઢ')?.en).toBe('Junagadh');
    expect(findDistrictEntry('ભરૂચ')?.en).toBe('Bharuch');
    expect(findDistrictByTaluka('વિસનગર')?.gu).toBe('મહેસાણા');
  });
});
