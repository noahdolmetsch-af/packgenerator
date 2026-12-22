// Bereich: Kochen und Alltag
// Hören «Mehr Folgen und mehr Quellen» (Noah 21.12.2026, «Dazu alle Folgen per RSS», «Dazu fyyd (deutsch)»):
// /api/lake?action=feed&id=… liest den Feed einer Apple-Sendung, ?action=fyyd sucht im freien deutschen Verzeichnis fyyd.de.
// Nur erfundene Antworten; nichts geht ins Netz.
import { describe, it, expect } from 'vitest';
import { parseFeed, minutesOf, dayOf, okFeedUrl, okShowId, okWord, unxml, shortText, feedOf, fyydSearch, fyydEpisodes, fyydEpisodeFrom, readCapped, FEED_MAX } from '../api/_lib/podfeed.js';
import { makeHandler, FEED_CACHE } from '../api/lake.js';
import { DAY_CAPS } from '../api/_lib/daycap.js';
import { serverEpisode, withOlder, plusFyyd, isFyyd } from '../src/lib/hoeren/hoeren.js';
import { feedAll, fyydFind, fyydShow, searchAll } from '../src/lib/hoeren/api.js';

const item = (n, date, extra = '') => `<item><title><![CDATA[Folge ${n}: Pässe &amp; Kaffee]]></title><guid isPermaLink="false">g-${n}</guid><pubDate>${date}</pubDate><itunes:duration>${n}:05:00</itunes:duration><enclosure url="http://audio.example.test/f${n}.mp3?x=1" length="1" type="audio/mpeg"/><description>&lt;p&gt;Eine lange Beschreibung der Folge ${n} mit einem Link https://example.test und genug Worten.&lt;/p&gt;</description>${extra}</item>`;
const FEED = `<?xml version="1.0"?><rss><channel><title>Beispiel-Podcast</title><description>x</description>${item(1, 'Mon, 01 Jan 2018 08:00:00 GMT')}${item(2, 'Tue, 05 Mar 2024 08:00:00 +0100')}<item><title>Ohne Ton</title></item>${item(2, 'Tue, 05 Mar 2024 08:00:00 +0100')}</channel></rss>`;
const resp = (body, { status = 200, type = 'application/json' } = {}) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'content-type': type } });
const req = (q) => new Request(`https://packgen-three.vercel.app/api/lake?${q}`, { headers: { origin: 'https://noahdolmetsch-af.github.io' } });
const noCap = () => null;

describe('feed: the pure parts', () => {
  it('reads name and episodes, newest first, without episodes without sound and without doubles', () => {
    const f = parseFeed(FEED);
    expect(f.name).toBe('Beispiel-Podcast');
    expect(f.eps.map((e) => e.title)).toEqual(['Folge 2: Pässe & Kaffee', 'Folge 1: Pässe & Kaffee']);
    expect(f.eps[0]).toMatchObject({ date: '2024-03-05', min: 125, audio: 'https://audio.example.test/f2.mp3?x=1' });
    expect(f.eps[0].id).toMatch(/^f[0-9a-z]+$/);
    expect(f.eps[0].text).toMatch(/^Eine lange Beschreibung der Folge 2/);
    expect(f.eps[0].text).not.toMatch(/https?:/);
  });
  it('keeps at most FEED_MAX episodes', () => {
    const many = `<rss><channel><title>Viel</title>${Array.from({ length: FEED_MAX + 5 }, (_, i) => item(i + 1, 'Mon, 01 Jan 2018 08:00:00 GMT')).join('')}</channel></rss>`;
    expect(parseFeed(many).eps).toHaveLength(FEED_MAX);
  });
  it('lengths, days, words and entities', () => {
    expect(minutesOf('1:02:03')).toBe(62);
    expect(minutesOf('45:30')).toBe(46);
    expect(minutesOf('3600')).toBe(60);
    expect(minutesOf('lang')).toBe(0);
    expect(dayOf('2024-05-01 10:00:00')).toBe('2024-05-01');
    expect(dayOf('Sun, 03 Nov 2024 06:00:00 GMT')).toBe('2024-11-03');
    expect(dayOf('nie')).toBe('');
    expect(unxml('&#228;&#x00FC; &lt;b&gt;')).toBe('äü <b>');
    expect(shortText('zu kurz')).toBe('');
    expect(okWord(' a ')).toBe('');
    expect(okWord('Velo  Reise')).toBe('Velo Reise');
  });
  it('only a public web address is read, never a machine inside a network', () => {
    expect(okFeedUrl('https://feeds.example.test/rss')).toBe('https://feeds.example.test/rss');
    expect(okFeedUrl('http://feeds.example.test/rss')).toBe('http://feeds.example.test/rss');
    for (const bad of ['file:///etc/passwd', 'http://localhost/x', 'http://127.0.0.1/x', 'http://10.0.0.1/x', 'http://[::1]/x', 'http://intern/x', 'http://a.local/x', 'https://u:p@feeds.example.test/', 'nichts']) expect(okFeedUrl(bad), bad).toBe('');
    expect(okShowId('12345')).toBe('12345');
    expect(okShowId('12a')).toBe('');
  });
  it('a very big feed is read only up to the limit', async () => {
    const text = await readCapped(new Response('x'.repeat(5000)), 1000);
    expect(text).toHaveLength(1000);
  });
});

