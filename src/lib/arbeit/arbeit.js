/**
 * «Arbeit» (Noah «1-5a» 19.12.2026, Frage 3a, Thread «Lücken in meinen Daten erfassen»): the time you work, from three places, so the
 * connections can see whether long or demanding days press on the sleep and the HRV of the night after.
 *   1. The activity «Arbeit» of Aktiv (ring «Alltag»: no sport, no recovery): a tick with its minutes, else the usual minutes of the activity.
 *   2. The calendar: a timed appointment whose title holds one of your words («Arbeit», «Büro», «Lektion», changeable) counts with its length.
 *      The calendar copy only reaches 7 days back, so every fetch notes the minutes per day (db.meta DAY_WORK, like the appointments per day
 *      of daydata.js). All-day entries never count.
 *   3. The tennis lessons you give with a fixed slot (booking.customers `fixed`): on their weekday from the day the customer was added, as long
 *      as the lesson of the offer (else 60 min), unless an appointment of your words already covers that time.
 * Nothing here writes a tick or an answer; the activity is only made when you tap «Arbeit anlegen». Pure functions, the two database helpers last.
 */

/** The id of the activity «Arbeit» (made by a tap, never by itself). */
export const WORK_ID = 'work';
/** The activity as it is made: ring «Alltag», no goal (nothing to reach, nothing open on Today). */
export const WORK_ACT = { id: WORK_ID, name: 'Work', nameDe: 'Arbeit', icon: 'work', ring: 'everyday', goals: [] };
/** The setting (db.settings, in the backup): { words: [string] }. */
export const ARBEIT_KEY = 'arbeit';
/** The words a calendar title is looked through for at the start (changeable, «Arbeit» also finds «Arbeitstag»). */
export const STD_WORDS = ['Arbeit', 'Büro', 'Lektion'];
/** The minutes of the calendar per day, kept beyond the 7 days of the copy (db.meta, like dayEvents). */
export const DAY_WORK = 'dayWork';
/** A lesson without its own length. */
export const LESSON_MIN = 60;
/** A day of the calendar longer than this is no working day (a holiday entry, a trip): it is left out. */
export const MAX_DAY_MIN = 14 * 60;

