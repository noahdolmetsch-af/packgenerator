/**
 * «Wisch-Stapel» (Noah «1-5a» 19.12.2026, thread «User Experience mutiger und unkonventioneller machen», docs/decisions/ux-mutiger.md):
 * on the packing day the items still open come one by one as a card. Right: it is in the bag (ticked). Left: it stays at home
 * (off the list, the debrief later asks if it was missing). Up: another bag. Buttons and the arrow keys do the same.
 * A trial behind the switch «Pack as a card stack» (Me › Appearance › To try out). Pure; PackStapel.svelte draws it.
 */

/** How far a card must go before it counts, in px (a short wobble snaps back). */
export const STACK_LINE = 90;

/**
 * The cards: every item not packed yet, bag by bag in the order of the packing day (packSteps), each once.
 * steps: [{ key, title, entries: [{ itemId, qty, packed }] }] → [{ itemId, key, bag, qty }]
 */
export function stackCards(steps = []) {
  const seen = new Set();
  const out = [];
  for (const s of steps) {
    for (const e of s.entries ?? []) {
      if (e.packed || !e.itemId || seen.has(e.itemId)) continue;
      seen.add(e.itemId);
      out.push({ itemId: e.itemId, key: s.key, bag: s.title, qty: e.qty || 1 });
    }
  }
  return out;
}

/**
 * Which way a card was thrown: 'in' (right), 'home' (left), 'bag' (up) or null (not far enough: it snaps back).
 * Sideways wins when the move is more sideways than up; up needs to be more up than sideways.
 */
export function throwOf(dx, dy, line = STACK_LINE) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ax >= line && ax >= ay) return dx > 0 ? 'in' : 'home';
  if (dy <= -line && ay > ax) return 'bag';
  return null;
}

/** The arrow keys: right in, left at home, up another bag. */
export const keyThrow = (key) => ({ ArrowRight: 'in', ArrowLeft: 'home', ArrowUp: 'bag' })[key] ?? null;

/** The other places an item can go to from bag `key`: the bags of the trip, then the empty ones (no duplicates). */
export function otherBags(key, steps = [], spare = []) {
  const seen = new Set([key]);
  const out = [];
  for (const s of [...steps, ...spare]) {
    if (!s?.key || seen.has(s.key)) continue;
    seen.add(s.key);
    out.push({ key: s.key, title: s.title });
  }
  return out;
}
