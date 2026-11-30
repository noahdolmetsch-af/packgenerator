// Bereich: Packen
import { describe, it, expect } from 'vitest';
import { ownRoutes, reasonChips, routeCopy, MAX_CHIPS } from '../src/lib/routen/finden.js';

const line = [[47.1, 8.1], [47.2, 8.2], [47.3, 8.3]];
const trip = (id, title, km, start) => ({ id, title, startDate: start, days: 1, route: { name: title, km, gainM: 500, lossM: 480, maxM: 900, line } });

describe('ownRoutes', () => {
  it('takes the routes of the trips once, the newest first', () => {
    const r = ownRoutes([trip('a', 'Runde', 40, '2026-05-01'), trip('b', 'Runde', 40.2, '2026-06-01'), trip('c', 'Berg', 55, '2026-04-01'), { id: 'd', title: 'ohne', route: null }]);
    expect(r.map((x) => x.title)).toEqual(['Runde', 'Berg']);
    expect(r[0].id).toBe('own-b');
    expect(r[0].up).toBe(500);
    expect(r[0].src).toBe('own');
  });
  it('leaves out a route without a line', () => {
    expect(ownRoutes([{ id: 'x', route: { name: 'k', km: 10, line: [[1, 1]] } }])).toEqual([]);
  });
  it('copies the route, not the object', () => {
    const [r] = ownRoutes([trip('a', 'Runde', 40, '2026-05-01')]);
    const c = routeCopy(r);
    expect(c).toEqual(r.route);
    expect(c).not.toBe(r.route);
  });
});

describe('reasonChips', () => {
  const t = (s, p = {}) => s.replace(/\{(\w+)\}/g, (_, k) => p[k]);
  const hoursText = (h) => `${h} h`;
  it('puts the good reasons first and cuts at four', () => {
    const why = [
      { k: 'time', tone: 'ok', hours: 3, mine: true },
      { k: 'free', tone: 'warn' },
      { k: 'new', tone: 'ok', share: 40 },
      { k: 'form', tone: 'ok', key: 'fit' },
      { k: 'away', tone: 'ok', km: 12 },
      { k: 'bike', tone: 'warn', key: 'nomtb' },
    ];
    const c = reasonChips(why, { t, hoursText });
    expect(c.length).toBe(MAX_CHIPS);
    expect(c.map((x) => x.k)).toEqual(['time', 'new', 'form', 'away']);
  });
  it('says the best day of the week and keeps the warnings behind the good ones', () => {
    const c = reasonChips([{ k: 'level', tone: 'warn' }], { t, hoursText, best: { date: '2026-12-05', level: 'good' }, dayText: () => 'Saturday' });
    expect(c.map((x) => x.text)).toEqual(['Best day: Saturday', 'Difficult']);
  });
});
