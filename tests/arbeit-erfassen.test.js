// Bereich: Wi gaht's und Fragen
// Arbeit erfassen (Noah «1-5a» 19.12.2026, Frage 3a, Thread «Lücken in meinen Daten erfassen»): the hours of work from the activity, the
// calendar words and the fixed lessons, the evening question «Wie streng», the connections and the ready goal «Jobsuche». Fictional data only.
import { describe, it, expect } from 'vitest';
import { WORK_ID, WORK_ACT, STD_WORDS, wordsOf, parseWords, matches, calendarMinutes, fixedLessons, workDays, workSum, hasWorkSource, weekdayOf } from '../src/lib/arbeit/arbeit.js';
import { seriesOf, workSeries, PAIRS, STRAIN_Q, niceCut } from '../src/lib/erkenntnisse.js';
import { xText } from '../src/lib/erkenntnisse/words.js';
import { QUESTION, ON_AT_START } from '../src/lib/abfragen.js';
import { scaleEnds } from '../src/lib/abfragen/skala.js';
import { jobGoal, JOB_WEEKS } from '../src/lib/compass.js';

const ev = (title, day, from, to, extra = {}) => ({ title, day, start: `${day}T${from}:00+02:00`, end: `${day}T${to}:00+02:00`, ...extra });

describe('Arbeit: words and the calendar', () => {
  it('words: the Standard, own words without doubles, typed with commas', () => {
    expect(wordsOf(null)).toEqual(STD_WORDS);
    expect(wordsOf({ words: [' Büro ', 'büro', 'Schicht', ''] })).toEqual(['Büro', 'Schicht']);
    expect(parseWords('Arbeit, Kunde;Schicht')).toEqual(['Arbeit', 'Kunde', 'Schicht']);
    expect(wordsOf({ words: [] })).toEqual([]);
  });
  it('a title matches a word without care for case and umlauts', () => {
    expect(matches('Arbeitstag Bern', STD_WORDS)).toBe(true);
    expect(matches('BUERO', STD_WORDS)).toBe(true);
    expect(matches('Tennis-Lektion Beispiel', STD_WORDS)).toBe(true);
    expect(matches('Zahnarzt', STD_WORDS)).toBe(false);
    expect(matches('Arbeit', [])).toBe(false);
  });
  it('the minutes per day: timed matching appointments, overlaps once, all-day and too long days out, future days out', () => {
    const events = [
      ev('Büro', '2026-10-05', '08:00', '12:00'),
      ev('Arbeit Projekt', '2026-10-05', '11:00', '13:30'),
      ev('Zahnarzt', '2026-10-05', '14:00', '15:00'),
      { title: 'Arbeit (ganzer Tag)', day: '2026-10-06', allDay: true },
      ev('Arbeit', '2026-10-07', '00:00', '23:30'),
      ev('Arbeit', '2026-10-09', '08:00', '10:00'),
    ];
    const m = calendarMinutes(events, STD_WORDS, '2026-10-05', '2026-10-09', '2026-10-08');
    expect(m).toEqual({ '2026-10-05': 330, '2026-10-06': 0, '2026-10-08': 0 });
  });
});

describe('Arbeit: lessons and the sum', () => {
  const customers = [{ name: 'Beispiel', fixed: { weekday: 6, time: '15:00' }, createdAt: '2026-10-01' }, { name: 'Ohne', fixed: null }];
  const offers = [{ offer: { kind: 'tennis', minutes: 45 } }];
  it('fixed lessons take the length of the tennis offer, else 60 min', () => {
    expect(fixedLessons(customers, offers)).toEqual([{ weekday: 6, from: 900, min: 45, since: '2026-10-01' }]);
    expect(fixedLessons(customers, [])[0].min).toBe(60);
  });
  it('workDays: ticks with minutes or the usual minutes, kept calendar minutes, lessons on their weekday unless covered', () => {
    expect(weekdayOf('2026-10-11')).toBe(6); // a Sunday
    const lessons = fixedLessons(customers, offers);
    const log = [
      { actId: WORK_ID, day: '2026-10-05', min: 180 },
      { actId: WORK_ID, day: '2026-10-06' },
      { actId: 'run', day: '2026-10-06', min: 40 },
    ];
    const kept = { '2026-10-05': 60, '2026-10-07': 0 };
    const events = [ev('Lektion Beispiel', '2026-10-18', '15:00', '15:45')];
    const d = workDays({ log, usualMin: 240, kept, events, lessons, from: '2026-10-05', to: '2026-10-19', today: '2026-10-19' });
    expect(d['2026-10-05']).toEqual({ own: 180, cal: 60, lessons: 0, min: 240 });
    expect(d['2026-10-06'].own).toBe(240);
    expect(d['2026-10-11']).toEqual({ own: 0, cal: 0, lessons: 45, min: 45 });
    expect(d['2026-10-18']).toBeUndefined(); // the appointment covers the lesson (and no kept minutes in this test)
    expect(d['2026-10-07']).toBeUndefined();
    expect(workSum(d)).toEqual({ own: 420, cal: 60, lessons: 45, min: 525, days: 3 });
    // today's lesson counts only once the day is over
    expect(workDays({ lessons, from: '2026-10-11', to: '2026-10-11', today: '2026-10-11' })).toEqual({});
  });
  it('a source of work: the activity, a lesson or kept calendar minutes', () => {
    expect(hasWorkSource({})).toBe(false);
    expect(hasWorkSource({ acts: [{ id: WORK_ID }] })).toBe(true);
    expect(hasWorkSource({ kept: { '2026-10-05': 0 } })).toBe(false);
    expect(hasWorkSource({ kept: { '2026-10-05': 30 } })).toBe(true);
    expect(WORK_ACT.ring).toBe('everyday');
    expect(WORK_ACT.goals).toEqual([]);
  });
});

