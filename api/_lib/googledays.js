/**
 * Google Health → one row per day, in the same shape as the one-time Fitbit file (Noah 14.10.2026
 * «ich möchte fitbit anbindung sofort»): { date, restingHr, hrvMs, sleep, steps, azm }.
 * Observation only. Pure functions, no fetch: api/_lib/google.js calls Google and passes the answers here.
 *
 * - steps and azm come from the daily roll-up of the Fitbit devices only (google-wearables), so the
 *   phone's step counter is not counted twice. AZM already counts cardio and peak minutes double.
 * - sleep: the main sleep of a night counts to the day you woke up (its civil end date).
 * - restingHr and hrvMs: the daily summary values.
 * - kcal, kcalActive, hrMax («Form und Erholung», Garmin-Übersicht 20.10.2026): the daily roll-ups of
 *   total-calories, active-energy-burned and heart-rate. Read tolerantly (the first number of the
 *   value whose name fits), because Google names the fields per type.
 * - spo2, breath, skinTemp («Körperwerte» 20.10.2026 «1a 2a»): the daily summaries of oxygen saturation
 *   (%), breathing rate (per minute) and the nightly skin temperature (difference to your normal, °C).
 *   Read tolerantly as well (dailyOf + pick).
 * - «Alle Werte» (Noah 27.10.2026 «alle holen, zumindest optional anzeigen»): VO₂max (daily-vo2-max), the
 *   watch's distance (km), floors, climbed metres, weight and body fat (scale or Fitbit app), the lowest and
 *   mean pulse of the day, minutes per pulse zone (light, moderate, vigorous, peak), minutes per activity
 *   level (sitting, light, moderate, very active), the Fitbit workouts of the day, and per hour the steps
 *   and the mean pulse (24 values, local time). Field names from the v4 discovery document.
 * A value Google did not send stays out of the row (nothing is invented).
 */

/** At most this many days per request (Google allows 90 per roll-up). */
export const MAX_DAYS = 90;
/** Calories and heart rate roll up at most 14 days per request. */
export const SHORT_DAYS = 14;

/** from..to cut into pieces of at most n days: [[from, to], …]. */
export function chunks(from, to, n = SHORT_DAYS) {
  const out = [];
  for (let a = from; a <= to; ) {
    let b = a;
    for (let i = 1; i < n && b < to; i++) b = nextDay(b);
    out.push([a, b]);
    a = nextDay(b);
  }
  return out;
}

/**
 * The first number in a roll-up value whose field name matches «re» (e.g. /kcal|sum/i), searched one
 * level deep; null when none. Tolerant on purpose: the field names differ per data type.
 */
export function pick(obj, re) {
  if (!obj || typeof obj !== 'object') return null;
  for (const [k, v] of Object.entries(obj)) {
    if (re.test(k) && num(v) !== null) return num(v);
  }
  for (const v of Object.values(obj)) {
    if (v && typeof v === 'object') {
      for (const [k, w] of Object.entries(v)) if (re.test(k) && num(w) !== null) return num(w);
    }
  }
  return null;
}

const pad = (n) => String(n).padStart(2, '0');
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** «2026-10-14» from a Google Date { year, month, day }. */
export function isoOf(d) {
  if (!d?.year || !d?.month || !d?.day) return null;
  return `${d.year}-${pad(d.month)}-${pad(d.day)}`;
}
/** «07:05» from a Google TimeOfDay. */
const hhmm = (t) => (t ? `${pad(t.hours ?? 0)}:${pad(t.minutes ?? 0)}` : null);

const ZONE = 'Europe/Zurich';
/** Seconds from Google's offset «7200s» (or a number), else null. */
const offsetSec = (o) => {
  const n = typeof o === 'string' ? Number(o.replace(/s$/, '')) : Number(o);
  return o === undefined || o === null || o === '' || !Number.isFinite(n) ? null : n;
};

/**
 * Start or end of a sleep as local day and time: { date: «2026-10-21», time: { hours, minutes } } or null.
 * Google sends either civil times ({ date, time } or «2026-10-21T07:05:00») or only the moment with its
 * offset (Noah 22.10.2026: since 12 Oct the nights came without a civil day, so none was kept).
 */
