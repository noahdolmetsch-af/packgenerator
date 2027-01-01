/**
 * «Training» (mockups TR1–TR4, Noah 13.10.2026 «1-5a», «tr1-4 ok»): every Strava activity with its
 * time in the heart rate zones. Pure rules; the page is pages/flow/Training.svelte, one activity
 * pages/flow/TrainingAct.svelte, the tile on Today lib/strava/StravaTile.svelte.
 *
 * - Every activity from Strava is kept (db.activities); only rides count for the bikes (kmBook) (2a).
 * - The zones come from Strava and can be changed (3a): four bounds, a beat below the first is Z1,
 *   from the fourth on Z5. The server sends the heart rate as seconds per beat (hist), so a changed
 *   zone needs no new call.
 * - Health data: observation only, never a rating.
 */
import { fixedFtp } from './strava/ftpstate.js';
import { shiftDays } from './daymath.js';
export const ZONES_KEY = 'strava.zones'; // Strava's zones, as fetched: { hr: [{ min, max }], at }
export const OWN_ZONES_KEY = 'training.zones'; // Noah's own bounds: { own: [b1, b2, b3, b4] } or null
export const ZONE_NAMES = ['Recovery|zone', 'Endurance|zone', 'Tempo|zone', 'Threshold|zone', 'Maximum|zone'];
/** Without zones from Strava or own ones: 60/70/80/90 % of a maximum heart rate of 190. */
export const DEFAULT_MAX = 190;
export const DEFAULT_BOUNDS = [0.6, 0.7, 0.8, 0.9].map((p) => Math.round(DEFAULT_MAX * p));
/** Details (heart rate, kcal) fetched by themselves per fetch: the newest, within these days. */
export const DETAIL_MAX = 8;
export const DETAIL_DAYS = 90;

const KINDS = [
  ['bike', /(Ride|Velomobile|Handcycle)$/],
  ['run', /Run$/],
  ['hike', /^(Hike|Walk)$/],
];
/** bike, run, hike or other (the filter chips and the icon). */
export const kindOf = (type) => KINDS.find(([, re]) => re.test(String(type ?? '')))?.[0] ?? 'other';
export const KIND_NAMES = { bike: 'Bike|kind', run: 'Run|kind', hike: 'Hike|kind', other: 'Other|kind' };
/** The words for Strava's sport types the app knows; any other one shows as «Other». */
export const TYPE_NAMES = {
  Ride: 'Ride', GravelRide: 'Gravel ride', MountainBikeRide: 'Mountain bike ride', EBikeRide: 'E-bike ride', EMountainBikeRide: 'E-mountain bike ride', VirtualRide: 'Indoor ride',
  Run: 'Run|kind', TrailRun: 'Trail run', VirtualRun: 'Indoor run', Hike: 'Hike|kind', Walk: 'Walk',
  Swim: 'Swim', Workout: 'Workout', WeightTraining: 'Strength training', Yoga: 'Yoga', AlpineSki: 'Skiing', BackcountrySki: 'Ski touring', NordicSki: 'Cross-country skiing',
  Snowshoe: 'Snowshoeing', RockClimbing: 'Climbing', Rowing: 'Rowing', Kayaking: 'Kayaking', StandUpPaddling: 'Stand-up paddling', Tennis: 'Tennis', Elliptical: 'Cross trainer',
};
export const typeKey = (type) => TYPE_NAMES[type] ?? 'Other|kind';

