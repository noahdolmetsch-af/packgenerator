// Bereich: Touren
// «Runde für mich», Start am Bahnhof (Noah «1 2 4 5» 16.12.2026, Idee 4): Zug hin, Velo heim. Erfundene Orte, kein Netz.
import { describe, it, expect } from 'vitest';
import { radiusOf, stationQuery, parseStations, viaHome, rideOf, planOfStation, stationSlots, loadStations, trainTo, KEY } from '../src/lib/runde/bahnhof.js';
import { buildRounds } from '../src/lib/runde/bauen.js';
import { routeLoop } from '../src/lib/runde/etappen.js';
import { clearRouterCache } from '../src/lib/reroute.js';
import { distKm } from '../src/lib/route.js';
import { destination } from '../src/lib/ueberraschung.js';

const HOME = { lat: 47.1, lon: 8.3 };
const st = (id, dir, km, name = `Bahnhof ${id}`) => ({ id: String(id), name, ...destination(HOME, dir, km) });
const fakeDb = () => {
  const m = new Map();
  return { meta: { get: async (k) => m.get(k), put: async (r) => void m.set(r.key, r) }, _m: m };
};

describe('Bahnhof: Anfrage und Antwort', () => {
  it('asks for named stations and halts around home and widens with the length', () => {
    const q = stationQuery(HOME, 40);
    expect(q).toContain('["railway"="station"]["name"]');
    expect(q).toContain('["railway"="halt"]["name"]');
    expect(q).toContain('around:40000,47.10000,8.30000');
    expect(stationQuery({ lat: 'x', lon: 1 }, 40)).toBeNull();
    expect(radiusOf(100)).toBeGreaterThan(radiusOf(40));
  });
  it('keeps a station once and drops underground and tram stops', () => {
    const json = {
      elements: [
        { type: 'node', id: 1, lat: 47.2, lon: 8.4, tags: { name: 'Hinwil', railway: 'station' } },
        { type: 'node', id: 2, lat: 47.2002, lon: 8.4002, tags: { name: 'Hinwil', railway: 'halt' } },
        { type: 'node', id: 3, lat: 47.3, lon: 8.4, tags: { name: 'Tief', railway: 'station', station: 'subway' } },
        { type: 'node', id: 4, lat: 47.3, lon: 8.5, tags: { railway: 'station' } },
        { type: 'node', id: 5, lat: 47.25, lon: 8.45, tags: { name: 'Tram', railway: 'halt', tram: 'yes' } },
        { type: 'node', id: 6, lat: 47.05, lon: 8.2, tags: { name: ' Uster ', railway: 'station' } },
      ],
    };
    expect(parseStations(json).map((s) => s.name)).toEqual(['Hinwil', 'Uster']);
    expect(parseStations(null)).toEqual([]);
  });
});

describe('Bahnhof: der Weg heim', () => {
  it('goes from the station beside the straight way and the two sides differ', () => {
    const s = st(1, 90, 30);
    const a = viaHome(HOME, s, 1);
    const b = viaHome(HOME, s, -1);
    expect(distKm(a, b)).toBeGreaterThan(5);
    expect(distKm(s, a)).toBeGreaterThan(distKm(s, HOME) * 0.4);
    expect(rideOf(HOME, s)).toBeGreaterThan(distKm(HOME, s));
  });
  it('plans with the station as the start and one via point', () => {
    const s = st(7, 200, 25, 'Wald');
    const p = planOfStation(HOME, s, 40);
    expect(p.id).toBe('train-7');
    expect(p.shape).toBe('train');
    expect(p.via).toHaveLength(1);
    expect(p.start).toEqual({ lat: s.lat, lon: s.lon });
    expect(p.station.name).toBe('Wald');
    expect(planOfStation({ lat: 'x' }, s, 40)).toBeNull();
  });
});

describe('Bahnhof: die Auswahl', () => {
  const stations = [st(1, 90, 28), st(2, 92, 29), st(3, 180, 27), st(4, 270, 26), st(5, 0, 90), st(6, 20, 2), st(7, 45, 27), st(8, 135, 25)];
  it('takes stations whose ride fits and drops the too far and the too near', () => {
    const s = stationSlots(HOME, stations, 40, { tries: 8 });
    const ids = s.map((x) => x.station.id);
    expect(ids).not.toContain('5');
    expect(ids).not.toContain('6');
    expect(ids.filter((i) => i === '1' || i === '2')).toHaveLength(1);
    expect(s.every((x) => x.shape === 'train')).toBe(true);
    expect(new Set(s.map((x) => x.side)).size).toBe(2);
  });
  it('puts the stations shown before last and returns nothing when none fits', () => {
    const s = stationSlots(HOME, stations, 40, { tries: 2, skip: ['train-1', 'train-3'] });
    expect(s.map((x) => x.station.id)).not.toContain('1');
    expect(stationSlots(HOME, stations, 10)).toEqual([]);
    expect(stationSlots(HOME, [], 40)).toEqual([]);
  });
});

