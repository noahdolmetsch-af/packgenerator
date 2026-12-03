// Bereich: Training, Woche und Challenge
// «Erledigt» in Training › Woche (Noah 01.12.2026 «a und alles andere prüfen»): a session ticked by hand counts its planned minutes,
// also when a short activity of its day was matched to it; nothing is counted twice. Fictional data only.
import { describe, it, expect } from 'vitest';
import { weekNumbers, handSecs } from '../src/lib/training.js';
import { weekRows, sumOf } from '../src/lib/training/meinplan.js';

const MON = '2026-11-30';
const tp = (id, day, mins, o = {}) => ({ id, day, kind: 'bike', name: 'Test', mins, zone: 2, src: 'tp', ...o });
const act = (id, day, mins, o = {}) => ({ id, day, time: '12:00', kind: 'bike', type: 'VirtualRide', movingS: mins * 60, ...o });

describe('handSecs', () => {
  it('a ticked session without an activity counts its planned minutes', () => {
    const s = tp('a', '2026-11-30', 64, { done: true });
    expect(handSecs(s, [], [s])).toBe(64 * 60);
  });
  it('a ticked session with a short activity counts the rest only', () => {
    const s = tp('a', '2026-12-01', 79, { done: true });
    expect(handSecs(s, [act('x', '2026-12-01', 6)], [s])).toBe(73 * 60);
  });
  it('a ticked session with a longer activity adds nothing; a session not ticked adds nothing', () => {
    const s = tp('a', '2026-12-01', 60, { done: true });
    expect(handSecs(s, [act('x', '2026-12-01', 90)], [s])).toBe(0);
    expect(handSecs(tp('b', '2026-12-01', 60), [], [])).toBe(0);
  });
});

describe('weekNumbers with ticked sessions', () => {
  it('Noah case: 64 min and 79 min ticked, one 6 min ride on the second day → 2:23 h done', () => {
    const plan = [tp('a', '2026-11-30', 64, { done: true }), tp('b', '2026-12-01', 79, { done: true }), tp('c', '2026-12-03', 250)];
    const n = weekNumbers([act('x', '2026-12-01', 6)], plan, MON, [115, 135, 150, 165]);
    expect(n.secs).toBe((64 + 79) * 60);
    expect(n.unknown).toBe((64 + 79) * 60); // no heart rate zones: it all lands in «unknown», so the bars add up to the total
    expect(n.planned).toBe(64 + 79 + 250);
  });
  it('a ticked session of another week does not count', () => {
    const plan = [tp('a', '2026-12-08', 60, { done: true })];
    expect(weekNumbers([], plan, MON, [115, 135, 150, 165]).secs).toBe(0);
  });
  it('Meine Woche counts the same minutes as the card', () => {
    const plan = [tp('b', '2026-12-01', 79, { done: true })];
    const acts = [act('x', '2026-12-01', 6)];
    const rows = weekRows({ stored: null, log: { weeks: {} }, sessions: plan, planner: plan, acts }, MON, '2026-12-01');
    expect(sumOf(rows).doneMins).toBe(79);
  });
});

import { joinAllDay } from '../src/lib/training/zeitplan.js';
describe('joinAllDay', () => {
  const d = (day, ...rows) => ({ day, rows });
  const free = { title: 'Free', allDay: true };
  it('an all-day entry on three days in a row stands once, on the first day, with the span', () => {
    const out = joinAllDay([d('2026-12-03'), d('2026-12-04', free), d('2026-12-05', free), d('2026-12-06', free)], (a, b) => `${a.slice(8)}–${b.slice(8)}`);
    expect(out.map((x) => x.rows.map((r) => r.title))).toEqual([[], ['Free · 04–06'], [], []]);
  });
  it('a gap, a timed entry or another title stays as it is', () => {
    const timed = { title: 'Free', allDay: false, time: '10:00' };
    const out = joinAllDay([d('a', free), d('b'), d('c', free), d('d', timed), d('e', timed)], () => 'x');
    expect(out.map((x) => x.rows.length)).toEqual([1, 0, 1, 1, 1]);
    expect(out[0].rows[0].title).toBe('Free');
  });
});