/** One Strava activity (as api/strava.js trimActivity sends it) as the app keeps it. */
export function actRecord(a) {
  const local = typeof a.startLocal === 'string' ? a.startLocal : null;
  const start = typeof a.start === 'string' ? a.start : null;
  const day = local ? local.slice(0, 10) : start ? new Date(start).toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' }) : '';
  const time = local ? local.slice(11, 16) : start ? new Date(start).toLocaleTimeString('de-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' }) : '';
  const fin = (v) => (Number.isFinite(v) ? v : null);
  return {
    id: String(a.id),
    day,
    time,
    start,
    name: a.name ?? '',
    type: a.type ?? '',
    kind: kindOf(a.type),
    km: fin(a.km) ?? 0,
    hm: fin(a.hm),
    movingS: fin(a.movingS) ?? 0,
    elapsedS: fin(a.elapsedS),
    gearId: a.gearId ?? null,
    hrAvg: fin(a.hrAvg),
    hrMax: fin(a.hrMax),
    commute: !!a.commute,
    trainer: !!a.trainer,
    wAvg: fin(a.wAvg),
    wMax: fin(a.wMax),
    wDevice: !!a.wDevice,
    spdAvg: fin(a.spdAvg),
    spdMax: fin(a.spdMax),
    cad: fin(a.cad),
    tempAvg: fin(a.tempAvg),
    wNorm: fin(a.wNorm),
    kj: fin(a.kj),
    effort: fin(a.effort),
    // Paket S «Reise-Spur»: Strava's route line (encoded polyline) for the tour map; null when Strava sent none
    line: typeof a.line === 'string' && a.line ? a.line : null,
    // «Strava-Fahrt vollständig» (19.10.2026 «2a»)
    workout: typeof a.workout === 'string' ? a.workout : null,
    prs: fin(a.prs) ?? 0,
    achv: fin(a.achv) ?? 0,
    elevHigh: fin(a.elevHigh),
    elevLow: fin(a.elevLow),
    device: typeof a.device === 'string' ? a.device : '',
  };
}
/** What the app adds to an activity and keeps when it is fetched again. */
export const KEEP = ['kcal', 'hist', 'curve', 'w20', 'pHist', 'pCurve', 'pauses', 'segs', 'best', 'desc', 'detail', 'note', 'cHist', 'secs5', 'prof', 'hw', 'halves', 'climbs', 'dv', 'laps', 'splits', 'rpe', 'feel', 'feelWord', 'feelSkip', 'joy', 'tempMin', 'tempMax', 'steep', 'noDetail', 'own', 'hidden', 'notDone', 'weather', 'wxRide', 'hCurve', 'dprof', 'sprof', 'ser', 'p25', 'npS', 'wStrava', 'cadMax', 'photos', 'cut', 'noCut'];
/**
 * The kind of detail kept: 2 = with cadence, 5 km rows, course, heart rate by power, halves and climbs (TR5b–TR7f);
 * 3 = with laps, splits per km, «How hard?», temperature low/high and the steepest bit (19.10.2026 «2a»).
 * 4 = with the best 2 and 10 minutes of power, the heart rate curve, the course by distance and the speed over
 *     time (Tour-Auswertung, 20.10.2026 «3a und b» and «1:1 wie komoot»).
 * 5 = with the NP from the watts stream (npS, Strava check 21.10.2026: Strava's weighted average was far lower).
 * 6 = the pauses of 5 minutes and more, segments and climbs with their km and clock time, and the photos
 *     (Zeitleiste from Strava, 21.10.2026 «1 a und b»).
 * Older ones are fetched once more, a few per fetch. The server says which kind it sent (dv), so an older
 * server's answer is fetched again later.
 */
export const DETAIL_V = 7;
/**
 * 7 = the zones count only the moving seconds (Noah «alle befunde lösen» 29.12.2026, Fund 7 der Strava-Fahrten): before, a ride the device
 * kept recording through a stop (a ski tour's break) had zone minutes longer than its moving time. Only those rides are fetched again
 * (zones longer than the moving time by a tenth and two minutes); every other kind 6 stays as it is, so nothing is fetched in bulk.
 */
export const zonesTooLong = (a) => {
  const h = a?.hist;
  if (!h || !(a.movingS > 0)) return false;
  const sum = Object.values(h).reduce((s, x) => s + (Number(x) || 0), 0);
  return sum > a.movingS * 1.1 + 120;
};
/** Has this activity the details of the current kind? */
export const hasDetail = (a) => !!a?.detail && ((a.dv ?? 1) >= DETAIL_V || ((a.dv ?? 1) >= 6 && !zonesTooLong(a)));

/** Newest first. */
export const byNewest = (a, b) => `${b.day} ${b.time}`.localeCompare(`${a.day} ${a.time}`);

/**
 * The activities whose details are worth fetching now, at most `max`: first the recent ones (within `days`)
 * with heart rate or a power meter, newest first; then (Noah 19.10.2026 «4a»: older rides too, slowly in the
 * background) every other one with a distance or heart rate, newest first. So after some fetches every
 * ride has its zones, climbs, laps and splits, within Strava's limit.
 */
export function needDetail(acts, today, { max = DETAIL_MAX, days = DETAIL_DAYS } = {}) {
  const from = shiftDay(today, -days);
  const open = acts.filter((a) => !hasDetail(a) && !a.noDetail);
  const recent = open.filter((a) => (a.hrAvg != null || a.wDevice) && a.day >= from).sort(byNewest);
  const ids = new Set(recent.map((a) => a.id));
  const older = open.filter((a) => !ids.has(a.id) && (a.km > 0 || a.hrAvg != null)).sort(byNewest);
  return [...recent, ...older].slice(0, max);
}

/** A calendar day ± n days (no clock involved). */
export function shiftDay(day, n) {
  return shiftDays(day, n); // Tempo (29.11.2026): remembered (daymath.js), same result
}

/** Strava's zones as the four bounds (upper ends of Z1–Z4), or null when Strava sent no five zones. */
export function boundsOfStrava(z) {
  const hr = z?.hr;
  if (!Array.isArray(hr) || hr.length !== 5) return null;
  const b = hr.slice(0, 4).map((x) => Number(x.max));
  return validBounds(b) ? b : null;
}
/** Four whole numbers, rising, between 60 and 230. */
export const validBounds = (b) => Array.isArray(b) && b.length === 4 && b.every((x, i) => Number.isInteger(x) && x >= 60 && x <= 230 && (i === 0 || x > b[i - 1]));

