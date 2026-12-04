// Bereich: Touren
// «Skitouren-Vorschläge genauer» (Noah 04.12.2026 «1b 2a 3a 4a 5a»): the way a little slower for a high start, your pace from your last ski tours,
// your numbers of the last days, the direction of the climb, the freezing level against the route and the snow depth of the weather model.
import { describe, it, expect } from 'vitest';
import { roadExtra, round5, paceOf, myMinOf, bodyOf, bearing, compass, directionsOf, freezeAgainst } from '../src/lib/skivorschlaege/genauer.js';
import { wayOf, routeOf } from '../src/lib/skivorschlaege/regeln.js';
import { parseWetter, numbersOf, cellsOf, wetterUrl } from '../src/lib/skivorschlaege/wetter.js';

const tour = (day, hm, min) => ({ startDate: day, ski: { hm, activeMin: min } });
const enc = (pts) => {
  const out = [Math.round(pts[0][0] * 1e4), Math.round(pts[0][1] * 1e4)];
  for (let i = 1; i < pts.length; i++) out.push(Math.round(pts[i][0] * 1e4) - Math.round(pts[i - 1][0] * 1e4), Math.round(pts[i][1] * 1e4) - Math.round(pts[i - 1][1] * 1e4));
  return out;
};
const route = (pts, alt = 2500, hm = 1000) => routeOf([1, 2, 'Von Test', 'Testhorn', alt, hm, 200, 4, 'UR', 5, enc(pts)]);

describe('1b: the way to the start', () => {
  it('adds time only for a start above 900 m, more by car than by public transport', () => {
    expect(roadExtra(800)).toBe(0);
    expect(roadExtra(900)).toBe(0);
    expect(roadExtra(1900, 'car')).toBeCloseTo(12, 5);
    expect(roadExtra(1900, 'pt')).toBeCloseTo(6, 5);
    expect(roadExtra(NaN)).toBe(0);
    expect(round5(12)).toBe(10);
    expect(round5(13)).toBe(15);
  });
  it('a higher start is never quicker than a lower one at the same place', () => {
    const low = route([[46.80, 8.60], [46.81, 8.61]], 2500, 1300); // start 1200 m
    const high = route([[46.80, 8.60], [46.81, 8.61]], 2500, 600); // start 1900 m
    const home = { lat: 47.0, lon: 8.5 };
    expect(wayOf(high, home).car).toBeGreaterThan(wayOf(low, home).car);
    expect(wayOf(high, home).pt).toBeGreaterThanOrEqual(wayOf(low, home).pt);
    expect(wayOf(low, home).fromHome).toBe(true);
  });
});

describe('2a: at your pace', () => {
  it('needs two tours of 300 m and an hour; takes the middle of the last eight', () => {
    expect(paceOf([])).toBe(null);
    expect(paceOf([tour('2026-01-01', 1000, 300)])).toBe(null);
    expect(paceOf([tour('2026-01-01', 200, 300), tour('2026-01-02', 1000, 30)])).toBe(null);
    const p = paceOf([tour('2026-01-01', 1000, 300), tour('2026-01-08', 1000, 360)]);
    expect(p).toEqual({ minPer100: 33, n: 2 });
    const odd = paceOf([tour('2026-01-01', 1000, 300), tour('2026-01-08', 1000, 360), tour('2026-01-15', 1000, 420)]);
    expect(odd.minPer100).toBe(36);
    // only the last eight count: the ninth, oldest tour is left out
    const many = [...Array.from({ length: 8 }, (_, i) => tour(`2026-02-0${i + 1}`, 1000, 360)), tour('2025-01-01', 1000, 900)];
    expect(paceOf(many)).toEqual({ minPer100: 36, n: 8 });
  });
  it('uses the planned climb when the tour has no climb of its own', () => {
    const t1 = { startDate: '2026-01-01', ski: { plan: { hm: 800 }, activeMin: 240 } };
    const t2 = { startDate: '2026-01-02', ski: { hm: 800, activeMin: 300 } };
    expect(paceOf([t1, t2]).minPer100).toBe(33.8);
  });
  it('gives the minutes of a route at your pace, rounded to five, or nothing without a pace', () => {
    expect(myMinOf({ hm: 1000 }, { minPer100: 33, n: 2 })).toBe(330);
    expect(myMinOf({ hm: 1230 }, { minPer100: 33, n: 2 })).toBe(405);
    expect(myMinOf({ hm: 1000 }, null)).toBe(null);
  });
});

