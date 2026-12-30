// Bereich: Suche und Finden
// «Frag deine Daten freier» (Noah «alle Ideen 1-9» 29.12.2026, Idee 8): Wochentag-Muster, zwei Zeiträume, «Wann war ich zuletzt …».
// Erfundene Daten in der Form von Noahs Backup. Einheiten aus der gemeinsamen Stelle (einheiten.js), Körperwerte aus messwerte.js.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { musterAnswer, asksMuster, periodsIn, comparePeriods } from '../src/lib/assistent/musterfragen.js';
import { answerFor } from '../src/lib/assistent/answers.js';
import { einheiten } from '../src/lib/flow/einheiten.js';
import { training } from '../src/lib/flow/sportjahr.js';
import { dayTable } from '../src/lib/messwerte.js';
import { fold } from '../src/lib/search.js';

const TODAY = '2026-12-29'; // a Tuesday
const ACTS = [
  { id: 'run', name: 'Running', nameDe: 'Laufen', ring: 'move', goals: [], perTap: 1, order: 0 },
  { id: 'meditation', name: 'Meditation', ring: 'mind', goals: [], minMin: 10, perTap: 1, order: 1 },
  { id: 'act-gym', name: 'Gym', ring: 'move', goals: [], perTap: 1, order: 2 },
];
let k = 0;
const tick = (actId, day, min, extra = {}) => ({ id: `fl-${(k += 1)}`, actId, day, at: `${day}T08:${String(k % 60).padStart(2, '0')}:00.000Z`, n: 1, min, ...extra });
const addDays = (iso, d) => new Date(Date.parse(`${iso}T12:00:00Z`) + d * 864e5).toISOString().slice(0, 10);
// every Saturday of the last 12 weeks a run of 60 min, every Wednesday a gym session of 45 min, and a few meditations
const LOG = [];
for (let i = 0; i < 12; i += 1) {
  const sat = addDays('2026-12-26', -7 * i);
  LOG.push(tick('run', sat, 60, { via: 'fitbit', fbType: 'Run' }));
  LOG.push(tick('act-gym', addDays(sat, -3), 45));
}
LOG.push(tick('run', '2026-12-29', 20, { via: 'fitbit', fbType: 'Run' })); // today
LOG.push(tick('run', '2025-12-27', 50, { via: 'fitbit', fbType: 'Run' }), tick('run', '2025-11-08', 50, { via: 'fitbit', fbType: 'Run' })); // last year
LOG.push(tick('meditation', '2026-12-27', 20), tick('meditation', '2026-12-20', 30), tick('meditation', '2026-12-13', 25));
// sleep: 8 h on Sundays, 6 h on the other days; the last 90 days
const health = Array.from({ length: 90 }, (_, i) => {
  const d = addDays(TODAY, -i);
  const sun = new Date(`${d}T12:00:00Z`).getUTCDay() === 0;
  return { date: d, restingHr: 50, hrvMs: 80, sleep: { asleepMin: sun ? 480 : 360 }, steps: 8000 };
});
const data = () => {
  const base = { acts: ACTS, usual: {}, map: {} };
  const all = einheiten({ ...base, log: LOG, activities: [] });
  return { today: TODAY, acts: ACTS, all, move: training(all), table: dayTable({ health }) };
};
const ask = (q) => musterAnswer(fold(q), data());

describe('which questions are for this file', () => {
  it('weekday, compare and «zuletzt» are, a plain number question is not (also as typed, with capitals)', () => {
    expect(asksMuster('An welchem Wochentag trainiere ich am meisten?')).toBe(true);
    expect(asksMuster(fold('An welchem Wochentag trainiere ich am meisten?'))).toBe(true);
    expect(asksMuster(fold('Laufen dieses Jahr gegen letztes Jahr'))).toBe(true);
    expect(asksMuster(fold('Wann war ich zuletzt im Gym?'))).toBe(true);
    expect(asksMuster(fold('Wie viel habe ich im letzten Monat meditiert?'))).toBe(false);
    expect(asksMuster(fold('Wie viele km diesen Monat?'))).toBe(false);
  });
});

describe('the periods a question names', () => {
  it('months without a year are the latest one that has begun, this month is cut at today', () => {
    const { periods } = periodsIn(fold('Oktober und Dezember'), TODAY);
    expect(periods[0]).toMatchObject({ from: '2026-10-01', to: '2026-10-31', partial: false });
    expect(periods[1]).toMatchObject({ from: '2026-12-01', to: TODAY, partial: true });
  });
  it('this year so far against last year is cut to the same number of days', () => {
    const c = comparePeriods(fold('dieses Jahr gegen letztes Jahr'), TODAY);
    expect(c.a).toMatchObject({ from: '2026-01-01', to: TODAY });
    expect(c.b).toMatchObject({ from: '2025-01-01', to: '2025-12-29' });
    expect(c.cut).toBe('b');
  });
  it('the last four weeks against the four before; one period alone against the days before it', () => {
    const c = comparePeriods(fold('die letzten 4 Wochen gegen die 4 davor'), TODAY);
    expect(c.a).toMatchObject({ from: '2026-12-02', to: TODAY });
    expect(c.b).toMatchObject({ from: '2026-11-04', to: '2026-12-01' });
    const one = comparePeriods(fold('Vergleiche meinen November'), TODAY);
    expect(one.a).toMatchObject({ from: '2026-11-01', to: '2026-11-30' });
    expect(one.b).toMatchObject({ from: '2026-10-02', to: '2026-10-31' });
  });
  it('no period, no comparison', () => {
    expect(comparePeriods(fold('Laufen gegen Gym'), TODAY)).toBeNull();
  });
});

