/**
 * Erinnerungen aufs Handy (Web-Push): the pure parts of api/push.js.
 *
 * The app sends the list of its next reminders (only the ones switched on, Noah «2b»), each with its
 * time and its words, already in the app's language. The server keeps them until they are due, sends
 * them and forgets them. The weather warning on the tour day (Noah «3a») is checked on the morning
 * itself: the server asks Open-Meteo and sends a message only for a storm, heat, ice or a thunderstorm.
 * «Glätte» (Paket Wetter, 0.172+): ice = the coldest hour at or below ICE_C with rain or snow that day;
 * a weather check with only: ['ice'] (the morning ice warning at home) tells only of ice.
 * No quiet hours (Noah «4b»).
 *
 * Storage (Upstash Redis): push:dev:<sha256 of the phone's code> = the phone's record, push:devs =
 * the set of those keys, push:next = the earliest time anything is due (so the tick every minute
 * costs one read when nothing is due).
 */
import { createHash } from 'node:crypto';

export const MAX_ITEMS = 200;
export const MAX_WEATHER = 40;
export const STALE_MS = 6 * 3600 * 1000; // a message more than 6 hours late is not sent any more
export const KEEP_S = 60 * 24 * 3600; // a phone that has not sent its list for 60 days is forgotten
export const GUST_KMH = 60;
export const THUNDER = [95, 96, 99];
export const ICE_C = 1;
export const ICE_WET_MM = 0.2;
/** Freezing drizzle and rain, snow and snow showers (WMO codes). */
export const FREEZE = [56, 57, 66, 67, 71, 73, 75, 77, 85, 86];
export const REASONS = ['thunder', 'ice', 'storm', 'heat'];
/** The kinds of a weather check that have their own words and look: the morning fog line («Nebelgrenze am Morgen») and the evening night temperature. */
export const CHECKS = [...REASONS, 'fog', 'night'];
/* Wetter-Wecker (Paket G, Noah 19.10.2026): a planned tour is watched twice a day until the day before. */
export const WATCH_MAX_DAYS = 5;
export const WATCH_EVERY_MS = 12 * 3600 * 1000;
export const WATCH_SPAN = 3; // a better window is looked for up to 3 days before or after
export const GOOD = { rainMm: 2, rainPct: 50, gustKmh: 50, minC: 5 };
/* Regen-Warnung unterwegs (Paket G): while riding, every 15 min a look at the next 45 min at the expected place. */
export const RAIN_MAX_TRIPS = 5;
export const RAIN_MAX_POINTS = 120;
export const RAIN_EVERY_MS = 15 * 60 * 1000;
export const RAIN_QUIET_MS = 2 * 3600 * 1000; // after a warning, 2 hours quiet for that tour
export const RAIN_MM = 0.3; // per quarter hour
/* Ozon und Pollen (Paket G): «strong» from the Swiss classes (pollen grains/m³), ozone from the Swiss limit (µg/m³). */
export const OZONE_HIGH = 180;
export const POLLEN = [
  { key: 'birch', field: 'birch_pollen', strong: 70 },
  { key: 'alder', field: 'alder_pollen', strong: 70 },
  { key: 'grass', field: 'grass_pollen', strong: 50 },
  { key: 'mugwort', field: 'mugwort_pollen', strong: 15 },
  { key: 'ragweed', field: 'ragweed_pollen', strong: 10 },
];

