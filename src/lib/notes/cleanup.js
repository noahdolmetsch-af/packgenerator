// Aufräumhilfe für Notizen (Impeccable Notizen, Idee B, Noah «alle drei» 01.01.2027):
// alte Notizen ohne Thema (oder mit «Allgemein») bekommen einen Vorschlag für Thema und, wenn sie gar keinen Namen haben, für den Namen.
// Rein und ohne Datenbank; die Seite schreibt nur, was die Person bestätigt.
import { TOPICS, guessTopic } from '../inbox.js';
import { isKept, noteTopic, noteTitle, tagsOf } from '../notebook.js';

/** Fewer than this many notes without a topic are no tidy-up job (the line under «More» stays away). */
export const MIN_CLEANUP = 3;

const hasTopic = (k) => TOPICS.some((x) => x.key === k);
const isOpen = (n) => isKept(n) && !n.trashed;

/** A kept note that says nothing about its topic: none chosen, or «General» (the Standard when nothing fitted). */
export const needsTopic = (n) => isOpen(n) && (noteTopic(n) === 'general' || noteTopic(n) === '');

/** The text the guess reads: name, text, link name, checklist points and tags. */
function haystack(n) {
  return [n.title, n.text, n.link?.title, n.place?.label, ...(n.checklist ?? []).map((c) => c.text)].filter(Boolean).join(' ');
}

/**
 * The topic this note most likely belongs to, with the reason: { topic, why } or null.
 * why: 'bike' (it is linked to a bike), 'trip' (linked to a trip), 'tag' (a #tag is the name of a topic), 'words' (its words).
 */
export function suggestTopic(n) {
  if (n.bikeId && hasTopic('bike')) return { topic: 'bike', why: 'bike' };
  if (n.tripId && hasTopic('trips')) return { topic: 'trips', why: 'trip' };
  const tags = tagsOf(haystack(n));
  for (const x of TOPICS) {
    if (x.key === 'general') continue;
    const names = [x.key, String(x.name ?? '').split('|')[0].toLowerCase()];
    if (tags.some((g) => names.includes(g))) return { topic: x.key, why: 'tag' };
  }
  const g = guessTopic(haystack(n));
  return g && g !== 'general' ? { topic: g, why: 'words' } : null;
}

/** A name for a note that has none at all: its first checklist point or its place; '' when nothing fits. */
export function suggestName(n) {
  if (noteTitle(n)) return '';
  const x = (n.checklist ?? []).find((c) => c.text?.trim())?.text ?? n.place?.label ?? '';
  return String(x).trim().slice(0, 60);
}

/** The tidy-up list: every kept note without a topic, oldest first, each with its suggestion (topic may be null). */
export function cleanupRows(notes) {
  return (notes ?? [])
    .filter(needsTopic)
    .map((n) => ({ id: n.id, note: n, suggestion: suggestTopic(n), name: suggestName(n) }))
    .sort((a, b) => String(a.note.at ?? '').localeCompare(String(b.note.at ?? '')));
}

/** How many notes wait; 0 below MIN_CLEANUP (a few loose notes are no job). */
export function cleanupCount(notes) {
  const n = (notes ?? []).filter(needsTopic).length;
  return n >= MIN_CLEANUP ? n : 0;
}

/**
 * The new versions of the notes to write: choice = { [noteId]: topicKey | '' } (and names = { [noteId]: text }).
 * Only a note whose topic really changes is in the answer; editedAt stays, so the list order does not jump.
 * Returns { after: [...], before: [...] } so one «Undo» can put the old notes back.
 */
export function applyCleanup(notes, choice = {}, names = {}) {
  const after = [];
  const before = [];
  for (const n of notes ?? []) {
    const k = choice[n.id];
    const nm = names[n.id];
    const topicChanged = k && hasTopic(k) && k !== noteTopic(n);
    const nameChanged = nm && !n.title;
    if (!topicChanged && !nameChanged) continue;
    before.push(n);
    after.push({ ...n, ...(topicChanged ? { topic: k } : {}), ...(nameChanged ? { title: nm } : {}) });
  }
  return { after, before };
}
