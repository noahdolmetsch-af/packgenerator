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
