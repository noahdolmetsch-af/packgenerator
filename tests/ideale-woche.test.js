// Bereich: Auswerten und Analyse
// Meine ideale Woche (Noah «1-5a» 19.12.2026, Frage 5a, Thread «Lücken in meinen Daten erfassen»): the window, the rules with their numbers,
// the seven days, the step into the week plan, and the eating pairs of Zusammenhänge. Fictional data only.
import { describe, it, expect } from 'vitest';
import { windowOf, inWindow, bedRule, rideRule, hardRule, bikeWeeks, weekdays, idealWeek, applyIdeal, addDays, weekdayOf, clockOf, HARD_AZM } from '../src/lib/idealwoche/rechnen.js';
import { MIN_NIGHTS } from '../src/lib/auswerten/muster.js';
import { seriesOf, insights, PAIRS } from '../src/lib/erkenntnisse.js';

/** A fictional day table: `n` days from 2026-01-05 (a Monday), each row made by `make(i, day)`. */
function table(n, make) {
  const m = new Map();
  for (let i = 0; i < n; i++) {
    const d = addDays('2026-01-05', i);
    m.set(d, make(i, d));
  }
  return m;
}
const bike = (h) => [{ kind: 'bike', movingS: h * 3600 }];

describe('ideal week: window', () => {
  it('takes the 12 months up to the end of the last month', () => {
    expect(windowOf('2026-12-20')).toEqual({ from: '2025-12-01', to: '2026-11-30', month: '2026-12' });
    expect(windowOf('2027-01-03')).toEqual({ from: '2026-01-01', to: '2026-12-31', month: '2027-01' });
  });
  it('keeps only the days of the window', () => {
    const t = table(10, () => ({ sleep: 400 }));
    expect([...inWindow(t, '2026-01-07', '2026-01-09').keys()]).toEqual(['2026-01-07', '2026-01-08', '2026-01-09']);
  });
  it('counts weekdays from Monday and writes clock times', () => {
    expect(weekdayOf('2026-01-05')).toBe(0);
    expect(weekdayOf('2026-01-11')).toBe(6);
    expect(clockOf(1350)).toBe('22:30');
    expect(clockOf(1530)).toBe('01:30');
  });
});

describe('ideal week: the rules', () => {
  it('gives the bedtime of the group with the longest sleep and names the shortest', () => {
    const t = table(2 * MIN_NIGHTS, (i) => (i % 2 ? { sleep: 450, hrv: 70, night: { start: '22:05', end: '05:40' } } : { sleep: 300, hrv: 50, night: { start: '01:50', end: '07:00' } }));
    const r = bedRule(t);
    expect(r.bed).toBe('22:30');
    expect(r.best).toBe(0);
    expect(r.worst).toBe(3);
    expect(r.groups[0].sleep).toBe(450);
    expect(r.wake).toBe('05:40');
  });
  it('says nothing with too few nights or when the longest nights begin after 01:30', () => {
    expect(bedRule(table(10, () => ({ sleep: 420, hrv: 60, night: { start: '22:00', end: '05:00' } })))).toBeNull();
    const late = table(2 * MIN_NIGHTS, (i) => (i % 2 ? { sleep: 300, hrv: 60, night: { start: '22:05', end: '03:05' } } : { sleep: 480, hrv: 60, night: { start: '02:00', end: '10:00' } }));
    expect(bedRule(late)).toBeNull();
  });
  it('leaves out a rule whose groups hardly differ', () => {
    const t = table(120, (i) => ({ acts: i % 3 === 0 ? bike(2) : [], sleep: i % 3 === 1 ? 410 : 400, hrv: 60 }));
    expect(rideRule(t)).toBeNull();
    const h = table(160, (i) => ({ azm: i % 4 < 3 ? HARD_AZM + 10 : 5, hrv: i % 4 === 3 ? 65 : 66 }));
    expect(hardRule(h)).toBeNull();
  });
  it('compares the night after a day on the bike with a day without', () => {
    // every third day a ride of 2 h; the night after it is longer
    const t = table(120, (i) => ({ acts: i % 3 === 0 ? bike(i % 6 === 0 ? 4 : 2) : [], sleep: i % 3 === 1 ? 460 : 400, hrv: i % 3 === 1 ? 72 : 60 }));
    const r = rideRule(t);
    expect(r.ride.n).toBeGreaterThanOrEqual(MIN_NIGHTS);
    expect(r.ride.sleep).toBe(460);
    expect(r.none.sleep).toBe(400);
  });
  it('compares the HRV after the third hard day in a row with the first and second', () => {
    // blocks of four days: three hard days, one easy; the morning after the third hard day is low
    const t = table(160, (i) => ({ azm: i % 4 < 3 ? HARD_AZM + 10 : 5, hrv: i % 4 === 3 ? 48 : 66 }));
    const r = hardRule(t);
    expect(r.third.hrv).toBe(48);
    expect(r.early.hrv).toBe(66);
    expect(r.third.n).toBeGreaterThanOrEqual(8);
  });
  it('compares whole weeks with many bike days against weeks with few', () => {
    // even weeks: four bike days and longer nights; odd weeks: no bike day
    const t = table(7 * 12, (i) => {
      const w = Math.floor(i / 7);
      const many = w % 2 === 0;
      return { acts: many && i % 7 < 4 ? bike(1) : [], sleep: many ? 450 : 390, hrv: many ? 70 : 60 };
    });
    const r = bikeWeeks(t);
    expect(r.many.n).toBe(6);
    expect(r.few.n).toBe(6);
    expect(r.many.sleep).toBe(450);
    expect(r.few.sleep).toBe(390);
  });
});

