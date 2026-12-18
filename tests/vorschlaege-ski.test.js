// Bereich: Touren
// «Skitouren-Vorschläge» (Noah 01.12.2026 «1a 2a 3a 4a 5a»): the data of the ski routes, the rules of the suggestions (pure), the weather numbers and
// the cache of the weather. The page itself is tested in tests/e2e/vorschlaege-ski.spec.js.
import { describe, it, expect } from 'vitest';
import ROWS from '../src/lib/skivorschlaege/data/routen.js';
import {
  GRADES, gradeName, routesOf, routeOf, sacUrl, BULLETIN_URL, wayOf, cleanFilter, isStd, FILTER_STD, filterRoutes, rng, visitedOf, isNewPeak, peakNames, shortName, usualHm,
  groupsOf, groupAll, heroOf, reasonsOf, hm, addRouteWish, wishOf, skiFieldsOf, tripFromRoute, plannedOf, GROUPS, GRADE_STD, HM_STD, AWAY_STD, USUAL_BAND,
} from '../src/lib/skivorschlaege/regeln.js';
import { CELL, KEY, cellKey, cellOf, cellsOf, wetterUrl, parseWetter, numbersOf, addDays, loadWetter } from '../src/lib/skivorschlaege/wetter.js';

const ROUTES = routesOf(ROWS);
const by = (id) => ROUTES.find((r) => r.id === id);
const HOME = { lat: 47.38, lon: 8.54 };
const CTX = { home: HOME, hidden: new Set() };
// a small fictional route set for the rules
const mk = (id, over = {}) => ({ id, sac: 1, name: 'Vom Parkplatz', peak: `Gipfel ${id}`, alt: 2500, hm: 900, min: 180, grade: 4, canton: 'UR', km: 6, line: [[46.8, 8.6], [46.82, 8.62]], start: [46.8, 8.6], end: [46.82, 8.62], startM: 1600, kind: 'day', road: false, lift: false, ...over });

describe('the data set of ski routes', () => {
  it('has the routes with every field the page needs', () => {
    expect(ROUTES.length).toBeGreaterThan(2000);
    for (const r of ROUTES) {
      expect(r.peak.length).toBeGreaterThan(0);
      expect(r.grade).toBeGreaterThanOrEqual(1);
      expect(r.grade).toBeLessThanOrEqual(13);
      expect(r.hm).toBeGreaterThan(0);
      expect(r.min).toBeGreaterThan(0);
      expect(r.line.length).toBeGreaterThanOrEqual(2);
      expect(r.start[0]).toBeGreaterThan(45.5);
      expect(r.start[0]).toBeLessThan(48);
      expect(r.start[1]).toBeGreaterThan(5.5);
      expect(r.start[1]).toBeLessThan(11);
    }
    expect(new Set(ROUTES.map((r) => r.id)).size).toBe(ROUTES.length);
  });

  it('has no height in the peak name and the grades L to SS', () => {
    expect(ROUTES.filter((r) => /\s\d{3,4}\s*m\b/.test(r.peak))).toEqual([]);
    expect(GRADES).toHaveLength(13);
    expect(gradeName(1)).toBe('L');
    expect(gradeName(5)).toBe('WS+');
    expect(gradeName(13)).toBe('SS');
  });

  it('decodes the line from the steps', () => {
    const r = routeOf([1, 7, 'Vom Haldi', 'Bälmeten', 2415, 1330, 240, 5, 'UR', 7.1, [468642, 86704, 10, -5, 3, 3]]);
    expect(r.id).toBe('sk-1');
    expect(r.line).toEqual([[46.8642, 8.6704], [46.8652, 8.6699], [46.8655, 8.6702]]);
    expect(r.start).toEqual([46.8642, 8.6704]);
    expect(r.startM).toBe(2415 - 1330);
  });

  it('knows huts, passes and lifts from the start of the name only', () => {
    expect(routeOf([1, 1, 'Von der Leglerhütte zum Tödi', 'Tödi', 3600, 900, 240, 7, 'GL', 5, [1, 1, 1, 1]]).kind).toBe('hut');
    expect(routeOf([1, 1, 'Vom Parkplatz zur Leglerhütte', 'Gipfel', 3000, 900, 240, 7, 'GL', 5, [1, 1, 1, 1]]).kind).toBe('day');
    expect(routeOf([1, 1, 'Vom Oberalppass', 'Gipfel', 3000, 900, 240, 7, 'GL', 5, [1, 1, 1, 1]]).road).toBe(true);
    expect(routeOf([1, 1, 'Von der Bergstation Flims', 'Gipfel', 3000, 900, 240, 7, 'GR', 5, [1, 1, 1, 1]]).lift).toBe(true);
  });
});

