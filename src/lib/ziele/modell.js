/**
 * «Ziele im Blick» (Noah 05.12.2026, Thread «Motivierendes Ziel-Dashboard»; Antworten «1c 2c 3b 4a 5a 6a 7c 8b»): one view over all goals of
 * the app: where am I on course, where could I step on the gas. Pure rules, no database and no texts (the words are in words.js);
 * tested in tests/ziele-modell.test.js. The sources that make the items are in quellen.js, the reading is in laden.js.
 *
 * An item is one goal with a time frame, in the same shape for every source:
 *   { id, source, horizon, title: { text } | { key }, state: 'ok' | 'behind' | 'done' | 'plain', count, need,
 *     have, of, unit, fill (0…1), mark (0…1 | null: where the plan stands today), line: { key, vars }, gas: { key, vars, href } | null,
 *     href, fold, rank, trail?, forecast?, history? }
 * - forecast: «if it goes on like this»: { kind: 'days' | 'amount', projected, target, reach: 'sure' | 'close' | 'far' } (a straight line, never a verdict).
 * - history: what the sheet behind a tapped goal draws: { kind: 'year', actual, plan, projected } or { kind: 'weeks', cols, done, plan, goal }.
 * - state: the same two calm words as everywhere («Auf Kurs», «Etwas dahinter», never red, never «missed», Noah 29.11.2026 «Auf Kurs?»);
 *   'plain' = no verdict (the municipalities, a countdown).
 * - count: counts in the headline sentence («4 von 6 auf Kurs»); only goals with a time frame count (Noah «3b»).
 * - need: the goal wants something now; the list shows only these, the rest sits in one closed line (Noah «3b»).
 * - fold: belongs to the closed line when it needs nothing (the activities, Noah «3b»).
 * - gas: an offer to step on the gas (a sentence and a place to go), never an order (Noah «4a»).
 */

/** The order of the page: by time frame (Noah «6a»). */
export const HORIZONS = ['today', 'week', 'until', 'year', 'almost', 'side'];
export const STATES = ['ok', 'behind', 'done', 'plain'];
/** The horizons whose goals count in the headline (milestones and «on the side» never do). */
export const COUNTED = ['today', 'week', 'until', 'year'];
/** At most this many offers (Noah «4a»). */
export const MAX_GAS = 3;

const whole = (n) => Math.max(0, Math.round(Number(n) || 0));
const share = (have, of) => (of > 0 ? Math.max(0, Math.min(1, have / of)) : 0);

/** One item made safe: the fields every view reads, with sensible defaults. */
export function item(x) {
  const horizon = HORIZONS.includes(x.horizon) ? x.horizon : 'side';
  const state = STATES.includes(x.state) ? x.state : 'plain';
  const have = Number(x.have) || 0;
  const of = Number(x.of) || 0;
  const count = x.count ?? (COUNTED.includes(horizon) && state !== 'plain');
  return {
    id: String(x.id),
    source: String(x.source),
    horizon,
    title: x.title ?? { text: '' },
    state,
    count: !!count && state !== 'plain',
    need: x.need ?? state === 'behind',
    have,
    of,
    unit: x.unit ?? 'count',
    fill: x.fill ?? share(have, of),
    mark: x.mark ?? null,
    line: x.line ?? null,
    gas: x.gas ?? null,
    href: x.href ?? '',
    fold: !!x.fold,
    rank: Number(x.rank) || 0,
    ...(x.trail ? { trail: x.trail } : {}),
    ...(x.forecast ? { forecast: x.forecast } : {}),
    ...(x.history ? { history: x.history } : {}),
    ...(x.extra ? { extra: x.extra } : {}),
  };
}

/**
 * The headline: { n, m, behind, done }: n of the m counted goals are on course (done goals are on course, too).
 * null without a counted goal (the card then says nothing, the page shows its empty state).
 */
export function headline(items = []) {
  const c = items.filter((i) => i.count);
  if (!c.length) return null;
  const done = c.filter((i) => i.state === 'done').length;
  const behind = c.filter((i) => i.state === 'behind').length;
  return { n: c.length - behind, m: c.length, behind, done };
}

/** The segments of the bar under the sentence: one per counted goal, the finished first, then on course, then a little behind. */
export function segments(items = []) {
  const order = { done: 0, ok: 1, behind: 2 };
  return items
    .filter((i) => i.count)
    .map((i) => i.state)
    .sort((a, b) => order[a] - order[b]);
}

const HORIZON_RANK = Object.fromEntries(HORIZONS.map((h, i) => [h, i]));

/**
 * The offers «Jetzt etwas Gas»: from the goals that are a little behind and carry an offer, the most pressing first (the nearer
 * time frame first, then the larger gap). level 'rest' (readiness says rest) gives none and sets `rest` (Noah «4a»: «Erholen zählt»).
 * → { rest, offers: [item] } with at most MAX_GAS offers.
 */
export function gasOffers(items = [], { level = null, max = MAX_GAS } = {}) {
  if (level === 'rest') return { rest: true, offers: [] };
  const offers = items
    .filter((i) => i.state === 'behind' && i.gas)
    .sort((a, b) => HORIZON_RANK[a.horizon] - HORIZON_RANK[b.horizon] || b.rank - a.rank || a.id.localeCompare(b.id))
    .slice(0, max);
  return { rest: false, offers };
}

/**
 * The page in its order: [{ horizon, shown: [item] (the list), calm: [item] (the closed line), n }] for every horizon that has something.
 * An item with `fold` that needs nothing goes to `calm`; everything else is shown.
 */
export function sections(items = []) {
  return HORIZONS.map((horizon) => {
    const all = items.filter((i) => i.horizon === horizon).sort((a, b) => b.rank - a.rank || a.id.localeCompare(b.id));
    const calm = all.filter((i) => i.fold && !i.need);
    const shown = all.filter((i) => !calm.includes(i));
    return { horizon, shown, calm, n: all.length };
  }).filter((s) => s.n > 0);
}

/** The closed line of a section: «15 im Soll · 4 brauchen noch etwas» → { ok, need } (need counts the shown ones of the same folding source). */
export function calmCounts(section) {
  const folded = new Set(section.calm.map((i) => i.source));
  const need = section.shown.filter((i) => folded.has(i.source) || i.fold).length;
  return { ok: section.calm.length, need };
}

/**
 * The state of a goal from what is done against what the plan holds until today: on course while the done part is within the leeway of
 * the plan. `of`: the goal; `have`: what is done; `plan`: share of the goal the plan says should be done by now (0…1); `leeway`: share of
 * the goal that may be missing and still count as on course.
 */
export function paceState({ have = 0, of = 0, plan = 0, leeway = 0.05 } = {}) {
  if (!(of > 0)) return 'plain';
  if (have >= of) return 'done';
  return have >= of * plan - of * leeway ? 'ok' : 'behind';
}

/**
 * «If it goes on like this»: a straight line from the pace so far to the end of the frame. have: so far; elapsed: days gone (≥ 1);
 * total: days of the whole frame. → { projected, reach: 'sure' | 'close' | 'far' } or null before enough days have passed (MIN_DAYS).
 */
export const MIN_DAYS = 3;
export function straightLine({ have = 0, of = 0, elapsed = 0, total = 0 } = {}) {
  if (!(of > 0) || !(total > 0) || elapsed < MIN_DAYS) return null;
  const projected = Math.round((have / elapsed) * total);
  const reach = projected >= of ? 'sure' : projected >= of * 0.9 ? 'close' : 'far';
  return { projected, reach };
}

export { whole, share };
