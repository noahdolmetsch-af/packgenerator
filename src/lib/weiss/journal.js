/**
 * «Lern-Journal» (Noah «5c» 29.12.2026, Idee 9, `docs/decisions/lern-journal.md`): for every lever of «Was die App über dich weiss» whether it
 * still holds. The same calculation is run again as it stood 30, 60 and 90 days ago (nothing is stored, so a restored backup agrees):
 * a lever that showed at every check holds since that long; one that showed before but not today is «gone». Pure. Observation only,
 * never a cause. `series` must reach back WINDOW_DAYS + JOURNAL_DAYS days (seriesOf with that many days).
 */
import { insights, leversOf, leverId, addDays } from '../erkenntnisse.js';

/** How many days back the journal looks, and the checks in between. */
export const JOURNAL_DAYS = 90;
export const CHECKS = [0, 30, 60, 90];

/** One entry per check, newest first: { ago, day, levers: Map<leverId, row> } with every lever that showed on that day. */
export function journalOf(series, today, opt = {}) {
  return CHECKS.map((ago) => {
    const day = addDays(today, -ago);
    return { ago, day, levers: new Map(leversOf(insights(series, day, opt), 99).map((x) => [leverId(x), x])) };
  });
}

/**
 * How long a lever has held: 0 (it shows now, but did not 30 days ago), 30, 60 or 90 (it showed at every check back to that day);
 * -1 when it does not show now.
 */
export function holdDays(journal, id) {
  let held = -1;
  for (const c of journal ?? []) {
    if (!c.levers.has(id)) break;
    held = c.ago;
  }
  return held;
}

/** Levers that showed at an earlier check but not now: [{ id, row, ago }] with the newest check that had them, newest ago first. */
export function goneLevers(journal, hidden = new Set()) {
  const now = journal?.[0]?.levers ?? new Map();
  const out = new Map();
  for (const c of (journal ?? []).slice(1)) {
    for (const [id, row] of c.levers) if (!now.has(id) && !hidden.has(id) && !out.has(id)) out.set(id, { id, row, ago: c.ago });
  }
  return [...out.values()].sort((a, b) => a.ago - b.ago);
}
