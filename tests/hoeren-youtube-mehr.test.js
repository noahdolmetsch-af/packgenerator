// Bereich: Kochen und Alltag
// «Mehr laden» bei den YouTube-Videos (Noah 21.12.2026 «c»): die App fragt die nächste Seite mit dem Merkzeichen, hält nur die erste auf dem Gerät.
import { describe, it, expect } from 'vitest';
import 'fake-indexeddb/auto';
import { ytSuggest, YT_CACHE, YT_PAGES } from '../src/lib/hoeren/yt-api.js';
import { db } from '../src/lib/db.js';

const vid = (n) => ({ id: `erfunden${String(n).padStart(3, '0')}`, title: `Erfundenes Video ${n}`, channel: 'K', published: '2026-12-01', thumb: '', sec: 60 });
const net = (pages, seen = []) => async (url) => {
  const u = new URL(url);
  seen.push(u.searchParams.get('page') ?? '');
  const page = pages[u.searchParams.get('page') ?? ''];
  return new Response(JSON.stringify(page), { status: 200, headers: { 'content-type': 'application/json' } });
};
const PAGES = { '': { items: [vid(1), vid(2)], next: 'TOKEN_2' }, TOKEN_2: { items: [vid(3)], next: '' } };

describe('ytSuggest: Mehr laden', () => {
  it('the first page brings its token and is kept; the next page is asked with the token and not kept', async () => {
    await db.meta.delete(YT_CACHE);
    const seen = [];
    const a = await ytSuggest('Velo Kette', { fetcher: net(PAGES, seen), now: 1000 });
    expect(a.items.map((x) => x.id)).toEqual(['erfunden001', 'erfunden002']);
    expect(a.next).toBe('TOKEN_2');
    const b = await ytSuggest('Velo Kette', { page: a.next, fetcher: net(PAGES, seen), now: 1001 });
    expect(b.items.map((x) => x.id)).toEqual(['erfunden003']);
    expect(b.next).toBe('');
    expect(seen).toEqual(['', 'TOKEN_2']);
    const kept = (await db.meta.get(YT_CACHE)).value['Velo Kette'];
    expect(kept.items).toHaveLength(2);
    expect(kept.next).toBe('TOKEN_2');
    // again within a day: the first page from the device, with its token
    const again = await ytSuggest('Velo Kette', { fetcher: net(PAGES, seen), now: 2000 });
    expect(again.next).toBe('TOKEN_2');
    expect(seen).toHaveLength(2);
  });
  it('an answer kept before «Mehr laden» (no token field) is asked once more', async () => {
    await db.meta.put({ key: YT_CACHE, value: { Alt: { at: 1000, items: [vid(9)] } } });
    const seen = [];
    const a = await ytSuggest('Alt', { fetcher: net(PAGES, seen), now: 2000 });
    expect(seen).toEqual(['']);
    expect(a.next).toBe('TOKEN_2');
  });
  it('a bad token is not sent; without a connection or at the used-up amount a later page says so', async () => {
    const seen = [];
    await ytSuggest('Velo Kette', { page: 'a b&x', fetcher: net(PAGES, seen), now: 5e9 });
    expect(seen).toEqual(['']); // treated as the first page
    const off = await ytSuggest('Velo Pause', { page: 'TOKEN_2', fetcher: async () => { throw new Error('weg'); }, now: 1 });
    expect(off).toEqual({ items: [], next: '', state: 'offline' });
    const quota = await ytSuggest('Velo Pause', { page: 'TOKEN_2', fetcher: async () => new Response('{}', { status: 429 }), now: 1 });
    expect(quota.state).toBe('quota');
  });
  it('at most YT_PAGES pages per word (the same number as the server tells)', () => {
    expect(YT_PAGES).toBe(4);
  });
});
