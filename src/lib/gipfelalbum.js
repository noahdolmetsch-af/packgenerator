/**
 * «Gipfelbuch als Sammelalbum» (Noah «1b 2a 3a 4a 5a» 19.12.2026, thread «Gipfelbuch zum Sammelalbum ausbauen»,
 * docs/decisions/gipfelbuch-album.md): every place of the book is one card of an album, the album is the first view of
 * the book (1b), a collection is a page of the album with grey places for what is still open (2a), and a card carries at
 * most two small stamps from your own data (5a). Pure and tested (tests/gipfelalbum.test.js); the page is
 * src/pages/flow/Gipfelbuch.svelte with src/lib/flow/AlbumKarte.svelte and AlbumSeite.svelte. Nothing here is stored: the cards are read from the book, its photos, the rides and the
 * fog-sea days every time.
 *
 *   albumYears(book, { fotos, acts, fogDays, sport }) → [{ year, cards }]   newest year first, a card in the year of its first visit
 *   cardOf(row, ctx) → { place, n, first, last, photo, temp, code, sky, stamps }
 */
import { placeRows, gbStars, visitFacts } from './gipfelbuch.js';
import { sunTimes } from './blockplan.js';

/** At most this many stamps on a card (Noah «5a»: «höchstens zwei pro Karte»). */
export const STAMPS_MAX = 2;

/** The order of the stamps when a card has more than two: the rare ones first. */
const STAMP_ORDER = ['pass2000', 'top', 'fog', 'sunrise', 'winter', 'passes', 'new5'];

/** December, January and February are winter (a visit then gets «Im Winter»). */
export const isWinter = (day) => /^\d{4}-(12|01|02)-/.test(day ?? '');

/**
 * Was the activity out at sunrise at this place? Its time (start to start + elapsed time) holds the moment the sun rose
 * there that day. Needs the start (UTC, as Strava sends it) and the place's position. → true | false
 */
export function atSunrise(act, place, day) {
  if (!act || !place || place.lat == null || place.lon == null) return false;
  const start = Date.parse(act.start ?? '');
  const span = Number(act.elapsedS) || Number(act.movingS) || 0;
  if (!Number.isFinite(start) || span <= 0) return false;
  const sun = sunTimes(day, Number(place.lat), Number(place.lon));
  return !!sun && sun.rise >= start && sun.rise <= start + span * 1000;
}

/** The activity of a visit (a Strava ride), or null. */
const actOf = (visit, acts) => {
  const [kind, id] = String(visit?.ref ?? '').split(':');
  return kind === 'act' ? (acts.find((a) => String(a.id) === id) ?? null) : null;
};

/**
 * The stamps of one place, at most STAMPS_MAX, rarest first: [{ kind, year?, n? }].
 *   pass2000 / top / passes / new5   the stars of the book (gbStars) this place brought
 *   fog       a visit on a day you kept in «Über dem Nebel» (Sammel-Wand)
 *   sunrise   a ride that was out when the sun rose at this place
 *   winter    a visit in December, January or February
 */
export function stampsOf(row, { stars = [], acts = [], fogDays = [] } = {}) {
  const out = stars.filter((s) => s.placeId === row.place.id).map((s) => ({ kind: s.kind, year: s.year, n: s.n }));
  const fog = new Set(fogDays.map((d) => d.date));
  if (row.visits.some((v) => fog.has(v.day))) out.push({ kind: 'fog' });
  if (row.visits.some((v) => atSunrise(actOf(v, acts), row.place, v.day))) out.push({ kind: 'sunrise' });
  if (row.visits.some((v) => isWinter(v.day))) out.push({ kind: 'winter' });
  const seen = new Set();
  return out
    .filter((s) => (seen.has(s.kind) ? false : seen.add(s.kind)))
    .sort((a, b) => STAMP_ORDER.indexOf(a.kind) - STAMP_ORDER.indexOf(b.kind))
    .slice(0, STAMPS_MAX);
}

/**
 * The colours of the drawn mountain when a card has no photo: the weather of the visit (rain), the fog sea, or the
 * season. → 'fog' | 'snow' | 'rain' | 'sun'
 */
export function skyOf(visit, { fogDays = [] } = {}) {
  if (!visit) return 'sun';
  if (fogDays.some((d) => d.date === visit.day)) return 'fog';
  // the weather code of the day (gipfelwetter.js, WMO): fog, snow, rain, drizzle and thunderstorm
  const code = visit.wx?.code;
  if (Number.isInteger(code)) {
    if (code === 45 || code === 48) return 'fog';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
    if (code >= 51) return 'rain';
  }
  if (visit.wx?.mm > 0) return 'rain';
  if (isWinter(visit.day)) return 'snow';
  return 'sun';
}

/**
 * One card: the newest photo (yours first, then Strava's), the warmest temperature known of the newest visit that has
 * one (the one fetched for the place and day, else the device's from Strava), the sky of the newest visit and the stamps.
 */
export function cardOf(row, { fotos = {}, acts = [], fogDays = [], stars = [] } = {}) {
  const newest = [...row.visits].reverse();
  let photo = null;
  for (const v of newest) {
    const own = fotos[v.id]?.[0];
    if (own) {
      photo = { url: own, own: true };
      break;
    }
    const strava = visitFacts(v, row.place, { acts }).photos[0];
    if (strava) {
      photo = { url: strava, own: false };
      break;
    }
  }
  let temp = null;
  for (const v of newest) {
    // the weather of the place first; the highest reading of the bike computer over the whole ride only when no weather is known
    // (Noah «1a» 01.01.2027: 37 ° beside drizzle on the Stelvio came from the device, the weather service said 16 °)
    const f = visitFacts(v, row.place, { acts });
    const hi = v.wx?.tmax ?? f.tmax ?? null;
    if (hi != null) {
      temp = hi;
      break;
    }
  }
  // the WMO code of the newest visit that has one: the symbol beside the temperature (null: the thermometer)
  const code = newest.find((v) => Number.isInteger(v.wx?.code))?.wx.code ?? null;
  return { place: row.place, n: row.n, first: row.first, last: row.last, photo, temp, code, sky: skyOf(newest[0], { fogDays }), stamps: stampsOf(row, { stars, acts, fogDays }) };
}

/** The album: the cards by the year of their first visit, newest year first, in a year the newest first. */
export function albumYears(book, { fotos = {}, acts = [], fogDays = [], sport = null } = {}) {
  const stars = gbStars(book);
  const years = new Map();
  for (const row of placeRows(book, sport)) {
    const y = row.first.slice(0, 4);
    if (!years.has(y)) years.set(y, []);
    years.get(y).push(cardOf(row, { fotos, acts, fogDays, stars }));
  }
  return [...years.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, cards]) => ({ year, cards: cards.sort((a, b) => b.first.localeCompare(a.first) || a.place.name.localeCompare(b.place.name)) }));
}

/** The cards of the places of the book by id (for a page of a collection). */
export function cardsById(book, ctx = {}) {
  const stars = gbStars(book);
  return new Map(placeRows(book).map((row) => [row.place.id, cardOf(row, { ...ctx, stars })]));
}

/** How many open places a collection page shows before «Show all» (a page of 48 four-thousanders stays short;
 * 24 made the phone page 4000 px long, design test 20.12.2026 F-18, Noah «ok»). */
export const SLOTS_FIRST = 6;
