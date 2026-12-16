// Bereich: Rennen
// The time plan of the route book (src/lib/routenbuch/plan.js), with an invented book.
import { describe, it, expect } from 'vitest';
import { inventedBook } from './e2e/routenbuch-buch-fixture.js';
import { bookOf } from '../src/lib/routenbuch/book.js';
import { DEFAULTS, paramsOf, paramsFromRace, planFromRace, startMs, localOf, planOf, etaAt, slotAt, lightAt, planRows, sleepNear, sunAlt, totalHours } from '../src/lib/routenbuch/plan.js';

const book = bookOf(inventedBook());

describe('settings', () => {
  it('falls back to the defaults for nothing or nonsense', () => {
    expect(paramsOf()).toEqual(DEFAULTS);
    expect(paramsOf({ hmh: 'x', vf: '', start: 'tomorrow', s0: '25:99' })).toEqual(DEFAULTS);
  });
  it('keeps good values and bounds the numbers', () => {
    const p = paramsOf({ hmh: '400', vf: 100, pause: -5, s0: '23:00', start: '2027-07-01T05:30' });
    expect(p).toMatchObject({ hmh: 400, vf: 45, pause: 0, s0: '23:00', start: '2027-07-01T05:30' });
  });
});

describe('Swiss time', () => {
  it('reads the typed start as Swiss summer time', () => {
    const { ms, off } = startMs('2027-06-12T06:00');
    expect(off).toBe(2);
    expect(new Date(ms).toISOString()).toBe('2027-06-12T04:00:00.000Z');
    const z = localOf(ms, off);
    expect([z.h, z.mi, z.wd]).toEqual([6, 0, 6]); // Saturday
  });
});

describe('plan', () => {
  const SLOW = { hmh: 250, vf: 14 }; // the invented book is only 300 km: slow enough for several days
  const plan = planOf(book, SLOW);
  it('starts at the start and never goes back in time', () => {
    expect(plan.eta[0]).toBe(plan.t0);
    for (let i = 1; i < plan.eta.length; i++) expect(plan.eta[i]).toBeGreaterThanOrEqual(plan.eta[i - 1]);
  });
  it('cuts the days by the sleep window and ends at the finish', () => {
    expect(plan.days.length).toBeGreaterThan(1);
    expect(plan.days.at(-1).last).toBe(true);
    expect(plan.days.at(-1).k1).toBe(book.k1);
    expect(plan.days.map((d) => d.n)).toEqual(plan.days.map((_, i) => i + 1));
    for (let i = 1; i < plan.days.length; i++) expect(plan.days[i].k0).toBe(plan.days[i - 1].k1);
    // a day starts after the sleep window ends (04:30)
    expect(localOf(plan.days[1].t0, plan.off).min).toBe(4 * 60 + 30);
  });
  it('is slower with less climbing speed and more breaks', () => {
    const slow = planOf(book, { ...SLOW, hmh: 200, pause: 40 });
    expect(totalHours(slow)).toBeGreaterThan(totalHours(plan));
  });
  it('is slower on later days (tiredness)', () => {
    const tired = planOf(book, { ...SLOW, fat: 20 });
    expect(totalHours(tired)).toBeGreaterThan(totalHours(plan));
  });
  it('gives the moment of a kilometre in between', () => {
    const a = etaAt(plan, book, 100);
    expect(a).toBeGreaterThan(etaAt(plan, book, 99));
    expect(a).toBeLessThan(etaAt(plan, book, 101));
    expect(etaAt(plan, book, book.k1)).toBe(plan.eta.at(-1));
  });
  it('names the opening-hours slot you arrive in', () => {
    expect(slotAt(plan, book, 0)).toBe('wf'); // Saturday 06:00 is the early slot
    expect(['wf', 'wm', 'wa', 'sa', 'so', 'sf', 'sp', 'nt']).toContain(slotAt(plan, book, 150));
  });
  it('makes a row every 25 km with height and light', () => {
    const rows = planRows(plan, book, 25);
    expect(rows[0].km).toBe(0);
    expect(rows.at(-1).km).toBe(300);
    expect(rows.every((r) => ['day', 'dusk', 'night'].includes(r.light))).toBe(true);
  });
  it('has no light without the line of the route', () => {
    const raw = inventedBook();
    delete raw.rt;
    const b = bookOf(raw);
    expect(b.rt).toBeUndefined();
    expect(lightAt(planOf(b, SLOW), b, 100)).toBe(null);
  });
  it('finds beds and comfort places near the end of a day', () => {
    const s = sleepNear(book, 134);
    expect(s.beds.length).toBeGreaterThan(0);
    expect(s.beds.every((p) => p.sub !== 'Unterstand' && p.km >= 116 && p.km <= 140)).toBe(true);
    expect(s.comfort.every((p) => p.lx >= 2)).toBe(true);
  });
});