/** The older own zones of Rückblick › Tempo (settings 'hrZones': { bounds: top of Z1–Z4 }); read, then replaced by OWN_ZONES_KEY. */
export const LEGACY_ZONES_KEY = 'hrZones';
/**
 * One set of zones for the whole app: Noah's own bounds from Training ({ own: first beat of Z2–Z5 }), else the
 * older ones from Rückblick › Tempo (top of Z1–Z4, so one beat more). → { own } or null.
 */
export function ownOf(own, legacy) {
  if (validBounds(own?.own)) return own;
  const b = Array.isArray(legacy?.bounds) ? legacy.bounds.map((x) => Math.round(Number(x)) + 1) : null;
  return validBounds(b) ? { own: b } : null;
}

/** The zones in use: own (changed), else Strava's, else the standard. → { bounds, source: 'own'|'strava'|'default' } */
export function zonesOf(stravaZones, own) {
  if (validBounds(own?.own)) return { bounds: own.own, source: 'own' };
  const s = boundsOfStrava(stravaZones);
  if (s) return { bounds: s, source: 'strava' };
  return { bounds: DEFAULT_BOUNDS, source: 'default' };
}

/** 0–4: the zone of one beat. */
export const zoneOf = (bpm, bounds) => {
  const i = bounds.findIndex((b) => bpm < b);
  return i < 0 ? 4 : i;
};

/** Seconds in each of the five zones, from the histogram { bpm: seconds }. null without heart rate. */
export function zoneSecs(hist, bounds) {
  if (!hist || typeof hist !== 'object') return null;
  const out = [0, 0, 0, 0, 0];
  // «Tempo» (Noah «1a-5a» 05.12.2026): a plain loop (no list of pairs, no search with a function) for every one of the 1'400 activities
  const last = bounds.length;
  for (const key in hist) {
    const n = Number(hist[key]);
    const bpm = Number(key);
    if (!(bpm > 0 && n > 0)) continue;
    let i = 0;
    while (i < last && bpm >= bounds[i]) i++;
    out[i > 4 ? 4 : i] += n;
  }
  return out.some((s) => s > 0) ? out : null;
}

/** The zone with the most time (0–4), or null. */
export const mainZone = (secs) => (secs ? secs.indexOf(Math.max(...secs)) : null);

/** The beats of one zone as words: { from, to } (to null for Z5, from null for Z1). */
export const zoneRange = (i, bounds) => ({ from: i === 0 ? null : bounds[i - 1], to: i === 4 ? null : bounds[i] - 1 });

/** h:mm, e.g. 1:42 or 0:48. */
export function hmm(s) {
  const m = Math.round((Number(s) || 0) / 60);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
}

/**
 * The pause time of an activity as Strava counts it (Noah 21.10.2026, Strava check): elapsed minus moving time;
 * the stops counted by the app (pauses.secs, only stops of 60 s and more) when one of the two is missing.
 */
export function pauseSecs(a) {
  const el = Number(a?.elapsedS);
  const mv = Number(a?.own?.movingS ?? a?.movingS);
  if (Number.isFinite(el) && Number.isFinite(mv) && el > 0 && mv > 0) return Math.max(0, Math.round(el - mv));
  const s = Number(a?.pauses?.secs);
  return Number.isFinite(s) && s >= 0 ? s : null;
}

/** km/h over the moving time, one decimal; null without both. */
export const speed = (a) => (a.km > 0 && a.movingS > 0 ? Math.round((a.km / (a.movingS / 3600)) * 10) / 10 : null);

/**
 * «Gleiche Strecke»: the activities with the same name and kind and a distance within 10 %, newest
 * first (the activity itself included). fastest: the id with the shortest moving time.
 */
export function sameRoute(acts, act) {
  const name = act.name.trim().toLowerCase();
  if (!name) return { list: [act], fastest: null };
  const list = acts.filter((a) => a.kind === act.kind && a.name.trim().toLowerCase() === name && Math.abs(a.km - act.km) <= Math.max(0.5, act.km * 0.1)).sort(byNewest);
  const timed = list.filter((a) => a.movingS > 0);
  const fastest = list.length > 1 && timed.length ? timed.reduce((b, a) => (a.movingS < b.movingS ? a : b)).id : null;
  return { list, fastest };
}

/** The filter chips: all, then each kind that has activities. → [{ key, n }] */
export function kindCounts(acts) {
  const n = { bike: 0, run: 0, hike: 0, other: 0 };
  for (const a of acts) n[a.kind in n ? a.kind : 'other']++;
  return [{ key: 'all', n: acts.length }, ...Object.entries(n).filter(([, c]) => c).map(([key, c]) => ({ key, n: c }))];
}

/**
 * «Zwift und Indoor sichtbar» (Noah 19.11.2026 «3a»): a ride on the trainer or in a game. Strava's «trainer» flag, the
 * type VirtualRide or «Zwift» in the name (Zwift rides reach Strava with that name). Only rides; a run on the treadmill
 * keeps its own words. The watts, NP, TSS and zones need nothing new: they come with the ride.
 */
