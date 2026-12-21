import { describe, it, expect } from 'vitest';
import { 
  GEAR_DATABASE, 
  RUNE_DATABASE, 
  CHARACTER_DATABASE, 
  SKIN_DATABASE, 
  WEAPON_SKIN_DATABASE,
  MYSTLING_DATABASE,
  COMMON_ENCHANTS,
  CATEGORY_ENCHANTS
} from './database';
import { getMystlingSkillId } from '../types';
import type { Enchantment } from '../types';

describe('Database SID Integrity', () => {
  it('should have unique SIDs for all Gear items', () => {
    const sids = Object.values(GEAR_DATABASE).map(i => i.sid);
    const uniqueSids = new Set(sids);
    expect(uniqueSids.size).toBe(sids.length);
  });

  it('should have unique SIDs for each Character database (Chars, Skins, Weapon Skins individually)', () => {
    const charSids = Object.values(CHARACTER_DATABASE).map(i => i.sid);
    const skinSids = Object.values(SKIN_DATABASE).map(i => i.sid);
    const weaponSkinSids = Object.values(WEAPON_SKIN_DATABASE).map(i => i.sid);
    
    expect(new Set(charSids).size).toBe(charSids.length);
    expect(new Set(skinSids).size).toBe(skinSids.length);
    expect(new Set(weaponSkinSids).size).toBe(weaponSkinSids.length);
  });

  it('should have unique SIDs for all Rune related items (Runes + Enchants + Twin Uniques)', () => {
    const runeSids = Object.values(RUNE_DATABASE).map(i => i.sid);
    
    const allEnchants: Enchantment[] = [
      ...Object.values(COMMON_ENCHANTS).flat(),
      ...Object.values(CATEGORY_ENCHANTS).flatMap(c => [...c.enhancement, ...c.ability]),
      ...(Object.values(RUNE_DATABASE).map(r => r.uniqueEnchant).filter(Boolean) as Enchantment[]),
      ...(Object.values(RUNE_DATABASE).flatMap(r => r.uniqueEnchants || []))
    ];
    
    // De-duplicate enchants by ID
    const uniqueEnchantsMap = new Map<string, Enchantment>();
    allEnchants.forEach(e => uniqueEnchantsMap.set(e.id, e));
    const distinctEnchants = Array.from(uniqueEnchantsMap.values());
    
    const enchantSids = distinctEnchants.map(e => e.sid);
    
    const allSids = [...runeSids, ...enchantSids];
    const uniqueSids = new Set(allSids);
    
    expect(uniqueSids.size).toBe(allSids.length);
  });

  it('should include the 3 official Twin Blessing Runes', () => {
    expect(RUNE_DATABASE['twin_blessing_bulwark']).toEqual(expect.objectContaining({
      id: 'twin_blessing_bulwark',
      name: 'Twinborn - Bulwark',
      category: 'blessing',
      isTwin: true,
      twinSource1: 'blessing_guardian',
      twinSource2: 'blessing_resilience'
    }));
    expect(RUNE_DATABASE['twin_blessing_lucky_pact']).toEqual(expect.objectContaining({
      id: 'twin_blessing_lucky_pact',
      name: 'Twinborn - Lucky Pact',
      category: 'blessing',
      isTwin: true,
      twinSource1: 'blessing_devil_pact',
      twinSource2: 'blessing_rabbit_foot'
    }));
    expect(RUNE_DATABASE['twin_blessing_fortune_shade']).toEqual(expect.objectContaining({
      id: 'twin_blessing_fortune_shade',
      name: 'Twinborn - Fortune Shade',
      category: 'blessing',
      isTwin: true,
      twinSource1: 'blessing_lucky_shadow',
      twinSource2: 'blessing_intelligence'
    }));
  });

  it('should restrict Twin Blessings to the exact 3 valid pairs and exclude Revive', () => {
    const twinBlessings = Object.values(RUNE_DATABASE).filter(
      r => r.category === 'blessing' && r.isTwin
    );
    expect(twinBlessings).toHaveLength(3);
    expect(twinBlessings.map(r => r.id).sort()).toEqual([
      'twin_blessing_bulwark',
      'twin_blessing_fortune_shade',
      'twin_blessing_lucky_pact',
    ]);
    for (const tb of twinBlessings) {
      expect(tb.twinSource1).not.toBe('blessing_revive');
      expect(tb.twinSource2).not.toBe('blessing_revive');
    }
  });

  it('should have unique SIDs and valid gameIds for all 1.2.0 Mystlings, heroes, skins, and weapon skins', () => {
    const mystlings = Object.values(MYSTLING_DATABASE);
    expect(mystlings.length).toBe(112);
    expect(new Set(mystlings.map(m => m.sid)).size).toBe(mystlings.length);
    expect(new Set(mystlings.map(m => m.gameId)).size).toBe(mystlings.length);

    expect(CHARACTER_DATABASE['gilgamesh']).toBeDefined();
    expect(CHARACTER_DATABASE['enkidu']).toBeDefined();
    expect(SKIN_DATABASE['royal_soiree']?.characterId).toBe('gilgamesh');
    expect(SKIN_DATABASE['emerald_socialite']?.characterId).toBe('enkidu');
    expect(SKIN_DATABASE['galepaw_wanderer']?.characterId).toBe('nyanja');
    expect(SKIN_DATABASE['sugarspell']?.characterId).toBe('rolla');
    expect(WEAPON_SKIN_DATABASE['portal_gun']?.weaponId).toBe('dragoon_weapon');
    expect(WEAPON_SKIN_DATABASE['hungry_candy_dragon']?.weaponId).toBe('griffin_weapon');

    // Verify PetSkillId tier formula against observed 1.2.0 IDs
    expect(getMystlingSkillId(MYSTLING_DATABASE['carrot_bandit'].gameId, 4)).toBe(4250022);
    expect(getMystlingSkillId(MYSTLING_DATABASE['mr_meeseeks'].gameId, 4)).toBe(4350022);
    expect(getMystlingSkillId(MYSTLING_DATABASE['fool'].gameId, 4)).toBe(4450022);
    expect(getMystlingSkillId(MYSTLING_DATABASE['snow_owl'].gameId, 17)).toBe(4230074);
  });

  it('should order Enkidu after Nezha and Rick before Morty', () => {
    const charIds = Object.keys(CHARACTER_DATABASE);
    expect(charIds.indexOf('enkidu')).toBe(charIds.indexOf('nezha') + 1);
    expect(charIds.indexOf('rick')).toBe(charIds.indexOf('morty') - 1);
  });

  it('should include all 7 same-category Twin Etched Runes', () => {
    const twinEtched = Object.values(RUNE_DATABASE).filter(
      r => r.category === 'etched' && r.isTwin
    );
    expect(twinEtched).toHaveLength(7);
    const categories = twinEtched.map(r => r.gameplayCategory).sort();
    expect(categories).toEqual([
      'Circles',
      'Elemental',
      'Main Weapon',
      'Meteors',
      'Plants',
      'Sprites',
      'Sword Strikes',
    ]);
    for (const te of twinEtched) {
      const s1 = RUNE_DATABASE[te.twinSource1!];
      const s2 = RUNE_DATABASE[te.twinSource2!];
      expect(s1.category).toBe('etched');
      expect(s2.category).toBe('etched');
      expect(s1.gameplayCategory).toBe(te.gameplayCategory);
      expect(s2.gameplayCategory).toBe(te.gameplayCategory);
    }
  });
});
