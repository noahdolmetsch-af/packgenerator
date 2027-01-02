// Bereich: Training, Woche und Challenge
// «Woche planen einfacher» (Noah «1-6a» 07.12.2026): usualWeek (Wie meistens aus den Haken der letzten 4 Wochen), usualWeekMins (üblich aus der gemeinsamen
// Wochenrechnung), weekState (die eine Zeile ohne Prozent). Fiktive Daten, Kalendertage.
import { describe, it, expect } from 'vitest';
import { usualWeek, usualWeekMins, weekState, startOf, hhmm, paletteOf, MORE_SHARE } from '../src/lib/training/wiemeistens.js';
import { addDays } from '../src/lib/flow.js';

const MONDAY = '2026-12-14'; // next week, planned on Saturday 12.12.
const TODAY = '2026-12-12';
const act = (id, ring = 'move', extra = {}) => ({ id, name: id, ring, goals: [{ n: 3, days: 7 }], order: 0, ...extra });
// a tick on `day` at local hh:mm (the end of a hand tick), minutes optional
const at = (day, h, m = 0) => new Date(new Date(`${day}T00:00:00`).setHours(h, m, 0, 0)).toISOString();
const tk = (actId, day, h, m, min, via) => ({ id: `${actId}-${day}`, actId, day, n: 1, at: at(day, h, m), ...(min ? { min } : {}), ...(via ? { via } : {}) });
// the Tuesdays of the 4 weeks before MONDAY: 17.11., 24.11., 01.12., 08.12.
const tuesdays = ['2026-11-17', '2026-11-24', '2026-12-01', '2026-12-08'];
const base = { monday: MONDAY, today: TODAY, nameOf: (id) => id.toUpperCase() };

describe('usualWeek: the weekdays you usually do an activity', () => {
  it('proposes the weekday, the usual time and the usual minutes, on the day of the planned week', () => {
    const log = tuesdays.map((d) => tk('gym', d, 18, 30, 60)); // ticked at 18:30 after 60 minutes: it began at 17:30
    const r = usualWeek({ ...base, acts: [act('gym')], log });
    expect(r).toEqual([{ actId: 'gym', name: 'GYM', day: '2026-12-15', time: '17:30', mins: 60, weeks: 4 }]);
  });
  it('a weekday with a tick in only one of the four weeks is no proposal', () => {
    const r = usualWeek({ ...base, acts: [act('gym')], log: [tk('gym', tuesdays[3], 18, 30, 60)] });
    expect(r).toEqual([]);
  });
  it('two of the four weeks are enough', () => {
    const r = usualWeek({ ...base, acts: [act('gym')], log: [tk('gym', tuesdays[0], 7, 0, 45, 'strava'), tk('gym', tuesdays[2], 7, 15, 45, 'strava')] });
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ day: '2026-12-15', time: '07:15', mins: 45, weeks: 2 }); // a watch tick stands at its start: 07:00 and 07:15, the middle rounds to the quarter hour
  });
  it('names no time when the start times scatter by more than 90 minutes', () => {
    const log = [tk('run', tuesdays[0], 6, 0, 0, 'strava'), tk('run', tuesdays[1], 12, 0, 0, 'strava'), tk('run', tuesdays[2], 19, 0, 0, 'strava')];
    const r = usualWeek({ ...base, acts: [act('run')], log });
    expect(r).toHaveLength(1);
    expect(r[0].time).toBe('');
  });
  it('uses the usual minutes of the sport where a tick holds none, and proposes nothing for «only tick»', () => {
    const log = tuesdays.map((d) => tk('yoga', d, 19, 0));
    expect(usualWeek({ ...base, acts: [act('yoga')], log, usual: { yoga: 50 } })[0].mins).toBe(50);
    expect(usualWeek({ ...base, acts: [act('yoga')], log, usual: { yoga: 'only' } })).toEqual([]);
  });
  it('leaves out paused activities, Alltag habits, free days and days that already hold a session of it', () => {
    const log = [...tuesdays.map((d) => tk('gym', d, 18, 0, 60)), ...tuesdays.map((d) => tk('zaehne', d, 7, 0)), ...tuesdays.map((d) => tk('pause', d, 7, 0, 30))];
    const acts = [act('gym'), act('zaehne', 'everyday'), act('pause', 'move', { paused: true })];
    expect(usualWeek({ ...base, acts, log }).map((x) => x.actId)).toEqual(['gym']);
    expect(usualWeek({ ...base, acts, log, free: ['2026-12-15'] })).toEqual([]);
    expect(usualWeek({ ...base, acts, log, sessions: [{ sport: 'gym', day: '2026-12-15' }] })).toEqual([]);
  });
  it('looks at the four weeks before the week, not at older ticks', () => {
    const old = ['2026-10-20', '2026-10-27', '2026-11-03'].map((d) => tk('gym', d, 18, 0, 60));
    expect(usualWeek({ ...base, acts: [act('gym')], log: old })).toEqual([]);
  });
  it('keeps the volume of a usual week: the rarest sport items give way, mind items stay', () => {
    const wed = ['2026-11-18', '2026-11-25', '2026-12-02', '2026-12-09'];
    const fri = ['2026-11-20', '2026-11-27']; // only two weeks: the rarest
    const log = [...tuesdays.map((d) => tk('gym', d, 18, 0, 60)), ...wed.map((d) => tk('run', d, 12, 0, 60)), ...fri.map((d) => tk('bike', d, 9, 0, 120)), ...tuesdays.map((d) => tk('med', d, 7, 0, 10))];
    const acts = [act('gym'), act('run'), act('bike'), act('med', 'mind')];
    expect(usualWeek({ ...base, acts, log }).map((x) => x.actId).sort()).toEqual(['bike', 'gym', 'med', 'run']);
    // usual week 3 h: gym 60 + run 60 = 120, bike 120 would make 240 > 3 h × 1.1
    expect(usualWeek({ ...base, acts, log, usualMins: 180 }).map((x) => x.actId).sort()).toEqual(['gym', 'med', 'run']);
  });
  it('counts what the plan already holds: no room left above the usual week means only mind items, no sport (Noah «alle lösen» 02.01.2027)', () => {
    const fri = ['2026-11-20', '2026-11-27', '2026-12-04', '2026-12-11'];
    const log = [...tuesdays.map((d) => tk('gym', d, 18, 0, 60)), ...fri.map((d) => tk('med', d, 7, 0, 10))];
    const acts = [act('gym'), act('med', 'mind')];
    expect(usualWeek({ ...base, acts, log, usualMins: 180 }).map((x) => x.actId).sort()).toEqual(['gym', 'med']);
    // the plan holds 3 h already: usual 3 h × 1.1 = 198 min, so the gym hour has no room; the meditation stays
    expect(usualWeek({ ...base, acts, log, usualMins: 180, fixedMins: 180 }).map((x) => x.actId)).toEqual(['med']);
  });
  it('a planned bike ride on the same day is the outdoor ride: no second «bike» proposal that day', () => {
    const log = tuesdays.map((d) => tk('bike', d, 9, 0, 120));
    const acts = [{ ...act('bike'), name: 'Velo draussen' }];
    const nameOf = (id) => acts.find((a) => a.id === id)?.name ?? id;
    const args = { ...base, nameOf, acts, log };
    expect(usualWeek(args).map((x) => x.day)).toEqual(['2026-12-15']);
    expect(usualWeek({ ...args, sessions: [{ kind: 'bike', day: '2026-12-15', mins: 120 }] })).toEqual([]);
    expect(usualWeek({ ...args, sessions: [{ kind: 'bike', day: '2026-12-16', mins: 120 }] }).map((x) => x.day)).toEqual(['2026-12-15']);
  });
  it('orders by day, then by time', () => {
    const log = [...tuesdays.map((d) => tk('b', d, 19, 0, 30, 'strava')), ...tuesdays.map((d) => tk('a', d, 7, 0, 30, 'strava'))];
    expect(usualWeek({ ...base, acts: [act('a'), act('b')], log }).map((x) => x.actId)).toEqual(['a', 'b']);
  });
});

