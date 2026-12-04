/**
 * /api/booking: Termine buchen (mockups BU1–BU5, Noah 14.10.2026 21:31 «BU1–BU5 freigegeben»).
 * People book Noah's free times through a link, without the app and without an account. The rules
 * are in _lib/booking.js; this file talks to the storage (Upstash Redis) and, for online payment,
 * to Stripe (test mode only, same keys as /api/pay).
 *
 * Everybody:
 *   GET  ?step=offer&id=…                         → { offer } (free places, never names)
 *   POST ?step=book { id, slot, name, contact, returnTo } → { booking } (pay on site) or { url } (Stripe)
 *   GET  ?step=confirm&session_id=…               → { booking } after the online payment (booked once)
 *   GET  ?step=mine&id=…&b=…&key=…                → { booking, offer } (the person's own booking)
 *   POST ?step=cancel { id, b, key }              → { ok } up to cancelHours before
 *   POST ?step=wish { id, venues, wishes, kids, kidNames, source, name, contact, note } → { booking } (offers in mode «wish»: no fixed times)
 *   GET  ?step=gift&code=…                        → { gift } (a tennis voucher: what it is, its state; never contacts)
 *   POST ?step=giftRedeem { code, venues, wishes:[{day,part}], name, contact, note } → { redeemed } (once; nothing is booked)
 * The owner (Authorization: Bearer <owner key>):
 *   POST ?step=create { offer }                   → { id, owner } (the key is shown only once)
 *   POST ?step=save { id, offer }                 → { offer }
 *   GET  ?step=bookings&id=…                      → { bookings } with names and contacts
 *   POST ?step=cancel { id, b }                   → { ok } any time
 *   POST ?step=answer { id, b, decision, pick? }  → { booking } decision «confirm» or «decline» (requests only; a wish request confirms with pick = the number of the wish time)
 *   POST ?step=cancelSlot { id, slot }            → { bookings } (the ones that were cancelled)
 *   POST ?step=giftCreate { id, gift }            → { gift, code } (the code is shown only once; the server keeps its hash)
 *   GET  ?step=gifts&id=…                         → { gifts } of the offer, with the requests
 *   POST ?step=giftAnswer { id, gift, at, venue } → { gift } (the time Noah booked)
 *   POST ?step=giftRevoke { id, gift, revoked }   → { gift } (take back an open voucher, or give it back)
 *   POST ?step=giftRemove { id, gift }            → { ok } (the voucher and the person's data are deleted)
 *
 * Storage keys: bk:o:<id> the offer (with the owner key's hash), bk:n:<id>:<slot> booked places,
 * bk:b:<id> a hash of the bookings, bk:p:<pend> a waiting online booking (1 hour), bk:s:<session>
 * the booking of a payment, bk:c:<day> offers created that day (at most 30).
 * Tennis vouchers: bk:vl:<offer> a hash id → voucher, bk:v:<hash of the code> → «offer|id»,
 * bk:vr:<id> set when redeemed (the lock that makes it once), bk:gc:<day> vouchers made that day,
 * bk:gf:<hour> failed look-ups that hour (a brake against guessing).
 * Environment: KV_REST_API_URL / KV_REST_API_TOKEN (needed); for online payment also PAY_MODE=test
 * and STRIPE_SECRET_KEY (a test key). Values only in the Vercel project «packgen».
 */
import { route, json, redisEnv, needStore, ApiError } from './_lib/core.js';
import { jsonBody, safeReturn, hash, randomKey, bearer } from './_lib/oauth.js';
import { payEnv, isTestKey, CURRENCY } from './_lib/pay.js';
import { cleanGift, cleanRedeem, cleanBooked, publicGift, ownerGift, giftState, giftStale, zurichDay, GIFT_CODE, GIFT_ID, GIFT_MAX_PER_OFFER } from './_lib/voucher.js';
import { cleanOffer, publicOffer, holdsPlace, ANSWER_HOURS, cleanPerson, cleanWish, slotOf, typeOf, canCancel, bookable, stale, bookingForm, zurichMs, ID, MAX_BOOKINGS } from './_lib/booking.js';

