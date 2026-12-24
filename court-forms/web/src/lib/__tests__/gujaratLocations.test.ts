import { describe, expect, it } from 'vitest';
import {
  GUJARAT_DISTRICTS,
  applyCascadingFieldChange,
  findDistrictByTaluka,
  findDistrictEntry,
  findTalukaEntry,
  resolveDynamicSelectOptions,
  resolveEffectiveCascadingFields,
} from '../gujaratLocations';

describe('gujaratLocations', () => {
  it('contains all 34 Gujarat districts including Vav-Tharad and all 17 Sept 2025 new talukas cleanly', () => {
    expect(GUJARAT_DISTRICTS.length).toBe(34);
    expect(GUJARAT_DISTRICTS.reduce((sum, d) => sum + d.talukas.length, 0)).toBe(309);

    const kheda = findDistrictEntry('ખેડા');
    expect(kheda?.en).toBe('Kheda');
    expect(findTalukaEntry(kheda, 'ગળતેશ્વર')?.en).toBe('Galteshwar');
    expect(findTalukaEntry(kheda, 'ફાગવેલ')?.en).toBe('Fagvel');

    const vavTharad = findDistrictEntry('વાવ-થરાદ');
    expect(vavTharad?.en).toBe('Vav-Tharad');
    expect(vavTharad?.talukas.some((t) => t.gu === 'ધરણીધર')).toBe(true);
    expect(vavTharad?.talukas.some((t) => t.gu === 'દિયોદર')).toBe(true);

    // Verify fixed duplicates & typos
    expect(findDistrictEntry('ભાવનગર')?.talukas.some((t) => t.gu === 'બોટાદ')).toBe(false);
    expect(findDistrictEntry('બનાસકાંઠા')?.talukas.some((t) => t.gu === 'દિયોદર')).toBe(false);
    expect(findDistrictEntry('આણંદ')?.talukas.some((t) => t.gu === 'રસ')).toBe(false);
    const surat = findDistrictEntry('સુરત')!;
    expect(surat.talukas.some((t) => t.gu === 'ઓલપાડ')).toBe(true);
    expect(surat.talukas.some((t) => t.gu === 'ઓલપાડા')).toBe(false);
    expect(surat.talukas.some((t) => t.gu === 'અબ્રામા')).toBe(false);
    expect(surat.talukas.some((t) => t.gu === 'અંબિકા')).toBe(true);
    expect(surat.talukas.some((t) => t.gu === 'અરેઠ')).toBe(true);

    // Verify newly added Sept 2025 talukas
    expect(findDistrictEntry('અરવલ્લી')?.talukas.some((t) => t.gu === 'સાથંબા')).toBe(true);
    expect(findDistrictEntry('દાહોદ')?.talukas.some((t) => t.gu === 'સુખસર')).toBe(true);
    expect(findDistrictEntry('દાહોદ')?.talukas.some((t) => t.gu === 'ગુરુ ગોવિંદ લીમડી')).toBe(true);
    expect(findDistrictEntry('નર્મદા')?.talukas.some((t) => t.gu === 'ચીકડા')).toBe(true);
    expect(findDistrictEntry('વલસાડ')?.talukas.some((t) => t.gu === 'નાનાપોંઢા')).toBe(true);

    expect(findDistrictEntry('જૂનાગઢ')?.en).toBe('Junagadh');
    expect(findDistrictEntry('ભરૂચ')?.en).toBe('Bharuch');
    expect(findDistrictByTaluka('વિસનગર')?.gu).toBe('મહેસાણા');
  });

  it('auto-pairs plain text district/taluka fields and filters strictly to selected district', () => {
    const plain = [
      { id: 'district', type: 'text' },
      { id: 'taluka', type: 'text' },
    ];
    const resolved = resolveEffectiveCascadingFields(plain);
    expect(resolved[0].optionsSource).toBe('gujarat_districts');
    expect(resolved[1].optionsSource).toBe('gujarat_talukas');
    expect(resolved[1].dependsOn).toBe('district');

    const suratTalukas = resolveDynamicSelectOptions(resolved[1], { district: 'સુરત' });
    expect(suratTalukas).toContain('ઓલપાડ');
    expect(suratTalukas).toContain('કામરેજ');
    expect(suratTalukas).toContain('બારડોલી');
    expect(suratTalukas).not.toContain('ગળતેશ્વર');
    expect(suratTalukas).not.toContain('નડીયાદ શહેર');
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
