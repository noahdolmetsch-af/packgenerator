// Bereich: Auswerten und Analyse
// «Tempo nach Steigung» (Noah 07.12.2026 «1a»): a ride is cut into pieces, every piece gets its slope and its time,
// the km and seconds per slope class are learned, a route is guessed piece by piece. Fictional rides only.
import { describe, it, expect } from 'vitest';
import { gradeTable, kmOf, routeClasses, learnCurve, predictHours, routeHours, backtest, withGrades, classOf, KEYS, SLOPE_MIN, shapeOf, learnModel, predictLevelHours, CELL_N, LONG_KM } from '../src/lib/tempo-steigung.js';
import { addToPace } from '../src/lib/gpx.js';

const DEG_PER_KM = 1 / (111.32 * Math.cos((46.5 * Math.PI) / 180));

/**
 * A made-up ride going east: sections [{ km, pct, kmh }], a point every 40 m with a time. Returns what gradeTable reads:
 * { points, still } (still: all false, or the way from point k-1 to k marked as standing).
 */
function ride(sections, { start = Date.parse('2026-06-06T06:00:00Z'), stand = null } = {}) {
  const points = [];
  const still = [];
  let km = 0;
  let ele = 500;
  let t = start;
  points.push({ lat: 46.5, lon: 7, ele, t });
  still.push(false);
  for (const s of sections) {
    for (let d = 0; d < s.km - 1e-9; d += 0.04) {
      km += 0.04;
      ele += 0.04 * 10 * s.pct;
      t += (0.04 / s.kmh) * 3600000;
      points.push({ lat: 46.5, lon: 7 + km * DEG_PER_KM, ele, t });
      still.push(false);
    }
    if (stand && s === stand.after) {
      // a coffee stop: five minutes at the same place (same position, time runs)
      t += 300000;
      points.push({ ...points.at(-1), t });
      still.push(true);
    }
  }
  return { points, still };
}
const flat = { km: 10, pct: 0, kmh: 24 };
const up = { km: 5, pct: 4, kmh: 12 };
const down = { km: 5, pct: -4, kmh: 36 };

describe('classes', () => {
  it('puts a slope into its class, the border goes up', () => {
    expect(classOf(-9)).toBe('d2');
    expect(classOf(-6)).toBe('d1');
    expect(classOf(0)).toBe('f');
    expect(classOf(1.99)).toBe('f');
    expect(classOf(2)).toBe('u1');
    expect(classOf(5)).toBe('u2');
    expect(classOf(12)).toBe('u4');
    expect(classOf(25)).toBe('u4');
  });
});

describe('one ride cut into pieces', () => {
  const r = ride([flat, up, down]);
  const g = gradeTable(r.points, r.still);
  it('has a km and seconds for every class and about the km of the ride', () => {
    expect(Object.keys(g)).toEqual(KEYS);
    const { km } = kmOf(g);
    expect(km).toBeGreaterThan(19.5);
    expect(km).toBeLessThanOrEqual(20.1);
  });
  it('finds the speed of each kind of way (flat 24, up 12, down 36 km/h), one border piece may be mixed', () => {
    const kmh = (k) => g[k][0] / (g[k][1] / 3600);
    expect(g.f[0]).toBeGreaterThan(9);
    expect(kmh('f')).toBeGreaterThan(22);
    expect(kmh('f')).toBeLessThan(26);
    expect(kmh('u1')).toBeGreaterThan(11);
    expect(kmh('u1')).toBeLessThan(13.5);
    expect(kmh('d1')).toBeGreaterThan(33);
    expect(kmh('d1')).toBeLessThan(38);
  });
  it('does not count a pause as way or time', () => {
    const withStop = ride([flat, up, down], { stand: { after: flat } });
    const g2 = gradeTable(withStop.points, withStop.still);
    const total = (x) => KEYS.reduce((t, k) => t + x[k][1], 0);
    expect(Math.abs(total(g2) - total(g))).toBeLessThan(30);
  });
  it('gives nothing without heights or for a short way', () => {
    expect(gradeTable(r.points.map((p) => ({ ...p, ele: null })), r.still)).toBe(null);
    const short = ride([{ km: 2, pct: 0, kmh: 20 }]);
    expect(gradeTable(short.points, short.still)).toBe(null);
  });
  it('does not take one wrong height for a mountain', () => {
    const spiky = ride([{ km: 12, pct: 0, kmh: 24 }]);
    spiky.points[100].ele += 60; // one spike of 60 m
    const g3 = gradeTable(spiky.points, spiky.still);
    expect(g3.f[0]).toBeGreaterThan(11);
  });
});