describe('a pattern by weekday', () => {
  it('movement: Saturday has the most units, every weekday has a row', () => {
    const a = ask('An welchem Wochentag trainiere ich am meisten?');
    expect(a.kind).toBe('sport');
    expect(a.title).toContain('Saturday');
    expect(a.rows).toHaveLength(7);
    expect(a.rows[0].text).toContain('Monday');
    expect(a.rows[5].text).toContain('Saturday: 12 units');
    expect(a.lines.join(' ')).toContain('no cause');
  });
  it('one sport: the run is on Saturdays (and today), the gym on Wednesdays', () => {
    expect(ask('An welchem Wochentag bin ich am meisten gelaufen?').title).toContain('Saturday');
    const g = ask('An welchem Wochentag war ich im Gym?');
    expect(g.title).toContain('Wednesday');
    expect(g.title).toContain('Gym');
  });
  it('a body value by weekday: sleep is longest on Sundays', () => {
    const a = ask('Wie schlafe ich je Wochentag?');
    expect(a.title).toContain('highest on Sunday');
    expect(a.title).toContain('8 h');
    expect(a.title).toContain('6 h');
    expect(a.rows).toHaveLength(7);
  });
  it('too few days or too few units say so instead of a pattern', () => {
    expect(ask('An welchem Wochentag trainiere ich am meisten in den letzten 2 Wochen?').title).toContain('at least four weeks');
    expect(ask('An welchem Wochentag habe ich meditiert?').title).toContain('Too few units');
  });
});

describe('two periods side by side', () => {
  it('a sport this year against last year: both as long as the shorter one, the difference named', () => {
    const a = ask('Laufen dieses Jahr gegen letztes Jahr');
    expect(a.title).toContain('against');
    expect(a.rows).toHaveLength(2);
    expect(a.rows[0].text).toContain('13 units'); // 12 Saturdays + today
    expect(a.rows[1].text).toContain('2 units'); // 8 Nov and 27 Dec of 2025
    expect(a.lines.join(' ')).toContain('Difference: +11 units');
    expect(a.lines.join(' ')).toContain('both have 363 days');
  });
  it('the last four weeks against the four before', () => {
    const a = ask('Vergleiche meine Läufe: die letzten 4 Wochen gegen die 4 davor');
    expect(a.rows).toHaveLength(2);
    expect(a.rows[0].text).toContain('5 units'); // 5, 12, 19, 26 December and today
    expect(a.rows[1].text).toContain('4 units');
  });
  it('a body value: the average of each period', () => {
    const a = ask('Schlaf in den letzten 4 Wochen gegen die 4 davor');
    expect(a.rows).toHaveLength(2);
    expect(a.rows[0].text).toContain('on average');
    expect(a.lines.join(' ')).toContain('Difference');
  });
  it('without a sport the fixed questions keep «Compare my last four weeks»', () => {
    expect(ask('Vergleiche meine letzten vier Wochen')).toBeNull();
  });
});

describe('when was I last', () => {
  it('the last day of a sport, how long ago, the two before and how often lately', () => {
    const a = ask('Wann war ich zuletzt im Gym?');
    expect(a.title).toContain('Gym');
    expect(a.title).toContain('Wednesday 23.12.');
    expect(a.title).toContain('6 days ago');
    expect(a.lines.join(' ')).toContain('Before that');
    expect(a.lines.join(' ')).toContain('about every');
  });
  it('today counts as today', () => {
    expect(ask('Wann bin ich zuletzt gelaufen?').title).toContain('today');
  });
  it('a sport without a unit says so; the workshop and the trips are not ours', () => {
    expect(ask('Wann war ich zuletzt in der Sauna?')).toBeNull(); // no such activity here
    expect(ask('Wann war ich zuletzt in der Werkstatt?')).toBeNull();
  });
});

describe('answerFor puts them first, the old questions keep their answers', () => {
  const full = () => ({ today: TODAY, sport: data() });
  it('a weekday question goes to this file, a plain sport question to sportfragen', () => {
    expect(answerFor('An welchem Wochentag trainiere ich am meisten?', full()).title).toContain('most often');
    expect(answerFor('Wie viel habe ich im letzten Monat meditiert?', full()).title).toContain('3 units');
    expect(answerFor('Wann war ich zuletzt im Gym?', full()).title).toContain('Last Gym');
  });
});