export function civilOf(interval, side) {
  const i = interval ?? {};
  const c = i[side === 'start' ? 'civilStartTime' : 'civilEndTime'];
  if (c && typeof c === 'object' && isoOf(c.date)) return { date: isoOf(c.date), time: c.time ?? null };
  if (typeof c === 'string' && /^\d{4}-\d{2}-\d{2}/.test(c)) {
    const [h, m] = (c.slice(11, 16) || '00:00').split(':').map(Number);
    return { date: c.slice(0, 10), time: { hours: h || 0, minutes: m || 0 } };
  }
  const at = i[side === 'start' ? 'startTime' : 'endTime'];
  const ms = Date.parse(at ?? '');
  if (!Number.isFinite(ms)) return null;
  const off = offsetSec(i[side === 'start' ? 'startUtcOffset' : 'endUtcOffset']);
  if (off !== null) {
    const d = new Date(ms + off * 1000);
    return { date: d.toISOString().slice(0, 10), time: { hours: d.getUTCHours(), minutes: d.getUTCMinutes() } };
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, x.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: { hours: Number(parts.hour), minutes: Number(parts.minute) } };
}
const num = (v) => (v === undefined || v === null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const dateParts = (iso) => {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month, day };
};

/** The day after «iso» (calendar arithmetic in UTC, no time zone involved). */
export function nextDay(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/** Checks «from» and «to» (both inclusive, YYYY-MM-DD) and returns how many days they span, or null. */
export function spanDays(from, to) {
  if (!DAY.test(from ?? '') || !DAY.test(to ?? '')) return null;
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return null;
  return Math.round((b - a) / 864e5) + 1;
}

/** The roll-up request body for the days from..to (inclusive). all: every source (a scale, the Fitbit app). */
export function rollUpBody(from, to, { all = false } = {}) {
  return {
    range: { start: { date: dateParts(from) }, end: { date: dateParts(nextDay(to)) } },
    windowSizeDays: 1,
    pageSize: MAX_DAYS + 1,
    ...(all ? {} : { dataSourceFamily: 'users/me/dataSourceFamilies/google-wearables' }),
  };
}

/**
 * The hourly roll-up body for the days from..to: windows of one hour on the clock (UTC hours are local
 * hours too, Zurich is a whole hour ahead). It starts two hours early, so local midnight is in; hours
 * outside the days are dropped later.
 */
export function hourBody(from, to) {
  const d = new Date(`${from}T00:00:00Z`);
  d.setUTCHours(-2);
  return {
    range: { startTime: d.toISOString().replace('.000', ''), endTime: `${nextDay(to)}T00:00:00Z` },
    windowSize: '3600s',
    pageSize: 10000,
    dataSourceFamily: 'users/me/dataSourceFamilies/google-wearables',
  };
}

/** Minutes from Google's duration «5400s» (or a number of seconds), else null. */
export function minutesOf(v) {
  const n = typeof v === 'string' ? Number(v.replace(/s$/, '')) : Number(v);
  return v === undefined || v === null || v === '' || !Number.isFinite(n) ? null : Math.round(n / 60);
}

/** Local day and hour of a moment in Zurich: { date, hour } or null. */
export function localHour(at) {
  const ms = Date.parse(at ?? '');
  if (!Number.isFinite(ms)) return null;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, x.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) };
}

