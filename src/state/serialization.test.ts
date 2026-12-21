import { describe, it, expect } from 'vitest';
import { exportLoadout, exportV3, importLoadout } from './serialization';
import { initialState } from './loadoutReducer';
import { FEATURED_BUILDS } from '../data/database';
import type { Loadout } from '../types';

describe('Loadout Serialization', () => {
  const mockLoadout: Loadout = {
    ...initialState,
    character: {
      id: 'helix',
      stars: 4,
      activeSkins: [{ id: 'ducklix', stars: 2 }]
    },
    resonances: [
      { id: 'alex', stars: 3, activeSkins: [{ id: 'mallex', stars: 1 }] },
      undefined
    ],
    gear: {
      weapon: { id: 'oracle_weapon', sid: '00', name: 'Oracle Spear', type: 'weapon', set: 'oracle', rarity: 'mythic', isSTier: true, godforgeLevel: 5, activeSkins: [{ id: 'goldwish_cudgel', stars: 1 }] },
      armor: { id: 'oracle_armor', sid: '04', name: 'Oracle Armor', type: 'armor', set: 'oracle', rarity: 'legendary', isSTier: true }
    },
    runes: {
      ...initialState.runes,
      enhancement: [
        { item: { id: 'enhancement_dragonflight', sid: '1c', name: 'Dragonflight', category: 'enhancement', rarity: 'mythic' }, enchantId: 'sword_crit_rate_enh', enchantRarity: 'mythic' },
        {}, {}, {}
      ]
    }
  };

  it('should export a non-empty string', () => {
    const code = exportLoadout(mockLoadout);
    expect(typeof code).toBe('string');
    expect(code.length).toBeGreaterThan(0);
  });

  it('should maintain state integrity through export/import cycle', () => {
    const code = exportLoadout(mockLoadout);
    const imported = importLoadout(code);
    
    // Check core fields
    expect(imported.character.id).toBe(mockLoadout.character.id);
    expect(imported.character.stars).toBe(mockLoadout.character.stars);
    expect(imported.character.activeSkins).toEqual(mockLoadout.character.activeSkins);
    
    // Check Resonances (including skins)
    expect(imported.resonances[0]?.id).toBe(mockLoadout.resonances[0]?.id);
    expect(imported.resonances[0]?.stars).toBe(mockLoadout.resonances[0]?.stars);
    expect(imported.resonances[0]?.activeSkins).toEqual(mockLoadout.resonances[0]?.activeSkins);
    
    expect(imported.gear.weapon?.id).toBe(mockLoadout.gear.weapon?.id);
    expect(imported.gear.weapon?.rarity).toBe(mockLoadout.gear.weapon?.rarity);
    expect(imported.gear.weapon?.godforgeLevel).toBe(5);
    expect(imported.gear.weapon?.activeSkins).toEqual(mockLoadout.gear.weapon?.activeSkins);
    
    expect(imported.runes.enhancement[0].item?.id).toBe(mockLoadout.runes.enhancement[0].item?.id);
    expect(imported.runes.enhancement[0].enchantId).toBe(mockLoadout.runes.enhancement[0].enchantId);
  });

  it('should not include author in export but maintain it as a stub in state', () => {
    const loadoutWithAuthor = { ...mockLoadout, author: 'Pokoko' };
    const code = exportLoadout(loadoutWithAuthor);
    expect(code).not.toContain('BA');
    
    const imported = importLoadout(code);
    expect(imported.author).toBe(''); // Initial state default
  });

  it('should handle legacy versions or invalid codes gracefully', () => {
    // Empty string should return initial state
    expect(importLoadout('')).toEqual(initialState);
    
    // Garbage string should return initial state
    expect(importLoadout('invalid-code')).toEqual(initialState);
  });

  it('should support backwards compatibility for V1 codes', () => {
    const v1Code = "N4IgbiBcCMA0IBMqgHZRABQPYGtdYHIBnAAgFEAbAUxIzDJHgGMoBtEAQwBcAnKgVyKMADLFYBdcfB5sU-ChVhyFUkAHNkAX2n9kIKigAWHFEyoBbA1zbsDx0xasB9IsZ4AHRiGpqDCDjwAnozKiqFStkYmZpYoXE4AZjxYRFyuWEw4Xj5+AcFK8mGFEfpRDrHxCRQcsVgAHtlUvij+QSGFBSpipfYxzslYXGr8AUjwVO4AlkxOAEztCp0UkvAcAEaTFJNcwZCs7Oub24FOAckA7k48HJNo8DkteQtFXQcbWztXtxr3TbltSyWUlCQPga2oRCI3xsIHBVEh3yuVDAkzAVEazVa+RB4W6cIRKDUV3WG0qWEGGP+2I64VUVC4TEMVCQe1sDKZCFOPAuTiwCScVEZWHhlMeAJxxW69MZzIF1AqHAoTiYPG2Xgm02eoLZMs5gsMWBcTECXCZXmufC1tM0NqAA";
    const imported = importLoadout(v1Code);
    
    expect(imported.name).toBe("Pokoko's Ele PvE");
    expect(imported.character.id).toBe('atreus');
    expect(imported.runes.ability[0].item?.id).toBe('ability_arrow_rain');
  });

  it('should support backwards compatibility for Dragoon build', () => {
    const dragoonCode = "N4IgbiBcCMA0IBMqgHZRABQPZYE4AIBbAQxQHIBnfAEV2IHMcV8MwBRfAcQFNiCAjAK4BLADZJ4AYygBtEAAtuo4QA8QsAGywZAXR3xcsuQBd5edQAZte7SFxZRo4pes2Q9ZCADuvAA5Y0SDkEOkYAgH0fYn80eEIAT1NhaVgAM2JRCm5tOQBHQW5jAC8MyPlhCl9uQ1gLPX0QYkJBUULZEG5JM3Cmlrb4VvpuFAQ+ePCAZnV0zOzdBtxhFA8gxFCmcMXl9RAEpJSZrNd4RVFCNtWQhg3T8+MdvfKDjKP5+D5Cc1XO7o-zAe4QxGY0m0xeczc-Bwxgo7SuYRQ4ShWBhD0STzBs1cAF8DIJPMN5KRJNxzih7kEUC1RLAqY5adSGY4GsR+GJhMZ4rI6TSeUzedSGvxWhQKEsVjI+TyGoUutwkJTGVLBdjVUA";
    const imported = importLoadout(dragoonCode);
    
    expect(imported.name).toBe("Poor man's Dragoon PvE Gear build");
    expect(imported.gear.weapon?.id).toBe('dragoon_weapon');
    expect(imported.gear.weapon?.rarity).toBe('mythic');
  });

  it('should handle B4 codes with decoded characters in name', () => {
    const loadout: Loadout = { ...initialState, name: 'Build & Test' };
    const originalCode = exportLoadout(loadout);
    expect(originalCode.startsWith('B4~')).toBe(true);
    
    // Simulating manual modification to decoded format
    const decodedCode = originalCode.replace('BNBuild%20%26%20Test', 'BNBuild & Test');
    const imported = importLoadout(decodedCode);
    
    expect(imported.name).toBe('Build & Test');
    expect(imported.character.id).toBe(initialState.character.id);
  });

  it('should round-trip B4 codes with Mystling, Godforge 6-10, and 1.2.0 heroes/skins/weapon skins', () => {
    const loadout120: Loadout = {
      ...initialState,
      name: 'MI 1.2.0 Test',
      character: {
        id: 'gilgamesh',
        stars: 6,
        activeSkins: [{ id: 'royal_soiree', stars: 3 }]
      },
      resonances: [
        { id: 'enkidu', stars: 5, activeSkins: [{ id: 'emerald_socialite', stars: 2 }] },
        { id: 'rolla', stars: 5, activeSkins: [{ id: 'sugarspell', stars: 1 }] },
      ],
      mystling: { id: 'carrot_bandit', stars: 17 },
      gear: {
        weapon: {
          id: 'dragoon_weapon',
          sid: '0c',
          name: 'Dragoon Crossbow',
          type: 'weapon',
          set: 'dragoon',
          rarity: 'chaotic',
          isSTier: true,
          godforgeLevel: 10,
          activeSkins: [{ id: 'portal_gun', stars: 2 }, { id: 'pumpkin_bolt', stars: 1 }]
        },
        boots: {
          id: 'dragoon_boots',
          sid: '0h',
          name: 'Dragoon Boots',
          type: 'boots',
          set: 'dragoon',
          rarity: 'chaotic',
          isSTier: true,
          godforgeLevel: 8
        }
      },
      runes: {
        ...initialState.runes,
        blessing: [
          {
            item: { id: 'twin_blessing_lucky_pact', sid: '4j', name: 'Twinborn - Lucky Pact', category: 'blessing', rarity: 'mythic', isTwin: true },
            enchantId: 'rabbit_unique',
            enchantRarity: 'mythic',
            enchantId2: 'pact_unique',
            enchantRarity2: 'legendary',
          },
          {
            item: { id: 'blessing_revive', sid: '2y', name: 'Revive', category: 'blessing', rarity: 'mythic' },
            enchantId: 'revive_unique',
            enchantRarity: 'mythic',
          }
        ]
      }
    };

    const code = exportLoadout(loadout120);
    expect(code.startsWith('B4~')).toBe(true);
    expect(code).toContain('~MP03h~');

    const imported = importLoadout(code);
    expect(imported.name).toBe('MI 1.2.0 Test');
    expect(imported.character).toEqual(loadout120.character);
    expect(imported.resonances).toEqual(loadout120.resonances);
    expect(imported.mystling).toEqual({ id: 'carrot_bandit', stars: 17 });
    expect(imported.gear.weapon?.godforgeLevel).toBe(10);
    expect(imported.gear.weapon?.activeSkins).toEqual(loadout120.gear.weapon?.activeSkins);
    expect(imported.gear.boots?.godforgeLevel).toBe(8);
    expect(imported.runes.blessing[0].item?.id).toBe('twin_blessing_lucky_pact');
    expect(imported.runes.blessing[0].enchantId).toBe('rabbit_unique');
    expect(imported.runes.blessing[0].enchantId2).toBe('pact_unique');
    expect(imported.runes.blessing[1].item?.id).toBe('blessing_revive');
  });

  it('should maintain backwards compatibility for B2 and B3 codes', () => {
    // B2 featured builds
    for (const fb of FEATURED_BUILDS) {
      expect(fb.code.startsWith('B2~')).toBe(true);
      const imported = importLoadout(fb.code);
      expect(imported.name.length).toBeGreaterThan(0);
    }

    // B3 legacy export/import
    const b3Code = exportV3(mockLoadout);
    expect(b3Code.startsWith('B3~')).toBe(true);
    const importedB3 = importLoadout(b3Code);
    expect(importedB3.character.id).toBe('helix');
    expect(importedB3.gear.weapon?.godforgeLevel).toBe(5);
    expect(importedB3.mystling).toBeUndefined();
  });
});
