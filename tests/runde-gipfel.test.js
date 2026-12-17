// Bereich: Touren
// «Runde für mich» fürs Mountainbike (Noah «1 2 4 5» 16.12.2026): Gipfel als Ziel, Fahrart durchgereicht. Erfundene Orte, kein Netz.
import { describe, it, expect } from 'vitest';
import { radiusOf, peakQuery, eleOf, parsePeaks, viaToPeak, loopOf, planOfPeak, peakSlots, loadPeaks, KEY } from '../src/lib/runde/gipfel.js';
import { buildRounds } from '../src/lib/runde/bauen.js';
import { routeLoopReserve } from '../src/lib/runde/etappen.js';
import { distKm } from '../src/lib/route.js';
import { destination } from '../src/lib/ueberraschung.js';

const HOME = { lat: 47.1, lon: 8.3 };
const peak = (id, dir, km, ele, name = `Berg ${id}`) => ({ id: String(id), name, ele, ...destination(HOME, dir, km) });

const fakeDb = () => {
  const m = new Map();
  return { meta: { get: async (k) => m.get(k), put: async (r) => void m.set(r.key, r) }, _m: m };
};

describe('Gipfel: Anfrage und Antwort', () => {
  it('asks for named peaks around home and widens with the length', () => {
    const q = peakQuery(HOME, 40);
    expect(q).toContain('["natural"="peak"]["name"]');
    expect(q).toContain('around:40000,47.10000,8.30000');
    expect(peakQuery({ lat: NaN, lon: 1 }, 40)).toBeNull();
    expect(radiusOf(120)).toBeGreaterThan(radiusOf(40));
    expect(radiusOf(40) % 10).toBe(0);
  });
  it('reads the height tag in the usual spellings', () => {
    expect(eleOf('1234')).toBe(1234);
    expect(eleOf('1 234 m')).toBe(1234);
    expect(eleOf('870,5')).toBe(871);
    expect(eleOf('hoch')).toBeNull();
    expect(eleOf(undefined)).toBeNull();
  });
  it('keeps named nodes once and drops the rest', () => {
    const json = {
      elements: [
        { type: 'node', id: 1, lat: 47.2, lon: 8.4, tags: { name: 'Hochfluh', ele: '1500' } },
        { type: 'node', id: 2, lat: 47.2001, lon: 8.4001, tags: { name: 'Hochfluh', ele: '1500' } },
        { type: 'node', id: 3, lat: 47.3, lon: 8.4, tags: { ele: '900' } },
        { type: 'way', id: 4, tags: { name: 'x' } },
        { type: 'node', id: 5, lat: 47.25, lon: 8.45, tags: { name: ' Chli Stock ' } },
      ],
    };
    const p = parsePeaks(json);
    expect(p.map((x) => x.name)).toEqual(['Hochfluh', 'Chli Stock']);
    expect(p[1].ele).toBeNull();
    expect(parsePeaks(null)).toEqual([]);
  });
});

describe('Gipfel: die Schleife', () => {
  it('goes beside the way out, to the peak, beside the way back, and the two sides differ', () => {
    const pk = peak(1, 90, 30, 1500);
    const via = viaToPeak(HOME, pk);
    expect(via).toHaveLength(3);
    expect(via[1]).toEqual({ lat: pk.lat, lon: pk.lon });
    expect(distKm(via[0], via[2])).toBeGreaterThan(5);
    expect(distKm(HOME, via[0])).toBeCloseTo(15, 0);
    expect(loopOf(HOME, pk)).toBeGreaterThan(2 * 30);
  });
  it('makes a plan with the name and height of the peak', () => {
    const pk = peak(7, 200, 25, 1100, 'Bachtel');
    const plan = planOfPeak(HOME, pk, 60);
    expect(plan.id).toBe('peak-7');
    expect(plan.shape).toBe('peak');
    expect(plan.peak).toEqual({ name: 'Bachtel', ele: 1100 });
    expect(plan.sector).toBe(4);
    expect(planOfPeak({ lat: 'x' }, pk, 60)).toBeNull();
  });
});

describe('Gipfel: die Auswahl', () => {
  const peaks = [
    peak(1, 90, 25, 1500),
    peak(2, 92, 26, 1700), // next to 1 (< 3 km)? 1 km away at most, so only one of them
    peak(3, 180, 24, 1300),
    peak(4, 270, 25, 900),
    peak(5, 0, 90, 2000), // too far for 60 km
    peak(6, 0, 25, 300), // a hill: only when too few higher ones
    peak(7, 45, 25, 1200),
    peak(8, 135, 25, 1250),
    peak(9, 225, 25, 1100),
    peak(10, 315, 25, 1000),
  ];
  it('takes the fitting peaks, higher first, one of two that are next to each other', () => {
    const s = peakSlots(HOME, peaks, 60, { tries: 8 });
    const ids = s.map((x) => x.peak.id);
    expect(ids).not.toContain('5');
    expect(ids).not.toContain('6');
    expect(ids.filter((i) => i === '1' || i === '2')).toHaveLength(1);
    const ele = s.map((x) => x.peak.ele);
    expect(ele).toEqual([...ele].sort((a, b) => b - a));
    expect(s[0].shape).toBe('peak');
  });
  it('lets a direction have only two peaks', () => {
    const many = Array.from({ length: 6 }, (_, i) => peak(20 + i, 90 + i * 2, 24 + i * 2, 1500 - i * 10));
    const s = peakSlots(HOME, many, 60, { tries: 6 });
    expect(s.length).toBeLessThanOrEqual(2);
  });
  it('puts the peaks that were shown last and gives hills a chance when there are too few higher ones', () => {
    const s = peakSlots(HOME, peaks, 60, { tries: 3, skip: ['peak-1', 'peak-3'] });
    expect(s.map((x) => x.peak.id)).not.toContain('1');
    const few = peakSlots(HOME, [peak(30, 10, 25, 350), peak(31, 100, 25, 100)], 60, { tries: 3 });
    expect(few.map((x) => x.peak.id)).toEqual(['30']);
  });
  it('returns nothing when no peak fits the length', () => {
    expect(peakSlots(HOME, peaks, 20, { tries: 6 })).toEqual([]);
    expect(peakSlots(HOME, [], 60)).toEqual([]);
  });
});