describe('Arbeit: the connections and the question', () => {
  it('the series «work» is hours, 0 on known days when there is a source; «strain» are the answers', () => {
    const days = ['2026-10-05', '2026-10-06', '2026-10-07'];
    expect(workSeries({ days: { '2026-10-05': { min: 330 } }, has: true }, days, new Set(['2026-10-06', '2026-10-09']))).toEqual({ '2026-10-06': 0, '2026-10-05': 5.5 });
    expect(workSeries({ days: { '2026-10-05': { min: 330 } }, has: false }, days, new Set(['2026-10-06']))).toEqual({ '2026-10-05': 5.5 });
    const s = seriesOf({ rows: [{ qid: STRAIN_Q, day: '2026-10-05', value: 8 }], days, work: { days: {}, has: true } });
    expect(s.strain).toEqual({ '2026-10-05': 8 });
    expect(s.work).toEqual({ '2026-10-05': 0 });
  });
  it('the pairs look at the night after and the same day', () => {
    const ids = PAIRS.filter((p) => p.x === 'work' || p.x === 'strain').map((p) => `${p.id}:${p.lag}`);
    expect(ids).toEqual(['work-sleep:1', 'work-hrv:1', 'work-mood:0', 'work-battery:0', 'strain-sleep:1', 'strain-sleepfelt:1', 'strain-hrv:1', 'strain-rhr:1', 'work-recov:1', 'strain-recov:1', 'strain-recov2:2', 'strain-recov3:3']);
    expect(niceCut('work', 5.4)).toBe(5.5);
    const t = (k, vars = {}) => Object.entries(vars).reduce((s, [a, b]) => s.replace(`{${a}}`, b), k);
    expect(xText(t, String, () => '', 'work', 5.5)).toBe('more than 5 h 30 of work');
    expect(xText(t, String, () => '', 'strain', 7)).toBe('a demanding day (above 7)');
  });
  it('the evening question is on, at 20:00, with its two ends', () => {
    const q = QUESTION[STRAIN_Q];
    expect(q.form.kind).toBe('scale');
    expect(q.every).toEqual({ kind: 'daily', time: '20:00' });
    expect(ON_AT_START.has(STRAIN_Q)).toBe(true);
    expect(scaleEnds(STRAIN_Q, 'Wie streng war dein Tag: gemütlich oder Vollgas?')).toEqual({ low: 'Gemütlich', high: 'Vollgas' });
  });
});

describe('Kompass: the ready goal «Jobsuche»', () => {
  it('8 weeks, first the CV, then 2 applications a week, dates spread to the goal day', () => {
    const tr = (k, v = {}) => k.replace('{n}', v.n ?? '');
    const g = jobGoal('2026-10-05', tr, { id: 'goal-x', now: '2026-10-05T08:00:00Z', ids: (i) => `st-${i}` });
    expect(g.title).toBe('Find a new job');
    expect(g.due).toBe('2026-11-30');
    expect(g.steps).toHaveLength(JOB_WEEKS + 1);
    expect(g.steps[0]).toMatchObject({ id: 'st-0', text: 'Update the CV and the profile', done: false });
    expect(g.steps[8].text).toBe('Send 2 applications (week 8)');
    expect(g.steps.every((s) => s.date > '2026-10-05' && s.date <= '2026-11-30')).toBe(true);
  });
});