describe('links', () => {
  it('points to the SAC portal and the SLF bulletin, nothing else is read', () => {
    expect(sacUrl({ sac: 12, id: 'sk-345' })).toBe('https://www.sac-cas.ch/de/huetten-und-touren/sac-tourenportal/12/skitouren/345');
    expect(BULLETIN_URL).toMatch(/^https:\/\/www\.slf\.ch\//);
  });
});

describe('the way and the filters', () => {
  it('counts the way from home, or from Zurich main station without a home place', () => {
    const r = mk('sk-1');
    expect(wayOf(r, HOME).fromHome).toBe(true);
    expect(wayOf(r, null).fromHome).toBe(false);
    expect(wayOf(r, HOME).car).toBeGreaterThan(0);
    expect(wayOf(r, HOME).pt).toBeGreaterThanOrEqual(wayOf(r, HOME).car);
  });

  it('starts with the standard (up to WS+, 1300 m, the whole of Switzerland) and cleans a damaged value', () => {
    expect(FILTER_STD).toEqual({ regions: [], maxGrade: GRADE_STD, minHm: 0, maxHm: HM_STD, maxAway: AWAY_STD });
    expect(isStd(null)).toBe(true);
    expect(cleanFilter({ maxGrade: 99, maxHm: 5, maxAway: 'x', regions: ['UR', 5, 'Uri'] })).toEqual({ regions: ['UR'], maxGrade: GRADE_STD, minHm: 0, maxHm: HM_STD, maxAway: AWAY_STD });
    expect(isStd({ maxGrade: 7 })).toBe(false);
  });

  it('folds away the steep grades and the long climbs, but never forgets a route: the wider filter brings it back', () => {
    const list = [mk('a'), mk('b', { grade: 9 }), mk('c', { hm: 1500 })];
    expect(filterRoutes(list, null, CTX).map((r) => r.id)).toEqual(['a']);
    expect(filterRoutes(list, { maxGrade: 13, maxHm: 1600 }, CTX).map((r) => r.id)).toEqual(['a', 'b', 'c']);
  });

  it('has a lower end of the climb («from … to …», Noah 17.12.2026) and drops one that would show nothing', () => {
    const list = [mk('a', { hm: 500 }), mk('b', { hm: 900 }), mk('c', { hm: 1200 })];
    expect(filterRoutes(list, { minHm: 800, maxHm: 1300 }, CTX).map((r) => r.id)).toEqual(['b', 'c']);
    expect(filterRoutes(list, { minHm: 400, maxHm: 800 }, CTX).map((r) => r.id)).toEqual(['a']);
    expect(cleanFilter({ minHm: 1200, maxHm: 800 }).minHm).toBe(0);
    expect(cleanFilter({ minHm: 777 }).minHm).toBe(0);
    expect(isStd({ minHm: 600 })).toBe(false);
  });

  it('holds back a far day tour but not a hut tour, and never shows a hidden route', () => {
    const far = mk('far', { start: [46.2, 7.3] });
    const hut = mk('hut', { start: [46.2, 7.3], kind: 'hut' });
    expect(filterRoutes([far, hut], { maxAway: 60 }, CTX).map((r) => r.id)).toEqual(['hut']);
    // the standard has no limit for the way (Noah «5b»): a far day tour stays
    expect(filterRoutes([far, hut], null, CTX).map((r) => r.id)).toEqual(['far', 'hut']);
    expect(filterRoutes([mk('x')], null, { ...CTX, hidden: new Set(['x']) })).toEqual([]);
    expect(filterRoutes([mk('u', { canton: 'UR' }), mk('v', { canton: 'BE' })], { regions: ['BE'] }, CTX).map((r) => r.id)).toEqual(['v']);
  });
});

describe('what you have been on', () => {
  it('reads the summit book and the ski tours, and tells a new peak only when the book is not empty', () => {
    const v = visitedOf({ places: [{ name: 'Bälmeten (Urner Alpen)' }] }, [{ ski: { plan: { peak: 'Tödi' } } }]);
    expect(isNewPeak({ peak: 'Bälmeten' }, v)).toBe(false);
    expect(isNewPeak({ peak: 'Tödi' }, v)).toBe(false);
    expect(isNewPeak({ peak: 'Piz Segnas' }, v)).toBe(true);
    expect(isNewPeak({ peak: 'Piz Segnas' }, new Set())).toBe(false);
  });

  it('knows a peak by any of its names: «Chli Furkahorn / Klein Furkahorn» is not new when one of them is in the book', () => {
    const v = visitedOf({ places: [{ name: 'Chli Furkahorn' }] });
    expect(peakNames('Chli Furkahorn / Klein Furkahorn')).toEqual(['chli furkahorn', 'klein furkahorn']);
    expect(isNewPeak({ peak: 'Chli Furkahorn / Klein Furkahorn' }, v)).toBe(false);
    expect(isNewPeak({ peak: 'Klein Furkahorn / Chli Furkahorn' }, v)).toBe(false);
    expect(isNewPeak({ peak: 'Piz Segnas / Piz Sardona' }, v)).toBe(true);
    expect(shortName('Chli Furkahorn / Klein Furkahorn')).toBe('Chli Furkahorn');
    expect(shortName('Tödi')).toBe('Tödi');
  });

  it('takes the middle of the last five climbs as the usual climb', () => {
    const t = (d, h) => ({ startDate: d, ski: { plan: { hm: h } } });
    expect(usualHm([])).toBe(null);
    expect(usualHm([t('2026-01-01', 1000), t('2026-01-02', 800), t('2026-01-03', 1200), t('2026-01-04', 900), t('2026-01-05', 1100), t('2025-01-01', 3000)])).toBe(1000);
  });
});

describe('the suggestions', () => {
  it('gives the same suggestion for the same seed and another one for another seed', () => {
    const a = rng('x');
    const b = rng('x');
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
    expect(rng('x')()).not.toBe(rng('y')());
    const first = heroOf(ROUTES, null, CTX, '2026-12-01|0');
    expect(heroOf(ROUTES, null, CTX, '2026-12-01|0').id).toBe(first.id);
    const others = new Set([1, 2, 3, 4, 5, 6].map((n) => heroOf(ROUTES, null, CTX, `2026-12-01|${n}`).id));
    expect(others.size).toBeGreaterThan(1);
  });

  it('puts a route in one group only, never a hut tour in «Aim high», and keeps the group size at three', () => {
    const groups = groupsOf(ROUTES, null, { ...CTX, visited: visitedOf({ places: [{ name: 'Tödi' }] }) }, '2026-12-01');
    const seen = new Set();
    for (const g of groups) {
      expect(g.items.length).toBeLessThanOrEqual(3);
      expect(g.total).toBeGreaterThanOrEqual(g.items.length);
      for (const r of g.items) {
        expect(seen.has(r.id)).toBe(false);
        seen.add(r.id);
      }
    }
    expect(groups.map((g) => g.key)).toEqual(expect.arrayContaining(['early', 'high', 'hut']));
    expect(groups.find((g) => g.key === 'high').items.every((r) => r.kind === 'day' && r.alt >= 3000)).toBe(true);
    expect(groups.find((g) => g.key === 'hut').items.every((r) => r.kind === 'hut')).toBe(true);
    expect(groups.find((g) => g.key === 'early').items.every((r) => r.hm < 1000 && wayOf(r, HOME).car <= 90)).toBe(true);
    expect(GROUPS.map((g) => g.key)).toEqual(['usual', 'early', 'high', 'hut', 'new', 'more']);
  });

  it('counts every route once: the numbers of the groups add up to the routes of the filter, and «Show all» lists exactly those', () => {
    const ctx = { ...CTX, visited: visitedOf({ places: [{ name: 'Tödi' }] }), usual: 1000 };
    const hero = heroOf(ROUTES, null, ctx, 's');
    const skip = new Set([hero.id]);
    const groups = groupsOf(ROUTES, null, ctx, 's', skip);
    const found = filterRoutes(ROUTES, null, ctx).length;
    expect(groups.reduce((n, g) => n + g.total, 0)).toBe(found - 1);
    const ids = new Set();
    for (const g of groups) {
      const all = groupAll(ROUTES, g.key, null, ctx, 's', skip);
      expect(all).toHaveLength(g.total);
      for (const r of g.items) expect(all.map((x) => x.id)).toContain(r.id);
      for (const r of all) {
        expect(ids.has(r.id)).toBe(false);
        ids.add(r.id);
      }
    }
    expect(ids.size).toBe(found - 1);
  });

  it('shows «Like your usual climb» only with a usual climb, and only day tours within the band', () => {
    expect(groupsOf(ROUTES, null, CTX, 's').some((g) => g.key === 'usual')).toBe(false);
    const ctx = { ...CTX, usual: 1000 };
    const all = groupAll(ROUTES, 'usual', null, ctx, 's');
    expect(all.length).toBeGreaterThan(5);
    expect(all.every((r) => r.kind === 'day' && Math.abs(r.hm - 1000) <= USUAL_BAND)).toBe(true);
    expect(groupsOf(ROUTES, null, ctx, 's')[0].key).toBe('usual');
  });

  it('does not show the same peak in two groups at the top', () => {
    const ctx = { ...CTX, visited: visitedOf({ places: [{ name: 'Tödi' }] }), usual: 1000 };
    const peaks = groupsOf(ROUTES, null, ctx, '2026-12-01').flatMap((g) => g.items.map((r) => r.peak));
    expect(new Set(peaks).size).toBe(peaks.length);
  });

  it('leaves the group «Something new» out while the summit book is empty, and shows the whole group with «Show all»', () => {
    expect(groupsOf(ROUTES, null, CTX, 's').some((g) => g.key === 'new')).toBe(false);
    const ctx = { ...CTX, visited: visitedOf({ places: [{ name: 'Tödi' }] }) };
    const g = groupsOf(ROUTES, null, ctx, 's').find((x) => x.key === 'new');
    expect(g.total).toBeGreaterThan(10);
    expect(groupAll(ROUTES, 'new', null, ctx, 's')).toHaveLength(g.total);
  });

  it('skips the route of the day inside the groups', () => {
    const hero = heroOf(ROUTES, null, CTX, 's');
    const ids = groupsOf(ROUTES, null, CTX, 's', new Set([hero.id])).flatMap((g) => g.items.map((r) => r.id));
    expect(ids).not.toContain(hero.id);
  });

  it('gives reasons that are facts, never a rating', () => {
    const r = mk('r', { kind: 'hut', road: true, lift: true, hm: 1300 });
    const keys = reasonsOf(r, { ...CTX, visited: new Set(['x']), usual: 1000 }).map((x) => x.key);
    expect(keys).toEqual(['way', 'new', 'more', 'hut', 'road', 'lift']);
    expect(reasonsOf(mk('s', { hm: 1000 }), { ...CTX, usual: 1100 }).some((x) => x.key === 'usual')).toBe(true);
    const text = JSON.stringify(reasonsOf(r, { ...CTX, visited: new Set(['x']), usual: 1000 }));
    expect(text).not.toMatch(/good|safe|best|ideal|gut|sicher/i);
  });

  it('splits the ascent time into hours and minutes', () => {
    expect(hm(210)).toEqual({ h: 3, m: 30 });
    expect(hm(120)).toEqual({ h: 2, m: 0 });
  });
});

describe('wish tour and trip', () => {
  it('keeps the route next to the name of the wish, and an old wish without it stays valid', () => {
    const r = mk('sk-7');
    const list = addRouteWish([{ id: 'w1', name: 'Alt' }], r, 'w2');
    expect(list).toEqual([{ id: 'w1', name: 'Alt' }, { id: 'w2', name: r.peak, routeId: 'sk-7' }]);
    expect(wishOf(list, r).id).toBe('w2');
    expect(wishOf([{ id: 'w1', name: 'Alt' }], r)).toBe(null);
    expect(addRouteWish(null, r, 'w3')).toHaveLength(1);
  });

  it('makes the ski trip with the route, the heights and the SAC time as a guide value', () => {
    const r = mk('sk-9');
    expect(skiFieldsOf(r).plan).toEqual({ hm: 900, timeMin: 180, startM: 1600, peakM: 2500 });
    const trip = tripFromRoute(r, { id: 't1', title: r.peak, domain: 'ski' }, '2026-12-20');
    expect(trip).toMatchObject({ id: 't1', fromRoute: 'sk-9', startDate: '2026-12-20', idea: false, domain: 'ski', place: { name: r.peak, lat: 46.82, lon: 8.62 } });
    expect(trip.route.line).toEqual(r.line);
    expect(trip.route.source).toBe('swisstopo-skirouten');
    expect(tripFromRoute(r, { id: 't2' }).idea).toBe(true);
  });

  it('finds the open trip of a route and ignores a past one', () => {
    const r = mk('sk-9');
    const trips = [{ id: 'a', fromRoute: 'sk-9', startDate: '2026-11-01' }, { id: 'b', fromRoute: 'sk-9', startDate: '2026-12-20' }, { id: 'c', fromRoute: 'sk-8' }];
    expect(plannedOf(trips, r, '2026-12-01').id).toBe('b');
    expect(plannedOf(trips, r, '2027-01-01')).toBe(null);
    expect(plannedOf([{ id: 'd', fromRoute: 'sk-9' }], r, '2026-12-01').id).toBe('d');
  });
});

describe('weather: only numbers, one request for the cells of the routes', () => {
  const r1 = mk('1', { start: [46.8, 8.6] });
  const r2 = mk('2', { start: [46.81, 8.61] });
  const r3 = mk('3', { start: [47.4, 9.2] });
  const daily = (days, snow = 0) => ({
    time: days,
    sunshine_duration: days.map(() => 7.5 * 3600),
    snowfall_sum: days.map(() => snow),
    temperature_2m_max: days.map(() => 4),
    temperature_2m_min: days.map(() => -6),
    wind_speed_10m_max: days.map(() => 25),
  });
  const days = ['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'];
  const place = (snow) => ({ elevation: 800, daily: daily(days, snow), hourly: { time: ['2026-12-01T00:00', '2026-12-01T12:00'], freezing_level_height: [2020, 2380] } });

  it('puts routes of the same 0.25 degree cell into one request, and sends only map points', () => {
    expect(cellOf(r1)).toBe(cellOf(r2));
    expect(cellsOf([r1, r2, r3])).toHaveLength(2);
    const url = wetterUrl(cellsOf([r1, r2, r3]));
    expect(url).toMatch(/^https:\/\/api\.open-meteo\.com\//);
    expect(url).toContain('past_days=3');
    expect(url).not.toContain('47.38');
    expect(new URL(url).searchParams.get('latitude').split(',')).toHaveLength(2);
    expect(cellKey(46.8, 8.6)).toBe(`${Math.round(46.8 / CELL)}:${Math.round(8.6 / CELL)}`);
  });

  it('reads the answer into days with sun hours, fresh snow, wind and the freezing level rounded to 50 m', () => {
    const cells = cellsOf([r1, r3]);
    const out = parseWetter([place(3), place(0)], cells);
    const day = out[cells[0]].days.find((d) => d.date === '2026-12-01');
    expect(day).toMatchObject({ sunH: 7.5, snowCm: 3, windKmh: 25, freezeM: 2400, tmax: 4, tmin: -6 });
    expect(out[cells[0]].elevation).toBe(800);
    expect(parseWetter(null, cells)).toEqual({});
    expect(parseWetter([{}], cells)).toEqual({});
  });

  it('makes the numbers of a route: fresh snow of the last three days, three days ahead, the cold at the height of the peak', () => {
    const cells = cellsOf([r1]);
    const data = parseWetter([place(2)], cells);
    const n = numbersOf(data, r1, '2026-12-01');
    expect(n.fresh3).toBe(6);
    expect(n.days.map((d) => d.date)).toEqual(['2026-12-01', '2026-12-02', '2026-12-03']);
    // the peak is 1700 m above the weather point: 4 - 0.0065 * 1700
    expect(n.days[0].topC).toBe(-7);
    // the last three days one by one, oldest first, with the same fields as the days ahead
    expect(n.past.map((d) => d.date)).toEqual(['2026-11-28', '2026-11-29', '2026-11-30']);
    expect(n.past.reduce((m, d) => m + (d.snowCm ?? 0), 0)).toBe(n.fresh3);
    expect(numbersOf({}, r1, '2026-12-01')).toBe(null);
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('has no word of a rating in the numbers', () => {
    const n = numbersOf(parseWetter([place(5)], cellsOf([r1])), r1, '2026-12-01');
    expect(Object.keys(n.days[0]).sort()).toEqual(['date', 'freezeM', 'snowCm', 'snowDepthCm', 'sunH', 'tmax', 'tmin', 'topC', 'windKmh']);
  });

  const memory = () => {
    const store = new Map();
    return { store, meta: { get: async (k) => store.get(k), put: async (v) => void store.set(v.key, v) } };
  };
  const reply = (list) => async () => ({ ok: true, json: async () => list });

  it('asks only for the missing cells, keeps each cell with its own time and uses a cell for three hours', async () => {
    const db = memory();
    const now = Date.UTC(2026, 11, 1, 10);
    let asked = [];
    const fetcher = async (url) => {
      asked.push(url);
      return { ok: true, json: async () => new URL(url).searchParams.get('latitude').split(',').map(() => place(1)) };
    };
    const first = await loadWetter(db, [r1, r3], { fetcher, now, online: true });
    expect(asked).toHaveLength(1);
    expect(Object.keys(first.data)).toHaveLength(2);
    expect(first.at).toBe(now);
    asked = [];
    await loadWetter(db, [r1, r3], { fetcher, now: now + 2 * 36e5, online: true });
    expect(asked).toHaveLength(0);
    const later = await loadWetter(db, [r1, r3], { fetcher, now: now + 4 * 36e5, online: true });
    expect(asked).toHaveLength(1);
    expect(later.at).toBe(now + 4 * 36e5);
    expect(db.store.get(KEY).cells).toBeTruthy();
  });

  it('shows the old numbers with their time when the service fails or there is no connection, for a day', async () => {
    const db = memory();
    const now = Date.UTC(2026, 11, 1, 10);
    await loadWetter(db, [r1], { fetcher: reply([place(1)]), now, online: true });
    const failing = async () => {
      throw new Error('offline');
    };
    const old = await loadWetter(db, [r1], { fetcher: failing, now: now + 5 * 36e5, online: true });
    expect(old.at).toBe(now);
    const offline = await loadWetter(db, [r1], { fetcher: failing, now: now + 5 * 36e5, online: false });
    expect(offline.at).toBe(now);
    expect(await loadWetter(db, [r1], { fetcher: failing, now: now + 25 * 36e5, online: true })).toBe(null);
    expect(await loadWetter(db, [], { fetcher: failing, now })).toBe(null);
  });

  it('does not keep a cell older than a day', async () => {
    const db = memory();
    const now = Date.UTC(2026, 11, 1, 10);
    await loadWetter(db, [r1], { fetcher: reply([place(1)]), now, online: true });
    await loadWetter(db, [r3], { fetcher: reply([place(1)]), now: now + 30 * 36e5, online: true });
    expect(Object.keys(db.store.get(KEY).cells)).toEqual(cellsOf([r3]));
  });
});

describe('the real data: sanity of the suggestions', () => {
  it('has many routes in the standard filter, and routes with a hut start are found', () => {
    expect(filterRoutes(ROUTES, null, CTX).length).toBeGreaterThan(300);
    expect(ROUTES.filter((r) => r.kind === 'hut').length).toBeGreaterThan(200);
    expect(by(ROUTES[0].id)).toBe(ROUTES[0]);
  });
});
