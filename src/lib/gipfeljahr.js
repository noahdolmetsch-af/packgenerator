/**
 * «Gipfelbuch im Jahresrückblick» (Noah «alles umsetzen» 01.01.2027, Idee c): what the summit book says about ONE year, for the year review
 * («Mein Jahr 2026»). The numbers are the ones of the summit book itself: places, new places, the highest point and the metres come
 * from `coreOf`, the time up from `fastestUp`-style reading of the visits (`visitFacts`), the temperature with the same order as the album
 * card (the weather of the place first, the bike computer only when no weather is known). The year review shows this and
 * calculates nothing itself. Pure, tested in tests/gipfeljahr.test.js.
 */
import { coreOf, placeById, visitFacts, timesUp } from './gipfelbuch.js';
import { bookWithWx } from './gipfelwetter.js';

/** A visit of the year with its place and the warmest and coldest reading known of that day. */
function dayOf(book, v, sources) {
  const place = placeById(book, v.placeId);
  if (!place) return null;
  const f = visitFacts(v, place, sources);
  const hi = v.wx?.tmax ?? f.tmax ?? null;
  const lo = v.wx?.tmin ?? f.tmin ?? null;
  return { day: v.day, visitId: v.id, placeId: place.id, name: place.name, hi, lo };
}

/**
 * book: the summit book; year: 2026 or '2026'; wx: the stored weather of the visits (gipfelwetter.js); sources: { acts, rides }.
 * → null when the year has no visit, else
 *   { year, visits, places (different places visited), fresh (first visit in this year), hm, top: { name, ele, placeId, day }|null,
 *     warmest: { day, name, placeId, t }|null, coldest: { … }|null, month: { m (1–12), n }|null,
 *     faster: { of, n, list: [{ placeId, name, gain }] }|null }.
 * faster (Noah «2a» 01.01.2027): of the places you climbed this year AND in an earlier year (both with a time up, `timesUp`), the ones where the
 * fastest time of the year beats the fastest earlier one: `of` compared, `n` faster, `list` the two biggest gains in seconds; null when no place
 * has a time in both.
 * The favourite month needs three visits and one month that has more than the others (a tie goes to the earlier month).
 */
export function gipfelJahr(book, year, wx = {}, sources = {}) {
  const y = String(year);
  const b = bookWithWx(book, wx);
  const visits = b.visits.filter((v) => String(v.day).startsWith(y));
  if (!visits.length) return null;
  const core = coreOf(b, y);
  const days = visits.map((v) => dayOf(b, v, sources)).filter(Boolean);
  const placesOf = new Set(visits.map((v) => v.placeId));

  // the highest point: the place of the year with the greatest height, the earliest visit of it in the year
  let top = null;
  for (const v of [...visits].sort((a, c) => String(a.day).localeCompare(String(c.day)))) {
    const p = placeById(b, v.placeId);
    if (p?.ele != null && (!top || p.ele > top.ele)) top = { name: p.name, ele: p.ele, placeId: p.id, day: v.day };
  }

  const withHi = days.filter((d) => d.hi != null).sort((a, c) => c.hi - a.hi || a.day.localeCompare(c.day));
  const withLo = days.filter((d) => d.lo != null).sort((a, c) => a.lo - c.lo || a.day.localeCompare(c.day));
  const warmest = withHi[0] ? { day: withHi[0].day, name: withHi[0].name, placeId: withHi[0].placeId, t: withHi[0].hi } : null;
  const coldest = withLo[0] ? { day: withLo[0].day, name: withLo[0].name, placeId: withLo[0].placeId, t: withLo[0].lo } : null;

  const perMonth = new Map();
  for (const v of visits) perMonth.set(Number(String(v.day).slice(5, 7)), (perMonth.get(Number(String(v.day).slice(5, 7))) ?? 0) + 1);
  const ranked = [...perMonth.entries()].sort((a, c) => c[1] - a[1] || a[0] - c[0]);
  const month = visits.length >= 3 && ranked.length > 1 && ranked[0][1] > ranked[1][1] ? { m: ranked[0][0], n: ranked[0][1] } : visits.length >= 3 && ranked.length === 1 ? { m: ranked[0][0], n: ranked[0][1] } : null;

  // «schneller als früher»: the fastest time up of the year against the fastest of all earlier years, place by place (the same `timesUp` as the place page)
  const cmp = [];
  for (const id of placesOf) {
    const times = timesUp(b, id, sources);
    const now = times.filter((x) => String(x.day).startsWith(y)).map((x) => x.s);
    const before = times.filter((x) => String(x.day).slice(0, 4) < y).map((x) => x.s);
    if (now.length && before.length) cmp.push({ placeId: id, name: placeById(b, id).name, gain: Math.min(...before) - Math.min(...now) });
  }
  const won = cmp.filter((c) => c.gain > 0).sort((a, c) => c.gain - a.gain || a.name.localeCompare(c.name));
  const faster = cmp.length ? { of: cmp.length, n: won.length, list: won.slice(0, 2) } : null;

  return { year: y, visits: visits.length, places: placesOf.size, fresh: core.fresh, hm: core.hm, top, warmest, coldest, month, faster };
}
