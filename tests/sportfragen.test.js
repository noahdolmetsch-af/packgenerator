// Bereich: Suche und Finden
// «Frag die App: Sportart und Zeitraum» (Noah «jetzt» 14.12.2026): eine Sportart oder ein Koerperwert ueber einige Tage.
// Erfundene Daten in der Form von Noahs Backup. Die Einheiten kommen aus der gemeinsamen Stelle (einheiten.js), die Koerperwerte aus messwerte.js.
import 'fake-indexeddb/auto';
import { describe, it, expect } from 'vitest';
import { periodIn, sportIn, bodyIn, measureIn, asksSport, sportAnswer, rangeLabel } from '../src/lib/assistent/sportfragen.js';
import { answerFor } from '../src/lib/assistent/answers.js';
import { einheiten } from '../src/lib/flow/einheiten.js';
import { training } from '../src/lib/flow/sportjahr.js';
import { dayTable } from '../src/lib/messwerte.js';
import { fold } from '../src/lib/search.js';
import { isIndoorText, isIndoorStrava } from '../src/lib/flow/innen.js';

const TODAY = '2026-12-14';
const ACTS = [
  { id: 'run', name: 'Running', nameDe: 'Laufen', ring: 'move', goals: [], perTap: 1, order: 0 },
  { id: 'meditation', name: 'Meditation', ring: 'mind', goals: [], minMin: 10, perTap: 1, order: 1 },
  { id: 'act-gym', name: 'Gym', ring: 'move', goals: [], perTap: 1, order: 2 },
  { id: 'spin', name: 'Indoor cycling', ring: 'move', goals: [], perTap: 1, order: 3 },
  { id: 'act-race', name: 'Rennen indoor', ring: 'move', goals: [], perTap: 1, order: 4 },
  { id: 'sauna', name: 'Sauna', ring: 'rest', goals: [], perTap: 1, order: 5 },
];
let k = 0;
const tick = (actId, day, min, extra = {}) => ({ id: `fl-${(k += 1)}`, actId, day, at: `${day}T08:${String(k % 60).padStart(2, '0')}:00.000Z`, n: 1, min, ...extra });
const LOG = [
  tick('run', '2026-11-20', 22, { via: 'fitbit', fbType: 'Treadmill' }),
  tick('run', '2026-11-29', 35, { via: 'fitbit', fbType: 'Treadmill' }),
  tick('run', '2026-12-08', 42, { via: 'fitbit', fbType: 'Treadmill' }),
  tick('run', '2026-11-25', 36, { via: 'fitbit', fbType: 'Run' }),
  tick('run', '2026-10-01', 50, { via: 'fitbit', fbType: 'Treadmill' }), // outside the 30 days
  tick('meditation', '2026-12-13', 20, { via: 'timer' }),
  tick('meditation', '2026-12-12', 45, { via: 'timer' }),
  tick('meditation', '2026-11-18', 15),
  tick('act-gym', '2026-12-01', 60),
  tick('act-gym', '2026-12-03', 50),
  tick('act-race', '2026-12-02', 25),
  tick('sauna', '2026-12-05', 20),
];
const health = Array.from({ length: 60 }, (_, i) => {
  const d = new Date(Date.parse(`${TODAY}T12:00:00Z`) - i * 864e5).toISOString().slice(0, 10);
  return { date: d, restingHr: i < 30 ? 48 : 52, hrvMs: 80, sleep: { asleepMin: 400 }, steps: 10000 };
});
const data = () => {
  const base = { acts: ACTS, usual: {}, map: {} };
  const all = einheiten({ ...base, log: LOG, activities: [] });
  return { today: TODAY, acts: ACTS, all, move: training(all), table: dayTable({ health }) };
};
const ask = (q) => sportAnswer(fold(q), data());

