/**
 * «Für morgen» counts tours (Noah «2a» 08.12.2026, impeccable test of Heute): tomorrow is a day of a tour that is planned or running,
 * so the card says «Tomorrow: {tour}» and not «Tomorrow is open». Pure: the trips and the day come in.
 *
 *   tourOfDay(trips, day) → { id, title, n, m } | null   (n = the day of the tour on `day`, m = its days)
 */
import { onTripDay, dayIndex } from '../ride.js';

export function tourOfDay(trips = [], day) {
  const t = (trips ?? [])
    .filter((x) => x?.startDate && !x.skipped && !x.finished && x.status !== 'done' && onTripDay(x, day))
    .sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)))[0];
  if (!t) return null;
  return { id: t.id, title: String(t.title ?? '').trim(), n: dayIndex(t, day) + 1, m: Math.max(1, Number(t.days) || 1) };
}

/** The card «My tour» already names this tour on Today: «For tomorrow» then does not say it a second time (Skitour-Klicktest B12, Noah 19.12.2026). */
export const alreadyShown = (tour, shownId) => !!tour && !!shownId && tour.id === shownId;