/** One Fitbit workout as the app keeps it, or null. */
export function exerciseOf(e) {
  if (!e?.interval) return null;
  const m = e.metricsSummary ?? {};
  const start = civilOf(e.interval, 'start');
  const end = civilOf(e.interval, 'end');
  let min = minutesOf(e.activeDuration);
  if (min === null) {
    const a = Date.parse(e.interval.startTime ?? '');
    const b = Date.parse(e.interval.endTime ?? '');
    if (Number.isFinite(a) && Number.isFinite(b) && b > a) min = Math.round((b - a) / 60000);
  }
  if (!start?.date || min === null) return null;
  const out = { date: start.date, type: String(e.exerciseType ?? 'OTHER').slice(0, 40), name: String(e.displayName ?? '').slice(0, 60), start: hhmm(start.time), end: hhmm(end?.time), min };
  const kcal = num(m.caloriesKcal);
  const mm = num(m.distanceMillimeters);
  const hr = num(m.averageHeartRateBeatsPerMinute);
  const azm = num(m.activeZoneMinutes);
  const steps = num(m.steps);
  const up = num(m.elevationGainMillimeters);
  if (kcal !== null) out.kcal = Math.round(kcal);
  if (mm !== null && mm > 0) out.km = Math.round(mm / 1e4) / 100;
  if (hr !== null && hr > 0) out.hr = Math.round(hr);
  if (azm !== null) out.azm = azm;
  if (steps !== null) out.steps = steps;
  if (up !== null && up > 0) out.hm = Math.round(up / 1000);
  // «Alle Fitbit-Daten» 07.12.2026 «2a»: the time in the watch's zones and the splits or laps of this workout
  const zm = zoneMinOf(m.heartRateZoneDurations);
  if (zm) out.zoneMin = zm;
  const sp = splitsOf(e.splits);
  if (sp) out.splits = sp;
  const laps = splitsOf(e.splitSummaries);
  if (laps) out.laps = laps;
  return out;
}

/** Seconds from a duration «1800s» (or a number), else null (unlike minutesOf: not rounded to minutes). */
const secOf = (v) => {
  const n = typeof v === 'string' ? Number(v.replace(/s$/, '')) : Number(v);
  return v === undefined || v === null || v === '' || !Number.isFinite(n) || n < 0 ? null : n;
};
const ZONE_WORD = [
  [/light|fat|low/i, 'light'],
  [/moder|cardio|fair/i, 'mod'],
  [/vigor|hard/i, 'vig'],
  [/peak|max/i, 'peak'],
];
const zoneKeyOf = (name) => ZONE_WORD.find(([re]) => re.test(String(name ?? '')))?.[1] ?? null;

/**
 * «Alle Fitbit-Daten» (Noah 07.12.2026 «2a»): the minutes the watch counted in each of ITS four pulse zones during one workout
 * { light, mod, vig, peak } (minutes, one decimal), or null. Read tolerantly: Google may send an object {lightTime: «600s», …}
 * or a list [{ heartRateZone | heartRateZoneType, duration }]; a zone without a number stays out (nothing is invented).
 */
export function zoneMinOf(z) {
  const out = {};
  const put = (name, dur) => {
    const k = zoneKeyOf(name);
    const sec = secOf(dur);
    if (k && sec !== null) out[k] = Math.round((sec / 60) * 10) / 10;
  };
  if (Array.isArray(z)) for (const x of z) put(x?.heartRateZone ?? x?.heartRateZoneType ?? x?.zone, x?.duration ?? x?.time);
  else if (z && typeof z === 'object') {
    const inner = Array.isArray(z.timeInHeartRateZones) ? z.timeInHeartRateZones : null;
    if (inner) return zoneMinOf(inner);
    for (const [k, v] of Object.entries(z)) put(k, v);
  }
  return Object.keys(out).length ? out : null;
}

/** At most this many splits or laps per workout go to the phone (a very long ride has one split per km). */
export const SPLITS_MAX = 60;

/**
 * The splits (per km) or laps of one workout as short rows [{ s: seconds, m: metres, hr?: pulse }], in time order; null when fewer than two
 * (one split says nothing the workout does not). A split without a duration stays out.
 */
export function splitsOf(list, max = SPLITS_MAX) {
  const rows = [];
  for (const x of Array.isArray(list) ? list : []) {
    const m = x?.metricsSummary ?? {};
    let s = secOf(x?.activeDuration);
    if (s === null) {
      const a = Date.parse(x?.startTime ?? '');
      const b = Date.parse(x?.endTime ?? '');
      if (Number.isFinite(a) && Number.isFinite(b) && b > a) s = (b - a) / 1000;
    }
    if (s === null || s <= 0) continue;
    const row = { s: Math.round(s) };
    const mm = num(m.distanceMillimeters);
    if (mm !== null && mm > 0) row.m = Math.round(mm / 1000);
    const hr = num(m.averageHeartRateBeatsPerMinute);
    if (hr !== null && hr > 0) row.hr = Math.round(hr);
    rows.push({ at: Date.parse(x?.startTime ?? '') || 0, row });
  }
  if (rows.length < 2) return null;
  return rows.sort((a, b) => a.at - b.at).slice(0, max).map((r) => r.row);
}

