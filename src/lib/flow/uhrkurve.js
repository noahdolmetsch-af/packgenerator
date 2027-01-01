/**
 * «Fitbit-Einheiten mit Pulsverlauf» (Noah 01.12.2026 «ich war heute im gym. wo sehe ich detaillierte angaben zur einheit inkl. puls über die zeit»):
 * the page of ONE workout of the watch (#/flow/training/w/<id>, pages/flow/TrainingWatch.svelte) shows its numbers and the pulse over the time.
 * The numbers are already in healthDays (exercises); the pulse curve comes from the server (api/google?step=hr-curve, the raw pulse samples of
 * Google Health for the time of the workout) when the page opens, and is kept on this device (db.meta, never in a backup or the sync), so it
 * also shows offline and is fetched only once per workout. Observation only; nothing is written to the person's data.
 * Pure helpers plus `loadCurve` (the fetch with its cache). tests/uhrkurve.test.js.
 */
import { joinPieces, coveredBy } from './dieselbe.js';
import { exKey, saneExercises, uncut } from './healthfeel.js';
import { zurichAt, typeOf, actFor } from './fitbittraining.js';
import { zoneSecs } from '../training.js';
import { untilEnd } from './pulsdiagramm.js';
import { keepRecovery } from './erholungspeicher.js';
import { normAct } from '../flow.js';

/** db.meta: one row per workout, key = PREFIX + exKey. */
export const CURVE_PREFIX = 'watch.curve.';
/** The newest curves kept on the device; older ones go (one curve is about 2 KB). */
export const KEEP_CURVES = 60;
/** Seconds of pulse asked for after the end of a workout: the pulse drop («Erholung», Noah 08.12.2026). */
export const RECOVERY_S = 180;
/** A curve with fewer points than this is no curve (a few samples at the start only). */
export const MIN_POINTS = 4;

/** The id of a workout in the address: its day, start and type, as the app knows it everywhere (healthfeel.js exKey). */
export const watchId = (date, e) => exKey(date, e);
/** The address of the page of one workout. */
export const watchHref = (date, e) => `#/flow/training/w/${encodeURIComponent(watchId(date, e))}`;
/** The address of a workout from the id the lists use (`watch|<exKey>`, uhreinheiten.js watchActs). */
export const hrefOfActId = (id) => (String(id ?? '').startsWith('watch|') ? `#/flow/training/w/${encodeURIComponent(String(id).slice(6))}` : null);

/** «2026-12-01|18:05|WEIGHTS» → { date, start, type } or null. */
export function parseId(id) {
  const m = /^(\d{4}-\d{2}-\d{2})\|([^|]*)\|(.*)$/.exec(String(id ?? ''));
  return m ? { date: m[1], start: m[2], type: m[3] } : null;
}

/**
 * The workout of an id from the day row: the pieces the watch cut it into are one (dieselbe.js joinPieces), a correction the person gave counts.
 * row: { date, exercises }; value: the setting training.healthfeel. → the workout (same fields as in healthDays) or null.
 */
export function workoutOf(id, row, value = null) {
  const p = parseId(id);
  if (!p || !row || row.date !== p.date || !Array.isArray(row.exercises)) return null;
  return joinPieces(saneExercises(p.date, row.exercises, value)).find((e) => (e.start ?? '') === p.start && String(e.type ?? '') === p.type) ?? null;
}

const toMin = (hhmm) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm ?? ''));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/**
 * The time window of a workout as two ISO moments (UTC): from its start to its end, or to start + minutes when the end is not known
 * (a workout the person shortened has no end). null without a start.
 */
