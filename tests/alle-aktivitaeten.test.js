// Bereich: Training, Woche und Challenge
// «Alle Aktivitäten» (Noah 23.12.2026 «1c 2a 3a 4abcd 5a»): the rows of the page (Strava, the watch, ticks and the quiet things with resting pulse, sleep and note),
// the filters, the sums of a choice, the columns and the file for Excel. Only invented data.
import { describe, it, expect } from 'vitest';
import { alleZeilen, ruheRows, sportOf, sportChips, filtere, summe, colsOf, STD_COLS, csv, COLS, isRace, speedOf } from '../src/lib/flow/alle-aktivitaeten.js';

const acts = [
  { id: 'tennis', name: 'Tennis', nameDe: 'Tennis spielen', ring: 'move', goals: [] },
  { id: 'bike', name: 'Cycling outdoors', nameDe: 'Velo draussen', ring: 'move', goals: [] },
  { id: 'meditation', name: 'Meditation', ring: 'mind', goals: [] },
  { id: 'sauna', name: 'Sauna', ring: 'rest', goals: [] },
  { id: 'teeth', name: 'Brush teeth', ring: 'everyday', goals: [] },
];
const ride = (id, day, extra = {}) => ({ id, day, time: '17:05', start: `${day}T17:05:00Z`, type: 'Ride', kind: 'bike', name: 'Abendrunde', movingS: 6000, km: 40, hm: 500, hrAvg: 140, ...extra });
const tick = (id, actId, day, extra = {}) => ({ id, actId, day, at: `${day}T18:00:00.000Z`, n: 1, ...extra });
const health = [
  { date: '2026-12-05', restingHr: 52, sleep: { asleepMin: 435 } },
  { date: '2026-12-04', restingHr: 54 },
];

describe('alleZeilen: everything done, with the day around it', () => {
  const rows = alleZeilen({
    activities: [ride('s1', '2026-12-05'), ride('s2', '2026-12-03', { name: 'Hügelrennen', workout: 'race' })],
    acts,
    log: [
      tick('t1', 'tennis', '2026-12-04', { min: 60, note: 'Satz gewonnen' }),
      tick('m1', 'meditation', '2026-12-05', { min: 20 }),
      tick('u1', 'sauna', '2026-12-02', { min: 30 }),
      tick('z1', 'teeth', '2026-12-05'),
    ],
    health,
  });
  it('holds Strava, the tick and the quiet things, newest first, but no habit of everyday life', () => {
    expect(rows.map((r) => r.id)).toEqual(['m1', 's1', 't1', 's2', 'u1']);
  });
  it('every row has the resting pulse of its day and the sleep of the night before', () => {
    const s1 = rows.find((r) => r.id === 's1');
    expect(s1).toMatchObject({ rhr: 52, sleepMin: 435 });
    expect(rows.find((r) => r.id === 't1')).toMatchObject({ rhr: 54, sleepMin: null });
    expect(rows.find((r) => r.id === 'u1').rhr).toBeNull();
  });
  it('a note comes from the tick; a quiet row says it is quiet', () => {
    expect(rows.find((r) => r.id === 't1').note).toBe('Satz gewonnen');
    expect(rows.find((r) => r.id === 'm1')).toMatchObject({ ruhe: true, movingS: 1200 });
  });
  it('a race is a race (Strava says so, or the name)', () => {
    expect(rows.find((r) => r.id === 's2').race).toBe(true);
    expect(rows.find((r) => r.id === 's1').race).toBe(false);
    expect(isRace({ name: 'Gran Fondo Beispiel' })).toBe(true);
    expect(isRace({ name: 'Abendrunde' })).toBe(false);
  });
  it('a Strava ride and a tick of the same sport are one sport (one chip)', () => {
    const chips = sportChips(rows);
    expect(chips.find((c) => c.key === 'act:bike').n).toBe(2);
    expect(chips.map((c) => c.key)).toContain('act:tennis');
  });
});

describe('ruheRows', () => {
  it('only the rings mind and rest, never the trainer or an unknown act', () => {
    const r = ruheRows({ acts, log: [tick('a', 'meditation', '2026-12-01', { min: 10 }), tick('b', 'bike', '2026-12-01'), tick('c', 'teeth', '2026-12-01'), tick('d', 'gone', '2026-12-01'), { ...tick('e', 'sauna', '2026-12-01'), src: 'tp' }] });
    expect(r.map((x) => x.id)).toEqual(['a']);
  });
});