/**
 * «Persönliche Pulszonen» (Noah 07.12.2026 «3a»): the day's zones of the watch (Karvonen, from your resting pulse) from the
 * data point `daily-heart-rate-zones`: { light: [min, max], mod: […], vig: […], peak: […] } in beats per minute, or null.
 */
export function boundsOfZones(p) {
  const d = p?.dailyHeartRateZones ?? p?.daily_heart_rate_zones ?? p;
  const out = {};
  for (const x of d?.heartRateZones ?? []) {
    const k = zoneKeyOf(x?.heartRateZoneType ?? x?.heartRateZone);
    const lo = num(x?.minBeatsPerMinute);
    const hi = num(x?.maxBeatsPerMinute);
    if (k && lo !== null && hi !== null && lo > 0 && hi >= lo && hi < 260) out[k] = [Math.round(lo), Math.round(hi)];
  }
  return Object.keys(out).length ? out : null;
}

/** The longest window of one workout's pulse curve the server answers (a very long recording is cut, never refused by Google). */
export const CURVE_MAX_HOURS = 12;
/** At most this many points go to the phone per workout (a one-hour workout then has one point every 30 seconds). */
export const CURVE_POINTS = 150;

/** The filter for the raw pulse samples between two moments (RFC 3339, UTC). */
export const curveFilter = (fromIso, toIso) => `heart_rate.sample_time.physical_time >= "${fromIso}" AND heart_rate.sample_time.physical_time < "${toIso}"`;

/**
 * «Fitbit-Einheiten mit Pulsverlauf» (Noah 01.12.2026): the raw pulse samples of one workout (Google Health «heart-rate» data points, one per
 * few seconds) as a short curve [[minute, bpm], …] from the start of the workout: the samples of equal stretches of time are averaged, so a long
 * workout has at most `max` points. Nothing is invented: a stretch without a sample gets no point. A sample outside 30–240 is dropped as a
 * wrong reading. → { curve, n (samples used), avg, max } or null without a sample.
 */
export function curveOf(points = [], startIso, endIso, max = CURVE_POINTS, tailS = 0) {
  const t0 = Date.parse(startIso);
  const t1 = Date.parse(endIso);
  if (!Number.isFinite(t0) || !Number.isFinite(t1) || t1 <= t0) return null;
  // «Erholung am Ende» (Noah 08.12.2026): with tailS the samples of the minutes AFTER the end come too (at most 5 minutes), as their own points;
  // the average, the highest value and the count are the workout's own.
  const tail = Math.min(300, Math.max(0, Math.round(Number(tailS)) || 0)) * 1000;
  const samples = [];
  const after = [];
  for (const p of points ?? []) {
    const h = p?.heartRate ?? p?.heart_rate;
    const at = Date.parse(h?.sampleTime?.physicalTime ?? '');
    const bpm = num(h?.beatsPerMinute);
    if (!Number.isFinite(at) || at < t0 || at >= t1 + tail || bpm === null || bpm < 30 || bpm > 240) continue;
    (at < t1 ? samples : after).push([at, bpm]);
  }
  if (!samples.length) return null;
  samples.sort((a, b) => a[0] - b[0]);
  const step = Math.max(10_000, Math.ceil((t1 - t0) / Math.max(2, max) / 1000) * 1000);
  const bucket = (list, from) => {
    const buckets = new Map();
    for (const [at, bpm] of list) {
      const k = Math.floor((at - from) / step);
      const b = buckets.get(k) ?? { sum: 0, n: 0 };
      b.sum += bpm;
      b.n += 1;
      buckets.set(k, b);
    }
    return [...buckets.entries()].sort((a, b) => a[0] - b[0]);
  };
  const minute = (ms) => Math.round((ms / 60_000) * 10) / 10;
  const curve = bucket(samples, t0).map(([k, b]) => [minute(k * step + step / 2), Math.round(b.sum / b.n)]);
  const endMin = minute(t1 - t0);
  if (tail) for (const [k, b] of bucket(after, t1)) curve.push([minute(t1 - t0 + k * step + step / 2), Math.round(b.sum / b.n)]);
  const all = samples.map((x) => x[1]);
  return { curve, stepS: step / 1000, n: samples.length, avg: Math.round(all.reduce((a, b) => a + b, 0) / all.length), max: Math.max(...all), ...(tail ? { tailS: tail / 1000, endMin } : {}) };
}

