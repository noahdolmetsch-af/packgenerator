// Bereich: Velos und Pflege
import { describe, it, expect } from 'vitest';
import { quickEntry, yearBefore, cameDay, withoutStart, withStart } from '../src/lib/care/startrun.js';
import { partStart } from '../src/lib/kmbook.js';

// «Startpunkte schnell setzen» (Noah 01.12.2026 «2a»): one tap per part. Fictional bike only.
const BIKE = { id: 'test_data_gtp_run', name: 'Demo Lauf', bought: '2025-03-01' };
const LEDGER = [
  { id: 'e1', bikeId: BIKE.id, kind: 'start', state: 'counted', date: '2025-03-01', km: 100 },
  { id: 'e2', bikeId: BIKE.id, kind: 'ride', state: 'counted', date: '2025-06-01', km: 400 },
  { id: 'e3', bikeId: BIKE.id, kind: 'ride', state: 'counted', date: '2026-02-01', km: 800 },
  { id: 'e4', bikeId: BIKE.id, kind: 'ride', state: 'counted', date: '2026-11-20', km: 300 },
];

describe('startrun: the entry of a quick answer', () => {
  it('«new with the bike»: the day the bike came, with the bike km then, marked as from the factory', () => {
    const e = quickEntry('new', BIKE, LEDGER, '2026-12-01');
    expect(e).toMatchObject({ date: '2025-03-01', km: 100, start: true, action: 'replace', result: 'done', carried: 0, from: null });
  });

  it('«about a year ago»: a year back, with the bike km on that day, not marked as from the factory', () => {
    const e = quickEntry('year', BIKE, LEDGER, '2026-12-01');
    expect(e).toMatchObject({ date: '2025-12-01', km: 500, start: false });
  });

  it('«about a year ago» never goes before the day the bike came', () => {
    const e = quickEntry('year', BIKE, LEDGER, '2026-06-01');
    expect(e.date).toBe('2025-06-01');
    const young = quickEntry('year', { ...BIKE, bought: '2026-09-01' }, LEDGER, '2026-12-01');
    expect(young.date).toBe('2026-09-01');
  });

  it('without a ledger the km are 0 and the day is the purchase date or today', () => {
    expect(quickEntry('new', BIKE, [], '2026-12-01')).toMatchObject({ date: '2025-03-01', km: 0 });
    expect(quickEntry('new', { id: 'x', name: 'x' }, [], '2026-12-01')).toMatchObject({ date: '2026-12-01', km: 0 });
  });

  it('«don\'t know» (and anything else) sets nothing', () => {
    expect(quickEntry('skip', BIKE, LEDGER, '2026-12-01')).toBeNull();
    expect(quickEntry(undefined, BIKE, LEDGER, '2026-12-01')).toBeNull();
  });

  it('the entry is a start point the wear code recognises', () => {
    const parts = withStart([{ key: 'chain', history: [] }], 'chain', quickEntry('new', BIKE, LEDGER, '2026-12-01'));
    expect(partStart(parts[0])).toMatchObject({ date: '2025-03-01', km: 100, start: true });
  });
});

describe('startrun: helpers', () => {
  it('yearBefore is calendar arithmetic, also on 29 February', () => {
    expect(yearBefore('2026-12-01')).toBe('2025-12-01');
    expect(yearBefore('2028-02-29')).toBe('2027-02-28');
  });

  it('cameDay: the purchase date, else the oldest start entry, else nothing', () => {
    expect(cameDay(BIKE, LEDGER)).toBe('2025-03-01');
    expect(cameDay({ id: BIKE.id }, LEDGER)).toBe('2025-03-01');
    expect(cameDay({ id: BIKE.id }, [])).toBeNull();
  });

  it('withoutStart lists only parts that have no start point', () => {
    const done = withStart([{ key: 'tyres', history: [] }], 'tyres', quickEntry('new', BIKE, LEDGER, '2026-12-01'))[0];
    expect(withoutStart([{ key: 'chain', history: [] }, done]).map((p) => p.key)).toEqual(['chain']);
  });

  it('withStart puts the mounting before work done after it and leaves other parts alone', () => {
    const later = { date: '2026-05-01', km: 600, action: 'check', result: 'done' };
    const out = withStart([{ key: 'chain', history: [later] }, { key: 'tyres', history: [] }], 'chain', quickEntry('new', BIKE, LEDGER, '2026-12-01'));
    expect(out[0].history.map((h) => h.date)).toEqual(['2025-03-01', '2026-05-01']);
    expect(out[1].history).toEqual([]);
  });
});
