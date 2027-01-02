/**
 * «Erkenntniskarten» (P1 aus Noahs Entwurf «Auswerten Soll-Ist», Noah «3b» 16.12.2026, `docs/decisions/auswerten-erkenntniskarten.md`):
 * every statement of Auswerten that compares (Deine Fragen on Stand, the week sentence on Wochenblick, the patterns on Verlauf,
 * Zusammenhänge on Gut tut) carries the same proof: how sure (the one scale of the app: 'sure' | 'trend' | 'few', the word of
 * `flow/form/Sicherheit.svelte`) and how many days, nights or weeks stand behind it, against what. Pure: numbers in, a level and the
 * key and vars of one English sentence out (the component puts it through t()).
 */

/** The one rule for «how sure»: under `min` too little, from `sure` clear, in between a tendency. */
export function levelOf(n, { min, sure }) {
  if (!Number.isFinite(n) || n < min) return 'few';
  return n >= sure ? 'sure' : 'trend';
}

/** The days on each side a comparison needs: from 5 a tendency, from 30 clear (both sides). */
export const SIDE = { min: 5, sure: 30 };
/** Nights per group on Verlauf: from 15 (MIN_NIGHTS of auswerten/muster.js) a tendency, from 45 clear. */
export const NIGHTS = { min: 15, sure: 45 };
/** Earlier weeks behind the week sentence: from 8 (BAND_MIN) a tendency, from 26 clear. */
export const WEEKS = { min: 8, sure: 26 };
/** Days behind a usual range: from 30 (MIN of auswerten/normal.js) a tendency, from 180 clear. */
export const RANGE = { min: 30, sure: 180 };

/**
 * The proof of one question of «Deine Fragen» (fragen/fragen.js `answerOf`): { level, key, vars } or null (a question that compares
 * nothing, like the care of the bikes).
 */
export function questionBeleg(qkey, a) {
  if (!a) return null;
  switch (qkey) {
    case 'koerper':
      return { level: levelOf(a.n, RANGE), key: 'from {n} days in 12 months|beleg', vars: { n: a.n ?? 0 } };
    case 'tempo':
      return { level: levelOf(Math.min(a.nNow ?? 0, a.nPrev ?? 0), SIDE), key: '{a} days with a ride against {b} in the 90 days before|beleg', vars: { a: a.nNow ?? 0, b: a.nPrev ?? 0 } };
    case 'zusammen':
      return { level: levelOf(Math.min(a.nAfter ?? 0, a.nOther ?? 0), SIDE), key: '{a} nights after a ride against {b} after other days (120 days)|beleg', vars: { a: a.nAfter ?? 0, b: a.nOther ?? 0 } };
    case 'jahr':
      return { level: levelOf(Math.min(a.nNow ?? 0, a.nPrev ?? 0), SIDE), key: '{a} days with a ride this year against {b} last year up to the same day|beleg', vars: { a: a.nNow ?? 0, b: a.nPrev ?? 0 } };
    case 'tour':
      // one tour is one case: never more than a tendency
      if (a.state !== 'ok') return { level: 'few', key: 'one tour, too few days after it yet|beleg', vars: {} };
      return { level: 'trend', key: 'one tour: {before} days before against {after} days after|beleg', vars: { before: a.days ?? 7, after: a.afterDays ?? 0 } };
    default:
      return null;
  }
}

/**
 * The finding of one pattern of Verlauf (bedtime or ride groups of auswerten/muster.js, the rows the page already shows with `ok`):
 * the group with the highest and the lowest HRV among the groups with enough nights, and how sure: { level, hi, lo } or null when
 * fewer than two groups have enough nights. hi / lo: the rows themselves (the page names them).
 */
export function patternOf(rows = []) {
  const ok = rows.filter((g) => g.ok && Number.isFinite(g.hrv));
  if (ok.length < 2) return null;
  const hi = ok.reduce((a, b) => (b.hrv > a.hrv ? b : a));
  const lo = ok.reduce((a, b) => (b.hrv < a.hrv ? b : a));
  if (hi === lo || hi.hrv === lo.hrv) return null;
  return { level: levelOf(Math.min(hi.n, lo.n), NIGHTS), hi, lo };
}

/** The proof of the week sentence: { level, key, vars } from the bands of weekband.js (null: no band, no comparison). */
export function weekBeleg(bands) {
  if (!bands?.weeks) return null;
  return { level: levelOf(bands.weeks, WEEKS), key: 'against {n} earlier weeks, the same days|beleg', vars: { n: bands.weeks } };
}

/**
 * The proof of a line of «Was mir gut tut» (Impeccable Auswerten 01.01.2027, F12): the days on each side, with it and without it;
 * under 5 days on a side the level is «few», so the line says «Zu wenig Daten» next to its numbers. `both`: the words of the two groups
 * ('with both together' against 'with one or none'), else 'with it' against 'without it'.
 */
export function wohlBeleg(withN, withoutN, both = false) {
  const a = Number(withN) || 0;
  const b = Number(withoutN) || 0;
  return { level: levelOf(Math.min(a, b), SIDE), key: both ? '{a} days with both against {b} days with one or none|beleg' : '{a} days with it against {b} days without it|beleg', vars: { a, b } };
}

/**
 * The proof of one pair of Zusammenhänge (erkenntnisse.js `look`): the two groups behind it, { key, vars: { hi, lo, cut } } or null.
 * The page puts the words of the cut into `x` («more than 7 h of sleep», `xText`).
 */
export function pairBeleg(x) {
  if (!x?.hi || !x?.lo) return null;
  return { key: '{hi} days with «{x}», {lo} days without|beleg', vars: { hi: x.hi.n, lo: x.lo.n, cut: x.cut } };
}
