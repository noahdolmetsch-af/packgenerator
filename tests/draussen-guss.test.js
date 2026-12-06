// Bereich: Training, Woche und Challenge
// «Challenge Draussen aus einem Guss» (Noah 03.12.2026 «1-5a»): kleineres Tagesziel, Meilenstein-Zeilen, ein Draussen-Wert, Text der Erinnerung.
import { describe, it, expect } from 'vitest';
import { outdoorOf, startOutdoor, dayOf, standing, goalFor, lightOffer, setLight, clearLight, remindDays, missingMin, momentOf, minutesByDay, runningToday, LIGHT_MIN } from '../src/lib/outdoor.js';
import { remindBody } from '../src/lib/outdoor-text.js';
import { dayData } from '../src/lib/wohl.js';
import { balance } from '../src/lib/balance.js';
import { configOf, settingOf, rotatePool } from '../src/lib/abfragen.js';

const walk = (day, min) => ({ id: `${day}-${min}`, day, type: 'Walk', movingS: min * 60 });
const base = (extra = {}) => outdoorOf({ ...startOutdoor({ today: '2026-11-22', until: '2026-12-31', goalMin: 90 }), ...extra });

describe('«Heute reicht weniger»', () => {
  it('a light day has a smaller goal; the day counts at that goal and the days in a row stay', () => {
    let r = base();
    expect(lightOffer(r, '2026-11-24')).toBe(true);
    r = setLight(r, '2026-11-24', LIGHT_MIN);
    expect(goalFor(r, '2026-11-24')).toBe(30);
    expect(goalFor(r, '2026-11-23')).toBe(90);
    expect(lightOffer(r, '2026-11-24')).toBe(false);
    const acts = [walk('2026-11-22', 100), walk('2026-11-23', 95), walk('2026-11-24', 35)];
    expect(dayOf(r, acts, '2026-11-24').done).toBe(true);
    expect(standing(r, acts, '2026-11-24')).toMatchObject({ streak: 3, today: { goal: 30, light: true, left: 0 } });
    // without the light day the same minutes miss
    expect(dayOf(base(), acts, '2026-11-24').done).toBe(false);
  });
  it('missing minutes and the reminder use the goal of that day; it can be taken back', () => {
    const r = setLight(base(), '2026-11-24');
    expect(missingMin(r, [walk('2026-11-24', 10)], '2026-11-24')).toBe(20);
    expect(remindDays(r, [walk('2026-11-24', 10)], '2026-11-24', 2)).toEqual([{ day: '2026-11-24', left: 20 }, { day: '2026-11-25', left: 90 }, { day: '2026-11-26', left: 90 }]);
    expect(goalFor(clearLight(r, '2026-11-24'), '2026-11-24')).toBe(90);
  });
  it('is not offered when the goal is already small; a stored light goal that is not smaller is dropped', () => {
    expect(lightOffer(base({ goalMin: 30 }), '2026-11-24')).toBe(false);
    expect(setLight(base({ goalMin: 30 }), '2026-11-24').light).toEqual({});
    expect(outdoorOf({ ...base(), light: { '2026-11-24': 120, '2026-11-25': 20, nope: 5 } }).light).toEqual({ '2026-11-25': 20 });
  });
});

describe('quiet moments', () => {
  const acts = (n, from = '2026-11-22') => Array.from({ length: n }, (_, i) => walk(new Date(Date.UTC(2026, 10, 22 + i)).toISOString().slice(0, 10), 95));
  it('7, 14 and 21 days in a row on the day they are reached (the day is done)', () => {
    const r = base();
    expect(momentOf(standing(r, acts(7), '2026-11-28'))).toEqual({ kind: 'streak', n: 7 });
    expect(momentOf(standing(r, acts(6), '2026-11-27'))).toBe(null);
    expect(momentOf(standing(r, acts(14), '2026-12-05'))).toEqual({ kind: 'streak', n: 14 });
    // the day after, nothing: 8 days
    expect(momentOf(standing(r, acts(8), '2026-11-29'))).toBe(null);
  });
  it('half time stands on the middle day of the challenge only', () => {
    const r = base();
    const total = standing(r, [], '2026-11-22').total; // 40 days
    expect(total).toBe(40);
    expect(momentOf(standing(r, acts(5), '2026-12-11'))).toMatchObject({ kind: 'half', dayNo: 20, total: 40 });
    expect(momentOf(standing(r, acts(5), '2026-12-12'))).toBe(null);
    expect(momentOf(standing(base({ until: '2026-11-25' }), [], '2026-11-23'))).toBe(null); // too short for a half time
  });
});

