// Bereich: Gipfelbuch und Rückblick
// «Hast du alles gebraucht?» (Noah «1a» 19.12.2026, docs/decisions/alles-gebraucht-frage.md): only an answered debrief teaches the app
// what was used. A debrief without an answer and without a mark is skipped by every count of the «3× nicht gebraucht» family,
// never «everything used». Fictional data.
import { describe, it, expect } from 'vitest';
import { gearKnown, gearState, NEVER_USED_MIN } from '../src/lib/neverused.js';
import { ballast, unusedStreak, history } from '../src/lib/packhints.js';
import { itemUsage, deadWeight } from '../src/lib/insights.js';
import { materialStats, inView, viewSummary } from '../src/lib/gear/material.js';
import { tripsWith } from '../src/lib/dabei/dabei.js';

const items = [
  { id: 'PB', name: 'Power bank', category: 'elec', weightG: 180, ownership: 'owned' },
  { id: 'AW', name: 'Arm warmers', category: 'onbike', weightG: 70, ownership: 'owned' },
];
const on = (...ids) => ids.map((itemId) => ({ itemId, slot: 'seat', qty: 1 }));
const trip = (id, day) => ({ id, title: `Trip ${id}`, startDate: `2026-${day}`, entries: on('PB', 'AW') });
const trips = [trip('a', '09-01'), trip('b', '09-10'), trip('c', '09-20'), trip('d', '10-01'), trip('now', '12-30')];

describe('gearKnown and gearState', () => {
  it('an answer or a mark makes a debrief known; nothing at all does not', () => {
    expect(gearKnown(null)).toBe(false);
    expect(gearKnown({ items: {} })).toBe(false);
    expect(gearKnown({ items: {}, gearAnswer: 'all' })).toBe(true);
    expect(gearKnown({ items: {}, gearAnswer: 'tapped' })).toBe(true);
    expect(gearKnown({ items: { PB: 'broken' } })).toBe(true);
  });
  it('says used, unused, broken or nothing for one item', () => {
    expect(gearState({ items: {} }, 'PB')).toBe(null);
    expect(gearState({ items: {}, gearAnswer: 'all' }, 'PB')).toBe('used');
    expect(gearState({ items: { PB: 'unused' } }, 'PB')).toBe('unused');
    expect(gearState({ items: { PB: 'unused' } }, 'AW')).toBe('used');
    expect(gearState({ items: { AW: 'broken' } }, 'AW')).toBe('broken');
  });
});

describe('a debrief without an answer is skipped, never «used»', () => {
  // a, b, d: the power bank not used; c: saved without any answer about the gear (the old «nothing tapped»)
  const debriefs = [
    { tripId: 'a', status: 'done', items: { PB: 'unused' } },
    { tripId: 'b', status: 'done', items: { PB: 'unused' } },
    { tripId: 'c', status: 'done', items: {} },
    { tripId: 'd', status: 'done', items: { PB: 'unused' } },
  ];
  it('the streak goes on over the unanswered trip, so the ballast card sees 3 times', () => {
    const hist = history(trips.at(-1), trips, debriefs);
    expect(unusedStreak('PB', hist, items[0]).n).toBe(NEVER_USED_MIN);
    expect(ballast(trips.at(-1), items, trips, debriefs).rows.map((r) => r.itemId)).toEqual(['PB']);
  });
  it('the same trip answered «Ja, alles» ends the streak', () => {
    const answered = debriefs.map((d) => (d.tripId === 'c' ? { ...d, gearAnswer: 'all' } : d));
    const hist = history(trips.at(-1), trips, answered);
    expect(unusedStreak('PB', hist, items[0]).n).toBe(1);
    expect(ballast(trips.at(-1), items, trips, answered).rows).toEqual([]);
  });
  it('usage counts the unanswered trip as along and open, neither used nor unused', () => {
    const u = itemUsage(trips, debriefs);
    expect(u.PB).toMatchObject({ taken: 4, used: 0, unused: 3, open: 1 });
    // the arm warmers were along four times: three answered trips say «used», one says nothing
    expect(u.AW).toMatchObject({ taken: 4, used: 3, unused: 0, open: 1 });
    expect(deadWeight(items, u).dead.map((r) => r.item.id)).toEqual(['PB']);
  });
  it('Material: never used, dots and share count only answered trips', () => {
    const s = materialStats(items, trips, debriefs, '2026-12-19');
    expect(s.byId.PB).toMatchObject({ taken: 4, used: 0, unused: 3, open: 1, share: 0 });
    expect(s.byId.PB.dots).toEqual(['unused', 'unused', 'open', 'unused']);
    expect(inView('never', items[0], s.byId.PB, s.n)).toBe(true);
    expect(s.byId.AW.share).toBe(1);
    expect(viewSummary(items, s).usedShare).toBe(50);
  });
  it('only unanswered trips: nothing is «never used», no share', () => {
    const none = trips.slice(0, 4).map((x) => ({ tripId: x.id, status: 'done', items: {} }));
    const s = materialStats(items, trips, none, '2026-12-19');
    expect(s.byId.PB).toMatchObject({ taken: 4, used: 0, unused: 0, open: 4, share: null });
    expect(inView('never', items[0], s.byId.PB, s.n)).toBe(false);
    expect(ballast(trips.at(-1), items, trips, none).rows).toEqual([]);
  });
  it('«Dabei auf Touren» shows no mark for an unanswered trip', () => {
    const r = tripsWith('PB', trips.slice(0, 4), debriefs, '2026-12-19');
    expect(r.map((x) => [x.title, x.state])).toEqual([['Trip d', 'unused'], ['Trip c', null], ['Trip b', 'unused'], ['Trip a', 'unused']]);
  });
});
