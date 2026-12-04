/**
 * Tennis-Gutschein (Noah 26.11.2026 «Variante B», 03.12.2026 «jetzt»): the rules of a gift voucher
 * for one lesson. Pure functions; the storage lives in api/booking.js (steps gift…).
 *
 * - Noah makes a voucher in the app for one of his offers. The server keeps only the hash of the
 *   secret code (the link is …/buchen/#g-<code>), so a stolen database cannot be turned into links.
 * - The person who opens the link redeems it once: places, up to two wish days (at least
 *   GIFT_LEAD_DAYS ahead, because Noah needs about two weeks to find a court), a time of day for
 *   each, name and contact. Nothing is booked: Noah books the court and answers himself.
 * - No amount, no payment: whether the voucher was given or sold is settled outside the app.
 * - Names and contacts live only in the storage (Upstash), never in the repo.
 */
import { validAt } from './booking.js';

export const GIFT_LEAD_DAYS = 14;
/** The farthest wish day from today (the court is booked weeks ahead, not years). */
export const GIFT_MAX_DAYS = 120;
export const GIFT_MAX_PER_OFFER = 300;
export const GIFT_MAX_WISHES = 2;
export const GIFT_PARTS = ['am', 'pm', 'eve'];
export const GIFT_ID = /^[a-z0-9]{8}$/;
/** The code in the link: base64url from 18 random bytes. */
export const GIFT_CODE = /^[A-Za-z0-9_-]{16,64}$/;
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

const TEXT = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');

/** «2026-12-03» in Zurich for an instant. */
export function zurichDay(ms) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

export function validDay(day) {
  return typeof day === 'string' && DAY.test(day) && validAt(`${day}T12:00`);
}

/** A calendar day plus n days («YYYY-MM-DD», no time zone arithmetic needed). */
export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** The voucher Noah sends from the app → the clean voucher, or { error }. `today` is the Zurich day. */
export function cleanGift(input, offer, today) {
  const g = input && typeof input === 'object' ? input : {};
  const validUntil = typeof g.validUntil === 'string' && validDay(g.validUntil) ? g.validUntil : null;
  if (!validUntil || validUntil < today || validUntil > addDays(today, 366 * 3)) return { error: 'bad_gift' };
  const type = offer.types.find((x) => x.key === g.type) ?? offer.types[0];
  const persons = Number.isInteger(Number(g.persons)) && Number(g.persons) >= 1 && Number(g.persons) <= 4 ? Number(g.persons) : 1;
  return { gift: { for: TEXT(g.for, 40), message: TEXT(g.message, 300), type: type.key, typeLabel: type.label, persons, minutes: offer.minutes, validUntil } };
}

/** The redemption (the person who opened the link) → { redeem } or { error }. `offer` names the places. */
export function cleanRedeem(input, offer, gift, now) {
  const name = TEXT(input?.name, 60);
  const contact = TEXT(input?.contact, 80);
  if (name.length < 2 || contact.length < 3) return { error: 'bad_person' };
  const places = Array.isArray(offer?.venues) ? offer.venues : [];
  const venues = [...new Set((Array.isArray(input?.venues) ? input.venues : []).map((v) => TEXT(v, 60)).filter(Boolean))];
  if (places.length && (!venues.length || venues.some((v) => !places.includes(v)))) return { error: 'bad_wish' };
  if (!places.length && venues.length) return { error: 'bad_wish' };
  const today = zurichDay(now);
  const first = addDays(today, GIFT_LEAD_DAYS);
  const last = addDays(today, GIFT_MAX_DAYS);
  const wishes = [];
  for (const w of Array.isArray(input?.wishes) ? input.wishes.slice(0, GIFT_MAX_WISHES + 1) : []) {
    const day = w?.day;
    if (!validDay(day) || !GIFT_PARTS.includes(w?.part) || day < first || day > last || wishes.some((x) => x.day === day)) return { error: 'bad_wish' };
    wishes.push({ day, part: w.part });
  }
  if (!wishes.length || wishes.length > GIFT_MAX_WISHES) return { error: 'bad_wish' };
  wishes.sort((a, b) => a.day.localeCompare(b.day));
  return { redeem: { name, contact, note: TEXT(input?.note, 300), venues, wishes, at: now } };
}

/** booked · redeemed (waits for Noah) · revoked (Noah took it back) · expired (open, but past its date) · open. */
export function giftState(gift, today) {
  if (gift.booked) return 'booked';
  if (gift.redeemed) return 'redeemed';
  if (gift.revoked) return 'revoked';
  return gift.validUntil < today ? 'expired' : 'open';
}

/** Redeemed vouchers are forgotten 60 days after the lesson, the others 60 days after their date (privacy). */
export function giftStale(gift, today) {
  const end = gift.booked ? gift.booked.at.slice(0, 10) : gift.redeemed ? addDays(zurichDay(gift.redeemed.at), GIFT_MAX_DAYS) : gift.validUntil;
  return end < addDays(today, -60);
}

/** What the person who opens the link may see: no contact of others, no owner key. */
export function publicGift(gift, offer, today) {
  return {
    for: gift.for,
    message: gift.message,
    typeLabel: gift.typeLabel,
    persons: gift.persons,
    minutes: gift.minutes,
    validUntil: gift.validUntil,
    state: giftState(gift, today),
    offer: { title: offer.title, place: offer.place, venues: offer.venues ?? [] },
    leadDays: GIFT_LEAD_DAYS,
    maxDays: GIFT_MAX_DAYS,
  };
}

/** What Noah sees of one voucher (without the code: he keeps it on his device). */
export function ownerGift(gift, today) {
  return {
    id: gift.id,
    for: gift.for,
    message: gift.message,
    typeLabel: gift.typeLabel,
    persons: gift.persons,
    minutes: gift.minutes,
    validUntil: gift.validUntil,
    created: gift.created,
    state: giftState(gift, today),
    ...(gift.redeemed ? { redeemed: gift.redeemed } : {}),
    ...(gift.booked ? { booked: gift.booked } : {}),
  };
}

/** Noah's answer: the time he booked («YYYY-MM-DDTHH:MM») and the place. */
export function cleanBooked(input) {
  const at = typeof input?.at === 'string' && validAt(input.at) ? input.at : null;
  if (!at) return { error: 'bad_wish' };
  return { booked: { at, venue: TEXT(input?.venue, 60) } };
}
