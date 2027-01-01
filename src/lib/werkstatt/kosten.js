/**
 * Werkstatt-Seite, zweite Runde (Noah «4c» 01.01.2027): what the visits cost, in ONE place (the head line of the page and the card
 * «Costs by bike» read it; a number shown twice is calculated once, docs/decisions/zahlen-eine-stelle.md) and the refunds that have not come yet.
 */
import { visitTotal } from '../workshop.js';
import { refundOf } from './werkstatt.js';

const yearOf = (v) => String(v.date ?? '').slice(0, 4);

/**
 * { year, total, byBike: [{ bikeId, chf }] } for `year` = the running year; while it is still empty (1 January) the year before,
 * so the sum never just vanishes. Visits without a price count 0 (the page says «amount missing» on them).
 */
export function yearCosts(visits, today) {
  const now = today.slice(0, 4);
  const sum = (y) => {
    const by = new Map();
    for (const v of visits) if (yearOf(v) === String(y)) by.set(v.bikeId, (by.get(v.bikeId) ?? 0) + (visitTotal(v) ?? 0));
    return by;
  };
  let year = now;
  let by = sum(now);
  if (![...by.values()].some((n) => n > 0)) {
    const before = sum(Number(now) - 1);
    if ([...before.values()].some((n) => n > 0)) {
      year = String(Number(now) - 1);
      by = before;
    }
  }
  const byBike = [...by].map(([bikeId, chf]) => ({ bikeId, chf })).filter((x) => x.chf > 0).sort((a, b) => b.chf - a.chf);
  return { year, total: byBike.reduce((s, x) => s + x.chf, 0), byBike };
}

/** The visits whose refund (warranty, insurance, goodwill) is noted but has not come: [{ visit, chf, from }], the oldest first. */
export function openRefunds(visits) {
  return visits
    .map((v) => ({ visit: v, info: refundOf(v, visitTotal(v)) }))
    .filter((x) => x.info?.open)
    .sort((a, b) => String(a.visit.date).localeCompare(String(b.visit.date)))
    .map((x) => ({ visit: x.visit, chf: x.info.chf, from: x.info.from }));
}

/** How many of the visits have no receipt photo. */
export function withoutReceipt(visits) {
  return visits.filter((v) => !v.photos?.length);
}
