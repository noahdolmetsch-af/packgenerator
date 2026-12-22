// Bereich: Touren
// «Vergangene geplante Touren nachfragen» (Noah 21.12.2026 «1b 2d 3a 4b»): a trip whose date passed does not count as ridden until «Yes»;
// the four answers, the suggestion from a ride the app saw, the debrief list and the sport days follow the same rule. Fictional data only.
import './setup/de.js';
import { describe, it, expect } from 'vitest';
import { tripStateInfo, tripEnd } from '../src/lib/tripstate.js';
import { tripDone } from '../src/lib/yearreview.js';
import { toDebrief } from '../src/lib/debrief.js';
import { sportDays } from '../src/lib/sportshelp.js';
import { asksRide, isUnconfirmed, waitsForAnswer, answerChanges, partChanges, moveChanges, asksOnMorning } from '../src/lib/trip/fixed.js';
import { fahrtVorschlag } from '../src/lib/trip/fahrtvorschlag.js';

const TODAY = '2026-12-21';
const trip = (id, startDate, extra = {}) => ({ id, title: `Fiktive Runde ${id}`, startDate, days: 1, entries: [{ itemId: 'x', packed: true }], ...extra });
const info = (t, o = {}) => tripStateInfo(t, { today: TODAY, ...o });

describe('a planned trip whose date passed does not count as ridden', () => {
  it('asks for 14 days, then it is "not confirmed"; never counted', () => {
    const t = trip('a', '2026-12-20');
    expect(asksRide(info(t))).toBe(true);
    expect(tripDone(t, [], TODAY)).toBe(false);
    const old = trip('b', '2026-12-01');
    expect(asksRide(info(old))).toBe(false);
    expect(isUnconfirmed(info(old))).toBe(true);
    expect(waitsForAnswer(info(old))).toBe(true);
    expect(tripDone(old, [], TODAY)).toBe(false);
  });
  it('"Yes", a started debrief, a linked ride or a saved debrief make it count', () => {
    const t = trip('a', '2026-12-20');
    expect(tripDone({ ...t, ...answerChanges(t, 'yes') }, [], TODAY)).toBe(true);
    expect(tripDone(t, [{ tripId: 'a', status: 'draft' }], TODAY)).toBe(true);
    expect(tripDone(t, [{ tripId: 'a', status: 'done' }], TODAY)).toBe(true);
    expect(info(t, { rides: [{ id: 'r', tripId: 'a' }] }).state).toBe('done');
  });
  it('the debrief list leaves a trip out while it waits for "Yes" (with the rides given)', () => {
    const t = trip('a', '2026-12-20');
    expect(toDebrief([t], [], TODAY, []).length).toBe(0);
    expect(toDebrief([t], [], TODAY).length).toBe(1); // without rides the list stays as it was
    expect(toDebrief([{ ...t, finished: '2026-12-20' }], [], TODAY, []).length).toBe(1);
  });
  it('a sport day of an unanswered trip does not count', () => {
    const t = trip('a', '2026-12-18', { days: 2 });
    const sport = { kind: 'trip', key: 'cycling' };
    expect(sportDays(sport, { trips: [t], today: TODAY }).size).toBe(0);
    expect(sportDays(sport, { trips: [{ ...t, finished: '2026-12-19' }], today: TODAY }).size).toBe(2);
  });
});

describe('the four answers', () => {
  const t = trip('m', '2026-12-18', { days: 3 });
  it('yes ends it on its last day, no skips it', () => {
    expect(answerChanges(t, 'yes')).toMatchObject({ finished: '2026-12-20' });
    expect(answerChanges(t, 'no')).toEqual({ skipped: true });
  });
  it('moved: a new start day, planned again, the list stays', () => {
    const after = { ...t, ...answerChanges(t, 'moved', '2026-12-28') };
    expect(after.startDate).toBe('2026-12-28');
    expect(after.entries).toEqual(t.entries);
    expect(info(after)).toMatchObject({ state: 'plan', ask: false });
  });
  it('part: ends on the last day ridden, keeps the planned length, never all days', () => {
    expect(partChanges(t, 2)).toEqual({ days: 2, finished: '2026-12-19', reopened: null, daysPlanned: 3 });
    expect(partChanges(t, 9).days).toBe(2);
    expect(partChanges(t, 0).days).toBe(1);
    const after = { ...t, ...partChanges(t, 2) };
    expect(info(after)).toMatchObject({ state: 'done' });
    expect(tripEnd(after)).toBe('2026-12-19');
  });
  it('moveChanges is the same as the answer', () => {
    expect(answerChanges(t, 'moved', '2026-12-30')).toEqual(moveChanges(t, '2026-12-30'));
  });
});

describe('the suggestion from a ride the app saw', () => {
  const t = trip('v', '2026-12-20');
  const bike = { day: '2026-12-20', kind: 'bike', km: 62.4, movingS: 9000 };
  it('names a ride on the trip day (Strava, watch, file, recording)', () => {
    expect(fahrtVorschlag(t, { rows: [bike] })).toMatchObject({ n: 1, km: 62.4, source: 'strava', days: ['2026-12-20'] });
    expect(fahrtVorschlag(t, { rows: [{ ...bike, fromWatch: true }] }).source).toBe('watch');
    expect(fahrtVorschlag(t, { rides: [{ id: 'r', date: '2026-12-20', km: 40, movingH: 2 }] })).toMatchObject({ source: 'file', km: 40 });
    expect(fahrtVorschlag(t, { tracks: [{ kind: 'rec', day: '2026-12-20', km: 12 }] }).source).toBe('rec');
  });
  it('ignores other days, ticks, short rides, other sports for a bike trip and rides of another trip', () => {
    expect(fahrtVorschlag(t, { rows: [{ ...bike, day: '2026-12-19' }] })).toBeNull();
    expect(fahrtVorschlag(t, { rows: [{ ...bike, fromTick: true }] })).toBeNull();
    expect(fahrtVorschlag(t, { rows: [{ ...bike, km: 1, movingS: 600 }] })).toBeNull();
    expect(fahrtVorschlag(t, { rows: [{ ...bike, kind: 'run' }] })).toBeNull();
    expect(fahrtVorschlag(t, { rides: [{ id: 'r', date: '2026-12-20', km: 40, tripId: 'other' }] })).toBeNull();
    expect(fahrtVorschlag({ ...t, startDate: null }, { rows: [bike] })).toBeNull();
  });
});

describe('der Morgen danach: die Mitteilung', () => {
  it('fragt nur am Tag nach dem letzten Tag einer Tour, die nichts beendet hat', () => {
    const t = trip('p', '2026-12-18', { days: 3 });
    expect(asksOnMorning([t], '2026-12-21')).toBe(true);
    expect(asksOnMorning([t], '2026-12-20')).toBe(false);
    expect(asksOnMorning([t], '2026-12-22')).toBe(false);
    expect(asksOnMorning([{ ...t, finished: '2026-12-20' }], '2026-12-21')).toBe(false);
    expect(asksOnMorning([{ ...t, skipped: true }], '2026-12-21')).toBe(false);
    expect(asksOnMorning([{ ...t, testTrip: true }], '2026-12-21')).toBe(false);
  });
});
