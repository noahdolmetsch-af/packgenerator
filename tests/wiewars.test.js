// Bereich: Auswerten und Analyse
// «Wie war's?» nutzen (Noah «1c 2a 3b 4a 5a» 23.12.2026): Wochenzahl, Satz nach dem Tipp, Gefühl gegen Messwert, die Zeile auf Heute.
import { describe, it, expect } from 'vitest';
import { countWords, weekHard, hardHint, afterTap, afterTapLines, feltVsMeasure, feltLine, offSessions, measureOf, HARD_MIN, MIN_PEERS } from '../src/lib/antworten/wiewars.js';
import { bodyHints, KINDS } from '../src/lib/home/bodyhints.js';
import { rideDays } from '../src/lib/antworten/fahrten.js';

// 2026-12-23 is a Wednesday; its week starts on Monday 2026-12-21
const TODAY = '2026-12-23';
const day = (n) => new Date(Date.UTC(2026, 11, 23 + n)).toISOString().slice(0, 10);
let seq = 0;
const row = (o) => ({ id: `r${++seq}`, kind: 'bike', time: '10:00', movingS: 3600, ...o });

describe('Wochenzahl der harten Antworten', () => {
  it('counts every sport, a workout of the watch like a Strava ride, and reads old numbers as words', () => {
    const rows = [
      row({ day: '2026-12-21', feelWord: 'hard' }),
      row({ day: '2026-12-22', kind: 'run', id: 'watch|2026-12-22|07:00|Treadmill', fromWatch: true, feelWord: 'hard' }),
      row({ day: '2026-12-23', feel: 8 }),
      row({ day: '2026-12-23', feelWord: 'good' }),
      row({ day: '2026-12-20', feelWord: 'hard' }), // Sunday before: another week
      row({ day: '2026-12-23' }), // no answer
    ];
    const w = weekHard(rows, TODAY);
    expect(w.hard).toBe(3);
    expect(w.counts).toMatchObject({ light: 0, good: 1, hard: 3, n: 4 });
    expect(w.from).toBe('2026-12-21');
  });
  it('the hint on Heute needs HARD_MIN hard ones, says only what was counted, and never advises', () => {
    const two = [row({ day: '2026-12-21', feelWord: 'hard' }), row({ day: '2026-12-22', feelWord: 'hard' })];
    expect(hardHint(two, TODAY)).toBeNull();
    const h = hardHint([...two, row({ day: '2026-12-23', feelWord: 'hard' })], TODAY);
    expect(h).toEqual({ kind: 'hard', n: HARD_MIN, from: '2026-12-21' });
    expect(Object.keys(h).sort()).toEqual(['from', 'kind', 'n']);
  });
  it('is the last of the hints of «Dein Körper heute» and can be sent away for the day', () => {
    const h = { kind: 'hard', n: 3, from: '2026-12-21' };
    expect(KINDS.at(-1)).toBe('hard');
    expect(bodyHints({ health: [], today: TODAY, hard: h }).map((x) => x.kind)).toEqual(['hard']);
    expect(bodyHints({ health: [], today: TODAY, hard: h, no: { hard: TODAY } })).toEqual([]);
    expect(bodyHints({ health: [], today: TODAY, hard: h, no: { hard: day(-1) } }).map((x) => x.kind)).toEqual(['hard']);
  });
});

describe('Satz nach dem Tipp', () => {
  const rows = [
    row({ id: 'a', day: '2026-12-21', feelWord: 'hard' }),
    row({ id: 'b', day: '2026-12-17', feelWord: 'good' }),
    row({ id: 'c', day: '2026-12-18', kind: 'run', feelWord: 'light' }),
    row({ id: 'd', day: '2026-12-22', feelWord: 'hard' }),
  ];
  it('names the 2nd hard session of the week and the last time of the same sport only', () => {
    const r = afterTap(rows, 'd', TODAY);
    expect(r).toEqual({ word: 'hard', week: { n: 2, current: true }, before: { day: '2026-12-21', word: 'hard' } });
    const first = afterTap(rows, 'a', TODAY);
    expect(first.week).toEqual({ n: 2, current: true }); // the week is counted whole, also for the older one
    expect(first.before).toEqual({ day: '2026-12-17', word: 'good' }); // not the run
  });
  it('says nothing about the week for «light» and «good», and nothing at all without an answer', () => {
    const r = afterTap([...rows, row({ id: 'e', day: '2026-12-23', feelWord: 'light' })], 'e', TODAY);
    expect(r.week).toBeNull();
    expect(afterTap([...rows, row({ id: 'f', day: '2026-12-23' })], 'f', TODAY)).toBeNull();
    expect(afterTap(rows, 'zz', TODAY)).toBeNull();
  });
  it('writes the lines with the translator it is given', () => {
    const t = (k, a = {}) => k.replace(/\{(\w+)\}/g, (_, x) => a[x]);
    const lines = afterTapLines(afterTap(rows, 'd', TODAY), t, (w) => w.toUpperCase(), (d) => d);
    expect(lines.map((l) => l.key)).toEqual(['week', 'before']);
    expect(lines[0].text).toBe('The 2. hard session this week.');
    expect(lines[1].text).toBe('Last time, same sport (2026-12-21): «HARD».');
  });
});

