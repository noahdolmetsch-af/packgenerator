/**
 * «Wie war's?» (leicht / gut / hart) als Muster (Noah «2a» 08.12.2026, Paket «Antworten überall nutzen»): one sentence for «Was die App über dich weiss»,
 * with «Stimmt» / «Stimmt nicht»: did your rides feel harder after shorter nights? Pure: the page hands in the day table (messwerte.js) and the
 * translator. Observation only, never a cause, and no suggestion («kein locker-Vorschlag», Noah «3b»). A sentence needs 5 rides on each side.
 */
import { feelOf } from '../training.js';
import { addDays } from '../flow.js';

/** At least this many rides after short and after long nights before the sentence is told. */
export const MIN_RIDES = 5;
/** The two groups must lie at least this far apart (felt effort 1–10). */
export const MIN_GAP = 0.8;
/** The look back in days. */
export const LOOK_DAYS = 365;

/**
 * The rides with an answer: [{ day, feel, sleep }] — feel: the mean felt effort of the bike rides of that day (answers leicht 2, gut 5, hart 8 or a number),
 * sleep: the minutes the watch measured for the night before that day (the watch dates a night by the day you wake up).
 * table: Map day → { sleep, acts }. watch: Map day → number[], the answers to the bike workouts of the watch (healthfeel.js fitFeelByDay): they count like
 * the Strava rides (Noah «4a» 23.12.2026: every answer counts the same, wherever the workout was recorded).
 */
export function rideDays(table, today, watch = new Map()) {
  const from = addDays(today, -(LOOK_DAYS - 1));
  const out = [];
  for (const [day, row] of table ?? []) {
    if (day < from || day > today) continue;
    const v = [...(row?.acts ?? []).filter((a) => a?.kind === 'bike').map(feelOf), ...(watch.get(day) ?? [])].filter((x) => x != null);
    if (!v.length || !Number.isFinite(row?.sleep) || row.sleep <= 0) continue;
    out.push({ day, feel: v.reduce((a, b) => a + b, 0) / v.length, sleep: row.sleep });
  }
  return out;
}

const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
const r1 = (x) => Math.round(x * 10) / 10;

/**
 * Rides after shorter nights against rides after longer nights; the cut is the MIDDLE of your own nights before rides.
 * → { state: 'few' | 'close' | 'harder' | 'easier', cut (hours), short: { mean, n }, long: { mean, n } }
 */
export function sleepPattern(list = []) {
  const empty = { mean: null, n: 0 };
  if (list.length < MIN_RIDES * 2) return { state: 'few', cut: null, short: empty, long: empty };
  const s = list.map((x) => x.sleep).sort((a, b) => a - b);
  const cut = s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  const short = list.filter((x) => x.sleep < cut);
  const long = list.filter((x) => x.sleep >= cut);
  const out = { cut: Math.round((cut / 60) * 10) / 10, short: { mean: short.length ? r1(mean(short.map((x) => x.feel))) : null, n: short.length }, long: { mean: long.length ? r1(mean(long.map((x) => x.feel))) : null, n: long.length } };
  if (short.length < MIN_RIDES || long.length < MIN_RIDES) return { state: 'few', ...out };
  const gap = out.short.mean - out.long.mean;
  return { state: gap >= MIN_GAP ? 'harder' : gap <= -MIN_GAP ? 'easier' : 'close', ...out };
}

/**
 * The line for «Was die App über dich weiss» (group 'fahrten'), or [] while there is nothing to say.
 * t: the translator; hm: formats hours (7.2 → «7,2»).
 */
export function fahrtenLines(list, t, hm = (x) => String(x)) {
  const p = sleepPattern(list);
  if (p.state === 'few') return [];
  const a = { cut: hm(p.cut), a: hm(p.short.mean), b: hm(p.long.mean) };
  const text = p.state === 'harder'
    ? t('After nights shorter than {cut} h your rides felt harder: {a} against {b} on a scale of 1–10.', a)
    : p.state === 'easier'
      ? t('After nights shorter than {cut} h your rides felt easier: {a} against {b} on a scale of 1–10.', a)
      : t('Your rides feel about the same after shorter and longer nights: {a} and {b} on a scale of 1–10.', a);
  return [{ id: 'fahrten.schlaf', group: 'fahrten', text, source: t('From {n} rides that you answered with «light», «good» or «hard» and the night of the watch before. Only what goes together, never a cause.', { n: p.short.n + p.long.n }) }];
}
