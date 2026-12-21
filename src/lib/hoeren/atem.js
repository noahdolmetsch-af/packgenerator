/**
 * «Eigene Atemübung» on Hören › Exercises (Noah 20.12.2026 «5a»): you choose the seconds in · hold · out · hold and the minutes, give it a name,
 * and it runs like the built-in breathing exercises (the circle, the voice of the device, «Enter as meditation»). Kept in the settings of Hören
 * (`breaths`, with the backup); ⋯ changes, copies or deletes it (with Undo). Pure rules, tested in tests/hoeren-klaenge.test.js.
 */

export const OWN_PREFIX = 'eigen-';
export const BREATHS_MAX = 12;
export const NAME_MAX = 40;
/** Limits per phase (seconds): in and out at least 2, the holds may be 0. */
export const PHASES = [
  { key: 'in', label: 'Breathe in', min: 2, max: 12 },
  { key: 'hold1', label: 'Hold', min: 0, max: 12 },
  { key: 'out', label: 'Breathe out', min: 2, max: 12 },
  { key: 'hold2', label: 'Hold', min: 0, max: 12 },
];
export const OWN_MINUTES = [3, 5, 10, 15];
export const OWN_DEFAULT = { name: '', breath: [4, 2, 6, 0], min: 5 };
/** Spoken first (an English key for t(); the name is the person's own and never goes through t()). */
export const OWN_INTRO = 'Sit comfortably. Follow the circle: in, hold, out, hold, the way you set it.';

const clampInt = (v, lo, hi, dflt) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt;
};

/** A rhythm within the limits. */
export const rhythmOf = (b) => PHASES.map((p, i) => clampInt(b?.[i], p.min, p.max, OWN_DEFAULT.breath[i]));
/** Minutes within 1–30. */
export const minutesOf = (m) => clampInt(m, 1, 30, OWN_DEFAULT.min);
/** Seconds of one round. */
export const roundOf = (b) => rhythmOf(b).reduce((a, x) => a + x, 0);
/** «4 · 2 · 6 · 0» */
export const patternOf = (b) => rhythmOf(b).join(' · ');

/** The kept exercises out of the raw settings (bad rows dropped, at most BREATHS_MAX). */
export function breathsOf(raw) {
  const out = [];
  for (const x of Array.isArray(raw?.breaths) ? raw.breaths : []) {
    const id = String(x?.id ?? '');
    const name = String(x?.name ?? '').trim().slice(0, NAME_MAX);
    if (!id.startsWith(OWN_PREFIX) || !/^[\w-]{3,40}$/.test(id) || !name || out.some((o) => o.id === id)) continue;
    out.push({ id, name, breath: rhythmOf(x.breath), min: minutesOf(x.min) });
  }
  return { breaths: out.slice(0, BREATHS_MAX) };
}

/** A new id (short, readable, unique in the list). */
export function newId(list = [], seed = Date.now()) {
  let n = Number(seed) % 46656 ** 2;
  let id;
  do id = OWN_PREFIX + (n++).toString(36);
  while (list.some((x) => x.id === id));
  return id;
}

/** Settings with this exercise added (new id) or changed (same id). */
export function withBreath(st, b) {
  const list = st.breaths ?? [];
  const row = { id: b.id || newId(list), name: String(b.name ?? '').trim().slice(0, NAME_MAX), breath: rhythmOf(b.breath), min: minutesOf(b.min) };
  if (!row.name) return st;
  const at = list.findIndex((x) => x.id === row.id);
  const next = at >= 0 ? list.map((x, i) => (i === at ? row : x)) : [...list, row].slice(-BREATHS_MAX);
  return { ...st, breaths: next };
}
/** Settings without it. */
export const withoutBreath = (st, id) => ({ ...st, breaths: (st.breaths ?? []).filter((x) => x.id !== id) });

/** A copy with a new id and «(copy)» in the name; tr: t() for the word. */
export const copyOf = (b, list, tr = (s) => s) => ({ ...b, id: newId(list, Date.now() + 1), name: `${b.name} ${tr('(copy)')}`.slice(0, NAME_MAX) });

/** The exercise the runner plays (uebungen.js shape): a breathing exercise whose name is the person's own. */
export const asExercise = (b) => ({ id: b.id, kind: 'breath', own: true, name: b.name, for: patternOf(b.breath), min: minutesOf(b.min), breath: rhythmOf(b.breath), intro: OWN_INTRO });

/** One of the person's exercises by id, as an exercise (for the address …&play=eigen-…). */
export const ownOf = (st, id) => {
  const b = (st?.breaths ?? []).find((x) => x.id === id);
  return b ? asExercise(b) : null;
};
