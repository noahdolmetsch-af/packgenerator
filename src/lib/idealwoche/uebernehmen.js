/**
 * «In meinen Wochenplan übernehmen» (Noah «1-5a» 19.12.2026, Frage 5a): writes the rest day and the long ride of the ideal week into the week plan
 * of the season (applyIdeal) and offers Undo, which puts the plan back as it was (or takes it away when there was none). The page lists computed
 * days, not things of the person, so it has no ⋯; this is the only place that writes.
 */
import { db as appDb } from '../db.js';
import { t } from '../i18n.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { WEEKPLAN_KEY, planOf } from '../training/wochenplan.js';
import { applyIdeal } from './rechnen.js';

/** week: idealWeek(); season: 'summer' | 'winter'. → the new plan. */
export async function takeIdeal(week, season, d = appDb) {
  const row = await d.settings.get(WEEKPLAN_KEY);
  const before = row?.value ?? null;
  const plan = planOf(before);
  const longT = week.days[week.long]?.items.find((x) => x.kind === 'long')?.t ?? '09:00';
  const next = { ...plan, [season]: applyIdeal(plan[season], { long: week.long, rest: week.rest, longT }) };
  await d.settings.put({ key: WEEKPLAN_KEY, value: next });
  offerDone(t('Taken into your week plan.'), async () => (before == null ? d.settings.delete(WEEKPLAN_KEY) : d.settings.put({ key: WEEKPLAN_KEY, value: before })));
  return next;
}