export const devKey = (token) => `push:dev:${createHash('sha256').update(String(token)).digest('hex')}`;

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** The phone's subscription as the browser gives it; null when it is not one. */
export function cleanSub(sub) {
  const endpoint = str(sub?.endpoint, 1000);
  const p256dh = str(sub?.keys?.p256dh, 200);
  const auth = str(sub?.keys?.auth, 100);
  if (!/^https:\/\//.test(endpoint) || !p256dh || !auth) return null;
  return { endpoint, keys: { p256dh, auth } };
}

/** One reminder: { key, at (ms), title, body, url }; null when something needed is missing. */
export function cleanItem(x) {
  const at = num(x?.at);
  const title = str(x?.title, 80);
  const key = str(x?.key, 100);
  if (at == null || !title || !key) return null;
  const url = str(x?.url, 200);
  return { key, at, title, body: str(x?.body, 240), url: url.startsWith('#/') ? url : '#/' };
}

/** One weather check: { key, at (ms), date, lat, lon, title, url }. */
export function cleanWeather(x) {
  const at = num(x?.at);
  const lat = num(x?.lat);
  const lon = num(x?.lon);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(x?.date ?? '') ? x.date : '';
  const key = str(x?.key, 100);
  if (at == null || lat == null || lon == null || Math.abs(lat) > 90 || Math.abs(lon) > 180 || !date || !key) return null;
  const url = str(x?.url, 200);
  const only = Array.isArray(x?.only) ? [...new Set(x.only.filter((r) => CHECKS.includes(r)))] : [];
  // «Nebelgrenze am Morgen»: up to 8 rides near home with their highest point, nearest first (the suggestion above the fog)
  const spots = (Array.isArray(x?.spots) ? x.spots : []).map((o) => ({ name: str(o?.name, 40), m: num(o?.m) })).filter((o) => o.name && o.m != null && o.m >= 0 && o.m <= 5000).slice(0, 8);
  return { key, at, date, lat, lon, title: str(x?.title, 80), url: url.startsWith('#/') ? url : '#/', ...(only.length ? { only } : {}), ...(only.includes('fog') && spots.length ? { spots } : {}) };
}

/** One Wetter-Wecker watch (Paket G): { key, at (ms, first check), date, days, lat, lon, title, url }. */
export function cleanWatch(x) {
  const w = cleanWeather(x);
  if (!w) return null;
  const days = Number.isInteger(x?.days) ? Math.min(Math.max(x.days, 1), WATCH_MAX_DAYS) : 1;
  return { ...w, days };
}

/** One rain watch on the way (Paket G): { key, title, url, points: [{ at, lat, lon }] } (expected place every 30 min). */
export function cleanRain(x) {
  const key = str(x?.key, 100);
  const points = (Array.isArray(x?.points) ? x.points : [])
    .map((p) => ({ at: num(p?.at), lat: num(p?.lat), lon: num(p?.lon) }))
    .filter((p) => p.at != null && p.lat != null && p.lon != null && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180)
    .sort((a, b) => a.at - b.at)
    .slice(0, RAIN_MAX_POINTS);
  if (!key || !points.length) return null;
  const url = str(x?.url, 200);
  return { key, at: points[0].at, title: str(x?.title, 80), url: url.startsWith('#/') ? url : '#/', points };
}

/** Which air values to watch (Paket G «Ozon und Pollen»): { ozone, pollen: [kinds] }. */
export function cleanAir(a) {
  return { ozone: a?.ozone !== false, pollen: (Array.isArray(a?.pollen) ? a.pollen : POLLEN.map((p) => p.key)).filter((k) => POLLEN.some((p) => p.key === k)) };
}

/** The words of the weather messages, «{temp}», «{trip}», «{day}» filled in by the server. */
export function cleanTexts(t) {
  const out = { storm: str(t?.storm, 200), heat: str(t?.heat, 200), thunder: str(t?.thunder, 200), ice: str(t?.ice, 200), title: str(t?.title, 80), ititle: str(t?.ititle, 80) };
  for (const k of ['turn', 'good', 'window', 'bad', 'better', 'wtitle', 'rain', 'rtitle', 'ozone', 'pollen', 'fogtitle', 'fog', 'fogcloud', 'fogclear', 'fogspot', 'ntitle', 'night', 'nightfrost', 'nightwarm', 'nightcold']) out[k] = str(t?.[k], 200);
  out.pollenNames = Object.fromEntries(POLLEN.map((p) => [p.key, str(t?.pollenNames?.[p.key], 30)]));
  out.wdays = (Array.isArray(t?.wdays) ? t.wdays : []).slice(0, 7).map((d) => str(d, 6));
  return out;
}

/* «HFV in den Vordergrund» (Noah 29.11.2026 «2b»): in the morning the server asks Fitbit for the HRV of the night and says it once, when it is high. */
export const MAX_HFV = 4;
export const HFV_RETRY_MS = 30 * 60 * 1000; // the night is not there yet (the watch has not synced): look again in 30 minutes
export const HFV_MAX_WINDOW_MS = 12 * 3600 * 1000;
export const HFV_DONE_KEEP = 14;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * «Neue Bestwerte» (Noah 13.12.2026): the tiers of a best, in days («as good as not for so many days»); 0 is a record (never before).
 * The app sends per value the numbers a night must beat per tier (src/lib/auswerten/bestwert.js bestLimits): limits, never the value of a day.
 */
export const BEST_TIERS = [60, 90, 180, 365, 0];
export const BEST_DIR = { rhr: 'low', hrv: 'high' };
const cleanLimits = (list) =>
  (Array.isArray(list) ? list : [])
    .map((x) => ({ days: num(x?.days), limit: num(x?.limit) }))
    .filter((x) => x.days != null && BEST_TIERS.includes(x.days) && x.limit != null && x.limit > 0 && x.limit < 400)
    .slice(0, BEST_TIERS.length);
/** The words of a best: { title, rhr: { '60': …, '0': … }, hrv: { … } }; a missing line is left out (that tier says nothing). */
function cleanBest(b) {
  if (!b || typeof b !== 'object') return null;
  const title = str(b.title, 80);
  const out = { title, rhr: cleanLimits(b.rhr), hrv: cleanLimits(b.hrv), lines: { rhr: {}, hrv: {} } };
  for (const k of ['rhr', 'hrv']) for (const d of BEST_TIERS) out.lines[k][d] = str(b.lines?.[k]?.[d], 200);
  if (!title || (!out.rhr.length && !out.hrv.length)) return null;
  return out;
}
/** The longest tier a value beats (days, 0 = a record) or null. The same rule as tierOf() in the app. */
export function bestTier(key, value, limits) {
  if (!BEST_DIR[key] || !Number.isFinite(value)) return null;
  const low = BEST_DIR[key] === 'low';
  let got = null;
  let rank = -1;
  for (const { days, limit } of limits ?? []) {
    const r = days === 0 ? Infinity : days;
    if ((low ? value < limit : value > limit) && r > rank) {
      got = days;
      rank = r;
    }
  }
  return got;
}

/**
 * One check of a morning: { key, at (ms, first look), until (ms, last look), date, limit (ms, or null), title, body, url, best }. The body has «{v}» for
 * the value of the HRV (and «{min}» for the limit); null when something needed is missing. The limit is the one number the person set (or learned),
 * never a health value. `best` (optional) adds the personal bests of the resting pulse and the HRV (cleanBest); then the limit may be null (only bests).
 */
export function cleanHfv(x) {
  const at = num(x?.at);
  const until = num(x?.until);
  const limit = num(x?.limit);
  const key = str(x?.key, 100);
  const date = DAY_RE.test(x?.date ?? '') ? x.date : '';
  const title = str(x?.title, 80);
  const body = str(x?.body, 200);
  const best = x?.best ? cleanBest(x.best) : null;
  const limitOk = limit != null ? limit >= 30 && limit <= 250 : !!best;
  if (at == null || until == null || until <= at || until - at > HFV_MAX_WINDOW_MS || !limitOk || !key || !date || !title || (!body && !best)) return null;
  const url = str(x?.url, 200);
  return { key, at, until, date, limit, title, body, url: url.startsWith('#/') ? url : '#/', ...(best ? { best } : {}) };
}

/**
 * A new list keeps what the server already knows: the next look time of a check that is still waiting for the night, and the days already dealt with
 * (only dates, no values: a day is «done» whether the HRV was high or not, so a resend of the app never sends a second message).
 */
export function keepHfv(fresh = [], old = [], done = []) {
  const by = new Map((old ?? []).map((h) => [h.key, h]));
  const dealt = new Set(done ?? []);
  return fresh.filter((h) => !dealt.has(h.date)).map((h) => (by.has(h.key) ? { ...h, at: by.get(h.key).at } : h));
}

/**
 * What to do with a check that is due at time t, given the value of the night (ms) or null when Fitbit has none yet.
 * → { act: 'send', msg } | { act: 'quiet' } (looked, not high) | { act: 'wait', at } | { act: 'drop' } (the window is over).
 */
export function hfvStep(h, value, t) {
  if (t > h.until) return { act: 'drop' };
  if (value == null || !Number.isFinite(value)) return { act: 'wait', at: t + HFV_RETRY_MS };
  if (value < h.limit) return { act: 'quiet' };
  const fill = (s) => s.replaceAll('{v}', String(Math.round(value))).replaceAll('{min}', String(Math.round(h.limit)));
  return { act: 'send', msg: { title: h.title, body: fill(h.body), url: h.url, tag: h.key } };
}

/**
 * What to do with a due check of the morning, given the values of the night { hrv, rhr } (ms / bpm, null when Fitbit has none yet).
 * A check without `best` is the old HRV check (hfvStep). With `best`: the bests of the resting pulse and the HRV go into ONE message
 * (the title of the bests); a high HRV that is no best adds its old sentence to it. Waits for the values until the last half hour of the window,
 * then says what it has. → { act: 'send', msg, bests: ['rhr' | 'hrv'] } | { act: 'quiet' } | { act: 'wait', at } | { act: 'drop' }
 */
export function morningStep(h, v, t) {
  if (!h.best) return hfvStep(h, v?.hrv ?? null, t);
  if (t > h.until) return { act: 'drop' };
  const hrv = Number.isFinite(v?.hrv) ? v.hrv : null;
  const rhr = Number.isFinite(v?.rhr) ? v.rhr : null;
  const needHrv = h.limit != null || h.best.hrv.length > 0;
  const needRhr = h.best.rhr.length > 0;
  if (((needHrv && hrv == null) || (needRhr && rhr == null)) && t + HFV_RETRY_MS <= h.until) return { act: 'wait', at: t + HFV_RETRY_MS };
  const fill = (s, x) => s.replaceAll('{v}', String(Math.round(x))).replaceAll('{min}', String(Math.round(h.limit ?? 0)));
  const lines = [];
  const bests = [];
  for (const [key, x] of [['rhr', rhr], ['hrv', hrv]]) {
    const tier = x == null ? null : bestTier(key, x, h.best[key]);
    const line = tier == null ? '' : h.best.lines[key][tier];
    if (line) {
      lines.push(fill(line, x));
      bests.push(key);
    }
  }
  if (hrv != null && h.limit != null && hrv >= h.limit && !bests.includes('hrv') && h.body) lines.push(fill(h.body, hrv));
  if (!lines.length) return { act: 'quiet' };
  return { act: 'send', msg: { title: bests.length ? h.best.title : h.title, body: lines.join(' ').slice(0, 240), url: h.url, tag: h.key }, bests };
}

/**
 * «Wochen-Zusammenfassung der Bestwerte» (Noah 13.12.2026 «E»): one message on the Sunday evening, only when the week had a best.
 * { key, at, until, date (the Sunday), title, body ({n} = how many days, {days} = which), url }; the server counts the days it told a best
 * (rec.bestLog: only the day and the kind, never a value).
 */
export const MAX_SUM = 2;
export const SUM_KEEP = 14;
export function cleanSum(x) {
  const at = num(x?.at);
  const until = num(x?.until);
  const key = str(x?.key, 100);
  const date = DAY_RE.test(x?.date ?? '') ? x.date : '';
  const title = str(x?.title, 80);
  const body = str(x?.body, 200);
  if (at == null || until == null || until <= at || until - at > HFV_MAX_WINDOW_MS || !key || !date || !title || !body) return null;
  const url = str(x?.url, 200);
  return { key, at, until, date, title, body, url: url.startsWith('#/') ? url : '#/' };
}
export function keepSum(fresh = [], old = [], done = []) {
  const by = new Map((old ?? []).map((h) => [h.key, h]));
  const dealt = new Set(done ?? []);
  return fresh.filter((h) => !dealt.has(h.date)).map((h) => (by.has(h.key) ? { ...h, at: by.get(h.key).at } : h));
}
const dayMs = (d) => Date.parse(`${d}T12:00:00Z`);
/** The message of the week or null: the days of the 7 days up to `date` on which a best was told, in the words of the app (wdays: Sun … Sat). */
export function sumMessage(s, log, wdays = []) {
  const days = [...new Set((log ?? []).map((e) => e?.d).filter((d) => DAY_RE.test(d ?? '') && dayMs(d) <= dayMs(s.date) && dayMs(d) > dayMs(s.date) - 7 * 864e5))].sort();
  if (!days.length) return null;
  const names = days.map((d) => wdays[new Date(dayMs(d)).getUTCDay()] || d.slice(5)).join(', ');
  return { title: s.title, body: s.body.replaceAll('{n}', String(days.length)).replaceAll('{days}', names).slice(0, 240), url: s.url, tag: s.key };
}
/** What the bestLog keeps: the days with a best told (a day and a kind, no value), the newest SUM_KEEP days. */
export const keepBestLog = (log, add = []) => {
  const all = [...(Array.isArray(log) ? log : []), ...add].filter((e) => DAY_RE.test(e?.d ?? '') && BEST_DIR[e?.k]);
  const seen = new Set();
  const out = [];
  for (const e of all.sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0))) {
    const id = `${e.d}:${e.k}`;
    if (!seen.has(id)) {
      seen.add(id);
      out.push({ d: e.d, k: e.k });
    }
  }
  const days = [...new Set(out.map((e) => e.d))].slice(0, SUM_KEEP);
  return out.filter((e) => days.includes(e.d));
};

