// Paket M «3 Beobachtungen pro Woche» (#294, #14, #247): the pure rules of lib/lernen/beobachtungen.js.
// Fictional data only (test_data_gtp_); calendar days, never «now + n × 24 h».
import { describe, it, expect } from 'vitest';
import { weekKey, dueMonday, isReady, obsOf, freeze, setKind, olderWeeks, daysOf, compare, candidates, pickThree, weekView, repeats, recentOf, weekSig, THEMES, themed, allOf, KINDS, PER_WEEK, MIN_DAYS } from '../src/lib/lernen/beobachtungen.js';
import { shiftDay, isoWeek } from '../src/lib/training.js';

const P = 'test_data_gtp_';
const MON = '2026-10-12';
const SUN = '2026-10-18';
const act = (id, day, f = {}) => ({ id: `${P}${id}`, day, time: '07:30', name: `${P}Runde`, type: 'Ride', kind: 'bike', km: 40, hm: 400, movingS: 5400, ...f });

/** Eleven calm weeks (Tuesday and Saturday, every other Saturday a long one), then a full week Monday–Friday. */
export function sample() {
  const acts = [];
  const long = new Set();
  for (let w = 1; w <= 11; w++) {
    const m = shiftDay(MON, -7 * w);
    acts.push(act(`t${w}`, shiftDay(m, 1)));
    const sat = shiftDay(m, 5);
    if (w % 2) {
      acts.push(act(`s${w}`, sat, { km: 110, movingS: 5 * 3600 }));
      long.add(sat);
    } else acts.push(act(`s${w}`, sat));
  }
  for (let i = 0; i < 5; i++) acts.push(act(`w${i}`, shiftDay(MON, i), { movingS: 4000 }));
  const ride = new Set(acts.map((a) => a.day));
  const health = [];
  for (let d = shiftDay(SUN, -90); d <= SUN; d = shiftDay(d, 1)) {
    const after = [1, 2, 3].some((k) => long.has(shiftDay(d, -k)));
    health.push({ date: d, sleep: { asleepMin: ride.has(shiftDay(d, -1)) ? 480 + (d.endsWith('5') ? 5 : 0) : 420 + (d.endsWith('3') ? 6 : 0) }, restingHr: after ? 58 : 52 + (d.endsWith('7') ? 1 : 0), steps: 8000 });
  }
  return { acts, health, trips: [], rides: [], answers: [], checks: [], log: [], flowActs: [] };
}

describe('weeks', () => {
  it('the key is the ISO year and week', () => {
    expect(weekKey(MON)).toBe('2026-W42');
    expect(weekKey('2026-12-28')).toBe('2026-W53');
    expect(weekKey('2027-01-04')).toBe('2027-W01');
    expect(isoWeek('2027-01-04')).toBe(1); // training.js: the noon offset counted one week too many
    expect(isoWeek('2026-10-12')).toBe(42);
  });
  it('due: on a Sunday the running week, otherwise the one that ended last Sunday', () => {
    expect(dueMonday(SUN)).toBe(MON);
    expect(dueMonday('2026-10-19')).toBe(MON);
    expect(dueMonday('2026-10-17')).toBe('2026-10-05');
    expect(isReady(MON, '2026-10-17')).toBe(false);
    expect(isReady(MON, SUN)).toBe(true);
  });
});

describe('the record', () => {
  it('defaults, freeze, hide a kind, older weeks', () => {
    expect(obsOf(null)).toEqual({ on: true, weeks: {}, done: [], offKinds: [] });
    let v = freeze(null, '2026-10-05', [{ kind: 'week', key: 'week-km-more', vars: {} }]);
    v = freeze(v, MON, [{ kind: 'sleep', key: 'sleep-min-more', vars: {} }]);
    expect(Object.keys(v.weeks)).toEqual(['2026-W41', '2026-W42']);
    v = setKind(v, 'week', false);
    expect(v.offKinds).toEqual(['week']);
    expect(olderWeeks(v, shiftDay(MON, 7)).map((w) => w.key)).toEqual(['2026-W42']); // W41 holds only a hidden kind
    expect(setKind(v, 'week', true).offKinds).toEqual([]);
  });
});

