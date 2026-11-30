/**
 * «Training verbessern» 2 (Noah 2.11.2026): a suggestion for the training week, built from the goal (hours per
 * week, share in Z1–Z2), the next race, today's readiness and the sports the person wants each week in Aktiv.
 * It always says why. Pure: nothing here reads the clock or the database. Everything is a suggestion; the
 * sessions it writes are ordinary sessions of the week plan (src «sug») that can be changed or removed.
 */
import { shiftDay, weekOf } from '../training.js';
import { activeGoals } from '../flow.js';
import { TP_SRC } from './wochenplan.js';

export const SRC = 'sug'; // src of a session written by a suggestion
export const FOCUS = ['cardio', 'hit', 'kraft', 'ruhe']; // Ausdauer, Intervalle, Kraft, Erholung
export const HABIT_AFTER = 2; // a change counts as a habit after this many times
export const VARIANTS = 3; // «more suggestions»: three layouts of the week
const NOT_SPORTS = ['bike', 'spin', 'run', 'meditation', 'sauna']; // the core kinds and the quiet ones are not «sports of the week»

/** The sports of Aktiv that can be planned in a week: [{ id, name, nameDe, mins, perWeek }], perWeek from their goal in Aktiv (0 = none). */
export function candidateSports(acts = [], monday) {
  return acts
    .filter((a) => a && !a.paused && a.ring === 'move' && !NOT_SPORTS.includes(a.id))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((a) => {
      const goals = activeGoals(a, monday);
      const perWeek = Math.min(2, Math.round(goals.reduce((s, g) => s + (g.count * 7) / Math.max(1, g.days), 0)));
      return { id: a.id, name: a.name, nameDe: a.nameDe, mins: a.minMin > 0 ? a.minMin : 45, perWeek };
    });
}

/**
 * The sports of Aktiv the person wants this week: [{ id, name, mins, perWeek }], at most three. «Goal per sport»:
 * `goals` ({ [id]: times per week, 0–3 }) set in the suggestion wins over the goal in Aktiv.
 */
export function weeklySports(acts = [], monday, goals = {}) {
  const own = (s) => Number.isInteger(goals?.[s.id]);
  return candidateSports(acts, monday)
    .map((s) => ({ ...s, own: own(s), perWeek: own(s) ? Math.max(0, Math.min(3, goals[s.id])) : s.perWeek }))
    .filter((s) => s.perWeek >= 1)
    .sort((a, b) => Number(b.own) - Number(a.own)) // the sports the person set here come first when more than three want a place
    .slice(0, 3)
    .map(({ own: _own, ...s }) => s);
}

/** Roles of the core sessions: [dow (0 = Monday), share of the core minutes, role]. */
const LAYOUTS = [
  [[1, 0.2, 'easy'], [3, 0.2, 'quality'], [5, 0.45, 'long'], [6, 0.15, 'spin']],
  [[2, 0.25, 'easy'], [4, 0.2, 'quality'], [6, 0.55, 'long']],
  [[1, 0.3, 'quality'], [3, 0.3, 'easy'], [5, 0.4, 'long']],
];
const FREE = [[0, 2, 4], [0, 1, 3, 5], [0, 2, 4, 6]]; // days for the sports of each layout
const NAMES = { hit: 'Interval session', strength: 'Strength session', easy: 'Easy endurance session', quality: 'Tempo session', long: 'Long session, calm', spin: 'Easy spin', mid: 'Endurance session' };

const round5 = (x) => Math.max(5, Math.round(x / 5) * 5);

/**
 * The suggestion for the week starting on monday. Input: { monday, today, goal, daysToRace (null without a race),
 * level ('rest' | 'easy' | 'normal' | 'hard' | null, today's readiness), hfvHigh (today's HRV is high, hfv.js: the first hard session of the week moves to today), recentMins (minutes per week of the last
 * weeks, or null), mainKind ('bike' …), sports (weeklySports), variant (0–2), nameOf (a sport's name in the language shown), hoursSet (hours per week the person chose, else null), push (−1 easier, 0, +1 harder), focus (one of FOCUS), strengthSport (id of a strength sport of Aktiv, or null), dayLimits ({ [dow 0 = Monday]: max minutes, 0 = keep the day free }), wx ({ [YYYY-MM-DD]: 'none' | 'showers' | 'rain' }, the forecast of the home place), habits (what the person changed before: { drop: { [session name]: times removed }, mins: { [session name]: { n, ratio } } }, or null) }.
 * Output: { sessions, why: [{ key, vars }], mins } (why: English keys for t()).
 */
