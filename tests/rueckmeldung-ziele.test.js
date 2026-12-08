// Bereich: Heute
// «Fast geschafft» und «Ziel erreicht» in der einen Rückmeldung (Noah «3a» 07.12.2026): src/lib/rueckmeldung/ziele.js, zeile.js. Erfundene Daten.
import { describe, it, expect } from 'vitest';
import { nearest, kandidatenAusZielen } from '../src/lib/rueckmeldung/ziele.js';
import { zeileFuerRow } from '../src/lib/rueckmeldung/zeile.js';

const TODAY = '2026-12-08';
const mk = (x) => ({ id: 'x', source: 'weekHours', horizon: 'week', title: { kind: 'weekHours' }, state: 'ok', have: 0, of: 0, unit: 'min', fill: 0, href: '#/flow/week', ...x });
const week = (have, of = 600, state = 'ok') => mk({ id: 'weekhours', have, of, fill: have / of, state });

describe('Fast geschafft', () => {
  it('picks the goal that is nearest to done and leaves out done, far and unknown ones', () => {
    const items = [week(300), mk({ id: 'g2', source: 'weekGoals', have: 9, of: 10, unit: 'km', fill: 0.9 }), mk({ id: 'g3', have: 10, of: 10, fill: 1, state: 'done' }), mk({ id: 'o', source: 'outdoor', have: 55, of: 60, fill: 0.92 })];
    expect(nearest(items)?.id).toBe('g2');
    expect(nearest([week(100)])).toBeNull();
    expect(nearest([])).toBeNull();
  });
  it('a year goal counts only very near the end', () => {
    const y = (fill) => mk({ id: 'y', source: 'year', horizon: 'year', have: fill * 5000, of: 5000, unit: 'km', fill });
    expect(nearest([y(0.9)])).toBeNull();
    expect(nearest([y(0.97)])?.id).toBe('y');
  });
  it('says it only for an activity of today', () => {
    const items = [week(540)];
    expect(kandidatenAusZielen({ row: { day: TODAY, movingS: 3600 }, items, today: TODAY }).map((k) => k.kind)).toEqual(['fast']);
    expect(kandidatenAusZielen({ row: { day: '2026-12-07', movingS: 3600 }, items, today: TODAY })).toEqual([]);
    expect(kandidatenAusZielen({ row: { day: TODAY }, items: [], today: TODAY })).toEqual([]);
  });
  it('names the goal that was reached with this activity, not one reached before', () => {
    const done = week(620, 600, 'done');
    expect(kandidatenAusZielen({ row: { day: TODAY, movingS: 3600 }, items: [done], today: TODAY }).map((k) => k.kind)).toEqual(['wochenziel']);
    expect(kandidatenAusZielen({ row: { day: TODAY, movingS: 600 }, items: [done], today: TODAY })).toEqual([]);
  });
});

describe('Die eine Zeile mit Zielen', () => {
  it('lets the weekly goal win against a series and «Fast geschafft» against how often', () => {
    const acts = [{ id: 'bike', name: 'Velo' }];
    const tick = (n) => ({ id: `e${n}`, actId: 'bike', day: `2026-12-0${8 - n}`, at: `2026-12-0${8 - n}T08:00:00.000Z`, n: 1 });
    const log = [tick(0), tick(1), tick(2)];
    const row = { fromTick: true, id: 'e0', day: TODAY, movingS: 3600 };
    expect(zeileFuerRow({ row, log, acts, nameOf: (a) => a.name })?.kind).toBe('serie');
    expect(zeileFuerRow({ row, log, acts, nameOf: (a) => a.name, items: [week(540)], today: TODAY })?.kind).toBe('serie');
    expect(zeileFuerRow({ row, log, acts, nameOf: (a) => a.name, items: [week(620, 600, 'done')], today: TODAY })?.kind).toBe('wochenziel');
    expect(zeileFuerRow({ row: { fromTick: true, id: 'e0', day: TODAY, movingS: 3600 }, log: [log[0]], acts, nameOf: (a) => a.name, items: [week(540)], today: TODAY })?.kind).toBe('fast');
  });
});