export function windowOf(date, e) {
  const s = toMin(e?.start);
  if (!date || s == null) return null;
  const start = zurichAt(date, e.start);
  const e0 = toMin(e?.end);
  let end = null;
  if (e0 != null && e?.end) {
    end = zurichAt(date, e.end);
    if (Date.parse(end) <= Date.parse(start)) end = new Date(Date.parse(end) + 864e5).toISOString(); // over midnight
  }
  const byMin = new Date(Date.parse(start) + Math.max(1, Number(e?.min) || 1) * 60_000).toISOString();
  const best = end && Date.parse(end) > Date.parse(start) ? end : byMin;
  // the server answers at most 12 hours (a recording that is too long is cut, never refused)
  const cap = new Date(Date.parse(start) + 12 * 3_600_000).toISOString();
  return { start, end: Date.parse(best) > Date.parse(cap) ? cap : best };
}

/** A curve from the server or the cache checked: { curve: [[min, bpm]…], stepS, avg, max, n } or null. */
export function cleanCurve(v) {
  if (!v || !Array.isArray(v.curve)) return null;
  const curve = v.curve.filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]) && p[1] > 0).map((p) => [p[0], Math.round(p[1])]);
  if (curve.length < MIN_POINTS) return null;
  const bpm = curve.map((p) => p[1]);
  const num = (x) => (Number.isFinite(x) && x > 0 ? Math.round(x) : null);
  return {
    curve,
    stepS: Number.isFinite(v.stepS) && v.stepS > 0 ? v.stepS : null,
    avg: num(v.avg) ?? Math.round(bpm.reduce((a, b) => a + b, 0) / bpm.length),
    max: num(v.max) ?? Math.max(...bpm),
    n: Number.isFinite(v.n) ? v.n : curve.length,
    // «Erholung am Ende» (08.12.2026): seconds of pulse after the end that were asked for, and the minute the workout ended (the points after it are the recovery)
    tailS: Number.isFinite(v.tailS) && v.tailS >= 0 ? Math.round(v.tailS) : null,
    endMin: Number.isFinite(v.endMin) && v.endMin > 0 ? v.endMin : null,
  };
}

/**
 * Seconds in each of the five zones (the app's own zones, the same ones as for a Strava activity), counted from the points of the curve:
 * a point stands for its stretch of time (stepS). null without a curve.
 */
export function curveZones(c, bounds) {
  if (!c?.curve?.length) return null;
  const pts = untilEnd(c.curve, c.endMin); // the minutes after the end are no zone time
  if (!pts.length) return null;
  const step = c.stepS ?? (pts.length > 1 ? Math.max(1, ((pts.at(-1)[0] - pts[0][0]) * 60) / (pts.length - 1)) : 30);
  const hist = {};
  for (const [, bpm] of pts) hist[bpm] = (hist[bpm] ?? 0) + step;
  return zoneSecs(hist, bounds);
}

/** The Strava activities of one day (the page of a workout looks for the same session among them). A day has a few; the full rows are read on purpose. */
export const stravaOfDay = async (db, date) => (await db.activities.where('day').equals(date).toArray()) ?? [];

/** The Strava activity that is the same session (it has its own page), or null. */
export const sameOnStrava = (date, e, acts = []) => coveredBy(date, e, acts);

const inflight = new Map();

/**
 * The curve of a workout: from this device when it is kept, else from the server (and kept). Never throws for a missing curve:
 * { state: 'ok', ...curve } | { state: 'none' } (the watch has no pulse samples for that time, yet) | { state: 'error', code }.
 * db: the app's database; call: health.js `call` (step, { params }); now: a Date for the «kept» stamp.
 * One call per workout at a time: the page of a ride and its comparison card ask for the same curve together (29.12.2026).
 */
export function loadCurve(db, date, e, opts = {}) {
  // a workout the person shortened (healthfeel.js `cut`): the curve is asked for, kept and cached for the whole recording, and handed back cut to the part that counts
  const whole = uncut(e);
  const id = CURVE_PREFIX + watchId(date, whole);
  if (opts.force || !inflight.has(id)) {
    const p = loadCurveOnce(db, date, whole, opts).finally(() => inflight.delete(id));
    if (opts.force) return settleCut(db, date, e, p, opts.now);
    inflight.set(id, p);
  }
  return settleCut(db, date, e, inflight.get(id), opts.now);
}

