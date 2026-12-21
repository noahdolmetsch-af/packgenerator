// Bereich: Kochen und Alltag
// «Hörbücher» als grosse Seite (Noah 21.12.2026 «1-5a»): «Mehr laden» holt die nächste Seite; mit einer Länge so viele Seiten, bis genug passen.
import { describe, it, expect, vi, afterEach } from 'vitest';
import 'fake-indexeddb/auto';
import { loadMore } from '../src/lib/hoeren/katalog-api.js';
import { filtersOf, PAGE_ROWS, MAX_TOPUP } from '../src/lib/hoeren/katalog.js';

// an invented archive of 200 books; every tenth is short (30 min), the others 3 h
const ALL = Array.from({ length: 200 }, (_, i) => ({ identifier: `erfunden_${i}_librivox`, title: `Erfunden ${i}`, creator: 'A. Muster', runtime: i % 10 === 0 ? '30:00' : '3:00:00' }));
function archive() {
  const asked = [];
  vi.stubGlobal('fetch', async (url) => {
    const u = new URL(url);
    const page = Number(u.searchParams.get('page'));
    const rows = Number(u.searchParams.get('rows'));
    asked.push(page);
    return { ok: true, json: async () => ({ response: { numFound: ALL.length, docs: ALL.slice((page - 1) * rows, page * rows) } }) };
  });
  return asked;
}
afterEach(() => vi.unstubAllGlobals());

describe('load more', () => {
  it('without a length: one page each time, done at the end', async () => {
    const asked = archive();
    let s = await loadMore(filtersOf({}));
    expect(s.books).toHaveLength(PAGE_ROWS);
    expect(s.total).toBe(200);
    expect(s.done).toBe(false);
    s = await loadMore(filtersOf({}), s);
    expect(s.books).toHaveLength(2 * PAGE_ROWS);
    expect(asked).toEqual([1, 2]);
  });
  it('with a length: asks further pages until enough fit, at most MAX_TOPUP', async () => {
    const asked = archive();
    const s = await loadMore(filtersOf({ len: 'kurz' }), undefined, 12);
    expect(asked.length).toBeLessThanOrEqual(MAX_TOPUP);
    expect(s.books.filter((b) => b.min === 30).length).toBe(Math.ceil((asked.length * PAGE_ROWS) / 10));
    expect(s.page).toBe(asked.length);
  });
  it('stops at the last page', async () => {
    archive();
    let s = { books: [], page: 0, total: 0, done: false };
    for (let i = 0; i < 20 && !s.done; i++) s = await loadMore(filtersOf({}), s);
    expect(s.done).toBe(true);
    expect(s.books).toHaveLength(200);
  });
});