describe('sun', () => {
  it('is up at noon and down at midnight in Switzerland in June', () => {
    const noon = Date.UTC(2027, 5, 12, 10, 0);
    expect(sunAlt(noon, 46.8, 8)).toBeGreaterThan(50);
    expect(sunAlt(noon + 12 * 3600000, 46.8, 8)).toBeLessThan(-6);
  });
});

describe('plan of the race (one source: the Strategie)', () => {
  const H = 3600000;
  const start = Date.UTC(2027, 5, 12, 4, 0); // Sat 12.6.2027 06:00 Swiss time
  const L = book.k1;
  // a plan like the one of the race page: n stages that end at a bed, 12 hours of riding each, a day apart
  const racePlanOf = (len, n) => {
    const st = Array.from({ length: n }, (_, i) => ({ fromKm: (i * len) / n, toKm: ((i + 1) * len) / n, leave: start + i * 24 * H, arrive: start + i * 24 * H + 12 * H }));
    const etaOf = (k) => {
      const d = st.find((x) => k <= x.toKm) ?? st.at(-1);
      const f = Math.min(1, Math.max(0, (k - d.fromKm) / (d.toKm - d.fromKm)));
      return d.leave + (d.arrive - d.leave) * f;
    };
    return { start, stages: st, etaOf, days: [] };
  };
  it('lays the stages of the race over the book: the days are the stages, time never goes back', () => {
    const p = planFromRace(book, racePlanOf(L, 3), L);
    expect(p.fromRace).toBe(true);
    expect(p.days.length).toBe(3);
    expect(p.days.map((d) => d.n)).toEqual([1, 2, 3]);
    expect(p.days.at(-1).last).toBe(true);
    expect(p.days.at(-1).k1).toBe(book.k1);
    for (let i = 1; i < p.days.length; i++) expect(p.days[i].k0).toBeCloseTo(p.days[i - 1].k1, 6);
    expect(p.eta[0]).toBeCloseTo(start + (book.g0 * 12 * H) / (L / 3), -3);
    for (let i = 1; i < p.eta.length; i++) expect(p.eta[i]).toBeGreaterThanOrEqual(p.eta[i - 1]);
    expect(p.t0).toBe(start);
    expect(totalHours(p)).toBeGreaterThan(48);
  });
  it('a change of the race plan shows in the book: the same stages one day later move every time by a day', () => {
    const a = planFromRace(book, racePlanOf(L, 3), L);
    const later = racePlanOf(L, 3);
    const shifted = { ...later, start: start + 24 * H, etaOf: (k) => later.etaOf(k) + 24 * H, stages: later.stages.map((d) => ({ ...d, leave: d.leave + 24 * H, arrive: d.arrive + 24 * H })) };
    const b = planFromRace(book, shifted, L);
    expect(etaAt(b, book, 100) - etaAt(a, book, 100)).toBeCloseTo(24 * H, -3);
    expect(b.days.length).toBe(a.days.length);
  });
  it('scales a book of another version of the route (a few percent off), reads a very different length as it is', () => {
    const near = planFromRace(book, racePlanOf(L * 1.05, 3), L * 1.05);
    expect(near.scale).toBeCloseTo(1.05, 6);
    expect(near.eta.at(-1)).toBeCloseTo(start + 48 * H + 12 * H, -3); // the finish of the race is the end of the book
    const far = planFromRace(book, racePlanOf(L * 5, 3), L * 5);
    expect(far.scale).toBe(1);
    expect(far.ratio).toBeCloseTo(5, 6);
    expect(far.days.length).toBe(1); // only the first stage lies inside the book
  });
  it('has light and slots like the own calculation, and is null without a plan', () => {
    const p = planFromRace(book, racePlanOf(L, 3), L);
    expect(['day', 'dusk', 'night']).toContain(lightAt(p, book, 100));
    expect(typeof slotAt(p, book, 100)).toBe('string');
    expect(planFromRace(book, null, L)).toBe(null);
    expect(planFromRace(book, { start, stages: [], etaOf: () => start, days: [] }, L)).toBe(null);
  });
  it('takes the own values for a race without a route from the assumptions of the Strategie', () => {
    const as = { climbMh: { value: 650 }, flatKmh: { value: 25 }, pausePct: { value: 25 }, fatiguePct: { value: 10 }, stopBy: { value: '23:00' }, startAt: { value: '06:30' } };
    expect(paramsFromRace({ start: '2027-06-12T06:00' }, as)).toEqual({ start: '2027-06-12T06:00', hmh: 650, vf: 25, pause: 25, fat: 10, s0: '23:00', s1: '06:30' });
    expect(paramsFromRace({}, {})).toEqual(DEFAULTS);
  });
});