describe('the days and comparisons', () => {
  it('ride days, long efforts (4 h or 80 km, a trip of two days) and Fitbit values', () => {
    const d = daysOf({ ...sample(), trips: [{ id: `${P}tr`, startDate: '2026-07-01', days: 2 }] });
    expect(d.ride.has(shiftDay(MON, 1))).toBe(true);
    expect(d.long.has('2026-07-02')).toBe(true); // the trip's last day
    expect(d.long.has(shiftDay(MON, -2))).toBe(true); // Saturday of the week before, 5 h
    expect(d.sleepMin.get(SUN)).toBeGreaterThan(0);
  });
  it('a comparison needs MIN_DAYS in each group', () => {
    expect(compare([1, 2, 3], [1, 2, 3, 4]).ok).toBe(false);
    const c = compare([8, 8, 9, 9], [5, 5, 6, 6]);
    expect(c).toMatchObject({ ok: true, a: 8.5, b: 5.5, diff: 3 });
    expect(MIN_DAYS).toBe(4);
  });
});

describe('the three of a week', () => {
  it('three of different kinds, the strongest first, each with a chart', () => {
    const { list } = pickThree(sample(), MON, SUN);
    expect(list).toHaveLength(PER_WEEK);
    expect(new Set(list.map((o) => o.kind)).size).toBe(PER_WEEK);
    for (const o of list) {
      expect(KINDS).toContain(o.kind);
      expect(o.chart.type === 'bars' ? o.chart.bars.length : 2).toBeGreaterThan(1);
      expect(o.score).toBeGreaterThan(0);
    }
    expect(list[0].score).toBeGreaterThanOrEqual(list[2].score);
  });
  it('finds sleep after riding (#14) and the days after a long tour (#247)', () => {
    const { list } = candidates(sample(), MON, SUN);
    const sleep = list.find((o) => o.kind === 'sleep');
    expect(sleep.key).toBe('sleep-min-more');
    expect(sleep.vars.a).toBeGreaterThan(sleep.vars.b);
    const after = list.find((o) => o.kind === 'after');
    expect(after.key).toBe('after-rhr-more');
    expect(after.vars).toMatchObject({ a: 58 });
    expect(after.chart.bars[0].v).toBeLessThan(after.chart.bars[1].v);
  });
  it('the streak and the week against the usual', () => {
    const { list } = candidates(sample(), MON, SUN);
    expect(list.find((o) => o.kind === 'streak')).toMatchObject({ key: 'streak-run', vars: { n: 5 } });
    expect(list.find((o) => o.kind === 'week')?.key).toMatch(/^week-(hours|km|days)-more$/);
    expect(list.find((o) => o.kind === 'time')).toMatchObject({ key: 'time-part', vars: { part: 'morning' } });
  });
  it('mood on meditation days against the others', () => {
    const data = sample();
    data.flowActs = [{ id: 'meditation', ring: 'mind' }];
    for (let i = 0; i < 20; i++) {
      const d = shiftDay(SUN, -i);
      const med = i % 2 === 0;
      if (med) data.log.push({ id: `${P}m${i}`, actId: 'meditation', day: d });
      data.answers.push({ id: `${P}a${i}`, qid: 'spass.stimmung', day: d, value: med ? 8 + (i % 4 === 0 ? 1 : 0) : 6 });
    }
    const m = candidates(data, MON, SUN).list.find((o) => o.kind === 'mind');
    expect(m).toMatchObject({ key: 'mind-more' });
  });
  it('never invents: no data → nothing, every kind «too little data»', () => {
    const r = pickThree({}, MON, SUN);
    expect(r.list).toEqual([]);
    expect(r.few.sort()).toEqual([...KINDS].sort());
  });
  it('a hidden kind stays out', () => {
    const { list } = pickThree(sample(), MON, SUN, { offKinds: ['sleep', 'after'] });
    expect(list.some((o) => o.kind === 'sleep' || o.kind === 'after')).toBe(false);
  });
});