export const STRIPE = 'https://api.stripe.com/v1';
const CREATE_PER_DAY = 30;
const WISH_PER_DAY = 40;
const GIFT_PER_DAY = 40;
const GIFT_FAILS_PER_HOUR = 200;
const PEND_TTL = 60 * 60;

export function makeHandler({ env = () => ({ ...payEnv(), ...redisEnv() }), doFetch = (...a) => fetch(...a), now = () => Date.now(), newKey = randomKey } = {}) {
  const store = (cfg) => needStore(cfg, doFetch);
  const okId = (id) => {
    if (typeof id !== 'string' || !ID.test(id)) throw new ApiError(400, 'bad_request', 'Unknown offer.');
    return id;
  };
  async function load(s, id) {
    const raw = await s.get(`bk:o:${okId(id)}`);
    if (!raw) throw new ApiError(404, 'not_found', 'This offer does not exist (any more).');
    return JSON.parse(raw);
  }
  const owns = (request, offer) => {
    const key = bearer(request);
    if (!key || hash(key) !== offer.ownerHash) throw new ApiError(401, 'unauthorized', 'Only the owner of this offer may do this.');
  };
  async function booked(s, offer) {
    if (!offer.slots.length) return {};
    const vals = await s.cmd('MGET', ...offer.slots.map((x) => `bk:n:${offer.id}:${x.id}`));
    return Object.fromEntries(offer.slots.map((x, i) => [x.id, Number(vals?.[i]) || 0]));
  }
  async function bookingsOf(s, offer) {
    const flat = (await s.cmd('HGETALL', `bk:b:${offer.id}`)) ?? [];
    const out = [];
    for (let i = 0; i + 1 < flat.length; i += 2) {
      try {
        out.push(JSON.parse(flat[i + 1]));
      } catch {
        /* a broken entry is skipped */
      }
    }
    return out;
  }
  /** Take one place of a slot, or refuse when it is full. */
  async function takePlace(s, offer, slot) {
    const n = Number(await s.cmd('INCRBY', `bk:n:${offer.id}:${slot.id}`, 1));
    if (n > (typeOf(offer, slot)?.places ?? 0)) {
      await s.cmd('DECRBY', `bk:n:${offer.id}:${slot.id}`, 1);
      throw new ApiError(409, 'slot_full', 'This time is fully booked.');
    }
  }
  async function writeBooking(s, offer, slot, person, paid, status = null) {
    const key = newKey(18);
    const b = { id: newKey(9).replace(/[^A-Za-z0-9]/g, 'x'), slot: slot.id, slotMs: zurichMs(slot.at), name: person.name, contact: person.contact, note: person.note ?? '', ...(status ? { status } : {}), pay: offer.pay, paid, made: now(), keyHash: hash(key) };
    await s.cmd('HSET', `bk:b:${offer.id}`, b.id, JSON.stringify(b));
    return { b, key };
  }
  const own = (offer, slot, b, key) => ({ id: b.id, key, offer: offer.id, slot: slot.id, at: slot.at, type: typeOf(offer, slot)?.label ?? '', price: typeOf(offer, slot)?.price ?? 0, name: b.name, note: b.note ?? '', venue: slot.venue ?? '', status: b.status ?? 'confirmed', answerBy: b.made + ANSWER_HOURS * 3600_000, pay: b.pay, paid: b.paid });
  const forOwner = (offer, b) => ({ id: b.id, slot: b.slot, ...(b.wish ? { wish: b.wish, pick: b.pick ?? null } : {}), at: slotOf(offer, b.slot)?.at ?? null, name: b.name, contact: b.contact, note: b.note ?? '', venue: slotOf(offer, b.slot)?.venue ?? '', status: b.status ?? 'confirmed', answerBy: b.made + ANSWER_HOURS * 3600_000, pay: b.pay, paid: !!b.paid, made: b.made });
  async function drop(s, offer, b) {
    await s.cmd('HDEL', `bk:b:${offer.id}`, b.id);
    if (!holdsPlace(b) || !b.slot) return;
    const left = Number(await s.cmd('DECRBY', `bk:n:${offer.id}:${b.slot}`, 1));
    if (left < 0) await s.cmd('SET', `bk:n:${offer.id}:${b.slot}`, 0);
  }
  /* ---------- tennis vouchers ---------- */
  async function giftByCode(s, code) {
    const hour = Math.floor(now() / 3600_000);
    if (Number((await s.get(`bk:gf:${hour}`)) ?? 0) > GIFT_FAILS_PER_HOUR) throw new ApiError(429, 'too_many', 'Too many tries. Try again later.');
    const ref = typeof code === 'string' && GIFT_CODE.test(code) ? await s.get(`bk:v:${hash(code)}`) : null;
    const [offerId, id] = String(ref ?? '').split('|');
    const raw = ref ? await s.cmd('HGET', `bk:vl:${offerId}`, id) : null;
    if (!raw) {
      const n = Number(await s.cmd('INCR', `bk:gf:${hour}`));
      if (n === 1) await s.expire(`bk:gf:${hour}`, 7200);
      throw new ApiError(404, 'not_found', 'This voucher does not exist (any more).');
    }
    return { offer: await load(s, offerId), gift: JSON.parse(raw) };
  }
  async function giftOfOwner(s, request, body) {
    const offer = await load(s, body.id);
    owns(request, offer);
    const raw = typeof body.gift === 'string' && GIFT_ID.test(body.gift) ? await s.cmd('HGET', `bk:vl:${offer.id}`, body.gift) : null;
    if (!raw) throw new ApiError(404, 'not_found', 'This voucher does not exist (any more).');
    return { offer, gift: JSON.parse(raw) };
  }
  const saveGift = (s, offer, gift) => s.cmd('HSET', `bk:vl:${offer.id}`, gift.id, JSON.stringify(gift));

  const needStripe = (cfg) => {
    if (cfg.mode !== 'test' || !isTestKey(cfg.stripeKey)) throw new ApiError(503, 'pay_not_set_up', 'Online payment is not set up yet. Pay on site, or ask the owner.');
  };
  async function stripe(cfg, path, form = null) {
    let res;
    try {
      res = await doFetch(`${STRIPE}${path}`, { method: form ? 'POST' : 'GET', headers: { Authorization: `Bearer ${cfg.stripeKey}`, ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}) }, ...(form ? { body: form.toString() } : {}) });
    } catch {
      throw new ApiError(502, 'stripe_unreachable', 'Stripe could not be reached.');
    }
    if (res.status === 404) throw new ApiError(404, 'not_found', 'Stripe does not know this payment.');
    if (!res.ok) throw new ApiError(502, 'stripe_error', 'Stripe answered with an error.');
    return res.json();
  }

  return route(
    {
      GET: async (request) => {
        const url = new URL(request.url);
        const q = (k) => url.searchParams.get(k) ?? '';
        const step = q('step');
        const cfg = env();
        const s = store(cfg);
        if (step === 'offer') {
          const offer = await load(s, q('id'));
          return json(request, 200, { offer: publicOffer(offer, await booked(s, offer), now()) });
        }
        if (step === 'bookings') {
          const offer = await load(s, q('id'));
          owns(request, offer);
          const all = await bookingsOf(s, offer);
          const old = all.filter((b) => stale(offer, b, now()));
          for (const b of old) await s.cmd('HDEL', `bk:b:${offer.id}`, b.id);
          const list = all.filter((b) => !old.includes(b)).map((b) => forOwner(offer, b));
          list.sort((a, b) => String(a.at).localeCompare(String(b.at)) || a.made - b.made);
          return json(request, 200, { bookings: list });
        }
        if (step === 'mine') {
          const offer = await load(s, q('id'));
          const raw = await s.cmd('HGET', `bk:b:${offer.id}`, q('b'));
          const b = raw ? JSON.parse(raw) : null;
          if (!b || hash(q('key')) !== b.keyHash) throw new ApiError(404, 'not_found', 'This booking does not exist (any more).');
          const slot = slotOf(offer, b.slot);
          if (!slot) throw new ApiError(404, 'not_found', 'This booking does not exist (any more).');
          return json(request, 200, { booking: { ...own(offer, slot, b, q('key')), canCancel: canCancel(offer, slot, now()) }, offer: publicOffer(offer, {}, 0) });
        }
        if (step === 'gift') {
          const { offer, gift } = await giftByCode(s, q('code'));
          return json(request, 200, { gift: publicGift(gift, offer, zurichDay(now())) });
        }
        if (step === 'gifts') {
          const offer = await load(s, q('id'));
          owns(request, offer);
          const today = zurichDay(now());
          const flat = (await s.cmd('HGETALL', `bk:vl:${offer.id}`)) ?? [];
          const list = [];
          for (let i = 0; i + 1 < flat.length; i += 2) {
            try {
              const g = JSON.parse(flat[i + 1]);
              if (giftStale(g, today)) {
                await s.cmd('HDEL', `bk:vl:${offer.id}`, g.id);
                await s.del(`bk:v:${g.h}`);
                await s.del(`bk:vr:${g.id}`);
              } else list.push(ownerGift(g, today));
            } catch {
              /* a broken entry is skipped */
            }
          }
          list.sort((a, b) => b.created - a.created);
          return json(request, 200, { gifts: list });
        }
        if (step === 'confirm') {
          needStripe(cfg);
          const sid = q('session_id');
          if (!/^cs_test_[A-Za-z0-9]{1,200}$/.test(sid)) throw new ApiError(400, 'bad_request', 'Unknown payment.');
          const done = await s.get(`bk:s:${sid}`);
          if (done && done !== 'wait') {
            const d = JSON.parse(done);
            return json(request, 200, { booking: d });
          }
          const ses = await stripe(cfg, `/checkout/sessions/${sid}`);
          if (ses.metadata?.kind !== 'booking') throw new ApiError(400, 'bad_request', 'Unknown payment.');
          if (ses.status !== 'complete' || ses.payment_status !== 'paid') throw new ApiError(402, 'not_paid', 'This payment is not finished.');
          if ((await s.cmd('SET', `bk:s:${sid}`, 'wait', 'NX', 'EX', 120)) !== 'OK') throw new ApiError(409, 'busy', 'The booking is being saved. Try again in a moment.');
          const offer = await load(s, ses.metadata.offer);
          const pend = JSON.parse((await s.get(`bk:p:${ses.metadata.pend}`)) ?? 'null');
          const slot = slotOf(offer, pend?.slot);
          if (!pend || !slot) throw new ApiError(410, 'gone', 'This booking ran out. Please contact the owner; the payment will be refunded.');
          await takePlace(s, offer, slot);
          const { b, key } = await writeBooking(s, offer, slot, pend, true);
          const out = own(offer, slot, b, key);
          await s.cmd('SET', `bk:s:${sid}`, JSON.stringify(out), 'EX', 86400 * 30);
          await s.del(`bk:p:${ses.metadata.pend}`);
          return json(request, 200, { booking: out });
        }
        throw new ApiError(400, 'bad_request', 'Unknown step.');
      },

      POST: async (request) => {
        const step = new URL(request.url).searchParams.get('step');
        const cfg = env();
        const body = await jsonBody(request, 40000);
        const s = store(cfg);

        if (step === 'create') {
          const c = cleanOffer(body.offer);
          if (c.error) throw new ApiError(400, c.error, 'This offer is not complete.');
          const day = new Date(now()).toISOString().slice(0, 10);
          const n = Number(await s.cmd('INCR', `bk:c:${day}`));
          if (n === 1) await s.expire(`bk:c:${day}`, 86400 * 2);
          if (n > CREATE_PER_DAY) throw new ApiError(429, 'too_many', 'Too many new offers today. Try again tomorrow.');
          const id = `${c.offer.kind}-${newKey(9).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8).padEnd(6, '0')}`;
          const owner = newKey(32);
          await s.set(`bk:o:${id}`, JSON.stringify({ ...c.offer, id, ownerHash: hash(owner), created: now() }));
          return json(request, 200, { id, owner });
        }

        if (step === 'save') {
          const offer = await load(s, body.id);
          owns(request, offer);
          const c = cleanOffer(body.offer);
          if (c.error) throw new ApiError(400, c.error, 'This offer is not complete.');
          // A time with bookings stays (it is cancelled with cancelSlot, so the people are told).
          const n = await booked(s, offer);
          const kept = offer.slots.filter((x) => n[x.id] > 0 && !c.offer.slots.some((y) => y.id === x.id));
          const slots = [...c.offer.slots, ...kept].sort((a, b) => a.at.localeCompare(b.at));
          const next = { ...c.offer, slots, id: offer.id, ownerHash: offer.ownerHash, created: offer.created };
          for (const x of slots) if (n[x.id] > (typeOf(next, x)?.places ?? 0)) throw new ApiError(409, 'places_taken', 'More people booked this time than the new number of places.');
          await s.set(`bk:o:${offer.id}`, JSON.stringify(next));
          const { ownerHash: _h, ...rest } = next;
          return json(request, 200, { offer: rest });
        }

        if (step === 'book') {
          const offer = await load(s, body.id);
          const slot = slotOf(offer, body.slot);
          if (!bookable(slot, now())) throw new ApiError(409, 'slot_gone', 'This time cannot be booked any more.');
          const person = cleanPerson(body);
          if (person.error) throw new ApiError(400, person.error, 'Please enter your name and a phone number or e-mail.');
          if (Number(await s.cmd('HLEN', `bk:b:${offer.id}`)) >= MAX_BOOKINGS) throw new ApiError(409, 'too_many', 'This offer has too many bookings.');
          const type = typeOf(offer, slot);
          if (offer.mode === 'request') {
            // A request holds no place; the owner answers (confirm takes the place).
            const n = await booked(s, offer);
            if ((n[slot.id] ?? 0) >= type.places) throw new ApiError(409, 'slot_full', 'This time is fully booked.');
            const { b, key } = await writeBooking(s, offer, slot, person, false, 'requested');
            return json(request, 200, { booking: own(offer, slot, b, key) });
          }
          if (offer.pay === 'online' && type.price > 0) {
            needStripe(cfg);
            const n = await booked(s, offer);
            if ((n[slot.id] ?? 0) >= type.places) throw new ApiError(409, 'slot_full', 'This time is fully booked.');
            const pend = newKey(12).replace(/[^A-Za-z0-9]/g, 'x');
            await s.set(`bk:p:${pend}`, JSON.stringify({ slot: slot.id, ...person }), PEND_TTL);
            // back to the booking page: …/buchen/?session_id=…#<offer>
            const r = safeReturn(body.returnTo);
            const base = r.split('#')[0];
            const frag = r.includes('#') ? r.slice(r.indexOf('#')) : '';
            const back = (x) => `${base}${base.includes('?') ? '&' : '?'}${x}${frag}`;
            const ses = await stripe(cfg, '/checkout/sessions', bookingForm(offer, slot, type, { successUrl: back('session_id={CHECKOUT_SESSION_ID}'), cancelUrl: back('pay=cancel'), pend, currency: CURRENCY }));
            if (typeof ses.url !== 'string' || !ses.url.startsWith('https://checkout.stripe.com/')) throw new ApiError(502, 'stripe_error', 'Stripe answered with an error.');
            return json(request, 200, { url: ses.url });
          }
          await takePlace(s, offer, slot);
          const { b, key } = await writeBooking(s, offer, slot, person, false);
          return json(request, 200, { booking: own(offer, slot, b, key) });
        }

        if (step === 'wish') {
          // A wish request: no fixed time. Places, up to three times, children and the source (Noah 08.11.2026 «1c»). It holds nothing; the owner answers.
          const offer = await load(s, body.id);
          if (offer.mode !== 'wish') throw new ApiError(400, 'bad_request', 'This offer takes no wishes.');
          const c = cleanWish(body, offer, now());
          if (c.error) throw new ApiError(400, c.error, c.error === 'bad_person' ? 'Please enter your name and a phone number or e-mail.' : 'Please check the places, the times and the number of children.');
          if (Number(await s.cmd('HLEN', `bk:b:${offer.id}`)) >= MAX_BOOKINGS) throw new ApiError(409, 'too_many', 'This offer has too many bookings.');
          const day = new Date(now()).toISOString().slice(0, 10);
          const n = Number(await s.cmd('INCR', `bk:w:${offer.id}:${day}`));
          if (n === 1) await s.expire(`bk:w:${offer.id}:${day}`, 86400 * 2);
          if (n > WISH_PER_DAY) throw new ApiError(429, 'too_many', 'Too many requests today. Try again tomorrow.');
          const last = c.wish.wishes[c.wish.wishes.length - 1];
          const b = { id: newKey(9).replace(/[^A-Za-z0-9]/g, 'x'), slot: '', slotMs: zurichMs(last), name: c.person.name, contact: c.person.contact, note: c.person.note ?? '', status: 'requested', pay: offer.pay, paid: false, made: now(), keyHash: hash(newKey(18)), wish: c.wish };
          await s.cmd('HSET', `bk:b:${offer.id}`, b.id, JSON.stringify(b));
          return json(request, 200, { booking: { id: b.id, offer: offer.id, name: b.name, wish: b.wish, status: 'requested', answerBy: b.made + ANSWER_HOURS * 3600_000 } });
        }

        if (step === 'cancel') {
          const offer = await load(s, body.id);
          const raw = await s.cmd('HGET', `bk:b:${offer.id}`, String(body.b ?? ''));
          const b = raw ? JSON.parse(raw) : null;
          if (!b) throw new ApiError(404, 'not_found', 'This booking does not exist (any more).');
          if (bearer(request)) owns(request, offer);
          else {
            if (hash(String(body.key ?? '')) !== b.keyHash) throw new ApiError(404, 'not_found', 'This booking does not exist (any more).');
            if (!canCancel(offer, slotOf(offer, b.slot), now())) throw new ApiError(409, 'too_late', 'It is too late to cancel online. Please contact the owner.');
          }
          await drop(s, offer, b);
          return json(request, 200, { ok: true });
        }

        if (step === 'answer') {
          const offer = await load(s, body.id);
          owns(request, offer);
          const raw = await s.cmd('HGET', `bk:b:${offer.id}`, String(body.b ?? ''));
          const b = raw ? JSON.parse(raw) : null;
          if (!b) throw new ApiError(404, 'not_found', 'This booking does not exist (any more).');
          if (b.status !== 'requested') throw new ApiError(409, 'already_answered', 'This request is already answered.');
          if (b.wish) {
            // A wish request has no time of its own: «confirm» names the wish time that fits (pick = its number).
            if (body.decision === 'confirm') {
              const pick = Number(body.pick);
              if (!Number.isInteger(pick) || pick < 0 || pick >= b.wish.wishes.length) throw new ApiError(400, 'bad_request', 'Unknown answer.');
              b.status = 'confirmed';
              b.pick = pick;
            } else if (body.decision === 'decline') b.status = 'declined';
            else throw new ApiError(400, 'bad_request', 'Unknown answer.');
            b.answered = now();
            await s.cmd('HSET', `bk:b:${offer.id}`, b.id, JSON.stringify(b));
            return json(request, 200, { booking: forOwner(offer, b) });
          }
          const slot = slotOf(offer, b.slot);
          if (!slot) throw new ApiError(404, 'not_found', 'This time does not exist (any more).');
          if (body.decision === 'confirm') {
            await takePlace(s, offer, slot);
            b.status = 'confirmed';
          } else if (body.decision === 'decline') b.status = 'declined';
          else throw new ApiError(400, 'bad_request', 'Unknown answer.');
          b.answered = now();
          await s.cmd('HSET', `bk:b:${offer.id}`, b.id, JSON.stringify(b));
          return json(request, 200, { booking: forOwner(offer, b) });
        }

        if (step === 'giftCreate') {
          const offer = await load(s, body.id);
          owns(request, offer);
          const today = zurichDay(now());
          const c = cleanGift(body.gift, offer, today);
          if (c.error) throw new ApiError(400, c.error, 'This voucher is not complete.');
          if (Number(await s.cmd('HLEN', `bk:vl:${offer.id}`)) >= GIFT_MAX_PER_OFFER) throw new ApiError(409, 'too_many', 'This offer has too many vouchers.');
          const n = Number(await s.cmd('INCR', `bk:gc:${today}`));
          if (n === 1) await s.expire(`bk:gc:${today}`, 86400 * 2);
          if (n > GIFT_PER_DAY) throw new ApiError(429, 'too_many', 'Too many new vouchers today. Try again tomorrow.');
          const code = newKey(18);
          const id = newKey(9).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8).padEnd(8, '0');
          const gift = { ...c.gift, id, h: hash(code), created: now() };
          await s.set(`bk:v:${gift.h}`, `${offer.id}|${id}`);
          await saveGift(s, offer, gift);
          return json(request, 200, { gift: ownerGift(gift, today), code });
        }

        if (step === 'giftRedeem') {
          const { offer, gift } = await giftByCode(s, body.code);
          const today = zurichDay(now());
          const state = giftState(gift, today);
          if (state === 'expired') throw new ApiError(409, 'gift_expired', 'This voucher is not valid any more.');
          if (state === 'revoked') throw new ApiError(409, 'gift_revoked', 'This voucher was taken back.');
          if (state !== 'open') throw new ApiError(409, 'gift_used', 'This voucher has already been redeemed.');
          const c = cleanRedeem(body, offer, gift, now());
          if (c.error) throw new ApiError(400, c.error, c.error === 'bad_person' ? 'Please enter your name and a phone number or e-mail.' : 'Please check the places and the days.');
          // the lock: only the first one gets through, even when two people open the link at once
          if ((await s.cmd('SET', `bk:vr:${gift.id}`, '1', 'NX')) !== 'OK') throw new ApiError(409, 'gift_used', 'This voucher has already been redeemed.');
          gift.redeemed = c.redeem;
          await saveGift(s, offer, gift);
          return json(request, 200, { redeemed: { name: c.redeem.name, venues: c.redeem.venues, wishes: c.redeem.wishes } });
        }

        if (step === 'giftAnswer') {
          const { offer, gift } = await giftOfOwner(s, request, body);
          if (!gift.redeemed) throw new ApiError(409, 'not_redeemed', 'This voucher is not redeemed yet.');
          const c = cleanBooked(body);
          if (c.error) throw new ApiError(400, c.error, 'Please check the day and the time.');
          gift.booked = { ...c.booked, made: now() };
          await saveGift(s, offer, gift);
          return json(request, 200, { gift: ownerGift(gift, zurichDay(now())) });
        }

        if (step === 'giftRevoke') {
          const { offer, gift } = await giftOfOwner(s, request, body);
          if (gift.redeemed) throw new ApiError(409, 'gift_used', 'This voucher has already been redeemed.');
          if (body.revoked) gift.revoked = true;
          else delete gift.revoked;
          await saveGift(s, offer, gift);
          return json(request, 200, { gift: ownerGift(gift, zurichDay(now())) });
        }

        if (step === 'giftRemove') {
          const { offer, gift } = await giftOfOwner(s, request, body);
          await s.cmd('HDEL', `bk:vl:${offer.id}`, gift.id);
          await s.del(`bk:v:${gift.h}`);
          await s.del(`bk:vr:${gift.id}`);
          return json(request, 200, { ok: true });
        }

        if (step === 'cancelSlot') {
          const offer = await load(s, body.id);
          owns(request, offer);
          const slot = slotOf(offer, body.slot);
          if (!slot) throw new ApiError(404, 'not_found', 'This time does not exist (any more).');
          const gone = (await bookingsOf(s, offer)).filter((b) => b.slot === slot.id);
          for (const b of gone) await s.cmd('HDEL', `bk:b:${offer.id}`, b.id);
          await s.del(`bk:n:${offer.id}:${slot.id}`);
          await s.set(`bk:o:${offer.id}`, JSON.stringify({ ...offer, slots: offer.slots.filter((x) => x.id !== slot.id) }));
          return json(request, 200, { bookings: gone.map((b) => forOwner(offer, b)) });
        }

        throw new ApiError(400, 'bad_request', 'Unknown step.');
      },
    },
    'booking',
  );
}

const handler = makeHandler();
export const GET = handler;
export const POST = handler;
export const OPTIONS = handler;