/** What the app sent, made safe. → { items, weather, texts, hotC } */
export function cleanList(body) {
  const items = (Array.isArray(body?.items) ? body.items : []).map(cleanItem).filter(Boolean).slice(0, MAX_ITEMS);
  const weather = (Array.isArray(body?.weather) ? body.weather : []).map(cleanWeather).filter(Boolean).slice(0, MAX_WEATHER);
  const watch = (Array.isArray(body?.watch) ? body.watch : []).map(cleanWatch).filter(Boolean).slice(0, MAX_WEATHER);
  const rain = (Array.isArray(body?.rain) ? body.rain : []).map(cleanRain).filter(Boolean).slice(0, RAIN_MAX_TRIPS);
  const hfv = (Array.isArray(body?.hfv) ? body.hfv : []).map(cleanHfv).filter(Boolean).slice(0, MAX_HFV);
  const sum = (Array.isArray(body?.sum) ? body.sum : []).map(cleanSum).filter(Boolean).slice(0, MAX_SUM);
  const hot = num(body?.hotC);
  return { items, weather, watch, rain, hfv, sum, air: body?.air ? cleanAir(body.air) : null, texts: cleanTexts(body?.texts), hotC: hot != null && hot >= 15 && hot <= 45 ? hot : 30 };
}