const isDay = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
export const addDays = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
/** 0 = Monday … 6 = Sunday (the weekday of booking.customers `fixed`). */
export const weekdayOf = (day) => (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7;
const fold = (s) => String(s ?? '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** The words as kept: trimmed, without doubles, at most 12; nothing kept = the Standard. */
export function wordsOf(value) {
  if (!Array.isArray(value?.words)) return [...STD_WORDS];
  const out = [];
  for (const w of value.words) {
    const s = String(w ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
    if (s && !out.some((x) => fold(x) === fold(s))) out.push(s);
  }
  return out.slice(0, 12);
}
/** «Arbeit, Büro, Lektion» typed in one field → the list. */
export const parseWords = (text) => wordsOf({ words: String(text ?? '').split(/[,;\n]/) });

/** Does the title hold one of the words (case, umlauts and accents do not matter)? */
export function matches(title, words = STD_WORDS) {
  const t = fold(title);
  return !!t && words.some((w) => fold(w) && t.includes(fold(w)));
}

/** The minutes of the day from the clock time «08:30» in Zurich of an ISO moment. */
const zurich = (iso) => {
  const o = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
  return { day: `${o.year}-${o.month}-${o.day}`, min: Number(o.hour) * 60 + Number(o.minute) };
};

/** The pieces [{ day, from, to }] (minutes of the day) of the matching timed appointments; one that passes midnight is cut at it. */
export function workSpans(events = [], words = STD_WORDS) {
  const out = [];
  for (const e of events) {
    if (!e || e.allDay || !e.start || !e.end || !matches(e.title, words)) continue;
    const a = zurich(e.start);
    const b = zurich(e.end);
    if (!isDay(a.day) || !isDay(b.day) || b.day < a.day) continue;
    for (let d = a.day; d <= b.day && out.length < 2000; d = addDays(d, 1)) {
      const from = d === a.day ? a.min : 0;
      const to = d === b.day ? b.min : 24 * 60;
      if (to > from) out.push({ day: d, from, to });
    }
  }
  return out;
}

/** Overlapping pieces count once: [[from, to]] → minutes. */
function unionMin(list) {
  const s = [...list].sort((x, y) => x[0] - y[0]);
  let total = 0;
  let cur = null;
  for (const [a, b] of s) {
    if (!cur || a > cur[1]) {
      if (cur) total += cur[1] - cur[0];
      cur = [a, b];
    } else cur[1] = Math.max(cur[1], b);
  }
  if (cur) total += cur[1] - cur[0];
  return total;
}

/** The calendar minutes per day from..to (every day of the span, 0 when none; days after `today` left out, a too long day left out). */
export function calendarMinutes(events = [], words = STD_WORDS, from, to, today = to) {
  if (!isDay(from) || !isDay(to) || to < from) return {};
  const end = today < to ? today : to;
  const per = {};
  for (let d = from; d <= end; d = addDays(d, 1)) per[d] = [];
  for (const s of workSpans(events, words)) if (s.day in per) per[s.day].push([s.from, s.to]);
  const out = {};
  for (const [d, list] of Object.entries(per)) {
    const m = unionMin(list);
    if (m <= MAX_DAY_MIN) out[d] = m;
  }
  return out;
}

/** The fixed lessons: [{ weekday, from (minutes), min, since }] of the customers with a fixed slot. */
export function fixedLessons(customers = [], offers = []) {
  const tennis = (offers ?? []).map((o) => o?.offer).find((o) => o?.kind === 'tennis' && Number(o.minutes) > 0);
  const min = tennis ? Number(tennis.minutes) : LESSON_MIN;
  const out = [];
  for (const c of customers ?? []) {
    const f = c?.fixed;
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(f?.time ?? ''));
    if (!f || !m || !Number.isInteger(f.weekday) || f.weekday < 0 || f.weekday > 6) continue;
    out.push({ weekday: f.weekday, from: Number(m[1]) * 60 + Number(m[2]), min, since: isDay(c.createdAt) ? c.createdAt : null });
  }
  return out;
}

/**
 * The minutes per day of work from..to: { day: { own, cal, lessons, min } } (only days with something, `min` the sum).
 * log: flowLog (only the activity WORK_ID); usualMin: the usual minutes of the activity (a tick without minutes); kept: DAY_WORK days;
 * events: the calendar copy (for a lesson covered by an appointment); lessons: fixedLessons(). Today and later days count only what is there.
 */
export function workDays({ log = [], usualMin = null, kept = {}, events = [], words = STD_WORDS, lessons = [], from, to, today = to } = {}) {
  if (!isDay(from) || !isDay(to) || to < from) return {};
  const out = {};
  const row = (d) => (out[d] ??= { own: 0, cal: 0, lessons: 0, min: 0 });
  for (const e of log) {
    if (e?.actId !== WORK_ID || !isDay(e.day) || e.day < from || e.day > to) continue;
    const m = Number.isFinite(e.min) && e.min > 0 ? e.min : Number.isFinite(usualMin) && usualMin > 0 ? usualMin : 0;
    row(e.day).own += m;
  }
  for (const [d, m] of Object.entries(kept ?? {})) if (isDay(d) && d >= from && d <= to && m > 0) row(d).cal += m;
  const spans = workSpans(events, words);
  const end = today < to ? today : to;
  if (lessons.length) {
    for (let d = from; d <= end; d = addDays(d, 1)) {
      if (d === today) break; // a lesson counts once its day is over
      for (const l of lessons) {
        if (l.weekday !== weekdayOf(d) || (l.since && d < l.since)) continue;
        const covered = spans.some((s) => s.day === d && s.from < l.from + l.min && s.to > l.from);
        if (!covered) row(d).lessons += l.min;
      }
    }
  }
  for (const r of Object.values(out)) r.min = r.own + r.cal + r.lessons;
  for (const [d, r] of Object.entries(out)) if (!r.min) delete out[d];
  return out;
}

/** The sum of a span: { own, cal, lessons, min, days } (days with work). */
export function workSum(days = {}) {
  const s = { own: 0, cal: 0, lessons: 0, min: 0, days: 0 };
  for (const r of Object.values(days)) {
    s.own += r.own;
    s.cal += r.cal;
    s.lessons += r.lessons;
    s.min += r.min;
    s.days += r.min > 0 ? 1 : 0;
  }
  return s;
}

/** Is there any source of work at all (then a known day without work counts as 0 hours)? */
export const hasWorkSource = ({ acts = [], kept = {}, lessons = [] } = {}) =>
  acts.some((a) => a?.id === WORK_ID) || lessons.length > 0 || Object.values(kept ?? {}).some((m) => m > 0);

/* ---------- the database ---------- */

/** Note the work minutes per day of a calendar fetch (from..to came whole from Google), with the words of the setting. */
export async function keepDayWork(db, events, from, to, today) {
  const words = wordsOf((await db.settings.get(ARBEIT_KEY))?.value);
  const fresh = calendarMinutes(events, words, from, to, today);
  if (!Object.keys(fresh).length) return;
  await db.transaction('rw', db.meta, async () => {
    const saved = (await db.meta.get(DAY_WORK)) ?? null;
    const days = { ...(saved?.days ?? {}), ...fresh };
    const keep = Object.keys(days).sort().slice(-400); // like daydata.js KEEP_DAYS
    await db.meta.put({ key: DAY_WORK, days: Object.fromEntries(keep.map((d) => [d, days[d]])) });
  });
}

/** Everything the page and the connections need: { days: workDays(from..to), has, words, act }. */
export async function loadWork(db, from, to, today) {
  const [acts, log, usual, kept, cfg, customers, offers, events] = await Promise.all([
    db.flowActs.toArray(),
    db.flowLog.where('actId').equals(WORK_ID).toArray().catch(() => []),
    db.settings.get('sport.usualMin'),
    db.meta.get(DAY_WORK),
    db.settings.get(ARBEIT_KEY),
    db.settings.get('booking.customers'),
    db.settings.get('bookingOffers'),
    db.gEvents ? db.gEvents.toArray() : [],
  ]);
  const words = wordsOf(cfg?.value);
  const lessons = fixedLessons(Array.isArray(customers?.value) ? customers.value : [], Array.isArray(offers?.value) ? offers.value : []);
  const u = usual?.value?.[WORK_ID];
  const days = workDays({ log, usualMin: Number.isFinite(u) ? u : null, kept: kept?.days ?? {}, events, words, lessons, from, to, today });
  return { days, words, lessons: lessons.length, act: acts.find((a) => a.id === WORK_ID) ?? null, has: hasWorkSource({ acts, kept: kept?.days, lessons }) };
}
