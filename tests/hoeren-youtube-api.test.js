// Bereich: Kochen und Alltag
// Video-Vorschläge auf Hören (Noah 20.12.2026 «ja youtube schlüssel»): /api/lake?action=youtube&q=… mit Noahs Schlüssel aus der Vercel-Umgebung.
// Nur erfundene Antworten; der Schlüssel steht nie in der Antwort.
import { describe, it, expect } from 'vitest';
import { okQuery, searchUrl, itemsFrom, findVideos, YoutubeError, YT_MAX } from '../api/_lib/youtube.js';
import { makeHandler, YT_CACHE, ACTIONS } from '../api/lake.js';
import { DAY_CAPS } from '../api/_lib/daycap.js';

const KEY = 'test-key-not-real';
const item = (id, title, extra = {}) => ({
  id: { kind: 'youtube#video', videoId: id },
  snippet: { title, channelTitle: 'Kanal Beispiel', publishedAt: '2026-03-14T09:00:00Z', thumbnails: { medium: { url: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` } }, ...extra },
});
const answer = { items: [item('abcdefghijk', 'Gravel &amp; Kaffee: eine Runde'), item('ABCDEFGHIJ_', 'Kette &quot;richtig&quot; ölen')] };
const fakeNet = ({ status = 200, body = answer, seen = [] } = {}) => async (url) => {
  seen.push(String(url));
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
};
const req = (q) => new Request(`https://packgen-three.vercel.app/api/lake?action=youtube${q === undefined ? '' : `&q=${encodeURIComponent(q)}`}`, { headers: { origin: 'https://noahdolmetsch-af.github.io' } });
const noCap = () => null;

describe('youtube: the pure parts', () => {
  it('a search word is 2 to 80 characters, spaces folded', () => {
    expect(okQuery('  Kette   ölen ')).toBe('Kette ölen');
    expect(okQuery('a')).toBe('');
    expect(okQuery('x'.repeat(81))).toBe('');
    expect(okQuery(null)).toBe('');
  });
  it('the address asks for embeddable videos, German first, Swiss region, at most 12', () => {
    const u = new URL(searchUrl('Bikepacking', KEY, 50));
    expect(u.origin + u.pathname).toBe('https://www.googleapis.com/youtube/v3/search');
    expect(u.searchParams.get('type')).toBe('video');
    expect(u.searchParams.get('videoEmbeddable')).toBe('true');
    expect(u.searchParams.get('relevanceLanguage')).toBe('de');
    expect(u.searchParams.get('regionCode')).toBe('CH');
    expect(u.searchParams.get('maxResults')).toBe(String(YT_MAX));
    expect(u.searchParams.get('key')).toBe(KEY);
  });
  it('items are small and checked: bad ids, empty titles and foreign pictures fall out, entities are undone', () => {
    const list = itemsFrom({
      items: [
        item('abcdefghijk', 'Gravel &amp; Kaffee'),
        item('short', 'Falsche Id'),
        item('zzzzzzzzzzz', '   '),
        item('yyyyyyyyyyy', 'Bild von woanders', { thumbnails: { medium: { url: 'http://example.test/a.jpg' } } }),
        { id: { kind: 'youtube#channel', channelId: 'UC123' }, snippet: { title: 'Ein Kanal' } },
      ],
    });
    expect(list).toEqual([
      { id: 'abcdefghijk', title: 'Gravel & Kaffee', channel: 'Kanal Beispiel', published: '2026-03-14', thumb: 'https://i.ytimg.com/vi/abcdefghijk/mqdefault.jpg' },
      { id: 'yyyyyyyyyyy', title: 'Bild von woanders', channel: 'Kanal Beispiel', published: '2026-03-14', thumb: '' },
    ]);
    expect(itemsFrom(null)).toEqual([]);
  });
  it('without a key nothing goes out', async () => {
    const seen = [];
    await expect(findVideos('Velo', { key: '', doFetch: fakeNet({ seen }) })).rejects.toMatchObject({ code: 'no_key' });
    expect(seen).toEqual([]);
  });
  it('403 from YouTube is the used-up free amount, anything else is unreachable', async () => {
    await expect(findVideos('Velo', { key: KEY, doFetch: fakeNet({ status: 403 }) })).rejects.toBeInstanceOf(YoutubeError);
    await expect(findVideos('Velo', { key: KEY, doFetch: fakeNet({ status: 403 }) })).rejects.toMatchObject({ code: 'quota' });
    await expect(findVideos('Velo', { key: KEY, doFetch: fakeNet({ status: 500 }) })).rejects.toMatchObject({ code: 'unreachable' });
    await expect(findVideos('Velo', { key: KEY, doFetch: async () => { throw new Error('net'); } })).rejects.toMatchObject({ code: 'unreachable' });
  });
});

describe('youtube: /api/lake?action=youtube', () => {
  it('answers the items with a day of cache, and the key never stands in the answer', async () => {
    const seen = [];
    const h = makeHandler({ doFetch: fakeNet({ seen }), env: { YOUTUBE_API_KEY: KEY }, capStore: noCap });
    const res = await h(req('Kette ölen'));
    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe(YT_CACHE);
    const text = await res.text();
    expect(text).not.toContain(KEY);
    const body = JSON.parse(text);
    expect(body.q).toBe('Kette ölen');
    expect(body.items.map((x) => x.title)).toEqual(['Gravel & Kaffee: eine Runde', 'Kette "richtig" ölen']);
    expect(new URL(seen[0]).searchParams.get('q')).toBe('Kette ölen');
  });
  it('without a key the server says so (503 no_key), a bad word is 400, the used-up amount 429', async () => {
    expect((await makeHandler({ doFetch: fakeNet(), env: {}, capStore: noCap })(req('Velo'))).status).toBe(503);
    expect((await makeHandler({ doFetch: fakeNet(), env: { YOUTUBE_API_KEY: KEY }, capStore: noCap })(req('a'))).status).toBe(400);
    expect((await makeHandler({ doFetch: fakeNet(), env: { YOUTUBE_API_KEY: KEY }, capStore: noCap })(req())).status).toBe(400);
    expect((await makeHandler({ doFetch: fakeNet({ status: 403 }), env: { YOUTUBE_API_KEY: KEY }, capStore: noCap })(req('Velo'))).status).toBe(429);
    expect((await makeHandler({ doFetch: fakeNet({ status: 500 }), env: { YOUTUBE_API_KEY: KEY }, capStore: noCap })(req('Velo'))).status).toBe(502);
  });
  it('is listed as an action and has its own daily cap below the free amount (100 searches)', () => {
    expect(ACTIONS).toContain('youtube');
    expect(DAY_CAPS.youtube).toBeGreaterThan(0);
    expect(DAY_CAPS.youtube).toBeLessThan(100);
  });
});

describe('youtube: Laenge und Bilder (Videos einfacher, Noah 20.12.2026 «1b»)', () => {
  it('secOf liest die Laenge, durationsFrom ordnet sie den Videos zu', async () => {
    const { secOf, durationsFrom, durationsUrl } = await import('../api/_lib/youtube.js');
    expect(secOf('PT1H2M3S')).toBe(3723);
    expect(secOf('PT14M2S')).toBe(842);
    expect(secOf('P1D')).toBe(0);
    expect(durationsFrom({ items: [{ id: 'abcdefghijk', contentDetails: { duration: 'PT8M45S' } }, { id: 'kurz', contentDetails: { duration: 'PT1M' } }] })).toEqual({ abcdefghijk: 525 });
    const u = new URL(durationsUrl(['abcdefghijk', 'ABCDEFGHIJ_'], KEY));
    expect(u.searchParams.get('id')).toBe('abcdefghijk,ABCDEFGHIJ_');
    expect(u.searchParams.get('part')).toBe('contentDetails');
  });
  it('findVideos fragt die Laengen in einem zweiten, billigen Aufruf und gibt sie mit', async () => {
    const seen = [];
    const net = async (url) => {
      seen.push(String(url));
      const body = /\/videos\?/.test(String(url)) ? { items: [{ id: 'abcdefghijk', contentDetails: { duration: 'PT8M45S' } }] } : answer;
      return new Response(JSON.stringify(body), { status: 200, headers: { 'content-type': 'application/json' } });
    };
    const r = await findVideos('Kette', { key: KEY, doFetch: net });
    expect(seen).toHaveLength(2);
    expect(r.items.map((x) => x.sec)).toEqual([525, 0]);
  });
  it('ohne Laengen kommen die Videos trotzdem', async () => {
    let n = 0;
    const net = async () => (n++ ? Promise.reject(new Error('weg')) : new Response(JSON.stringify(answer), { status: 200 }));
    const r = await findVideos('Kette', { key: KEY, doFetch: net });
    expect(r.items).toHaveLength(2);
    expect(r.items.every((x) => x.sec === 0)).toBe(true);
  });
  it('Bilder laufen nicht ueber den Server (Noah 20.12.2026 1a): ytthumb gibt es nicht', async () => {
    const h = makeHandler({ doFetch: async () => new Response('', { status: 200 }), capStore: () => null });
    expect((await h(new Request('https://packgen-three.vercel.app/api/lake?action=ytthumb&id=abcdefghijk'))).status).toBe(400);
    expect(ACTIONS).not.toContain('ytthumb');
  });
});

describe('youtube: Mehr laden (Noah 21.12.2026 «c»)', () => {
  it('a page token is letters, digits, - and _ only', async () => {
    const { okPage, YT_PAGES } = await import('../api/_lib/youtube.js');
    expect(okPage('CAwQAA')).toBe('CAwQAA');
    expect(okPage('a-b_c')).toBe('a-b_c');
    expect(okPage('a b')).toBe('');
    expect(okPage('x&key=other')).toBe('');
    expect(okPage('x'.repeat(61))).toBe('');
    expect(okPage('')).toBe('');
    expect(okPage(null)).toBe('');
    expect(YT_PAGES).toBe(4);
  });
  it('the address carries the page token only when it is one', () => {
    expect(new URL(searchUrl('Velo', KEY, 12, 'CAwQAA')).searchParams.get('pageToken')).toBe('CAwQAA');
    expect(new URL(searchUrl('Velo', KEY, 12, 'a b')).searchParams.has('pageToken')).toBe(false);
    expect(new URL(searchUrl('Velo', KEY)).searchParams.has('pageToken')).toBe(false);
  });
  it('findVideos gives the next token with the items; at the end it is empty', async () => {
    const seen = [];
    const r = await findVideos('Velo', { key: KEY, page: 'CAwQAA', doFetch: fakeNet({ seen, body: { ...answer, nextPageToken: 'CBQQAA' } }) });
    expect(r.next).toBe('CBQQAA');
    expect(new URL(seen[0]).searchParams.get('pageToken')).toBe('CAwQAA');
    const last = await findVideos('Velo', { key: KEY, doFetch: fakeNet() });
    expect(last.next).toBe('');
  });
  it('the server passes the page on, a bad one is 400, and the key still never stands in the answer', async () => {
    const seen = [];
    const h = makeHandler({ doFetch: fakeNet({ seen, body: { ...answer, nextPageToken: 'CBQQAA' } }), env: { YOUTUBE_API_KEY: KEY }, capStore: noCap });
    const ok = await h(new Request('https://packgen-three.vercel.app/api/lake?action=youtube&q=Velo&page=CAwQAA', { headers: { origin: 'https://noahdolmetsch-af.github.io' } }));
    expect(ok.status).toBe(200);
    const text = await ok.text();
    expect(text).not.toContain(KEY);
    expect(JSON.parse(text).next).toBe('CBQQAA');
    expect(new URL(seen[0]).searchParams.get('pageToken')).toBe('CAwQAA');
    const bad = await h(new Request('https://packgen-three.vercel.app/api/lake?action=youtube&q=Velo&page=a%26key%3Dx', { headers: { origin: 'https://noahdolmetsch-af.github.io' } }));
    expect(bad.status).toBe(400);
    expect(seen).toHaveLength(2); // the bad page asked nothing (one search, one length question)
  });
});
