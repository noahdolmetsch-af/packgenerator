/**
 * «Zentrale Rückmeldungen» (Datenfluss, Noah 03.12.2026 «1-5a», Schritt 3): one place where the answers «Stimmt» and «Stimmt nicht» to what the
 * app says about you are kept, whichever page asked. A line of «Was die App über dich weiss» has an id (`usual.hrv`, `lever.sleepH`,
 * `fuerheute.passt` …); the answer is { a: 'yes' | 'no', at }. Kept only on this device (table `meta`, not in the backup, not synced), like the
 * notes of «Für heute». A «no» takes the line out of the list until the person takes it back; a «yes» just marks it.
 */
export const RUECK_KEY = 'rueckmeldungen';

/** All answers as { id: { a, at } }; an empty object without any. */
export async function readRueck(db) {
  try {
    return (await db.meta.get(RUECK_KEY))?.items ?? {};
  } catch {
    return {};
  }
}

/** Keeps the answer for an id (`null` takes it back). Returns the new map. */
export async function setRueck(db, id, answer, at = new Date().toISOString()) {
  let out = {};
  await db.transaction('rw', db.meta, async () => {
    const items = { ...((await db.meta.get(RUECK_KEY))?.items ?? {}) };
    if (answer === 'yes' || answer === 'no') items[id] = { a: answer, at };
    else delete items[id];
    await db.meta.put({ key: RUECK_KEY, items });
    out = items;
  });
  return out;
}

/** Counts of the answers: { yes, no }. */
export const countRueck = (items = {}) => Object.values(items).reduce((s, x) => ((s[x?.a] = (s[x?.a] ?? 0) + 1), s), { yes: 0, no: 0 });

/** The ids of the lines the person called wrong («Stimmt nicht»), as a Set; `prefix` keeps only one kind (for example `lever.`). */
export const rejectedIds = (items = {}, prefix = '') => new Set(Object.entries(items).filter(([id, x]) => x?.a === 'no' && id.startsWith(prefix)).map(([id]) => id));
