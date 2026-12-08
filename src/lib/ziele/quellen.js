/**
 * «Ziele im Blick»: the sources. One entry per place where the app holds goals; each reads the same data bundle `d` (made in laden.js, or by a
 * test with invented data) and gives items in the shape of modell.js. The list QUELLEN is the one place a new kind of goal goes into
 * (Noah 05.12.2026 «7c»: all areas alike); `tests/ziele-quellen.test.js` checks that every source has a time frame, a name and valid items.
 *
 * The rules of the course are not new: they are the ones of the goal cards («Auf Kurs?», kurs.js), only read together here.
 * Texts do not live here: an item carries a `kind` and numbers, words.js makes the sentence.
 *
 * d: {
 *   today, nowMin,
 *   outdoor: { rec, acts } | null          the challenge Draussen (outdoor.js) and the activities that count
 *   challenges: [goal]                     own daily goals with `auto` (tagesziel.js)
 *   week: { goalMins, doneMins, planLeftMins } | null,  plan: meinPlan() | null
 *   weekGoals: [stand]                     weekgoals.js standsOf
 *   year: { goals, sums, azm: { sum, days } } | null
 *   acts: [activity]                       the activities (names of the weekly goals)
 *   states: [flowStates]                   the activities with goals
 *   weg: [goal]                            lib/weg/weg.js goals
 *   race: coming item | null               the next race
 *   milestones: [r] | null                 evaluated milestones near the next star (only the full page reads them)
 *   gemeinden: snapshot | null
 * }
 */
import { item, paceState, straightLine } from './modell.js';
import { yearSeries, weekSeries, yearDays, reachOf } from './verlauf.js';
import { weekKurs, challengeKurs, challengeForecast } from '../kurs.js';
import { standing as outdoorStanding } from '../outdoor.js';
import { standing as zielStanding } from '../tagesziel.js';
import { yearShare, goalRow } from '../flow/yeargoals.js';
import { LOW_PCT } from '../training/meinplan.js';
import { timeCheck, progress, untilStart } from '../weg/weg.js';

const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);

/** A day of the challenge as the trail: 'ok' | 'miss' | 'today' | 'todo' (for the history, stage 2). */
const trailOf = (st) => st.days.map((d) => d.state);

/** «If it goes on like this» of a challenge: { kind: 'days', projected, target, reach } or null before enough days are decided. */
function daysForecast(st) {
  const f = challengeForecast(st);
  return f ? { kind: 'days', projected: f.projected, target: f.total, reach: reachOf(f.projected, f.total) } : null;
}

/** The challenge «Draussen» (outdoor.js): the minutes of today against the goal of today. */
function outdoorItems(d) {
  const st = d.outdoor?.rec ? outdoorStanding(d.outdoor.rec, d.outdoor.acts ?? [], d.today) : null;
  if (!st || st.phase !== 'running') return [];
  const k = challengeKurs(st, d.nowMin);
  const goal = st.today.goal;
  return [
    item({
      id: 'outdoor',
      source: 'outdoor',
      horizon: 'today',
      title: { kind: 'outdoor' },
      state: k.state,
      have: st.today.total,
      of: goal,
      unit: 'min',
      line: { kind: 'day', vars: { left: k.left, dayNo: st.dayNo, total: st.total, streak: st.streak, doneN: st.doneN, missed: st.missed } },
      gas: k.state === 'behind' || k.left > 0 ? { kind: 'outdoor', vars: { left: k.left }, href: '#/flow/challenges' } : null,
      need: k.left > 0,
      rank: goal > 0 ? k.left / goal : 0,
      href: '#/flow/challenges',
      trail: trailOf(st),
      forecast: daysForecast(st),
    }),
  ];
}

/** The own daily goals (challenges, tagesziel.js) that run today. */
function challengeItems(d) {
  const out = [];
  for (const c of d.challenges ?? []) {
    if (c.stopped || c.closed || d.today > c.until) continue;
    const st = zielStanding(c, d.today);
    if (!st || st.phase !== 'running') continue;
    const k = challengeKurs(st, d.nowMin);
    out.push(
      item({
        id: `challenge:${c.id}`,
        source: 'challenges',
        horizon: 'today',
        title: { text: c.name },
        state: k.state,
        have: st.today.total,
        of: c.goal,
        unit: c.unit ?? 'min',
        line: { kind: 'day', vars: { left: k.left, dayNo: st.dayNo, total: st.total, streak: st.streak, doneN: st.doneN, missed: st.missed } },
        gas: k.left > 0 ? { kind: 'challenge', vars: { left: k.left, name: c.name }, href: '#/flow/challenges' } : null,
        need: k.left > 0,
        rank: c.goal > 0 ? k.left / c.goal : 0,
        href: '#/flow/challenges',
        trail: trailOf(st),
        forecast: daysForecast(st),
      }),
    );
  }
  return out;
}