export function suggestWeek({ monday, today, goal = null, daysToRace = null, level = null, hfvHigh = false, recentMins = null, mainKind = 'bike', sports = [], variant = 0, nameOf = (s) => s.name, hoursSet = null, push = 0, focus = 'cardio', strengthSport = null, dayLimits = {}, wx = {}, habits = null } = {}) {
  const v = ((variant % VARIANTS) + VARIANTS) % VARIANTS;
  const why = [];
  let hours;
  if (hoursSet) {
    hours = hoursSet; // set by the person with + / −
  } else if (goal?.hours) {
    hours = goal.hours;
    why.push({ key: 'About {n} h this week, from your goal.', vars: { n: hours } });
  } else if (recentMins) {
    hours = Math.min(12, Math.max(2, Math.round((recentMins / 60) * 2) / 2));
    why.push({ key: 'About {n} h this week, like your last weeks.', vars: { n: hours } });
  } else {
    hours = 6;
    why.push({ key: 'About {n} h this week. Set a goal to change it.', vars: { n: hours } });
  }
  let factor = 1;
  const raceWeek = daysToRace != null && daysToRace >= 0 && daysToRace <= 7;
  if (raceWeek) (factor = 0.5), why.push({ key: 'Your race is close: a lighter week.', vars: {} });
  else if (daysToRace != null && daysToRace > 7 && daysToRace <= 14) (factor = 0.75), why.push({ key: 'Two weeks to your race: a little less.', vars: {} });
  if (level === 'rest') (factor *= 0.6), why.push({ key: 'You are tired today: less.', vars: {} });
  else if (level === 'easy') (factor *= 0.8), why.push({ key: 'You are a little tired today: a bit less.', vars: {} });
  // «Härter, Leichter, Fokus»: a bit more or less time and effort; the focus changes the kind of week
  const pushed = Math.max(-1, Math.min(1, Math.round(push)));
  if (pushed === 1) (factor *= 1.15), why.push({ key: 'Harder: a little more time, more effort in the hard session.', vars: {} });
  if (pushed === -1) (factor *= 0.8), why.push({ key: 'Easier: a little less time and a calmer hard session.', vars: {} });
  const foc = FOCUS.includes(focus) ? focus : 'cardio';
  if (foc === 'ruhe') (factor *= 0.6), why.push({ key: 'Focus recovery: short and calm.', vars: {} });
  if (foc === 'hit') why.push({ key: 'Focus intervals: two hard sessions, the rest easy.', vars: {} });
  if (foc === 'kraft') why.push({ key: 'Focus strength: two strength sessions, easy riding.', vars: {} });
  if (foc === 'cardio') why.push({ key: 'Focus endurance: mostly calm sessions and a long one.', vars: {} });
  const total = Math.round(hours * 60 * factor);

  const limit = (dow) => (dow in dayLimits && Number.isFinite(dayLimits[dow]) ? Math.max(0, dayLimits[dow]) : Infinity);
  const isOff = (dow) => limit(dow) === 0;
  const week = weekOf(monday);
  const free = FREE[v].filter((d) => !isOff(d) && week[d] >= today); // days that have passed take no sport
  const sportSessions = [];
  const taken = new Set(LAYOUTS[v].map((d) => d[0]).filter((d) => !isOff(d)));
  const slots = free.filter((d) => !taken.has(d));
  sports.forEach((s) => {
    for (let i = 0; i < s.perWeek && slots.length; i++) sportSessions.push({ dow: slots.shift(), sport: s, mins: s.mins });
  });
  // sports take at most a third of the time (but one session of a sport the person asked for always stays)
  let sportMin = sportSessions.reduce((a, s) => a + s.mins, 0);
  while (sportSessions.length > 1 && sportMin > total / 3) sportMin -= sportSessions.pop().mins;

  // focus strength: two strength sessions on free days (a sport of Aktiv when there is one)
  const strength = [];
  if (foc === 'kraft') {
    const free2 = free.filter((d) => !taken.has(d) && !sportSessions.some((x) => x.dow === d));
    free2.slice(0, 2).forEach((dow) => strength.push({ dow, mins: 40 }));
    sportMin += strength.length * 40;
  }
  const core = Math.max(30, total - sportMin);
  const base = goal?.base ?? 80;
  const days = weekOf(monday);
  let rows = LAYOUTS[v].map(([dow, share, role]) => ({ dow, mins: round5(core * share), role, zone: role === 'long' || role === 'easy' ? 2 : role === 'spin' ? 1 : 3 }));
  // days the person keeps free: the session moves to the nearest day that is open and unused, or falls away
  const keptFree = rows.filter((r) => isOff(r.dow));
  if (keptFree.length) {
    const used = new Set([...rows.filter((r) => !isOff(r.dow)).map((r) => r.dow), ...sportSessions.map((x) => x.dow), ...strength.map((x) => x.dow)]);
    rows = rows.filter((r) => !isOff(r.dow));
    let lost = 0;
    keptFree.forEach((r) => {
      const to = [0, 1, 2, 3, 4, 5, 6].filter((d) => !used.has(d) && !isOff(d)).sort((a, b) => Math.abs(a - r.dow) - Math.abs(b - r.dow) || a - b)[0];
      if (to == null) return void lost++;
      used.add(to);
      rows.push({ ...r, dow: to });
    });
    why.push({ key: 'Your free days stay free.', vars: {} });
    if (lost) why.push({ key: 'No day was left for {n} session(s): they are left out.', vars: { n: lost } });
  }
  // rain on the long session: it moves to the nearest drier day that is open and unused; without one it stays
  const wet = (dow) => wx[days[dow]] === 'rain';
  const longRow = rows.find((r) => r.role === 'long');
  if (longRow && wet(longRow.dow)) {
    const used = new Set([...rows.map((r) => r.dow), ...sportSessions.map((x) => x.dow), ...strength.map((x) => x.dow)]);
    const to = [0, 1, 2, 3, 4, 5, 6]
      .filter((d) => !used.has(d) && !isOff(d) && days[d] >= today && wx[days[d]] !== 'rain' && wx[days[d]] != null)
      .sort((a, b) => Math.abs(a - longRow.dow) - Math.abs(b - longRow.dow) || a - b)[0];
    // no free day: swap with the nearest core session that sits on a dry day (the shorter session takes the wet day)
    const swap = to != null ? null : rows.filter((r) => r !== longRow && wx[days[r.dow]] != null && !wet(r.dow) && days[r.dow] >= today && !isOff(r.dow)).sort((a, b) => Math.abs(a.dow - longRow.dow) - Math.abs(b.dow - longRow.dow) || a.dow - b.dow)[0];
    if (to != null) (longRow.dow = to), why.push({ key: 'Rain on the long day: it moves to a drier day.', vars: {} });
    else if (swap) ([longRow.dow, swap.dow] = [swap.dow, longRow.dow]), why.push({ key: 'Rain on the long day: it moves to a drier day.', vars: {} });
    else why.push({ key: 'Rain on the long day and no drier day: ride indoors or take it as it comes.', vars: {} });
  }
  const capped = Object.keys(dayLimits).some((d) => limit(+d) > 0 && limit(+d) < Infinity);
  if (capped) why.push({ key: 'On days with little time the sessions are shorter.', vars: {} });
  // keep the share in Z1–Z2 near the goal: a tempo session becomes an endurance one when the share would be too low
  const low = () => Math.round((rows.filter((r) => r.zone <= 2).reduce((a, r) => a + r.mins, 0) / Math.max(1, rows.reduce((a, r) => a + r.mins, 0))) * 100);
  const q = rows.find((r) => r.role === 'quality');
  if (foc === 'hit') {
    // two hard sessions: the tempo one and the first easy one become intervals
    const second = rows.find((r) => r.role === 'easy');
    [q, second].filter(Boolean).forEach((r) => ((r.role = 'hit'), (r.zone = 4)));
  } else if (foc === 'ruhe' || foc === 'kraft') {
    if (q) (q.zone = 2), (q.role = 'mid');
  } else if (q && low() < base) (q.zone = 2), (q.role = 'mid');
  // harder / easier moves the hard sessions one zone
  rows.filter((r) => r.zone >= 3).forEach((r) => (r.zone = Math.max(2, Math.min(5, r.zone + pushed))));
  rows.forEach((r) => {
    if (r.role === 'quality' && r.zone <= 2) r.role = 'mid';
    else if (r.role === 'quality' && r.zone >= 4) r.role = 'hit';
  });
  // «HFV in den Vordergrund» (Noah 29.11.2026 «4a»): a high HRV today is the day for the hard session: the next one of this week moves to today
  // (it swaps with a calm session of today, or takes today when it is free; never onto a rainy day or a day the person keeps free)
  if (hfvHigh) {
    const td = days.indexOf(today);
    const hard = td >= 0 ? rows.filter((r) => r.zone >= 3 && r.role !== 'long' && r.dow > td).sort((a, b) => a.dow - b.dow)[0] : null;
    const here = rows.find((r) => r.dow === td);
    const busy = sportSessions.some((x) => x.dow === td) || strength.some((x) => x.dow === td);
    if (hard && !isOff(td) && wx[days[td]] !== 'rain' && !busy && (!here || (here.zone <= 2 && here.role !== 'long'))) {
      if (here) here.dow = hard.dow;
      hard.dow = td;
      why.push({ key: 'Your HRV is high today: the hard session moves to today.', vars: {} });
    }
  }
  const left = new Set(); // names left out because of the person's earlier changes
  const scaled = new Set(); // names whose minutes follow the person's earlier changes
  const sessions = [
    ...rows.map((r) => ({ day: days[r.dow], kind: mainKind, name: NAMES[r.role], mins: r.mins, zone: r.zone })),
    ...strength.map((x) => ({ day: days[x.dow], kind: 'other', sport: strengthSport || undefined, name: strengthSport ? '' : NAMES.strength, mins: x.mins, zone: null })),
    ...sportSessions.map((s) => ({ day: days[s.dow], kind: 'other', sport: s.sport.id, name: '', mins: s.mins, zone: null })),
  ]
    // «Own changes are remembered»: a session the person removed twice is left out, one they lengthened or shortened twice follows
    .filter((s) => !(s.name && s.name !== NAMES.long && (habits?.drop?.[s.name] ?? 0) >= HABIT_AFTER && (left.add(s.name), true)))
    .map((s) => {
      const h = s.name ? habits?.mins?.[s.name] : null;
      if (!h || h.n < HABIT_AFTER || Math.abs(h.ratio - 1) < 0.1) return s;
      scaled.add(s.name);
      return { ...s, mins: round5(s.mins * Math.max(0.6, Math.min(1.6, h.ratio))) };
    })
    .map((s) => ({ ...s, mins: Math.max(5, Math.min(s.mins, limit(days.indexOf(s.day)))) }))
    .sort((a, b) => a.day.localeCompare(b.day))
    .filter((s) => s.day >= today)
    .map((s, i) => ({ ...s, id: `${SRC}-${s.day}-${i}`, src: SRC }));
  left.forEach((name) => why.push({ key: 'You removed «{name}» twice, so it is left out.', vars: { name } }));
  scaled.forEach((name) => why.push({ key: 'You changed the time of «{name}» before, so it follows.', vars: { name } }));
  why.push({ key: 'About {n} % in Z1–Z2 (your goal: {goal} %).', vars: { n: low(), goal: base } });
  return { sessions, why, hours, mins: sessions.reduce((a, s) => a + s.mins, 0), shiftTo: shiftDay(monday, 7) };
}

