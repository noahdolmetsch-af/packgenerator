/**
 * «Notiz zu jedem Haken» (Noah 23.12.2026 04:29 «Bei Freunde möcht ich Notizen eingeben können sowie bei allen anderen abgehakten Aktivitäten»,
 * Antwort «1d 2d 3a», `docs/decisions/haken-notizen.md`): one free text on every tick, on the page «Geschafft», in the window of a long press, in the
 * message after the tick and in «Haken-Verlauf › Liste». Observation only: the text is yours, nothing reads it or rates it.
 *
 * Where it lives (one place per kind, never two for the same thing):
 *   • a tick by hand, with the timer, from the plan or made by the watch: the field `note` of its flowLog entry (it goes with the entry through backup and sync);
 *   • a tick that belongs to a Strava activity: the note of that activity (`activities.note`), the same one as on its page «Training › Aktivität»;
 *   • a workout that only the watch knows (no tick, no row of its own): `n` in the answers of the watch (healthfeel.js, `training.healthfeel`).
 * Pure rules here (no database); the writing is `saveTickNote` in notiz.js.
 */
/** The longest note, in characters (a few sentences; a diary is for more). */
export const MAX_NOTE = 500;

/** A note out of anything typed: line breaks kept, the ends trimmed, cut at MAX_NOTE. */
export const cleanNote = (v) => String(v ?? '').replace(/\r\n?/g, '\n').trim().slice(0, MAX_NOTE);

/** The note on the entry itself ('' = none). */
export const noteOf = (e) => cleanNote(e?.note);

/** The entry with this note; an empty text takes the note away. → a new object. */
export function withNote(e, text) {
  const { note: had, ...rest } = e ?? {}; // eslint-disable-line no-unused-vars
  const n = cleanNote(text);
  return n ? { ...rest, note: n } : rest;
}

/**
 * The note to show for a tick: for a tick of a Strava activity the note of that activity (stravaNotes: Map stravaId → text, from the summary rows),
 * else the note on the entry. '' = none.
 */
export const tickNote = (e, stravaNotes = null) => (e?.stravaId != null && cleanNote(stravaNotes?.get(String(e.stravaId)))) || noteOf(e);

/** The Map stravaId → note of the activities that have one (rows: the summary of the activities is enough). */
export function stravaNotesOf(rows = []) {
  const out = new Map();
  for (const r of rows) {
    const n = cleanNote(r?.note);
    if (n && r?.id != null) out.set(String(r.id), n);
  }
  return out;
}
