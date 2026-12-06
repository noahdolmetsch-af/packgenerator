/**
 * «Kursblick» Wochenrückblick, Teil Zahlen (Noah 01.12.2026 «jeden Samstag … in der App», Silber, Platin und Palladium einzeln;
 * 06.12.2026 «2b» Zahlen zuerst): what the markets did in the last week, counted on the closes of the series themselves.
 * Pure helpers (no screen, no database, no clock), tested in tests/kurse-woche.test.js; the page piece is Wochenblick.svelte.
 *
 * The week is the last close against the last close on or before the day a week earlier (a Saturday or Sunday has no close,
 * so the Friday counts). A value that moved by more than 5 % in the week is marked («6», Noah 01.12.2026). Only numbers,
 * no advice: the person's own holdings play no part here.
 */
import { verglichenMit } from './rechnen.js';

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

/** The change over the last week of one series: { pct, abs, from, to, kurz } or null (fewer than two closes). */
export function woche(points) {
  if (!points || points.length < 2) return null;
  return verglichenMit(points, { n: 1, unit: 'w' });
}

/**
 * The rows with their week. in: { [reihe]: points | null | undefined } (gold in francs per kilogram, as the page has it).
 * → [{ id, reihe, name, points, w: { pct, … } | null, bewegt, geladen }]; `geladen` is false while a series is still coming (undefined),
 * a series that did not come (null) has no week and is no longer waited for.
 */
export function wochenZeilen(punkte = {}) {
  return WOCHE_ZEILEN.map((z) => {
    const pts = punkte[z.reihe];
    const w = Array.isArray(pts) ? woche(pts) : null;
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