/**
 * A new list keeps what the server already learned about a watch (its last verdict and the window it
 * told of) and its next check time, so a resend of the app does not repeat a message.
 */
export function keepWatch(fresh = [], old = []) {
  const by = new Map((old ?? []).map((w) => [w.key, w]));
  return fresh.map((w) => {
    const o = by.get(w.key);
    return o ? { ...w, at: o.at, last: o.last ?? null, alt: o.alt ?? null } : { ...w, last: null, alt: null };
  });
}

/** The same for the rain watches: the next check and the last warning stay. */
export function keepRain(fresh = [], old = []) {
  const by = new Map((old ?? []).map((w) => [w.key, w]));
  return fresh.map((w) => {
    const o = by.get(w.key);
    return o ? { ...w, at: Math.max(w.at, o.at ?? 0), warned: o.warned ?? 0 } : { ...w, warned: 0 };
  });
}

/** The earliest time anything of this record is due, or null. */
export const nextAt = (rec) => Math.min(Infinity, ...(rec?.items ?? []).map((i) => i.at), ...(rec?.weather ?? []).map((w) => w.at), ...(rec?.watch ?? []).map((w) => w.at), ...(rec?.rain ?? []).map((w) => w.at), ...(rec?.hfv ?? []).map((w) => w.at), ...(rec?.sum ?? []).map((w) => w.at));