describe('a route cut the same way', () => {
  it('counts the km per class from a coarse profile', () => {
    const profile = [[0, 500], [10, 500], [15, 700], [20, 500]]; // 10 km flat, 5 km at 4 %, 5 km at -4 %
    const rc = routeClasses(null, profile);
    expect(rc.km).toBeCloseTo(20, 0);
    expect(rc.byClass.f).toBeGreaterThan(9.5);
    expect(rc.byClass.u1).toBeGreaterThan(4.5);
    expect(rc.byClass.d1).toBeGreaterThan(4.5);
  });
  it('gives null without heights', () => {
    expect(routeClasses(null, [])).toBe(null);
  });
});

/** A pace row as the app stores it: a ride with its table. Different mixes of the same speeds per slope. */
function row(id, sections) {
  const r = ride(sections, { start: Date.parse(`2026-06-${String(id).padStart(2, '0')}T06:00:00Z`) });
  const grades = gradeTable(r.points, r.still);
  const km = Math.round(kmOf(grades).km * 10) / 10;
  const movingH = KEYS.reduce((t, k) => t + grades[k][1], 0) / 3600;
  return { id: `2026-06-${String(id).padStart(2, '0')}T06:00-${Math.round(km)}`, name: `Ride ${id}`, date: `2026-06-${String(id).padStart(2, '0')}`, km, gainM: sections.reduce((t, s) => t + (s.pct > 0 ? s.km * 10 * s.pct : 0), 0), movingH, totalH: movingH, grades, use: true };
}
const mixes = [
  [flat, up, down],
  [{ km: 25, pct: 0, kmh: 24 }, { km: 10, pct: 4, kmh: 12 }, { km: 10, pct: -4, kmh: 36 }],
  [{ km: 4, pct: 0, kmh: 24 }, { km: 12, pct: 4, kmh: 12 }, { km: 12, pct: -4, kmh: 36 }, { km: 8, pct: 0, kmh: 24 }],
  [{ km: 30, pct: 0, kmh: 24 }, { km: 4, pct: 4, kmh: 12 }, { km: 4, pct: -4, kmh: 36 }],
  [{ km: 8, pct: 4, kmh: 12 }, { km: 8, pct: -4, kmh: 36 }, { km: 8, pct: 4, kmh: 12 }, { km: 8, pct: -4, kmh: 36 }],
  [{ km: 20, pct: 0, kmh: 24 }, { km: 20, pct: 4, kmh: 12 }, { km: 20, pct: -4, kmh: 36 }],
  [{ km: 15, pct: 0, kmh: 24 }, { km: 6, pct: 4, kmh: 12 }, { km: 6, pct: -4, kmh: 36 }],
];

