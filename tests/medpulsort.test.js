// Bereich: Training, Woche und Challenge
// «Einordnung» und «Rekord» des ruhigen Tiefpunkts (Noah «2c» 21.12.2026, «tiefster Puls intelligenter», Schritt 2).
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { placeOf, recordOf, PLACE_MIN, RECORD_MIN } from '../src/lib/flow/medpulsort.js';
import { pulsDaysAhead, pulsOfRow, pulsRow } from '../src/lib/flow/medpuls.js';
import { dailyItems, DAILY } from '../src/lib/push/taeglich.js';
import { createDb } from '../src/lib/db.js';

// a row per session: one a day, the quiet low point `low2`
const day = (i) => new Date(Date.parse('2026-10-01T12:00:00Z') + i * 864e5).toISOString().slice(0, 10);
const row = (i, low2) => ({ id: `s${i}`, day: day(i), at: `${day(i)}T05:00:00.000Z`, pre: 74, low: low2 - 2, low2 });

describe('where the quiet low point lies among your sessions', () => {
  const rows = Array.from({ length: 12 }, (_, i) => row(i, 50 + i)); // 50 … 61
  it('names the lowest and the highest fifth, else the middle', () => {
    expect(placeOf(rows, 's0')).toEqual({ place: 'deep', n: 12 });
    expect(placeOf(rows, 's11')).toEqual({ place: 'high', n: 12 });
    expect(placeOf(rows, 's6').place).toBe('mid');
  });
  it('says nothing under the minimum or for an unknown session', () => {
    expect(PLACE_MIN).toBe(10);
    expect(placeOf(rows.slice(0, 9), 's0')).toBeNull();
    expect(placeOf(rows, 'nope')).toBeNull();
  });
});

describe('the quietest low point so far, or in weeks', () => {
  it('is «best» when every earlier session was higher', () => {
    const rows = [...Array.from({ length: RECORD_MIN }, (_, i) => row(i, 60 + (i % 3))), row(RECORD_MIN, 50)];
    expect(recordOf(rows, `s${RECORD_MIN}`)).toEqual({ kind: 'best' });
  });
  it('is «since N weeks» when the last equally low session lies 3 or more weeks back', () => {
    const early = row(0, 49); // day 0
    const mid = Array.from({ length: 7 }, (_, i) => row(i + 1, 60)); // days 1 … 7
    const late = { ...row(28, 49) }; // day 28: four weeks after day 0
    expect(recordOf([early, ...mid, late], 's28')).toEqual({ kind: 'since', weeks: 4 });
    expect(recordOf([early, ...mid, { ...row(14, 49) }], 's14')).toBeNull(); // only two weeks: not named
  });
  it('is nothing under the minimum, for a tie, or when a recent session was as low', () => {
    expect(recordOf([row(0, 60), row(1, 50)], 's1')).toBeNull();
    const rows = Array.from({ length: 8 }, (_, i) => row(i, 55));
    expect(recordOf([...rows, row(8, 55)], 's8')).toBeNull();
    expect(recordOf([...rows.map((r, i) => (i === 7 ? { ...r, low2: 50 } : r)), row(8, 50)], 's8')).toBeNull();
  });
});

describe('the message the morning after', () => {
  const curve = (low) => {
    const c = [];
    for (let m = 0.25; m < 28; m += 0.5) c.push([m, m < 10 ? 74 : m <= 25 ? Math.max(low, 74 - Math.round((m - 10) * 2)) : 66]);
    return { curve: c, stepS: 30, avg: 66, max: 80, n: c.length, tailS: 180, endMin: 25 };
  };
  const mk = (i, low) => {
    const d = day(i);
    const s = { id: `m${i}`, actId: 'meditation', day: d, at: `${d}T05:00:00.000Z`, endAt: `${d}T05:15:00.000Z`, min: 15, sec: 900 };
    return { ...s, puls: pulsOfRow(pulsRow(s, curve(low), new Date(`${d}T07:00:00Z`))) };
  };
  it('names a record of yesterday for this morning, without a value in the text', async () => {
    const db = createDb('medpulsort-1');
    const list = [...Array.from({ length: 8 }, (_, i) => mk(i, 60)), mk(8, 50)];
    await db.table('flowSessions').bulkPut(list);
    const today = day(9); // the record session is of day 8: «yesterday»
    const r = await pulsDaysAhead(db, today);
    expect(r.pulsDays).toEqual([today]);
    expect(r.pulsRecords[today]).toBe('best');
    expect(r.pulsLinks[today]).toBe('#/flow/act/meditation/s/m8');
    const items = dailyItems({ on: (k) => k === 'medpuls', data: { ...r, settings: {} }, today, nowHm: '06:00', ahead: 1, tr: (s) => s, entries: DAILY });
    const it1 = items.find((x) => x.day === today);
    expect(it1.body).toBe('Your last meditation had your quietest low point so far.');
    expect(it1.body).not.toMatch(/\d/);
    expect(it1.url).toBe('#/flow/act/meditation/s/m8');
  });
  it('sends nothing for an ordinary session', async () => {
    const db = createDb('medpulsort-2');
    await db.table('flowSessions').bulkPut([...Array.from({ length: 8 }, (_, i) => mk(i, 50)), mk(8, 60)]);
    const r = await pulsDaysAhead(db, day(9));
    expect(r.pulsDays).toEqual([]);
  });
});

import { tiefCourse, COURSE_MIN } from '../src/lib/flow/medpulsmuster.js';
describe('your low point over time (per week)', () => {
  // days 2026-10-05 (Monday) … : weeks of 5, 12, 26 October (the week of 19 October has no session)
  const r = (day, low2, calm) => ({ id: day, day, at: `${day}T05:00:00.000Z`, pre: 74, low: low2 - 1, low2, calm });
  const rows = [r('2026-10-05', 60, 3), r('2026-10-07', 58, 2), r('2026-10-12', 56, null), r('2026-10-26', 54, 1.5), r('2026-11-01', 52, 2.5)];
  it('averages the quiet low point and the minutes until calm per Monday-to-Sunday week and keeps empty weeks as gaps', () => {
    const c = tiefCourse(rows);
    expect(c.weeks.map((w) => w.week)).toEqual(['2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26']);
    expect(c.weeks[0]).toMatchObject({ n: 2, low: 59, calm: 2.5, calmN: 2 });
    expect(c.weeks[1]).toMatchObject({ n: 1, low: 56, calm: null, calmN: 0 });
    expect(c.weeks[2]).toMatchObject({ n: 0, low: null, calm: null });
    expect(c.weeks[3]).toMatchObject({ n: 2, low: 53, calm: 2 }); // Sunday 1 November belongs to the week of 26 October
    expect(c.n).toBe(5);
  });
  it('needs weeks with sessions, and shows at most the newest 26 weeks', () => {
    expect(COURSE_MIN).toBe(3);
    expect(tiefCourse(rows.slice(0, 3).slice(0, 2))).toBeNull();
    const many = Array.from({ length: 40 }, (_, i) => r(new Date(Date.parse('2026-01-05T12:00:00Z') + i * 7 * 864e5).toISOString().slice(0, 10), 55, 2));
    const c = tiefCourse(many);
    expect(c.weeks.length).toBe(26);
    expect(c.weeks.at(-1).week).toBe(many.at(-1).day);
  });
});