describe('what the week review shows', () => {
  it('waiting before Sunday, live on Sunday (not stored), new on Monday (to store), frozen afterwards', () => {
    expect(weekView(null, sample(), MON, '2026-10-17').state).toBe('waiting');
    // Sunday: shown from today's data, nothing stored yet, so a ride synced later still counts (Noah 01.11.2026)
    const live = weekView(null, sample(), MON, SUN);
    expect(live.state).toBe('live');
    expect(live.store).toBeUndefined();
    expect(live.list).toHaveLength(3);
    const v = weekView(null, sample(), MON, '2026-10-19');
    expect(v.state).toBe('new');
    expect(v.store.weeks['2026-W42']).toHaveLength(3);
    expect(v.store.done).toEqual(['2026-W42']);
    // more data later does not change a frozen week
    const later = weekView(v.store, { ...sample(), health: [] }, MON, '2026-10-21');
    expect(later.state).toBe('frozen');
    expect(later.list.map((o) => o.key)).toEqual(v.list.map((o) => o.key));
  });
  it('a week an older version froze on its Sunday is worked out again once; older weeks stay as they are', () => {
    const old = { on: true, offKinds: [], weeks: { '2026-W42': [{ kind: 'week', key: 'week-hours-less', vars: {} }] } };
    expect(weekView(old, sample(), MON, '2026-10-19').state).toBe('new');
    expect(weekView(old, sample(), MON, '2026-11-30').state).toBe('frozen');
  });
  it('the running week meets the same days of the weeks before, never a whole week', () => {
    // Wednesday: this week has 3 rides in 3 days, the weeks before one ride in their first 3 days
    const r = candidates(sample(), MON, '2026-10-14');
    const week = r.list.find((o) => o.kind === 'week');
    expect(week?.chart.upto).toBe(3);
    expect(week?.vars.upto).toBe('2026-10-14');
  });
  it('days were active but nothing measured: no «100 % less»', () => {
    const base = sample();
    const data = { ...base, acts: base.acts.filter((a) => a.day < MON), log: [{ id: `${P}l`, actId: 'yoga', day: MON, at: `${MON}T07:00:00.000Z`, n: 1 }], flowActs: [{ id: 'yoga', ring: 'move', icon: 'yoga', goals: [] }] };
    const c = candidates(data, MON, '2026-10-14');
    // km stays out (no ride, no «100 % less»); hours now count the yoga tick as «ca.» 1 h (one calculation, Noah 22.11.2026 «1a»), never as 0
    expect(c.list.find((o) => o.kind === 'week' && /km/.test(o.key))).toBeUndefined();
    const hours = c.list.find((o) => o.kind === 'week' && /hours/.test(o.key));
    if (hours) expect(hours.vars.a).toBeGreaterThan(0);
  });
  it('off, and thin when nothing has enough data (nothing stored)', () => {
    expect(weekView({ on: false }, sample(), MON, SUN).state).toBe('off');
    const thin = weekView(null, {}, MON, SUN);
    expect(thin.state).toBe('thin');
    expect(thin.store).toBeUndefined();
  });
});

describe('body and weather observations (Noah 01.11.2026 «5c»)', () => {
  it('body: resting heart rate of the week against the same days of the four weeks before; none without Fitbit weeks', () => {
    const health = [];
    for (let d = shiftDay(SUN, -40); d <= SUN; d = shiftDay(d, 1)) health.push({ date: d, restingHr: d >= MON ? 60 : 52, steps: 8000 });
    const o = candidates({ ...sample(), health }, MON, SUN).list.find((x) => x.kind === 'body');
    expect(o?.key).toBe('body-rhr-more');
    expect(o.vars).toMatchObject({ a: 60, b: 52 });
    expect(o.chart.bars).toHaveLength(5);
    expect(candidates({ ...sample(), health: [] }, MON, SUN).few).toContain('body');
  });
  it('weather: active share on dry against rainy days; needs enough days of both', () => {
    const weather = {};
    const acts = [];
    for (let i = 0; i < 40; i++) {
      const d = shiftDay(MON, -i);
      const wet = i % 2 === 0;
      weather[d] = { rainMm: wet ? 6 : 0 };
      if (!wet) acts.push(act(`dry${i}`, d));
    }
    const r = candidates({ acts, weather }, MON, SUN);
    const o = r.list.find((x) => x.kind === 'weather');
    expect(o?.key).toBe('weather-dry');
    expect(o.vars).toMatchObject({ a: 100, b: 0 });
    expect(candidates({ acts, weather: {} }, MON, SUN).few).toContain('weather');
  });
});

