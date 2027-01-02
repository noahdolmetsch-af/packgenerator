// Bereich: Heute
// «HFV in den Vordergrund» (Noah 29.11.2026 «2b»): the morning message about a high HRV. Server (api/push.js, api/_lib/googlehrv.js) and app (schedule.js). Fictional values only.
import { describe, it, expect, vi } from 'vitest';
import { createECDH, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';

vi.mock('../src/lib/i18n.svelte.js', () => ({ t: (s, v) => (v ? s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '') : s), locale: () => 'de-CH' }));

const { cleanList, cleanHfv, keepHfv, hfvStep, nextAt, devKey, HFV_RETRY_MS, MAX_HFV } = await import('../api/_lib/push.js');
const { newVapidKeys } = await import('../api/_lib/webpush.js');
const { makeHandler } = await import('../api/push.js');
const { readHrv } = await import('../api/_lib/googlehrv.js');
const { buildList, pushOf, KINDS, PUSH_GROUPS, HFV_DAYS } = await import('../src/lib/push/schedule.js');
const { hfvLimit } = await import('../src/lib/home/hfv.js');

const REDIS = 'https://redis.example.test';
const ENDPOINT = 'https://push.example.test/send/abc';
const TOKEN = 'test_phone_code_not_real_0123456789abcdef';
const TICK = 'test-tick-code';
const vapid = { ...newVapidKeys(), subject: 'mailto:test@example.org' };
const env = () => ({ vapid, tickKey: TICK, redisUrl: REDIS, redisToken: 'redis-test', google: { clientId: 'cid', clientSecret: 'sec' } });
const post = (body) => new Request('https://packgen-three.vercel.app/api/push', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'http://localhost:5173' }, body: JSON.stringify(body) });
const get = (q) => new Request(`https://packgen-three.vercel.app/api/push?${q}`);

function phone() {
  const ua = createECDH('prime256v1');
  ua.generateKeys();
  const auth = randomBytes(16);
  return { ua, auth, sub: { endpoint: ENDPOINT, keys: { p256dh: ua.getPublicKey().toString('base64url'), auth: auth.toString('base64url') } } };
}
function decrypt(body, { ua, auth }) {
  const salt = body.subarray(0, 16);
  const asPub = body.subarray(21, 21 + body[20]);
  const ct = body.subarray(21 + body[20]);
  const hk = (i, s, inf, l) => Buffer.from(hkdfSync('sha256', i, s, Buffer.from(inf), l));
  const ikm = hk(ua.computeSecret(asPub), auth, Buffer.concat([Buffer.from('WebPush: info\0'), ua.getPublicKey(), asPub]), 32);
  const d = createDecipheriv('aes-128-gcm', hk(ikm, salt, 'Content-Encoding: aes128gcm\0', 16), hk(ikm, salt, 'Content-Encoding: nonce\0', 12));
  d.setAuthTag(ct.subarray(ct.length - 16));
  const out = Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]);
  return JSON.parse(out.subarray(0, out.length - 1).toString());
}
function world() {
  const store = {};
  const sets = {};
  const sent = [];
  const doFetch = vi.fn(async (url, init = {}) => {
    if (url === REDIS) {
      const [cmd, k, ...rest] = JSON.parse(init.body);
      if (cmd === 'GET') return Response.json({ result: store[k] ?? null });
      if (cmd === 'SET') return Response.json({ result: (store[k] = rest[0]) && 'OK' });
      if (cmd === 'SISMEMBER') return Response.json({ result: sets[k]?.has(rest[0]) ? 1 : 0 });
      if (cmd === 'DEL') return Response.json({ result: delete store[k] ? 1 : 0 });
      if (cmd === 'SADD') return Response.json({ result: (sets[k] ??= new Set()).add(rest[0]).size });
      if (cmd === 'SREM') return Response.json({ result: sets[k]?.delete(rest[0]) ? 1 : 0 });
      if (cmd === 'SMEMBERS') return Response.json({ result: [...(sets[k] ?? [])] });
      return Response.json({ result: 1 });
    }
    sent.push({ url, init });
    return new Response(null, { status: 201 });
  });
  return { store, sets, sent, doFetch };
}

