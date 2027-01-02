/**
 * «Strom-Bilanz» (Noah «1-5a» 01.01.2027, Idee B; `docs/decisions/strom-bilanz.md`): one closed line in Packen that says whether
 * lights, bike computer and phone last the tour from the power bank, with a small table (mAh) behind it. The calculation is the
 * one of `power.js` (`powerBudget`), never a second one (Zahlen nur an einer Stelle); this file only turns its result into the
 * numbers the line shows (mAh, reserve in phone charges, what is missing and two ways out) and keeps the phone's measured use.
 * Pure; tested in tests/strom-bilanz.test.js.
 *
 * The phone's use: the arrival report of a ride (live/ankunft.js) knows how much of the phone battery the ride took. Each ride
 * adds one sample (% per riding hour) to the setting `power.phoneDrain`; the last eight count, their middle value is used.
 */
import { CELL_V, powerBudget, powerInputs, powerRole } from '../power.js';

/** The setting that holds the samples (in the backup like every setting). */
export const DRAIN_KEY = 'power.phoneDrain';
export const DRAIN_KEEP = 8;
/** A ride shorter than this many riding hours, or one that took less than this many % of the battery, says too little. */
export const DRAIN_MIN_H = 1;
export const DRAIN_MIN_PCT = 3;

const round1 = (x) => Math.round(x * 10) / 10;

/** One sample { at, pctPerH } from a ride (report.battery.usedPct, moving seconds), or null when the ride says too little. */
export function drainSample({ usedPct, movingS, at = Date.now() } = {}) {
  const h = Number(movingS) / 3600;
  const pct = Number(usedPct);
  if (!Number.isFinite(h) || !Number.isFinite(pct) || h < DRAIN_MIN_H || pct < DRAIN_MIN_PCT) return null;
  return { at, pctPerH: round1(pct / h) };
}

/** The setting value with a new sample added (the last DRAIN_KEEP stay). */
export function withSample(value, sample) {
  if (!sample) return value ?? { samples: [] };
  const samples = [...(value?.samples ?? []), sample].slice(-DRAIN_KEEP);
  return { samples };
}

/** The phone's use in % per riding hour: the middle of the saved samples, or null without any. */
export function phonePerH(value) {
  const v = (value?.samples ?? []).map((s) => Number(s?.pctPerH)).filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return round1(v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2);
}

/** Wh → mAh at the cell voltage, rounded to 100 mAh (a printed capacity is never more exact than that). */
export const mahOf = (wh) => Math.round(((Number(wh) || 0) * 1000) / CELL_V / 100) * 100;

/** The facts the power calculation reads besides the trip: the dark hours of the tour and the phone's use. */
export const stromFacts = (facts, light, drainValue) => ({ ...facts, darkH: light?.load?.darkH ?? null, phonePerH: phonePerH(drainValue) });

/** The gear the answer counts: every item, but of the power banks only those on the packing list (no `onTrip`: all of them). */
export const packedGear = (gear, onTrip) => (onTrip ? gear.filter((i) => powerRole(i) !== 'bank' || onTrip.has(i.id)) : gear);

/**
 * The bilanz of a tour.
 * devices [{ item, qty }], gear (all items), inputs (powerInputs), onTrip: a Set of item ids that are on the packing list.
 * The answer counts only the power banks that are on the packing list (what you pack is what lasts); without `onTrip` every own bank counts.
 * → null without a device, else
 *   { level: 'ok' | 'tight' | 'short', days, stretch, rows, needMah, bankMah, reserveMah, phones, missingMah, fix, budget }
 *   rows: [{ item, qty, key, need, own, bank, hours, measured, guessed }] in mAh; need = over the whole stretch, own = the devices' own batteries.
 *   phones: full phone charges left in the reserve (null without a phone among the devices); level 'tight' = less than one.
 *   fix (only when short): { own: [items] | null, socket: { socketNights } | null, bank: { mah, grams, count } | null }
 *   own: the power banks you own that would be enough but are not on the list; socket: only when one more night with a socket makes it enough;
 *   bank: a size to buy or borrow, only when none of your own is enough.
 */
export function bilanz(devices = [], gear = [], inputs = {}, onTrip = null) {
  const packed = packedGear(gear, onTrip);
  const budget = powerBudget(devices, packed, inputs);
  if (!budget.devices.length) return null;
  const rows = budget.devices.map((r) => ({
    item: r.item,
    qty: r.qty,
    key: r.key,
    need: mahOf(r.daily * budget.stretch * r.qty),
    own: mahOf(r.wh * r.qty),
    bank: mahOf(r.fromBank),
    hours: r.hours,
    measured: r.measured,
    guessed: r.guessed,
  }));
  // Impeccable Packen (Noah 02.01.2027 «alles a»): each row was rounded to 100 mAh on its own, so 8 700 + 1 600 stood beside «the devices need 10 200».
  // The column «From the power bank» is now rounded together (the largest remainders get the last hundreds), so it adds up to the sentence.
  {
    const total = mahOf(budget.needWh);
    const parts = budget.devices.map((r, i) => ({ i, raw: (r.fromBank * 1000) / CELL_V / 100 }));
    let spare = Math.round(total / 100) - parts.reduce((s, x) => s + Math.floor(x.raw), 0);
    const give = new Map(parts.map((x) => [x.i, Math.floor(x.raw)]));
    for (const x of [...parts].sort((a, b) => b.raw - Math.floor(b.raw) - (a.raw - Math.floor(a.raw)))) {
      if (spare <= 0) break;
      give.set(x.i, give.get(x.i) + 1);
      spare--;
    }
    rows.forEach((r, i) => (r.bank = Math.min(give.get(i) * 100, Math.max(r.need, 0))));
  }
  const bankWh = budget.banks.usable;
  const reserveWh = round1(bankWh - budget.needWh);
  const phone = budget.devices.find((r) => r.key === 'phone');
  const phones = phone && phone.wh > 0 ? Math.floor(Math.max(0, reserveWh) / phone.wh) : null;
  const enough = budget.needWh <= 0 || budget.banks.enough;
  const level = !enough ? 'short' : budget.needWh > 0 && phones != null && phones < 1 ? 'tight' : 'ok';
  const out = {
    level,
    days: budget.inputs.days,
    stretch: budget.stretch,
    rows,
    needMah: mahOf(budget.needWh),
    bankMah: mahOf(bankWh),
    reserveMah: mahOf(Math.max(0, reserveWh)),
    phones: budget.needWh > 0 ? phones : null,
    missingMah: enough ? 0 : mahOf(budget.needWh - bankWh),
    fix: null,
    budget,
  };
  if (!enough) {
    const all = onTrip ? powerBudget(devices, gear, inputs) : budget;
    const own = onTrip && all.banks.enough ? all.banks.pick.filter((i) => !onTrip.has(i.id)) : [];
    const nights = budget.inputs.days - 1;
    let socket = null;
    if (budget.inputs.socketNights < nights) {
      const more = powerBudget(devices, packed, { ...inputs, socketNights: budget.inputs.socketNights + 1 });
      if (more.needWh <= 0 || more.banks.enough) socket = { socketNights: budget.inputs.socketNights + 1 };
    }
    out.fix = { own: own.length ? own : null, socket, bank: own.length ? null : budget.banks.size ?? all.banks.size ?? null };
  }
  return out;
}

/** The inputs of the power calculation with the dark hours and the phone's use added; the same in Packen and in Material › Strom. */
export const stromInputs = (trip, facts, light, drainValue) => powerInputs(trip, stromFacts(facts, light, drainValue));
