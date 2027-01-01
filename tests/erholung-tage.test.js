// Bereich: Training, Woche und Challenge
// «Der Wochenplan lernt mit» (Noah «1c 2c 3b 4a 5b» 30.12.2026): which unit the week proposes on which day, what is remembered, the felt side. Fictional data only.
import { describe, it, expect } from 'vitest';
import { shiftDays } from '../src/lib/daymath.js';
import { tageVorschlaege, neverKey, hardSession, MAX_HARD, LIGHT_MINS, HARD_FALLBACK } from '../src/lib/erholung/tage.js';
import { neverOf, withNever, withoutNever, partsOf, NEVER_KEY } from '../src/lib/erholung/lernen.js';
import { gefuehlNach, DIP_POINTS } from '../src/lib/erholung/gefuehl.js';

const MON = '2026-12-28';
const week7 = Array.from({ length: 7 }, (_, i) => shiftDays(MON, i));
const [mo, di, mi, don, fr, sa, so] = week7;
const base = { week7, today: mi, level: 'normal', ideal: { long: 5, longMins: 200 } };

describe('tageVorschlaege: hard days', () => {
  it('proposes the long day of the ideal week as a hard unit, with its minutes rounded to 15', () => {
    const r = tageVorschlaege({ ...base, wet: { [sa]: false } });
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ key: `t|hard|${sa}`, src: 'tag', kind: 'hard', day: sa, mins: 195, zone: 4 });
    expect(r[0].why).toContain('ideal-long');
    expect(r[0].why).toContain('dry');
  });
  it('without a long day in the ideal week and without a fresh answer, nothing is proposed', () => {
    expect(tageVorschlaege({ ...base, ideal: null })).toEqual([]);
    expect(tageVorschlaege({ ...base, ideal: { long: null } })).toEqual([]);
  });
  it('uses the fallback minutes when the ideal week gives none', () => {
    expect(tageVorschlaege({ ...base, ideal: { long: 5 } })[0].mins).toBe(HARD_FALLBACK);
  });
  it('no hard unit on a wet day', () => {
    expect(tageVorschlaege({ ...base, wet: { [sa]: true } })).toEqual([]);
  });
  it('no hard unit next to a hard day, planned or ridden', () => {
    expect(tageVorschlaege({ ...base, sessions: [{ day: fr, kind: 'bike', mins: 60, zone: 5 }] })).toEqual([]);
    expect(tageVorschlaege({ ...base, sessions: [{ day: so, kind: 'bike', mins: 200 }] })).toEqual([]);
    expect(tageVorschlaege({ ...base, ridden: [fr] })).toEqual([]);
    expect(tageVorschlaege({ ...base, sessions: [{ day: don, kind: 'bike', mins: 60, name: 'Tempo: 3 × 15 min' }], ideal: { long: 4 } })).toEqual([]);
  });
  it('a day that holds a unit already, a past day and a holiday get nothing', () => {
    expect(tageVorschlaege({ ...base, sessions: [{ day: sa, kind: 'bike', mins: 45 }] })).toEqual([]);
    expect(tageVorschlaege({ ...base, today: so, week7 })).toEqual([]);
    expect(tageVorschlaege({ ...base, free: [sa] })).toEqual([]);
  });
  it('a fresh answer on a week without a hard day proposes today', () => {
    const r = tageVorschlaege({ ...base, ideal: null, level: 'hard' });
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ kind: 'hard', day: mi });
    expect(r[0].why).toEqual(['fresh', 'no-hard']);
  });
  it('not today when the week has a hard day already, and never more than MAX_HARD', () => {
    expect(tageVorschlaege({ ...base, ideal: null, level: 'hard', sessions: [{ day: di, kind: 'bike', mins: 60, zone: 4 }] })).toEqual([]);
    const many = [{ day: mo, mins: 160 }, { day: don, mins: 160 }];
    expect(MAX_HARD).toBe(2);
    expect(tageVorschlaege({ ...base, sessions: many })).toEqual([]);
  });
});

describe('tageVorschlaege: easy days', () => {
  it('a tired answer makes today an easy unit, and never a hard one', () => {
    for (const level of ['rest', 'easy']) {
      const r = tageVorschlaege({ ...base, level, ideal: { long: 2 } });
      expect(r).toHaveLength(1);
      expect(r[0]).toMatchObject({ kind: 'light', day: mi, mins: LIGHT_MINS, zone: 2, why: ['tired'] });
    }
  });
  it('the days after a long day are easy ones when your body needed them', () => {
    const r = tageVorschlaege({ ...base, ideal: null, ridden: [mo], need: { days: 2, source: 'body' } });
    expect(r.map((x) => [x.kind, x.day, x.why])).toEqual([['light', mi, ['after-long']]]);
  });
  it('the felt side has its own reason', () => {
    const r = tageVorschlaege({ ...base, ideal: null, sessions: [{ day: mi, kind: 'bike', mins: 200 }], need: { days: 1, source: 'felt' } });
    expect(r.map((x) => [x.day, x.why])).toEqual([[don, ['after-felt']]]);
  });
  it('with no need (none or a thin verdict) no easy day is proposed for that reason', () => {
    expect(tageVorschlaege({ ...base, ideal: null, ridden: [mo], need: null })).toEqual([]);
    expect(tageVorschlaege({ ...base, ideal: null, ridden: [mo], need: { days: 0, source: 'body' } })).toEqual([]);
  });
});

