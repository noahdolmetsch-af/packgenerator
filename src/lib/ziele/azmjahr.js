/**
 * «Ziele im Blick», Noah 05.12.2026 «5a», Datenkarte «Ja, nachladen (Backup vorher)» 06.12.2026: the active zone minutes of the whole year from Fitbit.
 * The usual fetch (health.js `syncHealth`) goes back 90 days only, so the year sum of the goal stayed «so far known». This reads the older days of the
 * year once, on a tap, and only READS from Fitbit: it writes one value, `azm`, into the days that have none yet. It never overwrites a stored value,
 * never touches another value (sleep, pulse …), and stops quietly after two minutes (what has come stays, the rest follows on the next tap).
 */
import { call, saveDays, windows, addDays } from '../health.js';
import { localDay } from '../localday.js';
import { FETCH_LIMIT_MS } from '../ui/connstatus.js';

/** The days of the year (1 January up to today) that have no active zone minutes stored yet, oldest first. */
export async function missingAzmDays(db, today) {
  const from = `${today.slice(0, 4)}-01-01`;
  const rows = await db.healthDays.where('date').between(from, today, true, true).toArray();
  const have = new Set(rows.filter((r) => Number.isFinite(r.azm)).map((r) => r.date));
  const out = [];
  for (let d = from; d <= today; d = addDays(d, 1)) if (!have.has(d)) out.push(d);
  return out;
}

/**
 * Fetches the windows that hold a missing day, newest first, and stores `azm` for the missing days only.
 * Returns { added (days that got a value), asked (windows), incomplete (stopped before the oldest window), left (days still without a value) }.
 * Throws the HealthError of the first window when nothing came at all (the page says it did not work).
 */
export async function fillAzmYear(db, { c = call, now = new Date(), onProgress = null, limitMs = FETCH_LIMIT_MS, clock = () => Date.now() } = {}) {
  const startedAt = clock();
  const today = localDay(now);
  const missing = await missingAzmDays(db, today);
  if (!missing.length) return { added: 0, asked: 0, incomplete: false, left: 0 };
  const need = new Set(missing);
  const wins = windows(missing[0], today)
    .filter((w) => missing.some((d) => d >= w.from && d <= w.to))
    .reverse();
  const at = now.toISOString();
  const found = [];
  let asked = 0;
  let incomplete = false;
  onProgress?.({ done: 0, total: wins.length });
  for (const w of wins) {
    if (asked && clock() - startedAt > limitMs) {
      incomplete = true;
      break;
    }
    let r;
    try {
      r = await c('days', { params: { from: w.from, to: w.to } });
    } catch (err) {
      if (!asked) throw err;
      incomplete = true;
      break;
    }
    asked++;
    // only the value azm, only on a missing day: nothing stored is overwritten
    found.push(...(r?.days ?? []).filter((d) => need.has(d?.date) && Number.isFinite(d?.azm)).map((d) => ({ date: d.date, azm: d.azm })));
    onProgress?.({ done: asked, total: wins.length });
  }
  // one write for everything that came (also after a stop): the page recalculates once, not after every window (a slow phone, a slow test run)
  const added = await saveDays(db, found, { src: 'google', at });
  return { added, asked, incomplete, left: (await missingAzmDays(db, today)).length };
}
