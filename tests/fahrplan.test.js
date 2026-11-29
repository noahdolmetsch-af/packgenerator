// «Gemeinden abhaken» Paket 4: the journey of a tour from the real timetable, on a tap.
import { describe, it, expect, beforeEach } from 'vitest';
import { trainsBetween, endsOfTour, askTourTrains, clearFahrplan } from '../src/lib/neuland/fahrplan.js';

const HOME = { lat: 47.37, lon: 8.54 };
const LOOP = { id: 't1', kind: 'loop', line: [[47.0, 8.0], [47.1, 8.1], [47.0, 8.0]] };
const WAY = { id: 't2', kind: 'oneway', line: [[47.0, 8.0], [47.1, 8.1]] };
const conn = (dep, arr) => ({ from: { departure: `2026-11-29T${dep}:00+0100`, station: { name: 'A' }, platform: '3' }, to: { arrival: `2026-11-29T${arr}:00+0100`, station: { name: 'B' } }, duration: '00d01:10:00', transfers: 1, sections: [{ journey: { category: 'IR', number: '35' } }] });

// the fake timetable: stations by place (x = lat), connections for the pair
function fake(log, { same = false, status = 200 } = {}) {
  return async (url) => {
    log.push(url);
    if (status !== 200) return { ok: false, status };
    if (url.includes('/locations')) {
      const lat = Number(new URL(url).searchParams.get('x'));
      const id = same ? '1' : lat > 47.3 ? '8503000' : '8501000';
      return { ok: true, status: 200, json: async () => ({ stations: [{ id, name: lat > 47.3 ? 'Zuerich HB' : 'Ort', distance: 300 }] }) };
    }
    return { ok: true, status: 200, json: async () => ({ connections: [conn('10:00', '11:10'), conn('10:30', '11:40')] }) };
  };
}

describe('trainsBetween', () => {
  it('asks the stations of both places and the next trains', async () => {
    const log = [];
    const r = await trainsBetween(HOME, { lat: 47.0, lon: 8.0 }, { fetcher: fake(log) });
    expect(r.same).toBe(false);
    expect(r.from.name).toBe('Zuerich HB');
    expect(r.trains).toHaveLength(2);
    expect(r.trains[0]).toMatchObject({ depTime: '10:00', arrTime: '11:10', min: 70, transfers: 1, platform: '3' });
    expect(log.filter((u) => u.includes('/locations'))).toHaveLength(2);
    expect(log.filter((u) => u.includes('/connections'))).toHaveLength(1);
  });
  it('a shared station means no train and no connections request', async () => {
    const log = [];
    const r = await trainsBetween(HOME, { lat: 47.0, lon: 8.0 }, { fetcher: fake(log, { same: true }) });
    expect(r).toMatchObject({ same: true, trains: [] });
    expect(log.some((u) => u.includes('/connections'))).toBe(false);
  });
  it('says what went wrong', async () => {
    await expect(trainsBetween(HOME, { lat: 47, lon: 8 }, { fetcher: fake([], { status: 429 }) })).rejects.toThrow('busy');
    await expect(trainsBetween(HOME, { lat: 47, lon: 8 }, { fetcher: fake([], { status: 500 }) })).rejects.toThrow('failed');
    await expect(trainsBetween(HOME, null)).rejects.toThrow('nostation');
  });
});

describe('endsOfTour', () => {
  it('knows start, end and whether the way back is from another place', () => {
    expect(endsOfTour(WAY)).toEqual({ start: { lat: 47.0, lon: 8.0 }, end: { lat: 47.1, lon: 8.1 }, oneWay: true });
    expect(endsOfTour(LOOP).oneWay).toBe(false);
    expect(endsOfTour({ line: [] })).toBeNull();
  });
});

describe('askTourTrains', () => {
  beforeEach(() => clearFahrplan());
  it('a loop asks one way, a one-way tour asks there and back', async () => {
    const a = [];
    const loop = await askTourTrains(LOOP, HOME, { fetcher: fake(a) });
    expect(loop.back).toBeNull();
    expect(a.filter((u) => u.includes('/connections'))).toHaveLength(1);
    const b = [];
    const way = await askTourTrains(WAY, HOME, { fetcher: fake(b) });
    expect(way.back).not.toBeNull();
    expect(b.filter((u) => u.includes('/connections'))).toHaveLength(2);
  });
  it('the same question on the same day is answered from memory', async () => {
    const log = [];
    const f = fake(log);
    await askTourTrains(WAY, HOME, { fetcher: f, day: '2026-11-29' });
    const n = log.length;
    await askTourTrains(WAY, HOME, { fetcher: f, day: '2026-11-29' });
    expect(log.length).toBe(n);
  });
});
