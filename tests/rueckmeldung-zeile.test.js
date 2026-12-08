// Bereich: Heute
// «Eine ruhige Rückmeldung pro Ereignis» (Noah «1a 2a» 07.12.2026): src/lib/rueckmeldung/ (rang.js, zeile.js). Fictional data only.
import { describe, it, expect } from 'vitest';
import { RANG, rangOf, waehle } from '../src/lib/rueckmeldung/rang.js';
import { entryOfRow, zeileFuerRow, zeileFuer } from '../src/lib/rueckmeldung/zeile.js';
import { actFacts } from '../src/lib/flow/satz.js';

const add = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const TODAY = '2026-12-07';
const gym = { id: 'gym', name: 'Gym' };
const bike = { id: 'bike', name: 'Velo' };
const nameOf = (a) => a.name;
const tick = (actId, day, extra = {}) => ({ id: `e-${actId}-${day}`, actId, day, n: 1, at: `${day}T08:00:00.000Z`, ...extra });

describe('Rangfolge: genau eine Zeile, die stärkste', () => {
  it('has the order from the star down to the comparison', () => {
    expect(RANG[0]).toBe('stern');
    expect(rangOf('wochenziel')).toBeLessThan(rangOf('serie'));
    expect(rangOf('serie')).toBeLessThan(rangOf('erstes'));
    expect(rangOf('haeufig')).toBeLessThan(rangOf('vergleich'));
    expect(rangOf('unbekannt')).toBe(RANG.length);
  });
  it('picks the strongest kind and leaves out empty texts', () => {
    expect(waehle([{ kind: 'haeufig', text: 'a' }, { kind: 'serie', text: 'b' }, { kind: 'stern', text: ' ' }])?.text).toBe('b');
    expect(waehle([])).toBeNull();
    expect(waehle([{ kind: 'serie', text: '' }])).toBeNull();
  });
  it('keeps the first offer at the same strength', () => {
    expect(waehle([{ kind: 'serie', text: 'erste' }, { kind: 'serie', text: 'zweite' }])?.text).toBe('erste');
  });
});

describe('Zeile für eine Aktivität', () => {
  it('finds the tick of each kind of row', () => {
    const log = [tick('gym', TODAY, { id: 'fl-hand' }), tick('bike', TODAY, { id: 'fl-strava-777', via: 'strava', stravaId: '777' }), tick('gym', TODAY, { id: 'fl-fbl-2026-12-07-0630', via: 'fitbit' })];
    expect(entryOfRow({ fromTick: true, id: 'fl-hand', day: TODAY }, log)?.id).toBe('fl-hand');
    expect(entryOfRow({ id: 777, day: TODAY }, log)?.id).toBe('fl-strava-777');
    expect(entryOfRow({ fromWatch: true, day: TODAY, time: '06:30' }, log)?.id).toBe('fl-fbl-2026-12-07-0630');
    expect(entryOfRow({ id: 5, day: TODAY }, log)).toBeNull();
    expect(entryOfRow(null, log)).toBeNull();
  });
  it('says the same line for a ride Strava counted by itself as for a tick by hand', () => {
    const log = [-6, -3, 0].map((n) => tick('bike', add(TODAY, n))).map((e, i) => (i === 2 ? { ...e, id: 'fl-strava-9', via: 'strava', stravaId: '9' } : e));
    const viaStrava = zeileFuerRow({ row: { id: 9, day: TODAY }, log, acts: [bike], nameOf });
    const byHand = zeileFuerRow({ row: { fromTick: true, id: 'fl-strava-9', day: TODAY }, log, acts: [bike], nameOf });
    expect(viaStrava?.text).toContain('Velo');
    expect(viaStrava).toEqual(byHand);
  });
  it('names a series before how often this week', () => {
    const log = [-3, -2, -1, 0].map((n) => tick('gym', add(TODAY, n)));
    const z = zeileFuerRow({ row: { fromTick: true, id: `e-gym-${TODAY}`, day: TODAY }, log, acts: [gym], nameOf });
    expect(z?.kind).toBe('serie');
  });
  it('says nothing when nothing was counted for the row, or the sport is gone', () => {
    expect(zeileFuerRow({ row: { id: 4, day: TODAY }, log: [], acts: [bike], nameOf })).toBeNull();
    expect(zeileFuerRow({ row: { fromTick: true, id: 'x', day: TODAY }, log: [tick('gym', TODAY, { id: 'x' })], acts: [], nameOf })).toBeNull();
  });
  it('gives the line of the facts directly (the message after a tick)', () => {
    const log = [tick('gym', TODAY)];
    const f = actFacts({ act: gym, acts: [gym], log, entry: log[0] });
    expect(zeileFuer(f, 'Gym', nameOf)?.kind).toBe('erstes');
  });
});
