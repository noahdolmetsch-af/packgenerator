/**
 * Tennis-Gutschein (Noah 26.11.2026 «Variante B», 03.12.2026 «jetzt»): a voucher for one lesson that Noah sends as a
 * link. The person opens it without the app, redeems it once and names a wish day and a time of day; Noah books the
 * court and answers himself. The server (api/booking.js, steps gift…) keeps the state and the request; this device
 * keeps the secret code, so the link can be sent again. Settings «booking.gifts», also in the backup.
 * { id, offerId, code, occasion (only Noah sees it), for, message, typeLabel, validUntil, created }.
 */
import { t, locale } from '../i18n.svelte.js';
import { BOOKING_URL, errorText as bookingError } from './client.js';
import { BOOK_PAGE, addDays, contactHref } from './model.js';

export const GIFTS_KEY = 'booking.gifts';
export const LEAD_DAYS = 14;
export const MAX_DAYS = 120;
export const PARTS = ['am', 'pm', 'eve'];
/** The time of day as people say it (through t() at the call). */
export const partName = (p) => (p === 'am' ? t('Morning|time of day') : p === 'pm' ? t('Afternoon|time of day') : t('Evening|time of day'));

async function call(path, init = {}, doFetch = fetch) {
  let res;
  try {
    res = await doFetch(`${BOOKING_URL}${path}`, init);
  } catch {
    return { ok: false, code: 'offline' };
  }
  const body = await res.json().catch(() => ({}));
  return res.ok ? { ok: true, ...body } : { ok: false, code: body.code ?? 'server_error' };
}
const post = (body, owner) => ({ method: 'POST', headers: { 'Content-Type': 'application/json', ...(owner ? { Authorization: `Bearer ${owner}` } : {}) }, body: JSON.stringify(body) });
const q = encodeURIComponent;

/* ---------- Noah (the app) ---------- */
export const createGift = (offerId, owner, gift, doFetch) => call('?step=giftCreate', post({ id: offerId, gift }, owner), doFetch);
export const ownerGifts = (offerId, owner, doFetch) => call(`?step=gifts&id=${q(offerId)}`, { headers: { Authorization: `Bearer ${owner}` } }, doFetch);
export const answerGift = (offerId, owner, gift, at, venue, doFetch) => call('?step=giftAnswer', post({ id: offerId, gift, at, venue }, owner), doFetch);
export const revokeGift = (offerId, owner, gift, revoked, doFetch) => call('?step=giftRevoke', post({ id: offerId, gift, revoked }, owner), doFetch);
export const removeGift = (offerId, owner, gift, doFetch) => call('?step=giftRemove', post({ id: offerId, gift }, owner), doFetch);

/* ---------- the person with the link (the booking page) ---------- */
export const loadGift = (code, doFetch) => call(`?step=gift&code=${q(code)}`, {}, doFetch);
/** { code, venues, wishes: [{ day, part }], name, contact, note } */
export const redeemGift = (data, doFetch) => call('?step=giftRedeem', post(data), doFetch);

export const GIFT_ERRORS = {
  gift_used: 'This voucher has already been redeemed.',
  gift_expired: 'This voucher is not valid any more.',
  gift_revoked: 'This voucher was taken back.',
  bad_gift: 'Please check the date until when the voucher is valid.',
  bad_wish: 'Please check the places and the days.',
  not_redeemed: 'This voucher is not redeemed yet.',
};
export const giftError = (code) => GIFT_ERRORS[code] ?? bookingError(code);