describe('usualWeekMins: «üblich» from the shared week numbers', () => {
  it('takes the median of the last four full weeks and skips a week that is not over', () => {
    const asked = [];
    const done = (_d, mon) => (asked.push(mon), { mins: { '2026-12-07': 9999, '2026-11-30': 600, '2026-11-23': 660, '2026-11-16': 540, '2026-11-09': 720 }[mon] });
    // planning 14.12. on Saturday 12.12.: the week of 07.12. ends on Sunday 13.12. (after today) and is not full
    const r = usualWeekMins({}, { monday: MONDAY, today: TODAY, done });
    expect(asked).toEqual(['2026-11-30', '2026-11-23', '2026-11-16', '2026-11-09']);
    expect(r).toEqual({ mins: 630, weeks: 4 }); // median of 540 600 660 720
  });
  it('is null while no full week holds anything', () => {
    expect(usualWeekMins({}, { monday: MONDAY, today: TODAY, done: () => ({ mins: 0 }) }).mins).toBeNull();
  });
});

describe('weekState: planned against usual, no percentage', () => {
  it('says more, usual or less only against the usual week', () => {
    expect(weekState({ plannedMins: 640, usualMins: 630 }).word).toBe('usual');
    expect(weekState({ plannedMins: Math.round(630 * MORE_SHARE) + 5, usualMins: 630 }).word).toBe('more');
    expect(weekState({ plannedMins: 300, usualMins: 630 }).word).toBe('less');
    expect(weekState({ plannedMins: 300, usualMins: null, goalMins: 900 })).toEqual({ planned: 300, usual: null, goal: 900, word: '' });
  });
});

describe('helpers', () => {
  it('startOf takes the minutes off a tick made by hand and keeps the start of a watch tick', () => {
    expect(startOf(tk('x', '2026-12-08', 18, 30, 60))).toBe(17 * 60 + 30);
    expect(startOf(tk('x', '2026-12-08', 18, 30, 60, 'strava'))).toBe(18 * 60 + 30);
    expect(startOf({ day: '2026-12-08' })).toBeNull();
    expect(hhmm(17 * 60 + 30)).toBe('17:30');
    expect(addDays(MONDAY, 1)).toBe('2026-12-15');
  });
});