/** Split into what is due now (and not stale), what is stale (dropped) and what waits. */
export function split(list, now) {
  const due = [];
  const wait = [];
  for (const x of list ?? []) {
    if (x.at > now) wait.push(x);
    else if (now - x.at <= STALE_MS) due.push(x);
  }
  return { due, wait };
}

/** Open-Meteo's daily answer for one day → the reasons to warn, in the order of REASONS: thunder, ice, storm, heat. */
export function weatherReasons(daily, date, hotC = 30) {
  const i = (daily?.time ?? []).indexOf(date);
  if (i < 0) return { reasons: [], tmax: null, tmin: null };
  const tmax = daily.temperature_2m_max?.[i] ?? null;
  const tmin = daily.temperature_2m_min?.[i] ?? null;
  const gust = daily.wind_gusts_10m_max?.[i] ?? null;
  const code = daily.weather_code?.[i] ?? null;
  const wet = (daily.precipitation_sum?.[i] ?? 0) >= ICE_WET_MM || FREEZE.includes(code);
  const reasons = [];
  if (THUNDER.includes(code)) reasons.push('thunder');
  if (tmin != null && tmin <= ICE_C && wet) reasons.push('ice');
  if (gust != null && gust >= GUST_KMH) reasons.push('storm');
  if (tmax != null && tmax >= hotC) reasons.push('heat');
  return { reasons, tmax, tmin };
}

/** The forecast address for one place and day (free, no key). */
export const forecastUrl = (w) =>
  `https://api.open-meteo.com/v1/forecast?latitude=${w.lat.toFixed(3)}&longitude=${w.lon.toFixed(3)}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,wind_gusts_10m_max,weather_code&timezone=Europe%2FZurich&start_date=${w.date}&end_date=${w.date}`;

/**
 * The message of a weather warning: the first reason (thunder, ice, storm, heat) that has words, or null.
 * A check with only (the ice warning at home) looks at those reasons alone. {temp} = the warmest hour,
 * for ice the coldest.
 */
export function weatherMessage(w, verdict, texts) {
  const r = verdict.reasons.find((x) => (!w.only || w.only.includes(x)) && texts[x]);
  if (!r) return null;
  const temp = r === 'ice' ? verdict.tmin : verdict.tmax;
  const body = texts[r].replace('{temp}', temp != null ? String(Math.round(temp)) : '');
  return { title: w.title || (w.only ? texts.ititle : '') || texts.title || 'Pack Generator', body, url: w.url, tag: w.key };
}

/* ---------- Wetter-Wecker (Paket G) ---------- */

const ymdAdd = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
/** Today in Zurich (the server runs in UTC). */
export const zurichDay = (ms) => new Date(ms).toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });

/** The forecast address for the tour days and up to 3 days around them (free, no key). */
export function watchUrl(w, today) {
  let from = ymdAdd(w.date, -WATCH_SPAN);
  if (from < ymdAdd(today, 1)) from = ymdAdd(today, 1);
  const to = ymdAdd(w.date, w.days - 1 + WATCH_SPAN);
  return `https://api.open-meteo.com/v1/forecast?latitude=${w.lat.toFixed(3)}&longitude=${w.lon.toFixed(3)}&daily=temperature_2m_max,wind_gusts_10m_max,weather_code,precipitation_sum,precipitation_probability_max&timezone=Europe%2FZurich&start_date=${from}&end_date=${to}`;
}

