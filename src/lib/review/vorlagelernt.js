/**
 * «Vorlage lernt aus der Fahrt» (Noah «alles verbessern» 01.01.2027, Impeccable Vorlagen): after the Rückblick of a trip that came from a template,
 * one summary of what this trip says about the template: items of it that were not used, and items that were along (used) but are not in it.
 * Nothing changes by itself; «Adapt the template» applies what the person ticked, with one Undo. Pure rules, the write goes through templates.js updateTemplate.
 * Only when the debrief answered the gear question (neverused.js gearKnown); tools and worn items are never offered (learn.js alwaysKeep).
 */
import { gearKnown, gearState } from '../neverused.js';
import { alwaysKeep } from '../learn.js';
import { isLinked } from '../templates.js';
import { inTemplate, dropItem } from './fromtemplate.js';

/** → { out: [itemId], inn: [itemId] } (out: in the template, not used; inn: used on the trip, not in the template) */
export function tripLearn(tpl, trip, d, items = [], sets = []) {
  if (!tpl || !trip || !gearKnown(d)) return { out: [], inn: [] };
  const byId = new Map(items.map((i) => [i.id, i]));
  const seen = new Set();
  const out = [];
  const inn = [];
  for (const e of trip.entries ?? []) {
    const item = byId.get(e.itemId);
    if (!item || seen.has(e.itemId) || alwaysKeep(item) || item.ownership === 'gone') continue;
    seen.add(e.itemId);
    const state = gearState(d, e.itemId);
    const there = inTemplate(tpl, e.itemId, items, sets);
    if (state === 'unused' && there) out.push(e.itemId);
    else if (state === 'used' && !there) inn.push(e.itemId);
  }
  return { out, inn };
}

/** The template after taking the ticked items out and putting the ticked ones in (as single items). → the new template */
export function applyLearn(tpl, { out = [], inn = [] }, trip, items = [], sets = []) {
  let next = structuredClone(tpl);
  for (const id of out) next = dropItem(next, id, items, sets)?.tpl ?? next;
  for (const id of inn) {
    const e = (trip.entries ?? []).find((x) => x.itemId === id);
    if (!e) continue;
    if (isLinked(next)) next.extras = [...(next.extras ?? []).filter((x) => x.itemId !== id), { itemId: id, qty: Math.max(1, Number(e.qty) || 1) }];
    else next.entries = [...(next.entries ?? []).filter((x) => x.itemId !== id), { itemId: id, slot: e.slot, qty: Math.max(1, Number(e.qty) || 1) }];
  }
  return next;
}
