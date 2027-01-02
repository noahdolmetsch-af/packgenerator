// Bereich: Heute
// «HFV in den Vordergrund» (Noah 29.11.2026 «1a 3a»): the hint on Heute, its wording and the little line in the banner. Fictional data.
import { describe, it, expect } from 'vitest';
import { cleanHfv, hfvHint, hfvWording, hfvSpark, HFV_DEFAULTS, SHARE_SAY } from '../src/lib/home/hfv.js';
import { bodyHint, noOf, KINDS } from '../src/lib/home/bodyhints.js';
import { addDays } from '../src/lib/health.js';

const T = '2026-11-20';
/** n days up to T: value of day i (0 = today). */
const days = (n, f) => Array.from({ length: n }, (_, i) => ({ date: addDays(T, -i), hrvMs: f(i) }));
/** A wide year, 70 to 129 ms, today the value v (its top tenth starts far over 80). */
const wide = (v) => days(365, (i) => (i === 0 ? v : 70 + ((i * 7) % 60)));
/** A year of an HFV between 55 and 74 (the usual), today the value v. */
const year = (v) => days(365, (i) => (i === 0 ? v : 55 + ((i * 7) % 20)));

describe('the setting', () => {
  it('is on from 80 ms and also the highest 10 %, a wrong value falls back', () => {
    expect(cleanHfv(undefined)).toEqual(HFV_DEFAULTS);
    expect(cleanHfv({ on: false, min: 90, top: false })).toEqual({ on: false, min: 90, top: false, own: true }); // a typed number is your own limit (02.01.2027)
    expect(cleanHfv({ min: 5 }).min).toBe(80);
    expect(cleanHfv({ min: 'x' }).min).toBe(80);
    expect(cleanHfv({ min: 999 }).min).toBe(80);
  });
});

describe('the hint', () => {
  it('speaks from your own limit', () => {
    const h = hfvHint({ health: wide(128), today: T, settings: { min: 80, own: true } });
    expect(h).toMatchObject({ kind: 'hfv', v: 128, via: 'min', min: 80 });
    expect(h.share).toBeGreaterThanOrEqual(SHARE_SAY);
    expect(hfvWording(h)).toBe('share');
  });
  it('without a limit of your own it speaks from the highest 10 % of your year, not from 80 (Noah «1a» 02.01.2027)', () => {
    // a year between 55 and 74, one day of 90 ms: 80 would call it high, the top tenth of this year (about 73) does too; a day of 72 does not pass 73
    expect(hfvHint({ health: year(96), today: T })).toMatchObject({ via: 'top', min: 72 });
    expect(hfvHint({ health: wide(100), today: T })).toBeNull(); // 100 ms is over 80, but not in the top tenth of this year (from about 123)
    expect(hfvHint({ health: wide(100), today: T, settings: { min: 80, own: true } })).toMatchObject({ via: 'min' }); // your own 80 counts as typed
  });
  it('speaks for the highest 10 % of the own year even under the limit', () => {
    const h = hfvHint({ health: year(73.9), today: T });
    expect(h).toMatchObject({ via: 'top' });
    expect(hfvHint({ health: year(73.9), today: T, settings: { top: false } })).toBeNull();
  });
  it('stays quiet for a normal value, for a missing value and when switched off', () => {
    expect(hfvHint({ health: year(66), today: T })).toBeNull();
    expect(hfvHint({ health: year(96).slice(1), today: T })).toBeNull(); // no value of today
    expect(hfvHint({ health: year(96), today: T, settings: { on: false } })).toBeNull();
  });
  it('a changed limit counts', () => {
    expect(hfvHint({ health: year(96), today: T, settings: { min: 100, top: false } })).toBeNull();
    expect(hfvHint({ health: days(5, () => 85), today: T, settings: { min: 80 } })).toMatchObject({ via: 'min', usual: null, share: null });
  });
  it('the wording: share, then usual, then limit', () => {
    expect(hfvWording({ v: 96, share: 97, usual: 68, min: 80 })).toBe('share');
    expect(hfvWording({ v: 96, share: 60, usual: 68, lo: 62, hi: 74, min: 80 })).toBe('usual');
    // inside the usual range it never says «above your usual range» (Noah «4a» 16.12.2026: «üblich» is the range)
    expect(hfvWording({ v: 85, share: 60, usual: 80, lo: 70, hi: 90, min: 80 })).toBe('limit');
    expect(hfvWording({ v: 85, share: null, usual: null, min: 80 })).toBe('limit');
    expect(hfvWording(null)).toBeNull();
  });
});

describe('the hint line of Heute', () => {
  it('the HFV hint is a kind of the hint line and «not today» puts it away for the day', () => {
    const h = hfvHint({ health: year(96), today: T });
    expect(KINDS).toContain('hfv'); // the order of all hints is in hfv-recovery.test.js (Noah «4a»: what could hurt comes first)
    expect(bodyHint({ health: [], today: T, hfv: h }).kind).toBe('hfv');
    expect(bodyHint({ health: [], today: T, hfv: h, no: noOf({ hfv: T }) })).toBeNull();
    expect(bodyHint({ health: [], today: T, hfv: h, no: noOf({ hfv: addDays(T, -1) }) }).kind).toBe('hfv'); // yesterday's «not today» is over
    expect(bodyHint({ health: [], today: T })).toBeNull();
  });
});

describe('the little line in the banner', () => {
  it('the last 14 days, the limit line only when it lies near the values', () => {
    const s = hfvSpark(days(20, (i) => 70 + (i % 4)), T, { min: 80 });
    expect(s.n).toBe(14);
    expect(s.points).toHaveLength(14);
    expect(s.limitY).not.toBeNull();
    expect(hfvSpark(days(20, (i) => 50 + (i % 4)), T, { min: 80 }).limitY).toBeNull();
    // the newest day is on the right edge
    expect(s.last[0]).toBeGreaterThan(s.points[0][0]);
  });
  it('under 3 values nothing is drawn', () => {
    expect(hfvSpark(days(2, () => 70), T)).toBeNull();
    expect(hfvSpark([], T)).toBeNull();
  });
});
