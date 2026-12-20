/**
 * «Immer so?» (Probe 5, docs/decisions/immerso.md): the answers written to the database. Each write is the one the app already makes
 * at the place of the thing (the usual bag of an item as on the packing day, a care interval as in «Pflege für …», a kind of row
 * of «Jetzt dran» as in «Zeilen wählen»); every «Ja» and every «Löschen» from the list offers Undo for 8 seconds.
 */
import { db } from '../db.js';
import { t } from '../i18n.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { ROWS_KEY, setKind } from '../home/rows.js';
import { careChange, careRow } from '../care/plan.js';
import { LEARN_OFF, withOff } from '../pack/taschelernen.js';
import { IMMER_KEY, answer, forget } from './immerso.js';

const now = () => new Date().toISOString();
const getSet = async (key) => (await db.settings.get(key))?.value ?? null;
const putSet = (key, value) => db.settings.put({ key, value });

/** Set the usual bag of an item; returns its bag before (null = none). */
async function setBag(itemId, slot) {
  const item = await db.items.get(itemId);
  if (!item) return undefined;
  await db.items.update(itemId, { defaultBag: slot, updatedAt: now() });
  return item.defaultBag ?? null;
}

/** Set the km interval of a care on a bike (the days stay); returns the bike's parts before, or undefined. */
async function setCareKm(bikeId, careKey, everyKm) {
  const bike = await db.bikes.get(bikeId);
  if (!bike) return undefined;
  const row = careRow(bike, careKey);
  const patch = careChange(bike, careKey, { on: true, values: { ...(row?.values ?? {}), everyKm } });
  await db.bikes.update(bikeId, patch);
  return { parts: bike.parts };
}

/** Switch a kind of row of «Jetzt dran» off (or on); returns the setting before. */
async function setRowKind(kind, off) {
  const before = await getSet(ROWS_KEY);
  await putSet(ROWS_KEY, setKind(before, kind, off));
  return before;
}

/** «Ja, immer so»: make it the rule, keep it in the list, offer Undo. */
export async function sayYes(ask, today) {
  const cfgBefore = await getSet(IMMER_KEY);
  let undoThing = null;
  if (ask.kind === 'bag') {
    const before = await setBag(ask.itemId, ask.slot);
    if (before !== undefined) undoThing = () => db.items.update(ask.itemId, { defaultBag: before, updatedAt: now() });
  } else if (ask.kind === 'care') {
    const before = await setCareKm(ask.bikeId, ask.careKey, ask.everyKm);
    if (before) undoThing = () => db.bikes.update(ask.bikeId, before);
  } else if (ask.kind === 'later') {
    const before = await setRowKind(ask.rowKind, true);
    undoThing = () => putSet(ROWS_KEY, before);
  }
  await putSet(IMMER_KEY, answer(cfgBefore, ask, true, today));
  offerDone(t('From now on always like this. You find it under «What the app learned».'), async () => {
    await undoThing?.();
    await putSet(IMMER_KEY, cfgBefore);
  });
}

/** «Nein»: never ask about this again (a bag also goes into the list of the packing day's card). */
export async function sayNo(ask, today) {
  const cfgBefore = await getSet(IMMER_KEY);
  const offBefore = ask.kind === 'bag' ? await getSet(LEARN_OFF) : null;
  if (ask.kind === 'bag') await putSet(LEARN_OFF, withOff(offBefore ?? [], ask.itemId));
  await putSet(IMMER_KEY, answer(cfgBefore, ask, false, today));
  offerDone(t('Fine, the app will not ask about this again.'), async () => {
    if (ask.kind === 'bag') await putSet(LEARN_OFF, offBefore);
    await putSet(IMMER_KEY, cfgBefore);
  });
}

/**
 * «Löschen» in the list: the rule goes and the thing goes back to how it was, if it is still as the rule left it (a bag you changed
 * since by hand stays yours). Returns the Undo; the list offers it (offerDone).
 */
export async function forgetRule(rule) {
  const cfgBefore = await getSet(IMMER_KEY);
  let undoThing = null;
  if (rule.kind === 'bag') {
    const item = await db.items.get(rule.itemId);
    if (item && (item.defaultBag ?? null) === rule.slot) {
      await setBag(rule.itemId, rule.from ?? null);
      undoThing = () => db.items.update(rule.itemId, { defaultBag: rule.slot, updatedAt: now() });
    }
  } else if (rule.kind === 'care') {
    const bike = await db.bikes.get(rule.bikeId);
    if (bike && careRow(bike, rule.careKey)?.values?.everyKm === rule.everyKm) {
      const before = await setCareKm(rule.bikeId, rule.careKey, rule.from);
      if (before) undoThing = () => db.bikes.update(rule.bikeId, before);
    }
  } else if (rule.kind === 'later') {
    const before = await setRowKind(rule.rowKind, false);
    undoThing = () => putSet(ROWS_KEY, before);
  }
  await putSet(IMMER_KEY, forget(cfgBefore, rule.id));
  return async () => {
    await undoThing?.();
    await putSet(IMMER_KEY, cfgBefore);
  };
}