describe('feed: the address always comes from Apple', () => {
  it('asks Apple for the feed address, then the feed; nothing from the phone but the number', async () => {
    const seen = [];
    const doFetch = async (url) => {
      seen.push(String(url));
      if (String(url).startsWith('https://itunes.apple.com/lookup')) return resp({ results: [{ wrapperType: 'track', collectionId: 777, collectionName: 'Beispiel', feedUrl: 'https://feeds.example.test/rss' }] });
      return resp(FEED, { type: 'application/rss+xml' });
    };
    const out = await feedOf('777', { doFetch });
    expect(seen).toEqual(['https://itunes.apple.com/lookup?id=777&entity=podcast', 'https://feeds.example.test/rss']);
    expect(out.id).toBe('777');
    expect(out.eps).toHaveLength(2);
  });
  it('a feed address inside a network is never read', async () => {
    const seen = [];
    const doFetch = async (url) => (seen.push(String(url)), resp({ results: [{ collectionId: 777, feedUrl: 'http://169.254.169.254/latest' }] }));
    await expect(feedOf('777', { doFetch })).rejects.toMatchObject({ code: 'no_feed' });
    expect(seen).toHaveLength(1);
  });
  it('the server answers 400 for a wrong number, 404 for an unknown show, 502 when the feed does not answer, and keeps answers 6 hours', async () => {
    const h = makeHandler({ capStore: noCap, doFetch: async (url) => (String(url).includes('itunes') ? resp({ results: [{ collectionId: 777, feedUrl: 'https://feeds.example.test/rss' }] }) : resp('nein', { status: 500 })) });
    expect((await h(req('action=feed&id=abc'))).status).toBe(400);
    expect((await h(req('action=feed&id=888'))).status).toBe(404);
    expect((await h(req('action=feed&id=777'))).status).toBe(502);
    const ok = makeHandler({ capStore: noCap, doFetch: async (url) => (String(url).includes('itunes') ? resp({ results: [{ collectionId: 777, feedUrl: 'https://feeds.example.test/rss' }] }) : resp(FEED, { type: 'text/xml' })) });
    const r = await ok(req('action=feed&id=777'));
    expect(r.status).toBe(200);
    expect(r.headers.get('cache-control')).toBe(FEED_CACHE);
    expect((await r.json()).eps).toHaveLength(2);
    expect(DAY_CAPS.feed).toBeGreaterThan(0);
    expect(DAY_CAPS.fyyd).toBeGreaterThan(0);
  });
});

const FY_SHOWS = { status: 1, data: [{ id: 11, title: 'Englischer Podcast', author: 'A', language: 'en', imgURL: 'https://img.fyyd.de/a.jpg', episode_count: '20' }, { id: 12, title: 'Velo &amp; Berge', author: 'B', language: 'de', thumbImageURL: 'https://img.fyyd.de/b.jpg', url_fyyd: 'https://fyyd.de/podcast/velo', episode_count: '300' }, { title: 'ohne Nummer' }] };
const FY_EPS = { status: 1, meta: { paging: { count: 50, page: 0, first_page: 0, last_page: 5, next_page: 1, prev_page: null } }, data: { id: 12, title: 'Velo & Berge', author: 'B', episode_count: '300', episodes: [{ id: 901, title: 'Erste', enclosure: 'http://cdn.example.test/1.mp3', pubdate: '2024-05-01 10:00:00', duration: 1800 }, { id: 902, title: 'Ohne Ton' }] } };

describe('fyyd', () => {
  it('shows: German first, the ones without number out', async () => {
    const seen = [];
    const out = await fyydSearch('Velo', { doFetch: async (url) => (seen.push(String(url)), resp(FY_SHOWS)) });
    expect(seen[0]).toBe('https://api.fyyd.de/0.2/search/podcast?term=Velo&count=20');
    expect(out.shows.map((s) => s.name)).toEqual(['Velo & Berge', 'Englischer Podcast']);
    expect(out.shows[0]).toMatchObject({ id: '12', art: 'https://img.fyyd.de/b.jpg', url: 'https://fyyd.de/podcast/velo', n: 300 });
  });
  it('episodes of a show page by page', async () => {
    const out = await fyydEpisodes('12', 0, { doFetch: async () => resp(FY_EPS) });
    expect(out.eps).toEqual([{ id: 'y901', title: 'Erste', date: '2024-05-01', min: 30, audio: 'https://cdn.example.test/1.mp3', text: '' }]);
    expect(out.next).toBe(1);
    expect(fyydEpisodeFrom({ title: 'x' })).toBeNull();
    const last = await fyydEpisodes('12', 5, { doFetch: async () => resp({ ...FY_EPS, meta: { paging: { next_page: null } } }) });
    expect(last.next).toBeNull();
  });
  it('the server: a word or a number is needed', async () => {
    const h = makeHandler({ capStore: noCap, doFetch: async (url) => resp(String(url).includes('search') ? FY_SHOWS : FY_EPS) });
    expect((await h(req('action=fyyd'))).status).toBe(400);
    expect((await (await h(req('action=fyyd&q=Velo'))).json()).shows).toHaveLength(2);
    expect((await (await h(req('action=fyyd&id=12&page=0'))).json()).next).toBe(1);
    const dead = makeHandler({ capStore: noCap, doFetch: async () => { throw new Error('net'); } });
    expect((await dead(req('action=fyyd&q=Velo'))).status).toBe(502);
  });
});