/** Is one forecast day good for a tour? Dry, no thunder, no storm, not too cold. null when unknown. */
export function dayGood(daily, day) {
  const i = (daily?.time ?? []).indexOf(day);
  if (i < 0) return null;
  const v = (k) => daily[k]?.[i] ?? null;
  if (THUNDER.includes(v('weather_code'))) return false;
  if ((v('precipitation_sum') ?? 0) >= GOOD.rainMm) return false;
  if ((v('precipitation_probability_max') ?? 0) >= GOOD.rainPct) return false;
  if ((v('wind_gusts_10m_max') ?? 0) >= GOOD.gustKmh) return false;
  if (v('temperature_2m_max') != null && v('temperature_2m_max') < GOOD.minC) return false;
  return true;
}

/**
 * The verdict for a watched tour: 'good' when every tour day looks good, 'bad' when one does not,
 * null when the forecast does not reach it yet. alt = the first other start day (up to 3 days before or
 * after, from tomorrow on) whose days all look good, or null.
 */
export function watchVerdict(daily, w, today) {
  const days = Array.from({ length: w.days }, (_, i) => ymdAdd(w.date, i));
  const tour = days.map((d) => dayGood(daily, d));
  if (tour.some((g) => g == null)) return { verdict: null, alt: null };
  const verdict = tour.every(Boolean) ? 'good' : 'bad';
  let alt = null;
  if (verdict === 'bad')
    for (const n of [1, -1, 2, -2, 3, -3]) {
      const start = ymdAdd(w.date, n);
      if (start <= today) continue;
      if (Array.from({ length: w.days }, (_, i) => dayGood(daily, ymdAdd(start, i))).every((g) => g === true)) {
        alt = start;
        break;
      }
    }
  return { verdict, alt };
}

/**
 * What to tell (Noah «Wetter-Wecker»: when a good window comes or the weather turns):
 * - first look, good: nothing; first look, bad: 'bad' (with the better day, if any)
 * - good → bad: 'turn'; bad → good: 'good'
 * - still bad, a better day shows up that was not told yet: 'window'
 * → { kind, alt } or null
 */
export function watchNews(prev, verdict, alt, prevAlt) {
  if (!verdict) return null;
  if (verdict === 'good') return prev === 'bad' ? { kind: 'good', alt: null } : null;
  if (prev == null) return { kind: 'bad', alt };
  if (prev === 'good') return { kind: 'turn', alt };
  if (alt && alt !== prevAlt) return { kind: 'window', alt };
  return null;
}

/** The message of a watch: the words for its kind, plus the better day when there is one. */
export function watchMessage(w, news, texts) {
  let body = texts?.[news.kind];
  if (!body) return null;
  const dayWord = (day) => {
    const wd = texts.wdays?.[new Date(`${day}T12:00:00Z`).getUTCDay()] ?? '';
    return `${wd ? `${wd} ` : ''}${+day.slice(8, 10)}.${+day.slice(5, 7)}.`;
  };
  body = body.replace('{trip}', w.title || '').replace('{day}', news.alt ? dayWord(news.alt) : '');
  if ((news.kind === 'bad' || news.kind === 'turn') && news.alt && texts.better) body = `${body} ${texts.better.replace('{day}', dayWord(news.alt))}`;
  return { title: texts.wtitle || texts.title || 'Pack Generator', body: body.trim(), url: w.url, tag: w.key };
}

/* ---------- Regen-Warnung unterwegs (Paket G) ---------- */

/** The expected place now: the last point at or before now, if the ride is on (until 30 min after the last point). */
export function placeNow(w, now) {
  const last = w.points.at(-1);
  if (!last || now < w.points[0].at || now > last.at + 30 * 60 * 1000) return null;
  return [...w.points].reverse().find((p) => p.at <= now) ?? null;
}

/** The 15-minute rain for the next hour at a place (free, no key). */
export const rainUrl = (p) =>
  `https://api.open-meteo.com/v1/forecast?latitude=${p.lat.toFixed(3)}&longitude=${p.lon.toFixed(3)}&minutely_15=precipitation&forecast_minutely_15=4&timezone=UTC`;

/**
 * Rain coming? Dry now (the first quarter under 0.1 mm), rain from RAIN_MM in one of the next three
 * quarters → minutes until it starts (15, 30, 45), else null.
 */
export function rainSoon(m15) {
  const p = m15?.precipitation ?? [];
  if (p.length < 2 || (p[0] ?? 0) >= 0.1) return null;
  for (let i = 1; i < Math.min(4, p.length); i++) if ((p[i] ?? 0) >= RAIN_MM) return i * 15;
  return null;
}