/** The hours goal of the week (Training › Woche): done and what the plan still holds against the goal. */
function weekHoursItems(d) {
  const w = d.week;
  const k = w ? weekKurs({ doneMins: w.doneMins, planLeftMins: w.planLeftMins, goalMins: w.goalMins }) : null;
  if (!k) return [];
  return [
    item({
      id: 'weekhours',
      source: 'weekHours',
      horizon: 'week',
      title: { kind: 'weekHours' },
      state: k.state,
      have: w.doneMins,
      of: w.goalMins,
      unit: 'min',
      line: { kind: 'weekHours', vars: { missing: k.missing, planLeft: k.planLeft, gap: k.gap } },
      history: d.plan?.weeks ? { kind: 'weeks', cols: d.plan.weeks.map((x) => ({ key: x.monday, kw: x.kw })), ...weekSeries(d.plan.weeks, w.goalMins) } : null,
      gas: k.state === 'behind' ? { kind: 'weekHours', vars: { gap: k.gap }, href: '#/flow/week' } : null,
      rank: w.goalMins > 0 ? k.gap / w.goalMins : 0,
      href: '#/flow/week',
    }),
  ];
}

/** The plan of the week (Mein Trainingsplan): the minutes done against what the plan held for the days up to today. */
function planItems(d) {
  const p = d.plan;
  if (!p?.hasPlan || !(p.week?.plannedMins > 0)) return [];
  const upTo = p.upTo?.plannedMins ?? 0;
  const done = p.week.doneMins;
  const state = done >= p.week.plannedMins ? 'done' : upTo > 0 && done < (upTo * LOW_PCT) / 100 ? 'behind' : 'ok';
  return [
    item({
      id: 'plan',
      source: 'plan',
      horizon: 'week',
      title: { kind: 'plan' },
      state,
      have: done,
      of: p.week.plannedMins,
      unit: 'min',
      mark: upTo / p.week.plannedMins,
      line: { kind: 'plan', vars: { done: p.week.doneUnits, units: p.week.units, soFar: p.soFar } },
      history: p.weeks ? { kind: 'weeks', cols: p.weeks.map((x) => ({ key: x.monday, kw: x.kw })), ...weekSeries(p.weeks, 0) } : null,
      gas: state === 'behind' ? { kind: 'plan', vars: { missing: Math.max(0, upTo - done) }, href: '#/flow/trainingsplan' } : null,
      rank: p.week.plannedMins > 0 ? Math.max(0, upTo - done) / p.week.plannedMins : 0,
      href: '#/flow/trainingsplan',
    }),
  ];
}

/** The own weekly goals (km, an activity n times). */
function weekGoalItems(d) {
  const out = [];
  for (const s of d.weekGoals ?? []) {
    if (s.missing) continue;
    const elapsed = 7 - s.left; // days of the week that are over before today
    const state = s.met ? 'done' : paceState({ have: s.have, of: s.of, plan: elapsed / 7, leeway: 0.15 });
    const unit = s.goal.kind === 'km' ? 'km' : 'times';
    out.push(
      item({
        id: `weekgoal:${s.goal.id}`,
        source: 'weekGoals',
        horizon: 'week',
        title: s.goal.kind === 'km' ? { kind: 'bikeKm' } : { act: (d.acts ?? []).find((a) => a.id === s.goal.actId) ?? null, week: true },
        state,
        have: s.have,
        of: s.of,
        unit,
        mark: elapsed / 7,
        line: { kind: 'weekGoal', vars: { left: Math.max(0, s.of - s.have), days: s.left } },
        gas: state === 'behind' ? { kind: 'weekGoal', vars: { left: Math.max(0, s.of - s.have), days: s.left, unit }, href: '#/flow/sports' } : null,
        rank: s.of > 0 ? (s.of - s.have) / s.of : 0,
        href: '#/flow/sports',
      }),
    );
  }
  return out;
}