const DAY = '2026-11-30';
const AT = Date.parse(`${DAY}T06:30:00Z`);
const UNTIL = Date.parse(`${DAY}T10:00:00Z`);
const check = { key: `hfv:${DAY}`, at: AT, until: UNTIL, date: DAY, limit: 80, title: 'Hohe HFV', body: 'Deine HFV ist heute {v} ms, über deiner Grenze von {min}.', url: '#/' };

describe('the checks of the morning, made safe', () => {
  it('keeps a good check and drops a broken one', () => {
    expect(cleanHfv(check)).toEqual(check);
    for (const bad of [{ ...check, limit: 10 }, { ...check, limit: 900 }, { ...check, until: AT - 1 }, { ...check, until: AT + 13 * 3600e3 }, { ...check, date: 'x' }, { ...check, body: '' }, { ...check, title: '' }, null]) expect(cleanHfv(bad)).toBeNull();
    expect(cleanHfv({ ...check, url: 'https://evil.example' }).url).toBe('#/');
    expect(cleanList({ hfv: [check, { nonsense: true }] }).hfv).toEqual([check]);
    expect(cleanList({ hfv: Array.from({ length: 9 }, (_, i) => ({ ...check, key: `k${i}` })) }).hfv).toHaveLength(MAX_HFV);
    expect(cleanList({}).hfv).toEqual([]);
  });
  it('a resend keeps the next look time and never brings back a day already dealt with', () => {
    const old = [{ ...check, at: AT + HFV_RETRY_MS }];
    expect(keepHfv([check], old, [])[0].at).toBe(AT + HFV_RETRY_MS);
    expect(keepHfv([check], [], [DAY])).toEqual([]);
    expect(keepHfv([check, { ...check, key: 'hfv:2026-12-01', date: '2026-12-01' }], [], [DAY]).map((h) => h.date)).toEqual(['2026-12-01']);
  });
  it('makes the phone wake for the check', () => {
    expect(nextAt({ hfv: [check] })).toBe(AT);
  });
});

describe('hfvStep: what to do with a due check', () => {
  const t = AT + 60_000;
  it('says it once when the night is at the limit or over it, with the value in the words', () => {
    const s = hfvStep(check, 96, t);
    expect(s.act).toBe('send');
    expect(s.msg).toEqual({ title: 'Hohe HFV', body: 'Deine HFV ist heute 96 ms, über deiner Grenze von 80.', url: '#/', tag: `hfv:${DAY}` });
    expect(hfvStep(check, 80, t).act).toBe('send');
  });
  it('is quiet below the limit', () => {
    expect(hfvStep(check, 79.9, t)).toEqual({ act: 'quiet' });
  });
  it('waits half an hour when the night is not there yet, and gives up after the window', () => {
    expect(hfvStep(check, null, t)).toEqual({ act: 'wait', at: t + HFV_RETRY_MS });
    expect(hfvStep(check, NaN, t).act).toBe('wait');
    expect(hfvStep(check, 99, UNTIL + 1)).toEqual({ act: 'drop' });
  });
});