async function settleCut(db, date, e, pending, now = new Date()) {
  const got = await pending;
  if (!e?.cut || got?.state !== 'ok') return got;
  const part = trimCurve(got, e.cut);
  if (!part) return { state: 'none' };
  await keepRecovery(db, watchId(date, e), part, now).catch(() => {}); // the drop after the END OF THE PART, not after the forgotten stop
  return { state: 'ok', ...part, kept: got.kept };
}

/**
 * The part of a pulse curve that belongs to a shortened workout (cut: { a, b } minutes from the recorded start): the points from a to b, with the few
 * minutes after b kept as the recovery, the minutes counted from the new start; Ø and max of the part. null when the curve has no point in it.
 */
export function trimCurve(c, cut) {
  if (!c?.curve?.length || !cut || !(cut.b > cut.a)) return null;
  const tail = RECOVERY_S / 60; // the same three minutes the server is asked for after a normal end
  const inside = c.curve.filter((p) => p[0] >= cut.a && p[0] <= cut.b);
  if (inside.length < MIN_POINTS) return null;
  const after = c.curve.filter((p) => p[0] > cut.b && p[0] <= cut.b + tail);
  const bpm = inside.map((p) => p[1]);
  return {
    ...c,
    curve: [...inside, ...after].map((p) => [Math.round((p[0] - cut.a) * 100) / 100, p[1]]),
    endMin: cut.b - cut.a,
    avg: Math.round(bpm.reduce((x, y) => x + y, 0) / bpm.length),
    max: Math.max(...bpm),
    n: inside.length,
    tailS: after.length ? Math.round(tail * 60) : 0,
  };
}

/**
 * Where a forgotten stop probably was (Noah 01.01.2027 «d»): the minute after which the pulse stayed far below the level of the workout until the end of the
 * recording. The level is the typical pulse of the busiest part (the 75th percentile of the points), «far below» is below 70 % of the way from the lowest point to that level,
 * and the low stretch has to last at least `minLow` minutes and be at least a quarter of the recording; an ordinary pause between intervals is never long enough.
 * c: a cleaned curve of the whole recording. → the minute to end the workout at (rounded down to whole minutes), or null when nothing looks forgotten.
 */
export function suggestEnd(c, { minLow = 10 } = {}) {
  const pts = (c?.curve ?? []).filter((p) => !(c?.endMin > 0) || p[0] <= c.endMin);
  if (pts.length < 20) return null;
  const last = pts.at(-1)[0];
  if (!(last >= 20)) return null;
  const sorted = pts.map((p) => p[1]).sort((x, y) => x - y);
  const level = sorted[Math.floor(sorted.length * 0.75)];
  const floor = sorted[Math.floor(sorted.length * 0.02)];
  const limit = floor + (level - floor) * 0.7; // below this the person is no longer working
  if (!(level - floor >= 25)) return null; // a flat curve has no drop
  // walk back from the end while the pulse stays below the limit (a single spike does not break the low stretch: a 3-point average)
  const smooth = pts.map((p, i) => {
    const w = pts.slice(Math.max(0, i - 1), i + 2);
    return [p[0], w.reduce((x, y) => x + y[1], 0) / w.length];
  });
  let at = null;
  for (let i = smooth.length - 1; i >= 0; i--) {
    if (smooth[i][1] <= limit) at = smooth[i][0];
    else break;
  }
  if (at == null) return null;
  const lowLen = last - at;
  if (lowLen < minLow || lowLen < last * 0.25) return null;
  return Math.floor(at);
}