describe('the days a question names', () => {
  it('the last 30 days, the last month, a week, a year', () => {
    expect(periodIn(fold('in den letzten 30 Tagen'), TODAY)).toEqual({ from: '2026-11-15', to: TODAY, given: true });
    expect(periodIn(fold('im den letzten 30 Tagen'), TODAY).from).toBe('2026-11-15'); // Noah's typo
    expect(periodIn(fold('im letzten Monat'), TODAY).from).toBe('2026-11-15');
    expect(periodIn(fold('in den letzten drei Wochen'), TODAY).from).toBe('2026-11-24');
    expect(periodIn(fold('diese Woche'), TODAY)).toEqual({ from: '2026-12-14', to: TODAY, given: true });
    expect(periodIn(fold('letzte Woche'), TODAY)).toEqual({ from: '2026-12-07', to: '2026-12-13', given: true });
    expect(periodIn(fold('im Vormonat'), TODAY)).toEqual({ from: '2026-11-01', to: '2026-11-30', given: true });
    expect(periodIn(fold('dieses Jahr'), TODAY).from).toBe('2026-01-01');
    expect(periodIn(fold('letztes Jahr'), TODAY)).toEqual({ from: '2025-01-01', to: '2025-12-31', given: true });
    expect(periodIn(fold('wie oft im gym'), TODAY)).toEqual({ from: '2026-11-15', to: TODAY, given: false });
  });
  it('the days are written out', () => {
    expect(rangeLabel('2026-11-15', TODAY, TODAY)).toContain('15.11.');
    expect(rangeLabel(TODAY, TODAY, TODAY)).toBeTruthy();
  });
});

describe('which sport, which value', () => {
  it('indoor running is a run on the treadmill', () => {
    const s = sportIn(fold('Wie lange bin ich im den letzten 30 Tagen indoor gerannt?'), ACTS);
    expect(s).toMatchObject({ ids: ['run'], innen: true });
    expect(sportIn(fold('Wie lange war ich auf dem Laufband?'), ACTS)).toMatchObject({ ids: ['run'], innen: true, key: 'laufband' });
    expect(sportIn(fold('Wie lange bin ich draussen gelaufen?'), ACTS)).toMatchObject({ ids: ['run'], innen: false });
    expect(sportIn(fold('Wie lange bin ich gelaufen?'), ACTS)).toMatchObject({ ids: ['run'], innen: null });
  });
  it('the person own words and the known sports', () => {
    expect(sportIn(fold('Wie viel habe ich meditiert?'), ACTS)).toMatchObject({ ids: ['meditation'] });
    expect(sportIn(fold('Wie oft war ich im Gym?'), ACTS)).toMatchObject({ ids: ['act-gym'] });
    expect(sportIn(fold('Wie lange war ich in der Sauna?'), ACTS)).toMatchObject({ ids: ['sauna'] });
    expect(sportIn(fold('Wie lange Rennen indoor?'), ACTS)).toMatchObject({ ids: ['act-race'] }); // the whole name of an own activity wins
    expect(sportIn(fold('Wie viele Einheiten je Sportart?'), ACTS)).toBe('all');
  });
  it('no sport: the other rules keep the question', () => {
    expect(sportIn(fold('Wie viele km bin ich dieses Jahr gefahren?'), ACTS)).toBeNull();
    expect(sportIn(fold('Wie viele Stunden habe ich diese Woche trainiert?'), ACTS)).toBeNull();
    expect(sportIn(fold('Was ist an meinen Velos faellig?'), ACTS)).toBeNull();
    expect(bodyIn(fold('Wie viele Naechte habe ich dieses Jahr draussen geschlafen?'))).toBeNull();
    expect(bodyIn(fold('Wie war mein Ruhepuls?'))).toBe('rhr');
    expect(bodyIn(fold('Wie ist meine HFV?'))).toBe('hrv');
    expect(measureIn(fold('Wie oft war ich im Gym?'))).toBe('n');
    expect(measureIn(fold('Wie viele km bin ich gelaufen?'))).toBe('km');
  });
  it('a bare word in the search is no question', () => {
    expect(asksSport('Sauna')).toBe(false);
    expect(asksSport('Wie lange war ich in der Sauna?')).toBe(true);
    expect(asksSport('Tennis in den letzten 30 Tagen')).toBe(true);
    expect(sportAnswer(fold('Sauna'), data())).toBeNull();
  });
});