describe('Gefühl gegen Messwert', () => {
  // your words follow your pulse: light about 105, good about 128, hard about 150
  const peers = [];
  const add = (w, hr, n) => {
    for (let i = 0; i < n; i++) peers.push(row({ day: day(-10 - peers.length), feelWord: w, hrAvg: hr + (i % 3) - 1 }));
  };
  add('light', 105, 3);
  add('good', 128, 4);
  add('hard', 150, 3);
  it('tells «harder» when you said hard at a pulse where you usually say good', () => {
    const r = row({ day: TODAY, feelWord: 'hard', hrAvg: 128 });
    const res = feltVsMeasure(r, peers);
    expect(res).toMatchObject({ state: 'harder', typical: 'good', word: 'hard', measure: { key: 'hr', v: 128 } });
    const t = (k, a = {}) => k.replace(/\{(\w+)\}/g, (_, x) => a[x]);
    expect(feltLine(res, t, (w) => w, (m) => `P${m.v}`).text).toBe('Harder than usual: at P128 you usually say «good».');
  });
  it('tells «easier» and «same» the same way', () => {
    expect(feltVsMeasure(row({ day: TODAY, feelWord: 'light', hrAvg: 150 }), peers).state).toBe('easier');
    expect(feltVsMeasure(row({ day: TODAY, feelWord: 'good', hrAvg: 127 }), peers).state).toBe('same');
  });
  it('says nothing with too few sessions, another sport, a very different length, or words that do not follow the measure', () => {
    expect(peers.length).toBeGreaterThanOrEqual(MIN_PEERS);
    expect(feltVsMeasure(row({ day: TODAY, feelWord: 'hard', hrAvg: 128 }), peers.slice(0, 5))).toBeNull();
    expect(feltVsMeasure(row({ day: TODAY, kind: 'run', feelWord: 'hard', hrAvg: 128 }), peers)).toBeNull();
    expect(feltVsMeasure(row({ day: TODAY, feelWord: 'hard', hrAvg: 128, movingS: 600 }), peers)).toBeNull(); // peers are 1 h, this is 10 min
    const odd = peers.map((p) => ({ ...p, hrAvg: p.feelWord === 'light' ? 150 : p.feelWord === 'hard' ? 105 : p.hrAvg }));
    expect(feltVsMeasure(row({ day: TODAY, feelWord: 'hard', hrAvg: 128 }), odd)).toBeNull();
  });
  it('takes the power when the ride has some and enough others do too, else the pulse', () => {
    expect(measureOf({ wAvg: 102.4, hrAvg: 130 })).toEqual({ key: 'w', v: 102 });
    expect(measureOf({ hrAvg: 130 })).toEqual({ key: 'hr', v: 130 });
    expect(measureOf({})).toBeNull();
    const withW = peers.map((p) => ({ ...p, wAvg: p.feelWord === 'light' ? 90 : p.feelWord === 'good' ? 140 : 190 }));
    expect(feltVsMeasure(row({ day: TODAY, feelWord: 'hard', wAvg: 140, hrAvg: 150 }), withW)).toMatchObject({ state: 'harder', measure: { key: 'w', v: 140 } });
    // a ride with power but peers without: the pulse is used
    expect(feltVsMeasure(row({ day: TODAY, feelWord: 'hard', wAvg: 140, hrAvg: 128 }), peers)).toMatchObject({ measure: { key: 'hr', v: 128 } });
  });
  it('lists at most three off sessions of a period, newest first, and never the ones that fit', () => {
    const list = [...peers, row({ id: 'x1', day: day(-1), feelWord: 'hard', hrAvg: 128 }), row({ id: 'x2', day: day(-2), feelWord: 'good', hrAvg: 128 }), row({ id: 'x3', day: day(-3), feelWord: 'light', hrAvg: 150 })];
    const off = offSessions(list, day(-5), TODAY, 3);
    expect(off.map((x) => x.row.id)).toEqual(['x1', 'x3']);
    expect(off.map((x) => x.res.state)).toEqual(['harder', 'easier']);
  });
});

describe('Antworten der Uhr zählen im Satz «nach kürzeren Nächten» wie die von Strava', () => {
  it('adds the answers to the bike workouts of the watch to the day', () => {
    const table = new Map([[TODAY, { sleep: 400, acts: [] }]]);
    const none = rideDays(table, TODAY);
    expect(none).toEqual([]);
    const withWatch = rideDays(table, TODAY, new Map([[TODAY, [8]]]));
    expect(withWatch).toEqual([{ day: TODAY, feel: 8, sleep: 400 }]);
  });
});
