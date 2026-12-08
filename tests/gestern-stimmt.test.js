// Bereich: Heute
// «Gestern stimmt» (Noah 30.11.2026 «1-4a»): only sport counts in the minutes, a strong day is never called quiet, the outdoor card says what
// does not count, the zone 2 value says why it is empty, and «Nur abhaken» adds no minutes. Fictional days only.
import { describe, it, expect } from 'vitest';
import { perDay, numbers, tip, outdoorYesterday, gestern } from '../src/lib/home/gestern.js';
import { einheiten } from '../src/lib/flow/einheiten.js';
import { ONLY, usualFor, usualMap, withUsual, standardOnly } from '../src/lib/flow/usualmin.js';
import { unitMinByDay } from '../src/lib/flow/msdata.js';
import { startOutdoor } from '../src/lib/outdoor.js';

const Y = '2026-11-28';
const TODAY = '2026-11-29';
const unit = (min, extra = {}) => ({ id: `u${Math.random()}`, day: Y, min, minQuelle: 'gemessen', ring: 'move', sport: 'gym', actId: 'gym', quelle: 'hand', ...extra });
const rest = (min, extra = {}) => unit(min, { ring: 'rest', sport: 'sauna', actId: 'sauna', ...extra });

describe('only sport counts', () => {
  it('leaves rest, mind and the ride to work out of the minutes of a day', () => {
    const by = perDay([unit(30), unit(25, { sport: 'run' }), rest(30), unit(60, { ring: 'mind', sport: 'meditation', minQuelle: 'ca.' }), unit(40, { quelle: 'weg', sport: 'bike' })]);
    expect(by.get(Y)).toEqual({ min: 55, ca: 0, n: 2 });
  });

  it('gives the minutes of the sport in what was done (the numbers no longer carry the active minutes, Noah 08.12.2026 «A»)', () => {
    const units = [unit(30), unit(25, { sport: 'run' }), unit(60, { sport: 'bike', minQuelle: 'ca.' }), rest(30), rest(60, { sport: 'cold', minQuelle: 'ca.' })];
    const g = gestern({ today: TODAY, units, nameOf: (u) => u.sport });
    expect(g.numbers.map((n) => n.key)).toEqual(['sleep', 'zone2', 'azm']);
    expect(g.groups.sport).toMatchObject({ min: 115, ca: 60 });
    expect(g.groups.rest.min).toBe(90); // its own row, not in the minutes of the sport
  });

  it('counts the same hours in movement for the milestones', () => {
    const m = unitMinByDay([unit(30), rest(30), unit(60, { quelle: 'weg' })]);
    expect(m.get(Y)).toBe(30);
  });
});

describe('the tip', () => {
  const none = { yday: Y, units: [], body: null, outdoorDone: false, level: 'normal' };
  it('says quiet only when nothing moved', () => {
    expect(tip(none)).toBe('move');
    expect(tip({ ...none, units: [unit(120)] })).toBe('outside');
    expect(tip({ ...none, units: [unit(120)], outdoorDone: true })).toBe('steady');
    expect(tip({ ...none, units: [unit(120)], outdoorDone: null })).toBe('steady');
  });
  it('does not call a sauna day a moving day', () => {
    expect(tip({ ...none, units: [rest(60)] })).toBe('move');
  });
  it('follows the same rule without a level of the day', () => {
    expect(tip({ yday: Y, units: [unit(90)], body: null, outdoorDone: false, level: null })).toBe('outside');
    expect(tip({ yday: Y, units: [], body: null, outdoorDone: false, level: null })).toBe('move');
  });
});

