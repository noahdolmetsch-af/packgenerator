/**
 * «Ein Ziel pro Sportart» (Noah «2a» 28.12.2026, Widersprüche-Jagd Runde 5): a sport has its goal «n× in 7 days» (Aktiv › Meine Aktivitäten) and may have an own
 * goal of the week (Aktiv › Wochenziele, flow.weekGoals). With «7 days» meaning the calendar week (Monday to Sunday) both say the same thing, so there is ONE number:
 * the two are kept equal. Whoever was changed last wins; when the app starts and finds them apart (an old backup, two devices), the goal of the week wins,
 * because it is the one typed for the week. Only a sport with exactly one goal of 7 days and no seasons is tied (a sport with sub-goals or seasons keeps its own goals).
 * Pure; the writes are in flowdb.js (putSetting, saveAct) and in alignWeekGoals.
 */
import { WEEK_GOALS_KEY, goalsOf } from './weekgoals.js';

export const WEEK_DAYS = 7;

/** The one goal of 7 days of a sport that can be tied to a goal of the week, or null. */
export function weeklyGoalOf(act) {
  if (!act || act.season || !Array.isArray(act.goals) || act.goals.length !== 1) return null;
  const g = act.goals[0];
  return g && g.days === WEEK_DAYS && Number(g.count) > 0 ? g : null;
}

/** The sports whose goal differs from their goal of the week: [{ act (with the new count), of }] (the goal of the week wins). */
export function actsToAlign(acts = [], weekGoals = []) {
  const out = [];
  for (const w of goalsOf(weekGoals)) {
    if (w.kind !== 'act') continue;
    const act = acts.find((a) => a.id === w.actId);
    const g = weeklyGoalOf(act);
    if (!g || g.count === w.of) continue;
    out.push({ act: { ...act, goals: [{ ...g, count: w.of }] }, of: w.of });
  }
  return out;
}

/** The goals of the week with the number of this sport's goal taken over (the sport was changed): the same list when nothing differs. */
export function weekGoalsFromAct(weekGoals = [], act) {
  const g = weeklyGoalOf(act);
  if (!g) return weekGoals;
  let changed = false;
  const next = (Array.isArray(weekGoals) ? weekGoals : []).map((w) => {
    if (w?.kind === 'act' && w.actId === act.id && Number(w.of) !== g.count) {
      changed = true;
      return { ...w, of: g.count };
    }
    return w;
  });
  return changed ? next : weekGoals;
}

/** The goal of the week was saved: the sports follow. Returns how many sports changed. */
export async function alignActsToWeekGoals(db, weekGoals) {
  const list = actsToAlign(await db.flowActs.toArray(), weekGoals);
  if (list.length) await db.flowActs.bulkPut(JSON.parse(JSON.stringify(list.map((x) => x.act))));
  return list.length;
}

/** A sport was saved: its goal of the week follows. Returns whether the list changed. */
export async function alignWeekGoalsToAct(db, act) {
  const row = await db.settings.get(WEEK_GOALS_KEY);
  if (!row?.value) return false;
  const next = weekGoalsFromAct(row.value, act);
  if (next === row.value) return false;
  await db.settings.put({ key: WEEK_GOALS_KEY, value: JSON.parse(JSON.stringify(next)) });
  return true;
}

/** At the start: the goals of the week and the goals of the sports are made equal once (the goal of the week wins). */
export async function alignWeekGoals(db) {
  const row = await db.settings.get(WEEK_GOALS_KEY);
  if (!row?.value) return 0;
  return alignActsToWeekGoals(db, row.value);
}
