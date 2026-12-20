/**
 * Which ONE exercise the calm suggestion names (Noah 19.12.2026 «3a», docs/decisions/ruhe-vorschlag.md): your own templates of the meditation
 * page and the three short ones (flowmed.js SEED_TEMPLATES_3: breath 3, body scan 10, walking outside 15). It learns from the days it named calm
 * (the record of anlass.js): every meditation on such a day counts for that reason, with its depth after the gong and the drop of the pulse of
 * the watch (medpuls.js). From LEARN_MIN sessions with a depth the best one for the reason comes first; before that a short one that suits the
 * reason, so the app can compare. Observation only. Pure; tests/ruhe.test.js.
 */
import { ruheOf } from './anlass.js';

/** The short templates that suit a reason first (ids of flowmed.js SEED_TEMPLATES_3). */
export const PREFER = {
  night: ['tpl-breath3', 'tpl-scan10'],
  hrv: ['tpl-scan10', 'tpl-breath3'],
  pulse: ['tpl-breath3', 'tpl-scan10'],
  akku: ['tpl-walk15', 'tpl-breath3'],
  week: ['tpl-scan10', 'tpl-walk15'],
  tour: ['tpl-scan10', 'tpl-breath3'],
};
/** Sessions with a depth an exercise needs before it counts as learned for a reason. */
export const LEARN_MIN = 2;

/** The exercise of a session: its template, else its kind. */
export const exKey = (s) => (s?.tplId ? String(s.tplId) : s?.art ? `art:${s.art}` : null);

const mean = (l) => (l.length ? Math.round((l.reduce((a, b) => a + b, 0) / l.length) * 10) / 10 : null);

/**
 * What the days named calm teach: Map reason → Map exercise → { n, depth, dN, drop, pN }.
 * rec: the record of anlass.js; sessions: flowSessions of the meditation; pulse: the kept pulse rows (medpuls.js readRows), or [].
 */
export function learned({ rec, sessions = [], pulse = [] } = {}) {
  const kindOf = new Map(ruheOf(rec).days.map((d) => [d.day, d.kind]));
  const dropBy = new Map((pulse ?? []).filter((r) => r?.id && Number.isFinite(r.pre) && Number.isFinite(r.low)).map((r) => [r.id, r.pre - r.low]));
  const out = new Map();
  for (const s of sessions ?? []) {
    const kind = kindOf.get(s?.day);
    const key = exKey(s);
    if (!kind || !key) continue;
    if (!out.has(kind)) out.set(kind, new Map());
    const m = out.get(kind);
    const x = m.get(key) ?? { n: 0, depths: [], drops: [] };
    x.n += 1;
    const d = Math.round(Number(s.depth));
    if (d >= 1 && d <= 5) x.depths.push(d);
    if (dropBy.has(s.id)) x.drops.push(dropBy.get(s.id));
    m.set(key, x);
  }
  for (const m of out.values()) for (const [k, x] of m) m.set(k, { n: x.n, depth: mean(x.depths), dN: x.depths.length, drop: mean(x.drops), pN: x.drops.length });
  return out;
}

/**
 * The exercises for a reason in their order: { tpl, stat } (stat: what the days named calm show for it, or null).
 * tpls: the templates of the meditation page (medTemplates: the last used first); stats: learned().
 */
export function rankFor(kind, tpls = [], stats = new Map()) {
  const m = stats.get(kind) ?? new Map();
  const statOf = (t) => m.get(t.id) ?? (t.art ? (m.get(`art:${t.art}`) ?? null) : null);
  const all = tpls.filter((t) => t?.id && !t.open).map((t) => ({ tpl: t, stat: statOf(t) }));
  const known = all.filter((x) => x.stat?.dN >= LEARN_MIN).sort((a, b) => b.stat.depth - a.stat.depth || (b.stat.drop ?? 0) - (a.stat.drop ?? 0));
  const pref = (PREFER[kind] ?? []).map((id) => all.find((x) => x.tpl.id === id)).filter((x) => x && !known.includes(x));
  const rest = all.filter((x) => !known.includes(x) && !pref.includes(x));
  return [...known, ...pref, ...rest];
}

/**
 * The exercise to name: the first of the order, or the next one after «Other exercise» (skip). from: the exercise named earlier today (the record),
 * so a reload names the same one. → { tpl, stat, learned } | null
 */
export function pickUebung({ kind, tpls = [], stats = new Map(), skip = 0, from = null } = {}) {
  const list = rankFor(kind, tpls, stats);
  if (!list.length) return null;
  const at = Math.max(0, list.findIndex((x) => x.tpl.id === from));
  const i = at + skip;
  const x = list[((i % list.length) + list.length) % list.length];
  return { ...x, learned: x.stat?.dN >= LEARN_MIN, list };
}
