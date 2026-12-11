/**
 * «Zählen?» for Fitbit workouts (Noah 21.11.2026, Klügere Auswertungen K4): the workouts the watch knows (Tennis, Hockey, treadmill …,
 * healthDays.exercises) that have no tick yet. Like Strava in «suggest» mode they are only a suggestion: one tap makes the tick with its
 * minutes (via 'fitbit'), «Do not count» leaves it out for good. Since 30.11.2026 (Noah «1a 2a 3b 4a 5a») a clear workout counts by itself (fitbitauto.js) and
 * only doubts (doubtOf) and older days are asked about. «Walk» stays out by default. A workout is no suggestion when
 * the same activity is already ticked that day, when a Strava activity of that time exists (the same session once), or when a Fitbit tick of
 * the file import is within 2 minutes. Pure; tests/fitbittraining.test.js. The writing is FitbitZaehlen.svelte.
 */
import { knownType, defaultAct, typeLabel, VIA, FITBIT_TYPES } from '../fitbitexport.js';
import { normAct, newEntry, addDays } from '../flow.js';
import { coveredBy, joinPieces } from './dieselbe.js';
import { nameKey } from './similar.js';
import { learnedAct } from './uhrmuster.js';

export const HANDLED_KEY = 'fitbit.ticked';
/** The rules «Always count like this» / stopped types (flow/fitbitauto.js), and the first day the watch counts by itself (Noah 30.11.2026 «1a 2a»). */
export const AUTO_KEY = 'fitbit.auto';
export const AUTO_FROM_KEY = 'fitbit.autoFrom';
/**
 * «Zweifel» (Noah 30.11.2026 «3b», thread «Abhaken auf einen Blick verbessern»): a workout of the watch counts by itself unless it is shorter than
 * DOUBT_SHORT minutes or longer than DOUBT_LONG minutes. Pulse and overlaps are no reason to doubt. Only such workouts are asked about.
 */
export const DOUBT_SHORT = 10;
export const DOUBT_LONG = 180;
/** Whether a suggestion is a doubt: 'short' | 'long' | null. */
export const doubtOf = (s) => (s.min < DOUBT_SHORT ? 'short' : s.min > DOUBT_LONG ? 'long' : null);
/** Types that are not suggested (the person can still make a tick by hand). */
export const EXCLUDED = new Set(['walk']);
/** How far back suggestions go, in days (what the app holds of Fitbit). */
export const WINDOW_DAYS = 90;
/** A workout shorter than this is noise. */
export const MIN_MIN = 5;
/** Minutes of tolerance when a Strava activity and a workout are the same session. */
export const NEAR_MIN = 30;
const MAX_HANDLED = 1000;

/** «HH:MM» → minutes since midnight, or null. */
const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/**
 * «Sport» and «Aerobic Workout» are what the watch writes for a workout it cannot name; with Noah they are his gym (Noah 27.11.2026 «1a»,
 * thread «Fehlende Gym-Einheiten»: nine such workouts since 10.11. were thrown away without a word). They are suggested for «Gym»
 * like the other types, never counted by themselves, and «Do not count» still leaves one out.
 */
export const GENERIC = new Set(['sport', 'aerobic']);

/**
 * The app activity of a workout type: the default one (fitbitexport.js defaultAct; the generic types go to «Gym»); when the person has the
 * same sport twice (Gym and an own «Gym»), the one that is really used wins (most ticks), and a paused one gives way to an active twin.
 * live: normalised flowActs; log: flowLog. → an activity id or null.
 */
export function actFor(key, live = [], log = []) {
  const id = defaultAct(key, live) ?? (GENERIC.has(key) ? defaultAct('weights', live) : null);
  if (!id) return null;
  const me = live.find((a) => a.id === id);
  const nm = nameKey(me?.nameDe || me?.name);
  if (!nm) return id;
  const twins = live.filter((a) => nameKey(a.nameDe || a.name) === nm && (a.id === id || !a.paused));
  if (twins.length < 2) return id;
  const used = (a) => log.reduce((n, e) => n + (e.actId === a.id ? 1 : 0), 0);
  const active = twins.filter((a) => !a.paused);
  const pool = (active.length ? active : twins).sort((a, b) => (a.id === id ? -1 : b.id === id ? 1 : 0));
  return pool.reduce((best, a) => (used(a) > used(best) ? a : best), pool[0]).id;
}

