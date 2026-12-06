/**
 * «Zähneputzen ist nie Bewegung» (Noah 05.12.2026 «2a», Paket 2 der impeccable-Prüfung des Wochenrückblicks): an activity that is plainly
 * an everyday habit (brushing teeth, flossing) stood in the ring «Move» in some lists, so it was counted as movement time, as a unit and
 * under «Bewegen» in the tick grid. One time (setting flow.alltagUmzug) such an activity moves to the ring «Alltag», where Noah's own rule
 * of 01.12.2026 says it belongs. It keeps its name, goals, ticks and streak. A person who put it back into another ring afterwards keeps
 * that choice (the move happens once), and «Undo» puts the old ring back. Pure plan + one transaction; tests/alltag-umzug.test.js.
 */
export const UMZUG_KEY = 'flow.alltagUmzug';
/** Names that are everyday care and no sport, folded to lower case without accents. */
const WORDS = /(zahn|zaehn|teeth|tooth|floss)/;
// accents off (a name typed on a Mac may hold «a» + a combining diaeresis), «ä» also as «ae»
const fold = (s) => String(s ?? '').toLowerCase().replace(/ä/g, 'ae').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** The activities that should move: [{ id, ring }] with their old ring. */
export function umzugPlan(acts = []) {
  return acts.filter((a) => a && a.ring !== 'everyday' && WORDS.test(fold(`${a.nameDe ?? ''} ${a.name ?? ''}`))).map((a) => ({ id: a.id, ring: a.ring ?? 'move' }));
}

/** Once: move the plan's activities to «Alltag». → the list of moved { id, ring, name } (empty when nothing moved or done before). */
export async function ensureAlltagUmzug(db) {
  let moved = [];
  await db.transaction('rw', db.flowActs, db.settings, async () => {
    if (await db.settings.get(UMZUG_KEY)) return;
    const acts = await db.flowActs.toArray();
    if (!acts.length) return; // nothing to judge yet: try again with the first activities
    const plan = umzugPlan(acts);
    for (const p of plan) await db.flowActs.update(p.id, { ring: 'everyday' });
    moved = plan.map((p) => ({ ...p, name: acts.find((a) => a.id === p.id)?.nameDe ?? acts.find((a) => a.id === p.id)?.name ?? '' }));
    await db.settings.put({ key: UMZUG_KEY, value: true });
  });
  return moved;
}

/** Put the old rings back (the toast's «Undo»). */
export async function undoAlltagUmzug(db, moved = []) {
  await db.transaction('rw', db.flowActs, async () => {
    for (const p of moved) await db.flowActs.update(p.id, { ring: p.ring });
  });
}
