// Bereich: Kurse und Bezahlen
// Tennis-Gutschein (Noah 26.11.2026 «Variante B», 03.12.2026 «jetzt»): api/booking.js steps gift… with a
// fake Redis. Fictional names, contacts and keys only.
import { describe, it, expect, vi } from 'vitest';
import { makeHandler } from '../api/booking.js';
import { cleanGift, cleanRedeem, giftState, giftStale, zurichDay, addDays } from '../api/_lib/voucher.js';
import { fakeRedis } from './booking-fake.js';

const REDIS = 'https://redis.example.test';
const NOW = Date.parse('2026-12-03T10:00:00Z');
const origin = 'http://localhost:5173';

function world(now = NOW) {
  const r = fakeRedis();
  const doFetch = vi.fn(async (url, init = {}) => Response.json({ result: r.run(JSON.parse(init.body)) }));
  let n = 0;
  let clock = now;
  const handler = makeHandler({ env: () => ({ mode: 'test', stripeKey: 'sk_test_x', redisUrl: REDIS, redisToken: 't' }), doFetch, now: () => clock, newKey: () => `k${++n}abcdefghijklmnopqrstuvwx` });
  return { r, handler, setNow: (ms) => (clock = ms) };
}
const get = (q, auth) => new Request(`https://packgen-three.vercel.app/api/booking?${q}`, { headers: { origin, ...(auth ? { authorization: `Bearer ${auth}` } : {}) } });
const post = (step, body, auth) => new Request(`https://packgen-three.vercel.app/api/booking?step=${step}`, { method: 'POST', headers: { origin, 'content-type': 'application/json', ...(auth ? { authorization: `Bearer ${auth}` } : {}) }, body: JSON.stringify(body) });

const OFFER = {
  kind: 'tennis',
  title: 'Tennis mit Noah',
  place: 'Zürich',
  minutes: 60,
  pay: 'site',
  mode: 'wish',
  venues: ['Mythenquai', 'Lengg Halle'],
  cancelHours: 24,
  types: [{ key: 'one', label: 'Einzel', places: 1, price: 6000 }],
  slots: [],
};
const GIFT = { for: 'Lea', message: 'Alles Gute!', type: 'one', persons: 1, validUntil: '2027-12-03' };
const WISH = { venues: ['Mythenquai'], wishes: [{ day: '2026-12-18', part: 'pm' }], name: 'Anna Beispiel', contact: 'anna@example.test', note: '' };

async function setup(w = world()) {
  const o = await (await w.handler(post('create', { offer: OFFER }))).json();
  const g = await (await w.handler(post('giftCreate', { id: o.id, gift: GIFT }, o.owner))).json();
  return { w, offer: o, gift: g.gift, code: g.code };
}

