/**
 * «Verpasst? Ich verteile neu» (Noah 29.11.2026 «1a 2a 3a 4a 5a»): the planned sessions of this week that were not done
 * get a suggestion each: a day and a time that fit (free day, no second hard session that day, dry weather, the weekly hours),
 * next week when this one is full, a shorter version for a hard or long session that only fits that way, and the question
 * «Does that count?» when an activity after the missed day already covers it. Everything here is pure; the card
 * (`plans/Missed.svelte`) shows it and `TrainingWeek.svelte` writes the plan.
 */
import { shiftDay, mondayOf, matchDay } from '../training.js';
import { DAY_MAX } from './wochenplan.js';

export const LETGO_KEY = 'training.letgo';
export const LETGO_REASONS = ['sick', 'busy', 'nolust', 'other'];
const LETGO_KEEP = 200;

const OUTDOOR = ['bike', 'run', 'hike'];
const INDOOR = /indoor|drinnen|trainer|zwift|rolle|treadmill|laufband/i;
const WALK = /walk|gehen|spazier/i;
export const isHard = (s) => (s.zone || 0) >= 4;
export const isLong = (s) => s.mins >= 90;
const toM = (hm) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5));
const toT = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
const CAP_SHARE = 1.05; // a week may pass the hours by 5 % before the suggestion goes to next week
const LATEST_END = 21 * 60 + 30;
const BUFFER = 15;

/** Start times to try, in the order of liking: a long session in the morning, a hard one in the evening. */
const slotsFor = (s) => (isLong(s) ? ['09:00', '08:00', '10:00', '13:00', '14:00'] : isHard(s) ? ['18:00', '17:00', '16:00', '12:00'] : ['18:00', '17:30', '12:30', '07:30', '16:00']);

/**
 * The activities after the missed day that already cover a missed session (one activity covers one session only).
 * Same kind, at least 60 % of the minutes, on a day from the missed day to today, not already the match of a planned
 * session of its own day, never walking. → Map session id → { id, day, mins, name }.
 */
export function countsAs(missed, { acts = [], plan = [], today }) {
  const taken = new Set();
  for (const day of new Set(acts.map((a) => a.day))) {
    const same = plan.filter((x) => x.day === day && !x.sport && !missed.some((m) => m.id === x.id));
    for (const a of matchDay(same, acts.filter((a) => a.day === day)).values()) taken.add(a);
  }
  const out = new Map();
  for (const s of [...missed].sort((a, b) => b.mins - a.mins)) {
    if (s.sport) continue;
    const hit = acts
      .filter((a) => a.day >= s.day && a.day <= today && a.kind === s.kind && !taken.has(a) && !WALK.test(`${a.type || ''} ${a.name || ''}`) && Math.round((a.movingS || 0) / 60) >= Math.round(s.mins * 0.6))
      .sort((a, b) => a.day.localeCompare(b.day))[0];
    if (!hit) continue;
    taken.add(hit);
    out.set(s.id, { id: hit.id, day: hit.day, mins: Math.round((hit.movingS || 0) / 60), name: hit.name || '' });
  }
  return out;
}

/**
 * The suggestions. Input:
 *  missed: the sessions to place; plan: all sessions (the others count as load from today on)
 *  today, nowMin: the day and the minute of the day (today only takes a start 30 minutes from now)
 *  goalMins: the hours of the week in minutes (0 = no goal), doneMins: what was done this week so far
 *  busy: [{ day, time, mins, hard }] what else is planned in this and next week (suggestions of the weekly plan, team dates)
 *  rest: days TrainingPeaks keeps free; wx: { day: 'rain' | 'showers' }; acts: the activities (for «Does that count?»)
 * → { missing, items: [{ s, pick, short, counts, reason, dry }], all } where pick/short = { day, time, mins, next } or null.
 */
