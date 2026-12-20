/**
 * «Kursblick» Wochenrückblick, Teil Zahlen (Noah 01.12.2026 «jeden Samstag … in der App», Silber, Platin und Palladium einzeln;
 * 06.12.2026 «2b» Zahlen zuerst): what the markets did in the last week, counted on the closes of the series themselves.
 * Pure helpers (no screen, no database, no clock), tested in tests/kurse-woche.test.js; the page piece is Wochenblick.svelte.
 *
 * The week is a fixed week, Friday to Friday (Noah «1a» 19.12.2026, thread «Kursblick mit ruhigem Wochensatz»): the close of the
 * last Friday against the close on or before the Friday a week earlier. It stays the same from Saturday to Friday, so the card and
 * the sentence of the week (wochensatz.js) count the same numbers (one place). A holiday Friday takes the close before it.
 * A value that moved by more than 5 % in the week is marked («6», Noah 01.12.2026). Only numbers, no advice: the person's own
 * holdings play no part here.
 */
import { addDays, vergleich } from './rechnen.js';

/** A move of more than this many percent in a week is marked. */
export const WOCHE_SCHWELLE = 5;

/** The rows: gold, the SMI, a world ETF, the three metals on their own, and the dollar. `name` is the English text for t(). */
export const WOCHE_ZEILEN = [
  { id: 'smi', reihe: 'smi', name: 'SMI' },
  { id: 'welt', reihe: 'y:SWDA.SW', name: 'World ETF|kurs' },
  { id: 'gold', reihe: 'gold', name: 'Gold' },
  { id: 'silber', reihe: 'y:SI=F', name: 'Silver|kurs' },
  { id: 'platin', reihe: 'y:PL=F', name: 'Platinum|kurs' },
  { id: 'palladium', reihe: 'y:PA=F', name: 'Palladium|kurs' },
  { id: 'usdchf', reihe: 'usdchf', name: 'USD/CHF' },
];

/** The series ids the card needs beyond the ones the page loads itself (gold, dollar, SMI). */
export const WOCHE_EXTRA = WOCHE_ZEILEN.map((z) => z.reihe).filter((r) => r.startsWith('y:'));

/** More than the threshold up or down. */
export const bewegt = (pct) => Number.isFinite(pct) && Math.abs(pct) > WOCHE_SCHWELLE;

const wochentag = (day) => new Date(`${day}T00:00:00Z`).getUTCDay();

/** The last Friday on or before `day` (a Saturday gives the day before, a Thursday the Friday of the week before). */
export function freitagBis(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day ?? '')) return null;
  return addDays(day, -((wochentag(day) + 2) % 7));
}

/** The Friday that ends the week of a series: the last Friday on or before its last close (null without closes). */
export const wochenEnde = (points) => (points?.length ? freitagBis(points[points.length - 1][0]) : null);

/** The closes up to and with `ende`. */
export const bis = (points, ende) => (points ?? []).filter((p) => p[0] <= ende);

/**
 * The change of one series over the week that ends on the Friday `ende` (default: its own last Friday):
 * { pct, abs, from, to, kurz } or null (fewer than two closes up to that Friday).
 */
export function woche(points, ende = wochenEnde(points)) {
  const pts = ende ? bis(points, ende) : [];
  if (pts.length < 2) return null;
  return vergleich(pts, addDays(ende, -7));
}

/** The Friday all rows count to: the latest Friday among the series that came (a stale series is then simply «no week»). */
export function gemeinsamesEnde(punkte = {}) {
  const enden = Object.values(punkte).filter((p) => Array.isArray(p) && p.length).map(wochenEnde).filter(Boolean).sort();
  return enden.length ? enden[enden.length - 1] : null;
}

/**
 * The rows with their week. in: { [reihe]: points | null | undefined } (gold in francs per kilogram, as the page has it).
 * `ende`: the Friday of the week (default: the latest Friday among them). → [{ id, reihe, name, points (up to that Friday), w: { pct, … } | null, bewegt, geladen }]; `geladen` is false while a series is still coming (undefined),
 * a series that did not come (null) has no week and is no longer waited for.
 */
export function wochenZeilen(punkte = {}, ende = gemeinsamesEnde(punkte)) {
  return WOCHE_ZEILEN.map((z) => {
    const pts = Array.isArray(punkte[z.reihe]) ? bis(punkte[z.reihe], ende) : punkte[z.reihe];
    const w = Array.isArray(pts) && ende ? woche(pts, ende) : null;
    return { ...z, points: Array.isArray(pts) ? pts : [], w, bewegt: w ? bewegt(w.pct) : false, geladen: pts !== undefined };
  });
}

/** The days the card talks about: from the oldest «from» to the newest «to» of the rows that have a week. → { von, bis } or null. */
export function wochenSpanne(zeilen) {
  const ws = (zeilen ?? []).map((z) => z.w).filter((w) => w?.from && w?.to);
  if (!ws.length) return null;
  const bis = ws.map((w) => w.to[0]).sort().pop();
  const von = ws.map((w) => w.from[0]).sort()[0];
  return { von, bis };
}

/** The rows that moved by more than the threshold, the biggest move first. */
export const grosseBewegungen = (zeilen) => (zeilen ?? []).filter((z) => z.bewegt).sort((a, b) => Math.abs(b.w.pct) - Math.abs(a.w.pct));