/** The message of a rain warning. */
export function rainMessage(w, minutes, texts) {
  if (!texts?.rain) return null;
  return { title: texts.rtitle || texts.title || 'Pack Generator', body: texts.rain.replace('{trip}', w.title || '').replace('{min}', String(minutes)), url: w.url, tag: w.key };
}

/* ---------- Ozon und Pollen (Paket G) ---------- */

/** The air-quality address for one place and day (free, no key; Europe). */
export const airUrl = (w) =>
  `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${w.lat.toFixed(3)}&longitude=${w.lon.toFixed(3)}&hourly=ozone,${POLLEN.map((p) => p.field).join(',')}&timezone=Europe%2FZurich&start_date=${w.date}&end_date=${w.date}`;

/**
 * The air of one day: { ozone (max µg/m³), pollen: [{ key, max }] strong ones only, as chosen }.
 * hourly: Open-Meteo's answer; prefs: cleanAir.
 */
export function airVerdict(hourly, date, prefs = { ozone: true, pollen: POLLEN.map((p) => p.key) }) {
  const idx = (hourly?.time ?? []).map((x, i) => (String(x).startsWith(date) ? i : -1)).filter((i) => i >= 0);
  const max = (field) => {
    const v = idx.map((i) => hourly[field]?.[i]).filter((x) => typeof x === 'number');
    return v.length ? Math.max(...v) : null;
  };
  const oz = max('ozone');
  const pollen = POLLEN.filter((p) => prefs.pollen.includes(p.key))
    .map((p) => ({ key: p.key, max: max(p.field) }))
    .filter((p) => p.max != null && p.max >= POLLEN.find((x) => x.key === p.key).strong);
  return { ozone: prefs.ozone && oz != null && oz >= OZONE_HIGH ? Math.round(oz) : null, pollen };
}

/** The air words for a message («Viel Ozon …», «Starker Pollenflug: Birke, Gräser.»), or ''. */
export function airText(v, texts) {
  const out = [];
  if (v.ozone != null && texts?.ozone) out.push(texts.ozone.replace('{n}', String(v.ozone)));
  if (v.pollen.length && texts?.pollen) out.push(texts.pollen.replace('{list}', v.pollen.map((p) => texts.pollenNames?.[p.key] || p.key).join(', ')));
  return out.join(' ');
}

/* ---------- Nebelgrenze am Morgen (Noah 05.11.2026 «1a 2b 3a») ---------- */

/** The pressure levels (hPa) of the air layers, the hour of the look (local) and the rules; the same as src/lib/wetter/nebelgrenze.js (tests/push-fog.test.js keeps them equal). */
export const FOG_LEVELS = [1000, 975, 950, 925, 900, 850];
export const FOG_HOUR = 8;
const FOG = { damp: 90, topAt: 85, lowCloud: 70, startsWithin: 1200, capLapse: -0.3, sunBelow: 50, step: 100, above: 100 };

/** The air layers for one place and day (free, no key). */
export const fogUrl = (w) => {
  const hourly = ['temperature_2m', 'relative_humidity_2m', 'cloud_cover_low', 'cloud_cover_mid', 'cloud_cover_high'];
  for (const l of FOG_LEVELS) hourly.push(`temperature_${l}hPa`, `relative_humidity_${l}hPa`, `geopotential_height_${l}hPa`);
  return `https://api.open-meteo.com/v1/forecast?latitude=${w.lat.toFixed(3)}&longitude=${w.lon.toFixed(3)}&hourly=${hourly.join(',')}&timezone=Europe%2FZurich&start_date=${w.date}&end_date=${w.date}`;
};

/**
 * The fog line at FOG_HOUR of a day → { top (m above sea level, rounded to 100), above: 'sun' | 'cloud' | null } (a fog deck),
 * { top: null } (no deck) or null (no values). The damp layer (humidity 90 % or more) under low cloud, its top where the humidity
 * falls through 85 %, capped by an inversion; a deep rain cloud gives none.
 */
