/**
 * «Vereinfachen» 9 (Noah 01.12.2026, Steckbrief «Selten gebraucht», «Mit lokalem Zähler»): Ich › Selten gebraucht.
 * The app counts, per page, the last day you opened it (only the day, only on this device) and shows the functions you
 * did not open for 90 days. You decide what is «Nicht für mich» (the existing mark of Ruhiger › Aus); nothing goes away.
 *
 * Storage: the table «meta» (app-internal, never exported: not in a backup, not in the device sync, never in the repo), key NUTZUNG_KEY:
 *   { key, on, since: 'YYYY-MM-DD' (counting began), seen: { [feature id]: 'YYYY-MM-DD' (the last day opened) } }
 * Pure; tested in tests/selten.test.js. The writing side is zaehler.js.
 */
export const NUTZUNG_KEY = 'nutzung';
/** A function is «selten» when it was not opened for this many days. */
export const DAYS = 90;
/** The list starts after this many days of counting; before that it would only say «nothing opened yet». */
export const MIN_DAYS = 30;

const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

/** The record made safe. */
export function nutzungOf(value, today = '') {
  const v = value && typeof value === 'object' ? value : {};
  const seen = {};
  for (const [id, day] of Object.entries(v.seen && typeof v.seen === 'object' ? v.seen : {})) if (id && isDay(day)) seen[id] = day;
  return { on: v.on !== false, since: isDay(v.since) ? v.since : today, seen };
}

/** The days between two ISO days (b − a). */
export const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000);

/** The page path of a function: '#/me/tools/gears'; null for an action, the start page or a placeholder. */
export function pagePath(f) {
  const h = f?.href ?? '';
  const p = h.split('?')[0].replace(/\/+$/, '');
  return p.startsWith('#/') && p !== '#/' && !h.includes('{') && !h.includes(':') ? p : null;
}

/** The functions an address belongs to: the longest page path that is the address or its parent. */
export function idsOfHash(hash, features) {
  const p = String(hash ?? '').split('?')[0].replace(/\/+$/, '');
  if (!p.startsWith('#/') || p === '#/') return [];
  let best = '';
  const hit = [];
  for (const f of features) {
    const fp = pagePath(f);
    if (!fp || !(p === fp || p.startsWith(`${fp}/`))) continue;
    if (fp.length > best.length) {
      best = fp;
      hit.length = 0;
    }
    if (fp.length === best.length) hit.push(f.id);
  }
  return hit;
}

/** The record after opening an address today; the same object when nothing changed (nothing to write). */
export function noteVisit(rec, hash, today, features) {
  if (!rec?.on) return rec;
  const ids = idsOfHash(hash, features).filter((id) => rec.seen[id] !== today);
  if (!ids.length) return rec;
  const seen = { ...rec.seen };
  for (const id of ids) seen[id] = today;
  return { ...rec, seen };
}

/**
 * The list, one row per page (opening a page counts for all its functions):
 * { ready, since, from (the day the list starts), items: [{ feature (the main one), ids (all functions of the page), last: day | null, days: n | null }] }.
 * Not ready before MIN_DAYS of counting. items: not opened for DAYS days (or never since counting began); a page whose functions are all marked «Nicht für mich» is left out.
 */
export function rareList({ rec, today, features, notForMe = {} }) {
  const since = rec?.since || today;
  const age = daysBetween(since, today);
  const from = new Date(Date.parse(`${since}T12:00:00Z`) + MIN_DAYS * 86400000).toISOString().slice(0, 10);
  if (!rec?.on || age < MIN_DAYS) return { ready: false, since, from, items: [] };
  const pages = new Map();
  for (const f of features) {
    const p = pagePath(f);
    if (!p) continue;
    if (!pages.has(p)) pages.set(p, []);
    pages.get(p).push(f);
  }
  const items = [];
  for (const [p, fs] of pages) {
    if (fs.every((f) => notForMe[f.id])) continue;
    const last = fs.map((f) => rec.seen[f.id]).filter(Boolean).sort().pop() ?? null;
    const days = last ? daysBetween(last, today) : null;
    if (last && days < DAYS) continue;
    const feature = fs.find((f) => f.href.split('?')[0].replace(/\/+$/, '') === p) ?? fs[0];
    items.push({ feature, ids: fs.map((f) => f.id), last, days });
  }
  return { ready: true, since, from, items };
}