describe('one Draussen value', () => {
  it('minutesByDay counts from the first day up to today; runningToday only while it runs', () => {
    const r = base();
    expect(minutesByDay(r, [walk('2026-11-22', 50), walk('2026-11-23', 10)], '2026-11-23')).toEqual({ '2026-11-22': 50, '2026-11-23': 10 });
    expect(minutesByDay(null, [], '2026-11-23')).toEqual({});
    expect(runningToday(r, '2026-11-23')).toBe(true);
    expect(runningToday(r, '2026-11-21')).toBe(false);
    expect(runningToday({ ...r, stopped: true }, '2026-11-23')).toBe(false);
  });
  it('«Was mir gut tut»: the minutes of the challenge replace the coarse answer of that day', () => {
    const T = '2026-11-23';
    const row = (qid, value) => ({ id: qid, qid, day: T, at: `${T}T20:00`, value, kind: 'chips' });
    const rows = [row('spass.stimmung', 8), row('natur.draussen', 'm0')];
    expect(dayData({ rows, days: [T] })[0].facts.outside).toBe(false);
    const d = dayData({ rows, days: [T], outdoor: { [T]: 95 } })[0];
    expect(d.facts.outside).toBe(true);
    expect(d.values.outsideMin).toBe(95);
  });
  it('«Deine Balance»: Nature comes from the minutes and the answer of the same day does not count twice', () => {
    const T = '2026-11-23';
    const ans = [{ qid: 'natur.draussen', area: 'natur', day: T, kind: 'chips', value: 'm0' }];
    const without = balance({ today: T, answers: ans });
    expect(without.cats.find((c) => c.key === 'nature').value).toBe(0);
    const withMin = balance({ today: T, answers: ans, outdoor: { [T]: 120 } });
    expect(withMin.cats.find((c) => c.key === 'nature')).toMatchObject({ value: 100, n: 1 });
    // today with no minutes yet says nothing (the day is not over)
    expect(balance({ today: T, outdoor: { [T]: 0 } }).cats.find((c) => c.key === 'nature').value).toBe(null);
  });
  it('«How long outdoors?» is not asked while the app knows the answer, and does not come back as the random question', () => {
    const cfg = { auto: ['natur.draussen'] };
    const q = { id: 'natur.draussen' };
    expect(configOf(cfg).auto).toEqual(['natur.draussen']);
    expect(settingOf(cfg, q)).toMatchObject({ on: false, auto: true });
    expect(settingOf(null, q).auto).toBe(false);
    expect(rotatePool(cfg).some((x) => x.id === 'natur.draussen')).toBe(false);
  });
});

describe('text of the phone reminder', () => {
  const at = new Date('2026-12-10T15:00:00Z'); // 16:00 in Zürich
  const hourly = (wetFrom) => ({ days: [{ date: '2026-12-10', hourly: { p: Array.from({ length: 24 }, (_, h) => (h >= wetFrom ? 90 : 0)) } }] });
  const place = { lat: 47.37, lon: 8.54 };
  it('says the minutes, the dry window and the latest start; leaves out what it does not know', () => {
    const plain = remindBody({ left: 40, day: '2026-12-10', at });
    expect(plain).toContain('40');
    expect(plain).not.toMatch(/sun/i);
    const full = remindBody({ left: 40, day: '2026-12-10', at, fc: hourly(19), place });
    expect(full).toMatch(/19/);
    expect(full.length).toBeGreaterThan(plain.length);
  });
});
