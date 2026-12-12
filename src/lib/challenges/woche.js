/**
 * «Wochen-Challenges» (Noah «13» «15» 09.12.2026): «Frühaufsteher» (five trainings before 8 in one week) and «Zone-2-Woche» (X minutes easy in one
 * week, counted only while the hard minutes stay small). A week is Monday to Sunday. Pure rules, tested in tests/challenge-woche.test.js; the page reads the
 * week's units from the shared week calculation (weekcalc.js) and the zones from the shared week zones (weekmore.js zonesWeek → flow/pulszahlen.js), never
 * from the raw rows. Only where the watch or Strava gives a real start time or a pulse curve: a tick without a time is never «early», a training without a
 * pulse curve adds no zone minutes (nothing is guessed). Observation and a goal you set yourself: a week that falls short is just a week, never a failure.
 */
import { zurichHour } from '../flowms.js';
import { mondayOf, shiftDay } from '../training.js';
import { zonesWeek } from '../weekmore.js';

export const WOCHE_KEY = 'challenges.woche';
export const EARLY_HOUR = 8;
export const KINDS = {
  early: { goal: 5, min: 1, max: 14 },
  zone2: { goal: 120, min: 30, max: 1200, hardMax: 20 },
};
export const MAX_WEEKS_BACK = 12;
const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(n) || lo)));

/** The stored week challenges made safe. */
export function wocheOf(value) {
  return (Array.isArray(value) ? value : [])
    .filter((c) => c && c.id && KINDS[c.kind] && isDay(c.from))
    .map((c) => ({ id: String(c.id), kind: c.kind, goal: clamp(c.goal ?? KINDS[c.kind].goal, KINDS[c.kind].min, KINDS[c.kind].max), from: c.from, stopped: !!c.stopped, ...(c.kind === 'zone2' ? { hardMax: clamp(c.hardMax ?? KINDS.zone2.hardMax, 0, 600) } : {}) }));
}
/** A new week challenge, from this week's Monday on. */
export const newWoche = ({ kind, goal, today, id = `cw-${today}-${Math.random().toString(36).slice(2, 7)}` }) =>
  wocheOf([{ id, kind, goal: goal ?? KINDS[kind]?.goal, from: today, stopped: false, ...(kind === 'zone2' ? { hardMax: KINDS.zone2.hardMax } : {}) }])[0] ?? null;

/** The trainings of a week that started before 8 (real start times only; a unit with no known time sits at midday and never counts). */
export const earlyUnits = (sessions = [], monday, upto = shiftDay(monday, 6)) =>
  sessions.filter((u) => u?.at && u.day >= monday && u.day <= upto && (zurichHour(u.at) ?? 24) < EARLY_HOUR);

/**
 * One week of one challenge.
 * src: { sessions (weekcalc items.sessions of that week, with `at`), acts (the Strava activities), bounds (the zones in use) }
 * → { have, goal, reached, blocked?, hard? }: for zone2 `have` are the minutes in zone 2, `hard` the minutes in zones 4 and 5, `blocked` is true when the
 *   minutes are there but the hard minutes are over the limit (the week does not count, and the line says why).
 */
export function weekStand(c, src, monday, upto = shiftDay(monday, 6)) {
  if (c.kind === 'early') {
    const have = earlyUnits(src.sessions, monday, upto).length;
    return { have, goal: c.goal, reached: have >= c.goal };
  }
  const zw = src.bounds ? zonesWeek(src.acts ?? [], monday, upto, src.bounds) : null;
  const have = zw?.z?.z2.min ?? 0;
  const hard = (zw?.z?.min[3] ?? 0) + (zw?.z?.min[4] ?? 0);
  const enough = have >= c.goal;
  const blocked = enough && hard > (c.hardMax ?? KINDS.zone2.hardMax);
  return { have, goal: c.goal, hard, blocked, reached: enough && !blocked };
}

/**
 * The state of a running challenge: this week and the weeks reached since it started (at most the last 12 weeks).
 * weekSrc(monday, upto): the source of that week, as above. → { now: weekStand, weeks (reached), of (weeks looked at) }
 */
export function stand(c, weekSrc, today) {
  const thisMonday = mondayOf(today);
  const first = mondayOf(c.from);
  const now = weekStand(c, weekSrc(thisMonday, shiftDay(thisMonday, 6)), thisMonday);
  let weeks = now.reached ? 1 : 0;
  let of = 1;
  for (let m = shiftDay(thisMonday, -7); m >= first && of < MAX_WEEKS_BACK; m = shiftDay(m, -7), of++) {
    if (weekStand(c, weekSrc(m, shiftDay(m, 6)), m).reached) weeks++;
  }
  return { now, weeks, of };
}