describe('Gipfel: laden und merken', () => {
  const answer = { elements: [{ type: 'node', id: 1, lat: 47.2, lon: 8.4, tags: { name: 'Hochfluh', ele: '1500' } }] };
  const okFetch = (log) => async (url, init) => {
    log.push({ url, body: decodeURIComponent(String(init?.body ?? '')) });
    return { ok: true, json: async () => answer };
  };
  it('asks once, keeps the answer on the device and asks again after 60 days', async () => {
    const db = fakeDb();
    const log = [];
    const r = await loadPeaks(db, HOME, 60, { fetcher: okFetch(log), now: 1e12 });
    expect(r.peaks).toHaveLength(1);
    expect(db._m.has(KEY(HOME, radiusOf(60)))).toBe(true);
    await loadPeaks(db, HOME, 60, { fetcher: okFetch(log), now: 1e12 + 864e5 });
    expect(log).toHaveLength(1);
    await loadPeaks(db, HOME, 60, { fetcher: okFetch(log), now: 1e12 + 61 * 864e5 });
    expect(log).toHaveLength(2);
  });
  it('says null when no server answers and keeps nothing', async () => {
    const db = fakeDb();
    const r = await loadPeaks(db, HOME, 60, { fetcher: async () => ({ ok: false, status: 500 }) });
    expect(r.peaks).toBeNull();
    expect(db._m.size).toBe(0);
  });
});

describe('Bauer: Fahrart und Gipfel', () => {
  /** A loop answer of the right size: a line with the asked points, one km per 1/100 degree. */
  const fakeRoute = (calls) => async (home, via, opts) => {
    calls.push({ via, profile: opts.profile });
    const way = [home, ...via, home];
    let km = 0;
    way.forEach((p, i) => i && (km += distKm(way[i - 1], p)));
    const line = way.map((p, i) => [p.lat, p.lon, 600 + i * 20]);
    return { line, km: Math.round(km * 1.25 * 10) / 10, gainM: 900, min: 240, surface: { km: 10, paved: 1, unpaved: 8, unknown: 1, rough: 0, stepsM: 0, track: 7 }, maxEle: 700 };
  };
  it('passes the profile on to every loop', async () => {
    const calls = [];
    await buildRounds({ home: HOME, km: 60, profile: 'mtb', tries: 3, route: fakeRoute(calls), wait: async () => {} });
    expect(calls.length).toBe(3);
    expect(calls.every((c) => c.profile === 'mtb')).toBe(true);
  });
  it('uses gravel when no profile is given', async () => {
    const calls = [];
    await buildRounds({ home: HOME, km: 60, tries: 2, route: fakeRoute(calls), wait: async () => {} });
    expect(calls.every((c) => c.profile === 'gravel')).toBe(true);
  });
  it('builds loops to the peaks and every round names its peak', async () => {
    const calls = [];
    const peaks = [peak(1, 90, 22, 1500, 'Hochfluh'), peak(2, 200, 22, 1300, 'Bachtel'), peak(3, 300, 22, 1100, 'Schnebelhorn')];
    const res = await buildRounds({ home: HOME, km: 60, profile: 'mtb', peaks, tries: 3, route: fakeRoute(calls), wait: async () => {} });
    expect(res.rounds.length).toBeGreaterThan(0);
    expect(res.rounds.every((r) => r.plan.peak?.name)).toBe(true);
    // the middle via point of every loop is the peak itself
    for (const c of calls) expect(peaks.some((p) => p.lat === c.via[1].lat && p.lon === c.via[1].lon)).toBe(true);
  });
  it('throws «nopeak» when no peak fits', async () => {
    await expect(buildRounds({ home: HOME, km: 60, peaks: [peak(1, 0, 150, 2000)], route: fakeRoute([]) })).rejects.toThrow('nopeak');
  });
  it('asks the reserve router with the same profile', async () => {
    const urls = [];
    const fetcher = async (u) => {
      urls.push(String(u));
      return { ok: false };
    };
    await routeLoopReserve(HOME, [destination(HOME, 90, 10)], { fetcher, profile: 'mtb' });
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.join(' ')).toMatch(/mountain/i);
  });
});