describe('filter, sums, columns, file', () => {
  const rows = alleZeilen({
    activities: [ride('s1', '2026-12-05'), ride('s2', '2026-12-03', { name: 'Hügelrennen', workout: 'race', km: 60, hm: 1000, hrAvg: 150 })],
    acts,
    log: [tick('t1', 'tennis', '2026-12-04', { min: 60, note: 'Rückhand lief gut' }), tick('m1', 'meditation', '2026-12-05', { min: 20 })],
    health,
  });
  const title = (r) => r.name || r.sport.label;
  it('filters by sport, race, quiet, period and text (name, sport, note)', () => {
    expect(filtere(rows, { sport: 'act:tennis' }, title).map((r) => r.id)).toEqual(['t1']);
    expect(filtere(rows, { race: true }, title).map((r) => r.id)).toEqual(['s2']);
    expect(filtere(rows, { ruhe: true }, title).map((r) => r.id)).toEqual(['m1']);
    expect(filtere(rows, { from: '2026-12-04', to: '2026-12-05' }, title).map((r) => r.id).sort()).toEqual(['m1', 's1', 't1']);
    expect(filtere(rows, { q: 'rückhand' }, title).map((r) => r.id)).toEqual(['t1']);
    expect(filtere(rows, { q: 'Hügel' }, title).map((r) => r.id)).toEqual(['s2']);
  });
  it('the sums count only the rows of the choice', () => {
    expect(summe(filtere(rows, { sport: 'act:bike' }, title))).toEqual({ n: 2, min: 200, km: 100, hm: 1500, hr: 145 });
    expect(summe([])).toEqual({ n: 0, min: 0, km: 0, hm: 0, hr: null });
  });
  it('the columns: the standard when nothing valid is saved, else only known ones in the fixed order', () => {
    expect(colsOf(null)).toEqual(STD_COLS);
    expect(colsOf(['nope'])).toEqual(STD_COLS);
    expect(colsOf(['km', 'date', 'sleep'])).toEqual(['date', 'km', 'sleep']);
    expect(STD_COLS).toContain('rhr');
    expect(STD_COLS).toContain('note');
    expect(new Set(COLS.map((c) => c.key)).size).toBe(COLS.length);
  });
  it('the speed needs a distance and a time', () => {
    expect(speedOf({ movingS: 3600, km: 25 })).toBe(25);
    expect(speedOf({ movingS: 3600, km: 0 })).toBeNull();
  });
  it('the file: semicolons, a header with the chosen columns, quotes doubled, minutes for the time, a bom for Excel', () => {
    const list = rows.filter((r) => r.id === 't1').map((r) => ({ ...r, title: 'Tennis "Doppel"; Abend' }));
    const text = csv(list, ['date', 'name', 'time', 'rhr', 'note'], { date: 'Datum', name: 'Aktivität', time: 'Dauer', rhr: 'Ruhepuls', note: 'Notiz' });
    const lines = text.replace(/^\ufeff/, '').trim().split('\r\n');
    expect(text.startsWith('\ufeff')).toBe(true);
    expect(lines[0]).toBe('Datum;Aktivität;Dauer;Ruhepuls;Notiz');
    expect(lines[1]).toMatch(/^2026-12-04 \d\d:\d\d;"Tennis ""Doppel""; Abend";60;54;Rückhand lief gut$/); // the clock time is the device's
  });
});

describe('sportOf: a watch workout without an act of its own is named by the watch', () => {
  it('«Schwimmen» and «Rudergerät», not the raw types SWIMMING and ROWING_MACHINE', () => {
    const swim = sportOf({ fromWatch: true, name: 'Schwimmen', exType: 'SWIMMING' }, { acts: [] });
    expect(swim).toMatchObject({ key: 'type:SWIMMING', label: 'Schwimmen' });
    expect(sportOf({ fromWatch: true, name: 'Rudergerät', exType: 'ROWING_MACHINE' }, { acts: [] }).label).toBe('Rudergerät');
  });
  it('without a name the raw type still stands, and Strava rows are not touched', () => {
    expect(sportOf({ fromWatch: true, name: '', exType: 'SWIMMING' }, { acts: [] }).label).toBe('SWIMMING');
    expect(sportOf({ type: 'Kayaking', name: 'Morgens' }, { acts: [] }).label).toBe('Kayaking');
  });
});
