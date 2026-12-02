// Bereich: Auswerten und Analyse
// «Standarddauer angleichen» (Noah 30.11.2026 «a»): Auswerten estimates a tick without a measured time with the SAME standard
// as the list «Übliche Dauer»: found by the name of the activity, also for a self-made sport. Fictional days only.
import { describe, it, expect } from 'vitest';
import { einheiten, summe } from '../src/lib/flow/einheiten.js';
import { usualFor } from '../src/lib/flow/usualmin.js';

const acts = [
  { id: 'a-1', name: 'Eishockey', ring: 'move' },
  { id: 'a-2', name: 'Rennen indoor', ring: 'move' },
  { id: 'a-3', name: 'Skitour', ring: 'move' },
];
const tick = (id, actId, day = '2026-11-20') => ({ id, actId, day, at: `${day}T10:00:00.000Z`, via: 'hand' });

describe('the standard by name', () => {
  it('counts a self-made sport with the standard of its name, like the list', () => {
    const units = einheiten({ log: [tick('t1', 'a-1'), tick('t2', 'a-2'), tick('t3', 'a-3')], acts, usual: {} });
    const min = Object.fromEntries(units.map((u) => [u.actId, u.min]));
    expect(min).toEqual({ 'a-1': 120, 'a-2': 20, 'a-3': 60 });
    for (const a of acts) expect(units.find((u) => u.actId === a.id).min).toBe(usualFor({}, a.id, a).min);
    expect(units.every((u) => u.minQuelle === 'ca.')).toBe(true);
  });

  it('keeps an own value over the standard, and a measured time over both', () => {
    const own = einheiten({ log: [tick('t1', 'a-1')], acts, usual: { 'a-1': 90 } });
    expect(own[0].min).toBe(90);
    const measured = einheiten({ log: [{ ...tick('t1', 'a-1'), min: 75 }], acts, usual: {} });
    expect(measured[0]).toMatchObject({ min: 75, minQuelle: 'gemessen' });
  });

  it('counts a Strava ride without time of a sport with a standard the same way', () => {
    const act = [{ id: 'a-2', name: 'Rennen indoor', ring: 'move' }];
    const u = einheiten({ log: [], activities: [{ id: 5, day: '2026-11-20', start: '2026-11-20T08:00:00Z', type: 'Run', trainer: true, name: 'Lauf' }], acts: act, usual: {}, map: { Run: 'a-2' } });
    expect(u.length).toBe(1);
    expect(summe(u).n).toBe(1);
  });
});