/**
 * «Training verbessern» 3d: what the person changed in a suggestion before taking it over. `before` is the untouched
 * suggestion, `after` the list taken over; `habits` the memory so far. Removed sessions and changed minutes of
 * sessions that keep their name are counted (the count is kept small). Returns the new memory.
 */
export function learnHabits(habits, before = [], after = []) {
  const out = { drop: { ...(habits?.drop ?? {}) }, mins: { ...(habits?.mins ?? {}) } };
  const kept = new Map(after.map((s) => [s.id, s]));
  for (const s of before) {
    if (!s.name || s.sport) continue;
    const now = kept.get(s.id);
    if (!now) out.drop[s.name] = Math.min(5, (out.drop[s.name] ?? 0) + 1);
    else if (now.name === s.name && now.mins !== s.mins && s.mins > 0) {
      const h = out.mins[s.name] ?? { n: 0, ratio: 1 };
      const r = Math.max(0.5, Math.min(2, now.mins / s.mins));
      out.mins[s.name] = { n: Math.min(5, h.n + 1), ratio: Math.round(((h.ratio * h.n + r) / (h.n + 1)) * 100) / 100 };
    } else if (now.name === s.name) out.drop[s.name] = Math.max(0, (out.drop[s.name] ?? 0) - 1); // taken as suggested: forgets a little
  }
  for (const k of Object.keys(out.drop)) if (!out.drop[k]) delete out.drop[k];
  return out;
}

