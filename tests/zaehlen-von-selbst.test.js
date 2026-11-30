// Bereich: Auswerten und Analyse
// «Zählen von selbst» (Noah 30.11.2026 «1a 2a 3b 4a 5a»): the doubts are only the very short and the very long workouts, the rest counts by itself,
// the older days wait for one button. Fictional workouts only.
import { describe, it, expect } from 'vitest';
import { doubtOf, DOUBT_SHORT, DOUBT_LONG, suggestions } from '../src/lib/flow/fitbittraining.js';
import { pending } from '../src/lib/flow/fitbitauto.js';

const TODAY = '2026-11-30';
const acts = [{ id: 'bike', name: 'Cycling outdoors', ring: 'move', icon: 'bike', order: 0, goals: [] }];
const ride = (date, min, extra = {}) => ({ date, exercises: [{ type: 'OUTDOOR_BIKE', name: 'Radfahren im Freien', start: '10:00', end: '11:00', min, hr: 78, ...extra }] });
const data = (health, extra = {}) => ({ health, acts, log: [], activities: [], handled: [], saved: {}, from: '2026-11-23', ...extra });

describe('what is a doubt', () => {
  it('only under 10 and over 180 minutes; pulse is no reason', () => {
    expect([DOUBT_SHORT, DOUBT_LONG]).toEqual([10, 180]);
    expect(doubtOf({ min: 9 })).toBe('short');
    expect(doubtOf({ min: 10 })).toBe(null);
    expect(doubtOf({ min: 180 })).toBe(null);
    expect(doubtOf({ min: 181 })).toBe('long');
    const p = pending(data([ride('2026-11-28', 17, { hr: 78 })]), TODAY); // a ride with a low pulse is no doubt
    expect(p.auto.length).toBe(1);
    expect(p.ask.length).toBe(0);
  });
});

describe('what is asked', () => {
  it('doubts of any age, then the clear ones from before the first day', () => {
    const health = [ride('2026-11-29', 6), ride('2026-11-20', 240), ride('2026-11-10', 60), ride('2026-11-27', 45)];
    const p = pending(data(health), TODAY);
    expect(p.auto.map((s) => s.day)).toEqual(['2026-11-27']);
    expect(p.doubts.map((s) => `${s.day} ${s.min}`)).toEqual(['2026-11-29 6', '2026-11-20 240']);
    expect(p.older.map((s) => s.day)).toEqual(['2026-11-10']);
    expect(p.ask.length).toBe(3);
  });
  it('the details of the watch reach the open row', () => {
    const [s] = suggestions({ ...data([ride('2026-11-29', 6, { kcal: 31, steps: 12, km: 0.5 })]), today: TODAY });
    expect(s).toMatchObject({ end: '11:00', kcal: 31, steps: 12, km: 0.5, hr: 78 });
  });
  it('without a first day yet, the last 7 days count by themselves', () => {
    const p = pending(data([ride('2026-11-20', 60), ride('2026-11-25', 60)], { from: null }), TODAY);
    expect(p.auto.map((s) => s.day)).toEqual(['2026-11-25']);
    expect(p.older.map((s) => s.day)).toEqual(['2026-11-20']);
  });
});
