/**
 * «Vorschlag des Tages» (Noah «1-5a» 02.01.2027, Paket C der Skizze «Tourenplanung: der ideale Ablauf»): on Heute, while no tour is planned, ONE calm card
 * takes the place of the loose lines (your dream fits, the dream of the week, the municipalities line). It names the one idea that fits today best by
 * weather, free time and your body, with the one button «Planen». Pure, no clock, no database: the numbers go in, codes come out (the texts are made in the card).
 * Tested in tests/vorschlag-tag.test.js.
 *
 * The ranking (most personal first): a dream that fits today, a dream that fits tomorrow, the dream of the week (a dated one from 14 days before, one
 * without a date while its dry window has begun or begins tomorrow), new municipalities (only on a dry day, before the evening, with time free).
 * The week's best day for a longer ride stays with the line «Fenster der Woche» (it is about WHEN; this card is about WHERE TO): the two never say the same thing.
 */

/** A dated dream counts as an idea of the day from this many days before. */
export const DATED_AHEAD = 14;
/** New municipalities need at least this free time (hours) … */
export const MIN_FREE_H = 1.5;
/** … and are offered only before this hour (later the day is over). */
export const LAST_HOUR = 17;
/** The levels of «Für heute» on which the card keeps quiet: a body that asks for rest is not pushed (observation, never a verdict). */
export const QUIET_LEVELS = ['rest', 'easy'];

/**
 * The ideas that fit, best first: [{ kind: 'traum' | 'woche' | 'gemeinde', rank, id, day, title, … }].
 * today, hour: the local day and hour; traum: the kept answer of «Dein Traum passt» ([{ id, title, day, today }], `abenteuer/snapshot.js` lineOf);
 * woche: the pick of `wochentraum()` or null; gemeinde: { left, total } (the kept count of Neuland) or null; dry: today's forecast is dry (true/false/null = unknown);
 * free: { hours } of the longest free time today, null without a calendar copy (unknown), { hours: 0 } for a full day; level: the answer of «Für heute».
 */
export function ideas({ today, hour = 12, traum = [], woche = null, gemeinde = null, dry = null, free = null, level = null } = {}) {
  if (QUIET_LEVELS.includes(level)) return [];
  const out = [];
  for (const x of traum) out.push({ kind: 'traum', rank: x.today ? 1 : 2, id: x.id, day: x.day, title: x.title, today: !!x.today });
  if (woche?.dream && !out.some((o) => o.id === woche.dream.id)) {
    const near = woche.dated ? woche.until <= DATED_AHEAD : !!woche.window && woche.window.from <= shiftOne(today);
    if (near && woche.good !== false) out.push({ kind: 'woche', rank: 3, id: woche.dream.id, day: woche.start, title: woche.dream.title, dated: !!woche.dated, until: woche.until, known: !!woche.known, end: woche.end, night: !!woche.night });
  }
  const timeOk = free == null || free.hours >= MIN_FREE_H;
  if (gemeinde && gemeinde.left > 0 && dry === true && timeOk && hour < LAST_HOUR) out.push({ kind: 'gemeinde', rank: 4, id: 'gemeinden', day: today, title: '', left: gemeinde.left, total: gemeinde.total });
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