describe('the voucher rules', () => {
  it('knows the Zurich day and counts days on the calendar', () => {
    expect(zurichDay(Date.parse('2026-12-03T23:30:00Z'))).toBe('2026-12-04');
    expect(addDays('2026-12-20', 14)).toBe('2027-01-03');
  });
  it('keeps only a clean voucher', () => {
    const offer = { ...OFFER };
    expect(cleanGift(GIFT, offer, '2026-12-03').gift).toMatchObject({ for: 'Lea', typeLabel: 'Einzel', minutes: 60, persons: 1 });
    expect(cleanGift({ ...GIFT, validUntil: '2026-12-02' }, offer, '2026-12-03').error).toBe('bad_gift');
    expect(cleanGift({ ...GIFT, validUntil: 'bald' }, offer, '2026-12-03').error).toBe('bad_gift');
    expect(cleanGift({ ...GIFT, persons: 9 }, offer, '2026-12-03').gift.persons).toBe(1);
  });
  it('asks for a wish day at least 14 days ahead, at most two, with a time of day', () => {
    const ok = (wishes) => cleanRedeem({ ...WISH, wishes }, OFFER, {}, NOW);
    expect(ok([{ day: '2026-12-17', part: 'am' }]).redeem.wishes).toHaveLength(1);
    expect(ok([{ day: '2026-12-16', part: 'am' }]).error).toBe('bad_wish');
    expect(ok([{ day: '2027-04-03', part: 'am' }]).error).toBe('bad_wish');
    expect(ok([{ day: '2026-12-18', part: 'night' }]).error).toBe('bad_wish');
    expect(ok([{ day: '2026-12-18', part: 'am' }, { day: '2026-12-19', part: 'pm' }, { day: '2026-12-20', part: 'eve' }]).error).toBe('bad_wish');
    expect(ok([{ day: '2026-12-18', part: 'am' }, { day: '2026-12-18', part: 'pm' }]).error).toBe('bad_wish');
    expect(ok([]).error).toBe('bad_wish');
  });
  it('wants a place of the offer, and a name and contact', () => {
    expect(cleanRedeem({ ...WISH, venues: ['Nirgendwo'] }, OFFER, {}, NOW).error).toBe('bad_wish');
    expect(cleanRedeem({ ...WISH, venues: [] }, OFFER, {}, NOW).error).toBe('bad_wish');
    expect(cleanRedeem({ ...WISH, name: 'A' }, OFFER, {}, NOW).error).toBe('bad_person');
  });
  it('tells the state and when to forget', () => {
    const g = { validUntil: '2026-12-31' };
    expect(giftState(g, '2026-12-03')).toBe('open');
    expect(giftState(g, '2027-01-01')).toBe('expired');
    expect(giftState({ ...g, revoked: true }, '2026-12-03')).toBe('revoked');
    expect(giftState({ ...g, redeemed: {} }, '2026-12-03')).toBe('redeemed');
    expect(giftState({ ...g, redeemed: {}, booked: {} }, '2026-12-03')).toBe('booked');
    expect(giftStale({ validUntil: '2026-09-01' }, '2026-12-03')).toBe(true);
    expect(giftStale({ validUntil: '2027-09-01' }, '2026-12-03')).toBe(false);
    expect(giftStale({ validUntil: '2027-09-01', booked: { at: '2026-09-01T10:00' }, redeemed: { at: NOW } }, '2026-12-03')).toBe(true);
  });
});