export const isIndoorBike = (a) => a?.kind === 'bike' && (!!a.trainer || a.type === 'VirtualRide' || /\bzwift\b/i.test(String(a.name ?? '')));

/** The months with activities, newest first ('2026-10'). */
export const monthsOf = (acts) => [...new Set(acts.map((a) => a.day.slice(0, 7)).filter(Boolean))].sort().reverse();

/** The second line of an activity: the bike (rides) or the kind of sport. */
export function subOf(a, { bikeName = null } = {}) {
  return a.kind === 'bike' && bikeName ? { bike: bikeName } : { type: typeKey(a.type) };
}

/* ---------- TR4: the week plan and the look back (Noah «1-5a» 4a: sessions with duration and zone per day) ---------- */
export const DAYS_KEY = 'training.days'; // { [weekday 0 = Monday]: max minutes, 0 = keep the day free }
/** Day limits as stored: only weekdays 0–6 with minutes 0–600. */
export function cleanDayLimits(v) {
  const out = {};
  if (v && typeof v === 'object') for (const [k, m] of Object.entries(v)) if (/^[0-6]$/.test(k) && Number.isFinite(+m) && +m >= 0 && +m <= 600) out[k] = Math.round(+m);
  return out;
}
export const SPORTGOALS_KEY = 'training.sportgoals'; // { [sport id]: times per week 0–3 }, set in the week suggestion
/** Goals per sport as stored: ids with a whole number 0–3. */
export function cleanSportGoals(v) {
  const out = {};
  if (v && typeof v === 'object') for (const [k, n] of Object.entries(v)) if (k && k.length <= 80 && Number.isInteger(n) && n >= 0 && n <= 3) out[k] = n;
  return out;
}
// «Training verbessern» 7 «Einheiten-Bibliothek»: sessions the user keeps to plan again with one tap
export const LIBRARY_KEY = 'training.library';
/** The library as stored: up to 40 entries { id, name, kind, mins, zone, sport, group, uses }. */
export function cleanLibrary(v) {
  if (!Array.isArray(v)) return [];
  const out = [];
  for (const e of v) {
    const mins = Math.round(Number(e?.mins));
    const zone = Math.round(Number(e?.zone));
    const name = String(e?.name ?? '').trim().slice(0, 60);
    if (!e?.id || !name || !(mins > 0 && mins <= 24 * 60)) continue;
    const uses = Math.round(Number(e?.uses));
    out.push({
      id: String(e.id).slice(0, 40),
      name,
      kind: KIND_KEYS.includes(e.kind) ? e.kind : 'bike',
      mins,
      zone: zone >= 1 && zone <= 5 ? zone : null,
      sport: typeof e.sport === 'string' ? e.sport.slice(0, 60) : '',
      group: String(e?.group ?? '').trim().slice(0, 30),
      uses: uses > 0 ? Math.min(uses, 9999) : 0,
    });
    if (out.length >= 40) break;
  }
  return out;
}
/** The examples the library starts with (names are English sources for t()). */
export const LIBRARY_EXAMPLES = [
  { id: 'ex-easy', name: 'Easy ride', kind: 'bike', mins: 45, zone: 2 },
  { id: 'ex-intervals', name: 'Intervals 4 × 6 min', kind: 'bike', mins: 60, zone: 4 },
  { id: 'ex-long', name: 'Long day, calm', kind: 'bike', mins: 180, zone: 2 },
  { id: 'ex-run', name: 'Easy run', kind: 'run', mins: 40, zone: 2 },
  { id: 'ex-hike', name: 'Day hike', kind: 'hike', mins: 120, zone: 2 },
  { id: 'ex-strength', name: 'Strength, 30 min', kind: 'other', mins: 30, zone: 3 },
];
/** The library to show: never stored (null) starts with the examples; names go through tr. */
export const libraryOf = (v, tr = (x) => x) => (v == null ? cleanLibrary(LIBRARY_EXAMPLES.map((e) => ({ ...e, name: tr(e.name) }))) : cleanLibrary(v));
/** The examples that are not in the list (by id), for «Add the examples again». */
export const missingExamples = (list, tr = (x) => x) => cleanLibrary(LIBRARY_EXAMPLES.filter((e) => !list.some((x) => x.id === e.id)).map((e) => ({ ...e, name: tr(e.name) })));
/** The group names in the order they first appear. */
export const libraryGroups = (list) => [...new Set(list.map((e) => e.group).filter(Boolean))];
/** Most used first (stable: the own order stays among equals). */
export const byUse = (list) => list.map((e, i) => [e, i]).sort((a, b) => b[0].uses - a[0].uses || a[1] - b[1]).map((x) => x[0]);
/** One entry one step up or down among the entries of its own group. */
export function moveInGroup(list, id, dir) {
  const i = list.findIndex((e) => e.id === id);
  if (i < 0) return list;
  const g = list[i].group;
  let j = i + dir;
  while (j >= 0 && j < list.length && list[j].group !== g) j += dir;
  if (j < 0 || j >= list.length) return list;
  const out = [...list];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}