/** The list filters for the daily summaries and the nights that ended in from..to. */
export function listFilter(type, from, to, { clock = false } = {}) {
  const end = nextDay(to);
  const at = clock ? 'T00:00:00' : '';
  if (type === 'sleep') return `sleep.interval.civil_end_time >= "${from}${at}" AND sleep.interval.civil_end_time < "${end}${at}"`;
  if (type === 'exercise') return `exercise.interval.civil_start_time >= "${from}T00:00:00" AND exercise.interval.civil_start_time < "${end}T00:00:00"`;
  const field = type.replaceAll('-', '_');
  return `${field}.date >= "${from}" AND ${field}.date < "${end}"`;
}

/** One night as the app keeps it. */
export function sleepOf(s) {
  const sum = s?.summary ?? {};
  const asleep = num(sum.minutesAsleep);
  if (asleep === null) return null;
  const stage = (type) => num((sum.stagesSummary ?? []).find((x) => x?.type === type)?.minutes);
  const inBed = num(sum.minutesInSleepPeriod);
  return {
    asleepMin: asleep,
    awakeMin: num(sum.minutesAwake),
    start: hhmm(civilOf(s.interval, 'start')?.time),
    end: hhmm(civilOf(s.interval, 'end')?.time),
    deepMin: stage('DEEP'),
    remMin: stage('REM'),
    lightMin: stage('LIGHT'),
    efficiency: inBed ? Math.round((asleep / inBed) * 100) : null,
  };
}

/**
 * A daily summary point of any type: its date and the object that holds the values ({ date, v }), or
 * null. Google wraps each type in a field of its own name (dailyOxygenSaturation, …), so the first
 * object with a date counts.
 */
export function dailyOf(p) {
  for (const v of Object.values(p ?? {})) {
    if (v && typeof v === 'object' && v.date) {
      const date = isoOf(v.date);
      if (date) return { date, v };
    }
  }
  return null;
}

/**
 * Builds the day rows from Google's answers.
 * @param {{ steps?: any[], azm?: any[], sleep?: any[], rhr?: any[], hrv?: any[], kcal?: any[], kcalActive?: any[], hr?: any[], spo2?: any[], breath?: any[], skin?: any[], vo2?: any[], dist?: any[], floors?: any[], alt?: any[], kg?: any[], fat?: any[], levels?: any[], zones?: any[], zoneBounds?: any[], exercise?: any[], stepHours?: any[], hrHours?: any[] }} src
 *   steps/azm: rollupDataPoints; sleep/rhr/hrv: dataPoints of the list call
 * @param {string} from first day (inclusive)
 * @param {string} to last day (inclusive)
 */