describe('ideal week: the seven days', () => {
  // Saturday has the most sport, Friday the least: Friday is the rest day, Saturday the long ride
  const sport = [1, 0.2, 1, 1, 0.1, 3, 1.5];
  const t = table(7 * 10, (i, d) => ({ time: sport[weekdayOf(d)] * 3600, night: { start: '22:40', end: '06:10' }, sleep: 420, hrv: 60, steps: 9000 }));
  const wd = weekdays(t);
  it('reads each weekday', () => {
    expect(wd).toHaveLength(7);
    expect(wd[5].sportH).toBeCloseTo(3);
    expect(wd[0].wake).toBe(370);
    expect(wd[0].steps).toBe(9000);
  });
  it('puts the long ride on the busiest day, the rest day on the quietest, and the bedtime once', () => {
    const w = idealWeek({ wd, bed: { bed: '22:30', wake: '05:50' }, plan: { fixes: { tennis: [{ d: 6, t: '15:00' }] } } });
    expect(w.long).toBe(5);
    expect(w.rest).toBe(4);
    expect(w.days[5].items).toEqual([{ kind: 'long', t: '07:40' }]);
    expect(w.days[4].items).toEqual([{ kind: 'rest' }]);
    expect(w.days[6].items[0]).toEqual({ kind: 'fix', type: 'tennis', t: '15:00' });
    expect([w.bed, w.wake]).toEqual(['22:30', '05:50']);
    expect(idealWeek({ wd }).bed).toBeNull();
    // once taken into the plan, the fixed rest of that day is not shown twice
    expect(idealWeek({ wd, plan: { fixes: { rest: [{ d: 4, t: '10:00' }, { d: 1, t: '10:00' }] } } }).days.map((d) => d.items.map((x) => x.kind))).toEqual([[], ['fix'], [], [], ['rest'], ['long'], []]);
  });
  it('places neither when the weekdays hardly differ', () => {
    const flat = weekdays(table(70, () => ({ time: 3600 })));
    const w = idealWeek({ wd: flat });
    expect(w.long).toBeNull();
    expect(w.rest).toBeNull();
  });
  it('takes the rest day and the long ride into the plan and keeps the rest', () => {
    const cfg = { hours: 10, counts: { bikeOut: 2, rest: 2 }, fixes: { rest: [{ d: 4, t: '10:00' }, { d: 1, t: '10:00' }] }, wishes: { bikeOut: [{ d: 2, t: '11:00' }, { d: 5, t: '13:00' }] } };
    const next = applyIdeal(cfg, { long: 5, rest: 1, longT: '07:40' });
    expect(next.fixes.rest).toEqual([{ d: 1, t: '10:00' }, { d: 4, t: '10:00' }]);
    expect(next.wishes.bikeOut).toEqual([{ d: 5, t: '07:40' }, { d: 2, t: '11:00' }]);
    expect(next.counts).toEqual({ bikeOut: 2, rest: 2 });
    expect(next.hours).toBe(10);
    expect(cfg.fixes.rest).toHaveLength(2); // the old config stays as it was (for Undo)
    expect(applyIdeal({}, { long: 0, rest: 3 }).counts).toEqual({ rest: 1, bikeOut: 1 });
  });
});

describe('eating in Zusammenhänge', () => {
  it('turns «spät gegessen» into 1 and 0 and «gut gegessen» into its scale', () => {
    const rows = [
      { qid: 'koerper.spaet', day: '2026-11-02', value: 'yes', at: '2026-11-02T07:00' },
      { qid: 'koerper.spaet', day: '2026-11-03', value: 'no', at: '2026-11-03T07:00' },
      { qid: 'koerper.essen', day: '2026-11-02', value: 4, at: '2026-11-02T20:00' },
    ];
    const s = seriesOf({ rows });
    expect(s.late).toEqual({ '2026-11-02': 1, '2026-11-03': 0 });
    expect(s.eat).toEqual({ '2026-11-02': 4 });
  });
  it('compares a late meal with the night of the same morning', () => {
    expect(PAIRS.filter((p) => p.x === 'late' || p.x === 'eat').map((p) => [p.id, p.lag])).toEqual([['late-sleep', 0], ['late-hrv', 0], ['eat-sleep', 1], ['eat-recov', 1], ['late-recov', 0]]);
    const rows = [];
    const health = [];
    for (let i = 0; i < 40; i++) {
      const day = addDays('2026-10-01', i);
      const late = i % 2 === 0;
      rows.push({ qid: 'koerper.spaet', day, value: late ? 'yes' : 'no', at: `${day}T07:00` });
      health.push({ date: day, sleep: { asleepMin: late ? 330 + (i % 5) : 450 + (i % 5) } });
    }
    const days = rows.map((r) => r.day);
    const x = insights(seriesOf({ rows, health, days }), '2026-11-09').find((p) => p.id === 'late-sleep');
    expect(x.shown).toBe(true);
    expect(x.hi.mean).toBeLessThan(x.lo.mean);
  });
});
