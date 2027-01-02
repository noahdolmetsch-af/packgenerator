// Bereich: Velos und Pflege
import { describe, it, expect } from 'vitest';
import { JOBS, bikeChoices, dayChoices, writeJob, sinceLast, entriesOf, chainEvery, noteProduct, productNames, otherText, safeDay, addDays, READING_JOBS, readingText } from '../src/lib/amvelo/jobs.js';
import { commandActions } from '../src/lib/search.js';
import { agoText, afterText } from '../src/lib/amvelo/record.js';

const bike = (o = {}) => ({ id: 'b1', name: 'Gravel', km: 1200, parts: [], washes: [], ...o });

describe('«Am Velo gemacht»: jobs and bikes', () => {
  it('offers the five jobs in Noah\'s order', () => {
    expect(JOBS.map((j) => j.key)).toEqual(['chain', 'wash', 'sealant', 'pressure', 'other']);
  });

  it('puts the bike ridden last on top, the others as the list has them', () => {
    const bikes = [bike({ id: 'a', name: 'Alpha' }), bike({ id: 'b', name: 'Beta' }), bike({ id: 'c', name: 'Gamma' })];
    const trips = [
      { id: 't1', bikeId: 'a', startDate: '2026-12-01', entries: [1], createdAt: '2026-11-20' },
      { id: 't2', bikeId: 'c', startDate: '2026-12-20', entries: [1], createdAt: '2026-12-10' },
    ];
    const c = bikeChoices(bikes, trips, '2026-12-29');
    expect(c.map((x) => x.bike.id)).toEqual(['c', 'a', 'b']);
    expect(c[0].last).toBe(true);
    expect(c[1].last).toBe(false);
  });

  it('never offers a retired bike', () => {
    const c = bikeChoices([bike({ id: 'a' }), bike({ id: 'x', name: 'Old', retired: true })], [], '2026-12-29');
    expect(c.map((x) => x.bike.id)).toEqual(['a']);
  });

  it('offers today, yesterday and two days ago', () => {
    expect(dayChoices('2026-12-29').map((d) => d.day)).toEqual(['2026-12-29', '2026-12-28', '2026-12-27']);
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });

  it('a day in the future or a broken day becomes today', () => {
    expect(safeDay('2027-02-01', '2026-12-29')).toBe('2026-12-29');
    expect(safeDay('nonsense', '2026-12-29')).toBe('2026-12-29');
    expect(safeDay('2026-12-20', '2026-12-29')).toBe('2026-12-20');
  });
});

describe('«Am Velo gemacht»: what is written', () => {
  const day = '2026-12-29';

  it('chain lubed: a service of the chain with date and km, like the buttons of Today', () => {
    const r = writeJob(bike(), 'chain', { day });
    const chain = r.changes.parts.find((p) => p.key === 'chain');
    expect(chain.history.at(-1)).toMatchObject({ date: day, km: 1200, action: 'service', result: 'done', by: 'self' });
  });

  it('chain lubed with a product keeps the words on the entry', () => {
    const r = writeJob(bike(), 'chain', { day, product: '  Squirt   Wax ' });
    expect(r.changes.parts.find((p) => p.key === 'chain').history.at(-1).product).toBe('Squirt Wax');
    expect(r.entry.product).toBe('Squirt Wax');
  });

  it('a product on another job is ignored', () => {
    const r = writeJob(bike(), 'wash', { day, product: 'Soap' });
    expect(r.changes.washes).toHaveLength(1);
    expect(r.entry.product).toBeUndefined();
  });

  it('bike washed goes to the bike\'s wash list, sealant and pressure to the tyres', () => {
    expect(writeJob(bike(), 'wash', { day }).changes.washes.at(-1)).toMatchObject({ date: day, km: 1200 });
    const s = writeJob(bike(), 'sealant', { day }).changes.parts.find((p) => p.key === 'tyres').history.at(-1);
    expect(s).toMatchObject({ action: 'service', date: day });
    const p = writeJob(bike(), 'pressure', { day }).changes.parts.find((p) => p.key === 'tyres').history.at(-1);
    expect(p).toMatchObject({ action: 'check', date: day });
  });

  it('something else needs words and goes to bike.jobs', () => {
    expect(writeJob(bike(), 'other', { day, text: '   ' })).toBeNull();
    const r = writeJob(bike({ jobs: [{ date: '2026-11-01', km: 1000, text: 'Bremsen', by: 'self' }] }), 'other', { day, text: ' Bremsbeläge  gereinigt ' });
    expect(r.changes.jobs).toHaveLength(2);
    expect(r.changes.jobs.at(-1)).toEqual({ date: day, km: 1200, text: 'Bremsbeläge gereinigt', by: 'self' });
    expect(otherText('x'.repeat(200))).toHaveLength(80);
  });

  it('an earlier day writes the km of that day when they are given', () => {
    const r = writeJob(bike(), 'chain', { day: '2026-12-20', km: 1100 });
    expect(r.changes.parts.find((p) => p.key === 'chain').history.at(-1)).toMatchObject({ date: '2026-12-20', km: 1100 });
  });

  it('nothing is written for an unknown job, a missing bike or a broken day', () => {
    expect(writeJob(bike(), 'fly', { day })).toBeNull();
    expect(writeJob(null, 'chain', { day })).toBeNull();
    expect(writeJob(bike(), 'chain', { day: 'x' })).toBeNull();
  });

  it('does not touch the stored bike', () => {
    const b = bike();
    const copy = JSON.stringify(b);
    writeJob(b, 'chain', { day, product: 'Oil' });
    expect(JSON.stringify(b)).toBe(copy);
  });
});