describe('the outdoor card', () => {
  const rec = { ...startOutdoor({ today: '2026-11-22', until: '2026-12-31', goalMin: 90 }) };
  it('names outdoor sports ticked without a duration, because they do not count', () => {
    const units = [unit(60, { sport: 'bike', minQuelle: 'ca.' }), unit(60, { sport: 'gym', minQuelle: 'ca.' }), unit(25, { sport: 'spin', minQuelle: 'ca.' })];
    const o = outdoorYesterday({ yday: Y, outdoor: rec, activities: [], health: [], units, nameOf: (u) => ({ bike: 'Velo draussen', gym: 'Gym', spin: 'Indoor-Velo' })[u.sport] });
    expect(o).toMatchObject({ min: 0, done: false, unmeasured: ['Velo draussen'] });
  });
  it('says nothing when the day is done or the minutes are measured', () => {
    const measured = outdoorYesterday({ yday: Y, outdoor: rec, activities: [], health: [], units: [unit(60, { sport: 'bike' })], nameOf: () => 'Velo draussen' });
    expect(measured.unmeasured).toEqual([]);
    const done = outdoorYesterday({ yday: Y, outdoor: { ...rec, hand: { [Y]: [90] } }, activities: [], health: [], units: [unit(60, { sport: 'bike', minQuelle: 'ca.' })], nameOf: () => 'Velo draussen' });
    expect(done).toMatchObject({ done: true, unmeasured: [] });
  });
});

describe('zone 2 says why it is empty', () => {
  it('names the missing pulse or the missing zones', () => {
    const withBounds = numbers({ yday: Y, units: [], activities: [], health: [], bounds: [120, 140, 155, 170] });
    expect(withBounds[1]).toMatchObject({ key: 'zone2', value: null, why: 'pulse' });
    const without = numbers({ yday: Y, units: [], activities: [], health: [], bounds: null });
    expect(without[1].why).toBe('zones');
  });
});

describe('«Nur abhaken»', () => {
  const acts = [
    { id: 'cold', name: 'Kaltwasser', ring: 'rest', perTap: 1 },
    { id: 'gym', name: 'Gym', ring: 'move', perTap: 1 },
    { id: 'sauna', name: 'Sauna', ring: 'rest', perTap: 1 },
  ];
  const log = [
    { id: 'a', actId: 'cold', day: Y },
    { id: 'b', actId: 'gym', day: Y },
    { id: 'c', actId: 'sauna', day: Y },
  ];
  it('is the standard of cold water: the tick counts, no minutes are assumed', () => {
    expect(standardOnly({ id: 'cold', name: 'Kaltwasser' })).toBe(true);
    expect(standardOnly({ id: 'act-x', name: 'Eisbad' })).toBe(true);
    expect(standardOnly({ id: 'sauna', name: 'Sauna' })).toBe(false);
    const units = einheiten({ log, acts });
    const cold = units.find((u) => u.id === 'a');
    expect(cold).toMatchObject({ min: null, minQuelle: null });
    expect(units.find((u) => u.id === 'b')).toMatchObject({ min: 60, minQuelle: 'ca.' });
    expect(units.find((u) => u.id === 'c')).toMatchObject({ min: 12, minQuelle: 'ca.' });
  });
  it('can be chosen for any sport and switched off again', () => {
    const only = withUsual({}, 'gym', ONLY);
    expect(only).toEqual({ gym: ONLY });
    expect(usualMap(only)).toEqual({ gym: ONLY });
    expect(usualFor(only, 'gym')).toMatchObject({ min: 0, only: true, own: true });
    expect(einheiten({ log, acts, usual: only }).find((u) => u.id === 'b')).toMatchObject({ min: null, minQuelle: null });
    // a number takes the sport back, also cold water
    const back = withUsual(only, 'gym', 45);
    expect(einheiten({ log, acts, usual: back }).find((u) => u.id === 'b')).toMatchObject({ min: 45, minQuelle: 'ca.' });
    expect(einheiten({ log, acts, usual: { cold: 15 } }).find((u) => u.id === 'a')).toMatchObject({ min: 15, minQuelle: 'ca.' });
  });
  it('still counts minutes that were entered or measured', () => {
    const units = einheiten({ log: [{ id: 'a', actId: 'cold', day: Y, min: 3 }], acts });
    expect(units[0]).toMatchObject({ min: 3, minQuelle: 'gemessen' });
  });
});
