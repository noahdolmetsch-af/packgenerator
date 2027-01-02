/**
 * «Vorschlag des Tages» (Noah «1-5a» 02.01.2027, Paket C der Skizze «Tourenplanung: der ideale Ablauf»): on Heute, while no tour is planned, ONE calm card
 * takes the place of the loose lines (your dream fits, the dream of the week, the municipalities line). It names the one idea that fits today best by
 * weather, free time and your body, with the one button «Planen». Pure, no clock, no database: the numbers go in, codes come out (the texts are made in the card).
 * Tested in tests/vorschlag-tag.test.js.
 *
 * The ranking (most personal first): a dream that fits today, a dream that fits tomorrow, the dream of the week (a dated one from 14 days before, one
 * without a date while its dry window has begun or begins tomorrow), a trip tip of Touren › Träume (a place you have never been, that fits the free time;
 * Noah «beides ja jetzt» 02.01.2027), new municipalities, and last a round from home («Runde für mich», the same answer). The last three need a dry day,
 * a time before the evening and free time.
 * The week's best day for a longer ride stays with the line «Fenster der Woche» (it is about WHEN; this card is about WHERE TO): the two never say the same thing;
 * when that line already names today, the round from home stays away.
 */

/** A dated dream counts as an idea of the day from this many days before. */
export const DATED_AHEAD = 14;
/** New municipalities need at least this free time (hours) … */
export const MIN_FREE_H = 1.5;
/** … and are offered only before this hour (later the day is over). */
export const LAST_HOUR = 17;
/** The levels of «Für heute» on which the card keeps quiet: a body that asks for rest is not pushed (observation, never a verdict). */
export const QUIET_LEVELS = ['rest', 'easy'];
/** What is kept in db.meta: the trip tip of the day (the Neuland calculation is made once a day at rest, never at the start of Heute). */
export const TIPP_KEY = 'vorschlag.tipp';

/**
 * A kept trip tip made safe: { day, home: [lat, lon], hours, tip: { id, cid, name, roundKm, level } | null }. `fresh` says it is from today and for this home
 * (else the calculation is made again); `tip` is the place or null («checked, nothing fits»).
 */
export function tippOf(raw, today, home) {
  const h = [Number(home?.lat), Number(home?.lon)];
  const okHome = h.every(Number.isFinite) && Array.isArray(raw?.home) && Math.abs(raw.home[0] - h[0]) < 0.01 && Math.abs(raw.home[1] - h[1]) < 0.01;
  if (!raw || raw.day !== today || !okHome) return { fresh: false, tip: null, hours: 0 };
  const t = raw.tip;
  const tip = t && typeof t.name === 'string' && t.name && typeof t.id === 'string' ? { id: t.id, cid: String(t.cid ?? ''), name: t.name, roundKm: Number(t.roundKm) || 0, level: ['easy', 'medium', 'hard'].includes(t.level) ? t.level : 'easy' } : null;
  return { fresh: true, tip, hours: Number(raw.hours) || 0 };
}

/**
 * The ideas that fit, best first: [{ kind: 'traum' | 'woche' | 'gemeinde', rank, id, day, title, … }].
 * today, hour: the local day and hour; traum: the kept answer of «Dein Traum passt» ([{ id, title, day, today }], `abenteuer/snapshot.js` lineOf);
 * woche: the pick of `wochentraum()` or null; gemeinde: { left, total } (the kept count of Neuland) or null; dry: today's forecast is dry (true/false/null = unknown);
 * free: { hours } of the longest free time today, null without a calendar copy (unknown), { hours: 0 } for a full day; level: the answer of «Für heute».
 * tipp: the kept trip tip (`tippOf(...)`: { tip, hours }) or null; runde: true when a round from home may be offered (a home place, and «Fenster der Woche» does not name today).
 */
export function ideas({ today, hour = 12, traum = [], woche = null, gemeinde = null, dry = null, free = null, level = null, tipp = null, runde = false } = {}) {
  if (QUIET_LEVELS.includes(level)) return [];
  const out = [];
  for (const x of traum) out.push({ kind: 'traum', rank: x.today ? 1 : 2, id: x.id, day: x.day, title: x.title, today: !!x.today });
  if (woche?.dream && !out.some((o) => o.id === woche.dream.id)) {
    const near = woche.dated ? woche.until <= DATED_AHEAD : !!woche.window && woche.window.from <= shiftOne(today);
    if (near && woche.good !== false) out.push({ kind: 'woche', rank: 3, id: woche.dream.id, day: woche.start, title: woche.dream.title, dated: !!woche.dated, until: woche.until, known: !!woche.known, end: woche.end, night: !!woche.night });
  }
  const timeOk = free == null || free.hours >= MIN_FREE_H;
  const outing = dry === true && hour < LAST_HOUR;
  if (tipp?.tip && outing && (free == null || free.hours >= Math.max(MIN_FREE_H, tipp.hours || 0))) out.push({ kind: 'tipp', rank: 4, id: tipp.tip.id, day: today, title: tipp.tip.name, cid: tipp.tip.cid, roundKm: tipp.tip.roundKm, level: tipp.tip.level });
  if (gemeinde && gemeinde.left > 0 && outing && timeOk) out.push({ kind: 'gemeinde', rank: 5, id: 'gemeinden', day: today, title: '', left: gemeinde.left, total: gemeinde.total });
  if (runde && outing && timeOk) out.push({ kind: 'runde', rank: 6, id: 'runde', day: today, title: '' });
  return out.sort((a, b) => a.rank - b.rank || String(a.day).localeCompare(String(b.day)));
}

function shiftOne(day) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** The idea of the day and how many others wait: { main, more } or null. */
export function vorschlag(input) {
  const list = ideas(input);
  return list.length ? { main: list[0], more: list.length - 1 } : null;
}

/**
 * What the reason line may say, only what is known: [{ key: 'dry' } | { key: 'free', from, to, hours } | { key: 'body' }] (never a verdict).
 * dry: true when today is dry (pass null for an idea of tomorrow); free: { hours, from, to } or null; level: the answer of «Für heute» ('normal' and 'hard' count as «in your usual range»).
 */
export function facts({ dry = null, free = null, level = null } = {}) {
  const out = [];
  if (dry === true) out.push({ key: 'dry' });
  if (free?.hours > 0 && free.from && free.to) out.push({ key: 'free', from: free.from, to: free.to, hours: free.hours });
  if (level === 'normal' || level === 'hard') out.push({ key: 'body' });
  return out;
}
