import { describe, it, expect } from 'vitest';
import { loadoutReducer, initialState } from './loadoutReducer';
import type { LoadoutAction } from './loadoutReducer';
import type { GearItem, RuneItem } from '../types';

describe('loadoutReducer', () => {
  it('should set character id', () => {
    const action: LoadoutAction = { type: 'SET_CHARACTER', payload: 'phoren' };
    const state = loadoutReducer(initialState, action);
    expect(state.character.id).toBe('phoren');
    expect(state.character.activeSkins).toEqual([]);
  });

  it('should set gear in a valid slot', () => {
    const gear: GearItem = { id: 'oracle_weapon', sid: '00', name: 'Oracle Spear', type: 'weapon', set: 'oracle', rarity: 'epic', isSTier: true };
    const action: LoadoutAction = { 
      type: 'SET_GEAR', 
      payload: { slot: 'weapon', item: gear } 
    };
    const state = loadoutReducer(initialState, action);
    expect(state.gear.weapon).toEqual(gear);
  });

  it('should set a rune at a specific index', () => {
    const rune: RuneItem = { id: 'enhancement_dragonflight', sid: '1c', name: 'Dragonflight', category: 'enhancement', rarity: 'rare' };
    const action: LoadoutAction = { 
      type: 'SET_RUNE', 
      payload: { category: 'enhancement', index: 2, item: rune } 
    };
    const state = loadoutReducer(initialState, action);
    expect(state.runes.enhancement[2].item).toEqual(rune);
    expect(state.runes.enhancement[0].item).toBeUndefined();
  });

  it('should cycle godforge level from 0 through 10 and wrap back to 0', () => {
    const gear: GearItem = { id: 'dragoon_weapon', sid: '0c', name: 'Dragoon Crossbow', type: 'weapon', set: 'dragoon', rarity: 'chaotic', isSTier: true, godforgeLevel: 0 };
    let state = loadoutReducer(initialState, { type: 'SET_GEAR', payload: { slot: 'weapon', item: gear } });

    for (let expected = 1; expected <= 10; expected++) {
      state = loadoutReducer(state, { type: 'TOGGLE_GODFORGE', payload: { slot: 'weapon' } });
      expect(state.gear.weapon?.godforgeLevel).toBe(expected);
    }

    state = loadoutReducer(state, { type: 'TOGGLE_GODFORGE', payload: { slot: 'weapon' } });
    expect(state.gear.weapon?.godforgeLevel).toBe(0);
  });

  it('should set, clamp, and clear active mystling', () => {
    let state = loadoutReducer(initialState, { type: 'SET_MYSTLING', payload: { id: 'carrot_bandit', stars: 4 } });
    expect(state.mystling).toEqual({ id: 'carrot_bandit', stars: 4 });

    state = loadoutReducer(state, { type: 'SET_MYSTLING', payload: { id: 'snow_owl', stars: 99 } });
    expect(state.mystling).toEqual({ id: 'snow_owl', stars: 25 });

    state = loadoutReducer(state, { type: 'SET_MYSTLING', payload: undefined });
    expect(state.mystling).toBeUndefined();
  });
});