/* ---------- the link and the message ---------- */
export const CODE_PREFIX = 'g-';
export const giftUrl = (code) => `${BOOK_PAGE}#${CODE_PREFIX}${code}`;
/** The hash of the booking page → the code of a voucher, or '' when it is no voucher link. */
export const codeOfHash = (hash) => {
  const h = decodeURIComponent(String(hash ?? '').replace(/^#\/?/, ''));
  return h.startsWith(CODE_PREFIX) && h.length > CODE_PREFIX.length ? h.slice(CODE_PREFIX.length) : '';
};

/** The message Noah sends with the link; he sends it himself (WhatsApp, e-mail, SMS). */
export function giftMessage({ for: who, message }, url) {
  const hello = who ? t('Hello {name}!', { name: who }) : t('Hello!');
  return [`${hello} ${t('You get a tennis lesson from me as a gift. Open the voucher and wish a day and a time of day. I book the court and get back to you:')}`, url, message ? `«${message}»` : ''].filter(Boolean).join('\n');
}
export const whatsappHref = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;

/* ---------- dates ---------- */
/** The default end of validity: one year from the day. */
export function defaultValidUntil(today) {
  const [y, m, d] = today.split('-').map(Number);
  const next = new Date(Date.UTC(y + 1, m - 1, d));
  return (next.getUTCMonth() === m - 1 ? next : new Date(Date.UTC(y + 1, m - 1, 0))).toISOString().slice(0, 10); // 29 February → 28 February
}
export const fmtDay = (day) => new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'numeric' });
export const fmtDate = (day) => new Date(`${day}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'numeric', year: 'numeric' });
/** The days a person may wish: from today + LEAD_DAYS, about two months. */
export const wishDays = (today, n = 60) => Array.from({ length: n }, (_, i) => addDays(today, LEAD_DAYS + i));
export const wishText = (w) => `${fmtDay(w.day)} · ${partName(w.part)}`;
/** Days from today to the first wish day (negative: the day has passed). */
export const daysTo = (today, day) => Math.round((Date.parse(`${day}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86400_000);

/* ---------- the list: the device copy and the server state ---------- */
/**
 * Merge what this device keeps with what the server says; the server decides the state.
 * server: [{ ...gift, offerId }] of the offers that answered; fetched: the ids of those offers.
 * A voucher the server no longer knows is «gone» (forgotten after 60 days); one made on another device has no link here.
 */
export function mergeGifts(local = [], server = [], fetched = []) {
  const byId = new Map(server.map((g) => [g.id, g]));
  const got = new Set(fetched);
  const mine = new Set(local.map((l) => l.id));
  return [
    ...local.map((l) => ({ ...l, ...(byId.get(l.id) ?? { state: got.has(l.offerId) ? 'gone' : 'unknown' }) })),
    ...server.filter((g) => !mine.has(g.id)).map((g) => ({ ...g, noLink: true })),
  ];
}
/** The vouchers of every offer on this device that has vouchers: { gifts: [...], fetched: [offer ids] }; offline offers are left out of «fetched». */
export async function allGifts(offers = [], local = [], doFetch = fetch) {
  const ids = new Set(local.map((l) => l.offerId));
  const gifts = [];
  const fetched = [];
  for (const o of offers.filter((x) => ids.has(x.id))) {
    const r = await ownerGifts(o.id, o.owner, doFetch);
    if (r.ok) {
      fetched.push(o.id);
      gifts.push(...r.gifts.map((g) => ({ ...g, offerId: o.id })));
    }
  }
  return { gifts, fetched };
}
/** The groups of the list: requests that wait for Noah first, then open vouchers, then the rest. */
export function groupGifts(list = []) {
  return {
    requests: list.filter((g) => g.state === 'redeemed').sort((a, b) => (a.redeemed?.wishes?.[0]?.day ?? '').localeCompare(b.redeemed?.wishes?.[0]?.day ?? '')),
    open: list.filter((g) => g.state === 'open' || g.state === 'unknown').sort((a, b) => b.created - a.created),
    done: list.filter((g) => ['booked', 'expired', 'revoked', 'gone'].includes(g.state)).sort((a, b) => b.created - a.created),
  };
}

/** The answer to the person: the time and place Noah booked; he sends it himself. */
export function bookedMessage({ name, at, venue }) {
  const when = `${new Date(`${at.slice(0, 10)}T12:00:00`).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}, ${at.slice(11, 16)}`;
  return t('Hello {name}! Your tennis lesson is booked: {when}{where}. See you then!', { name, when, where: venue ? `, ${venue}` : '' });
}
/** «Another day»: asks the person to pick another time when the wish does not fit. */
export function otherDayMessage({ name }) {
  return t('Hello {name}! Unfortunately I find no court for your wish. Could you give me another day or time of day? Just answer me.', { name });
}
export const messageHref = (contact, text) => contactHref(contact, text, t('Your tennis lesson'));
