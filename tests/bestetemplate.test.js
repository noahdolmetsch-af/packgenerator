// Bereich: Touren
// «Packvorlagen auffindbar» (Noah «2a» 18.12.2026): welche Vorlage «Neue Tour» vorwählt: nur eine von gleicher Länge, dann gleiches Velo und gleiche Nacht, dann die meistbenutzte.
import { describe, it, expect } from 'vitest';
import { bestTemplate } from '../src/lib/templates.js';

const tpl = (id, days, extra = {}) => ({ id, name: id, days, createdAt: '2026-01-01T00:00:00Z', ...extra });
const TODAY = '2026-12-18';

describe('bestTemplate', () => {
  it('nichts, wenn keine Vorlage zur Länge passt', () => {
    expect(bestTemplate([tpl('zwei', 2)], { days: 1 }, [], TODAY)).toBeNull();
    expect(bestTemplate([], { days: 1 }, [], TODAY)).toBeNull();
  });
  it('wählt die Vorlage mit gleicher Länge', () => {
    expect(bestTemplate([tpl('tag', 1), tpl('zwei', 2)], { days: 2 }, [], TODAY).id).toBe('zwei');
    expect(bestTemplate([tpl('tag', 1), tpl('lang', 5)], { days: 3 }, [], TODAY).id).toBe('lang');
  });
  it('gleiches Velo und gleiche Nacht gewinnen', () => {
    const list = [tpl('a', 2, { overnight: 'hotel' }), tpl('b', 2, { overnight: 'outdoor', bikeId: 'v1' })];
    expect(bestTemplate(list, { days: 2, overnight: 'outdoor', bikeId: 'v1' }, [], TODAY).id).toBe('b');
    expect(bestTemplate(list, { days: 2, overnight: 'hotel', bikeId: 'v9' }, [], TODAY).id).toBe('a');
  });
  it('bei Gleichstand die zuletzt benutzte, dann die zuletzt geänderte', () => {
    const list = [tpl('alt', 1), tpl('neu', 1, { updatedAt: '2026-06-01T00:00:00Z' })];
    expect(bestTemplate(list, { days: 1 }, [], TODAY).id).toBe('neu');
    const trips = [{ id: 't1', templateId: 'alt', startDate: '2026-12-01', finished: true }];
    expect(bestTemplate(list, { days: 1 }, trips, TODAY).id).toBe('alt');
  });
  it('übergeht archivierte Vorlagen', () => {
    expect(bestTemplate([tpl('a', 1, { archivedAt: '2026-02-01' })], { days: 1 }, [], TODAY)).toBeNull();
  });
});
