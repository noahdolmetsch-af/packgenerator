// Bereich: Training, Woche und Challenge
// «Mehrere Rennen» (Noah 07.12.2026, Wahl 3 im Thread «Training rückwärts vom Rennen planen»): B- und C-Rennen im Plan eines A-Rennens.
// Reine Rechnung (src/lib/training/nebenrennen.js), erfundene Tage und Zahlen; Kalendertage.
import { describe, it, expect } from 'vitest';
import { PLAN_TEMPLATES, buildPlan, firstMonday } from '../src/lib/training/plans.js';
import { cleanPrio, sideCandidates, sideOf, easeWeeks, CLOSE_DAYS } from '../src/lib/training/nebenrennen.js';

const multi = PLAN_TEMPLATES.find((p) => p.id === 'multi'); // 12 weeks, a race on Saturday 2027-06-12 starts 2027-03-22
const RACE = '2027-06-12';
const FIRST = firstMonday(multi, 'race', RACE);
const races = [
  { id: 'a', title: 'Grosses Rennen', day: RACE },
  { id: 'b1', title: 'Frühjahrsrennen', day: '2027-04-24' }, // Saturday of week 5 (index 4)
  { id: 'c1', title: 'Clubrennen', day: '2027-05-08' }, // Saturday of week 7 (index 6)
  { id: 'near', title: 'Zu nah', day: '2027-05-30' }, // 13 days before the A race
  { id: 'early', title: 'Zu früh', day: '2027-03-06' }, // before the plan
  { id: 'late', title: 'Danach', day: '2027-07-03' },
];
const plain = buildPlan(multi, { first: FIRST, hours: 8, race: RACE });
const marks = { b1: 'B', c1: 'C', near: 'B', early: 'B', late: 'B' };
const cands = sideCandidates({ first: FIRST, raceDay: RACE, tripId: 'a', races, prio: marks });

describe('cleanPrio', () => {
  it('keeps only B and C for a known id', () => {
    expect(cleanPrio({ x: 'B', y: 'C', z: 'A', '': 'B', w: 3 })).toEqual({ x: 'B', y: 'C' });
    expect(cleanPrio(null)).toEqual({});
    expect(cleanPrio(['B'])).toEqual({});
    expect(cleanPrio('B')).toEqual({});
  });
});

describe('sideCandidates', () => {
  it('lists the other races from the first Monday up to the A race day, soonest first', () => {
    expect(cands.map((c) => c.id)).toEqual(['b1', 'c1', 'near']);
    expect(cands.map((c) => c.prio)).toEqual(['B', 'C', 'B']);
  });
  it('calls a race inside the last 14 days close', () => {
    expect(CLOSE_DAYS).toBe(14);
    expect(cands.map((c) => c.state)).toEqual(['ok', 'ok', 'close']);
    // exactly 14 days before is already close, 15 days is not
    expect(sideCandidates({ first: FIRST, raceDay: RACE, races: [{ id: 'x', day: '2027-05-29' }, { id: 'y', day: '2027-05-28' }] }).map((c) => c.state)).toEqual(['ok', 'close']);
  });
  it('gives nothing without a start or a race day', () => {
    expect(sideCandidates({ first: null, raceDay: RACE, races })).toEqual([]);
    expect(sideCandidates({ first: FIRST, raceDay: '', races })).toEqual([]);
  });
  it('sideOf takes only marked races that are not close', () => {
    expect(sideOf(cands).map((c) => c.id)).toEqual(['b1', 'c1']);
    expect(sideOf(sideCandidates({ first: FIRST, raceDay: RACE, tripId: 'a', races })).length).toBe(0); // no marks, no change
  });
});

describe('easing the weeks', () => {
  const side = sideOf(cands);
  const eased = buildPlan(multi, { first: FIRST, hours: 8, race: RACE, side });
  const share = (i) => eased[i].mins / plain[i].mins;

  it('changes nothing without a marked race', () => {
    expect(buildPlan(multi, { first: FIRST, hours: 8, race: RACE, side: [] })).toEqual(plain);
    expect(easeWeeks(plain, [])).toBe(plain);
  });
  it('eases the weeks around a B race: before 80 %, race week 60 %, after 70 %', () => {
    // week index 4 holds 2027-04-24; week 3 (index 3) is an easy week anyway
    expect(plain[3].kind).toBe('easy');
    expect(eased[3].mins).toBe(plain[3].mins);
    expect(share(4)).toBeLessThan(0.7); // 60 % (minus the sessions on the race day)
    expect(share(5)).toBeGreaterThan(0.6);
    expect(share(5)).toBeLessThanOrEqual(0.75);
    expect(eased[4].side[0]).toMatchObject({ role: 'race', prio: 'B', id: 'b1', eased: true });
    expect(eased[3].side[0]).toMatchObject({ role: 'before', eased: false }); // the week was easy: only the note
    expect(eased[5].side[0]).toMatchObject({ role: 'after', eased: true });
  });
  it('eases only the race week for a C race, to 85 % per session', () => {
    expect(plain[6].kind).toBe('build');
    // the sessions that stay are 85 % of the plain ones (rounded to 15 minutes); the one on the race day (2027-05-08) is gone
    const left = plain[6].sessions.filter((s) => s.day !== '2027-05-08');
    expect(eased[6].sessions.map((s) => s.mins)).toEqual(left.map((s) => Math.max(30, Math.round((s.mins * 0.85) / 15) * 15)));
    expect(eased[6].side[0]).toMatchObject({ role: 'race', prio: 'C', eased: true });
    expect(eased[5].side?.some((n) => n.id === 'c1')).toBeFalsy();
    expect(eased[7].mins).toBe(plain[7].mins);
    expect(eased[7].side).toBeUndefined();
  });
  it('takes the session on the race day out and keeps every session a multiple of 15 minutes', () => {
    expect(plain[4].sessions.some((s) => s.day === '2027-04-24')).toBe(true);
    expect(eased[4].sessions.some((s) => s.day === '2027-04-24')).toBe(false);
    for (const s of eased.flatMap((w) => w.sessions)) expect(s.mins % 15).toBe(0);
    for (const s of eased.flatMap((w) => w.sessions)) expect(s.mins).toBeGreaterThanOrEqual(30);
  });
  it('never touches the taper and race weeks of the A race', () => {
    expect(eased[10]).toEqual(plain[10]);
    expect(eased[11]).toEqual(plain[11]);
    const marked = sideCandidates({ first: FIRST, raceDay: RACE, tripId: 'a', races: [{ id: 'z', day: '2027-05-29' }], prio: { z: 'B' } });
    expect(buildPlan(multi, { first: FIRST, hours: 8, race: RACE, side: sideOf(marked) })).toEqual(plain);
  });
  it('takes the stronger easing when two races meet in one week and does not change the input', () => {
    const both = [{ id: 'p', title: 'P', day: '2027-04-24', prio: 'C' }, { id: 'q', title: 'Q', day: '2027-04-25', prio: 'B' }];
    const keep = JSON.stringify(plain);
    const w = easeWeeks(plain, both, { minMins: 30 });
    expect(JSON.stringify(plain)).toBe(keep);
    expect(w[4].mins).toBeLessThan(plain[4].mins * 0.7);
    expect(w[4].side.map((n) => n.id).sort()).toEqual(['p', 'q']);
  });
  it('ignores a race that is not inside the weeks', () => {
    expect(easeWeeks(plain, [{ id: 'o', title: 'O', day: '2028-01-01', prio: 'B' }])).toEqual(plain);
  });
});
