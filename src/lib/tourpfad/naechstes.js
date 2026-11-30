/**
 * «Als Nächstes» of a tour, in ONE place (Noah 30.11.2026 «1a», Gesamttest: the same tour said «Weiter mit Route», «Prognose holen»,
 * «Weiter: Kleider» and «Weiter zu Packen» in four places). The rule is the one the Tour-Pfad already has (stand.js tourStand, read through
 * meineTour); this file only hands its next row to the places that show a button: Touren › Packen (PackKarten) and the button of the tour page.
 * «Meine Tour» on Heute reads meineTour itself and so says the same. Pure; the facts the rule cannot read from the trip come in as ctx
 * (loadTourExtra of tourpfad/kontext.js). Tested in tests/tournext.test.js.
 *
 *   tourNext(trip, ctx) → { key, title, line, href, button, onPage } | null
 *
 * button: «Go on with {title}» (the same text as the card on Heute). onPage: the row lives on the tour page itself (href «#/pack»): the button
 * then jumps to its card there instead of loading the same page again. null: nothing open in this phase (or no planned tour).
 */
import { meineTour } from './karte.js';

/** The rows whose place is the tour page itself. */
const ON_PAGE = new Set(['ziel', 'route', 'wetter', 'anreise', 'etappen']);

export function tourNext(trip, ctx = {}) {
  const next = meineTour(trip, ctx)?.next ?? null;
  if (!next) return null;
  return { key: next.key, title: next.title, line: next.line, href: next.href, button: next.button, onPage: ON_PAGE.has(next.key) };
}

/** Reads the facts once and gives the next step; never throws (on trouble: null, the places keep their old word). */
export async function loadTourNext(trip, today) {
  try {
    const [{ loadTourExtra }, { db }] = await Promise.all([import('./kontext.js'), import('../db.js')]);
    const [extra, debriefs] = await Promise.all([loadTourExtra(trip, today), db.debriefs.toArray()]);
    return tourNext(trip, { today, debriefDone: debriefs.some((d) => d.tripId === trip.id && d.status === 'done'), ...extra });
  } catch {
    return null;
  }
}