describe('api/push.js on the tick', () => {
  async function run(values) {
    const w = world();
    const ph = phone();
    let now = AT - 3600e3;
    const asked = [];
    const readHrvFake = vi.fn(async ({ date }) => {
      asked.push(date);
      return values.shift() ?? null;
    });
    const h = makeHandler({ env, doFetch: w.doFetch, now: () => now, readHrv: readHrvFake });
    const save = async () => (await (await h(post({ a: 'save', token: TOKEN, sub: ph.sub, hfv: [check] }))).json());
    const tick = async () => (await (await h(get(`a=tick&key=${TICK}`))).json());
    return { w, ph, h, save, tick, asked, readHrvFake, at: (ms) => (now = ms), rec: () => JSON.parse(w.store[devKey(TOKEN)]) };
  }
  it('asks Fitbit only when due, sends once for a high night and not again after a resend', async () => {
    const r = await run([96]);
    expect(await r.save()).toMatchObject({ ok: true, hfv: 1, next: AT });
    expect(await r.tick()).toMatchObject({ sent: 0 }); // before the time: nothing asked
    expect(r.readHrvFake).not.toHaveBeenCalled();
    r.at(AT + 60_000);
    expect(await r.tick()).toMatchObject({ sent: 1 });
    expect(r.asked).toEqual([DAY]);
    expect(decrypt(r.w.sent[0].init.body, r.ph)).toEqual({ title: 'Hohe HFV', body: 'Deine HFV ist heute 96 ms, über deiner Grenze von 80.', url: '#/', tag: `hfv:${DAY}` });
    // the value is nowhere in the storage, only the day that was dealt with
    expect(JSON.stringify(r.w.store)).not.toMatch(/\b96\b/);
    expect(r.rec().hfv).toEqual([]);
    expect(r.rec().hfvDone).toEqual([DAY]);
    // the app opens again and sends the same list: no second message, nothing asked
    expect(await r.save()).toMatchObject({ hfv: 0 });
    r.at(AT + 3600e3);
    expect(await r.tick()).toMatchObject({ sent: 0 });
    expect(r.asked).toHaveLength(1);
  });
  it('a night below the limit is dealt with quietly, a missing night is asked again 30 minutes later', async () => {
    const r = await run([null, 70]);
    await r.save();
    r.at(AT + 60_000);
    expect(await r.tick()).toMatchObject({ sent: 0 });
    expect(r.rec().hfv[0].at).toBe(AT + 60_000 + HFV_RETRY_MS);
    r.at(AT + 60_000 + HFV_RETRY_MS + 1000);
    expect(await r.tick()).toMatchObject({ sent: 0 });
    expect(r.asked).toHaveLength(2);
    expect(r.rec().hfv).toEqual([]);
    expect(r.rec().hfvDone).toEqual([DAY]);
    expect(r.w.sent).toHaveLength(0);
  });
  it('gives up when the window is over without asking', async () => {
    const r = await run([99]);
    await r.save();
    r.at(UNTIL + 60_000);
    expect(await r.tick()).toMatchObject({ sent: 0 });
    expect(r.readHrvFake).not.toHaveBeenCalled();
    expect(r.rec().hfvDone).toEqual([DAY]);
  });
});

describe('readHrv: the night from Google Health', () => {
  const point = (date, v) => ({ dailyHeartRateVariability: { date: { year: +date.slice(0, 4), month: +date.slice(5, 7), day: +date.slice(8, 10) }, averageHeartRateVariabilityMilliseconds: v } });
  function google({ points = [], refresh = true, status = 200 } = {}) {
    const store = { 'google:tokens': refresh ? JSON.stringify({ refresh_token: 'r' }) : null };
    const kv = { get: async (k) => store[k] ?? null, set: async (k, v) => (store[k] = v) };
    const calls = [];
    const doFetch = vi.fn(async (url, init = {}) => {
      calls.push(String(url));
      if (String(url).startsWith('https://oauth2.googleapis.com/')) return Response.json({ access_token: 'a', expires_in: 3600 });
      return status === 200 ? Response.json({ dataPoints: points }) : new Response('{}', { status });
    });
    return { kv, store, calls, doFetch };
  }
  const cfg = { google: { clientId: 'cid', clientSecret: 'sec' } };
  it('reads the value of the day and keeps only the health-only access', async () => {
    const g = google({ points: [point(DAY, 96.04)] });
    expect(await readHrv({ cfg, store: g.kv, doFetch: g.doFetch, now: () => AT, date: DAY })).toBe(96);
    expect(g.calls.some((u) => u.includes('daily-heart-rate-variability') && decodeURIComponent(u).includes(DAY))).toBe(true);
    expect(Object.keys(g.store)).toEqual(['google:tokens', 'google:tokens:health']);
    expect(JSON.stringify(g.store)).not.toMatch(/\b96\b/);
  });
  it('gives null when the night is not there, Google refuses, nobody is connected or the server has no Google keys', async () => {
    expect(await readHrv({ cfg, store: google({ points: [point('2026-11-29', 60)] }).kv, doFetch: google().doFetch, now: () => AT, date: DAY })).toBeNull();
    const refused = google({ status: 403 });
    expect(await readHrv({ cfg, store: refused.kv, doFetch: refused.doFetch, now: () => AT, date: DAY })).toBeNull();
    const none = google({ refresh: false });
    expect(await readHrv({ cfg, store: none.kv, doFetch: none.doFetch, now: () => AT, date: DAY })).toBeNull();
    expect(await readHrv({ cfg: {}, store: none.kv, doFetch: none.doFetch, now: () => AT, date: DAY })).toBeNull();
  });
});

