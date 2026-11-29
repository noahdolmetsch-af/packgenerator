// «Tour planen mit GPX» (Noah 20.10.2026 «3a und b»): the fine profile and every climb of a planned tour.
// The climbs come from the race code (race/climbs-lib.js); here: the view around a climb, the colours, the
// notes, a GPX route with two climbs, and every text of the new files in German.
import { describe, it, expect } from 'vitest';
import de from '../src/lib/i18n/de/index.js';
import { parseGpx, routeStats } from '../src/lib/route.js';
import { climbsDetail } from '../src/lib/race/climbs-lib.js';
import { STEEPNESS } from '../src/lib/map/fineprofile.js';
import { testGpx } from './fixtures/zweihuegel-gpx.js';
import { minOf, viewFor, colourOf, notesOf, withNote, PLAN_DEFAULT_MIN, PLAN_MIN_GAINS, SHORT_LIST } from '../src/lib/route/routeclimbs.js';

describe('Tour planen mit GPX: climbs of a planned route', () => {
  const route = routeStats(parseGpx(testGpx()), 'zwei.gpx');
  it('the GPX import keeps the fine profile and finds both climbs', () => {
    expect(route.profileFine?.d?.length).toBeGreaterThan(100);
    const list = climbsDetail({ route, minGain: PLAN_DEFAULT_MIN });
    expect(list.length).toBe(2);
    expect(list[0].gain).toBeGreaterThan(270);
    expect(list[0].avg).toBeGreaterThan(4);
    expect(list[1].gain).toBeGreaterThan(120);
    expect(list[0].bars.length).toBeGreaterThan(40); // a bar every 100 m
    expect(list[0].estimated).toBe(false);
    expect(climbsDetail({ route, minGain: 200 }).length).toBe(1);
  });
  it('the view around a climb stays inside the route and is at least 300 m', () => {
    expect(viewFor({ fromKm: 2, toKm: 7 }, 13.3)).toEqual({ from: 0.75, to: 8.25 });
    expect(viewFor({ fromKm: 0, toKm: 0.1 }, 13.3)).toEqual({ from: 0, to: 0.4 });
    expect(viewFor({ fromKm: 12, toKm: 13.3 }, 13.3).to).toBe(13.3);
  });
  it('the minimum: stored on the trip, else the default', () => {
    expect(minOf({})).toBe(PLAN_DEFAULT_MIN);
    expect(minOf({ climbMin: 200 })).toBe(200);
    expect(minOf({ climbMin: 5 })).toBe(PLAN_DEFAULT_MIN);
    expect(PLAN_MIN_GAINS).toContain(PLAN_DEFAULT_MIN);
    expect(SHORT_LIST).toBeGreaterThan(2);
  });
  it('the colours are the ones of the profile', () => {
    const colours = STEEPNESS.map((s) => s.colour);
    for (const p of [-14, -7, 0, 4, 7, 10, 13, 20]) expect(colours).toContain(colourOf(p));
    expect(colourOf(10)).toBe(STEEPNESS.find((s) => s.key === 'u3').colour);
  });
  it('notes: add, change, remove; nothing else is kept', () => {
    expect(notesOf({ climbNotes: { a: 'x', b: '', c: 3 } })).toEqual({ a: 'x' });
    expect(notesOf({ climbNotes: [] })).toEqual({});
    const n = withNote({}, '2', ' kleiner Gang ');
    expect(n).toEqual({ 2: 'kleiner Gang' });
    expect(withNote(n, '2', '')).toEqual({});
  });
});