describe('the curve and the guess', () => {
  const rides = mixes.map((m, i) => row(i + 1, m));
  const curve = learnCurve(rides);
  it('learns your speed per class from all the rides (km over hours)', () => {
    expect(curve.n).toBe(7);
    expect(curve.ready).toBe(true);
    const c = Object.fromEntries(curve.classes.map((x) => [x.key, x]));
    expect(c.f.kmh).toBeGreaterThan(22);
    expect(c.f.kmh).toBeLessThan(26);
    expect(c.u1.kmh).toBeGreaterThan(11);
    expect(c.u1.kmh).toBeLessThan(13.5);
    expect(c.d1.kmh).toBeGreaterThan(33);
    expect(c.d1.kmh).toBeLessThan(38);
  });
  it('lends the speed of the nearest class to a class with too little way (and says so)', () => {
    const c = Object.fromEntries(curve.classes.map((x) => [x.key, x]));
    expect(c.u4.own).toBe(false);
    expect(c.u4.kmh).toBe(c.u3.own ? c.u3.kmh : c.u4.kmh);
    expect(Number.isFinite(c.u4.kmh)).toBe(true);
    expect(c.f.own).toBe(true);
  });
  it('guesses a new route piece by piece', () => {
    // 20 km flat (24 km/h = 0.833 h), 5 km up (12 km/h = 0.417 h), 5 km down (36 km/h = 0.139 h): 1.39 h
    const profile = [[0, 500], [20, 500], [25, 700], [30, 500]];
    const out = routeHours(curve, null, profile);
    expect(out.hours).toBeGreaterThan(1.3);
    expect(out.hours).toBeLessThan(1.5);
  });
  it('spreads the km it could not sort over the whole length', () => {
    const h1 = predictHours(curve, { f: 10 });
    const h2 = predictHours(curve, { f: 10 }, 20);
    expect(h2).toBeCloseTo(h1 * 2, 5);
  });
  it('knows nothing without rides with a table', () => {
    expect(learnCurve([{ id: 'x', km: 50, movingH: 3 }])).toBe(null);
    expect(predictHours(null, { f: 1 })).toBe(null);
  });
  it('is not ready below SLOPE_MIN rides', () => {
    expect(learnCurve(rides.slice(0, SLOPE_MIN - 1)).ready).toBe(false);
  });
});

describe('the fair test', () => {
  const rides = mixes.map((m, i) => row(i + 1, m));
  it('is hand-checkable: with rides that are the same speeds in other mixes the slope guess misses by little', () => {
    const b = backtest(rides);
    expect(b.n).toBeGreaterThanOrEqual(3);
    expect(b.slope).toBeLessThan(5);
    // the two-number rule cannot know the descents are fast: it misses by more
    expect(b.simple).toBeGreaterThan(b.slope);
    expect(b.better).toBe(true);
  });
  it('says nothing with too few rides', () => {
    expect(backtest(rides.slice(0, 3))).toBe(null);
    expect(backtest([])).toBe(null);
  });
  it('leaves out a ride that is unticked', () => {
    const off = rides.map((r, i) => (i < 2 ? { ...r, use: false } : r));
    expect(backtest(off)).toBe(null);
  });
});

describe('better only with a clear lead', () => {
  it('says no when the two guesses are within a point of each other', () => {
    // every ride is the same shape: both models guess it right, nothing is better
    const same = [1, 2, 3, 4, 5, 6, 7].map((i) => row(i, mixes[1]));
    const b = backtest(same);
    expect(Math.abs(b.simple - b.slope)).toBeLessThan(1);
    expect(b.better).toBe(false);
  });
});

describe('the table travels with the ride', () => {
  const r = row(3, mixes[0]);
  it('addToPace keeps the table on the pace row', () => {
    const ride = { id: r.id, name: r.name, date: r.date, km: r.km, gainM: r.gainM, movingH: r.movingH, totalH: r.totalH, grades: r.grades };
    const s = addToPace(null, ride);
    expect(s.rides[0].grades).toEqual(r.grades);
  });
  it('addToPace without a table stays as before', () => {
    const s = addToPace(null, { id: 'a-2026-06-01T06:00-40', name: 'A', date: '2026-06-01', km: 40, gainM: 500, movingH: 2, totalH: 2.2 });
    expect('grades' in s.rides[0]).toBe(false);
  });
  it('withGrades fills an old row found by its start minute, and adds no new row', () => {
    const old = { rides: [{ id: 'ride-2026-06-03T06:00-20', km: 20, movingH: 1, use: true }], kmh: 20, climbMh: 600 };
    const a = withGrades(old, { id: r.id, grades: r.grades });
    expect(a.found).toBe(true);
    expect(a.setting.rides[0].grades).toEqual(r.grades);
    expect(a.setting.rides).toHaveLength(1);
    const b = withGrades(old, { id: 'ride-2026-07-01T06:00-20', grades: r.grades });
    expect(b.found).toBe(false);
    expect(b.setting).toBe(old);
  });
});

