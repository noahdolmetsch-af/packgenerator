/**
 * v0.29.0 (Noah 1a, 10.2026): the four steps of a trip in one dark band, the same on every step:
 * Plan / Pack / On the way / Debrief (German: Planen / Packen / Unterwegs / Rückblick). Each tab shows
 * its short state ("3 open", "12/23", "Day 1", "open"). Pure functions, tested in tests/tabs.test.js.
 *
 * The addresses stay as before: Plan #/pack, Pack #/pack?day (was the full-screen packing day),
 * On the way #/ride, Debrief #/debrief/<trip id>. A trip without a bike has no "On the way".
 */
import { t, tn, num, locale } from './i18n.svelte.js';
import { tripEnd, isOver } from './debrief.js';
import { hasBike } from './domains.js';
import { readyDone } from './trips.js';

/** The tab names: one name per step, everywhere in the app (Today's buttons too). */
export const TAB_NAMES = { plan: 'Plan|stage', pack: 'Pack|stage', ride: 'On the way', debrief: 'Debrief', analysis: 'Analysis|stage' };

/** The tabs of a trip, in order. */
export const tabsOf = (trip) => (trip && !hasBike(trip) ? ['plan', 'pack', 'debrief'] : ['plan', 'pack', 'ride', 'debrief']);

/**
 * «Eine Tour, eine Seite» (UI-Ziele #5, 0.174): the steps as tabs of the one tour, the four work steps and
 * «Auswertung» (the tour page #/tour/t:<id>: values, map, profile, analysis). «Schritt 2 von 4» still
 * counts the four work steps (tabsOf).
 */
export const stepsOf = (trip) => [...tabsOf(trip), 'analysis'];
/** «Schritt 2 von 5»: the place of a step among all the steps of the tour (Auswertung counts), or null for a page outside them. */
export const stepCount = (trip, key) => {
  const s = stepsOf(trip);
  const i = s.indexOf(key);
  return i < 0 ? null : { n: i + 1, m: s.length };
};

/** The address of a tab. */
export function tabHref(key, trip) {
  if (key === 'analysis') return `#/tour/${encodeURIComponent(`t:${trip?.id ?? ''}`)}`;
  if (key === 'pack') return '#/pack?day';
  if (key === 'ride') return '#/ride';
  if (key === 'debrief') return `#/debrief/${encodeURIComponent(trip?.id ?? '')}`;
  return '#/pack';
}

/** Whole days from a to b (YYYY-MM-DD). */
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);

/**
 * The short state under each tab. → { plan, pack, ride, debrief }, each { text, done }.
 * open: suggestions still open in Plan (layers.js openRows); debrief: the trip's debrief record or null;
 * km: the km of the trip when known (debrief km, else the route).
 */
export function tabStatus(trip, { open = 0, debrief = null, today, km = null, ended = false } = {}) {
  const entries = trip?.entries ?? [];
  const packed = entries.filter((e) => e.packed).length;
  const ready = trip?.ready ?? [];
  const readyAll = ready.every((r) => readyDone(r, trip));
  // Impeccable 18.10.2026 (Heute 3): on «Tour beendet» (ended) the way behind is done too, also on the
  // evening of the last day: Packen ✓ and Unterwegs ✓ with the km, the debrief is the open step
  const over = ended || isOver(trip, today);
  const out = {};
  // v0.40.0 (design check): after the trip, planning is over: only ✓ (no "6 open" on a finished trip).
  out.plan = over && entries.length ? { text: '', done: true } : !entries.length ? { text: t('empty'), done: false } : open ? { text: tn(open, '{n} open', '{n} open'), done: false } : { text: t('ready'), done: true };
  // tour critique 5a (Noah 21.10.2026): after the tour a list not ticked to the end is no longer «✓ 0/73» but a
  // grey «0 of 73 ticked» without the tick (past); a list ticked to the end stays ✓
  const allPacked = packed === entries.length;
  out.pack = !entries.length
    ? { text: '', done: false }
    : over && !allPacked
      ? { text: t('{n} of {m} ticked', { n: packed, m: entries.length }), done: false, past: true }
      : { text: `${packed}/${entries.length}`, done: over || (allPacked && readyAll) };
  const start = trip?.startDate;
  if (over) out.ride = { text: km ? `${num(Math.round(km))} km` : t('done|step'), done: true };
  else if (start && start <= today && tripEnd(trip) >= today) out.ride = { text: t('Day {n}', { n: daysBetween(start, today) + 1 }), done: false };
  else if (start) {
    const d = daysBetween(today, start);
    const text = d <= 0 ? t('today') : d === 1 ? t('tomorrow') : d <= 6 ? new Date(`${start}T12:00:00`).toLocaleDateString(locale(), { weekday: 'short' }) : tn(d, 'in {n} day', 'in {n} days');
    out.ride = { text, done: false };
  } else out.ride = { text: '', done: false };
  out.debrief = debrief?.status === 'done' ? { text: t('saved'), done: true } : over ? { text: t('open|debrief'), done: false } : { text: '', done: false };
  return out;
}

/** "Sat 17 – Sun 18 Oct" (one day: "Sat 17 Oct"). */
export function tripDates(trip) {
  if (!trip?.startDate) return t('No date set');
  const f = (iso, o) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale(), o);
  const end = tripEnd(trip);
  if (end === trip.startDate) return f(trip.startDate, { weekday: 'short', day: 'numeric', month: 'short' });
  return `${f(trip.startDate, { weekday: 'short', day: 'numeric' })} – ${f(end, { weekday: 'short', day: 'numeric', month: 'short' })}`;
}
