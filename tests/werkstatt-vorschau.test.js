// Bereich: Velos und Pflege
// «Was kommt als Nächstes und was kostet es» (Noah «1 a b c» 01.01.2027): what falls due soon, with the price from the own receipts.
import { describe, it, expect } from 'vitest';
import { nextUp, nextUpOf } from '../src/lib/werkstatt/vorschau.js';
import { ensureParts } from '../src/lib/care.js';
import { withVisits } from '../src/lib/workshop.js';

const TODAY = '2026-10-09';
function bike(extra = {}) {
  const b = { id: 'b1', name: 'test_data_gtp_ Hardtail', type: 'Hardtail', bought: '2025-01-01', ...extra };
  return { ...b, parts: ensureParts(b) };
}

describe('nextUp', () => {
  it('gives nothing for a bike without history', () => {
    const v = withVisits(bike(), []);
    expect(nextUpOf(v, [], [], TODAY)).toBe(null);
  });

  it('lists a shop service that is near (time interval) with the last price from the receipts', () => {
    const b = bike();
    const fork = b.parts.find((p) => p.key === 'fork');
    expect(fork).toBeTruthy();
    // last fork service 11 months ago by the shop -> due in about a month
    fork.history = [{ date: '2025-10-25', action: 'service', by: 'shop', result: 'done' }];
    const visits = [{ id: 'v1', bikeId: 'b1', date: '2025-10-25', shop: 'test_data_gtp_ Shop', parts: [{ part: 'fork', action: 'service', what: 'Gabel-Service', chf: 180 }] }];
    const r = nextUpOf(withVisits(b, visits), visits, [], TODAY);
    expect(r?.rows.map((x) => [x.key, x.chf])).toEqual([['fork', 180]]);
    expect(r.total).toBe(180);
    expect(r.unknown).toBe(0);
  });

  it('counts a job without a known price as unknown and leaves out what the owner does himself', () => {
    const b = bike();
    const fork = b.parts.find((p) => p.key === 'fork');
    fork.history = [{ date: '2025-10-25', action: 'service', by: 'shop', result: 'done' }];
    const r = nextUp([b], [], [], TODAY);
    expect(r.list.length).toBe(1);
    expect(r.total).toBe(0);
    expect(r.unknown).toBe(1);
    // the same job done by himself every time is not for the shop
    fork.history = [{ date: '2025-10-25', action: 'service', by: 'self', result: 'done' }];
    expect(nextUp([b], [], [], TODAY).list).toEqual([]);
  });

  it('skips a retired bike', () => {
    const b = bike({ retired: '2026-09-01' });
    b.parts.find((p) => p.key === 'fork').history = [{ date: '2025-10-25', action: 'service', by: 'shop', result: 'done' }];
    expect(nextUp([b], [], [], TODAY).list).toEqual([]);
  });
});