/** A group renamed (an empty or equal name changes nothing). */
export function renameLibraryGroup(list, from, to) {
  const n = String(to ?? '').trim().slice(0, 30);
  if (!n || n === from) return list;
  return list.map((e) => (e.group === from ? { ...e, group: n } : e));
}
/** A group deleted: its entries go to group `to` ('' = no group); nothing is deleted. */
export const deleteLibraryGroup = (list, from, to = '') => list.map((e) => (e.group === from ? { ...e, group: to } : e));
// «Training verbessern» 8: the Monday of the week for which the card «Next week» was put aside with «Not now»
export const NEXTKEEP_KEY = 'training.nextkeep';
// «Training verbessern» 4: the day for which «Heute passt» was answered (Lighter or Keep it)
export const TODAYKEEP_KEY = 'training.todaykeep';
// «Training verbessern» 6: the Monday of the week for which the card «A lighter week would fit» was answered
export const LOADKEEP_KEY = 'training.loadkeep';
export const HABITS_KEY = 'training.habits'; // { drop: { [session name]: times removed }, mins: { [session name]: { n, ratio } } }
/** Habits as stored: counts 1–5 per name, ratios 0.5–2. */
export function cleanHabits(v) {
  const out = { drop: {}, mins: {} };
  if (v?.drop && typeof v.drop === 'object') for (const [k, n] of Object.entries(v.drop)) if (k && k.length <= 80 && Number.isInteger(n) && n >= 1 && n <= 5) out.drop[k] = n;
  if (v?.mins && typeof v.mins === 'object') for (const [k, h] of Object.entries(v.mins)) if (k && k.length <= 80 && Number.isInteger(h?.n) && h.n >= 1 && h.n <= 5 && Number.isFinite(h.ratio) && h.ratio >= 0.5 && h.ratio <= 2) out.mins[k] = { n: h.n, ratio: Math.round(h.ratio * 100) / 100 };
  return out;
}
export const PLAN_KEY = 'training.plan'; // { sessions: [{ id, day, kind, name, mins, zone }] }
export const GOAL_KEY = 'training.goal'; // { name, hours, base, until } or null
export const PLAN_KEEP_DAYS = 120;
const KIND_KEYS = ['bike', 'run', 'hike', 'other'];

/** Monday of the week of a day. */
export function mondayOf(day) {
  const d = new Date(`${day}T12:00:00Z`);
  return shiftDay(day, -((d.getUTCDay() + 6) % 7));
}
/** The ISO calendar week (KW) of a day. */
export function isoWeek(day) {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  // whole days (d is at noon): without the floor a Thursday on day 7, 14 … of the year counted one week too many (2027-01-04 gave week 2)
  return Math.ceil((Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5) + 1) / 7);
}
export const weekOf = (monday) => Array.from({ length: 7 }, (_, i) => shiftDay(monday, i));

/** One planned session, cleaned; null when it is no session. */
export function cleanSession(s) {
  const mins = Math.round(Number(s?.mins));
  const zone = Math.round(Number(s?.zone));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s?.day ?? '')) || !(mins > 0 && mins <= 24 * 60)) return null;
  const out = { id: String(s.id || `s${Math.random().toString(36).slice(2, 9)}`), day: s.day, kind: KIND_KEYS.includes(s.kind) ? s.kind : 'bike', name: String(s.name ?? '').trim().slice(0, 60), mins, zone: zone >= 1 && zone <= 5 ? zone : null };
  // «Trainingspläne»: a session written by a sample plan keeps the plan's id, so the plan can be taken out again
  if (typeof s.src === 'string' && s.src) out.src = s.src.slice(0, 40);
  // «Training verbessern» 1: a session of one of the user's own sports (id of an activity in Aktiv); ticked by its entries there
  if (typeof s.sport === 'string' && s.sport) out.sport = s.sport.slice(0, 60);
  // Klick-Rundgang A04: ticked by hand («Gemacht»), for a session without a Strava activity
  if (s.done === true) out.done = true;
  // «Zeitplan» (Noah 21.11.2026): an optional start time «HH:MM»; a session without one stays at the end of its day
  if (typeof s.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time)) out.time = s.time;
  return out;
}
export const planOf = (v) => (Array.isArray(v?.sessions) ? v.sessions.map(cleanSession).filter(Boolean) : []);

/**
 * Days TrainingPeaks keeps free («Recovery Day», no duration; Noah 22.11.2026 «Recovery Day ja»): `rest` in the plan record,
 * a list of days. Not sessions: they have no hours and show in no list; only the weekly plan reads them and plans no free unit on them.
 */