export function fogVerdict(j, date, hour = FOG_HOUR) {
  const h = j?.hourly ?? {};
  const i = (h.time ?? []).indexOf(`${date}T${String(hour).padStart(2, '0')}:00`);
  const elev = num(j?.elevation);
  if (i < 0 || elev == null) return null;
  const v = (k) => num(h[k]?.[i]);
  const low = v('cloud_cover_low');
  if (low == null) return null;
  const pts = [];
  if (v('temperature_2m') != null && v('relative_humidity_2m') != null) pts.push({ z: elev, t: v('temperature_2m'), rh: v('relative_humidity_2m') });
  for (const l of FOG_LEVELS) {
    const z = v(`geopotential_height_${l}hPa`);
    const t = v(`temperature_${l}hPa`);
    const rh = v(`relative_humidity_${l}hPa`);
    if (z != null && t != null && rh != null && z > elev + 30) pts.push({ z, t, rh });
  }
  pts.sort((a, b) => a.z - b.z);
  if (pts.length < 2) return null;
  if (low < FOG.lowCloud) return { top: null };
  const first = pts.findIndex((p) => p.rh >= FOG.damp && p.z - elev <= FOG.startsWithin);
  if (first < 0) return { top: null };
  let k = first;
  while (k + 1 < pts.length && pts[k + 1].rh >= FOG.damp) k++;
  const n = pts[k + 1];
  if (!n) return { top: null };
  const a = pts[k];
  if (((n.t - a.t) / (n.z - a.z)) * 100 < FOG.capLapse) return { top: null };
  const frac = Math.min(1, Math.max(0, (a.rh - FOG.topAt) / (a.rh - n.rh)));
  const top = Math.max(0, Math.round((a.z + frac * (n.z - a.z)) / FOG.step) * FOG.step);
  const mid = v('cloud_cover_mid');
  const high = v('cloud_cover_high');
  return { top, above: mid != null && high != null ? (Math.max(mid, high) < FOG.sunBelow ? 'sun' : 'cloud') : null };
}

/**
 * The morning message about the fog line: fog with sun above («Low fog up to about {top} m, sun from {above} m.», plus a ride above
 * the fog from the app's list when one reaches 100 m higher), fog with cloud above, or no fog («time to shine»). null without words.
 */
export function fogMessage(w, v, texts) {
  if (!v) return null;
  let body;
  if (v.top == null) body = texts?.fogclear;
  else if (v.above === 'sun') {
    body = texts?.fog?.replace('{top}', String(v.top)).replace('{above}', String(v.top + FOG.above));
    const spot = (w.spots ?? []).find((s) => s.m >= v.top + FOG.above);
    if (body && spot && texts?.fogspot) body = `${body} ${texts.fogspot.replace('{name}', spot.name).replace('{m}', String(Math.round(spot.m)))}`;
  } else body = texts?.fogcloud?.replace('{top}', String(v.top));
  if (!body) return null;
  return { title: texts?.fogtitle || texts?.title || 'Pack Generator', body, url: w.url, tag: w.key };
}

/* ---------- Nachttemperatur am Abend (Noah 06.11.2026 «5a»: Abend-Push später, «push ja») ---------- */

/** The night and the words of its hints; the same as src/lib/wetter/nacht.js (tests/push-night.test.js keeps them equal). */
export const NIGHT_FROM = 18;
export const NIGHT_TO = 8;
export const NIGHT_MIN_HOURS = 10;
export const NIGHT_FROST_C = 0;
export const NIGHT_WORTH_DAY = 2;

/** The temperature of the hours around one evening (free, no key): last night, tonight; the times are the place's own. */
export const nightUrl = (w) =>
  `https://api.open-meteo.com/v1/forecast?latitude=${w.lat.toFixed(3)}&longitude=${w.lon.toFixed(3)}&hourly=temperature_2m&timezone=auto&start_date=${ymdAdd(w.date, -1)}&end_date=${ymdAdd(w.date, 1)}`;

/**
 * The lowest temperature (whole °C) of the night from the evening of `date` 18 h to the next morning 8 h, and of the night before it
 * (the one that ended this morning) → { min, last (or null) }; null when tonight has fewer than NIGHT_MIN_HOURS hours.
 */
export function nightVerdict(j, date) {
  const h = j?.hourly ?? {};
  const low = (evening) => {
    const from = `${evening}T${String(NIGHT_FROM).padStart(2, '0')}:00`;
    const to = `${ymdAdd(evening, 1)}T${String(NIGHT_TO).padStart(2, '0')}:00`;
    const v = (h.time ?? []).map((x, i) => [String(x), h.temperature_2m?.[i]]).filter(([x, t]) => x >= from && x < to && num(t) != null).map(([, t]) => t);
    return v.length >= NIGHT_MIN_HOURS ? Math.round(Math.min(...v)) : null;
  };
  const min = low(date);
  return min == null ? null : { min, last: low(ymdAdd(date, -1)) };
}

/**
 * The evening message: «Tonight down to {temp} °C.» plus one word, frost first, else a change of 2° or more against the night
 * that just ended. null without words or without a value.
 */
export function nightMessage(w, v, texts) {
  if (!v || !texts?.night) return null;
  let body = texts.night.replace('{temp}', String(v.min));
  const diff = v.last == null ? 0 : v.min - v.last;
  const hint = v.min < NIGHT_FROST_C ? texts.nightfrost : Math.abs(diff) >= NIGHT_WORTH_DAY ? (diff > 0 ? texts.nightwarm : texts.nightcold)?.replace('{d}', String(Math.abs(diff))) : '';
  if (hint) body = `${body} ${hint}`;
  return { title: texts.ntitle || texts.title || 'Pack Generator', body, url: w.url, tag: w.key };
}