describe('the app builds the checks', () => {
  const now = new Date(2026, 10, 30, 6, 0); // 30.11.2026 06:00
  const base = { settings: { push: { on: true, kinds: { hfv: true } } }, now, hfvLimit: 78.4 };
  it('is off until switched on, and sits in one group of the page', () => {
    expect(pushOf({ on: true }).kinds.hfv).toBe(false);
    expect(pushOf({ on: true, kinds: { hfv: true } }).kinds.hfv).toBe(true);
    expect(pushOf({ on: false }).kinds.hfv).toBe(false);
    expect(KINDS.some((k) => k.key === 'hfv')).toBe(true);
    expect(PUSH_GROUPS.filter((g) => g.keys.includes('hfv'))).toHaveLength(1);
  });
  it('sends the next mornings with the one limit, never a value', () => {
    const { hfv } = buildList(base);
    expect(hfv).toHaveLength(HFV_DAYS);
    expect(hfv[0]).toMatchObject({ key: 'hfv:2026-11-30', date: '2026-11-30', limit: 78.4, title: 'High HRV', url: '#/' });
    expect(hfv[0].body).toBe('Your HRV is {v} ms today, above your limit of {min}. A good day for something demanding.');
    expect(hfv[0].until - hfv[0].at).toBeGreaterThan(0);
    expect(hfv.map((h) => h.date)).toEqual(['2026-11-30', '2026-12-01', '2026-12-02']);
    // and the server accepts them as they are
    expect(cleanList({ hfv }).hfv).toHaveLength(HFV_DAYS);
  });
  it('after the morning window today is left out; off, or without a limit, nothing goes', () => {
    expect(buildList({ ...base, now: new Date(2026, 10, 30, 11, 30) }).hfv.map((h) => h.date)).toEqual(['2026-12-01', '2026-12-02']);
    expect(buildList({ ...base, now: new Date(2026, 10, 30, 9, 0) }).hfv[0].at).toBe(new Date(2026, 10, 30, 9, 0).getTime());
    expect(buildList({ ...base, settings: { push: { on: true, kinds: { hfv: false } } } }).hfv).toEqual([]);
    expect(buildList({ ...base, settings: { push: { on: true } } }).hfv).toEqual([]);
    expect(buildList({ ...base, hfvLimit: null }).hfv).toEqual([]);
    expect(buildList({ ...base, hfvLimit: undefined }).hfv).toEqual([]);
  });
});

describe('hfvLimit: the one number', () => {
  const today = '2026-11-30';
  const day = (i) => new Date(Date.UTC(2026, 10, 30 - i)).toISOString().slice(0, 10);
  const rows = (f) => Array.from({ length: 200 }, (_, i) => ({ date: day(i + 1), hrvMs: f(i) }));
  it('is your limit, or lower when your highest 10 percent start below it', () => {
    const low = rows((i) => 40 + (i % 20)); // 40..59, p90 = 57
    expect(hfvLimit({ health: low, today, settings: null })).toBe(57);
    expect(hfvLimit({ health: low, today, settings: { top: false } })).toBe(80);
    const high = rows((i) => 70 + (i % 30)); // 70..99, p90 ≈ 96
    expect(hfvLimit({ health: high, today, settings: null })).toBe(96); // no limit of your own: your own top tenth, not 80 (Noah «1a» 02.01.2027)
    expect(hfvLimit({ health: high, today, settings: { min: 80, own: true } })).toBe(80);
    expect(hfvLimit({ health: low, today, settings: { min: 100 } })).toBe(57);
  });
  it('is null when the hint is off, and your limit alone with too few days', () => {
    expect(hfvLimit({ health: rows(() => 50), today, settings: { on: false } })).toBeNull();
    expect(hfvLimit({ health: [], today, settings: null })).toBe(80);
    expect(hfvLimit({ health: [], today, settings: { min: 90 } })).toBe(90);
  });
});