describe('«Alle Beobachtungen»: every kind under one theme', () => {
  it('no kind is left out and none stands twice', () => {
    const kinds = THEMES.flatMap((t) => t.kinds);
    expect([...kinds].sort()).toEqual([...KINDS].sort());
  });
  it('themed keeps the order of the themes and leaves empty themes out', () => {
    const list = [{ kind: 'weather', key: 'weather-dry' }, { kind: 'week', key: 'week-km-more' }, { kind: 'sleep', key: 'sleep-min-more' }];
    expect(themed(list).map((t) => [t.key, t.list.map((o) => o.kind)])).toEqual([['sport', ['week']], ['body', ['sleep']], ['mind', ['weather']]]);
    expect(themed([])).toEqual([]);
  });
  it('allOf gives every candidate (more than the three), leaves hidden kinds out and works out nothing for the store', () => {
    const all = allOf(null, sample(), MON, SUN);
    expect(all.list.length).toBeGreaterThanOrEqual(PER_WEEK);
    expect(all.themes.flatMap((t) => t.list).length).toBe(all.list.length);
    const hid = allOf({ offKinds: ['sleep'] }, sample(), MON, SUN);
    expect(hid.list.some((o) => o.kind === 'sleep')).toBe(false);
    expect(hid.hidden).toEqual(['sleep']);
  });
});

describe('calm over the weeks (Noah 09.12.2026)', () => {
  const obs = (key, vars) => ({ kind: 'after', key, vars });
  it('the same sentence with nearly the same numbers is a repeat, a new number or weekday is not', () => {
    const a = obs('after-rhr-more', { a: 51, b: 48, n: 5 });
    expect(repeats(a, [obs('after-rhr-more', { a: 51, b: 48, n: 5 })])).toBe(true);
    expect(repeats(a, [obs('after-rhr-more', { a: 52, b: 48, n: 5 })])).toBe(true); // within 10 %
    expect(repeats(a, [obs('after-rhr-more', { a: 58, b: 48, n: 5 })])).toBe(false);
    expect(repeats(a, [obs('after-rhr-less', { a: 51, b: 48, n: 5 })])).toBe(false);
    expect(repeats({ kind: 'time', key: 'time-day', vars: { i: 5, p: 40, n: 30 } }, [{ kind: 'time', key: 'time-day', vars: { i: 2, p: 40, n: 30 } }])).toBe(false);
    expect(repeats(a, [])).toBe(false);
  });
  it('recentOf reads the four weeks before a Monday', () => {
    const rec = { weeks: { [weekKey(shiftDay(MON, -7))]: [obs('a', {})], [weekKey(shiftDay(MON, -28))]: [obs('b', {})], [weekKey(shiftDay(MON, -35))]: [obs('c', {})], [weekKey(MON)]: [obs('d', {})] } };
    expect(recentOf(rec, MON).map((o) => o.key)).toEqual(['a', 'b']);
  });
  it('pickThree leaves out what the weeks before showed and takes the next best kind', () => {
    const first = pickThree(sample(), MON, SUN);
    const again = pickThree(sample(), MON, SUN, { recent: first.list });
    expect(again.list.some((o) => repeats(o, first.list))).toBe(false);
    expect(again.list.length).toBeLessThan(4);
  });
  it('a week with nothing recorded gives no «0 h, 100 % less»', () => {
    const empty = { ...sample(), acts: sample().acts.filter((a) => a.day < MON) };
    expect(candidates(empty, MON, SUN).list.some((o) => o.kind === 'week')).toBe(false);
  });
  it('a frozen week is worked out again when its numbers changed (late sync), and not when they stayed', () => {
    const v = weekView(null, sample(), MON, '2026-10-19');
    expect(v.store.weeks['2026-W42'][0].sig).toBe(weekSig(sample(), MON));
    expect(weekView(v.store, sample(), MON, '2026-11-30').state).toBe('frozen');
    const lateRide = { ...sample(), acts: [...sample().acts, act('late', SUN, { movingS: 7200 })] };
    expect(weekView(v.store, lateRide, MON, '2026-11-30').state).toBe('new');
  });
  it('an old record that says «0 h» for a week with data is worked out again', () => {
    const old = { on: true, offKinds: [], done: ['2026-W42'], weeks: { '2026-W42': [{ kind: 'week', key: 'week-hours-less', vars: { a: 0, b: 4.3, p: 100 } }] } };
    expect(weekView(old, sample(), MON, '2026-11-30').state).toBe('new');
  });
});

