import { describe, it, expect } from 'vitest';
import { verlaufRows, verlaufRowsAll, partOptions, yearsOf, filterRows, sumRows, KINDS } from '../src/lib/care/verlauf.js';
import { partName } from '../src/lib/care.js';
import { costGlance } from '../src/lib/care/glance.js';
import { withVisits } from '../src/lib/workshop.js';

// «Verlauf» (Noah 21.11.2026, Schritt D): fictional bike, km and prices. Plain calendar days.
const rep = (date, km, extra = {}) => ({ date, km, action: 'replace', result: 'done', ...extra });
const bike = (parts = []) => ({ id: 'b1', name: 'Test-Velo', km: 6420, parts });
const visits = [
  { id: 'v1', bikeId: 'b1', date: '2026-09-12', km: 6000, shop: 'Test-Werkstatt', totalChf: 189, parts: [{ part: 'padsF', action: 'replace', chf: 60 }, { part: 'padsR', action: 'replace', chf: 60 }] },
  { id: 'v2', bikeId: 'b1', date: '2025-05-02', km: 3000, shop: 'Test-Werkstatt', parts: [{ part: 'chain', action: 'service' }] },
  { id: 'vx', bikeId: 'other', date: '2026-09-13', totalChf: 999, parts: [] },
];
const inspections = [
  { id: 'i1', bikeId: 'b1', level: 'monthly', date: '2026-11-09', km: 6090, done: true, results: [{ state: 'ok' }, { state: 'ok' }, { state: 'watch' }, { state: 'shop' }] },
  { id: 'i2', bikeId: 'b1', level: 'quick', date: '2026-11-20', done: false, results: [] },
  { id: 'i3', bikeId: 'other', level: 'full', date: '2026-10-01', done: true, results: [] },
];
const parts = [
  { key: 'chain', model: 'Testkette', history: [rep('2026-08-18', 5700, { chf: 54, by: 'self' }), { date: '2026-11-09', km: 6090, action: 'check', result: 'ok', value: 0.2 }] },
  { key: 'tyres', history: [rep('2026-06-24', 5200, { chf: 96, by: 'self' }), rep('2026-03-01', 4800, { by: 'self' }), { date: '2026-04-01', action: 'replace', result: 'needed', by: 'self' }] },
  { key: 'cassette', history: [rep('2026-02-10', 4000, { chf: 25, by: 'shop' })] },
];

describe('the timeline', () => {
  const rows = verlaufRows(withVisits(bike(parts), visits), visits, inspections);
  it('has service, checks and parts of this bike only, newest first', () => {
    expect(rows.map((r) => `${r.day} ${r.kind}`)).toEqual([
      '2026-11-09 check',
      '2026-11-09 care', // the measured chain (no inspection): own care since 29.12.2026
      '2026-09-12 service',
      '2026-08-18 part',
      '2026-06-24 part',
      '2026-03-01 part',
      '2026-02-10 service',
      '2025-05-02 service',
    ]);
  });
  it('counts a visit once (not again as the part entries it brought), with its total', () => {
    const v = rows.find((r) => r.visitId === 'v1');
    expect(v).toMatchObject({ kind: 'service', chf: 189, shop: 'Test-Werkstatt', km: 6000 });
    expect(rows.filter((r) => r.day === '2026-09-12')).toHaveLength(1);
    expect(rows.find((r) => r.visitId === 'v2').chf).toBe(null);
  });
  it('a check says what it found; an open one is not there', () => {
    expect(rows[0]).toMatchObject({ kind: 'check', level: 'monthly', ok: 2, watch: 1, fix: 1, chf: null });
    expect(rows.some((r) => r.id.startsWith('i-i2') || r.day === '2026-11-20')).toBe(false);
  });
  it('shop work without a visit is one service row per day; «work needed» is not a row', () => {
    expect(rows.find((r) => r.id === 's-2026-02-10')).toMatchObject({ kind: 'service', chf: 25, jobs: [partName({ key: 'cassette' })] });
    expect(rows.some((r) => r.day === '2026-04-01')).toBe(false);
  });
  it('filters by kind and year, lists the years', () => {
    expect(yearsOf(rows)).toEqual(['2026', '2025']);
    expect(filterRows(rows, 'service').map((r) => r.kind)).toEqual(['service', 'service', 'service']);
    expect(filterRows(rows, 'all', '2025')).toHaveLength(1);
    expect(filterRows(rows, 'part', '2025')).toHaveLength(0);
  });
  it('the chip kinds are care, repair, service, part, check', () => {
    expect(KINDS).toEqual(['care', 'repair', 'service', 'part', 'check']);
  });
  it('the year sum is the same as «Costs» in «Auf einen Blick»', () => {
    const view = withVisits(bike(parts), visits);
    const s = sumRows(filterRows(rows, 'all', '2026'));
    expect(s.chf).toBe(costGlance(view, visits, '2026').total);
    expect(s.chf).toBe(189 + 25 + 54 + 96);
    expect(s.unknown).toBe(0);
    expect(sumRows(filterRows(rows, 'all', '2025'))).toEqual({ chf: 0, unknown: 1 });
  });
});

