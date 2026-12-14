// Bereich: Heute
// «Neue Bestwerte» (Noah 13.12.2026): the morning message about a best resting pulse / HRV and the message of the week. Server (api/push.js) and app (schedule.js). Fictional values only.
import { describe, it, expect, vi } from 'vitest';
import { createECDH, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto';

vi.mock('../src/lib/i18n.svelte.js', () => ({ t: (s, v) => (v ? s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '') : s), locale: () => 'de-CH' }));

const { cleanList, cleanHfv, morningStep, bestTier, sumMessage, keepBestLog, cleanSum, nextAt, devKey, HFV_RETRY_MS } = await import('../api/_lib/push.js');
const { newVapidKeys } = await import('../api/_lib/webpush.js');
const { makeHandler } = await import('../api/push.js');
const { buildList } = await import('../src/lib/push/schedule.js');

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


const lines = (k, word) => ({ 60: `${word} {v} 60`, 90: `${word} {v} 90`, 180: `${word} {v} 180`, 365: `${word} {v} 365`, 0: `${word} {v} record` });
const best = { title: 'Neuer Bestwert', rhr: [{ days: 60, limit: 47 }, { days: 90, limit: 44 }, { days: 0, limit: 42 }], hrv: [{ days: 60, limit: 122 }, { days: 0, limit: 225 }], lines: { rhr: lines('rhr', 'Ruhepuls'), hrv: lines('hrv', 'HFV') } };
const check = { key: `hfv:${DAY}`, at: AT, until: UNTIL, date: DAY, limit: null, title: 'Hohe HFV', body: '', url: '#/', best };

describe('the check with bests, made safe', () => {
  it('keeps a good check (also without a limit) and drops one without words or numbers', () => {
    expect(cleanHfv(check)).toMatchObject({ key: check.key, limit: null, best: { title: 'Neuer Bestwert' } });
    expect(cleanHfv({ ...check, best: { ...best, title: '' } })).toBeNull(); // no title: no bests, and no limit
    expect(cleanHfv({ ...check, best: { ...best, rhr: [], hrv: [] } })).toBeNull();
    expect(cleanHfv({ ...check, best: { ...best, rhr: [{ days: 7, limit: 40 }, { days: 60, limit: 'x' }], hrv: [] } })).toBeNull(); // only wrong tiers
    expect(cleanHfv({ ...check, limit: 80, body: 'x {v}' }).limit).toBe(80);
    expect(cleanHfv({ ...check, limit: null, best: null })).toBeNull();
  });
});

describe('bestTier on the server (the same rule as the app)', () => {
  it('the lowest resting pulse beats the longest tier it can', () => {
    expect(bestTier('rhr', 46, best.rhr)).toBe(60);
    expect(bestTier('rhr', 43, best.rhr)).toBe(90);
    expect(bestTier('rhr', 41, best.rhr)).toBe(0);
    expect(bestTier('rhr', 47, best.rhr)).toBeNull();
    expect(bestTier('hrv', 123, best.hrv)).toBe(60);
    expect(bestTier('hrv', 226, best.hrv)).toBe(0);
    expect(bestTier('hrv', 109, best.hrv)).toBeNull();
    expect(bestTier('sleep', 1, best.rhr)).toBeNull();
  });
});

