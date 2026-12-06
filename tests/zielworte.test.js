// Bereich: Training, Woche und Challenge
// «Ziele in Worten» (Noah 05.12.2026 «1-5a» 3a, Paket 4): a goal under once a week is said in words, never as «0.2 a week».
import { describe, it, expect } from 'vitest';
import { goalWords } from '../src/lib/flow/zielworte.js';

describe('goalWords', () => {
  it('once a week or more stays «a week»', () => {
    expect(goalWords(1)).toEqual({ kind: 'week', n: 1 });
    expect(goalWords(3)).toEqual({ kind: 'week', n: 3 });
    expect(goalWords(1.5)).toEqual({ kind: 'week', n: 1.5 });
  });
  it('0.5 is every 2 weeks, 0.2 about 1 a month, 0.7 about 3 a month', () => {
    expect(goalWords(0.5)).toEqual({ kind: 'every', n: 2 });
    expect(goalWords(0.2)).toEqual({ kind: 'month', n: 1 });
    expect(goalWords(0.7)).toEqual({ kind: 'month', n: 3 });
  });
  it('nothing for no goal', () => {
    expect(goalWords(0)).toBeNull();
    expect(goalWords(null)).toBeNull();
  });
});