// Noah 29.12.2026 «4a»: the old log is part of the Verlauf: chain, wash, own care, repairs next to workshop, parts and checks.
describe('care and repairs in the same list', () => {
  const stored = {
    id: 'b1',
    name: 'Test-Velo',
    km: 6420,
    washes: [{ date: '2026-11-12', km: 6100, by: 'self' }],
    jobs: [{ date: '2026-11-13', km: 6110, text: 'Schaltauge gerichtet', by: 'self' }],
    parts: [
      { key: 'chain', history: [{ date: '2026-11-10', km: 6095, action: 'service', result: 'done', by: 'self', product: 'Testwachs' }, { date: '2026-11-11', km: 6099, action: 'check', result: 'ok', by: 'self', inspectionId: 'i9' }] },
      { key: 'tyres', history: [{ date: '2026-11-14', km: 6120, action: 'service', result: 'done', by: 'self' }, { date: '2026-11-15', km: 6130, action: 'check', result: 'ok', by: 'self' }, { date: '2026-11-16', km: 6140, action: 'check', result: 'needed', by: 'self' }] },
      { key: 'brakes', history: [{ date: '2026-11-17', km: 6150, action: 'service', result: 'done', by: 'self' }] },
    ],
  };
  const tasks = [
    { id: 't1', task: 'Sattel nachziehen', bikeId: 'b1', status: 'done', statusDate: '2026-11-18', by: 'self' },
    { id: 't2', task: 'Anderes Velo', bikeId: 'other', status: 'done', statusDate: '2026-11-18' },
    { id: 't3', task: 'Noch offen', bikeId: 'b1', status: 'open', statusDate: '2026-11-19' },
  ];
  const rows = verlaufRows(stored, [], [], tasks);
  it('has the chain, the wash, something else, the tyres and the repair, newest first', () => {
    expect(rows.map((r) => `${r.day} ${r.kind} ${r.job ?? ''}`.trim())).toEqual([
      '2026-11-18 repair',
      '2026-11-17 care',
      '2026-11-16 care pressure',
      '2026-11-15 care pressure',
      '2026-11-14 care sealant',
      '2026-11-13 care other',
      '2026-11-12 care wash',
      '2026-11-10 care chain',
    ]);
  });
  it('an inspection\'s own check entry is not a second row', () => {
    expect(rows.some((r) => r.day === '2026-11-11')).toBe(false);
  });
  it('says the product, the text and when work is needed', () => {
    expect(rows.find((r) => r.job === 'chain').product).toBe('Testwachs');
    expect(rows.find((r) => r.job === 'other').text).toBe('Schaltauge gerichtet');
    expect(rows.find((r) => r.day === '2026-11-16').worn).toBe(true);
    expect(rows.find((r) => r.kind === 'repair')).toMatchObject({ text: 'Sattel nachziehen', by: 'self' });
  });
  it('filters care and repairs; costs nothing', () => {
    expect(filterRows(rows, 'care')).toHaveLength(7);
    expect(filterRows(rows, 'repair')).toHaveLength(1);
    expect(sumRows(rows)).toEqual({ chf: 0, unknown: 0 });
  });
});

// «Alle Velos», Teile-Filter und Werte (Noah «1a 2a 3a 4a» 01.01.2027)
describe('all bikes, the filter by part, the reading', () => {
  const b1 = withVisits(bike([
    { key: 'chain', history: [{ date: '2026-10-01', km: 6300, action: 'service', result: 'done', by: 'self', reading: '' }] },
    { key: 'tyres', history: [{ date: '2026-10-05', km: 6320, action: 'check', result: 'ok', by: 'self', reading: '2 bar' }] },
  ]), visits);
  const b2 = { id: 'b2', name: 'Zweites Velo', km: 100, parts: [{ key: 'chain', history: [{ date: '2026-10-09', km: 90, action: 'service', result: 'done', by: 'self' }] }], washes: [{ date: '2026-10-08', km: 95, by: 'self' }], jobs: [{ date: '2026-10-07', km: 92, text: 'Sattel 1 cm tiefer', reading: '1 cm', by: 'self' }] };
  const vs = [...visits, { id: 'v9', bikeId: 'b2', date: '2026-10-10', km: 100, shop: 'Test-Werkstatt', totalChf: 80, parts: [{ part: 'chain', action: 'replace', chf: 50 }] }];
  const all = verlaufRowsAll([b1, withVisits(b2, vs)], vs, inspections, []);

  it('puts the bikes in one list, newest first, every row with its bike', () => {
    expect(all.find((r) => r.day === '2026-10-10')).toMatchObject({ bikeId: 'b2', bikeName: 'Zweites Velo', kind: 'service' });
    expect(new Set(all.map((r) => r.id)).size).toBe(all.length);
    expect(all.filter((r) => r.bikeId === 'b1').length).toBeGreaterThan(3);
    const days = all.map((r) => r.day);
    expect([...days].sort().reverse()).toEqual(days);
  });
  it('keeps what was typed as a reading on the row', () => {
    expect(all.find((r) => r.job === 'pressure' || (r.partKey === 'tyres' && r.kind === 'care' && r.action === 'check' && r.reading))?.reading).toBe('2 bar');
    expect(all.find((r) => r.job === 'other')).toMatchObject({ text: 'Sattel 1 cm tiefer', reading: '1 cm' });
  });
  it('lists the parts and filters by one: a visit splits into its jobs, the chain jobs of the shop come with the price of the line', () => {
    const parts = partOptions(all);
    expect(parts.find((p) => p.key === 'chain').n).toBeGreaterThanOrEqual(3);
    const chain = filterRows(all, 'all', '', 'chain');
    expect(chain.every((r) => r.partKeys.includes('chain'))).toBe(true);
    const shop = chain.find((r) => r.kind === 'service' && r.bikeId === 'b2');
    expect(shop).toMatchObject({ line: true, chf: 50, km: 100, jobs: [partName({ key: 'chain' })] });
    expect(sumRows(chain.filter((r) => r.bikeId === 'b2')).chf).toBe(50);
  });
  it('a wash has its own word in the filter', () => {
    expect(filterRows(all, 'all', '', 'wash').map((r) => r.job)).toEqual(['wash']);
  });
  it('without a part the visit stays one row', () => {
    expect(filterRows(all, 'service').filter((r) => r.bikeId === 'b2')).toHaveLength(1);
  });
});