describe('morningStep', () => {
  const t = AT + 60_000;
  it('one message for both bests, with the words of each', () => {
    const s = morningStep(check, { rhr: 45, hrv: 130 }, t);
    expect(s.act).toBe('send');
    expect(s.bests).toEqual(['rhr', 'hrv']);
    expect(s.msg).toEqual({ title: 'Neuer Bestwert', body: 'Ruhepuls 45 60 HFV 130 60', url: '#/', tag: `hfv:${DAY}` });
  });
  it('a high HRV that is no best adds the old sentence; a normal night is quiet', () => {
    const c = { ...check, limit: 80, body: 'Hohe HFV {v}, Grenze {min}' };
    expect(morningStep(c, { rhr: 45, hrv: 100 }, t).msg.body).toBe('Ruhepuls 45 60 Hohe HFV 100, Grenze 80');
    expect(morningStep(c, { rhr: 50, hrv: 100 }, t).msg).toMatchObject({ title: 'Hohe HFV', body: 'Hohe HFV 100, Grenze 80' });
    expect(morningStep(check, { rhr: 50, hrv: 100 }, t)).toEqual({ act: 'quiet' });
  });
  it('waits for a missing value, but says what it has in the last half hour of the window', () => {
    expect(morningStep(check, { rhr: 45, hrv: null }, t)).toEqual({ act: 'wait', at: t + HFV_RETRY_MS });
    const late = UNTIL - 60_000;
    expect(morningStep(check, { rhr: 45, hrv: null }, late)).toMatchObject({ act: 'send', bests: ['rhr'] });
    expect(morningStep(check, { rhr: null, hrv: null }, late)).toEqual({ act: 'quiet' });
    expect(morningStep(check, { rhr: 45, hrv: 1 }, UNTIL + 1)).toEqual({ act: 'drop' });
  });
  it('a check without bests is the old HRV check', () => {
    const old = { key: 'k', at: AT, until: UNTIL, date: DAY, limit: 80, title: 'Hohe HFV', body: 'HFV {v} über {min}', url: '#/' };
    expect(morningStep(old, { hrv: 96, rhr: 40 }, t).msg.body).toBe('HFV 96 über 80');
    expect(morningStep(old, { hrv: 70 }, t)).toEqual({ act: 'quiet' });
  });
});

describe('the message of the week', () => {
  const sum = { key: 'bestweek:2026-12-06', at: Date.parse('2026-12-06T18:00:00Z'), until: Date.parse('2026-12-06T22:00:00Z'), date: '2026-12-06', title: 'Bestwerte der Woche', body: '{n} Tage ({days})', url: '#/' };
  const wdays = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  it('counts the days of the 7 days up to the Sunday, each day once', () => {
    const log = keepBestLog([], [{ d: '2026-12-01', k: 'rhr' }, { d: '2026-12-01', k: 'hrv' }, { d: '2026-12-04', k: 'hrv' }, { d: '2026-11-29', k: 'rhr' }, { d: '2026-12-07', k: 'rhr' }]);
    expect(sumMessage(sum, log, wdays)).toMatchObject({ title: 'Bestwerte der Woche', body: '2 Tage (Di, Fr)', tag: sum.key });
  });
  it('says nothing for a week without a best, and keeps no value in the log', () => {
    expect(sumMessage(sum, [], wdays)).toBeNull();
    expect(keepBestLog([{ d: '2026-12-01', k: 'rhr', v: 45 }, { d: 'x', k: 'rhr' }, { d: '2026-12-02', k: 'sleep' }])).toEqual([{ d: '2026-12-01', k: 'rhr' }]);
    expect(cleanSum({ ...sum, body: '' })).toBeNull();
    expect(cleanSum(sum)).toEqual(sum);
    expect(nextAt({ sum: [sum] })).toBe(sum.at);
  });
});

