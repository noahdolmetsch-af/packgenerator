/**
 * «Packen lernt» (Noah 30.11.2026 «1a 2a 3a 4a 5a»): the card at the top of the packing list. It looks at the
 * last trips of the same kind (kind.js) and suggests, never changes by itself:
 * - leave out: the ballast (3 times not used in a row, packhints.js), from 20 g (unweighed stays), heaviest first;
 * - take along: a thing named missing in 2 of the last 3 debriefs of this kind (a hidden one stays hidden);
 * - amount (Noah 05.12.2026 «5a»): how much food and drink was really used per day, mengen.js.
 * At most MAX_ROWS rows. Pure, tested in tests/packlernt.test.js.
 */
import { ballast, history } from '../packhints.js';
import { sameKind } from './kind.js';
import { forgotKey } from '../checks.js';
import { mengen } from './mengen.js';

export const MAX_ROWS = 3;
export const MIN_G = 20;
export const MISSED_MIN = 2;
const LOOK = 3;

/** The things missing on at least MISSED_MIN of the last LOOK trips of this kind: [{ key, name, n, titles, itemId }]. */
export function missedLike(trip, trips, debriefs, prefs = null) {
  const hidden = new Set(prefs?.hidden ?? []);
  const last = history(trip, trips, debriefs).filter(({ t }) => sameKind(trip, t)).slice(0, LOOK);
  const found = new Map();
  for (const { d, t } of last) {
    const seen = new Set();
    for (const m of d.missing ?? []) {
      const name = String(m?.name ?? '').trim();
      const key = forgotKey(name);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const row = found.get(key) ?? { key, name, n: 0, titles: [], itemId: null };
      row.n += 1;
      row.titles.push(t.title);
      row.itemId ??= m.itemId ?? null;
      found.set(key, row);
    }
  }
  return [...found.values()].filter((r) => r.n >= MISSED_MIN && !hidden.has(r.key)).sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
}

/**
 * The suggestions: { weg: [{ itemId, name, g, n, titles }], dazu: [{ key, name, n, titles, itemId }], menge: [{ itemId, name, qty, want, perDay, n, used }], total }.
 * resolve(row) gives the gear item of a missing thing (or null): a thing that is no gear item stays with the
 * card «Most often forgotten». A thing already on the list is not suggested.
 */
export function lernt(trip, items, trips, debriefs, { prefs = null, resolve = () => null } = {}) {
  if (!trip) return { weg: [], dazu: [], menge: [], total: 0 };
  const on = new Set((trip.entries ?? []).map((e) => e.itemId));
  const weg = ballast(trip, items, trips, debriefs, { like: true, minG: MIN_G }).rows.slice(0, MAX_ROWS);
  const dazu = [];
  for (const r of missedLike(trip, trips, debriefs, prefs)) {
    const it = resolve(r);
    if (!it || on.has(it.id)) continue;
    dazu.push({ ...r, itemId: it.id });
  }
  const room = Math.max(0, MAX_ROWS - weg.length);
  const shown = dazu.slice(0, room);
  const menge = mengen(trip, items, trips, debriefs);
  return { weg, dazu: shown, menge, total: weg.length + shown.length + menge.length };
}
