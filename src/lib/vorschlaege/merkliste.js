// «Merkliste» (Noah 07.12.2026 «2.1», 10.12.2026 «1-7 alle umsetzen»): tours the person keeps an eye on, each with its best weather window.
// Stored in the settings row «tourmerkliste» = { saved: [tour ids], groups?: { id: collection name }, notes?: { id: text } } (next to «tourvorschlaege»
// with the hidden ones), so it travels with the backup. «Collections» (Noah «1a und b» 17.12.2026, «3a»): a kept tour sits in at most ONE collection
// (none = «No collection»), named by the person; a note belongs to the tour. A row without `groups` and `notes` (every row so far) reads as «no
// collection, no note»; every write keeps the fields it does not touch. Ids are text, so a ski route («sk-12») fits as well as a MTB tour («sm-332»).
import { bestDay } from './wetter.js';

export const SAVE_KEY = 'tourmerkliste';

/** The saved ids of the stored value (anything else is ignored). */
export const savedOf = (value) => (Array.isArray(value?.saved) ? [...new Set(value.saved.filter((x) => typeof x === 'string'))] : []);

/** Put an id on the list or take it off again. */
export const toggleSaved = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/** The saved tours that still exist and are not hidden, in the order they were saved. */
export function savedTours(tours, saved, hidden = []) {
  const byId = new Map((tours ?? []).map((x) => [x.id, x]));
  const no = new Set(hidden);
  return saved.map((id) => byId.get(id)).filter((x) => x && !no.has(x.id));
}

const RANK = { good: 0, fair: 1 };

/** The best day of the next ten days for one tour, { date, level, reasons, … }, or null (no forecast or no good or fair day). */
export const windowOf = (tour, wx, today) => (wx ? bestDay(tour, wx, today) : null);

/** The tours with their best window first: the earliest good day, then the earliest fair day, then the ones without a window. Stable. */
export function byWindow(list, wx, today) {
  const keyed = list.map((tour, i) => {
    const w = windowOf(tour, wx, today);
    return { tour, i, r: w ? RANK[w.level] ?? 2 : 3, d: w ? w.date : '9999' };
  });
  keyed.sort((a, b) => a.r - b.r || (a.d < b.d ? -1 : a.d > b.d ? 1 : 0) || a.i - b.i);
  return keyed.map((k) => k.tour);
}

// ---- Collections and notes (pure; tests/vorschlaege-sammlungen.test.js) ----

export const NOTE_MAX = 600;
export const NAME_MAX = 30;

const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const cleanName = (n) => String(n ?? '').trim().replace(/\s+/g, ' ').slice(0, NAME_MAX);

/** { id: collection name } of the kept tours only (a name without a kept tour is dropped). */
export function groupsOf(value) {
  const keep = new Set(savedOf(value));
  const out = {};
  for (const [id, name] of Object.entries(plain(value?.groups))) {
    const n = cleanName(name);
    if (keep.has(id) && n) out[id] = n;
  }
  return out;
}

/** { id: note text } (a note stays when the tour leaves the list: it may come back). */
export function notesOf(value) {
  const out = {};
  for (const [id, text] of Object.entries(plain(value?.notes))) {
    const n = String(text ?? '').trim().slice(0, NOTE_MAX);
    if (n) out[id] = n;
  }
  return out;
}

/** The collection names, in the order the kept tours first use them. */
export function collectionsOf(value) {
  const g = groupsOf(value);
  return [...new Set(savedOf(value).map((id) => g[id]).filter(Boolean))];
}

/** The kept ids in a collection: a name, '' (in none) or null (all). */
export function idsIn(value, name) {
  const g = groupsOf(value);
  const ids = savedOf(value);
  if (name == null) return ids;
  return ids.filter((id) => (g[id] ?? '') === name);
}

const keepRest = (value, patch) => ({ ...plain(value), ...patch });

/** The value after a tour is put on the list or taken off it: the collection goes with the tour, the note stays. */
export function withToggled(value, id) {
  const saved = toggleSaved(savedOf(value), id);
  const groups = groupsOf({ ...plain(value), saved });
  return keepRest(value, { saved, groups });
}

/** The value with the tour in collection `name` ('' = none; a tour that is not kept is put on the list). */
export function withGroup(value, id, name) {
  const n = cleanName(name);
  const saved = savedOf(value);
  const next = saved.includes(id) ? saved : [...saved, id];
  const groups = { ...groupsOf({ ...plain(value), saved: next }) };
  if (n) groups[id] = n;
  else delete groups[id];
  return keepRest(value, { saved: next, groups });
}

/** The value with every tour of collection `from` moved to `to` (the same name = nothing changes). */
export function withRenamed(value, from, to) {
  const n = cleanName(to);
  if (!n || n === from) return keepRest(value, {});
  const groups = Object.fromEntries(Object.entries(groupsOf(value)).map(([id, g]) => [id, g === from ? n : g]));
  return keepRest(value, { groups });
}

/** The value after collection `from` is deleted: its tours go to collection `to` or to none ('' ); no tour leaves the list. */
export function withoutCollection(value, from, to = '') {
  const n = cleanName(to);
  const groups = {};
  for (const [id, g] of Object.entries(groupsOf(value))) {
    if (g !== from) groups[id] = g;
    else if (n && n !== from) groups[id] = n;
  }
  return keepRest(value, { groups });
}

/** The value with the note of a tour set (empty text removes it). */
export function withNote(value, id, text) {
  const notes = { ...notesOf(value) };
  const n = String(text ?? '').trim().slice(0, NOTE_MAX);
  if (n) notes[id] = n;
  else delete notes[id];
  return keepRest(value, { notes });
}
