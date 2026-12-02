/**
 * «Die Woche in drei Sätzen» (Noah «1a 4a» 30.11.2026, Thread «Alle Releases mit Testanleitung auflisten»): what happened in the updates of
 * one week, in at most three sentences: how many updates came, in which places most happened, and the three biggest. Pure and
 * deterministic: it reads the list of updates (WHATS_NEW) and writes nothing; the app shows it at the top of Ich › Was ist neu, and
 * `scripts/geschichte.mjs` writes the same sentences in German into docs/geschichte.md (one section per week) and into the Wochenbrief.
 */
import { goOf, hrefOf } from './newsgo.js';
import { ALL_PLACES, pageOf, placeOf } from '../nav.js';

const DAY = (iso) => new Date(`${iso}T12:00:00Z`);
const ISO = (d) => d.toISOString().slice(0, 10);

/** Calendar-day arithmetic on 'YYYY-MM-DD' (no time zone, no summer time). */
export const addDays = (iso, n) => {
  const d = DAY(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return ISO(d);
};

/** The Monday of the week of a day. */
export const mondayOf = (iso) => addDays(iso, -((DAY(iso).getUTCDay() + 6) % 7));

const NAMES = Object.fromEntries([...ALL_PLACES.map((p) => [p.key, p.label]), ['me', 'Me|place']]);

/** The places an update touches (the place of the page each of its lines leads to), each once. */
export function placesOf(e) {
  const out = new Set();
  for (const p of [...(e?.points ?? []), ...(e?.small ?? [])]) {
    const h = hrefOf(goOf(p));
    if (!h || !/^#\//.test(h)) continue;
    const page = pageOf(h);
    const place = page === 'me' || /^#\/me(\/|$|\?)/.test(h) ? 'me' : placeOf(page, h);
    if (place && NAMES[place]) out.add(place);
  }
  return [...out];
}

const size = (e) => (e.points?.length ?? 0) + (e.small?.length ?? 0);

/**
 * The weeks of the updates, newest first: { monday, sunday, n, from, to (versions, oldest and newest), places: [{ key, n }] (most
 * first), top: [update] (the biggest three, by number of lines; the newer one first at a tie) }.
 */
export function weeks(entries) {
  const by = new Map();
  for (const e of entries ?? []) {
    if (e?.hidden || !e?.title || !/^\d{4}-\d{2}-\d{2}$/.test(e.date ?? '')) continue;
    const m = mondayOf(e.date);
    if (!by.has(m)) by.set(m, []);
    by.get(m).push(e);
  }
  return [...by.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([monday, list]) => {
      const count = new Map();
      for (const e of list) for (const k of placesOf(e)) count.set(k, (count.get(k) ?? 0) + 1);
      const order = new Map(list.map((e, i) => [e, i])); // the list is newest first: a lower index is newer
      return {
        monday,
        sunday: addDays(monday, 6),
        n: list.length,
        from: list[list.length - 1].version,
        to: list[0].version,
        places: [...count.entries()].map(([key, n]) => ({ key, n })).sort((a, b) => b.n - a.n || (a.key < b.key ? -1 : 1)),
        top: [...list].sort((a, b) => size(b) - size(a) || order.get(a) - order.get(b)).slice(0, 3),
      };
    });
}

/** «A, B and C» in the language of `t`. */
const join = (t, xs) => (xs.length < 2 ? (xs[0] ?? '') : t('{list} and {last}', { list: xs.slice(0, -1).join(', '), last: xs[xs.length - 1] }));

/**
 * The sentences of one week (at most three). `t` / `tn`: the translators; `day(iso)`: «24. Nov.»; `today`: the day of today, so that
 * the running week says «so far».
 */
export function sentences(w, { t, tn, day, today = null }) {
  const running = today && w.monday === mondayOf(today);
  const span = { from: day(w.monday), to: day(w.sunday), v1: w.from, v2: w.to };
  const out = [
    running
      ? tn(w.n, 'This week so far (from {from}), {n} update came (versions {v1} to {v2}).', 'This week so far (from {from}), {n} updates came (versions {v1} to {v2}).', span)
      : tn(w.n, 'In the week of {from} to {to}, {n} update came (versions {v1} to {v2}).', 'In the week of {from} to {to}, {n} updates came (versions {v1} to {v2}).', span),
  ];
  const places = w.places.slice(0, 3).map((p) => t(NAMES[p.key]));
  if (places.length) out.push(t('Most happened in {places}.', { places: join(t, places) }));
  const top = w.top.map((e) => `«${t(e.title)}»`);
  if (top.length) out.push(w.top.length === 1 ? t('The biggest update: {titles}.', { titles: top[0] }) : t('The biggest updates: {titles}.', { titles: join(t, top) }));
  return out;
}
