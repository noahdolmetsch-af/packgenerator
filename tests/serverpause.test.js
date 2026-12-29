// Bereich: Unterwegs und Karte
// Map servers that ask to be left alone (Noah 28.12.2026, «nochmals testen» the fountains of La Gloria): two free Overpass
// servers blocked the address for 17 hours because it «kept retrying right after busy answers». Fictional data only; no network.
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { pauseOf, pauseServer, pausedUntil, clearPauses, SHORT_MS } from '../src/lib/route/serverpause.js';
import { fetchOverpass, loadPois, piecesOf } from '../src/lib/route/pois.js';

const ok = (body) => ({ ok: true, status: 200, json: async () => body, text: async () => JSON.stringify(body) });
const fail = (status, text = '') => ({ ok: false, status, json: async () => ({}), text: async () => text, headers: { get: () => null } });
const BLOCKED = 'Error: runtime error: Your address is blocked for 17 hours because it kept breaking the fair use limits (retrying right after busy answers).';

beforeEach(() => clearPauses());

describe('how long a server asks to wait', () => {
  it('reads the text and Retry-After', () => {
    expect(pauseOf(BLOCKED)).toBe(17 * 3600_000);
    expect(pauseOf('runtime error: The server is probably too busy to handle your request. Please wait 10 seconds before you send another request.')).toBe(10_000);
    expect(pauseOf('rate limited', '120')).toBe(120_000);
    expect(pauseOf('busy')).toBe(0);
    expect(pauseOf('blocked for 400 days')).toBe(24 * 3600_000);
  });
  it('keeps every wait the server names, also «wait 10 seconds», until it is over', () => {
    const now = Date.parse('2026-12-28T12:00:00Z');
    pauseServer('https://a.test', 0, now);
    expect(pausedUntil('https://a.test', now)).toBe(0);
    pauseServer('https://a.test', 10_000, now);
    expect(pausedUntil('https://a.test', now + 1000)).toBe(now + 10_000);
    expect(pausedUntil('https://a.test', now + 10_001)).toBe(0);
  });
});

describe('the servers are asked politely', () => {
  it('a server that said «blocked for 17 hours» is not asked again; the others still are', async () => {
    const asked = [];
    const fetcher = async (url) => (asked.push(url), url === 'https://a.test' ? fail(429, BLOCKED) : ok({ elements: [] }));
    await fetchOverpass('q1', { fetcher, urls: ['https://a.test', 'https://b.test'] });
    expect(asked).toEqual(['https://a.test', 'https://b.test']);
    asked.length = 0;
    await fetchOverpass('q2', { fetcher, urls: ['https://a.test', 'https://b.test'] });
    expect(asked).toEqual(['https://b.test']);
  });
  it('a «too busy, wait 60 seconds» remark in a 200 answer counts the same', async () => {
    const asked = [];
    const fetcher = async (url) => (asked.push(url), ok({ elements: [], remark: 'runtime error: The server is probably too busy to handle your request. Please wait 60 seconds before you send another request.' }));
    await expect(fetchOverpass('q', { fetcher, urls: ['https://a.test'] })).rejects.toThrow();
    await expect(fetchOverpass('q', { fetcher, urls: ['https://a.test'] })).rejects.toMatchObject({ why: 'busy', paused: true, tried: 0 });
    expect(asked).toEqual(['https://a.test']);
  });
});

describe('a long tour on a busy day', () => {
  const LONG = Array.from({ length: 101 }, (_, i) => [47, 7 + (i * 1.2) / 100]);
  const tour = { id: 'test_data_gtp_lang_busy', route: { line: LONG, km: 90 } };
  const at = (lon, id) => ({ type: 'node', id, lat: 47, lon, tags: { amenity: 'drinking_water' } });
  it('two pieces in a row with every server busy: the rest is not asked, those km count as without an answer', async () => {
    const PIECES = piecesOf(LONG).length;
    expect(PIECES).toBeGreaterThanOrEqual(5);
    const db = createDb(`serverpause-${Math.random()}`);
    let n = 0;
    // the first piece answers, then every server is busy
    const r = await loadPois(db, tour, { fetcher: async () => (++n === 1 ? ok({ elements: [at(7.01, 1)] }) : fail(504, 'busy')), urls: ['https://a.test'] });
    expect(n).toBe(3);
    expect(r.items).toHaveLength(1);
    expect(r.partial).toBe(PIECES - 1);
    expect(r.pieces).toBe(PIECES);
    db.close();
  });
  it('every server asked to wait: no question at all, and the card learns until when', async () => {
    const db = createDb(`serverpause-${Math.random()}`);
    pauseServer('https://a.test', 3600_000);
    let n = 0;
    const r = await loadPois(db, tour, { fetcher: async () => (n++, ok({ elements: [] })), urls: ['https://a.test'] });
    expect(n).toBe(0);
    expect(r.error).toBe(true);
    expect(Date.parse(r.waitUntil)).toBeGreaterThan(Date.now() + 3500_000);
    db.close();
  });
  it('says which piece is asked, so the card can show «Stück 3 von 19»', async () => {
    const db = createDb(`serverpause-${Math.random()}`);
    const PIECES = piecesOf(LONG).length;
    const seen = [];
    await loadPois(db, tour, { fetcher: async () => ok({ elements: [] }), urls: ['https://a.test'], onprogress: (i, n) => seen.push(`${i}/${n}`) });
    expect(seen).toEqual(Array.from({ length: PIECES }, (_, i) => `${i + 1}/${PIECES}`));
    db.close();
  });
});

