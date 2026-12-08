// Bereich: Verbindungen
// «Fitbit-Einheiten mit Pulsverlauf» (Noah 01.12.2026): the server step «hr-curve» with a fake Redis and a fake Google. Fictional key, tokens and values only.
import { describe, it, expect, vi } from 'vitest';
import { makeHandler } from '../api/_lib/google.js';
import { hash, KEYS } from '../api/_lib/oauth.js';

const REDIS = 'https://redis.example.test';
const DEVICE = 'test-device-key-not-real';
const NOW = Date.parse('2026-12-01T19:00:00Z');

function world({ pages = null, status = 200 } = {}) {
  const store = { 'google:tokens': JSON.stringify({ access_token: 'test-access', refresh_token: 'test-refresh', expires_at: NOW + 3_600_000 }) };
  const sets = { [KEYS]: new Set([hash(DEVICE)]) };
  const asked = [];
  const doFetch = vi.fn(async (url, init = {}) => {
    if (url === REDIS) {
      const [cmd, k, ...rest] = JSON.parse(init.body);
      if (cmd === 'GET') return Response.json({ result: store[k] ?? null });
      if (cmd === 'SET') return Response.json({ result: (store[k] = rest[0]) && 'OK' });
      if (cmd === 'SISMEMBER') return Response.json({ result: sets[k]?.has(rest[0]) ? 1 : 0 });
      return Response.json({ result: 1 });
    }
    if (String(url).startsWith('https://oauth2.googleapis.com/token')) return Response.json({ access_token: 'test-fresh', expires_in: 3600 });
    const u = new URL(url);
    asked.push({ path: u.pathname, q: Object.fromEntries(u.searchParams) });
    if (status !== 200) return new Response('no', { status });
    return Response.json(pages ? pages[Math.min(asked.length - 1, pages.length - 1)] : {});
  });
  const h = makeHandler({ env: () => ({ clientId: 'test-id', clientSecret: 'test-secret', redisUrl: REDIS, redisToken: 'r' }), doFetch, now: () => NOW, account: {} });
  return { asked, h };
}
const get = (w, qs, key = DEVICE) => w.h.main(new Request(`https://packgen-three.vercel.app/api/google?step=hr-curve&${qs}`, { headers: { Authorization: `Bearer ${key}` } }));
const START = 'start=2026-12-01T17:05:00Z&end=2026-12-01T18:00:00Z';
const point = (s, bpm) => ({ heartRate: { sampleTime: { physicalTime: new Date(Date.parse('2026-12-01T17:05:00Z') + s * 1000).toISOString() }, beatsPerMinute: String(bpm) } });

describe('Fitbit: the pulse curve of one workout on the server', () => {
  it('asks Google for the raw pulse samples of the window and answers with a short curve', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const w = world({ pages: [{ dataPoints: Array.from({ length: 600 }, (_, i) => point(i * 5, 100 + (i % 30))) }] });
    const res = await get(w, START);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
    expect(body.curve.length).toBeGreaterThan(10);
    expect(body.curve.length).toBeLessThanOrEqual(150);
    expect(body.n).toBe(600);
    expect(body.max).toBe(129);
    expect(w.asked).toHaveLength(1);
    expect(w.asked[0].path).toContain('/dataTypes/heart-rate/dataPoints');
    expect(w.asked[0].q.filter).toBe('heart_rate.sample_time.physical_time >= "2026-12-01T17:05:00.000Z" AND heart_rate.sample_time.physical_time < "2026-12-01T18:00:00.000Z"');
    expect(w.asked[0].q.pageSize).toBe('10000');
    // the log line has counts only, no values and no tokens
    expect(log.mock.calls.flat().join(' ')).toContain('google hr-curve: 600 samples');
    log.mockRestore();
  });
  it('«tail»: asks Google for the minutes after the end too and answers with the recovery; average, highest value and count stay the workout\'s own', async () => {
    const run = Array.from({ length: 660 }, (_, i) => point(i * 5, 150)); // 55 minutes, 150
    const after = Array.from({ length: 36 }, (_, i) => point(55 * 60 + i * 5, 150 - i)); // 3 minutes after, falling to 115
    const w = world({ pages: [{ dataPoints: [...run, ...after] }] });
    const body = await (await get(w, `${START}&tail=180`)).json();
    expect(w.asked[0].q.filter).toBe('heart_rate.sample_time.physical_time >= "2026-12-01T17:05:00.000Z" AND heart_rate.sample_time.physical_time < "2026-12-01T18:03:00.000Z"');
    expect(body).toMatchObject({ ok: true, tailS: 180, endMin: 55, avg: 150, max: 150, n: 660 });
    expect(body.curve.at(-1)[0]).toBeGreaterThan(55);
    expect(body.curve.at(-1)[1]).toBeLessThan(120);
    // without «tail» nothing changes; a silly «tail» is cut to 5 minutes
    const plain = await (await get(world({ pages: [{ dataPoints: [...run, ...after] }] }), START)).json();
    expect(plain.tailS).toBeUndefined();
    expect(plain.curve.at(-1)[0]).toBeLessThan(55);
    const big = world({ pages: [{ dataPoints: run }] });
    await get(big, `${START}&tail=99999`);
    expect(big.asked[0].q.filter).toContain('< "2026-12-01T18:05:00.000Z"');
  });
  it('follows the next page', async () => {
    const w = world({ pages: [{ dataPoints: [point(0, 100)], nextPageToken: 'p2' }, { dataPoints: [point(10, 110)] }] });
    const body = await (await get(w, START)).json();
    expect(w.asked).toHaveLength(2);
    expect(w.asked[1].q.pageToken).toBe('p2');
    expect(body.n).toBe(2);
  });
  it('no samples: an empty curve, not an error', async () => {
    const body = await (await get(world({ pages: [{}] }), START)).json();
    expect(body).toMatchObject({ ok: true, curve: [], n: 0, avg: null, max: null });
  });
  it('a bad or too long window is refused before Google is asked', async () => {
    const w = world();
    expect((await get(w, 'start=nope&end=2026-12-01T18:00:00Z')).status).toBe(400);
    expect((await get(w, 'start=2026-12-01T18:00:00Z&end=2026-12-01T17:00:00Z')).status).toBe(400);
    expect((await get(w, 'start=2026-11-01T00:00:00Z&end=2026-12-01T00:00:00Z')).status).toBe(400);
    expect(w.asked).toEqual([]);
  });
  it('only the owner of the app may ask, and Google refusing the value gives the usual code', async () => {
    const w = world();
    expect((await get(w, START, 'some-other-key')).status).toBeGreaterThanOrEqual(401);
    expect(w.asked).toEqual([]);
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const res = await get(world({ status: 403 }), START);
    expect(res.status).toBe(403);
    expect((await res.json()).code).toBe('google_scope');
    log.mockRestore();
  });
});
