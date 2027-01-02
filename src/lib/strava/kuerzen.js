/**
 * «Kürzen» for Strava activities (Noah 01.01.2027 «2a» step 3 and «4a»): the part of a recorded activity that really was the activity
 * (the timer ran on after the stop was forgotten, or was started too early). Step 1 did this for the watch (flow/healthfeel.js `cutWorkout`);
 * here the same rule for an activity of Strava.
 *
 * Why the numbers are written INTO the row (not applied when reading): more than a hundred places read `movingS`, `km` and `hist`
 * of `db.activities` (weeks, zones, bike hours, ticks …). The cut changes those fields once, in ONE place (`cutAct`), so every page
 * is right at once and none needs to know about cuts. What was there before is kept in `cut.orig`, so «Ganze Aufzeichnung verwenden»
 * puts it all back, and a new fetch from Strava (client.svelte.js `keepActivities`, `loadDetail`) cuts the fresh numbers again
 * (`recutRow`) instead of losing the cut. `cut` is in training.js KEEP.
 *
 * Rule (Noah «4a»): the pulse (Ø, max, time per beat) is made new from the real measuring points of the curve inside the cut; kilometres,
 * metres climbed and energy (kj, kcal) follow the share of the time («ca.»); the moving time follows the share of the recorded time.
 * Without a pulse curve (older activities) the pulse numbers stay as Strava sent them and the time in zones follows the share.
 * Tests: tests/strava-kuerzen.test.js.
 */
import { cleanCut } from '../flow/healthfeel.js';

/** The fields a cut changes. Their values before the cut are kept in `cut.orig`. */
export const CUT_FIELDS = ['movingS', 'elapsedS', 'km', 'hm', 'kj', 'kcal', 'hist', 'hrAvg', 'hrMax', 'spdAvg'];
/** At least this many measuring points inside the cut before the pulse is made new from them (else the old numbers stay). */
const MIN_POINTS = 4;

const num = (v) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Number(v) : null);
const share = (v, ratio, dec = 0) => (num(v) != null ? Math.round(num(v) * ratio * 10 ** dec) / 10 ** dec : null);

/** The recorded length in minutes (the time from the first to the last point: elapsed time, else moving time), 0 when unknown. */
export const recordedMin = (row) => {
  const whole = wholeOf(row);
  return Math.max(num(whole?.elapsedS) ?? 0, num(whole?.movingS) ?? 0) / 60;
};

/** The same row with everything a cut changed put back and the cut removed (a row without a cut is given back as it is). */
export function wholeOf(row) {
  if (!row?.cut?.orig) return row;
  const { cut, ...rest } = row;
  const out = { ...rest };
  for (const k of CUT_FIELDS) {
    if (k in cut.orig) out[k] = cut.orig[k];
    else delete out[k];
  }
  // the time the person corrected by hand on the page of the tour («Korrigieren») comes back with the whole recording
  // (a time typed there after the cut is newer and stays)
  if (cut.ownMovingS != null && num(out.own?.movingS) == null) out.own = { ...(out.own ?? {}), movingS: cut.ownMovingS };
  return out;
}

/** The pulse of the cut: Ø, max and the seconds per beat from the points of the curve inside it, or null when there are too few. */
function pulseOf(curve, a, b, movingS) {
  const pts = (Array.isArray(curve) ? curve : []).filter((p) => Array.isArray(p) && p[0] >= a && p[0] <= b && Number(p[1]) > 0);
  if (pts.length < MIN_POINTS) return null;
  const bpm = pts.map((p) => Math.round(Number(p[1])));
  const hist = {};
  for (const v of bpm) hist[v] = (hist[v] ?? 0) + 1;
  const n = bpm.length;
  const secs = {};
  let used = 0;
  for (const [k, c] of Object.entries(hist)) {
    secs[k] = Math.round((c / n) * movingS);
    used += secs[k];
  }
  // rounding must not add or lose seconds: the largest bin takes the difference, so the zones add up to the moving time
  if (used !== movingS && Object.keys(secs).length) {
    const top = Object.keys(secs).sort((x, y) => secs[y] - secs[x])[0];
    secs[top] = Math.max(0, secs[top] + (movingS - used));
  }
  return { avg: Math.round(bpm.reduce((x, y) => x + y, 0) / n), max: Math.max(...bpm), hist: secs };
}

/** Time per beat scaled by a share (the activity has no curve to make the pulse new from). */
const scaleHist = (h, ratio) => {
  if (!h || typeof h !== 'object') return h ?? null;
  const out = {};
  for (const [k, v] of Object.entries(h)) {
    const s = Math.round((Number(v) || 0) * ratio);
    if (s > 0) out[k] = s;
  }
  return out;
};