// Noah 29.12.2026 («Jetzt prüfen»): the servers answered «too busy, wait 10 seconds» and the next piece asked right away;
// that pattern is what blocks an address for hours.
describe('a short wait is waited out', () => {
  const WAIT10 = 'runtime error: The server is probably too busy to handle your request. Please wait 10 seconds before you send another request.';
  it('every server said «wait 10 seconds»: the app waits, then asks the one that is free first', async () => {
    const asked = [];
    const waits = [];
    let n = 0;
    const fetcher = async (url) => (asked.push(url), ++n <= 2 ? fail(504, WAIT10) : ok({ elements: [] }));
    const urls = ['https://a.test', 'https://b.test'];
    const json = await fetchOverpass('q1', { fetcher, urls, wait: async (ms) => waits.push(ms) });
    expect(json.elements).toEqual([]);
    expect(waits).toHaveLength(1);
    expect(waits[0]).toBeGreaterThan(9000);
    expect(waits[0]).toBeLessThanOrEqual(SHORT_MS);
    expect(asked).toEqual(['https://a.test', 'https://b.test', 'https://a.test']);
  });
  it('the next piece: every server still waits a little, the app waits instead of asking at once', async () => {
    const urls = ['https://a.test', 'https://b.test'];
    pauseServer('https://a.test', 8000);
    pauseServer('https://b.test', 9000);
    const asked = [];
    const waits = [];
    await fetchOverpass('q', { fetcher: async (url) => (asked.push(url), ok({ elements: [] })), urls, wait: async (ms) => waits.push(ms) });
    expect(waits).toHaveLength(1);
    expect(asked).toEqual(['https://a.test']);
  });
  it('a server that keeps saying «wait» is asked at most three rounds, each after its wait', async () => {
    const waits = [];
    let n = 0;
    await expect(fetchOverpass('q', { fetcher: async () => (n++, fail(504, WAIT10)), urls: ['https://a.test'], wait: async (ms) => waits.push(ms) })).rejects.toMatchObject({ why: 'busy' });
    expect(n).toBe(3);
    expect(waits).toHaveLength(2);
  });
  it('a long wait is not waited out: the piece counts as without an answer', async () => {
    pauseServer('https://a.test', SHORT_MS + 60_000);
    const waits = [];
    await expect(fetchOverpass('q', { fetcher: async () => ok({ elements: [] }), urls: ['https://a.test'], wait: async (ms) => waits.push(ms) })).rejects.toMatchObject({ paused: true, tried: 0 });
    expect(waits).toEqual([]);
  });
  it('a long tour where the server keeps saying «wait 10 seconds»: every piece gets its answer, never right after the busy answer', async () => {
    const LONG = Array.from({ length: 101 }, (_, i) => [47, 7 + (i * 1.2) / 100]);
    const tour = { id: 'test_data_gtp_lang_kurz', route: { line: LONG, km: 90 } };
    const PIECES = piecesOf(LONG).length;
    const db = createDb(`serverpause-${Math.random()}`);
    let n = 0;
    let waited = 0;
    // every second question is «busy, wait 10 seconds»
    const fetcher = async () => (++n % 2 === 0 ? fail(504, WAIT10) : ok({ elements: [] }));
    // the fake wait lets the time pass (the pause is over afterwards)
    const r = await loadPois(db, tour, { fetcher, urls: ['https://a.test'], wait: async () => (waited++, clearPauses()) });
    // every piece gets its answer: a busy answer is followed by the named wait and one more question
    expect(waited).toBe(PIECES - 1);
    expect(n).toBe(2 * PIECES - 1);
    expect(r.partial).toBeUndefined();
    db.close();
  });
});
