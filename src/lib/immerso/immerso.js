/**
 * «Immer so?» (Probe 5 von «Mutiger bedienen», Noah «1-5a» 19.12.2026, Idee 6, docs/decisions/immerso.md): learning instead of settings.
 * When you do the same thing three times, the app asks once «Immer so?». «Ja» makes it the rule (with Undo, and later from the list
 * on «Was die App gelernt hat»), «Nein» never asks that again, and never more than one such question a day.
 *
 * Three things it learns, each from what the app already keeps or from one small counter:
 * - bag: an item you put into another bag than its usual one on 3 finished trips (pack/taschelernen.js learnedBags, the same rule and
 *   the same «do not ask again» list as the card on the packing day);
 * - care: a care with a km interval (wax the chain …) you did 3 times in a row at about the same distance, but not the one set
 *   (the part's history in care.js; the change is care/plan.js careChange, the same as the window «Pflege für …»);
 * - later: a kind of row of «Jetzt dran» you put off for a week on 3 different days within 60 days (counted here, `seen`); «Ja»
 *   switches that kind off as «Zeilen wählen» does (home/rows.js setKind).
 *
 * Setting IMMER_KEY: { day, seen: { [key]: [days] }, rules: [rule], no: [key] }. day = the last day a question was answered.
 * Pure: no clock, no database, no texts. Tested in tests/immerso.test.js.
 */
import { learnedBags } from '../pack/taschelernen.js';
import { careItems, careRow } from '../care/plan.js';
import { PART } from '../care.js';
import { isRetired } from '../bikeretire.js';
import { IMMER_KEY, REPEAT, WINDOW_DAYS, KINDS, ORDER, immerOf, noteLater } from './zaehlen.js';
import { shiftDays } from '../daymath.js';

export { IMMER_KEY, REPEAT, WINDOW_DAYS, immerOf, noteLater };

/** The distances of a care differ at most this share from their middle, and the middle differs at least this share from the set one. */
export const CARE_SPREAD = 0.2;
const CARE_MIN_KM = 20;

/** later: the kinds of row you put off on REPEAT different days within WINDOW_DAYS, and that are still on. */
export function laterAsks(raw, rowsCfg, today) {
  const c = immerOf(raw);
  const off = new Set(Array.isArray(rowsCfg?.off) ? rowsCfg.off : []);
  const from = shiftDays(today, -WINDOW_DAYS);
  const out = [];
  for (const [key, days] of Object.entries(c.seen)) {
    const kind = key.startsWith('later:') ? key.slice(6) : null;
    if (!kind || !KINDS.has(kind) || off.has(kind)) continue;
    const n = days.filter((d) => d > from && d <= today).length;
    if (n >= REPEAT) out.push({ key, kind: 'later', rowKind: kind, n });
  }
  return out;
}

/** bag: the items of your inventory you keep putting into another bag (the clearest first). */
export function bagAsks({ items = [], trips = [], debriefs = [], off = [] }) {
  const all = { id: '-immerso-', entries: items.map((i) => ({ itemId: i.id })) };
  return learnedBags({ trip: all, items, trips, debriefs, off }).map((r) => ({
    key: `bag:${r.id}`,
    kind: 'bag',
    itemId: r.id,
    name: r.item.nameDe || r.item.name || '',
    item: r.item,
    slot: r.slot,
    from: r.item.defaultBag ?? null,
    n: r.n,
    of: r.of,
  }));
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/** The km between the last REPEAT services of one care, or null (too few, a km missing, or not growing). */
export function careGaps(bike, careKey) {
  const c = careItems(bike).find((x) => x.key === careKey);
  if (!c || c.kind !== 'interval') return null;
  const part = (bike?.parts ?? []).find((p) => p.key === c.parts[0]);
  const done = (part?.history ?? []).filter((h) => h && (h.action === 'service' || h.action === 'replace'));
  const last = done.slice(-(REPEAT + 1));
  if (last.length < REPEAT + 1 || last.some((h) => typeof h.km !== 'number')) return null;
  const gaps = last.slice(1).map((h, i) => h.km - last[i].km);
  return gaps.every((g) => g > 0) ? gaps : null;
}

/** care: the cares by km you did REPEAT times at about the same distance, which is clearly not the one set. */
export function careAsks(bikes = []) {
  const out = [];
  for (const bike of bikes ?? []) {
    if (!bike?.id || isRetired(bike)) continue;
    for (const c of careItems(bike)) {
      if (c.kind !== 'interval' || !PART[c.parts[0]]) continue;
      const row = careRow(bike, c.key);
      const set = row?.on ? row.values.everyKm : null;
      if (!(set > 0)) continue;
      const gaps = careGaps(bike, c.key);
      if (!gaps) continue;
      const m = median(gaps);
      if (gaps.some((g) => Math.abs(g - m) / m > CARE_SPREAD)) continue;
      const km = Math.max(10, Math.round(m / 10) * 10);
      if (Math.abs(km - set) < CARE_MIN_KM || Math.abs(km - set) / set < CARE_SPREAD) continue;
      out.push({ key: `care:${bike.id}:${c.key}`, kind: 'care', bikeId: bike.id, bikeName: bike.name ?? '', careKey: c.key, careName: c.name, everyKm: km, from: set, gaps });
    }
  }
  return out;
}

/**
 * The one question for today, or null: none when a question was answered today (at most one a day), none for a thing you said
 * «Nein» to or that is a rule already, and none for a row you put off (`hidden(key)`). Bags first, then care, then rows.
 */
export function pickAsk(asks, raw, today, hidden = () => false) {
  const c = immerOf(raw);
  if (c.day === today) return null;
  const skip = new Set([...c.no, ...c.rules.map((r) => r.id)]);
  return [...asks].filter((a) => a && !skip.has(a.key) && !hidden(a.key)).sort((a, b) => ORDER[a.kind] - ORDER[b.kind])[0] ?? null;
}

/** The rule kept after «Ja»: only what the list needs to name it and to undo it. */
export function ruleOf(ask, today) {
  const base = { id: ask.key, kind: ask.kind, at: today };
  if (ask.kind === 'bag') return { ...base, itemId: ask.itemId, name: ask.name, slot: ask.slot, from: ask.from };
  if (ask.kind === 'care') return { ...base, bikeId: ask.bikeId, bikeName: ask.bikeName, careKey: ask.careKey, careName: ask.careName, everyKm: ask.everyKm, from: ask.from };
  return { ...base, rowKind: ask.rowKind };
}

/** The setting after an answer: «Ja» keeps the rule, «Nein» the key; either way no more question today and the counter starts again. */
export function answer(raw, ask, yes, today) {
  const c = immerOf(raw);
  const seen = { ...c.seen };
  delete seen[ask.key];
  return {
    ...c,
    day: today,
    seen,
    rules: yes ? [...c.rules.filter((r) => r.id !== ask.key), ruleOf(ask, today)] : c.rules,
    no: yes ? c.no : [...new Set([...c.no, ask.key])],
  };
}

/** The setting without one rule (the list «Was die App gelernt hat», «Löschen»); the app may ask about it again later. */
export function forget(raw, id) {
  const c = immerOf(raw);
  return { ...c, rules: c.rules.filter((r) => r.id !== id) };
}