export const restOf = (v) => (Array.isArray(v?.rest) ? [...new Set(v.rest.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d))))].sort().slice(0, 60) : []);
/** The sessions as the weekly plan reads them: the sessions plus one entry `{ rest: true, day }` per free day, plus the team dates of Spielerplus (`teamSessions` of lib/spielerplus.js, optional). For the planner only, never for a list. */
export const plannerSessions = (v, team = []) => [...planOf(v), ...restOf(v).map((day) => ({ id: `rest-${day}`, day, src: 'tp', rest: true, kind: 'other', mins: 0, name: '' })), ...team];
/** The plan record with the new sessions, the free days kept (a writer of the sessions must not lose them). */
export const planValue = (v, sessions) => ({ sessions, ...(restOf(v).length ? { rest: restOf(v) } : {}) });

/** The goal, cleaned: hours per week (0.5–40), base share in % (0–100), a name and an end day; all optional. */
export function goalOf(v) {
  if (!v || typeof v !== 'object') return null;
  const given = (x) => x !== '' && x != null;
  const hours = given(v.hours) ? Number(v.hours) : NaN;
  const base = given(v.base) ? Math.round(Number(v.base)) : NaN;
  const g = {
    name: String(v.name ?? '').trim().slice(0, 80),
    hours: hours >= 0.5 && hours <= 40 ? Math.round(hours * 4) / 4 : null,
    base: base >= 0 && base <= 100 ? base : null,
    until: /^\d{4}-\d{2}-\d{2}$/.test(String(v.until ?? '')) ? v.until : null,
  };
  return g.name || g.hours || g.base != null || g.until ? g : null;
}
/** Whole weeks from today to the goal's day (0 when passed), or null. */
export const weeksTo = (until, today) => (until ? Math.max(0, Math.ceil((Date.parse(`${until}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / (7 * 864e5))) : null);

/*
 * «Gefühlte Anstrengung» 1–10 (Noah 19.10.2026, thread «Trainingspläne» 3): asked after every ride; the own
 * answer (feel) comes before Strava's «How hard?» (rpe). Without an answer it simply does not count.
 */
/** «Von selbst» (T3): the three words of the answer «How was it?» and the felt effort 1–10 each stands for (the middle of 1–3, 4–6, 7–10 as the plans count it). */
export const WORD_FEEL = { light: 2, good: 5, hard: 8 };
export const feelOf = (a) => (Number.isFinite(a?.feel) && a.feel >= 1 && a.feel <= 10 ? a.feel : WORD_FEEL[a?.feelWord] ?? (Number.isFinite(a?.rpe) && a.rpe >= 1 && a.rpe <= 10 ? a.rpe : null));
/** The zone (1–5) a felt effort stands for: 1–2 → Z1, 3–4 → Z2, 5–6 → Z3, 7–8 → Z4, 9–10 → Z5; null without one. */
export const feelZone = (f) => (Number.isFinite(f) && f >= 1 && f <= 10 ? Math.ceil(f / 2) : null);
/** The felt effort a zone stands for, as a span: Z2 → [3, 4]. */
export const zoneFeel = (z) => (z >= 1 && z <= 5 ? [z * 2 - 1, z * 2] : null);

const clock = (t) => (/^([01]\d|2[0-3]):[0-5]\d/.test(String(t ?? '')) ? Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5)) : null);

/**
 * Which activity fulfils which session of one day (Noah 27.11.2026: one Zwift ride of 28 minutes ticked both bike sessions of the
 * day): each activity fulfils at most one session, the one that fits best. A session of the same sport comes before an «other»
 * session; the fit is the distance between the start times when both have one, else between the minutes. → Map session id → activity.
 */
export function matchDay(sessions, acts) {
  const pairs = [];
  for (const s of sessions) {
    for (const a of acts) {
      if (a.day !== s.day || !(a.kind === s.kind || s.kind === 'other')) continue;
      const ts = clock(s.time);
      const ta = clock(a.time);
      const gap = ts != null && ta != null ? Math.abs(ts - ta) : Math.abs((s.mins || 0) - Math.round((a.movingS || 0) / 60));
      pairs.push({ s, a, same: a.kind === s.kind ? 0 : 1, gap });
    }
  }
  pairs.sort((x, y) => x.same - y.same || x.gap - y.gap);
  const out = new Map();
  const used = new Set();
  for (const { s, a } of pairs) {
    if (out.has(s.id) || used.has(a)) continue;
    out.set(s.id, a);
    used.add(a);
  }
  return out;
}

/**
 * A planned session is done when an activity of its kind is on its day. With `same` (the sessions of the plan) an activity
 * fulfils only one of the sessions of its day (matchDay); without it every session of the kind counts as done (the old rule).
 */
export function doneBy(s, acts, same = null) {
  const hand = s.done ? { day: s.day, kind: s.kind, byHand: true } : null;
  if (!same) return acts.find((a) => a.day === s.day && (a.kind === s.kind || s.kind === 'other')) ?? hand;
  return matchDay(same.filter((x) => x.day === s.day), acts.filter((a) => a.day === s.day)).get(s.id) ?? hand;
}

/** The plan for a new week from last week's, each session 7 days later (new ids). */
export const copyWeek = (sessions, monday) =>
  sessions.filter((s) => s.day >= shiftDay(monday, -7) && s.day < monday).map((s) => cleanSession({ ...s, id: '', day: shiftDay(s.day, 7) }));

/** Old sessions go after PLAN_KEEP_DAYS. */
export const prunePlan = (sessions, today) => sessions.filter((s) => s.day >= shiftDay(today, -PLAN_KEEP_DAYS));

/**
 * The seconds a session ticked by hand adds to the done time of its week (Noah 01.12.2026 «a»): a session the person ticked
 * says «I did it», so its planned minutes count; what a matching activity already counted (a short ride of its day) is taken off,
 * so nothing is counted twice. A session that is not ticked adds nothing (its activity counts by itself).
 */
export function handSecs(s, acts, same = null) {
  if (!s.done) return 0;
  const by = doneBy(s, acts, same);
  const own = by && !by.byHand ? by.movingS || 0 : 0;
  return Math.max(0, (s.mins || 0) * 60 - own);
}

/**
 * One week in numbers: seconds per zone (activities with heart rate), the moving seconds of those
 * without (unknown), all seconds, the planned minutes. A session ticked by hand counts its planned minutes (handSecs).
 * → { zones, unknown, secs, planned }; with `doneSecs` the total is the shared Erledigt of the week (training/wochenzahlen.js)
 */
export function weekNumbers(acts, sessions, monday, bounds, doneSecs = null) {
  const end = shiftDay(monday, 7);
  const zones = [0, 0, 0, 0, 0];
  let unknown = 0;
  let secs = 0;
  for (const a of acts) {
    if (a.day < monday || a.day >= end) continue;
    secs += a.movingS || 0;
    const z = zoneSecs(a.hist, bounds);
    if (z) {
      const sum = z.reduce((s, x) => s + x, 0);
      // the zones share the moving time (the beats can count a little more or less than it)
      z.forEach((x, i) => (zones[i] += sum ? (x / sum) * (a.movingS || sum) : 0));
    } else unknown += a.movingS || 0;
  }
  const inWeek = sessions.filter((s) => s.day >= monday && s.day < end);
  const weekActs = acts.filter((a) => a.day >= monday && a.day < end);
  for (const s of inWeek) {
    const extra = handSecs(s, weekActs, inWeek);
    secs += extra;
    unknown += extra;
  }
  // «Eine Wochenrechnung» (Noah 06.12.2026 «ja»): with `doneSecs` (training/wochenzahlen.js doneWeek) the week's total is the shared Erledigt, the same
  // number as Heute, the Wochenrückblick and Auswerten; what the recordings with heart beats do not explain (ticks, the watch, a recording
  // without beats) stands as «unknown». Without it the total is what the recordings and the hand-ticked sessions give.
  if (Number.isFinite(doneSecs) && doneSecs >= 0) {
    unknown = Math.max(0, doneSecs - zones.reduce((a, x) => a + x, 0));
    secs = doneSecs;
  }
  const planned = inWeek.reduce((s, x) => s + x.mins, 0);
  return { zones, unknown, secs, planned };
}

/**
 * The bike activities of a trip (for the trip's look back and Tempo, thread «Design-Refresh»): those
 * whose ride in the ledger belongs to the trip (kmBook tripId, matched by stravaId) and every bike
 * activity from the first to the last day. Each once, in order.
 */
export function activitiesForTrip(trip, acts = [], kmBook = []) {
  if (!trip?.startDate) return [];
  const end = shiftDay(trip.startDate, Math.max(1, Number(trip.days) || 1) - 1);
  // Gepäck nachtragen (Noah 20.10.2026 «1a»): a trip made from rides has exactly those
  if (Array.isArray(trip.fromActs) && trip.fromActs.length) {
    const own = new Set(trip.fromActs.map(String));
    return acts.filter((a) => own.has(String(a.id))).sort((a, b) => `${a.day} ${a.time}`.localeCompare(`${b.day} ${b.time}`));
  }
  const ids = new Set(kmBook.filter((e) => e.tripId === trip.id && e.stravaId).map((e) => String(e.stravaId)));
  return acts.filter((a) => ids.has(a.id) || (a.kind === 'bike' && a.day >= trip.startDate && a.day <= end)).sort((a, b) => `${a.day} ${a.time}`.localeCompare(`${b.day} ${b.time}`));
}

/*
 * Power (Noah 13.10.2026 «a und b»): with a power meter NP, Ø and max, time in the power zones, the
 * power curve and an estimated FTP; the load both as Strava's Relative Effort and from power ÷ FTP.
 */
export const FTP_DAYS = 90;
/**
 * The FTP in use: the own one or Strava's when there is one (ftpstate.js, Strava check 21.10.2026), else the
 * estimate: 95 % of the best 20 minutes (power meter) of the last FTP_DAYS days, or null.
 */
export function ftpEstimate(acts, today, days = FTP_DAYS) {
  return fixedFtp() ?? ftpGuess(acts, today, days);
}
/** The estimate alone: 95 % of the best 20 minutes (power meter) of the last FTP_DAYS days, or null. */
export function ftpGuess(acts, today, days = FTP_DAYS) {
  const from = shiftDay(today, -days);
  const best = Math.max(0, ...acts.filter((a) => a.day >= from && a.day <= today && Number.isFinite(a.w20)).map((a) => a.w20));
  return best > 0 ? Math.round(best * 0.95) : null;
}

/** The power zones (Coggan, 7): upper ends in watts of zones 1–6, as share of the FTP. */
export const POWER_ZONE_SHARES = [0.55, 0.75, 0.9, 1.05, 1.2, 1.5];
export const powerBounds = (ftp) => (ftp > 0 ? POWER_ZONE_SHARES.map((p) => Math.round(ftp * p)) : null);

/** Seconds per power zone from the 10 W histogram; null without histogram or FTP. */
export function powerZoneSecs(pHist, ftp) {
  const bounds = powerBounds(ftp);
  if (!pHist || !bounds) return null;
  const secs = Array(7).fill(0);
  for (const [w, n] of Object.entries(pHist)) {
    const i = bounds.findIndex((b) => Number(w) + 5 <= b); // the middle of the 10 W bin
    secs[i === -1 ? 6 : i] += n;
  }
  return secs;
}

/** Intensity (NP ÷ FTP) and load ((NP ÷ FTP)² × hours × 100); null without NP or FTP. */
export function powerLoad(a, ftp) {
  if (!(a?.wNorm > 0) || !(ftp > 0) || !(a.movingS > 0)) return null;
  const f = a.wNorm / ftp;
  return { intensity: Math.round(f * 100) / 100, load: Math.round(f * f * (a.movingS / 3600) * 100) };
}

/** Watts per kg with one decimal; the weight stays on the device. */
export const wkg = (w, kg) => (w > 0 && kg > 0 ? Math.round((w / kg) * 10) / 10 : null);

// «Training verbessern» 11 «Ganze Wochen merken» (Noah 07.11.2026 «1a 2a 3a 4a»): a whole week kept as a template
export const WEEKS_KEY = 'training.weeks';
export const WEEKS_MAX = 20;
/** The kept weeks as stored: up to 20 { id, name, group, uses, items: [{ dow 0–6, name, kind, mins, zone, sport }] }, 1–40 items each. */
export function cleanWeeks(v) {
  if (!Array.isArray(v)) return [];
  const out = [];
  for (const w of v) {
    const name = String(w?.name ?? '').trim().slice(0, 60);
    const items = (Array.isArray(w?.items) ? w.items : [])
      .map((s) => {
        const mins = Math.round(Number(s?.mins));
        const zone = Math.round(Number(s?.zone));
        const dow = Math.round(Number(s?.dow));
        if (!(mins > 0 && mins <= 24 * 60) || !(dow >= 0 && dow <= 6)) return null;
        return { dow, name: String(s?.name ?? '').trim().slice(0, 60), kind: KIND_KEYS.includes(s?.kind) ? s.kind : 'bike', mins, zone: zone >= 1 && zone <= 5 ? zone : null, sport: typeof s?.sport === 'string' ? s.sport.slice(0, 60) : '' };
      })
      .filter(Boolean)
      .slice(0, 40);
    if (!w?.id || !name || !items.length) continue;
    const uses = Math.round(Number(w.uses));
    out.push({ id: String(w.id).slice(0, 40), name, group: String(w?.group ?? '').trim().slice(0, 30), uses: uses > 0 ? Math.min(uses, 9999) : 0, items });
    if (out.length >= WEEKS_MAX) break;
  }
  return out;
}
/** The sessions of the week at `monday` as a template (day → weekday; no date, no «done», no plan id). `nameOf(s)` gives the shown name. */
export const weekTemplate = (sessions, monday, nameOf = (s) => s.name) =>
  sessions
    .filter((s) => s.day >= monday && s.day < shiftDay(monday, 7))
    .map((s) => ({ dow: Math.round((new Date(`${s.day}T12:00:00Z`) - new Date(`${monday}T12:00:00Z`)) / 864e5), name: nameOf(s), kind: s.kind, mins: s.mins, zone: s.zone, sport: s.sport ?? '' }))
    .sort((a, b) => a.dow - b.dow);
/** The plan with a kept week put into the week at `monday`: mode 'add' keeps everything, 'replace' first removes the sessions of that week that are not done (`isDone(s)`). */
export function insertWeek(sessions, tpl, monday, mode = 'add', isDone = (s) => !!s.done) {
  const end = shiftDay(monday, 7);
  const kept = mode === 'replace' ? sessions.filter((s) => !(s.day >= monday && s.day < end && !isDone(s))) : sessions;
  const added = tpl.items.map((i) => cleanSession({ id: '', day: shiftDay(monday, i.dow), kind: i.kind, name: i.name, mins: i.mins, zone: i.zone, ...(i.sport ? { sport: i.sport } : {}) })).filter(Boolean);
  return [...kept, ...added];
}
/** { n, mins } of a kept week. */
export const weekTplStats = (w) => ({ n: w.items.length, mins: w.items.reduce((a, i) => a + i.mins, 0) });