describe('the numbers come from the shared units', () => {
  it('indoor running of the last 30 days: the treadmill units, not the run outside', () => {
    const a = ask('Wie lange bin ich im den letzten 30 Tagen indoor gerannt?');
    expect(a.kind).toBe('sport');
    expect(a.title).toContain('3 units');
    expect(a.title).toContain('1 h 39'); // 22 + 35 + 42 = 99 min; the run of 1 October and the run outside stay out
    expect(a.link.href).toBe('#/auswerten/sportjahr/run');
  });
  it('a run without a word: all runs, and how many of them were on the treadmill', () => {
    const a = ask('Wie lange bin ich in den letzten 30 Tagen gelaufen?');
    expect(a.title).toContain('4 units');
    expect(a.title).toContain('2 h 15'); // 99 + 36
    expect(a.lines.join(' ')).toContain('treadmill');
  });
  it('meditation: the last month, the same days before, and the way it is counted', () => {
    const a = ask('Wie viel habe ich im letzten Monat meditiert?');
    expect(a.title).toContain('3 units');
    expect(a.title).toContain('1 h 20'); // 20 + 45 + 15
    expect(a.lines.join(' ')).toContain('Counted');
  });
  it('how often: the count comes first; km only where there are some', () => {
    const a = ask('Wie oft war ich in den letzten 30 Tagen im Gym?');
    expect(a.title).toMatch(/2 units, 1 h 50/);
  });
  it('a period without any unit says so', () => {
    const a = ask('Wie lange war ich gestern in der Sauna?');
    expect(a.title).toMatch(/^No Sauna in/);
  });
  it('per sport: movement only, a row per sport with a link', () => {
    const a = ask('Wie viele Einheiten habe ich in den letzten 30 Tagen je Sportart gemacht?');
    expect(a.rows.length).toBeGreaterThanOrEqual(3);
    expect(a.rows[0].href).toMatch(/^#\/auswerten\/sportjahr\//);
    expect(a.title).toContain('units');
  });
  it('a body value over some days against the days before', () => {
    const a = ask('Wie war mein Ruhepuls in den letzten 30 Tagen?');
    expect(a.title).toContain('48');
    expect(a.lines[0]).toContain('52');
    // without days of its own the fixed question of the week keeps it
    expect(ask('Wie war mein Ruhepuls?')).toBeNull();
  });
});

describe('inside the app answers', () => {
  it('goes first for a sport and leaves the old questions alone', () => {
    const d = data();
    const a = answerFor('Wie lange bin ich in den letzten 30 Tagen indoor gerannt?', { today: TODAY, sport: d });
    expect(a?.kind).toBe('sport');
    expect(answerFor('Wie viele Stunden habe ich diese Woche trainiert?', { today: TODAY, sport: d })?.kind).not.toBe('sport');
    expect(answerFor('Wie lange war ich diese Woche beim Tennis?', { today: TODAY, sport: d })?.kind).not.toBe('sport'); // no tennis activity: the other rules decide
  });
});

describe('indoors', () => {
  it('the watch and Strava say it', () => {
    expect(isIndoorText('Treadmill')).toBe(true);
    expect(isIndoorText('Laufband, Joggen TREADMILL')).toBe(true);
    expect(isIndoorText('Run')).toBe(false);
    expect(isIndoorStrava({ type: 'Run', trainer: true })).toBe(true);
    expect(isIndoorStrava({ type: 'VirtualRide' })).toBe(true);
    expect(isIndoorStrava({ type: 'Ride', trainer: false })).toBe(false);
  });
});