/**
 * One activity row (the whole one, as Strava sent it plus what the app added) with a cut applied: { a, b } in minutes from the start of
 * the recording. → the new row (with `cut: { a, b, min0, orig }`), or the row as it is when the cut is no cut or covers everything.
 */
export function cutAct(row, cut) {
  const c = cleanCut(cut);
  const whole = wholeOf(row);
  const min0 = recordedMin(whole);
  if (!c || !whole || !(min0 > 0)) return whole;
  const b = Math.min(c.b, Math.round(min0));
  if (!(b > c.a) || (c.a === 0 && b >= Math.round(min0))) return whole;
  const ratio = (b - c.a) / min0;
  const orig = {};
  for (const k of CUT_FIELDS) if (k in whole) orig[k] = whole[k];
  const out = { ...whole, cut: { a: c.a, b, min0: Math.round(min0), orig } };
  const moving0 = num(whole.movingS) ?? 0;
  const moving = Math.max(1, Math.min((b - c.a) * 60, Math.round(moving0 > 0 ? moving0 * ratio : (b - c.a) * 60)));
  out.movingS = moving;
  if (num(whole.elapsedS) != null) out.elapsedS = (b - c.a) * 60;
  for (const [k, dec] of [['km', 2], ['hm', 0], ['kj', 0], ['kcal', 0]]) {
    const v = share(whole[k], ratio, dec);
    if (v != null) out[k] = v;
  }
  const p = pulseOf(whole.curve, c.a, b, moving);
  if (p) {
    out.hrAvg = c.hr ?? p.avg;
    out.hrMax = c.mx ?? p.max;
    out.hist = p.hist;
  } else {
    if (c.hr) out.hrAvg = c.hr;
    if (c.mx) out.hrMax = c.mx;
    if (whole.hist) out.hist = scaleHist(whole.hist, ratio);
  }
  if (num(out.km) > 0 && moving > 0 && num(whole.spdAvg) != null) out.spdAvg = Math.round((out.km / (moving / 3600)) * 10) / 10;
  // a time corrected by hand («Korrigieren» on the page of the tour) would win over the cut everywhere the tour reads it: the cut replaces it, and «Ganze Aufzeichnung» brings it back
  if (num(whole.own?.movingS) != null) {
    const { movingS: ownS, ...ownRest } = whole.own;
    out.cut.ownMovingS = ownS;
    if (Object.keys(ownRest).length) out.own = ownRest;
    else delete out.own;
  }
  return out;
}

/**
 * A row fetched again from Strava (`fresh`: the new numbers, with the parts the app kept) and the cut the person had made: the same cut
 * on the fresh numbers. A cut that no longer fits the recording (Strava sent a shorter one) is dropped.
 */
export function recutRow(fresh, cut) {
  const c = cleanCut(cut);
  if (!c) return fresh;
  const { cut: gone, ...rest } = fresh ?? {}; // eslint-disable-line no-unused-vars
  const out = cutAct(rest, c);
  return out?.cut ? out : rest;
}

/** Is this activity shortened? */
export const isCut = (row) => !!row?.cut?.orig;
/** What the person gave: { a, b } (with the pulse numbers typed, when there were some) of a shortened row, or null. */
export const cutOfRow = (row) => (isCut(row) ? { a: row.cut.a, b: row.cut.b } : null);
/** The minutes of the whole recording of a shortened row. */
export const wholeMin = (row) => (isCut(row) ? row.cut.min0 : Math.round(recordedMin(row)));

const minutesOf = (a) => (Number(a?.movingS) > 0 ? Math.max(1, Math.round(a.movingS / 60)) : null);

/**
 * Writes the cut of one activity (null takes it back): the new numbers into the row, and the tick the app made from it (`fl-strava-<id>`) follows
 * when it still carries the minutes the app counted (a tick whose minutes the person typed stays as it is).
 * → an async function that puts everything back (the «Rückgängig»), or null when nothing was written.
 */
export async function setActCut(db, id, cut) {
  const before = await db.activities.get(String(id));
  if (!before) return null;
  const next = cut ? cutAct(before, cut) : wholeOf(before);
  if (cut && !next?.cut) return null;
  const tick = (await db.flowLog.get(`fl-strava-${id}`).catch(() => null)) ?? null;
  const counted = new Set([minutesOf(before), minutesOf(wholeOf(before))].filter(Boolean));
  const follow = !!tick && Number.isFinite(Number(tick.min)) && counted.has(Math.round(Number(tick.min)));
  await db.transaction('rw', db.activities, db.flowLog, async () => {
    await db.activities.put(next);
    if (follow) await db.flowLog.put({ ...tick, min: minutesOf(next) ?? tick.min });
  });
  return async () => {
    await db.transaction('rw', db.activities, db.flowLog, async () => {
      await db.activities.put(before);
      if (follow && tick) await db.flowLog.put(tick);
    });
  };
}