describe('«Am Velo gemacht»: how long ago and when next (Noah 5a)', () => {
  const withChain = (...days) => bike({ parts: [{ key: 'chain', history: days.map(([date, km]) => ({ date, km, action: 'service', result: 'done' })) }] });

  it('says how many days and km since the last time', () => {
    const b = withChain(['2026-12-20', 1080], ['2026-12-26', 1130]);
    expect(sinceLast(b, 'chain', { day: '2026-12-29', km: 1200 })).toEqual({ days: 3, km: 70 });
  });

  it('is null for the first entry', () => {
    expect(sinceLast(bike(), 'chain', { day: '2026-12-29', km: 1200 })).toBeNull();
  });

  it('the km are null when one side does not know them', () => {
    const b = withChain(['2026-12-26', null]);
    expect(sinceLast(b, 'chain', { day: '2026-12-29', km: 1200 })).toEqual({ days: 3, km: null });
  });

  it('something else counts only the same words', () => {
    const b = bike({ jobs: [{ date: '2026-12-01', km: 1, text: 'Bremsen', by: 'self' }, { date: '2026-12-10', km: 2, text: 'Sattel', by: 'self' }] });
    expect(sinceLast(b, 'other', { day: '2026-12-29', km: 3, text: 'bremsen' })?.days).toBe(28);
    expect(sinceLast(b, 'other', { day: '2026-12-29', km: 3, text: 'Kette' })).toBeNull();
  });

  it('reads the entries of each job', () => {
    expect(entriesOf(withChain(['2026-12-20', 1]), 'chain')).toHaveLength(1);
    expect(entriesOf(bike({ washes: [{ date: '2026-12-01', km: 1 }] }), 'wash')).toHaveLength(1);
    expect(entriesOf(bike(), 'fly')).toEqual([]);
  });

  it('the chain interval is the bike\'s own wax interval (150 km as the app suggests), null when off', () => {
    expect(chainEvery(bike())).toBe(150);
    expect(chainEvery(bike({ parts: [{ key: 'chain', history: [], everyKm: 200 }] }))).toBe(200);
    expect(chainEvery(bike({ parts: [{ key: 'chain', history: [], everyKm: null }] }))).toBeNull();
  });

  it('writes the sentence for the toast', () => {
    expect(agoText(0)).toBeTruthy();
    const first = afterText('chain', null, 150);
    expect(first).toContain('150');
    expect(afterText('wash', { days: 3, km: 70 }, 150)).toContain('70');
    expect(afterText('wash', { days: 3, km: 70 }, 150)).not.toContain('150');
    expect(afterText('chain', { days: 3, km: null }, null)).not.toContain('km ago');
  });
});

describe('«Am Velo gemacht»: the words for the chain are kept', () => {
  it('counts a name again without regard to case and orders by the latest use', () => {
    let l = noteProduct([], 'Squirt', '2026-12-01');
    l = noteProduct(l, 'Muc-Off', '2026-12-10');
    l = noteProduct(l, 'squirt', '2026-12-20');
    expect(l).toHaveLength(2);
    expect(l.find((p) => p.name === 'Squirt').n).toBe(2);
    expect(productNames(l)).toEqual(['Squirt', 'Muc-Off']);
  });

  it('ignores an empty name and broken lists', () => {
    expect(noteProduct([], '  ', '2026-12-01')).toEqual([]);
    expect(productNames(null)).toEqual([]);
    expect(productNames([{ name: '' }, null, { name: 'A', last: '2026-01-01' }])).toEqual(['A']);
  });
});

describe('Search: «kette» shows the bikes (Noah «1d»)', () => {
  const bikes = [bike({ id: 'a', name: 'Gravel' }), bike({ id: 'b', name: 'Spark' })];
  it('«kette» alone offers one row per bike, in the order given', () => {
    const rows = commandActions('kette', { bikes });
    expect(rows.map((r) => r.cmd)).toEqual([{ kind: 'chain', bikeId: 'a' }, { kind: 'chain', bikeId: 'b' }]);
  });
  it('«kette spark» names the bike, «kette geölt» still works', () => {
    expect(commandActions('kette spark', { bikes }).map((r) => r.cmd.bikeId)).toEqual(['b']);
    expect(commandActions('kette geölt', { bikes })).toHaveLength(2);
    expect(commandActions('kette gewachst gravel', { bikes }).map((r) => r.cmd.bikeId)).toEqual(['a']);
  });
  it('«kette» with a word that is no bike is a search, not a command', () => {
    expect(commandActions('kette wechseln', { bikes })).toEqual([]);
  });
});

describe('the value typed with a job (Noah «4a» 01.01.2027)', () => {
  const day = '2026-12-29';
  it('goes on the entry of the job: tyres pumped, something else, and stays out without a value', () => {
    expect(READING_JOBS).toEqual(['pressure', 'other']);
    const p = writeJob(bike(), 'pressure', { day, reading: ' 2 bar ' });
    expect(p.changes.parts.find((x) => x.key === 'tyres').history.at(-1)).toMatchObject({ action: 'check', reading: '2 bar' });
    const o = writeJob(bike(), 'other', { day, text: 'Sattel tiefer', reading: '1 cm tiefer' });
    expect(o.changes.jobs.at(-1)).toMatchObject({ text: 'Sattel tiefer', reading: '1 cm tiefer' });
    expect(writeJob(bike(), 'pressure', { day }).changes.parts.find((x) => x.key === 'tyres').history.at(-1).reading).toBeUndefined();
    expect(writeJob(bike(), 'pressure', { day, reading: '   ' }).changes.parts.find((x) => x.key === 'tyres').history.at(-1).reading).toBeUndefined();
  });
  it('is made safe and short', () => {
    expect(readingText('x'.repeat(60))).toHaveLength(24);
    expect(readingText(null)).toBe('');
  });
});