describe('Tour planen mit GPX in German', () => {
  const src = import.meta.glob(['../src/lib/route/RouteClimbs.svelte', '../src/lib/map/ProfileStrip.svelte', '../src/lib/pack/RouteCard.svelte', '../src/lib/ui/StaticMap.svelte'], { eager: true, query: '?raw', import: 'default' });
  const ph = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
  it('every t() text has a German entry with the same placeholders', () => {
    const lit = `'((?:[^'\\\\]|\\\\.)*)'`;
    const missing = [];
    for (const [file, text] of Object.entries(src)) {
      const keys = new Set();
      for (const m of text.matchAll(new RegExp(`\\bt\\(\\s*${lit}`, 'g'))) keys.add(m[1]);
      for (const m of text.matchAll(new RegExp(`\\btn\\([^,]+,\\s*${lit}\\s*,\\s*${lit}`, 'g'))) (keys.add(m[1]), keys.add(m[2]));
      for (const k0 of keys) {
        const k = k0.replace(/\\'/g, "'");
        if (!(k in de)) missing.push(`${file.split('/').pop()}: ${k}`);
        else if (ph(k) !== ph(de[k])) missing.push(`${file.split('/').pop()}: placeholders of ${k}`);
      }
    }
    expect(missing).toEqual([]);
  });
});

describe('the numbered climbs on the map (Noah 29.11.2026)', () => {
  const line = [[47.0, 7.0], [47.0, 7.1], [47.0, 7.2], [47.0, 7.3]];
  it('a point at km: the line scaled to the GPX distance', async () => {
    const { pointAtKm } = await import('../src/lib/route/routeclimbs.js');
    expect(pointAtKm(line, 0, 30)).toEqual({ lat: 47, lon: 7 });
    const mid = pointAtKm(line, 15, 30);
    expect(mid.lat).toBe(47);
    expect(mid.lon).toBeCloseTo(7.15, 3);
    expect(pointAtKm(line, 99, 30).lon).toBeCloseTo(7.3, 5);
    expect(pointAtKm([], 3, 30)).toBeNull();
  });
  it('one mark per climb, in the middle of it, numbered', async () => {
    const { climbMarks, pointAtKm } = await import('../src/lib/route/routeclimbs.js');
    const m = climbMarks(line, [{ n: 1, key: '5', fromKm: 5 }, { n: 2, key: '20', fromKm: 20 }], 30);
    expect(m.map((x) => [x.kind, x.label, x.key])).toEqual([['climb', '1', '5'], ['climb', '2', '20']]);
    expect(m[1].lon).toBeGreaterThan(m[0].lon);
    const mid = climbMarks(line, [{ n: 1, key: '0', fromKm: 0, toKm: 10 }], 30)[0];
    expect(mid.lon).toBeCloseTo(pointAtKm(line, 5, 30).lon, 6);
    expect(climbMarks(line, [], 30)).toEqual([]);
  });
  it('the riding time of a climb in whole minutes', async () => {
    const { climbMinutes } = await import('../src/lib/route/routeclimbs.js');
    expect(climbMinutes(0.5)).toBe(30);
    expect(climbMinutes(0.001)).toBe(1);
    expect(climbMinutes(null)).toBeNull();
  });
});

describe('the climbs of a planned tour: from 4 % on average, without the flat run-in', () => {
  const hump = (k, a, b, h) => (k < a || k > b ? 0 : h * Math.sin(((k - a) / (b - a)) * Math.PI) ** 1.1);
  const profile = Array.from({ length: 63 }, (_, k) => [k, Math.round(450 + hump(k, 6, 12, 300) + hump(k, 24, 32, 500) + (k > 36 && k < 47 ? (k - 36) * 8 : 0))]);
  const route = { km: 62, profile };
  it('cuts the flat run-in off the foot (the first tenth of the gain)', async () => {
    const { trimFoot } = await import('../src/lib/route/routeclimbs.js');
    const flat = [[0, 450], [1, 450], [2, 450], [3, 455], [4, 520], [5, 600], [6, 700]];
    const t = trimFoot({ fromKm: 0, toKm: 6, low: 450, top: 700 }, flat);
    expect(t.fromKm).toBe(3);
    expect(t.low).toBe(455);
    expect(trimFoot({ fromKm: 0, toKm: 6, low: 450, top: 700 }, [[0, 450], [6, 700]]).fromKm).toBe(0);
  });
  it('keeps the climbs with 4 % or more and drops the long drift, numbered again', async () => {
    const { planClimbs, MIN_AVG_PCT } = await import('../src/lib/route/routeclimbs.js');
    const all = planClimbs({ route, minGain: 50 });
    expect(MIN_AVG_PCT).toBe(4);
    expect(all).toHaveLength(2);
    expect(all.map((c) => c.n)).toEqual([1, 2]);
    expect(all.every((c) => c.avg >= 4)).toBe(true);
    expect(all[0].fromKm).toBeGreaterThanOrEqual(6); // the run-in of the first climb is cut off
    expect(Number(all[1].key)).toBeLessThan(all[1].fromKm); // the note key stays the foot of the whole stretch
  });
});
