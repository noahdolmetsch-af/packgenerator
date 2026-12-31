// Bereich: Training, Woche und Challenge
import { describe, it, expect } from 'vitest';
import { erholungText, easyDays } from '../src/lib/erholung/zeile.js';
import { tourStand } from '../src/lib/tourpfad/stand.js';
import { rowWords } from '../src/lib/tourpfad/saetze.js';
import { erholungOf } from '../src/lib/tourpfad/kontext.js';

// «Erholungszeit nach langen Tagen», the line (Noah «1c 2c» 30.12.2026). Fictional numbers only.
const row = (kind, verdict, days = 0) => ({ kind, n: 20, steps: [], verdict, days });
const zeit = (long, big) => ({ long: row('long', long.v, long.d), big: row('big', big.v, big.d) });
const felt = (verdict, days = 0) => ({ kind: 'long', n: 20, steps: [], verdict, days });

describe('erholungText', () => {
  it('says that no recovery time shows when the nights are fine, and adds the mornings', () => {
    const z = zeit({ v: 'none' }, { v: 'thin' });
    expect(erholungText({ zeit: z, felt: felt('thin') })).toMatch(/no recovery time shows/);
    expect(erholungText({ zeit: z, felt: felt('none') })).toMatch(/energy in the mornings after was as usual/);
    expect(erholungText({ zeit: z, felt: felt('dip', 2) })).toMatch(/less energy/);
  });
  it('names the days of a dip, one or many', () => {
    expect(erholungText({ zeit: zeit({ v: 'dip', d: 1 }, { v: 'thin' }) })).toMatch(/up to 1 day to/);
    expect(erholungText({ zeit: zeit({ v: 'dip', d: 2 }, { v: 'thin' }) })).toMatch(/up to 2 days to/);
  });
  it('a tour of several days reads the big stretch, a day the long day', () => {
    const z = zeit({ v: 'dip', d: 1 }, { v: 'none' });
    expect(erholungText({ zeit: z, days: 3 })).toMatch(/big stretch/);
    expect(erholungText({ zeit: z, days: 1 })).toMatch(/long day/);
  });
  it('says only the mornings when the nights are thin, and nothing when both are thin', () => {
    expect(erholungText({ zeit: zeit({ v: 'thin' }, { v: 'thin' }), felt: felt('dip', 1) })).toMatch(/morning than usual/);
    expect(erholungText({ zeit: zeit({ v: 'thin' }, { v: 'thin' }), felt: felt('thin') })).toBeNull();
    expect(erholungText({})).toBeNull();
  });
  it('easyDays takes the larger of the nights and the mornings', () => {
    expect(easyDays({ zeit: zeit({ v: 'dip', d: 1 }, { v: 'thin' }), felt: felt('dip', 2) })).toBe(2);
    expect(easyDays({ zeit: zeit({ v: 'none' }, { v: 'thin' }), felt: felt('none') })).toBe(0);
  });
});

const trip = (extra = {}) => ({ id: 't1', title: 'Jura', domain: 'bikepacking', startDate: '2027-02-10', days: 3, status: 'planned', entries: [], ready: [], route: { km: 240 }, ...extra });
const ctx = (er, extra = {}) => ({ today: '2027-02-01', erholung: er, ...extra });
const er = { zeit: zeit({ v: 'none' }, { v: 'none' }), felt: felt('thin'), long: { has: true, easy: 0 }, big: { has: true, easy: 0 } };

describe('the path of a tour', () => {
  it('has the line before and after a tour of several days, never counted', () => {
    const s = tourStand(trip(), ctx(er));
    const rows = s.phases.flatMap((p) => p.rows);
    expect(rows.find((r) => r.key === 'erholung')).toMatchObject({ phase: 'vorbereiten', hint: true, state: 'done' });
    expect(rows.find((r) => r.key === 'erholung-nach')).toMatchObject({ phase: 'danach', hint: true });
    expect(s.next?.key).not.toBe('erholung');
  });
  it('a dip is a note, «none» is not', () => {
    const dip = { ...er, big: { has: true, easy: 2 } };
    const rows = tourStand(trip(), ctx(dip)).phases.flatMap((p) => p.rows);
    expect(rows.find((r) => r.key === 'erholung').state).toBe('warn');
  });
  it('a day ride counts only from a long route, and no data means no row', () => {
    const keys = (tr, c) => tourStand(tr, c).phases.flatMap((p) => p.rows).map((r) => r.key);
    expect(keys(trip({ days: 1, route: { km: 50 } }), ctx(er))).not.toContain('erholung');
    expect(keys(trip({ days: 1, route: { km: 120 } }), ctx(er))).toContain('erholung');
    expect(keys(trip(), ctx(null))).not.toContain('erholung');
    expect(keys(trip(), ctx({ ...er, big: { has: false, easy: 0 } }))).not.toContain('erholung');
  });
  it('the words of both rows come from the one sentence', () => {
    const r = tourStand(trip(), ctx(er)).phases.flatMap((p) => p.rows);
    expect(rowWords(r.find((x) => x.key === 'erholung')).line).toMatch(/big stretch/);
    expect(rowWords(r.find((x) => x.key === 'erholung-nach')).line).toMatch(/big stretch/);
  });
});

describe('erholungOf', () => {
  it('is null without a day table and never throws', async () => {
    expect(await erholungOf(null, '2027-02-01')).toBeNull();
    expect(await erholungOf({ table: new Map(), feltBy: new Map() }, '2027-02-01')).toMatchObject({ long: { has: false, easy: 0 }, big: { has: false, easy: 0 } });
  });
});