describe('remembering: never-suggest', () => {
  it('a remembered weekday and kind never comes again', () => {
    expect(neverKey(sa, 'hard')).toBe('5|hard');
    expect(tageVorschlaege({ ...base, never: ['5|hard'] })).toEqual([]);
    expect(tageVorschlaege({ ...base, never: ['5|light'] })).toHaveLength(1);
    expect(tageVorschlaege({ ...base, level: 'easy', ideal: null, never: ['2|light'] })).toEqual([]);
  });
  it('the record keeps only valid keys, adds once and takes out again', () => {
    expect(NEVER_KEY).toBe('training.tagesart');
    let v = withNever(null, '5|hard');
    v = withNever(v, '5|hard');
    v = withNever(v, '9|hard');
    v = withNever(v, '2|bogus');
    v = withNever(v, '1|light');
    expect(neverOf(v)).toEqual(['5|hard', '1|light']);
    expect(neverOf(withoutNever(v, '5|hard'))).toEqual(['1|light']);
    expect(neverOf({ never: 'x' })).toEqual([]);
    expect(neverOf(null)).toEqual([]);
    expect(partsOf('5|hard')).toEqual({ weekday: 5, kind: 'hard' });
  });
});

describe('hardSession', () => {
  it('zone 4 or 150 minutes make a hard day, a rest entry never', () => {
    expect(hardSession({ zone: 4, mins: 30 })).toBe(true);
    expect(hardSession({ mins: 150 })).toBe(true);
    expect(hardSession({ zone: 2, mins: 60 })).toBe(false);
    expect(hardSession({ rest: true, mins: 200 })).toBe(false);
    expect(hardSession({ name: 'Schwelle: 2 × 20 min', mins: 60 })).toBe(true);
    expect(hardSession({ name: 'Locker ausfahren', mins: 30 })).toBe(false);
  });
});

describe('gefuehlNach', () => {
  const END = '2026-12-20';
  const START = '2026-02-01';
  function build({ drop = 0, rides = 12, answered = true }) {
    const table = new Map();
    const felt = new Map();
    let d = START;
    let i = 0;
    while (d <= END) {
      table.set(d, { day: d, time: 0 });
      d = shiftDays(d, 1);
      i++;
    }
    const rideDays = [];
    for (let k = 0; k < rides; k++) rideDays.push(shiftDays(START, 10 + k * 9));
    for (const r of rideDays) table.get(r).time = 4 * 3600;
    const after = new Set(rideDays.map((r) => shiftDays(r, 1)));
    for (const day of table.keys()) {
      const wob = [0, 1, -1, 0, 1][Math.round(Date.parse(day) / 864e5) % 5];
      if (answered) felt.set(day, { energy: 6 + wob - (after.has(day) ? drop : 0), sleep: 6 });
    }
    return { table, felt };
  }
  it('finds less energy on the morning after a long day', () => {
    const { table, felt } = build({ drop: 2 });
    const r = gefuehlNach(table, felt, '2026-12-29');
    expect(r.verdict).toBe('dip');
    expect(r.days).toBe(1);
    expect(r.steps[0].diff).toBeLessThanOrEqual(-DIP_POINTS);
  });
  it('says none when the mornings after a long day feel as usual', () => {
    const { table, felt } = build({ drop: 0 });
    expect(gefuehlNach(table, felt, '2026-12-29').verdict).toBe('none');
  });
  it('says nothing with few long days or without answers', () => {
    expect(gefuehlNach(...Object.values(build({ drop: 3, rides: 4 })), '2026-12-29').verdict).toBe('thin');
    expect(gefuehlNach(...Object.values(build({ answered: false })), '2026-12-29').verdict).toBe('thin');
  });
});

import { tageEingang } from '../src/lib/erholung/eingang.js';

describe('tageEingang', () => {
  const TODAY = '2026-12-30'; // Wednesday
  const MONDAY = '2026-12-28';
  /** 400 days up to 2026-12-22: 4 hours on every Saturday, a resting pulse that is 4 beats higher on the two days after (when `effect`). */
  function table(effect = false) {
    const t = new Map();
    for (let i = 0; i < 600; i++) {
      const day = shiftDays('2025-06-01', i);
      const wob = ((i * 7919) % 5) - 2;
      t.set(day, { day, rhr: 50 + (wob > 1 ? 1 : 0), hrv: 60 + wob, sleep: 450, time: 0, acts: [] });
    }
    for (const [d, row] of t) {
      if (new Date(`${d}T12:00:00Z`).getUTCDay() === 6) {
        row.time = 4 * 3600;
        if (effect) for (const k of [1, 2]) if (t.get(shiftDays(d, k))) t.get(shiftDays(d, k)).rhr += 5;
      }
    }
    return t;
  }
  it('finds the long day of the ideal week and its usual minutes', () => {
    const r = tageEingang({ table: table(), today: TODAY, monday: MONDAY });
    expect(r.ideal.long).toBe(5);
    expect(r.ideal.longMins).toBe(240);
    expect(r.level).toBe(null);
  });
  it('lists the long days of this week up to yesterday', () => {
    const t = table();
    t.get('2026-12-29').time = 3.5 * 3600;
    t.get('2026-12-30').time = 5 * 3600; // today does not count
    expect(tageEingang({ table: t, today: TODAY, monday: MONDAY }).ridden).toEqual(['2026-12-29']);
  });
  it('asks for easy days only when the nights showed a dip', () => {
    expect(tageEingang({ table: table(false), today: TODAY, monday: MONDAY }).need).toBe(null);
    const r = tageEingang({ table: table(true), today: TODAY, monday: MONDAY });
    expect(r.need).toEqual({ days: 2, source: 'body' });
  });
});