export const noHabits = (h) => !h || (!Object.keys(h.drop ?? {}).length && !Object.keys(h.mins ?? {}).length);

/**
 * «Training verbessern» 4 «Heute passt» (Noah 03.11.2026): when today's readiness is low, a lighter version of
 * a session planned for today. level 'rest' → half the time and at most zone 2; 'easy' → three quarters and
 * at most zone 3. Returns the lighter session, or null when the level is fine, the session is done, or it is
 * already light.
 */
export function lighterSession(s, level) {
  if (!s || s.done || (level !== 'rest' && level !== 'easy')) return null;
  const rest = level === 'rest';
  const mins = Math.max(15, Math.round((s.mins * (rest ? 0.5 : 0.75)) / 5) * 5);
  const cap = rest ? 2 : 3;
  const zone = s.zone && s.zone > cap ? cap : s.zone;
  if (mins >= s.mins && zone === s.zone) return null;
  return { ...s, mins: Math.min(mins, s.mins), zone };
}

/**
 * «Training verbessern» 6 «Wochenlast-Wächter» (Noah 03.11.2026): a calm hint about the planned load of a week.
 * prev: the minutes actually trained in the 3 weeks before (oldest first), planned: the minutes planned for the week.
 * 'high': planned is more than 30 % over the average of those weeks (average at least 2 h) → target = average × 1.2.
 * 'deload': three weeks that each grew, and this week would grow again → an easier week, target = 60 % of the last one
 * (the «Entlastungswoche» after a build-up). Otherwise null. Observation only, never a rule.
 */