describe('api/push.js on the tick with bests', () => {
  async function run(values, rhrs = []) {
    const w = world();
    const ph = phone();
    let now = AT - 3600e3;
    const readHrv = vi.fn(async () => values.shift() ?? null);
    const readRhr = vi.fn(async () => rhrs.shift() ?? null);
    const h = makeHandler({ env, doFetch: w.doFetch, now: () => now, readHrv, readRhr });
    const save = async (extra = {}) => (await (await h(post({ a: 'save', token: TOKEN, sub: ph.sub, hfv: [check], ...extra }))).json());
    const tick = async () => (await (await h(get(`a=tick&key=${TICK}`))).json());
    return { w, ph, h, save, tick, readHrv, readRhr, at: (ms) => (now = ms), rec: () => JSON.parse(w.store[devKey(TOKEN)]) };
  }
  it('asks both values, sends one message for the best, keeps no value, only the day and the kind', async () => {
    const r = await run([100], [45]);
    expect(await r.save()).toMatchObject({ ok: true, hfv: 1 });
    r.at(AT + 60_000);
    expect(await r.tick()).toMatchObject({ sent: 1 });
    expect(r.readRhr).toHaveBeenCalledTimes(1);
    expect(decrypt(r.w.sent[0].init.body, r.ph)).toEqual({ title: 'Neuer Bestwert', body: 'Ruhepuls 45 60', url: '#/', tag: `hfv:${DAY}` });
    const raw = JSON.stringify(r.w.store);
    expect(raw).not.toMatch(/"v":4[0-9]|\b45\b/); // the value of the night is nowhere in the storage
    expect(r.rec().bestLog).toEqual([{ d: DAY, k: 'rhr' }]);
    expect(r.rec().hfvDone).toEqual([DAY]);
    // a resend of the app brings no second message
    await r.save();
    r.at(AT + 3600e3);
    expect(await r.tick()).toMatchObject({ sent: 0 });
  });
  it('a night that is no best sends nothing and is dealt with', async () => {
    const r = await run([100], [50]);
    await r.save();
    r.at(AT + 60_000);
    expect(await r.tick()).toMatchObject({ sent: 0 });
    expect(r.rec().hfvDone).toEqual([DAY]);
    expect(r.rec().bestLog).toEqual([]);
  });
  it('sends the message of the Sunday only when the week had a best, once', async () => {
    const sum = { key: 'bestweek:2026-11-30', at: AT + 3600e3, until: AT + 5 * 3600e3, date: DAY, title: 'Bestwerte der Woche', body: '{n} Tage ({days})', url: '#/' };
    const r = await run([100], [45]);
    await r.save({ sum: [sum], texts: { wdays: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'] } });
    r.at(AT + 60_000);
    await r.tick(); // the best of the morning
    r.at(sum.at + 60_000);
    expect(await r.tick()).toMatchObject({ sent: 1 });
    expect(decrypt(r.w.sent[1].init.body, r.ph).body).toBe('1 Tage (Mo)');
    expect(r.rec().sumDone).toEqual([DAY]);
    r.at(sum.at + 3600e3);
    expect(await r.tick()).toMatchObject({ sent: 0 });
  });
});

describe('the list of the app (schedule.js)', () => {
  const today = '2026-12-13';
  const rows = [];
  for (let i = 0; i < 120; i++) {
    const d = new Date(Date.UTC(2026, 11, 13 - i, 12)).toISOString().slice(0, 10);
    rows.push({ date: d, rhr: 50 + (i % 3), hrv: 80 + (i % 5) });
  }
  const data = (kinds = {}, extra = {}) => ({ trips: [], repairs: [], bikes: [], notes: [], events: [], visits: [], kmBook: [], items: [], lends: [], settings: { push: { on: true, kinds } }, bestRows: rows, now: new Date(`${today}T05:00:00`), ...extra });
  it('with push on the bests are on from the start: one check per morning with the numbers and the words', () => {
    const l = buildList(data());
    expect(l.hfv.length).toBeGreaterThan(0);
    const c = l.hfv[0];
    expect(c.limit).toBeNull();
    expect(c.best.rhr.length).toBeGreaterThan(0);
    expect(c.best.rhr.every((x) => Number.isFinite(x.days) && x.days >= 0 && Number.isFinite(x.limit))).toBe(true);
    expect(c.best.lines.rhr[60]).toContain('{v}');
    expect(JSON.stringify(c)).toBeTruthy(); // days: 0 (a record) survives JSON, Infinity would not
    expect(c.best.rhr.some((x) => x.days === 0)).toBe(true);
  });
  it('the Sunday message is planned, and both switches can be turned off', () => {
    expect(buildList(data()).sum[0]).toMatchObject({ date: '2026-12-13' });
    expect(buildList(data({ bestweek: false })).sum).toEqual([]);
    expect(buildList(data({ best: false })).hfv).toEqual([]);
    expect(buildList(data({ best: false })).sum).toEqual([]);
  });
  it('without history nothing is asked of the server', () => {
    expect(buildList(data({}, { bestRows: rows.slice(0, 20) })).hfv).toEqual([]);
  });
  it('with the HRV hint on too it is the one check, with the limit and the old words', () => {
    const l = buildList(data({ hfv: true }, { hfvLimit: 85 }));
    expect(l.hfv[0]).toMatchObject({ limit: 85 });
    expect(l.hfv[0].best).toBeTruthy();
    expect(l.hfv[0].body).toContain('{v}');
  });
});
