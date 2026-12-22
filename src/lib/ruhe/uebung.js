/**
 * Which ONE exercise the calm suggestion names (Noah 19.12.2026 «3a», docs/decisions/ruhe-vorschlag.md): your own templates of the meditation
 * page and the three short ones (flowmed.js SEED_TEMPLATES_3: breath 3, body scan 10, walking outside 15). It learns from the days it named calm
 * (the record of anlass.js): every meditation on such a day counts for that reason, with its depth after the gong and the drop of the pulse of
 * the watch (medpuls.js). From LEARN_MIN sessions with a depth the best one for the reason comes first; before that a short one that suits the
 * reason, so the app can compare. Observation only. Pure; tests/ruhe.test.js.
 */
import { ruheOf, KINDS } from './anlass.js';
import { tiefOf } from '../flow/pulstief.js';

/** The short templates that suit a reason first (ids of flowmed.js SEED_TEMPLATES_3). */
export const PREFER = {
  night: ['tpl-breath3', 'tpl-scan10', 'guided:ruhig'],
  hrv: ['tpl-scan10', 'tpl-breath3', 'guided:koerper'],
  pulse: ['tpl-breath3', 'tpl-scan10', 'guided:ruhig'],
  akku: ['tpl-walk15', 'tpl-breath3', 'guided:ankommen'],
  week: ['tpl-scan10', 'tpl-walk15', 'guided:koerper'],
  tour: ['tpl-scan10', 'tpl-breath3', 'guided:abend'],
};
/** Sessions with a depth an exercise needs before it counts as learned for a reason. */
export const LEARN_MIN = 2;

/** The exercise of a session: the guided exercise of Hören (ruhe/gefuehrt.js, Schritt 3), else its template, else its kind. */
export const exKey = (s) => (s?.guided ? `guided:${s.guided}` : s?.tplId ? String(s.tplId) : s?.art ? `art:${s.art}` : null);

const mean = (l) => (l.length ? Math.round((l.reduce((a, b) => a + b, 0) / l.length) * 10) / 10 : null);

/**
 * What the days named calm teach: Map reason → Map exercise → { n, depth, dN, drop, pN, yes, asked } (yes/asked: the answers of the next
 * morning to «Hat es geholfen?», Noah «4b»).
 * rec: the record of anlass.js; sessions: flowSessions of the meditation; pulse: the kept pulse rows (medpuls.js readRows), or [].
 */
export function learned({ rec, sessions = [], pulse = [] } = {}) {
  const days = ruheOf(rec).days;
  const kindOf = new Map(days.map((d) => [d.day, d.kind]));
  const helpedOf = new Map(days.filter((d) => d.helped).map((d) => [d.day, d.helped]));
  const dropBy = new Map((pulse ?? []).filter((r) => r?.id && Number.isFinite(r.pre) && Number.isFinite(tiefOf(r))).map((r) => [r.id, r.pre - tiefOf(r)]));
  const out = new Map();
  for (const s of sessions ?? []) {
    const kind = kindOf.get(s?.day);
    const key = exKey(s);
    if (!kind || !key) continue;
    if (!out.has(kind)) out.set(kind, new Map());
    const m = out.get(kind);
    const x = m.get(key) ?? { n: 0, depths: [], drops: [], yes: 0, asked: 0 };
    x.n += 1;
    const h = helpedOf.get(s.day);
    if (h) {
      x.asked += 1;
      if (h === 'yes') x.yes += 1;
    }
    const d = Math.round(Number(s.depth));
    if (d >= 1 && d <= 5) x.depths.push(d);
    if (dropBy.has(s.id)) x.drops.push(dropBy.get(s.id));
    m.set(key, x);
  }
  for (const m of out.values()) for (const [k, x] of m) m.set(k, { n: x.n, depth: mean(x.depths), dN: x.depths.length, drop: mean(x.drops), pN: x.drops.length, yes: x.yes, asked: x.asked });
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
  // an exercise that did not help by your answers (at least LEARN_MIN answers, fewer than half «yes») goes last
  const no = (x) => x.stat?.asked >= LEARN_MIN && x.stat.yes * 2 < x.stat.asked;
  // learned: LEARN_MIN sessions with a depth, or (a guided exercise has no depth, Schritt 3) LEARN_MIN answers, at least half «yes»
  const yes = (x) => x.stat?.asked >= LEARN_MIN && x.stat.yes * 2 >= x.stat.asked;
  const rate = (x) => (x.stat?.asked ? x.stat.yes / x.stat.asked : 0);
  const known = all
    .filter((x) => (x.stat?.dN >= LEARN_MIN || yes(x)) && !no(x))
    .sort((a, b) => (b.stat.depth ?? 0) - (a.stat.depth ?? 0) || rate(b) - rate(a) || (b.stat.drop ?? 0) - (a.stat.drop ?? 0));
  const pref = (PREFER[kind] ?? []).map((id) => all.find((x) => x.tpl.id === id)).filter((x) => x && !known.includes(x) && !no(x));
  const rest = all.filter((x) => !known.includes(x) && !pref.includes(x));
  return [...known, ...pref, ...rest.filter((x) => !no(x)), ...rest.filter(no)];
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
  return { ...x, learned: x.stat?.dN >= LEARN_MIN || (x.stat?.asked >= LEARN_MIN && x.stat.yes * 2 >= x.stat.asked), list };
}

/**
 * «Was dir hilft» on the meditation page (Noah «1a 2a 3a 4b 5b», Schritt 2): per reason the exercise that did best on such days so far,
 * in the order of KINDS. → [{ kind, ex, n, depth, dN, drop, yes, asked }]: the most «yes» answers first, then the depth, then how often.
 */
export function ruheRows(stats = new Map()) {
  const out = [];
  for (const kind of KINDS) {
    const m = stats.get(kind);
    if (!m?.size) continue;
    const rate = (x) => (x.asked ? x.yes / x.asked : -1);
    const [ex, x] = [...m.entries()].sort(([, a], [, b]) => rate(b) - rate(a) || (b.depth ?? 0) - (a.depth ?? 0) || b.n - a.n)[0];
    out.push({ kind, ex, ...x });
  }
  return out;
}