describe('the voucher server', () => {
  it('makes a voucher for the owner only and keeps only the hash of the code', async () => {
    const { w, gift, code } = await setup();
    expect(gift.state).toBe('open');
    expect(code.length).toBeGreaterThan(15);
    const stored = JSON.stringify([...w.r.kv.values(), ...[...w.r.hs.values()].flatMap((m) => [...m.values()])]);
    expect(stored).not.toContain(code);
    const o = [...w.r.kv.keys()].find((k) => k.startsWith('bk:o:'));
    const res = await w.handler(post('giftCreate', { id: o.slice(5), gift: GIFT }, 'not-the-owner'));
    expect(res.status).toBe(401);
    expect((await w.handler(post('giftCreate', { id: o.slice(5), gift: GIFT }))).status).toBe(401);
  });
  it('shows the voucher to anybody with the code, never contacts', async () => {
    const { w, code } = await setup();
    const g = (await (await w.handler(get(`step=gift&code=${code}`))).json()).gift;
    expect(g).toMatchObject({ for: 'Lea', message: 'Alles Gute!', typeLabel: 'Einzel', minutes: 60, state: 'open', leadDays: 14, offer: { title: 'Tennis mit Noah', venues: ['Mythenquai', 'Lengg Halle'] } });
    expect(JSON.stringify(g)).not.toMatch(/owner|hash|contact/i);
    expect((await w.handler(get('step=gift&code=gibtesnichtgibtesnichtgibtesnicht'))).status).toBe(404);
    expect((await w.handler(get('step=gift&code=kurz'))).status).toBe(404);
  });
  it('is redeemed once, then the voucher says so', async () => {
    const { w, code } = await setup();
    const res = await w.handler(post('giftRedeem', { code, ...WISH }));
    expect(res.status).toBe(200);
    expect((await res.json()).redeemed).toMatchObject({ name: 'Anna Beispiel', wishes: [{ day: '2026-12-18', part: 'pm' }] });
    const again = await w.handler(post('giftRedeem', { code, ...WISH, name: 'Ben Muster' }));
    expect(again.status).toBe(409);
    expect((await again.json()).code).toBe('gift_used');
    expect((await (await w.handler(get(`step=gift&code=${code}`))).json()).gift.state).toBe('redeemed');
  });
  it('lets only one of two people at the same moment through', async () => {
    const { w, code } = await setup();
    const both = await Promise.all([w.handler(post('giftRedeem', { code, ...WISH })), w.handler(post('giftRedeem', { code, ...WISH, name: 'Ben Muster' }))]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
  });
  it('refuses a bad wish without using up the voucher', async () => {
    const { w, code } = await setup();
    const bad = await w.handler(post('giftRedeem', { code, ...WISH, wishes: [{ day: '2026-12-05', part: 'pm' }] }));
    expect(bad.status).toBe(400);
    expect((await w.handler(post('giftRedeem', { code, ...WISH }))).status).toBe(200);
  });
  it('refuses an expired and a taken-back voucher', async () => {
    const { w, offer, gift, code } = await setup();
    await w.handler(post('giftRevoke', { id: offer.id, gift: gift.id, revoked: true }, offer.owner));
    expect((await (await w.handler(post('giftRedeem', { code, ...WISH }))).json()).code).toBe('gift_revoked');
    await w.handler(post('giftRevoke', { id: offer.id, gift: gift.id, revoked: false }, offer.owner));
    w.setNow(Date.parse('2028-01-10T10:00:00Z'));
    expect((await (await w.handler(post('giftRedeem', { code, ...WISH }))).json()).code).toBe('gift_expired');
  });
  it('shows the owner the list with the request, and lets him write the booked time down', async () => {
    const { w, offer, gift, code } = await setup();
    expect((await w.handler(get(`step=gifts&id=${offer.id}`))).status).toBe(401);
    await w.handler(post('giftRedeem', { code, ...WISH }));
    const list = (await (await w.handler(get(`step=gifts&id=${offer.id}`, offer.owner))).json()).gifts;
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ id: gift.id, state: 'redeemed', redeemed: { name: 'Anna Beispiel', contact: 'anna@example.test', venues: ['Mythenquai'] } });
    expect(JSON.stringify(list)).not.toContain(code);
    const done = await w.handler(post('giftAnswer', { id: offer.id, gift: gift.id, at: '2026-12-19T15:00', venue: 'Mythenquai' }, offer.owner));
    expect((await done.json()).gift).toMatchObject({ state: 'booked', booked: { at: '2026-12-19T15:00', venue: 'Mythenquai' } });
  });
  it('does not take an answer for a voucher nobody redeemed', async () => {
    const { w, offer, gift } = await setup();
    expect((await w.handler(post('giftAnswer', { id: offer.id, gift: gift.id, at: '2026-12-19T15:00' }, offer.owner))).status).toBe(409);
    expect((await w.handler(post('giftAnswer', { id: offer.id, gift: 'unbekannt', at: '2026-12-19T15:00' }, offer.owner))).status).toBe(404);
  });
  it('takes back only an open voucher; removing deletes the person data and the link', async () => {
    const { w, offer, gift, code } = await setup();
    await w.handler(post('giftRedeem', { code, ...WISH }));
    expect((await w.handler(post('giftRevoke', { id: offer.id, gift: gift.id, revoked: true }, offer.owner))).status).toBe(409);
    expect((await w.handler(post('giftRemove', { id: offer.id, gift: gift.id }, 'fremd'))).status).toBe(401);
    expect((await w.handler(post('giftRemove', { id: offer.id, gift: gift.id }, offer.owner))).status).toBe(200);
    expect((await w.handler(get(`step=gift&code=${code}`))).status).toBe(404);
    expect((await (await w.handler(get(`step=gifts&id=${offer.id}`, offer.owner))).json()).gifts).toEqual([]);
    expect(JSON.stringify([...w.r.hs.values()].flatMap((m) => [...m.values()]))).not.toContain('anna@example.test');
  });
  it('forgets old vouchers when the owner looks', async () => {
    const { w, offer } = await setup();
    w.setNow(Date.parse('2028-03-01T10:00:00Z'));
    expect((await (await w.handler(get(`step=gifts&id=${offer.id}`, offer.owner))).json()).gifts).toEqual([]);
  });
  it('brakes guessing: after many wrong codes the look-ups stop for the hour', async () => {
    const { w, code } = await setup();
    for (let i = 0; i < 201; i += 1) await w.handler(get(`step=gift&code=raten${String(i).padStart(20, '0')}`));
    const res = await w.handler(get(`step=gift&code=${code}`));
    expect(res.status).toBe(429);
    w.setNow(NOW + 2 * 3600_000);
    expect((await w.handler(get(`step=gift&code=${code}`))).status).toBe(200);
  });
});