async function loadCurveOnce(db, date, e, { call, now = new Date(), force = false } = {}) {
  const key = CURVE_PREFIX + watchId(date, e);
  const kept = force ? null : cleanCurve(await db.meta.get(key).catch(() => null));
  // a curve kept before 08.12.2026 has no minutes after the end (tailS null): it is asked once more, and stays as it is when that fails
  if (kept && kept.tailS != null) return { state: 'ok', ...kept, kept: true };
  const w = windowOf(date, e);
  if (!w) return kept ? { state: 'ok', ...kept, kept: true } : { state: 'none' };
  let res;
  try {
    res = await call('hr-curve', { params: { start: w.start, end: w.end, tail: RECOVERY_S } });
  } catch (err) {
    return kept ? { state: 'ok', ...kept, kept: true } : { state: 'error', code: String(err?.code ?? err?.message ?? 'error') };
  }
  const got = cleanCurve(res);
  if (!got) return kept ? { state: 'ok', ...kept, kept: true } : { state: 'none' };
  got.tailS ??= 0; // an older server does not know «tail»: the answer is kept anyway, nobody asks again
  await keepCurve(db, key, got, now).catch(() => {});
  await keepRecovery(db, watchId(date, e), got, now).catch(() => {}); // the one number of «Erholung nach einer Minute» stays for good, also when the curve is dropped
  return { state: 'ok', ...got, kept: false };
}

/** Keeps one curve on the device and drops the oldest beyond KEEP_CURVES. */
export async function keepCurve(db, key, got, now = new Date()) {
  await db.meta.put({ key, ...got, at: now.toISOString() });
  const all = (await db.meta.toArray()).filter((r) => String(r.key).startsWith(CURVE_PREFIX)).sort((a, b) => String(b.at ?? '').localeCompare(String(a.at ?? '')));
  for (const old of all.slice(KEEP_CURVES)) await db.meta.delete(old.key);
}

const plain = (x) => String(x ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

/**
 * What a workout of the watch is called (Noah 01.12.2026 «ich nenne sie indoor-velo», «einverstanden»): where the app assigns it to one of the
 * person's activities (Indoor-Velo, Gym …) that activity's name is the title and the word of the watch («Spinning») stands small beside it.
 * Without an activity the word of the watch is the title. ex: { name, type, km } as the watch wrote it; acts: flowActs; nameOf: the activity's name in
 * the language of the app (ui.svelte.js actName); fallback: the title when the watch gave no word. → { title, sub }.
 */
export function watchTitle(ex, acts = [], nameOf = (a) => a.name, fallback = '') {
  const word = String(ex?.name ?? '').trim() || String(ex?.type ?? '').replace(/_/g, ' ').toLowerCase().replace(/^./, (c) => c.toUpperCase());
  const k = typeOf(ex ?? {});
  const live = (acts ?? []).map(normAct);
  const id = k ? actFor(k.key, live) : null;
  const own = String((id && nameOf(live.find((a) => a.id === id))) || '').trim();
  if (!own) return { title: word || fallback, sub: '' };
  return { title: own, sub: word && plain(word) !== plain(own) ? word : '' };
}

/**
 * The last similar workout before this one («Letztes Mal», Noah 08.12.2026 «4b»): the same kind (type) and of about the same length (from half to
 * double), the newest before the day and start of this one. rows: the day rows { date, exercises }; value: the setting training.healthfeel.
 * → { date, e } or null.
 */
export function similarBefore(rows, date, w, value = null) {
  if (!w?.type || !(w.min > 0)) return null;
  let best = null;
  for (const row of rows ?? []) {
    if (!row?.date || row.date > date || !Array.isArray(row.exercises)) continue;
    for (const e of joinPieces(saneExercises(row.date, row.exercises, value))) {
      if (String(e.type ?? '') !== String(w.type) || !(e.min >= w.min * 0.5 && e.min <= w.min * 2)) continue;
      const before = row.date < date || String(e.start ?? '') < String(w.start ?? '');
      if (!before) continue;
      if (!best || row.date > best.date || (row.date === best.date && String(e.start ?? '') > String(best.e.start ?? ''))) best = { date: row.date, e };
    }
  }
  return best;
}
