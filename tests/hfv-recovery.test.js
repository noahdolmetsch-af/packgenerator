// Bereich: Heute
// «Hinweiszeile auf Heute» (Noah 29.11.2026 «1b 2b 3b 4a 5a»): sleep or HFV far under your own usual, and the order of all hints. Fictional data.
import { describe, it, expect } from 'vitest';
import { recoveryHint, cleanRecovery, SLEEP_UNDER_MIN } from '../src/lib/home/recovery.js';
import { bodyHints, bodyHint, KINDS } from '../src/lib/home/bodyhints.js';
import { addDays } from '../src/lib/health.js';

const T = '2026-11-20';
/** A year before today: sleep 6 h 30 to 7 h 45, HFV 55 to 74; today as given. */
const year = (today) => [
  ...Array.from({ length: 365 }, (_, i) => ({ date: addDays(T, -(i + 1)), sleep: { asleepMin: 390 + (i % 6) * 15 }, hrvMs: 55 + ((i * 7) % 20) })),
  { date: T, ...today },
];

describe('recoveryHint', () => {
  it('says nothing on a usual night', () => {
    expect(recoveryHint({ health: year({ sleep: { asleepMin: 420 }, hrvMs: 64 }), today: T })).toBeNull();
  });
  it('names a short night against the usual, in minutes', () => {
    const h = recoveryHint({ health: year({ sleep: { asleepMin: 300 }, hrvMs: 64 }), today: T });
    expect(h).toMatchObject({ kind: 'recovery', hrv: null, sleep: { min: 300 } });
    expect(h.sleep.diff).toBeGreaterThanOrEqual(SLEEP_UNDER_MIN);
    expect(h.sleep.usual).toBeGreaterThan(h.sleep.min);
  });
  it('names a low HFV, and both together', () => {
    expect(recoveryHint({ health: year({ sleep: { asleepMin: 420 }, hrvMs: 40 }), today: T })).toMatchObject({ sleep: null, hrv: { v: 40 } });
    expect(recoveryHint({ health: year({ sleep: { asleepMin: 300 }, hrvMs: 40 }), today: T })).toMatchObject({ sleep: { min: 300 }, hrv: { v: 40 } });
  });
  it('a night only a little short is not a hint; no day, no usual range and the switch are respected', () => {
    expect(recoveryHint({ health: year({ sleep: { asleepMin: 380 }, hrvMs: 64 }), today: T })).toBeNull();
    expect(recoveryHint({ health: year({ sleep: { asleepMin: 300 } }).slice(0, -1), today: T })).toBeNull();
    expect(recoveryHint({ health: year({ sleep: { asleepMin: 300 } }).slice(-20), today: T })).toBeNull();
    expect(recoveryHint({ health: year({ sleep: { asleepMin: 300 } }), today: T, settings: { on: false } })).toBeNull();
    expect(cleanRecovery(undefined)).toEqual({ on: true });
  });
});

describe('the hints of the day in their order', () => {
  const rec = { kind: 'recovery', sleep: { min: 300, usual: 420, diff: 120 }, hrv: null };
  const hfv = { kind: 'hfv', v: 96, via: 'min', min: 80, usual: 64, share: 97 };
  it('has seven kinds, what could hurt first, then the best, then the high HFV, and «hart» (the words of the week, 23.12.2026) last', () => {
    expect(KINDS).toEqual(['recovery', 'pulse', 'best', 'hfv', 'load', 'light', 'hard']);
  });
  it('lists recovery before a high HFV, and the first is the line', () => {
    const list = bodyHints({ health: [], today: T, recovery: rec, hfv });
    expect(list.map((h) => h.kind)).toEqual(['recovery', 'hfv']);
    expect(bodyHint({ health: [], today: T, recovery: rec, hfv }).kind).toBe('recovery');
  });
  it('«Not today» takes one away for the day, the next one steps forward', () => {
    expect(bodyHints({ health: [], today: T, recovery: rec, hfv, no: { recovery: T } }).map((h) => h.kind)).toEqual(['hfv']);
    expect(bodyHints({ health: [], today: T, recovery: rec, hfv, no: { recovery: addDays(T, -1) } })).toHaveLength(2);
    expect(bodyHints({ health: [], today: T })).toEqual([]);
  });
});