describe('sports: how often, records, the morning after (Noah «3a» 09.12.2026)', () => {
  const tennis = { id: `${P}tennis`, name: 'Tennis', ring: 'move', perTap: 1 };
  const gym = { id: `${P}gym`, name: 'Gym', ring: 'move', perTap: 1 };
  const tick = (act, day) => ({ id: `${P}l-${act.id}-${day}`, actId: act.id, day });
  // without the rides of sample(): cycling would be the sport that is done most
  const base = () => ({ ...sample(), acts: [] });
  const withRides = () => sample();
  it('often: 3 days of a sport this week, never so many before → «as often as never before»', () => {
    const log = [];
    for (let w = 1; w <= 11; w++) log.push(tick(tennis, shiftDay(MON, -7 * w + 2)));
    for (const i of [0, 2, 4]) log.push(tick(tennis, shiftDay(MON, i)));
    const o = candidates({ ...base(), flowActs: [tennis], log }, MON, SUN).list.find((x) => x.kind === 'often');
    expect(o?.key).toBe('often-never');
    expect(o?.vars).toMatchObject({ n: 3, sport: 'Tennis', std: 0 });
    expect(o?.chart.bars).toHaveLength(8);
  });
  it('often: the last week with so many days was six weeks ago → «since 6 weeks»; fewer than 2 days is no observation', () => {
    const log = [0, 2, 4].map((i) => tick(tennis, shiftDay(MON, i))).concat([0, 2, 4].map((i) => tick(tennis, shiftDay(MON, -42 + i))), [tick(tennis, shiftDay(MON, -70))]);
    const o = candidates({ ...base(), flowActs: [tennis], log }, MON, SUN).list.find((x) => x.kind === 'often');
    expect(o?.key).toBe('often-since');
    expect(o?.vars.since).toBe(6);
    const one = candidates({ ...base(), flowActs: [tennis], log: [tick(tennis, shiftDay(MON, 1))] }, MON, SUN).list.find((x) => x.kind === 'often');
    expect(one).toBeUndefined();
  });
  it('often: a sport known only to Strava gets the standard name (to translate), a ski tour act merges with Strava ski days', () => {
    const ski = { id: `${P}ski`, name: 'Skitour', ring: 'move', perTap: 1 };
    const acts = [act('sk-old', shiftDay(MON, -70), { type: 'BackcountrySki', kind: 'other', km: 12, movingS: 9000 }), ...[0, 1, 2].map((i) => act(`sk${i}`, shiftDay(MON, i), { type: 'BackcountrySki', kind: 'other', km: 12, movingS: 9000 }))];
    const o = candidates({ ...base(), acts, flowActs: [ski], log: [tick(ski, shiftDay(MON, 1))] }, MON, SUN).list.find((x) => x.kind === 'often');
    expect(o?.vars).toMatchObject({ n: 3, sport: 'Skitour', std: 0 }); // the day of the tick and a Strava day are one day
    const std = candidates({ ...base(), acts }, MON, SUN).list.find((x) => x.kind === 'often');
    expect(std?.vars).toMatchObject({ sport: 'Ski touring', std: 1 });
  });
  it('record: the longest ride for many weeks, or ever', () => {
    const big = act('big', shiftDay(MON, 1), { km: 150, hm: 900, movingS: 6 * 3600 });
    const acts = [...withRides().acts, act('first', shiftDay(MON, -100), { km: 30, hm: 100 }), big];
    const never = candidates({ ...withRides(), acts }, MON, SUN).list.find((x) => x.kind === 'record');
    expect(never?.key).toBe('record-long-never');
    const older = act('old', shiftDay(MON, -70), { km: 160, hm: 1000 });
    const since = candidates({ ...withRides(), acts: [...acts, older] }, MON, SUN).list.find((x) => x.kind === 'record');
    expect(since?.key).toBe('record-long');
    expect(since?.vars.since).toBe(10);
    expect(since?.vars.a).toBe(150);
    // a ride that is not the biggest for eight weeks says nothing
    const near = act('near', shiftDay(MON, -14), { km: 160, hm: 2000 });
    expect(candidates({ ...withRides(), acts: [...acts, near] }, MON, SUN).list.some((x) => x.kind === 'record' && x.key.startsWith('record-long'))).toBe(false);
  });
  it('effect: sleep on the morning after the gym against other mornings; riding is left to its own kind', () => {
    const days = Array.from({ length: 12 }, (_, i) => shiftDay(MON, -6 * i - 3));
    const log = days.map((d) => tick(gym, d));
    const health = [];
    for (let d = shiftDay(SUN, -90); d <= SUN; d = shiftDay(d, 1)) health.push({ date: d, sleep: { asleepMin: days.includes(shiftDay(d, -1)) ? 510 + (d.endsWith('4') ? 4 : 0) : 420 + (d.endsWith('3') ? 8 : 0) }, restingHr: 52, steps: 8000 });
    const o = candidates({ ...base(), flowActs: [gym], log, health }, MON, SUN).list.find((x) => x.kind === 'effect');
    expect(o?.key).toBe('effect-sleep-more');
    expect(o?.vars).toMatchObject({ sport: 'Gym', std: 0 });
    expect(o?.vars.diff).toBeGreaterThanOrEqual(60);
    expect(o?.chart.type).toBe('two');
    // no sport ticked: «too little data», never guessed
    expect(candidates({ ...base(), log: [] }, MON, SUN).few).toContain('often');
  });
});

