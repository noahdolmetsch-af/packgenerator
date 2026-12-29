/**
 * «Pässe» = the passes of Neuland: the 18 (or any number of) passes collected by a tap on the old page move into
 * Neuland once (Noah «a» 29.12.2026, Runde 7). Nothing is lost: a pass that Neuland knows (the same place within
 * 1.5 km, or the same name) becomes «I was there» on its day, a pass Neuland does not know (an own one, a well-known
 * one it lacks) becomes an own item of the collection with its height. The old list stays where it is, marked as
 * taken over (`migrated`), so a backup restored later takes nothing twice.
 * Pure part tested in tests/paesse-uebernahme.test.js.
 */
import { PAESSE_KEY, stateOf as paesseOf, passOf } from './sammlung.js';
import { stateOf as nlOf, addItem, editItem, tick, untick } from '../neuland/neuland.js';

const CID = 'passes';
const MATCH_KM = 1.5;
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

function km(a, b) {
  const R = 6371;
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** The Neuland pass that is this one (place first, then name), or null. items: the built-in passes of Neuland. */
function match(p, cat, items) {
  if (cat) {
    let best = null;
    for (const it of items) {
      if (!Number.isFinite(it.lat) || !Number.isFinite(it.lon)) continue;
      const d = km(cat, it);
      if (d <= MATCH_KM && (!best || d < best.d)) best = { it, d };
    }
    if (best) return best.it;
  }
  const n = norm(cat?.name ?? p.name);
  return items.find((it) => norm(it.name) === n) ?? null;
}

/**
 * paesse: the old value (stateOf) · neuland: the Neuland state · items: the built-in passes of Neuland ([{ id, name, lat, lon, alt }])
 * → { state, moved, added }: the new Neuland state, how many became «I was there» on a known pass, how many are new own items
 * (the passes you sent away with «Not ridden» become «Not there»).
 */
export function uebernehmen(paesse, neuland, items, today) {
  let state = nlOf(neuland);
  let moved = 0;
  let added = 0;
  for (const p of paesseOf(paesse).list) {
    const cat = p.key ? passOf(p.key) : null;
    const day = p.date || today;
    const known = match(p, cat, items);
    if (known) {
      if (state.ticks[CID]?.[known.id]) continue; // already ticked by hand: that day stays
      state = tick(state, CID, known.id, day);
      if (norm(p.name) !== norm(cat?.name ?? known.name) && norm(p.name) !== norm(known.name)) state = editItem(state, CID, known.id, { name: p.name }); // a name you changed stays
      moved++;
    } else {
      const id = `x-pass-${p.id}`; // the same id every time: taken over once, even from a restored old backup
      if ((state.extra[CID] ?? []).some((i) => i.id === id)) continue;
      state = addItem(state, CID, { name: p.name, lat: cat?.lat ?? null, lon: cat?.lon ?? null, alt: p.m ?? cat?.m ?? null }, id).state;
      state = tick(state, CID, id, day);
      added++;
    }
  }
  // «Not ridden» said to a suggestion of the old page becomes «Not there» (it stays away, unless you ticked it)
  for (const key of paesseOf(paesse).skipped) {
    const cat = passOf(key);
    const known = cat ? match({ name: cat.name }, cat, items) : null;
    if (known && !state.ticks[CID]?.[known.id] && !state.nope[CID]?.[known.id]) state = untick(state, CID, known.id, { found: true, day: today });
  }
  return { state, moved, added };
}

/**
 * Once per start (and when Pässe or Neuland open): take over the old list. → { moved, added } or null when there was nothing to do.
 * Reads and writes only the settings 'paesse' and 'neuland'.
 */
export async function uebernehmePaesse(db, today) {
  const rec = await db.settings.get(PAESSE_KEY);
  const v = rec?.value;
  if (!v || v.migrated || !Array.isArray(v.list) || !v.list.length) return null;
  const [{ loadBase }, { readState, saveState }, { localDay }] = await Promise.all([import('../neuland/load.js'), import('../neuland/store.js'), import('../localday.js')]);
  const day = today ?? localDay();
  const items = await loadBase(CID);
  const r = uebernehmen(v, await readState(db), items, day);
  await saveState(db, r.state);
  await db.settings.put({ key: PAESSE_KEY, value: { ...v, migrated: day } });
  return { moved: r.moved, added: r.added };
}