/** The id of the tick a workout makes: day and start, so the same workout is never ticked twice. */
export const idOf = (day, ex) => `fl-fbl-${day}-${String(ex?.start ?? '').replace(':', '') || 'x'}`;

// Tempo (29.11.2026): built once; a new Intl.DateTimeFormat for every workout cost about 0.3 s at the start of Heute on the phone
let zurichFmt;
/** The moment of a local day and clock time in Europe/Zurich, as an ISO string (UTC). */
export function zurichAt(day, hhmm) {
  const [y, mo, d] = day.split('-').map(Number);
  const mins = toMin(hhmm) ?? 12 * 60;
  const wall = Date.UTC(y, mo - 1, d, Math.floor(mins / 60), mins % 60);
  const fmt = (zurichFmt ??= new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }));
  const localAsUtc = (ms) => {
    const p = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
    return Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), Number(p.hour), Number(p.minute));
  };
  let t = wall - (localAsUtc(wall) - wall);
  t = wall - (localAsUtc(t) - t);
  return new Date(t).toISOString();
}

/** The known Fitbit type of a workout: by its name, else by its type words («ICE_HOCKEY»). null when unknown. */
export function typeOf(ex) {
  const k = knownType({ name: ex?.name }) ?? knownType({ name: String(ex?.type ?? '').replace(/_/g, ' ') });
  // «Bike» without a distance (Zwift, spinning on a roller; Noah 01.12.2026 «zwift und spinning aus health sollen beide zu indoor-velo», «a»): a ride indoors.
  // A ride with a distance stays «Bike» (outdoors); «Outdoor bike» is never changed.
  return k?.key === 'bike' && !(Math.round(Number(ex?.km) * 10) > 0) ? INDOOR_BIKE : k;
}
const INDOOR_BIKE = FITBIT_TYPES.find((x) => x.key === 'indoorbike');

/**
 * health: healthDays rows [{ date, exercises }]; acts: flowActs; log: flowLog; activities: db.activities (Strava); handled: ids done.
 * → [{ id, day, start, end?, min, name, key, label, actId, hr?, kcal?, steps?, km? }] newest first (the details are what the watch wrote, for the open row of «Count?»).
 */