describe('body: sleep before rest days, bedtime after training days (Noah «2a» 09.12.2026)', () => {
  const nights = (f) => {
    const health = [];
    for (let d = shiftDay(SUN, -90); d <= SUN; d = shiftDay(d, 1)) health.push({ date: d, restingHr: 52, steps: 8000, sleep: f(d) });
    return health;
  };
  const actDays = new Set(sample().acts.map((a) => a.day));
  const trained = (d) => actDays.has(d); // d = the day you wake up; the night before it belongs to d−1
  const after = (d) => actDays.has(shiftDay(d, -1)); // the night after a training day
  it('rest: after training days you sleep 55 minutes longer → «rest-more»; a small difference says nothing', () => {
    const data = { ...sample(), health: nights((d) => ({ asleepMin: trained(d) ? 475 + (d.endsWith('5') ? 4 : 0) : 420 + (d.endsWith('3') ? 6 : 0) })) };
    const o = candidates(data, MON, SUN).list.find((x) => x.kind === 'rest');
    expect(o?.key).toBe('rest-more');
    expect(o?.vars.diff).toBeGreaterThanOrEqual(45);
    expect(o?.chart).toMatchObject({ type: 'two', unit: 'min' });
    const flat = { ...sample(), health: nights((d) => ({ asleepMin: 450 + (d.endsWith('3') ? 6 : 0) })) };
    expect(candidates(flat, MON, SUN).list.some((x) => x.kind === 'rest')).toBe(false);
  });
  it('bed: later to bed after training days → «bed-later» with clock times; no start time → too little data', () => {
    const data = { ...sample(), health: nights((d) => ({ asleepMin: 450, start: after(d) ? '23:40' : '22:20' })) };
    const o = candidates(data, MON, SUN).list.find((x) => x.kind === 'bed');
    expect(o?.key).toBe('bed-later');
    expect(o?.vars.a).toBeGreaterThan(o?.vars.b);
    expect(o?.chart.unit).toBe('clock');
    const none = candidates({ ...sample(), health: nights(() => ({ asleepMin: 450 })) }, MON, SUN);
    expect(none.few).toContain('bed');
  });
});