export function daysFrom(src, from, to) {
  const rows = new Map();
  const row = (date) => {
    if (!date || date < from || date > to) return null;
    if (!rows.has(date)) rows.set(date, { date });
    return rows.get(date);
  };
  for (const p of src.steps ?? []) {
    const r = row(isoOf(p?.civilStartTime?.date));
    const v = num(p?.steps?.countSum);
    if (r && v !== null) r.steps = v;
  }
  for (const p of src.azm ?? []) {
    const r = row(isoOf(p?.civilStartTime?.date));
    const z = p?.activeZoneMinutes;
    if (!r || !z) continue;
    r.azm = (num(z.sumInFatBurnHeartZone) ?? 0) + (num(z.sumInCardioHeartZone) ?? 0) + (num(z.sumInPeakHeartZone) ?? 0);
  }
  for (const p of src.rhr ?? []) {
    const r = row(isoOf(p?.dailyRestingHeartRate?.date));
    const v = num(p?.dailyRestingHeartRate?.beatsPerMinute);
    if (r && v !== null) r.restingHr = v;
  }
  for (const p of src.hrv ?? []) {
    const r = row(isoOf(p?.dailyHeartRateVariability?.date));
    const v = num(p?.dailyHeartRateVariability?.averageHeartRateVariabilityMilliseconds);
    if (r && v !== null) r.hrvMs = Math.round(v * 10) / 10;
  }
  const kcalOf = (p, ...names) => {
    const v = names.map((n) => p?.[n]).find(Boolean);
    return pick(v, /kcal|calor|energy|sum/i);
  };
  for (const p of src.kcal ?? []) {
    const r = row(isoOf(p?.civilStartTime?.date));
    const v = kcalOf(p, 'totalCalories', 'total_calories');
    if (r && v !== null) r.kcal = Math.round(v);
  }
  for (const p of src.kcalActive ?? []) {
    const r = row(isoOf(p?.civilStartTime?.date));
    const v = kcalOf(p, 'activeEnergyBurned', 'active_energy_burned', 'activeCalories');
    if (r && v !== null) r.kcalActive = Math.round(v);
  }
  for (const p of src.hr ?? []) {
    const r = row(isoOf(p?.civilStartTime?.date));
    const hr = p?.heartRate ?? p?.heart_rate;
    const v = pick(hr, /max/i);
    if (r && v !== null && v > 0) r.hrMax = Math.round(v);
    const lo = num(hr?.beatsPerMinuteMin);
    const avg = num(hr?.beatsPerMinuteAvg);
    if (r && lo !== null && lo > 0) r.hrMin = Math.round(lo);
    if (r && avg !== null && avg > 0) r.hrAvg = Math.round(avg);
  }
  // «Alle Werte» 27.10.2026: one number per day from the daily roll-ups
  const rolled = (list, k, get) => {
    for (const p of list ?? []) {
      const v = get(p);
      if (v === null || v === undefined) continue;
      const r = row(isoOf(p?.civilStartTime?.date));
      if (r) r[k] = v;
    }
  };
  rolled(src.dist, 'distKm', (p) => {
    const mm = num(p?.distance?.millimetersSum);
    return mm === null ? null : Math.round(mm / 1e4) / 100;
  });
  rolled(src.floors, 'floors', (p) => num(p?.floors?.countSum));
  rolled(src.alt, 'climbM', (p) => {
    const mm = num(p?.altitude?.gainMillimetersSum);
    return mm === null ? null : Math.round(mm / 1000);
  });
  rolled(src.kg, 'fitKg', (p) => {
    const g = num(p?.weight?.weightGramsAvg);
    return g === null || g < 20000 || g > 300000 ? null : Math.round(g / 100) / 10;
  });
  rolled(src.fat, 'bodyFat', (p) => {
    const v = num(p?.bodyFat?.bodyFatPercentageAvg);
    return v === null || v <= 0 || v >= 80 ? null : Math.round(v * 10) / 10;
  });
  const LEVELS = { SEDENTARY: 'sed', LIGHTLY_ACTIVE: 'light', MODERATELY_ACTIVE: 'mod', VERY_ACTIVE: 'very' };
  rolled(src.levels, 'levels', (p) => {
    const out = {};
    for (const x of p?.activityLevel?.activityLevelRollupsByActivityLevelType ?? []) {
      const k = LEVELS[x?.activityLevelType];
      const m = minutesOf(x?.totalDuration);
      if (k && m !== null) out[k] = m;
    }
    return Object.keys(out).length ? out : null;
  });
  const ZONES = { LIGHT: 'light', MODERATE: 'mod', VIGOROUS: 'vig', PEAK: 'peak' };
  rolled(src.zones, 'hrZones', (p) => {
    const out = {};
    for (const x of p?.timeInHeartRateZone?.timeInHeartRateZones ?? []) {
      const k = ZONES[x?.heartRateZone];
      const m = minutesOf(x?.duration);
      if (k && m !== null) out[k] = m;
    }
    return Object.keys(out).length ? out : null;
  });
  // VO₂max: the daily value Fitbit estimates (ml/kg/min) and its level («Cardio-Fitness»)
  for (const p of src.vo2 ?? []) {
    const d = p?.dailyVo2Max;
    const v = num(d?.vo2Max);
    if (v === null || v <= 0 || v > 100) continue;
    const r = row(isoOf(d?.date));
    if (!r) continue;
    r.vo2max = Math.round(v * 10) / 10;
    if (typeof d.cardioFitnessLevel === 'string' && d.cardioFitnessLevel) r.vo2level = d.cardioFitnessLevel.slice(0, 30);
    if (d.estimated) r.vo2est = true;
  }
  // «Persönliche Pulszonen» 07.12.2026 «3a»: the zones of the watch for each day
  for (const p of src.zoneBounds ?? []) {
    const d = p?.dailyHeartRateZones ?? p?.daily_heart_rate_zones;
    const date = isoOf(d?.date);
    const b = boundsOfZones(p);
    const r = date && b ? row(date) : null;
    if (r) r.hrBounds = b;
  }
  // the Fitbit workouts of the day, at most 20, by start
  for (const p of src.exercise ?? []) {
    const e = exerciseOf(p?.exercise);
    const r = e ? row(e.date) : null;
    if (!r) continue;
    const { date: _d, ...one } = e;
    r.exercises = [...(r.exercises ?? []), one].sort((a, b) => String(a.start).localeCompare(String(b.start))).slice(0, 20);
  }
  // per hour: steps and the mean pulse, 24 places per day (null: no value in that hour)
  const hourly = (list, k, get) => {
    for (const p of list ?? []) {
      const at = localHour(p?.startTime);
      const v = get(p);
      if (!at || v === null) continue;
      const r = row(at.date);
      if (!r) continue;
      if (!r[k]) r[k] = Array(24).fill(null);
      r[k][at.hour] = v;
    }
  };
  hourly(src.stepHours, 'stepH', (p) => num(p?.steps?.countSum));
  hourly(src.hrHours, 'hrH', (p) => {
    const v = num(p?.heartRate?.beatsPerMinuteAvg);
    return v === null || v <= 0 ? null : Math.round(v);
  });
  // the field Google documents (health.googleapis.com discovery, v4), else a tolerant pick
  const daily = (list, k, field, re, ok) => {
    for (const p of list ?? []) {
      const d = dailyOf(p);
      const v = d ? (num(d.v[field]) ?? pick(d.v, re)) : null;
      if (v === null || !ok(v)) continue;
      const r = row(d.date);
      if (r) r[k] = Math.round(v * 10) / 10;
    }
  };
  daily(src.spo2, 'spo2', 'averagePercentage', /^average/i, (v) => v >= 70 && v <= 100);
  daily(src.breath, 'breath', 'breathsPerMinute', /breath/i, (v) => v >= 4 && v <= 40);
  // skin temperature: the night against your baseline (nightlyTemperatureCelsius − baselineTemperatureCelsius)
  for (const p of src.skin ?? []) {
    const d = dailyOf(p);
    const night = num(d?.v?.nightlyTemperatureCelsius);
    const base = num(d?.v?.baselineTemperatureCelsius);
    if (night === null || base === null || Math.abs(night - base) > 5) continue;
    const r = row(d.date);
    if (r) r.skinTemp = Math.round((night - base) * 100) / 100;
  }
  // Per wake-up day the main sleep wins; without one, the longest night (naps never count).
  const best = new Map();
  for (const p of src.sleep ?? []) {
    const s = p?.sleep;
    if (!s || s.metadata?.nap) continue;
    const date = civilOf(s.interval, 'end')?.date ?? null;
    const night = sleepOf(s);
    if (!date || !night) continue;
    const old = best.get(date);
    const main = !!s.metadata?.mainSleep;
    if (!old || (main && !old.main) || (main === old.main && night.asleepMin > old.night.asleepMin)) best.set(date, { main, night });
  }
  for (const [date, { night }] of best) {
    const r = row(date);
    if (r) r.sleep = night;
  }
  return [...rows.values()].sort((a, b) => a.date.localeCompare(b.date));
}
