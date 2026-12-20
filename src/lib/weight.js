/**
 * TR6/TR6b «Gewicht» (Noah 13.10.2026 «a», 14.10.2026 «TR5–TR7 freigegeben»): your weight under
 * Ich › Meine Daten, voluntary, only for watts per kg. Kept in db.settings on this device (and in the
 * backup file you make yourself); never sent to Strava or a server. Observation only: no goal, no rating.
 *
 * Stored under WEIGHT_KEY: { entries: [{ day: 'YYYY-MM-DD', kg }] }, one entry per day.
 * RIDER_KEY: the one body weight in grams that Packen, Velos › Setup and «Wi gaht's?» read; it follows
 * the newest entry, and a weight from «Wi gaht's?» becomes that day's entry here (abdb.js).
 */
export const WEIGHT_KEY = 'me.weight';
export const RIDER_KEY = 'riderWeightG';
/** Only nonsense is invalid (Noah 22.11.2026 «5a»): an unusual weight is asked about («Did you mean …?», src/lib/typo/frage.js), never refused. */
export const KG_MIN = 1;
export const KG_MAX = 1000;

/** A weight in kg with one decimal, or null when it is none. */
export function cleanKg(v) {
  const kg = Math.round(Number(String(v ?? '').replace(',', '.')) * 10) / 10;
  return kg >= KG_MIN && kg <= KG_MAX ? kg : null;
}

/** The entries, cleaned, oldest first, one per day (the last one of a day counts). */
export function entriesOf(v) {
  const by = new Map();
  for (const e of Array.isArray(v?.entries) ? v.entries : []) {
    const kg = cleanKg(e?.kg);
    if (kg != null && /^\d{4}-\d{2}-\d{2}$/.test(String(e?.day ?? ''))) by.set(e.day, kg);
  }
  return [...by].sort((a, b) => a[0].localeCompare(b[0])).map(([day, kg]) => ({ day, kg }));
}

/** The weight that applied on a day: the newest entry on or before it (else the oldest one), or null. */
export function kgOn(entries, day) {
  if (!entries.length) return null;
  let kg = entries[0].kg;
  for (const e of entries) if (e.day <= day) kg = e.kg;
  return kg;
}

/** The newest entry, or null. */
export const latestOf = (entries) => entries.at(-1) ?? null;

/** One entry for a day (replaces that day's), or removes the day's entry when kg is null. */
export function withEntry(entries, day, kg) {
  const rest = entries.filter((e) => e.day !== day);
  return entriesOf({ entries: kg == null ? rest : [...rest, { day, kg }] });
}

/**
 * «Gewicht der Uhr» (Noah «1-5a» 19.12.2026, Frage 4a, Thread «Lücken in meinen Daten erfassen»): the page Gewicht also shows the weights the
 * Fitbit app or scale reports (healthDays: weightKg, else fitKg, the same order as weekmore.js), marked «Uhr». Your own entry of a day wins;
 * nothing is copied into your entries (W/kg keeps reading only them). → [{ day, kg, src: 'own' | 'watch' }], oldest first.
 */
export function withWatch(entries = [], health = []) {
  const by = new Map(entries.map((e) => [e.day, { day: e.day, kg: e.kg, src: 'own' }]));
  for (const h of health) {
    const day = String(h?.date ?? '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || by.has(day)) continue;
    const kg = cleanKg(Number.isFinite(h?.weightKg) ? h.weightKg : h?.fitKg);
    if (kg != null) by.set(day, { day, kg, src: 'watch' });
  }
  return [...by.values()].sort((a, b) => a.day.localeCompare(b.day));
}