describe('shape and level (step 2)', () => {
  /** The same shape of slopes, ridden at a different level: mult scales every speed (a heavy bike, a gravel day). */
  const lvl = (id, sections, mult, ctx = {}) => ({ ...row(id, sections.map((x) => ({ ...x, kmh: x.kmh * mult }))), ...ctx });
  const road = (id, m) => lvl(id, mixes[id % mixes.length], m, { bikeId: 'road', surface: 'road' });
  const grav = (id, m) => lvl(id, mixes[id % mixes.length], m, { bikeId: 'grav', surface: 'gravel' });
  const rides = [...[1, 2, 3, 4].map((i) => road(i, 1.2)), ...[5, 6, 7, 8].map((i) => grav(i, 0.8))];

  it('shape: each class as a share of the speed on the flat', () => {
    const s = shapeOf(learnCurve(rides));
    expect(s.ref).toBe('f');
    expect(s.shape.f).toBe(1);
    expect(s.shape.u1).toBeLessThan(0.7); // 12 of 24 km/h
    expect(s.shape.d1).toBeGreaterThan(1.3); // 36 of 24
  });
  it('a bike on a surface gets its own level when it has CELL_N rides, the others the level of all', () => {
    const m = learnModel(rides);
    expect(Object.keys(m.cells).sort()).toEqual(['grav|gravel', 'road|road']);
    expect(m.cells['road|road'].n).toBe(4);
    expect(m.cells['road|road'].level).toBeGreaterThan(m.cells['grav|gravel'].level * 1.4);
    expect(m.level).toBeGreaterThan(m.cells['grav|gravel'].level);
    expect(m.level).toBeLessThan(m.cells['road|road'].level);
    expect(CELL_N).toBe(3);
  });
  it('guesses a new day with the level of its bike and surface', () => {
    const m = learnModel(rides);
    const route = routeClasses(null, [[0, 500], [30, 500], [40, 900], [50, 500]]);
    const fast = predictLevelHours(m, route.byClass, { km: 50, bikeId: 'road', surface: 'road', totalKm: 50 });
    const slow = predictLevelHours(m, route.byClass, { km: 50, bikeId: 'grav', surface: 'gravel', totalKm: 50 });
    const unknown = predictLevelHours(m, route.byClass, { km: 50, totalKm: 50 });
    expect(slow / fast).toBeGreaterThan(1.4);
    expect(unknown).toBeGreaterThan(fast);
    expect(unknown).toBeLessThan(slow);
  });
  it('the fair test: with bikes of different levels the level beats the curve alone and the rule', () => {
    const b = backtest(rides);
    expect(b.level).not.toBe(null);
    expect(b.level).toBeLessThan(b.slope);
    expect(b.level).toBeLessThan(b.simple);
    expect(b.levelBetter).toBe(true);
  });
  it('without bike and surface the level is the one of all rides, and no better than the curve', () => {
    const plain = rides.map(({ bikeId, surface, ...r }) => r);
    const b = backtest(plain);
    expect(Math.abs(b.level - b.slope)).toBeLessThan(6);
    expect(b.levelBetter).toBe(false);
  });
  it('a long day takes longer when long days of yours were slower', () => {
    const shortRides = [1, 2, 3, 4].map((i) => lvl(i, mixes[1], 1.0)); // 45 km
    const longRides = [5, 6].map((i) => lvl(i, [{ km: 40, pct: 0, kmh: 24 * 0.8 }, { km: 30, pct: 4, kmh: 12 * 0.8 }, { km: 30, pct: -4, kmh: 36 * 0.8 }], 1.0)); // 100 km at 80 %
    const m = learnModel([...shortRides, ...longRides]);
    expect(m.fatigue.factor).toBeGreaterThan(1.15);
    expect(m.fatigue.factor).toBeLessThan(1.35);
    const by = { f: 30, u1: 10, d1: 10 };
    const a = predictLevelHours(m, by, { km: 50 });
    const b = predictLevelHours(m, by, { km: LONG_KM + 5 });
    expect(b / a).toBeCloseTo(m.fatigue.factor, 5);
  });
  it('knows nothing without a model', () => {
    expect(predictLevelHours(null, { f: 5 })).toBe(null);
    expect(learnModel([])).toBe(null);
  });
});
