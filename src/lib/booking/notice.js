/**
 * Termine buchen (BU4, Noah 14.10.2026 «3 a und b», «9a»): a new booking is one short row in
 * «Heute wichtig». bookingNotes: a store of { id, title, n, name, at } per offer with unseen
 * bookings (the offers on this device, their bookings fetched once); bookingRow turns one into a
 * row of Today's list. Kept here so Home only adds one line.
 */
import { readable } from 'svelte/store';
import { liveQuery } from 'dexie';
import { db } from '../db.js';
import { t, locale } from '../i18n.svelte.js';
import { localDay } from '../localday.js';
import { OFFERS_KEY, SEEN_KEY, allBookings } from './client.js';
import { unseen, dayOf, timeOf, addDays, remindersOf, contactHref, waitingFree } from './model.js';
import { WAITLIST_KEY } from './waitlist.js';
import { CUSTOMERS_KEY, fixedSuggestions } from './customers.js';
import { GIFTS_KEY, allGifts, wishText } from './gift.js';
import { REMINDER_KEY, reminderSetting, reminderMessage, reminderSubject } from './reminder.js';

export const bookingNotes = readable([], (set) => {
  let all = null;
  let requests = [];
  let seen = [];
  let waiting = [];
  let customers = [];
  let reminder = reminderSetting();
  const show = () => {
    if (!all) return;
    const today = localDay();
    const d = new Date();
    const now = `${today}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    set([
      // tennis vouchers (Noah 03.12.2026): a redeemed voucher waits until Noah has entered the court he booked
      ...requests.map((g) => ({ giftReq: true, id: g.id, name: g.redeemed.name, wish: g.redeemed.wishes[0] })),
      ...all.flatMap((o) => {
        const fresh = unseen(o.bookings, seen, today);
        return fresh.length ? [{ id: o.id, title: o.title, n: fresh.length, name: fresh[0].name, at: fresh[0].at, ask: fresh.every((b) => b.status === 'requested'), wish: fresh.every((b) => b.wish) }] : [];
      }),
      // reminders (Noah 04.11.2026 «2a»): lessons today and tomorrow, with a message Noah sends himself
      // (Noah 08.11.2026: with place and cancel rule, own text possible, switch in the offer)
      ...(reminder.on ? all.flatMap((o) => remindersOf(o.bookings, now).map((b) => ({ remind: true, id: o.id, title: o.title, b, today, tomorrow: addDays(today, 1), place: (o.slots ?? []).find((s) => s.id === b.slot)?.venue || o.place || '', hours: o.cancelHours, text: reminder.text }))) : []),
      // waiting list (Noah 04.11.2026 «7a»): a place is free again for someone who waits
      ...all.flatMap((o) => waitingFree(waiting, o, o.bookings, now).map(({ w, slot }) => ({ waitfree: true, id: o.id, title: o.title, w, at: slot.at }))),
      // fixed time (Noah 04.11.2026 «8a»): a regular customer's usual time is free again this week
      ...fixedSuggestions(customers, all, now).map(({ customer, offer, slot }) => ({ fixed: true, id: offer.id, title: offer.title, c: customer, at: slot.at })),
    ]);
  };
  const sub = liveQuery(async () => ({ offers: (await db.settings.get(OFFERS_KEY))?.value ?? [], seen: (await db.settings.get(SEEN_KEY))?.value ?? [], waiting: (await db.settings.get(WAITLIST_KEY))?.value ?? [], customers: (await db.settings.get(CUSTOMERS_KEY))?.value ?? [], reminder: (await db.settings.get(REMINDER_KEY))?.value, gifts: (await db.settings.get(GIFTS_KEY))?.value ?? [] })).subscribe((q) => {
    reminder = reminderSetting(q.reminder);
    seen = q.seen;
    waiting = q.waiting;
    customers = Array.isArray(q.customers) ? q.customers : [];
    if (all === null && q.offers.length) {
      all = [];
      allBookings(q.offers).then((x) => ((all = x), show()));
      // only when this device has vouchers: no extra call for anybody else
      if (q.gifts.length) allGifts(q.offers, q.gifts).then((x) => ((requests = x.gifts.filter((g) => g.state === 'redeemed')), show()));
    }
    show();
  });
  return () => sub.unsubscribe();
});

export function bookingRow(n) {
  if (n.giftReq) return { key: `gift:${n.id}`, tone: 'info', text: t('Voucher redeemed: {name} · wish {when}', { name: n.name, when: wishText(n.wish) }), act: { label: t('Look'), href: '#/me/tennis/gifts' } };
  if (n.remind) return reminderRow(n);
  if (n.waitfree) return waitRow(n);
  if (n.fixed) return fixedRow(n);
  if (n.wish) {
    const text = n.n === 1 ? t('New wish request: {name} · {title}', { name: n.name, title: n.title }) : t('{n} new wish requests: {title}', { n: n.n, title: n.title });
    return { key: `book:${n.id}`, tone: 'info', text, act: { label: t('Look'), href: `#/me/offers/${n.id}` } };
  }
  const when = `${new Date(`${dayOf(n.at)}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'numeric' })} ${timeOf(n.at)}`;
  const text = n.ask
    ? n.n === 1 ? t('New request: {name} · {title} · {when}', { name: n.name, title: n.title, when }) : t('{n} new requests: {title}', { n: n.n, title: n.title })
    : n.n === 1 ? t('New booking: {name} · {title} · {when}', { name: n.name, title: n.title, when }) : t('{n} new bookings: {title}', { n: n.n, title: n.title });
  return { key: `book:${n.id}`, tone: 'info', text, act: { label: t('Look'), href: `#/me/offers/${n.id}` } };
}

