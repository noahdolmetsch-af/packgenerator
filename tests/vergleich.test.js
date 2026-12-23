// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { toggleCompare, rowsShown, MAX_COMPARE } from '../src/lib/vorschlaege/vergleich.js';

describe('Touren vergleichen', () => {
  it('a tour comes in and goes out again with the same tap', () => {
    expect(toggleCompare([], 'a')).toEqual(['a']);
    expect(toggleCompare(['a', 'b'], 'a')).toEqual(['b']);
  });
  it('a fourth tour pushes the oldest one out', () => {
    expect(MAX_COMPARE).toBe(3);
    expect(toggleCompare(['a', 'b', 'c'], 'd')).toEqual(['b', 'c', 'd']);
  });
  it('rows without any value are left out', () => {
    const cols = [{ km: '40 km', up: '+500 m', time: '3 h', travel: null, fresh: null, wish: null }, { km: '50 km', up: '+800 m', time: '4 h', travel: null, fresh: '30 %', wish: null }];
    expect(rowsShown(cols)).toEqual(['km', 'up', 'time', 'fresh']);
  });
});
