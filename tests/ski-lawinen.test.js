// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { PROBLEMS, PRE_CHECKS, toggleId, preCount, problemsOf } from '../src/lib/skivorschlaege/lawinen.js';

describe('ski avalanche parts', () => {
  it('has five problems and six points, each with a unique id', () => {
    expect(PROBLEMS.length).toBe(5);
    expect(PRE_CHECKS.length).toBe(6);
    expect(new Set(PROBLEMS.map((p) => p.id)).size).toBe(5);
    expect(new Set(PRE_CHECKS.map((p) => p.id)).size).toBe(6);
  });

  it('toggles an id, keeps the catalogue order and drops unknown ids', () => {
    let l = toggleId([], 'wet', PROBLEMS);
    l = toggleId(l, 'new', PROBLEMS);
    expect(l).toEqual(['new', 'wet']);
    expect(toggleId(l, 'new', PROBLEMS)).toEqual(['wet']);
    expect(toggleId(['x', 'wet'], 'foo', PROBLEMS)).toEqual(['wet']);
    expect(toggleId(undefined, 'old', PROBLEMS)).toEqual(['old']);
  });

  it('counts the ticked points and lists the problems of a plan', () => {
    expect(preCount({})).toEqual({ done: 0, total: 6 });
    expect(preCount({ pre: ['bulletin', 'map', 'zzz'] })).toEqual({ done: 2, total: 6 });
    expect(problemsOf({ problems: ['glide', 'new'] }).map((p) => p.id)).toEqual(['new', 'glide']);
    expect(problemsOf(undefined)).toEqual([]);
  });

  it('does not rate: no tip says safe or go', () => {
    for (const p of PROBLEMS) expect(p.tip).not.toMatch(/\bsafe\b|\bgo\b|green/i);
  });
});