describe('patterns: the same week a year ago, variety, two sports, hard days, friends (Noah «3a» 09.12.2026)', () => {
  const act1 = (id, name, ring = 'move') => ({ id: `${P}${id}`, name, ring, perTap: 1 });
  const tennis = act1('tn', 'Tennis');
  const gym = act1('gy', 'Gym');
  const squash = act1('sq', 'Squash');
  const tick = (a, day) => ({ id: `${P}l-${a.id}-${day}`, actId: a.id, day });
  const base = () => ({ ...sample(), acts: [] });
  const weeksBack = (n) => Array.from({ length: n }, (_, i) => shiftDay(MON, -7 * (i + 1)));
  it('lastyear: the same days a year ago were much quieter → km «more» than a year ago', () => {
    const old = [act('y1', shiftDay(MON, -364 + 1), { km: 20, movingS: 3000 }), act('y2', shiftDay(MON, -364 + 3), { km: 20, movingS: 3000 })];
    const o = candidates({ ...sample(), acts: [...sample().acts, ...old] }, MON, SUN).list.find((x) => x.kind === 'lastyear');
    expect(o?.key).toBe('lastyear-km-more');
    expect(o?.vars.p).toBeGreaterThanOrEqual(100);
    expect(o?.chart.type).toBe('two');
    // nothing a year ago: «too little data», never guessed
    expect(candidates(sample(), MON, SUN).few).toContain('lastyear');
  });
  it('balance: three sports this week against one every week before → «more»; the other way round → «fewer»', () => {
    const wk = (sports) => sports.map((a, i) => tick(a, shiftDay(MON, i)));
    const one = weeksBack(11).map((m) => tick(tennis, shiftDay(m, 1)));
    const more = candidates({ ...base(), flowActs: [tennis, gym, squash], log: [...one, ...wk([tennis, gym, squash])] }, MON, SUN).list.find((x) => x.kind === 'balance');
    expect(more?.key).toBe('balance-more');
    expect(more?.vars).toMatchObject({ a: 3, b: 1 });
    const three = weeksBack(11).flatMap((m) => [tennis, gym, squash].map((a, i) => tick(a, shiftDay(m, i + 1))));
    const fewer = candidates({ ...base(), flowActs: [tennis, gym, squash], log: [...three, ...wk([tennis])] }, MON, SUN).list.find((x) => x.kind === 'balance');
    expect(fewer?.key).toBe('balance-fewer');
    expect(fewer?.vars).toMatchObject({ a: 1, b: 3 });
  });
  it('double: two sports on one day, never before → «never»; eight weeks ago the last one → «since 8 weeks»', () => {
    const single = weeksBack(11).map((m) => tick(tennis, shiftDay(m, 1)));
    const now = [tick(tennis, shiftDay(MON, 2)), tick(gym, shiftDay(MON, 2))];
    const never = candidates({ ...base(), flowActs: [tennis, gym], log: [...single, ...now] }, MON, SUN).list.find((x) => x.kind === 'double');
    expect(never?.key).toBe('double-never');
    const d8 = shiftDay(MON, -56 + 3);
    const since = candidates({ ...base(), flowActs: [tennis, gym], log: [...single, ...now, tick(tennis, d8), tick(gym, d8)] }, MON, SUN).list.find((x) => x.kind === 'double');
    expect(since?.key).toBe('double-since');
    expect(since?.vars.since).toBe(8);
    // a double only last week: not new, no sentence
    const d1 = shiftDay(MON, -7 + 3);
    expect(candidates({ ...base(), flowActs: [tennis, gym], log: [...single, ...now, tick(tennis, d1), tick(gym, d1)] }, MON, SUN).list.some((x) => x.kind === 'double')).toBe(false);
  });
  it('rhythm: a day off after every hard day, then two hard days in a row → «pair»; without a pair → «rest»', () => {
    const hard = (id, day) => act(id, day, { movingS: 8000, km: 30 });
    const sats = weeksBack(10).map((m, i) => hard(`h${i}`, shiftDay(m, 5)));
    const pair = candidates({ ...base(), acts: [...sats, hard('p1', MON), hard('p2', shiftDay(MON, 1))] }, MON, SUN).list.find((x) => x.kind === 'rhythm');
    expect(pair?.key).toBe('rhythm-pair');
    expect(pair?.vars).toMatchObject({ p: 100, n: 10 });
    const rest = candidates({ ...base(), acts: sats }, MON, SUN).list.find((x) => x.kind === 'rhythm');
    expect(rest?.key).toBe('rhythm-rest');
    // too few hard days: too little data
    expect(candidates(base(), MON, SUN).few).toContain('rhythm');
  });
  it('friends: better mood on days with friends; without the sport «Friends» → too little data', () => {
    const friends = act1('fr', 'Freunde', 'rest');
    const data = base();
    data.flowActs = [friends];
    for (let i = 0; i < 20; i++) {
      const d = shiftDay(SUN, -i);
      const f = i % 2 === 0;
      if (f) data.log.push(tick(friends, d));
      data.answers.push({ id: `${P}fa${i}`, qid: 'spass.stimmung', day: d, value: f ? 8 + (i % 4 === 0 ? 1 : 0) : 6 });
    }
    expect(candidates(data, MON, SUN).list.find((x) => x.kind === 'friends')).toMatchObject({ key: 'friends-more' });
    expect(candidates(base(), MON, SUN).few).toContain('friends');
  });
});

