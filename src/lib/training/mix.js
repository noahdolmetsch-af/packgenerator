/**
 * «Mein Mix» (Noah 13.12.2026 «1-5a», Frage 2a, Thread «Trainingswoche jede Woche leicht anpassen»): how the hours of a week are shared
 * between the kinds of sport, and the two limits the person sets: the bike at most `bikeMax` % of the week, strength at least `kraftMin` %.
 * Pure: no clock, no database, no texts. The minutes by group come from the one week calculation (wochenzahlen.js `planWeekNumbers`, `groups`),
 * the page adds the ticked TrainingPeaks workouts that are not in the plan yet. The app only SAYS where a limit is passed; it never decides.
 * The setting is `training.mix` ({ bikeMax, kraftMin } in %, whole numbers); without it the start values apply.
 */
export const MIX_KEY = 'training.mix';
export const MIX_START = { bikeMax: 40, kraftMin: 15 };
export const BIKE_RANGE = { min: 20, max: 80, step: 5 };
export const KRAFT_RANGE = { min: 0, max: 40, step: 5 };

/** The groups of the bar, in the order they are drawn. */
export const GROUPS = ['bike', 'kraft', 'game', 'run', 'calm', 'other'];

/** The group of a unit of the weekly plan (wochenplan.js TYPES). 'rest' holds no hours and is not asked. */
const UNIT_GROUP = { bikeOut: 'bike', bikeIn: 'bike', tp: 'bike', gym: 'kraft', hockey: 'game', tennis: 'game', team: 'game', runOut: 'run', runIn: 'run', yoga: 'calm', sauna: 'calm', mini: 'other' };
export const groupOfUnit = (type) => UNIT_GROUP[type] ?? 'other';

const STRENGTH_RE = /kraft|strength|gym|hantel|stemm/i;
const GAME_RE = /tennis|hockey|squash|badminton|fussball|football|soccer|volley|basket|match|spiel/i;
const CALM_RE = /yoga|sauna|stretch|dehn|meditation|spazier|walk/i;
/** The group of a session of the plan ({ kind, name }): the kind says bike or run; the other sports are only known by their name. */
export function groupOfSession(s) {
  if (s?.kind === 'bike') return 'bike';
  if (s?.kind === 'run') return 'run';
  const name = String(s?.name ?? '');
  if (STRENGTH_RE.test(name)) return 'kraft';
  if (GAME_RE.test(name)) return 'game';
  if (CALM_RE.test(name)) return 'calm';
  return 'other';
}

const whole = (v, r, fallback) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= r.min && n <= r.max ? n : fallback;
};

/** The stored setting → { bikeMax, kraftMin, own } (own: the person has set it; false = the start values). */
export function mixOf(raw) {
  const own = raw != null && typeof raw === 'object';
  return {
    bikeMax: whole(raw?.bikeMax, BIKE_RANGE, MIX_START.bikeMax),
    kraftMin: whole(raw?.kraftMin, KRAFT_RANGE, MIX_START.kraftMin),
    own,
  };
}

/** The minutes by group of a list of { group, mins } → { total, mins: { group: n } }. */
export function sumGroups(items = []) {
  const mins = Object.fromEntries(GROUPS.map((g) => [g, 0]));
  let total = 0;
  for (const x of items) {
    const m = Number(x?.mins) || 0;
    if (m <= 0) continue;
    mins[GROUPS.includes(x.group) ? x.group : 'other'] += m;
    total += m;
  }
  return { total, mins };
}

/** The share of every group in % (whole numbers, 0 without hours). */
export function sharesOf({ total, mins }) {
  return Object.fromEntries(GROUPS.map((g) => [g, total > 0 ? Math.round((mins[g] / total) * 100) : 0]));
}

/** Below this many minutes a week says nothing about its mix (a single short unit would be «100 % bike»). */
export const MIN_WEEK = 120;

/**
 * Where a limit is passed. → [{ key: 'bike' | 'kraft', pct, limit }] (empty when the week is too small to say, or all fine).
 * `mins` of the week as sumGroups gives it.
 */
export function mixChecks(sum, mix) {
  if (!sum || sum.total < MIN_WEEK) return [];
  const sh = sharesOf(sum);
  const out = [];
  if (sh.bike > mix.bikeMax) out.push({ key: 'bike', pct: sh.bike, limit: mix.bikeMax });
  if (sh.kraft < mix.kraftMin) out.push({ key: 'kraft', pct: sh.kraft, limit: mix.kraftMin });
  return out;
}

/** The setting to store after the person moved a limit by one step (clamped). */
export function stepMix(mix, key, dir) {
  const r = key === 'bikeMax' ? BIKE_RANGE : KRAFT_RANGE;
  const next = Math.min(r.max, Math.max(r.min, mix[key] + dir * r.step));
  return { bikeMax: mix.bikeMax, kraftMin: mix.kraftMin, [key]: next };
}