describe('Bahnhof: laden, merken, Zug', () => {
  const answer = { elements: [{ type: 'node', id: 1, lat: 47.2, lon: 8.4, tags: { name: 'Hinwil', railway: 'station' } }] };
  const okFetch = (log) => async (url, init) => {
    log.push(decodeURIComponent(String(init?.body ?? '')));
    return { ok: true, json: async () => answer };
  };
  it('asks once, keeps the answer on the device and asks again after 60 days', async () => {
    const db = fakeDb();
    const log = [];
    const r = await loadStations(db, HOME, 40, { fetcher: okFetch(log), now: 1e12 });
    expect(r.stations).toHaveLength(1);
    expect(db._m.has(KEY(HOME, radiusOf(40)))).toBe(true);
    await loadStations(db, HOME, 40, { fetcher: okFetch(log), now: 1e12 + 864e5 });
    expect(log).toHaveLength(1);
    await loadStations(db, HOME, 40, { fetcher: okFetch(log), now: 1e12 + 61 * 864e5 });
    expect(log).toHaveLength(2);
  });
  it('says null when no server answers', async () => {
    const r = await loadStations(fakeDb(), HOME, 40, { fetcher: async () => ({ ok: false, status: 500 }) });
    expect(r.stations).toBeNull();
  });
  it('asks the timetable with names only and keeps two connections', async () => {
    const urls = [];
    const fetcher = async (u) => {
      urls.push(String(u));
      return { ok: true, json: async () => ({ connections: [1, 2, 3].map((i) => ({ from: { departure: `2026-12-19T0${6 + i}:04:00+0100` }, to: { arrival: `2026-12-19T0${7 + i}:10:00+0100` }, duration: '00d01:06:00', transfers: 1, products: ['S 5'] })) }) };
    };
    const r = await trainTo('Zürich HB', 'Hinwil', '2026-12-19', '08:00', { fetcher });
    expect(r.connections).toHaveLength(2);
    expect(r.connections[0].dep).toBe('07:04');
    expect(urls[0]).toContain('from=Z%C3%BCrich%20HB');
    expect(urls[0]).not.toMatch(/47\.|8\.\d/);
  });
  it('has no train to ask for when the home station is the start or nothing is known', async () => {
    expect((await trainTo('Hinwil', 'hinwil', '2026-12-19')).connections).toEqual([]);
    expect((await trainTo(null, 'Hinwil', '2026-12-19')).connections).toBeNull();
    expect((await trainTo('A', 'B', '2026-12-19', '08:00', { fetcher: async () => ({ ok: false }) })).connections).toBeNull();
    expect((await trainTo('A', 'B', '2026-12-19', '08:00', { fetcher: async () => { throw new Error('x'); } })).connections).toBeNull();
  });
});

describe('Bauer: vom Bahnhof heim', () => {
  const fakeRoute = (calls) => async (start, via, opts) => {
    calls.push({ start, via, end: opts.end });
    const way = [start, ...via, opts.end ?? start];
    let km = 0;
    way.forEach((p, i) => i && (km += distKm(way[i - 1], p)));
    return { line: way.map((p, i) => [p.lat, p.lon, 500 + i * 20]), km: Math.round(km * 1.25 * 10) / 10, gainM: 300, min: 150, surface: { km: 10, paved: 1, unpaved: 8, unknown: 1, rough: 0, stepsM: 0, track: 7 }, maxEle: 600 };
  };
  const stations = [st(1, 90, 28, 'Hinwil'), st(3, 180, 27, 'Uster'), st(4, 270, 26, 'Wald')];
  it('starts every ride at its station and ends it at home', async () => {
    const calls = [];
    const res = await buildRounds({ home: HOME, km: 40, stations, tries: 3, route: fakeRoute(calls), wait: async () => {} });
    expect(res.rounds.length).toBeGreaterThan(0);
    expect(res.rounds.every((r) => r.plan.station?.name)).toBe(true);
    for (const c of calls) {
      expect(stations.some((s) => s.lat === c.start.lat && s.lon === c.start.lon)).toBe(true);
      expect(c.end).toEqual(HOME);
    }
    const first = res.rounds[0].round.line;
    expect(distKm({ lat: first.at(-1)[0], lon: first.at(-1)[1] }, HOME)).toBeLessThan(0.1);
    expect(distKm({ lat: first[0][0], lon: first[0][1] }, HOME)).toBeGreaterThan(5);
  });
  it('throws «nostation» when no station fits', async () => {
    await expect(buildRounds({ home: HOME, km: 40, stations: [st(9, 0, 150)], route: fakeRoute([]) })).rejects.toThrow('nostation');
  });
  it('asks the router for legs that end at home', async () => {
    clearRouterCache();
    const urls = [];
    const fetcher = async (u) => {
      urls.push(String(u));
      return { ok: false, status: 500, text: async () => '' };
    };
    await routeLoop(stations[0], [destination(HOME, 90, 10)], { fetcher, end: HOME, backoff: [], wait: async () => {} }).catch(() => {});
    const lonlats = new URL(urls[0]).searchParams.get('lonlats').split('|');
    expect(lonlats.at(-1)).toBe(`${HOME.lon.toFixed(5)},${HOME.lat.toFixed(5)}`);
    expect(lonlats[0]).toBe(`${stations[0].lon.toFixed(5)},${stations[0].lat.toFixed(5)}`);
  });
});
