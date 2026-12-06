// Bereich: Heute
import { describe, it, expect } from 'vitest';
import { foldKeys, trimEntries } from '../src/lib/nav/uimem.js';

describe('foldKeys: a key per fold, from its title and its order', () => {
  it('numbers folds with the same title in the order they stand', () => {
    expect(foldKeys(['More', 'More', 'Other'])).toEqual(['More#0', 'More#1', 'Other#0']);
  });
  it('ignores spaces and cuts a long title', () => {
    expect(foldKeys(['  Small   apps \n  here '])).toEqual(['Small apps here#0']);
    expect(foldKeys(['x'.repeat(100)])[0]).toBe(`${'x'.repeat(40)}#0`);
  });
  it('an empty list gives an empty list', () => {
    expect(foldKeys([])).toEqual([]);
  });
});

describe('trimEntries: keeps the newest', () => {
  it('leaves a short object alone', () => {
    expect(trimEntries({ a: 1, b: 2 }, 5)).toEqual({ a: 1, b: 2 });
  });
  it('drops the oldest entries first', () => {
    expect(Object.keys(trimEntries({ a: 1, b: 2, c: 3, d: 4 }, 2))).toEqual(['c', 'd']);
  });
});
