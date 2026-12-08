/**
 * «Woche planen» (mockups WP1–WP4, Noah 15.10.2026 21:11 «1a 2a 3b 4a 5a»): one week, Monday to
 * Sunday, with sport and the training plan, dates, to-dos, holidays and bike service in one place.
 * Everything is a suggestion: each kind can be hidden, every suggestion taken or skipped.
 *
 * Nothing is copied: the training plan stays in Aktiv › Training (training.plan), the fixed dates in
 * Aktiv › Woche (flow.fixed, flow.weekPlan), the bike care in Velos › Pflege, trips in Touren. The
 * week reads them and only keeps what is its own (db.settings, they travel with the backup):
 *   week.items     [{ id, kind 'date'|'todo'|'bike', title, day|null, time, done, bikeId?, part? }]
 *   week.away      [{ id, from, to, title, type 'bike'|'off'|'ski', pause, service, pack, shift }]
 *   week.hide      ['sport'|'date'|'todo'|'away'|'bike']  kinds hidden in the week (filter chips)
 *   week.no        ['<ref>|<monday>']                      suggestions skipped for one week
 *   week.planned   'YYYY-MM-DD'                            the Monday last planned with «Woche planen»
 *   week.calendar  [{ id, title, day, time, minutes, src }] dates of an outside calendar (CAL_KEY, calEntries).
 * Google Kalender und Aufgaben (Paket B, db.gEvents / db.gTasks, Dexie 15): read through agenda.js weekItems()
 * and undatedTasks() (googleWeek below). Events are dates, tasks with a due day are to-dos of that day, open
 * tasks without a date are suggestions «Noch einplanen» (taking one makes an own to-do, Google stays as it is).
 * Only what Ich › Termine und Aufgaben switched on is read (agenda prefs calendar / tasks).
 * Content (Noah 18.10.2026 «1a 2a 3b 4a 5a»): the home weather per day, and a long session on a wet day
 * suggested for a dry one · hints on the load (two hard days in a row, no rest day, much more than
 * last week) · last week in one line · the holidays of the canton of Zürich and season hints · to-dos
 * in the days before a trip. All of it are suggestions, taken or skipped like the others.
 * Pure functions; the pages are src/pages/Woche*.svelte, the data comes from lib/woche/load.js.
 */
import { shiftDay, mondayOf, doneBy } from './training.js';
import { spielerWeek } from './spielerplus.js';
import { wxOf } from './flowweek.js';
import { holidayOn, seasonOf } from './woche/kalender.js';
import { prefsOf as agendaPrefs, weekItems, undatedTasks } from './agenda.js';
import { isAwayType } from './woche/away.js';
import { sessionOf, OVER_MARGIN } from './training/einplanen.js';

export const ITEMS_KEY = 'week.items';
export const AWAY_KEY = 'week.away';
/**
 * Times that «Plan my day» (Mein Tag) gave to entries that have none of their own: sessions, calendar dates, tasks.
 * { '<entry id>@<day>': 'HH:MM' }. It is a layer on top: the entry stays where it lives and is not changed.
 */
export const TIMES_KEY = 'week.times';
export const HIDE_KEY = 'week.hide';
export const NO_KEY = 'week.no';
/** «Still to plan» folded or open (Noah 2.11.2026): true = open; nothing saved = folded. */
export const SG_OPEN_KEY = 'week.sgopen';
/** The sources of «Still to plan» the person switched off (Noah 2.11.2026 «a»): keys of SUGG_SOURCES. */
export const SG_OFF_KEY = 'week.sgoff';
/** Single suggestions put away for good (Noah 2.11.2026 «b»): [{ ref, title }]. */
export const SG_NEVER_KEY = 'week.sgnever';
export const neverOf = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x.ref === 'string').map((x) => ({ ref: x.ref, title: String(x.title ?? '').slice(0, 120) })) : []);
/** The ideas of the season, changed by the person (Noah 2.11.2026 «c»). */
export const SEASON_KEY = 'week.seasons';
export const SUGG_SOURCES = ['todo', 'google', 'bike', 'tour', 'season', 'sport', 'haken'];
export const PLANNED_KEY = 'week.planned';
/** The door for an outside calendar (Google Teil 2): a list of dates, read here, written there. */
export const CAL_KEY = 'week.calendar';

