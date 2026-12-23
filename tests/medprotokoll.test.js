// Bereich: Training, Woche und Challenge
// «Protokoll» der Meditation (Noah 23.12.2026 «1c 2b 3a»): the rows, the columns (all on from the start), the filter, the sum and the file for Excel. Fictional data (test_data_mp_).
import { describe, it, expect } from 'vitest';
import { protokollZeilen, protokollFilter, protokollSumme, MED_COLS, MED_STD, longerText } from '../src/lib/flow/medprotokoll.js';
import { csv, colsOf } from '../src/lib/flow/alle-aktivitaeten.js';

const row = (over = {}) => ({ id: 'test_data_mp_1', day: '2026-12-20', at: '2026-12-20T05:30:00.000Z', min: 13, art: 'omahhung', tplId: 'tpl1', place: 'outside', depth: 4, moods: ['calm', 'warm'], helped: ['silence'], note: 'ruhig', s: { id: 'test_data_mp_1', target: 10, sec: 805, gongSec: 600, endAt: '2026-12-20T05:43:25.000Z', moodBefore: 'restless' }, ...over });
const labels = { art: (r) => ({ omahhung: 'Om Ah Hung', breath: 'Atem' })[r.art] ?? '', mood: (m) => `m:${m}`, place: (p) => `o:${p}`, helped: (h) => `h:${h}`, tpl: () => 'Morgen' };
const puls = new Map([['test_data_mp_1', { id: 'test_data_mp_1', pre: 72, low: 44, low2: 42 }]]);

describe('protokollZeilen', () => {
  it('one row per session with the words and numbers of the places that already count them', () => {
    const [z] = protokollZeilen({ rows: [row()], pulsBy: puls, labels });
    expect(z).toMatchObject({ id: 'test_data_mp_1', day: '2026-12-20', art: 'omahhung', title: 'Om Ah Hung', min: 13, target: 10, extraSec: 205, depth: 4, before: 'm:restless', after: 'm:calm, m:warm', pre: 72, low: 42, drop: 30, place: 'o:outside', helped: 'h:silence', tpl: 'Morgen', note: 'ruhig', longer: true });
    expect(longerText(z)).toBe('+3:25');
  });
  it('a ticked session without a record has only day, minutes and empty cells', () => {
    const [z] = protokollZeilen({ rows: [{ id: 'x', day: '2026-12-19', at: null, min: 0, art: null, moods: [], helped: [], s: null }], labels });
    expect(z).toMatchObject({ min: 0, target: null, extraSec: 0, depth: null, pre: null, low: null, drop: null, title: '', longer: false });
    expect(z.time).toBe('');
  });
});

describe('columns', () => {
  it('every column is on from the start (Noah «2b»), the keys are unique and have a label', () => {
    expect(MED_STD).toEqual(MED_COLS.map((c) => c.key));
    expect(new Set(MED_COLS.map((c) => c.key)).size).toBe(MED_COLS.length);
    expect(MED_COLS.every((c) => c.label && typeof c.get === 'function' && typeof c.csv === 'function')).toBe(true);
  });
  it('a saved choice keeps only known keys in the order of the columns; nothing valid gives all', () => {
    expect(colsOf(['note', 'date', 'nope'], MED_COLS, MED_STD)).toEqual(['date', 'note']);
    expect(colsOf(['nope'], MED_COLS, MED_STD)).toEqual(MED_STD);
    expect(colsOf(null, MED_COLS, MED_STD)).toEqual(MED_STD);
  });
});

describe('filter and sum', () => {
  const zs = protokollZeilen({
    rows: [row(), row({ id: 'b', day: '2026-11-02', at: '2026-11-02T06:00:00.000Z', min: 10, art: 'breath', depth: 2, moods: [], helped: [], note: '', place: null, s: { id: 'b', target: 10, sec: 600 } })],
    labels,
  });
  it('finds by kind, month, sat on, note and text', () => {
    expect(protokollFilter(zs, { art: 'breath' }).map((z) => z.id)).toEqual(['b']);
    expect(protokollFilter(zs, { month: '2026-12' }).map((z) => z.id)).toEqual(['test_data_mp_1']);
    expect(protokollFilter(zs, { longer: true }).map((z) => z.id)).toEqual(['test_data_mp_1']);
    expect(protokollFilter(zs, { note: true }).map((z) => z.id)).toEqual(['test_data_mp_1']);
    expect(protokollFilter(zs, { q: ' OUTSIDE ' }).map((z) => z.id)).toEqual(['test_data_mp_1']);
    expect(protokollFilter(zs, {}).length).toBe(2);
  });
  it('the sum counts only the rows it is given: how many, minutes, mean depth over those with one, how often sat on', () => {
    expect(protokollSumme(zs)).toEqual({ n: 2, min: 23, depth: 3, longer: 1 });
    expect(protokollSumme([])).toEqual({ n: 0, min: 0, depth: null, longer: 0 });
  });
});

describe('file for Excel', () => {
  it('writes the chosen columns of the meditation with semicolons, seconds and numbers', () => {
    const [z] = protokollZeilen({ rows: [row({ note: 'a; "b"' })], pulsBy: puls, labels });
    const out = csv([z], ['date', 'time', 'longer', 'low', 'note'], { date: 'Datum', time: 'Dauer', longer: 'Nach dem Gong', low: 'Tiefster Puls', note: 'Notiz' }, MED_COLS);
    const lines = out.replace(/^\ufeff/, '').trim().split('\r\n');
    expect(lines[0]).toBe('Datum;Dauer;Nach dem Gong;Tiefster Puls;Notiz');
    expect(lines[1]).toMatch(/^2026-12-20 \d\d:\d\d;13;205;42;"a; ""b"""$/);
  });
});