/** The year goals (km, metres climbed, active zone minutes). The year sum of the zone minutes is only as complete as the days that are stored. */
function yearItems(d) {
  const y = d.year;
  if (!y) return [];
  const out = [];
  const plan = yearShare(d.today);
  const { elapsed, total } = yearDays(d.today);
  const rows = [
    ['km', 'km', y.sums?.km ?? 0],
    ['hm', 'm', y.sums?.hm ?? 0],
    ['azm', 'min', y.azm?.sum ?? 0],
  ];
  for (const [key, unit, have] of rows) {
    const g = y.goals?.[key];
    if (!g?.on || !(g.of > 0)) continue;
    const partial = key === 'azm' && (y.azm?.days ?? 0) < elapsed * 0.9;
    const state = (partial && have < g.of) || have === 0 ? 'plain' : paceState({ have, of: g.of, plan, leeway: 0.03 });
    const row = goalRow(have, g.of, d.today);
    const pts = y.points?.[key];
    const line = state === 'done' || state === 'plain' ? null : straightLine({ have, of: g.of, elapsed, total });
    out.push(
      item({
        id: `year:${key}`,
        source: 'year',
        horizon: 'year',
        title: { kind: `year.${key}` },
        state,
        count: state !== 'plain',
        have,
        of: g.of,
        unit,
        mark: plan,
        line: { kind: 'year', vars: { ahead: row.ahead, left: Math.max(0, g.of - have), partial } },
        history: pts && state !== 'plain' ? { kind: 'year', ...yearSeries({ points: pts, of: g.of, today: d.today }) } : null,
        forecast: line ? { kind: 'amount', projected: line.projected, target: g.of, reach: line.reach } : null,
        gas: state === 'behind' ? { kind: 'year', vars: { key, ahead: -row.ahead, unit }, href: '#/flow/sports' } : null,
        rank: g.of > 0 ? Math.max(0, -row.ahead) / g.of : 0,
        href: '#/flow/sports',
        extra: { raise: have >= g.of, partial },
      }),
    );
  }
  return out;
}

/**
 * The activities of «Meine Sportarten»: every one counts, the list shows only those that need something (Noah «3b»).
 * One goal, one verdict (Gesamtklicktest B5, 07.12.2026): an activity that has an own goal of the calendar week (Aktiv › Wochenziele) is listed
 * only once, as that goal of the week. The rolling goal of the sport («1× in 7 days», a little behind while nothing happened in the window)
 * and the goal of the week (a little behind only after its pace) said the opposite about the same sport on a Monday; the week goal is the one
 * the person set for the week, so it speaks. The rolling goal still lives on its sport.
 */
function activityItems(d) {
  const out = [];
  const ofWeek = new Set((d.weekGoals ?? []).filter((w) => !w.missing && w.goal?.kind === 'act').map((w) => w.goal.actId));
  for (const s of d.states ?? []) {
    if (s.resting || !s.goals?.length || ofWeek.has(s.act.id)) continue;
    const ofN = s.stand.of;
    const done = s.met;
    const dailyOpen = s.daily && s.open;
    const first = s.goals.find((r) => !r.met);
    // a rolling goal that is not met yet: a little behind only when nothing at all has happened in its window; with a first tick it is on its way
    const state = done || dailyOpen || (first && first.done > 0) ? 'ok' : 'behind';
    const missing = first ? Math.max(0, first.goal.count - first.done) : 0;
    out.push(
      item({
        id: `act:${s.act.id}`,
        source: 'activities',
        horizon: 'week',
        title: { act: s.act },
        state,
        count: true,
        need: dailyOpen || !done,
        fold: true,
        have: s.stand.n,
        of: ofN,
        unit: 'times',
        line: dailyOpen ? { kind: 'actOpen', vars: {} } : done ? { kind: 'actOk', vars: {} } : { kind: 'actLeft', vars: { n: missing, days: first?.goal.days ?? 7 } },
        gas: !done && !dailyOpen ? { kind: 'actLeft', vars: { n: missing, days: first?.goal.days ?? 7 }, href: `#/flow/act/${encodeURIComponent(s.act.id)}` } : null,
        rank: first && first.goal.count > 0 ? missing / first.goal.count : 0,
        href: `#/flow/act/${encodeURIComponent(s.act.id)}`,
      }),
    );
  }
  return out;
}

/** The ways to a goal (Touren › Weg zum Ziel): the steps done and late ones, the days to the start. */
function wegItems(d) {
  const out = [];
  for (const g of d.weg ?? []) {
    const u = untilStart(g, d.today);
    if ((u && u.days < 0) || !g.steps?.length) continue;
    const p = progress(g, d.today);
    if (p.done >= p.total) continue;
    const tc = timeCheck(g, d.today);
    const state = p.late > 0 || tc?.state === 'short' ? 'behind' : 'ok';
    out.push(
      item({
        id: `weg:${g.id}`,
        source: 'weg',
        horizon: 'until',
        title: { text: g.title },
        state,
        have: p.done,
        of: p.total,
        unit: 'count',
        line: { kind: 'weg', vars: { late: p.late, days: u?.days ?? null, next: p.next?.step?.title ?? '' } },
        gas: state === 'behind' ? { kind: 'weg', vars: { late: p.late, next: p.next?.step?.title ?? '' }, href: '#/trips/weg' } : null,
        rank: p.total > 0 ? p.late / p.total : 0,
        href: '#/trips/weg',
      }),
    );
  }
  return out;
}

