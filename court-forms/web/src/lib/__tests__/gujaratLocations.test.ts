import { describe, expect, it } from 'vitest';
import {
  GUJARAT_DISTRICTS,
  applyCascadingFieldChange,
  findDistrictByTaluka,
  findDistrictEntry,
  findTalukaEntry,
  resolveDynamicSelectOptions,
} from '../gujaratLocations';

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

  it('supports multiple independent cascading district/taluka pairs via dependsOn and clears invalid taluka on change', () => {
    const schema = [
      { id: 'district', optionsSource: 'gujarat_districts' as const },
      { id: 'taluka', optionsSource: 'gujarat_talukas' as const, dependsOn: 'district' },
      { id: 'birth_district', optionsSource: 'gujarat_districts' as const },
      { id: 'birth_taluka', optionsSource: 'gujarat_talukas' as const, dependsOn: 'birth_district' },
    ];

    expect(resolveDynamicSelectOptions(schema[0], {}).length).toBe(34);
    expect(resolveDynamicSelectOptions(schema[1], {})).toEqual([]);

    let state: Record<string, string> = {
      district: 'ખેડા',
      taluka: 'ગળતેશ્વર',
      birth_district: 'અમદાવાદ',
      birth_taluka: 'વિરમગામ',
    };
    expect(resolveDynamicSelectOptions(schema[1], state)).toContain('ગળતેશ્વર');
    expect(resolveDynamicSelectOptions(schema[3], state)).toContain('વિરમગામ');

    // Changing district clears invalid taluka WITHOUT touching birth_district/birth_taluka
    state = applyCascadingFieldChange(schema, state, 'district', 'આણંદ');
    expect(state.district).toBe('આણંદ');
    expect(state.taluka).toBe('');
    expect(state.birth_district).toBe('અમદાવાદ');
    expect(state.birth_taluka).toBe('વિરમગામ');

    // Clearing birth_district clears birth_taluka only
    state = applyCascadingFieldChange(schema, state, 'birth_district', '');
    expect(state.birth_taluka).toBe('');
  });
});