import { spreadDays, sessionOfProposal, proposalOf, PER_DAY } from '../src/lib/woche/planmaske.js';
describe('planmaske: days for the open things, the session of a proposal', () => {
  const week7 = Array.from({ length: 7 }, (_, i) => addDays(MONDAY, i));
  it('puts at most two on one day and moves the third on, never to a past day', () => {
    const list = ['a', 'b', 'c', 'd'].map((ref) => ({ ref, day: '2026-12-16' }));
    const r = spreadDays(list, { week7, today: '2026-12-14' });
    expect(Object.values(r)).toEqual(['2026-12-16', '2026-12-16', '2026-12-17', '2026-12-17']);
    expect(PER_DAY).toBe(2);
    expect(spreadDays([{ ref: 'x', day: '2026-12-14' }], { week7, today: '2026-12-16' }).x).toBe('2026-12-16'); // a past day is never chosen
  });
  it('counts what a day holds already and keeps a day chosen by hand', () => {
    const r = spreadDays([{ ref: 'a', day: '2026-12-16' }, { ref: 'b', day: '2026-12-16' }], { week7, today: '2026-12-14', load: { '2026-12-16': 2 }, moved: { b: '2026-12-20' } });
    expect(r).toEqual({ a: '2026-12-17', b: '2026-12-20' });
  });
  it('wraps to earlier days when the end of the week is full, and keeps the proposed day when everything is full', () => {
    const full = Object.fromEntries(week7.map((d) => [d, 2]));
    expect(spreadDays([{ ref: 'a', day: '2026-12-18' }], { week7, today: '2026-12-14', load: full }).a).toBe('2026-12-18');
    const late = { ...full, '2026-12-15': 0 };
    expect(spreadDays([{ ref: 'a', day: '2026-12-18' }], { week7, today: '2026-12-14', load: late }).a).toBe('2026-12-15');
  });
  it('a proposal from «Wie meistens» becomes a session of the sport; a changed day and time are taken', () => {
    const p = proposalOf('usual', { actId: 'gym', name: 'Gym', day: '2026-12-15', time: '17:30', mins: 60, weeks: 4 });
    expect(sessionOfProposal(p)).toMatchObject({ day: '2026-12-15', time: '17:30', mins: 60, sport: 'gym', kind: 'other' });
    expect(sessionOfProposal(p, { day: '2026-12-16', time: '', mins: 45 })).toMatchObject({ day: '2026-12-16', mins: 45, sport: 'gym' });
    expect(sessionOfProposal(p, { day: '2026-12-16', time: '', mins: 45 }).time).toBeUndefined();
  });
  it('a proposal from last week keeps its kind and gets a new id', () => {
    const p = proposalOf('last', { id: 'old', day: '2026-12-15', kind: 'run', mins: 50, name: '' });
    expect(sessionOfProposal(p)).toMatchObject({ kind: 'run', day: '2026-12-15', mins: 50 });
    expect(sessionOfProposal(p).id).not.toBe('old');
  });
  it('a mind activity without minutes gets the fallback', () => {
    expect(proposalOf('usual', { actId: 'med', name: 'Med', day: '2026-12-15', mins: 0 }).mins).toBe(15);
  });
});

describe('paletteOf: every activity you can pull into the week', () => {
  const T = '2026-12-12';
  it('lists the activities you tick most often first, with your usual minutes and time', () => {
    const log = [
      ...['2026-12-10', '2026-12-08', '2026-12-05'].map((d) => tk('gym', d, 18, 30, 60)),
      ...['2026-12-09'].map((d) => tk('yoga', d, 19, 0, 40)),
    ];
    const r = paletteOf({ acts: [act('yoga'), act('gym'), act('run')], log, today: T, nameOf: (id) => id.toUpperCase() });
    expect(r.map((x) => x.actId)).toEqual(['gym', 'yoga', 'run']);
    expect(r[0]).toMatchObject({ name: 'GYM', mins: 60, time: '17:30', ticks: 3 });
    expect(r[1]).toMatchObject({ mins: 40, time: '', ticks: 1 }); // one tick says no time
    expect(r[2]).toMatchObject({ mins: 60, ticks: 0 }); // no tick yet: the usual minutes of the sport (an hour)
  });
  it('leaves out paused ones, Alltag habits and «only tick»', () => {
    const acts = [act('a'), act('b', 'everyday'), act('c', 'move', { paused: true }), act('d')];
    expect(paletteOf({ acts, usual: { d: 'only' }, today: T }).map((x) => x.actId)).toEqual(['a']);
  });
  it('does not count ticks older than 60 days', () => {
    expect(paletteOf({ acts: [act('gym')], log: [tk('gym', '2026-09-01', 18, 0, 60)], today: T })[0].ticks).toBe(0);
  });
});