/** The next race: the countdown, and the steps of its bike countdown when there are some. No verdict without steps. */
function raceItems(d) {
  const r = d.race;
  if (!r?.date) return [];
  const days = daysBetween(d.today, r.date);
  const sum = r.prep?.sum ?? null;
  const known = !!sum && sum.of > 0;
  const state = known ? (sum.late > 0 ? 'behind' : 'ok') : 'plain';
  return [
    item({
      id: `race:${r.key}`,
      source: 'races',
      horizon: 'until',
      title: { text: r.name },
      state,
      count: known,
      have: known ? sum.done : 0,
      of: known ? sum.of : 0,
      unit: 'count',
      line: { kind: 'race', vars: { days: Math.max(0, days), late: sum?.late ?? 0, done: sum?.done ?? 0, of: sum?.of ?? 0 } },
      gas: state === 'behind' ? { kind: 'race', vars: { late: sum.late, name: r.name }, href: r.kind === 'app' ? `#/race/${encodeURIComponent(r.key)}` : '#/race' } : null,
      rank: known && sum.of > 0 ? sum.late / sum.of : 0,
      href: r.kind === 'app' ? `#/race/${encodeURIComponent(r.key)}` : '#/race',
    }),
  ];
}

/** The milestones that are nearly reached: the nearest stars (no verdict, never counted). */
function milestoneItems(d) {
  const out = [];
  for (const r of d.milestones ?? []) {
    const left = Math.max(0, Math.round((r.target - r.value) * 10) / 10);
    out.push(
      item({
        id: `ms:${r.id}`,
        source: 'milestones',
        horizon: 'almost',
        title: { ms: r.m, actId: r.m?.actId ?? '' },
        state: 'plain',
        count: false,
        need: false,
        have: r.value,
        of: r.target,
        unit: r.m?.unit ?? 'count',
        fill: r.progress ?? undefined,
        line: { kind: 'star', vars: { left, star: r.next ?? 1 } },
        rank: r.progress ?? 0,
        href: r.m?.actId ? `#/flow/milestones?act=${encodeURIComponent(r.m.actId)}` : '#/flow/milestones',
      }),
    );
  }
  return out;
}

/** «Nebenbei»: the municipalities have no date and no verdict (Noah 29.11.2026 «2b»); only what is known. */
function sideItems(d) {
  const g = d.gemeinden;
  if (!g?.total) return [];
  return [
    item({
      id: 'gemeinden',
      source: 'gemeinden',
      horizon: 'side',
      title: { kind: 'gemeinden' },
      state: 'plain',
      count: false,
      need: false,
      have: g.been,
      of: g.total,
      unit: 'count',
      line: { kind: 'gemeinden', vars: { left: g.left, pct: g.pct, newYear: g.newYear } },
      href: '#/trips/gemeinden',
    }),
  ];
}

/** The registry: every source with its time frame. A new kind of goal goes here (tests/ziele-quellen.test.js checks the form). */
export const QUELLEN = [
  { id: 'outdoor', horizon: 'today', build: outdoorItems },
  { id: 'challenges', horizon: 'today', build: challengeItems },
  { id: 'weekHours', horizon: 'week', build: weekHoursItems },
  { id: 'plan', horizon: 'week', build: planItems },
  { id: 'weekGoals', horizon: 'week', build: weekGoalItems },
  { id: 'activities', horizon: 'week', build: activityItems },
  { id: 'weg', horizon: 'until', build: wegItems },
  { id: 'races', horizon: 'until', build: raceItems },
  { id: 'year', horizon: 'year', build: yearItems },
  { id: 'milestones', horizon: 'almost', build: milestoneItems },
  { id: 'gemeinden', horizon: 'side', build: sideItems },
];

/** All items of all sources; a source that fails on odd data is left out, never the page. */
export function itemsOf(d) {
  const out = [];
  for (const q of QUELLEN) {
    try {
      out.push(...q.build(d));
    } catch {
      /* one source with odd data never breaks the page */
    }
  }
  return out;
}