describe('the app side', () => {
  const fetcherFor = (map) => async (url) => {
    for (const [k, v] of Object.entries(map)) if (String(url).includes(k)) return resp(v);
    return resp({ results: [] });
  };
  it('a server episode becomes a page episode; fyyd shows are marked', () => {
    const e = serverEpisode({ id: 'fabc', title: 'Alt', date: '2018-01-01', min: 40, audio: 'http://a.example.test/x.mp3' }, '777', 'Beispiel');
    expect(e).toMatchObject({ id: '777-fabc', showId: '777', show: 'Beispiel', audio: 'https://a.example.test/x.mp3', link: 'https://podcasts.apple.com/podcast/id777' });
    expect(serverEpisode({ id: 'y1', title: 'F', audio: 'https://a.example.test/y.mp3' }, 'fy12', 'Velo').link).toBe('https://a.example.test/y.mp3');
    expect(serverEpisode({ id: 'x', title: 'kein Ton' }, '777', 'B')).toBeNull();
    expect(isFyyd('fy12')).toBe(true);
    expect(isFyyd('777')).toBe(false);
  });
  it('older episodes are added only when Apple does not have them (same sound or same title)', () => {
    const apple = [{ id: '1', title: 'Neu', date: '2024-05-01', audio: 'https://a.example.test/neu.mp3?ref=apple' }];
    const feed = [
      { id: 'f1', title: 'Neu (anders)', date: '2024-05-01', audio: 'http://A.example.test/neu.mp3' },
      { id: 'f2', title: ' neu ', date: '2024-05-01', audio: 'https://a.example.test/other.mp3' },
      { id: 'f3', title: 'Alt', date: '2019-01-01', audio: 'https://a.example.test/alt.mp3' },
    ];
    const m = withOlder(apple, feed);
    expect(m.added).toBe(1);
    expect(m.eps.map((e) => e.id)).toEqual(['1', 'f3']);
  });
  it('fyyd shows come after Apple’s, without the ones Apple has', () => {
    const out = plusFyyd([{ id: '1', name: 'Velo & Berge' }], [{ id: 'fy1', name: 'velo & berge' }, { id: 'fy2', name: 'Nur fyyd' }]);
    expect(out.map((s) => s.id)).toEqual(['1', 'fy2']);
  });
  it('the app asks our server with only the number or the word', async () => {
    const seen = [];
    const f = async (url) => (seen.push(String(url)), resp({ id: '777', name: 'Beispiel', eps: [{ id: 'fa', title: 'Alt', date: '2018-01-01', min: 5, audio: 'https://a.example.test/a.mp3' }] }));
    const eps = await feedAll('777', 'Beispiel', f);
    expect(seen[0]).toBe('https://packgen-three.vercel.app/api/lake?action=feed&id=777');
    expect(eps[0]).toMatchObject({ id: '777-fa', showId: '777' });
    const fy = await fyydFind('Velo', fetcherFor({ 'action=fyyd': { shows: [{ id: '12', name: 'Velo', maker: 'B', art: 'https://img.fyyd.de/b.jpg', n: 3 }] } }));
    expect(fy).toEqual([{ id: 'fy12', name: 'Velo', maker: 'B', art: 'https://img.fyyd.de/b.jpg', url: '', n: 3, src: 'fyyd' }]);
    const show = await fyydShow('fy12', 0, fetcherFor({ 'action=fyyd': { id: '12', name: 'Velo', eps: [{ id: 'y1', title: 'E', audio: 'https://a.example.test/e.mp3' }], next: 1 } }));
    expect(show).toMatchObject({ id: 'fy12', next: 1, feed: '' });
    expect(show.eps[0].showId).toBe('fy12');
  });
  it('the search works without fyyd when our server does not answer', async () => {
    const f = async (url) => {
      if (String(url).includes('packgen')) throw new Error('offline');
      if (String(url).includes('entity=podcast&')) return resp({ results: [{ collectionId: 5, collectionName: 'Apple-Sendung' }] });
      return resp({ results: [] });
    };
    const r = await searchAll('Velo', f);
    expect(r.shows.map((s) => s.name)).toEqual(['Apple-Sendung']);
  });
});