export function suggestions({ health = [], acts = [], log = [], activities = [], handled = [], today }) {
  const from = addDays(today, -WINDOW_DAYS);
  const live = acts.map(normAct);
  const paused = new Set(live.filter((a) => a.paused).map((a) => a.id));
  const done = new Set(handled.map(String));
  const logIds = new Set(log.map((e) => e.id));
  const own = new Set(log.filter((e) => e.via !== 'trip').map((e) => `${e.actId}|${e.day}`));
  const validActs = new Set(live.filter((a) => !a.paused).map((a) => a.id));
  const fb = log.filter((e) => e.via === VIA).map((e) => Date.parse(e.at)).filter(Number.isFinite);
  const genericLabels = new Set([...GENERIC].map((g) => typeLabel(g).text.replace(/\|[a-z]+$/, '').toLowerCase()));
  const out = [];
  for (const row of health) {
    const day = row?.date;
    if (!day || day > today || day < from) continue;
    for (const ex of joinPieces(row.exercises ?? [])) {
      if (!(Number(ex?.min) >= MIN_MIN) || !ex.start) continue;
      const k = typeOf(ex);
      if (!k || EXCLUDED.has(k.key)) continue;
      let actId = actFor(k.key, live, log);
      // «Muster lernen» (Noah 07.12.2026, 4.2): a workout the watch cannot name goes to the sport the person usually counts it for at this weekday and hour
      let muster = null;
      if (GENERIC.has(k.key)) {
        const m = learnedAct({ day, start: ex.start, min: ex.min }, log, { labels: genericLabels, viaKey: VIA, valid: validActs });
        if (m) (actId = m.actId), (muster = { n: m.n, of: m.of });
      }
      if (!actId || paused.has(actId)) continue;
      const id = idOf(day, ex);
      if (done.has(id) || logIds.has(id)) continue;
      if (own.has(`${actId}|${day}`)) continue;
      const at = Date.parse(zurichAt(day, ex.start));
      if (fb.some((t) => Math.abs(t - at) <= 2 * 60000)) continue;
      // the same session as a Strava activity (Garmin via Strava wins): one rule for all cards, dieselbe.js
      if (coveredBy(day, ex, activities)) continue;
      out.push({ id, day, start: ex.start, min: Math.round(ex.min), name: ex.name || typeLabel(k.key).text, ...(ex.type ? { type: ex.type } : {}), key: k.key, label: typeLabel(k.key).text, actId, ...(Number.isFinite(ex.hr) ? { hr: ex.hr } : {}), ...(ex.end ? { end: ex.end } : {}), ...(Number.isFinite(ex.kcal) ? { kcal: ex.kcal } : {}), ...(Number.isFinite(ex.steps) ? { steps: ex.steps } : {}), ...(Number.isFinite(ex.km) ? { km: ex.km } : {}), ...(muster ? { muster } : {}) });
    }
  }
  return out.sort((a, b) => b.day.localeCompare(a.day) || b.start.localeCompare(a.start));
}

/** The flowLog entry of one suggestion: the minutes of the workout, source 'fitbit' (never estimated). */
export function entryOf(s, act) {
  const e = newEntry(act, { day: s.day, at: zurichAt(s.day, s.start), n: 1, min: s.min, via: VIA });
  return { ...e, id: s.id, fbType: String(s.label).replace(/\|[a-z]+$/, '') };
}

/** The handled ids with some added (newest last, capped), or without some. */
export const withHandled = (list = [], ids = []) => [...new Set([...list.map(String), ...ids.map(String)])].slice(-MAX_HANDLED);
export const withoutHandled = (list = [], ids = []) => list.map(String).filter((x) => !ids.map(String).includes(x));

/**
 * «Dauer von der Uhr übernehmen» (Noah 22.11.2026 «3», Schritt G): for ticks without minutes, the minutes of the watch workout of the same
 * sport on the same day, offered as a tip (never written silently). Only a day with exactly one such workout gives a tip (two are
 * ambiguous); a workout shorter than MIN_MIN is noise.
 * rows: [{ id, day, actId }] (the rows of «Dauer nachtragen»); health: healthDays; acts: flowActs.
 * → Map id → { min, name } (name: the workout as the watch calls it)
 */
export function watchMinutesFor({ rows = [], health = [], acts = [], log = [] } = {}) {
  const live = acts.map(normAct);
  const byDay = new Map(health.map((h) => [h?.date, h?.exercises ?? []]));
  const out = new Map();
  for (const r of rows) {
    const same = (byDay.get(r.day) ?? []).filter((ex) => {
      const k = typeOf(ex);
      return k && !EXCLUDED.has(k.key) && Number(ex?.min) >= MIN_MIN && actFor(k.key, live, log) === r.actId;
    });
    if (same.length === 1) out.set(r.id, { min: Math.round(Number(same[0].min)), name: String(same[0].name ?? '') });
  }
  return out;
}

/** The suggestions grouped by activity: [{ actId, label, rows, min }] most first. */
export function grouped(list = []) {
  const m = new Map();
  for (const s of list) {
    const g = m.get(s.actId) ?? { actId: s.actId, label: s.label, rows: [], min: 0 };
    g.rows.push(s);
    g.min += s.min;
    m.set(s.actId, g);
  }
  return [...m.values()].sort((a, b) => b.rows.length - a.rows.length || a.actId.localeCompare(b.actId));
}