export function planMissed({ missed = [], plan = [], today, nowMin = 0, goalMins = 0, doneMins = 0, busy = [], rest = [], wx = {}, acts = [] }) {
  const monday = mondayOf(today);
  const nextMon = shiftDay(monday, 7);
  const days = Array.from({ length: 14 }, (_, i) => shiftDay(monday, i)).filter((d) => d >= today);
  const ids = new Set(missed.map((m) => m.id));
  const load = new Map(); // day → { mins, n, hard, timed: [{ from, to }] }
  const at = (d) => load.get(d) ?? (load.set(d, { mins: 0, n: 0, hard: false, timed: [] }), load.get(d));
  const put = (day, { time, mins, hard, count = true }) => {
    const l = at(day);
    l.mins += mins || 0;
    if (count) l.n += 1;
    if (hard) l.hard = true;
    if (time && mins) l.timed.push({ from: toM(time), to: toM(time) + mins });
  };
  for (const s of plan) if (!ids.has(s.id) && !s.done && s.day >= today && s.day < shiftDay(nextMon, 7)) put(s.day, { time: s.time, mins: s.mins, hard: isHard(s) });
  for (const b of busy) if (b.day >= today && b.day < shiftDay(nextMon, 7)) put(b.day, b);
  const weekMins = (from) => days.filter((d) => d >= from && d < shiftDay(from, 7)).reduce((a, d) => a + (load.get(d)?.mins || 0), 0);
  const cap = goalMins ? Math.round(goalMins * CAP_SHARE) : Infinity;
  const room = { this: cap - doneMins - weekMins(monday), next: cap - weekMins(nextMon) };
  const rainSomewhere = days.some((d) => wx[d] === 'rain');

  const counts = countsAs(missed, { acts, plan, today });

  const slotFor = (s, day, mins) => {
    const l = at(day);
    for (const hm of slotsFor({ ...s, mins })) {
      const from = toM(hm);
      if (from + mins > LATEST_END) continue;
      if (day === today && from < nowMin + 30) continue;
      if (l.timed.some((x) => from < x.to + BUFFER && from + mins + BUFFER > x.from)) continue;
      return hm;
    }
    return null;
  };

  // the best day for a session with `mins` minutes; `from`/`to` limit the days, `budget` false lets next week take it anyway
  const best = (s, mins, { thisWeek = true, nextWeek = true, budget = true } = {}) => {
    const hard = isHard(s);
    const outdoor = OUTDOOR.includes(s.kind) && !s.sport && !INDOOR.test(s.name || '');
    let top = null;
    for (const day of days) {
      const next = day >= nextMon;
      if (next ? !nextWeek : !thisWeek) continue;
      if (rest.includes(day)) continue;
      const l = at(day);
      if (hard && l.hard) continue;
      if (l.n >= DAY_MAX) continue;
      if (budget && goalMins && mins > (next ? room.next : room.this)) continue;
      const time = slotFor(s, day, mins);
      if (!time) continue;
      const near = hard && [shiftDay(day, -1), shiftDay(day, 1)].some((d) => load.get(d)?.hard);
      const score = l.mins / 60 + l.n * 0.5 + (near ? 1 : 0) + (outdoor ? (wx[day] === 'rain' ? 3 : wx[day] === 'showers' ? 1 : 0) : 0) + days.indexOf(day) * 0.25 + (next ? 1.5 : 0);
      if (!top || score < top.score) top = { day, time, mins, next, score };
    }
    return top;
  };
  const commit = (s, p) => {
    put(p.day, { time: p.time, mins: p.mins, hard: isHard(s) });
    room[p.next ? 'next' : 'this'] -= p.mins;
  };
  const reasonOf = (s, p) => (p.next ? 'week' : isHard(s) ? 'hard' : isLong(s) ? 'long' : 'free');
  const dryOf = (s, p) => rainSomewhere && OUTDOOR.includes(s.kind) && !s.sport && !INDOOR.test(s.name || '') && wx[p.day] !== 'rain';

  const order = (a, b) => Number(isHard(b)) - Number(isHard(a)) || b.mins - a.mins;
  const picks = new Map();
  const place = (s, commitIt) => {
    let p = best(s, s.mins);
    if (!p) p = best(s, s.mins, { thisWeek: false, budget: false }); // everything is full: next week, the least loaded day
    let short = null;
    if (p?.next && (isHard(s) || isLong(s)) && goalMins && room.this >= Math.max(30, s.mins * 0.4) && room.this < s.mins) {
      const m = Math.floor(room.this / 5) * 5;
      if (m >= 30 && m < s.mins) short = best(s, m, { nextWeek: false });
    }
    if (p && commitIt) commit(s, p);
    picks.set(s.id, { pick: p, short, reason: p ? reasonOf(s, p) : null, dry: p ? dryOf(s, p) : false });
  };
  const asking = (s) => counts.has(s.id);
  for (const s of missed.filter((x) => !asking(x)).sort(order)) place(s, true);
  for (const s of missed.filter(asking).sort(order)) place(s, false); // «Does that count?» first: these do not take a place yet

  const items = missed.map((s) => ({ s, ...picks.get(s.id), counts: counts.get(s.id) ?? null }));
  return { missing: goalMins ? Math.max(0, goalMins - doneMins) : 0, items, all: items.filter((i) => i.pick && !i.counts) };
}

/** The plan with the session moved (to the pick or the shorter pick) or counted (the activity's day, ticked). Pure. */
export const movedPlan = (plan, s, p) => plan.map((x) => (x.id === s.id ? { ...x, day: p.day, ...(p.time ? { time: p.time } : {}), ...(p.mins && p.mins < x.mins ? { mins: p.mins } : {}) } : x));
export const countedPlan = (plan, s, c) => plan.map((x) => (x.id === s.id ? { ...x, day: c.day, done: true } : x));

/** The record of a let-go session. */
export function cleanLetGo(v) {
  const list = Array.isArray(v?.items) ? v.items : [];
  return { items: list.filter((e) => /^\d{4}-\d{2}-\d{2}$/.test(String(e?.day)) && LETGO_REASONS.includes(e?.reason)).slice(-LETGO_KEEP).map((e) => ({ day: e.day, reason: e.reason, kind: String(e.kind || 'other'), mins: Math.round(Number(e.mins)) || 0 })) };
}
export const addLetGo = (v, e) => cleanLetGo({ items: [...cleanLetGo(v).items, e] });
/** How many sessions were let go in the last `days` days, and why. → { n, by: { sick, busy, nolust, other } } or null. */
export function letGoSummary(v, today, days = 42) {
  const from = shiftDay(today, -days);
  const list = cleanLetGo(v).items.filter((e) => e.day >= from && e.day <= today);
  if (!list.length) return null;
  const by = Object.fromEntries(LETGO_REASONS.map((r) => [r, list.filter((e) => e.reason === r).length]));
  return { n: list.length, by };
}