export function weekLoadHint(prev = [], planned = 0) {
  const p = prev.map((m) => Math.max(0, Math.round(m || 0)));
  if (p.length < 3 || !(planned > 0)) return null;
  const avg = p.reduce((s, x) => s + x, 0) / p.length;
  if (avg < 120) return null;
  if (p[0] < p[1] && p[1] < p[2] && planned >= p[2]) return { kind: 'deload', target: Math.round((p[2] * 0.6) / 5) * 5 };
  if (planned > avg * 1.3) return { kind: 'high', target: Math.round((avg * 1.2) / 5) * 5 };
  return null;
}

/**
 * Scale the sessions of a week that are still to come (from today, not done) so the week adds up to target minutes.
 * What is past or done stays. The factor is between 0.4 and 1 (it never makes a week longer); minutes in steps of 5, at least 15.
 */
export function scaleWeek(sessions, { monday, today, target }) {
  const end = shiftDay(monday, 7);
  const inWeek = (s) => s.day >= monday && s.day < end;
  const flexible = (s) => inWeek(s) && s.day >= today && !s.done;
  const fixed = sessions.filter((s) => inWeek(s) && !flexible(s)).reduce((a, s) => a + s.mins, 0);
  const flex = sessions.filter(flexible).reduce((a, s) => a + s.mins, 0);
  if (!flex) return sessions;
  const f = Math.max(0.4, Math.min(1, (target - fixed) / flex));
  return sessions.map((s) => (flexible(s) ? { ...s, mins: Math.max(15, Math.min(s.mins, Math.round((s.mins * f) / 5) * 5)) } : s));
}

/**
 * The plan after a suggestion was taken over (Noah 23.11.2026 «5a»): the days of the shown week from today on get the
 * suggestion, **but what comes from TrainingPeaks stays**. It is fixed at its day and the weekly plan counts it; the feed
 * would not bring a removed one back (it counts as taken out by hand). Everything before today and outside the week stays too.
 * plan: the sessions now; list: the suggestion. Pure.
 */
export function planAfterSuggestion(plan, list, { monday, today }) {
  const end = shiftDay(monday, 7);
  const goes = (s) => s.day >= monday && s.day < end && s.day >= today && s.src !== TP_SRC;
  return [...plan.filter((s) => !goes(s)), ...list];
}

/**
 * The sessions an older «Suggest the week» wrote that still lie ahead (Noah 24.11.2026 «5a»): src «sug», today or later, not ticked.
 * With a weekly plan they count on the hours beside the plan's own units. Pure.
 */
export const oldSuggestions = (sessions, today) => (Array.isArray(sessions) ? sessions : []).filter((s) => s?.src === SRC && s.day >= today && s.done !== true);

/** The sessions without those older suggestions; everything else (own, TrainingPeaks, training plans, free days) stays. Pure. */
export const withoutOldSuggestions = (sessions, today) => {
  const gone = new Set(oldSuggestions(sessions, today).map((s) => s.id));
  return (Array.isArray(sessions) ? sessions : []).filter((s) => !gone.has(s.id));
};