export { KINDS, KIND_NAMES } from './woche/kinds.js';
// the kinds of time away live in woche/away.js (light, so «Listen und Typen» can read them at the start)
export { AWAY_TYPES, AWAY_NAMES } from './woche/away.js';
/** The quiet line under «Add»: sport is planned where it lives, the week only shows it. */
export const TRAIN_NOTE = 'Sport comes from Aktiv › Training and Aktiv › Week. You change it there.';
/** Items done or older than this many days go when the list is saved. */
export const KEEP_DAYS = 60;

const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d ?? ''));
const isTime = (x) => /^\d{2}:\d{2}$/.test(String(x ?? ''));
export const newId = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** The 7 days of the week of a Monday. */
export const daysOf = (monday) => Array.from({ length: 7 }, (_, i) => shiftDay(monday, i));
/** The week «Woche planen» plans: from Saturday on the next one, else this one. */
export const planMonday = (today) => {
  const wd = ((new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7) + 1;
  return wd >= 6 ? shiftDay(mondayOf(today), 7) : mondayOf(today);
};

/** One own item made whole; null when it has no title. */
export function cleanItem(x = {}) {
  const title = String(x?.title ?? '').trim().slice(0, 80);
  if (!title) return null;
  const kind = ['date', 'todo', 'bike'].includes(x.kind) ? x.kind : 'todo';
  const day = isDay(x.day) ? x.day : null;
  return {
    id: String(x.id || newId('wi')),
    kind,
    title,
    day: kind === 'date' && !day ? null : day,
    time: isTime(x.time) ? x.time : '',
    done: !!x.done,
    // «Planen als verbindende Mitte» 4a: how long it takes, in minutes (5–480), for a to-do; optional. Planen 2a: a date may have a length too (a planned ride).
    ...((kind === 'todo' || kind === 'date') && Math.round(Number(x.mins)) >= 5 && Math.round(Number(x.mins)) <= 480 ? { mins: Math.round(Number(x.mins)) } : {}),
    ...(x.bikeId ? { bikeId: String(x.bikeId) } : {}),
    ...(x.part ? { part: String(x.part) } : {}),
    ...(x.ref ? { ref: String(x.ref) } : {}),
  };
}
/** The given times, cleaned: only well-formed ones, and not older than KEEP_DAYS when `today` is given. */
export function timesOf(v, today = '') {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const out = {};
  for (const [k, t] of Object.entries(v)) {
    const day = k.slice(k.lastIndexOf('@') + 1);
    if (k.includes('@') && isDay(day) && isTime(t) && (!today || day >= shiftDay(today, -KEEP_DAYS))) out[k] = t;
  }
  return out;
}
export const itemsOf = (v) => (Array.isArray(v) ? v.map(cleanItem).filter((x) => x && (x.kind !== 'date' || x.day)) : []);
/** The list without what is long past (done ones and dates older than KEEP_DAYS). */
export const pruneItems = (items, today) => items.filter((x) => !x.day || x.day >= shiftDay(today, -KEEP_DAYS));

/** One holiday made whole (from ≤ to); null without days. The follow-ups default to on (Noah 4a). */
export function cleanAway(a = {}) {
  if (!isDay(a?.from)) return null;
  const to = isDay(a.to) && a.to >= a.from ? a.to : a.from;
  const type = isAwayType(a.type) ? a.type : 'bike';
  const on = (v, d) => (v === undefined ? d : !!v);
  return {
    id: String(a.id || newId('wa')),
    from: a.from,
    to,
    title: String(a.title ?? '').trim().slice(0, 80),
    type,
    pause: on(a.pause, true),
    service: on(a.service, type === 'bike'),
    pack: on(a.pack, type !== 'off'),
    shift: on(a.shift, false),
  };
}
export const awayOf = (v) => (Array.isArray(v) ? v.map(cleanAway).filter(Boolean).sort((a, b) => a.from.localeCompare(b.from)) : []);
export const awayOn = (away, day) => away.find((a) => a.from <= day && day <= a.to) ?? null;

/** The dates of the outside calendar (Google Teil 2) made whole. */
export const calEntries = (v) =>
  Array.isArray(v)
    ? v
        .filter((x) => isDay(x?.day) && String(x?.title ?? '').trim())
        .map((x) => ({ id: String(x.id ?? `${x.day}-${x.title}`), title: String(x.title).trim().slice(0, CAL_TITLE_MAX), day: x.day, time: isTime(x.time) ? x.time : '', src: String(x.src || 'calendar') }))
    : [];

/**
 * Google Kalender und Aufgaben (Paket B) for the week of a Monday: { cal, todos, open }.
 *   cal    the events as dates (the shape of calEntries, src 'google')
 *   todos  the tasks with a due day in the week, as to-dos of that day (src 'google-tasks')
 *   open   open tasks without a date, for «Noch einplanen»
 * google: { events (db.gEvents), tasks (db.gTasks), prefs (the agenda setting) }; nothing when switched off.
 */
export function googleWeek(google, monday) {
  const p = agendaPrefs(google?.prefs);
  const events = p.calendar ? (google?.events ?? []) : [];
  const tasks = p.tasks ? (google?.tasks ?? []) : [];
  if (!events.length && !tasks.length) return { cal: [], todos: [], open: [] };
  const rows = weekItems({ events, tasks, from: monday, to: shiftDay(monday, 6) });
  return {
    cal: rows.filter((x) => x.kind === 'termin').map((x) => ({ id: `g:${x.id}`, title: String(x.title ?? '').trim().slice(0, CAL_TITLE_MAX) || '…', day: x.day, time: x.time, src: 'google', ...(x.allDay ? { allDay: true } : {}) })),
    todos: rows.filter((x) => x.kind === 'todo').map((x) => ({ id: `gt:${x.id}`, title: String(x.title ?? '').trim().slice(0, CAL_TITLE_MAX) || '…', day: x.day, done: x.done })),
    open: undatedTasks(tasks).map((x) => ({ id: x.id, title: String(x.title ?? '').trim().slice(0, 80) })).filter((x) => x.title),
  };
}

/**
 * The follow-ups of a new holiday (Noah 4a), as changes the page saves:
 *   pack   a to-do «Prepare the packing list» the day before (bike trip, ski tour)
 *   shift  open to-dos dated inside the holidays move to the day after
 * pause and service need no change: the week reads them (sessions paused, service planned before).
 * → { items } the new list of own items.
 */
export function applyAway(away, items = [], name = (s) => s) {
  let next = items.slice();
  if (away.pack && away.type !== 'off' && !next.some((x) => x.ref === `pack:${away.id}`)) {
    const it = cleanItem({ kind: 'todo', title: name('Prepare the packing list: {title}', away.title), day: shiftDay(away.from, -1) });
    if (it) next.push({ ...it, ref: `pack:${away.id}` });
  }
  if (away.shift) next = next.map((x) => (x.kind !== 'date' && !x.done && x.day && x.day >= away.from && x.day <= away.to ? { ...x, day: shiftDay(away.to, 1) } : x));
  return { items: next };
}

/** A day with room: the day from `from` on with the fewest entries, not on holidays (null when none). */
export function freeDay(days, from, away = []) {
  const open = days.filter((d) => d.day >= from && !awayOn(away, d.day));
  if (!open.length) return null;
  return open.reduce((best, d) => (d.entries.length < best.entries.length ? d : best), open[0]).day;
}

/**
 * The week. sources:
 *   monday, today, items, away, hide, no, cal (calEntries), trips [{ id, title, startDate, days }],
 *   sessions (training plan), acts (Strava activities, for «done»), fixed [{ actId, wd, time }],
 *   plans [{ day, actId }] (Aktiv › Woche), actName(id), care [{ bikeId, bikeName, key, part, name }],
 *   google { events, tasks, prefs } (Paket B, see googleWeek)
 *   spielerplus { cals } (lib/spielerplus.js prefsOf): the team dates, read only
 * → { days: [{ day, today, past, away, entries: [{ id, kind, title, sub, time, done, own }] }],
 *     sums: { sessions, sessionsDone, mins, goalMins, trips, dates, todos, away, bike }, suggestions: [...], paused: [...] }
 * suggestions: { ref, kind, title, sub, day (proposed), act 'take'|'drop' }
 */
/** «Diese Woche aufräumen» (Noah 23.11.2026): names of calendar dates stay whole (they were cut at 80 characters). */
export const CAL_TITLE_MAX = 200;
const norm = (x) => String(x ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
/** The title a calendar copy of a trip has: «Tour: …» or the trip's own title. */
const tripCopy = (title) => norm(title).replace(/^(tour|trip)\s*:\s*/, '');

export function buildWeek(src) {
  const { monday, today, items = [], away = [], hide = [], no = [], cal = [], trips = [], sessions = [], acts = [], fixed = [], plans = [], actName = (id) => id, care = [], goalHours = null, forecast = null, google = null, spielerplus = null, flowLog = [], book = [], sgOff = [], sgNever = [], seasons = null, times = {}, due = [] } = src;
  const week = daysOf(monday);
  const end = shiftDay(monday, 7);
  const skipped = new Set(no.filter((k) => k.endsWith(`|${monday}`)).map((k) => k.slice(0, k.lastIndexOf('|'))));
  const days = week.map((day) => ({ day, today: day === today, past: day < today, away: awayOn(away, day), holiday: holidayOn(day), wx: wxOf(forecast, day), entries: [] }));
  const at = (day) => days.find((d) => d.day === day);
  const paused = [];

  // sport: the training plan (paused on holidays that pause it), Aktiv's fixed and planned dates
  for (const s of sessions) {
    const d = at(s.day);
    if (!d) continue;
    const a = awayOn(away, s.day);
    if (a?.pause) {
      paused.push({ ref: `drop:${s.id}`, kind: 'sport', title: s.name || null, mins: s.mins, sessionKind: s.kind, day: s.day, away: a });
      continue;
    }
    d.entries.push({ id: `tr:${s.id}`, kind: 'sport', title: s.name || null, sessionKind: s.kind, sub: { mins: s.mins }, time: s.time || '', done: !!doneBy(s, acts, sessions), own: false, href: '#/flow/training', mins: s.mins, zone: s.zone, sid: s.id });
  }
  for (const d of days) {
    if (d.away?.pause) continue;
    const wd = week.indexOf(d.day) + 1;
    for (const f of fixed) if (f.wd === wd) d.entries.push({ id: `fx:${f.id ?? f.actId}`, kind: 'sport', title: actName(f.actId), sub: null, time: f.time ?? '', done: false, own: false, href: '#/flow/week', actId: f.actId });
    for (const p of plans) if (p.day === d.day) d.entries.push({ id: `pl:${p.actId}`, kind: 'sport', title: actName(p.actId), sub: null, time: '', done: false, own: false, href: '#/flow/week', actId: p.actId });
  }
  // Klick-Rundgang 22.10.2026 H22: what was ticked in Aktiv (flowLog). A planned Aktiv date of the same activity
  // that day counts as done; else one entry per activity and day («done in Aktiv»), never counted twice.
  const ticked = new Map();
  for (const l of flowLog) {
    if (!l?.actId || !at(l.day)) continue;
    const k = `${l.day}|${l.actId}`;
    const cur = ticked.get(k) ?? { day: l.day, actId: l.actId, min: 0 };
    cur.min += Number(l.min) || 0;
    ticked.set(k, cur);
  }
  for (const x of ticked.values()) {
    const d = at(x.day);
    const same = d.entries.find((e) => (e.id.startsWith('fx:') || e.id.startsWith('pl:')) && e.actId === x.actId);
    if (same) same.done = true;
    else d.entries.push({ id: `log:${x.day}:${x.actId}`, kind: 'sport', title: actName(x.actId), sub: { aktiv: true, mins: x.min || 0 }, time: '', done: true, own: false, href: '#/flow' });
  }
  // dates: your own and the outside calendar's
  const g = googleWeek(google, monday);
  // «Diese Woche aufräumen» (Noah 23.11.2026): a calendar date that is only a copy of a trip («Tour: Canyon Lux …») stands once, as the trip
  const tripDays = new Set();
  for (const tr of trips) {
    if (!isDay(tr.startDate)) continue;
    for (let i = 0; i < Math.max(1, Math.round(Number(tr.days) || 1)); i++) tripDays.add(`${shiftDay(tr.startDate, i)}|${norm(tr.title)}`);
  }
  const isTripCopy = (x) => tripDays.has(`${x.day}|${tripCopy(x.title)}`);
  for (const x of [...cal, ...g.cal].filter((y) => !isTripCopy(y))) at(x.day)?.entries.push({ id: `cal:${x.id}`, kind: 'date', title: x.title, sub: { src: x.src }, time: x.time, done: false, own: false, ...(x.allDay ? { allDay: true } : {}) });
  // Spielerplus (Noah 06.11.2026): the team dates, read only; a tap opens Spielerplus to sign up
  for (const x of spielerWeek(spielerplus, monday)) at(x.day)?.entries.push({ id: `sp:${x.id}`, kind: 'date', title: x.title, sub: { src: 'spielerplus', name: x.name }, time: x.time, done: false, own: false, href: x.href, ext: true });
  for (const x of g.todos) at(x.day)?.entries.push({ id: x.id, kind: 'todo', title: x.title, sub: { src: 'google-tasks' }, time: '', done: x.done, own: false, href: '#/me/agenda' });
  // holidays and trips with dates
  for (const d of days) if (d.away) d.entries.push({ id: `aw:${d.away.id}`, kind: 'away', title: d.away.title || null, sub: { away: d.away.type }, time: '', done: false, own: false, href: '#/week/away' });
  for (const tr of trips) {
    if (!isDay(tr.startDate)) continue;
    const n = Math.max(1, Math.round(Number(tr.days) || 1));
    for (let i = 0; i < n; i++) {
      const d = at(shiftDay(tr.startDate, i));
      if (d && !d.entries.some((e) => e.kind === 'away' && e.title === tr.title)) d.entries.push({ id: `trip:${tr.id}:${i}`, kind: 'away', title: tr.title || null, sub: { trip: i + 1, of: n }, time: '', done: false, own: false, href: '#/trips' });
    }
  }
  // own items: dates, to-dos and bike service with a day in the week
  for (const x of items) {
    if (!x.day) continue;
    at(x.day)?.entries.push({ id: x.id, kind: x.kind, title: x.title, sub: x.mins ? { mins: x.mins } : null, time: x.time, done: x.done, own: true });
  }
  // times given by «Plan my day» for entries without one (a layer: the entry itself is not changed)
  for (const d of days) for (const e of d.entries) if (!e.time && e.kind !== 'away' && times[`${e.id}@${d.day}`]) (e.time = times[`${e.id}@${d.day}`]), (e.planned = true);
  const order = { away: 0, date: 1, sport: 2, bike: 3, todo: 4 };
  for (const d of days) d.entries.sort((a, b) => (a.time || '99').localeCompare(b.time || '99') || order[a.kind] - order[b.kind]);

  // suggestions: to-dos without a day, bike care not planned yet, sessions paused by holidays
  const from = monday > today ? monday : today;
  const nextAway = away.find((a) => a.to >= from && a.from < end) ?? null;
  const suggestions = [];
  for (const x of items) if (x.kind === 'todo' && !x.day && !x.done && !skipped.has(`todo:${x.id}`)) suggestions.push({ ref: `todo:${x.id}`, kind: 'todo', title: x.title, sub: x.mins ? { mins: x.mins } : null, day: freeDay(days, from, away), act: 'take', id: x.id, source: 'todo' });
  // open Google tasks without a date (Paket B): taking one makes an own to-do of that day (ref gtask:…)
  const takenRefs = new Set(items.filter((x) => x.ref).map((x) => x.ref));
  for (const x of g.open) {
    const ref = `gtask:${x.id}`;
    if (!takenRefs.has(ref) && !skipped.has(ref)) suggestions.push({ ref, kind: 'todo', title: x.title, sub: { src: 'google-tasks' }, day: freeDay(days, from, away), act: 'take', source: 'google' });
  }
  const planned = new Set(items.filter((x) => x.kind === 'bike' && !x.done).map((x) => `${x.bikeId}:${x.part}`));
  for (const c of care) {
    const ref = `bike:${c.bikeId}:${c.key}`;
    if (planned.has(`${c.bikeId}:${c.key}`) || skipped.has(ref)) continue;
    // before the next holidays that ask for it (Noah 4a «Velo-Service vorher»), else the first free day
    const before = nextAway?.service && nextAway.from > from ? shiftDay(nextAway.from, -1) : null;
    const day = before && before < end ? freeDay(days.filter((d) => d.day <= before), from, away) ?? before : freeDay(days, from, away);
    suggestions.push({ ref, kind: 'bike', title: c.name, sub: { bike: c.bikeName, before: before && nextAway ? nextAway.title || true : null }, day, act: 'take', bikeId: c.bikeId, part: c.key, source: 'bike' });
  }
  // Gesamttest 20.10.2026 B6: the same job on two bikes («Charge the gear battery» twice) carries the bike in its title
  const lower = (x) => String(x ?? '').trim().toLowerCase();
  const bikeJobs = suggestions.filter((s) => s.kind === 'bike');
  const jobs = {};
  for (const s of bikeJobs) jobs[lower(s.title)] = (jobs[lower(s.title)] ?? 0) + 1;
  for (const s of bikeJobs) {
    if (!s.sub.bike || jobs[lower(s.title)] < 2) continue;
    s.title = `${s.title} · ${s.sub.bike}`;
    s.sub = { ...s.sub, named: true };
  }
  for (const p of paused) if (!skipped.has(p.ref)) suggestions.push({ ...p, sub: { paused: p.away.title || true }, act: 'drop', source: 'sport' });
  const taken = new Set(items.filter((x) => x.ref).map((x) => x.ref));
  // the weather (1a): a long session outside on a wet day → the driest free day of the rest of the week
  for (const d of days) {
    if (!d.wx?.wet || d.day < from) continue;
    for (const e of d.entries) {
      if (!e.sid || e.done || e.mins < LONG_MINS || !OUTSIDE.includes(e.sessionKind) || skipped.has(`wx:${e.sid}`)) continue;
      const dry = days.filter((x) => x.day >= from && x.wx?.dry && !x.away && !x.entries.some((y) => y.sid && y.mins >= LONG_MINS));
      if (!dry.length) continue;
      const best = dry.reduce((a, b) => (rank(b) > rank(a) ? b : a));
      suggestions.push({ ref: `wx:${e.sid}`, kind: 'sport', title: e.title, sessionKind: e.sessionKind, sub: { wet: d.day }, day: best.day, act: 'move', id: e.sid, source: 'sport' });
    }
  }
  // trips (5a): the packing list and the weather the day before, the bike two days before
  for (const tr of trips) {
    if (!isDay(tr.startDate) || tr.startDate <= today || tr.startDate > shiftDay(end, 2)) continue;
    for (const [what, back] of TOUR_STEPS) {
      const ref = `tour:${tr.id}:${what}`;
      const day = shiftDay(tr.startDate, -back) < from ? from : shiftDay(tr.startDate, -back);
      if (taken.has(ref) || skipped.has(ref) || day >= tr.startDate || day >= end) continue;
      suggestions.push({ ref, kind: 'todo', title: null, tour: { what, trip: tr.title }, sub: null, day, act: 'take', source: 'tour' });
    }
  }
  // the season (4a)
  for (const x of seasonOf(monday, seasons)) if (!taken.has(x.ref) && !skipped.has(x.ref)) suggestions.push({ ref: x.ref, kind: 'todo', title: x.title, season: x.key, sub: null, day: freeDay(days, from, away), act: 'take', source: 'season' });

  // every activity you tick in Aktiv (Noah 06.12.2026 «5»): the ones that are due for this week by your own rhythm (lib/training/einplanen.js dueActs, calculated by the page)
  for (const x of due) {
    const ref = `haken:${x.actId}`;
    if (!skipped.has(ref)) suggestions.push({ ref, kind: 'sport', title: x.name, sessionKind: 'other', sub: { due: { since: x.since, every: x.every }, mins: x.mins }, day: freeDay(days, from, away), act: 'take', sport: x.actId, mins: x.mins, source: 'haken' });
  }

  const shown = (k) => !hide.includes(k);
  const all = days.flatMap((d) => d.entries);
  const sums = {
    sessions: all.filter((e) => e.kind === 'sport').length,
    sessionsDone: all.filter((e) => e.kind === 'sport' && e.done).length,
    mins: onceEach(days).reduce((n, e) => n + (e.sub?.mins ?? 0), 0),
    goalMins: goalHours ? Math.round(goalHours * 60) : null,
    // Noah 08.11.2026 «1-5 a»: a trip in the week counts (one trip is several days, so count each trip once)
    trips: new Set(all.filter((e) => e.id.startsWith('trip:')).map((e) => e.id.split(':')[1])).size,
    dates: all.filter((e) => e.kind === 'date').length,
    todos: all.filter((e) => e.kind === 'todo' && !e.done).length,
    away: days.filter((d) => d.entries.some((e) => e.kind === 'away')).map((d) => d.day),
    bike: all.filter((e) => e.kind === 'bike' && !e.done).length + suggestions.filter((s) => s.kind === 'bike').length,
  };
  const review = reviewOf({ monday, sessions, acts, items, book });
  return {
    days: days.map((d) => ({ ...d, entries: d.entries.filter((e) => shown(e.kind)) })),
    sums,
    // «Still to plan»: what each source offers (before switching off), and the suggestions of the sources left on
    sources: Object.fromEntries(SUGG_SOURCES.map((k) => [k, suggestions.filter((s) => s.source === k && shown(s.kind)).length])),
    suggestions: suggestions.filter((s) => shown(s.kind) && !sgOff.includes(s.source) && !sgNever.some((n) => n.ref === s.ref)),
    paused,
    review,
    hints: loadHints(days, sums.mins, review, sums.goalMins, src.usualMins ?? null),
  };
}

/**
 * The sport entries whose minutes count in the week, each once (Noah 23.11.2026 «16 h 06 gegen Plan 10 h»): a plan session and a tick
 * of the same name, day and minutes are one unit (an import and an own copy of it), counted once; the page still shows both.
 */
export function onceEach(days) {
  const seen = new Set();
  const out = [];
  for (const d of days) {
    for (const e of d.entries) {
      if (!(e.id.startsWith('tr:') || e.id.startsWith('log:'))) continue;
      const mins = e.sub?.mins ?? 0;
      const key = `${d.day}|${norm(e.title)}|${mins}`;
      if (mins && e.title && seen.has(key)) continue;
      seen.add(key);
      out.push(e);
    }
  }
  return out;
}

/** A session this long (minutes) is a long one; it likes a dry day. */
export const LONG_MINS = 120;
const OUTSIDE = ['bike', 'run', 'hike'];
/** The to-dos before a trip and how many days before: packing list, weather, bike check. */
export const TOUR_STEPS = [
  ['pack', 1],
  ['wx', 1],
  ['bike', 2],
];
/** How good a dry day is for the long one: weekends and holidays first, then warmth. */
const rank = (d) => (d.holiday || isWeekend(d.day) ? 100 : 0) + (Number(d.wx?.max) || 0) - d.entries.length;
const isWeekend = (day) => [0, 6].includes(new Date(`${day}T12:00:00Z`).getUTCDay());

/** A session is hard in zone 4 or 5, or from 2½ hours on. */
const hard = (e) => e.sid && ((e.zone ?? 0) >= 4 || e.mins >= 150);

/**
 * Last week in one line (3b): { planned, done, rides, km, mins, todos } or null when nothing happened.
 * planned/done: sessions of the training plan; rides, km, mins: the activities from Strava.
 */
export function reviewOf({ monday, sessions = [], acts = [], items = [], book = [] }) {
  const from = shiftDay(monday, -7);
  const inLast = (d) => d >= from && d < monday;
  const plan = sessions.filter((s) => inLast(s.day));
  // Strava's activities, and the rides of the km book that did not come from Strava (by hand, FIT, CSV)
  const own = book.filter((e) => e && e.kind === 'ride' && e.state === 'counted' && e.source !== 'strava' && inLast(e.date ?? '')).map((e) => ({ day: e.date, km: e.km, movingS: e.movingS ?? null }));
  const done = [...acts.filter((a) => inLast(a.day ?? '')), ...own];
  const todos = items.filter((x) => x.done && x.day && inLast(x.day)).length;
  if (!plan.length && !done.length && !todos) return null;
  return {
    planned: plan.length,
    done: plan.filter((s) => doneBy(s, acts, sessions)).length,
    rides: done.length,
    km: Math.round(done.reduce((n, a) => n + (Number(a.km) || 0), 0)),
    mins: Math.round(done.reduce((n, a) => n + (Number(a.movingS) || 0), 0) / 60),
    todos,
  };
}

/**
 * Hints on the load (2a), quiet grey lines: [{ key, day? , pct? }]
 *   twoHard  two hard sessions on two days in a row (day: the second)
 *   noRest   sport on all seven days
 *   jump     the week holds much more time than a usual week of yours (usual: its minutes, from 30 % more; «Woche planen einfacher» 07.12.2026: the old rule compared the plan with the few rides of last week and said «1242 %»)
 *   over     more time in the week than the weekly plan of your training (over: minutes, goal; title/day/mins: the longest open session)
 */
export function loadHints(days, plannedMins, review, goalMins = null, usualMins = null) {
  const out = [];
  for (let i = 1; i < days.length; i++) if (days[i].entries.some(hard) && days[i - 1].entries.some(hard)) out.push({ key: 'twoHard', day: days[i].day });
  if (days.every((d) => d.entries.some((e) => e.kind === 'sport'))) out.push({ key: 'noRest' });
  // the base is the usual week (the median of the last four full weeks, training/wiemeistens.js), never last week's rides alone; without a usual week there is no such hint
  if (usualMins > 0 && plannedMins > usualMins * 1.3) out.push({ key: 'jump', usual: usualMins });
  // «Diese Woche aufräumen» (Noah 23.11.2026): more time in the week than the weekly plan of your training: how much, and the longest open session that could go
  if (goalMins && plannedMins >= goalMins + OVER_MARGIN) {
    const open = days.flatMap((d) => (d.past ? [] : d.entries.filter((e) => e.sid && !e.done).map((e) => ({ e, day: d.day })))).sort((a, b) => (b.e.mins ?? 0) - (a.e.mins ?? 0))[0];
    out.push({ key: 'over', over: plannedMins - goalMins, goal: goalMins, ...(open ? { title: open.e.title ?? '', kind: open.e.sessionKind ?? '', mins: open.e.mins ?? 0, day: open.day } : {}) });
  }
  return out;
}

/**
 * Taking a suggestion, as the change to save: { items } (the week's list) or { sessions } (the
 * training plan). title: the words of the suggestion (titleOf on the page), for new to-dos.
 */
export function takeSuggestion(s, { items = [], sessions = [] }, day = s.day, title = s.title, { time = '', mins = 0 } = {}) {
  // «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «3b»): the window gives day, time and minutes; no time keeps what the entry had
  if (s.act === 'move') return { sessions: sessions.map((x) => (x.id === s.id ? { ...x, day, ...(time ? { time } : {}), ...(mins ? { mins } : {}) } : x)) };
  if (s.source === 'haken') {
    const one = sessionOf({ actId: s.sport, name: title, mins: mins || s.mins || 60, day, time });
    return one ? { sessions: [...sessions, one] } : {};
  }
  if (s.kind === 'todo' && s.id) return { items: items.map((x) => (x.id === s.id ? { ...x, day, ...(time ? { time } : {}), ...(mins ? { mins } : {}) } : x)) };
  if (s.kind === 'todo') return { items: [...items, cleanItem({ kind: 'todo', title, day, ref: s.ref, ...(time ? { time } : {}), ...(mins ? { mins } : {}) })] };
  if (s.kind === 'bike') return { items: [...items, cleanItem({ kind: 'bike', title: s.title, day, bikeId: s.bikeId, part: s.part, ...(time ? { time } : {}), ...(mins ? { mins } : {}) })] };
  return {};
}

/** Skip a suggestion for the week of that Monday (old ones go after two weeks). */
export const skipFor = (no = [], ref, monday) => [...new Set([...no.filter((k) => k.slice(-10) >= shiftDay(monday, -14)), `${ref}|${monday}`])];

/** The kinds of a day's entries, once each, for the dots on Heute. */
export const dotsOf = (day) => [...new Set(day.entries.map((e) => e.kind))];

/** The day range of two days as «23.–25.10.» parts are left to the page; here: the number of days. */
export const awayDays = (a) => Math.round((Date.parse(`${a.to}T12:00:00Z`) - Date.parse(`${a.from}T12:00:00Z`)) / 864e5) + 1;
