/**
 * «Roadbook einlesen» (Noah «a) Alles einlesen» 29.12.2026): from the read road book (roadbook.js) to what goes into the race.
 * planOf: what would be taken, on the km of the loaded route (nothing is written). applyPlan: writes the ticked entries into the race
 * (checkpoints with cut-off, stops with opening hours, warnings as own stops) and gives back what puts it all back (Undo).
 * Entries written here have ids that start with «rb-»: reading again replaces exactly those and nothing the person made.
 */
import { lineKm, pointAt } from './race.js';
import { scaleOf, cutoffAt } from './roadbook.js';
import { putRace } from './store.js';

export const isRb = (x) => String(x?.id ?? '').startsWith('rb-');

const r1 = (v) => Math.round(v * 10) / 10;

/** '09:00–20:30' → OSM «Mo-Su 09:00-20:30» (the form the app's opening-hours reader knows), '' without hours. */
export function ohOf(hours) {
  const m = String(hours ?? '').match(/^(\d\d:\d\d)[–-](\d\d:\d\d)$/);
  return m ? `Mo-Su ${m[1]}-${m[2] === '00:00' ? '24:00' : m[2]}` : '';
}

/**
 * rb: the result of readRoadbook. opts: { route, startDay ('YYYY-MM-DD' | ''), scale (true: km of the book onto the route), extra { [key]: km } for entries
 * without km that the person gave a km }. → { factor, checkpoints, places, warnings }.
 */
export function planOf(rb, { route = null, startDay = '', scale = true, extra = {} } = {}) {
  const factor = scale ? scaleOf(rb.meta?.km, route?.km) : 1;
  const km = (v) => r1(Number(v) * factor);
  const checkpoints = rb.checkpoints
    .filter((c) => c.tag !== 'start')
    .map((c) => ({ key: c.key, name: c.label ? `${c.name} (${c.label})` : c.name, km: km(c.km), cutoff: c.cutoff, cutAt: cutoffAt(c.cutoff, startDay), tag: c.tag }));
  const byPlace = new Map();
  for (const s of rb.stops) {
    const k = `${s.km}|${s.name}`;
    if (!byPlace.has(k)) byPlace.set(k, { key: `p${byPlace.size}`, name: s.name, km: km(s.km), offKm: s.offKm, kinds: [] });
    byPlace.get(k).kinds.push({ kind: s.kind, hours: s.hours, uncertain: s.uncertain });
  }
  const warnings = rb.warnings.map((w) => ({ key: w.key, name: w.name, text: w.text, km: km(w.km), toKm: w.toKm != null ? km(w.toKm) : null }));
  for (const o of rb.open) {
    const v = Number(extra[o.key]);
    if (Number.isFinite(v) && v >= 0) warnings.push({ key: o.key, name: o.name, text: o.text, km: r1(v), toKm: null });
  }
  return { factor, checkpoints, places: [...byPlace.values()], warnings: warnings.sort((a, b) => a.km - b.km) };
}

/**
 * Writes the ticked entries (keys) into the race. ctx: { trip, route, save }. rb.meta goes to `race.roadbook` (when, numbers).
 * → async undo function, or null when nothing was ticked.
 */
export async function applyPlan(ctx, plan, keys, meta = {}) {
  const pick = (a) => a.filter((x) => keys.has(x.key));
  const cps = pick(plan.checkpoints);
  const places = pick(plan.places);
  const warns = pick(plan.warnings);
  if (!cps.length && !places.length && !warns.length) return null;
  const pts = lineKm(ctx.route);
  const at = (km) => pointAt(pts, km) ?? { lat: null, lon: null };
  const pois = [];
  for (const p of places) {
    const { lat, lon } = at(p.km);
    for (const k of p.kinds) pois.push({ id: `rb-${p.key}-${k.kind}`, kind: k.kind, name: p.name, lat, lon, km: p.km, offKm: p.offKm, sym: 'roadbook', desc: k.hours ?? '', hours: ohOf(k.hours), own: true });
  }
  for (const w of warns) {
    const { lat, lon } = at(w.km);
    pois.push({ id: `rb-w-${w.key}`, kind: 'other', name: w.name, lat, lon, km: w.km, toKm: w.toKm, offKm: 0, sym: 'warning', desc: w.text, own: true });
  }
  const newCps = cps.map((c) => ({ id: `rb-${c.key}`, name: c.name, km: c.km, ...(c.cutAt ? { cutoff: c.cutAt } : {}) }));
  const before = await ctx.save((s) => ({
    ...s,
    // the end of a sector next to a checkpoint of the book is the same place: the book's checkpoint replaces it
    checkpoints: [
      ...(s.checkpoints ?? []).filter((c) => !isRb(c) && !(String(c.id).startsWith('sec') && newCps.some((n) => Math.abs(Number(n.km) - Number(c.km)) <= 3))),
      ...newCps,
    ].sort((a, b) => (Number(a.km) || 0) - (Number(b.km) || 0)),
    pois: [...(s.pois ?? []).filter((p) => !isRb(p)), ...pois].sort((a, b) => (Number(a.km) || 0) - (Number(b.km) || 0)),
    roadbook: { at: new Date().toISOString(), km: meta.km ?? null, hm: meta.hm ?? null, unpaved: meta.unpaved ?? null, factor: plan.factor, checkpoints: newCps.length, places: places.length, warnings: warns.length },
  }));
  return () => putRace(ctx.trip.id, before);
}

/** Takes everything of the book out again (checkpoints and stops with an «rb-» id; the rest stays). → undo function. */
export async function dropRoadbook(ctx) {
  const before = await ctx.save((s) => {
    const { roadbook: _r, ...rest } = s;
    return { ...rest, checkpoints: (s.checkpoints ?? []).filter((c) => !isRb(c)), pois: (s.pois ?? []).filter((p) => !isRb(p)) };
  });
  return () => putRace(ctx.trip.id, before);
}