/** «Tomorrow: lesson with Mia» + «Remind»: the button opens the message app with the text ready. */
function reminderRow(n) {
  const day = dayOf(n.b.at) === n.today ? t('today') : t('tomorrow');
  const text = t('Lesson {day} at {time}: {name} · {title}', { day, time: timeOf(n.b.at), name: n.b.name, title: n.title });
  const v = { text: n.text, name: n.b.name, title: n.title, day, time: timeOf(n.b.at), place: n.place, hours: n.hours };
  const href = contactHref(n.b.contact, reminderMessage(v, t), reminderSubject(v, t)) ?? `#/me/offers/${n.id}`;
  return { key: `remind:${n.b.id}`, tone: 'info', text, act: { label: t('Remind'), href } };
}

/** «Place free: Mia is waiting» + «Write»: the message says the place is free; Noah sends it himself. */
function waitRow(n) {
  const when = `${new Date(`${dayOf(n.at)}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'numeric' })} ${timeOf(n.at)}`;
  const text = t('Place free: {title} · {when} · {name} is waiting', { title: n.title, when, name: n.w.name });
  const msg = t('Hello {name}! A place is free again: {title} on {when}. Do you want it? Just answer me.', { name: n.w.name, title: n.title, when });
  const href = contactHref(n.w.contact, msg) ?? `#/me/offers/${n.id}`;
  return { key: `wait:${n.w.id}`, tone: 'info', text, act: { label: t('Write'), href } };
}

/** «Usual time: Mia · Thu 17:00 is free» + «Suggest»: the message offers the time; Noah sends it himself. */
function fixedRow(n) {
  const when = `${new Date(`${dayOf(n.at)}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'numeric' })} ${timeOf(n.at)}`;
  const text = t('Usual time: {name} · {when} is free', { name: n.c.name, when });
  const msg = t('Hello {name}! Your usual time is free: {title} on {when}. Shall I book it for you? Just answer me.', { name: n.c.name, title: n.title, when });
  const href = contactHref(n.c.contact, msg) ?? `#/me/offers/${n.id}`;
  return { key: `fixed:${n.c.id}:${n.at}`, tone: 'info', text, act: { label: t('Suggest'), href } };
}
