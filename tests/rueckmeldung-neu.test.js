// Bereich: Heute
// «Neu für dich» (Noah «5a» 07.12.2026, «1-7 alle umsetzen»): src/lib/rueckmeldung/neu.js, neudb.js, rang.js, zeile.js. Erfundene Daten.
import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { createDb } from '../src/lib/db.js';
import { kandidatenNeu, NEU_KEY, idOf } from '../src/lib/rueckmeldung/neu.js';
import { loadSeen, markSeen } from '../src/lib/rueckmeldung/neudb.js';
import { zeileFuerRow } from '../src/lib/rueckmeldung/zeile.js';
import { rangOf, waehle } from '../src/lib/rueckmeldung/rang.js';

const TODAY = '2026-12-16';
const shift = (day, n) => new Date(Date.parse(`${day}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const ride = (n, x = {}) => ({ id: `r${n}`, day: shift(TODAY, -n * 3), time: '08:00', kind: 'bike', type: 'Ride', name: 'test_data_gtp_ Runde', km: 40, movingS: 5400 + n * 60, hrAvg: 130 + n, ...x });
/** n rides, the newest first (r0 is today) */
const many = (n) => Array.from({ length: n }, (_, i) => ride(i));

describe('the line', () => {
  it('comes with the ninth activity of the sport in the last 12 months, not before', () => {
    expect(kandidatenNeu({ row: many(8)[0], rows: many(8), today: TODAY })).toEqual([]);
    const rows = many(9);
    const c = kandidatenNeu({ row: rows[0], rows, today: TODAY });
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ kind: 'neu', neuId: idOf('bike'), rowId: 'r0', href: '#/auswerten/sportjahr/bike' });
  });
  it('is only for the newest activity of the sport and only for bike and run', () => {
    const rows = many(10);
    expect(kandidatenNeu({ row: rows[3], rows, today: TODAY })).toEqual([]);
    const walks = Array.from({ length: 10 }, (_, i) => ride(i, { kind: 'other', type: 'Walk', id: `w${i}` }));
    expect(kandidatenNeu({ row: walks[0], rows: walks, today: TODAY })).toEqual([]);
  });
  it('is said once: it stays for the activity it was first shown with and is gone for the next one', () => {
    const rows = many(9);
    expect(kandidatenNeu({ row: rows[0], rows, today: TODAY, seen: { [idOf('bike')]: 'r0' } })).toHaveLength(1);
    const later = [ride(-1, { id: 'rNew', day: shift(TODAY, 1) }), ...rows];
    expect(kandidatenNeu({ row: later[0], rows: later, today: shift(TODAY, 1), seen: { [idOf('bike')]: 'r0' } })).toEqual([]);
  });
  it('beats «Fast geschafft» and loses against a record, in the one order', () => {
    expect(rangOf('rekord')).toBeLessThan(rangOf('neu'));
    expect(rangOf('neu')).toBeLessThan(rangOf('fast'));
    expect(waehle([{ kind: 'fast', text: 'a' }, { kind: 'neu', text: 'b' }])?.kind).toBe('neu');
  });
  it('the place offers it only with the switch on and with the memory read', () => {
    const rows = many(9);
    const base = { row: rows[0], rows, today: TODAY };
    expect(zeileFuerRow({ ...base, saetze: true, seen: {} })?.kind).toBe('neu');
    expect(zeileFuerRow({ ...base, saetze: false, seen: {} })?.kind).not.toBe('neu');
    expect(zeileFuerRow({ ...base, saetze: true, seen: null })?.kind).not.toBe('neu');
  });
});

describe('the memory of this device', () => {
  let db;
  beforeEach(() => {
    db = createDb(`neu-${Math.random().toString(36).slice(2)}`);
  });
  it('writes once, into meta, and keeps the first row', async () => {
    expect(await loadSeen(db)).toEqual({});
    expect(await markSeen(db, 'normal:bike', 'r0')).toBe(true);
    expect(await markSeen(db, 'normal:bike', 'r5')).toBe(false);
    expect(await loadSeen(db)).toEqual({ 'normal:bike': 'r0' });
    expect((await db.meta.get(NEU_KEY)).key).toBe(NEU_KEY);
  });
  it('survives rubbish in meta', async () => {
    await db.meta.put({ key: NEU_KEY, value: ['x'] });
    expect(await loadSeen(db)).toEqual({});
  });
});