describe('3a: your numbers', () => {
  const table = new Map([
    ['2026-12-03', { acts: [{ movingS: 3600 }] }],
    ['2026-12-01', { acts: [{ movingS: 5400 }, { movingS: 600 }] }],
    ['2026-11-20', { acts: [{ movingS: 7200 }] }],
  ]);
  it('counts the hours of the last seven days and the days since the last long session', () => {
    expect(bodyOf({ ready: { score: 71.4 }, table, today: '2026-12-04' })).toEqual({ score: 71, hours: 2.7, daysSince: 1 });
    expect(bodyOf({ ready: null, table, today: '2026-12-12' })).toEqual({ score: null, hours: 0, daysSince: 9 });
  });
  it('gives nothing when there is nothing', () => {
    expect(bodyOf({ ready: null, table: new Map(), today: '2026-12-04' })).toBe(null);
    expect(bodyOf({ ready: null, table: null, today: '2026-12-04' })).toBe(null);
  });
  it('says no word of what to do with the numbers', () => {
    expect(Object.keys(bodyOf({ ready: { score: 50 }, table, today: '2026-12-04' })).sort()).toEqual(['daysSince', 'hours', 'score']);
  });
});

describe('4a: on the mountain', () => {
  it('reads the compass', () => {
    expect(compass(0)).toBe('N');
    expect(compass(44)).toBe('NE');
    expect(compass(180)).toBe('S');
    expect(compass(271)).toBe('W');
    expect(compass(359)).toBe('N');
    expect(compass(-45)).toBe('NW');
    expect(Math.round(bearing([46, 8], [47, 8]))).toBe(0);
    expect(Math.round(bearing([46, 8], [46, 9]))).toBe(90);
  });
  it('gives the direction of the climb and of the last stretch', () => {
    const r = route([[46.80, 8.60], [46.81, 8.60], [46.82, 8.60], [46.83, 8.60], [46.83, 8.62], [46.83, 8.64]]);
    expect(directionsOf(r)).toEqual({ climb: 'NE', summit: 'E' });
    expect(directionsOf(route([[46.8, 8.6], [46.8, 8.6]]))).toBe(null);
    expect(directionsOf({ line: [] })).toBe(null);
  });
  it('puts the freezing level against the route, a fact and no rating', () => {
    const r = { alt: 2500, startM: 1500 };
    expect(freezeAgainst(r, 3000)).toBe('above');
    expect(freezeAgainst(r, 2500)).toBe('above');
    expect(freezeAgainst(r, 2000)).toBe('between');
    expect(freezeAgainst(r, 1500)).toBe('below');
    expect(freezeAgainst(r, null)).toBe(null);
  });
});

describe('4a: snow depth of the weather model', () => {
  const r1 = route([[46.80, 8.60], [46.81, 8.61]]);
  const cells = cellsOf([r1]);
  const stamps = ['2026-12-01T00:00', '2026-12-01T12:00', '2026-12-02T12:00'];
  const daily = { time: ['2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'], sunshine_duration: [], snowfall_sum: [0, 0, 0, 0, 0, 0], temperature_2m_max: [], temperature_2m_min: [], wind_speed_10m_max: [] };
  it('asks for the snow depth and keeps the value of noon, in centimetres', () => {
    expect(new URL(wetterUrl(cells)).searchParams.get('hourly')).toContain('snow_depth');
    const json = [{ elevation: 800, daily, hourly: { time: stamps, freezing_level_height: [2000, 2200, 2400], snow_depth: [0.3, 0.42, 0.5] } }];
    const out = parseWetter(json, cells);
    const days = out[cells[0]].days;
    expect(days.find((d) => d.date === '2026-12-01').snowDepthCm).toBe(42);
    expect(days.find((d) => d.date === '2026-12-02').snowDepthCm).toBe(50);
    expect(days.find((d) => d.date === '2026-12-03').snowDepthCm).toBe(null);
    const n = numbersOf(out, r1, '2026-12-01');
    expect(n.cellM).toBe(800);
    expect(n.days[0].snowDepthCm).toBe(42);
  });
  it('stays null without a snow depth', () => {
    const json = [{ elevation: 800, daily, hourly: { time: stamps, freezing_level_height: [2000, 2200, 2400] } }];
    expect(parseWetter(json, cells)[cells[0]].days.every((d) => d.snowDepthCm === null)).toBe(true);
  });
});
