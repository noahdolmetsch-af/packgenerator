/**
 * Bookmarks on Hören (Hörbuch-Idee 3, Noah 22.12.2026 «Knopf im Player, Liste im Buch», «Hörbücher und Podcasts»): set and delete them in the
 * setting `hoeren` (field `bookmarks`, in the backup), each with Undo (offerDone). Rules in schlaf.js; the button is in PlayerCard.svelte,
 * the lists in BuchInfo.svelte (the book's bookmarks) and FavoritenTab.svelte (all of them). Playing one: player.svelte.js play(e, { at }).
 */
import { db } from '../db.js';
import { t } from '../i18n.svelte.js';
import { offerDone } from '../ui/rename.svelte.js';
import { HOEREN_KEY, stateOf } from './hoeren.js';
import { clock } from './player.js';
import { withBookmark, withoutBookmark } from './schlaf.js';

const snap = (x) => JSON.parse(JSON.stringify(x));
async function change(fn) {
  const raw = (await db.settings.get(HOEREN_KEY))?.value ?? null;
  const next = fn(stateOf(raw));
  await db.settings.put({ key: HOEREN_KEY, value: snap(next) });
  return () => db.settings.put({ key: HOEREN_KEY, value: raw });
}

/** A bookmark at the place `sec` of the item that is on. */
export async function addBookmark(e, sec) {
  const undo = await change((st) => withBookmark(st, e, sec));
  offerDone(t('Bookmark at {time} kept. It stands under Favourites and, for a book, in its window.', { time: clock(sec) }), undo);
}

/** Delete a bookmark (with Undo). */
export async function removeBookmark(m) {
  const undo = await change((st) => withoutBookmark(st, m));
  offerDone(t('Bookmark at {time} deleted.', { time: clock(m.t) }), undo);
}

/** What a bookmark says: «Chapter 3 · 12:40» for a book, «12:40» for an episode. */
export const markPlace = (m) => (m.e.book ? `${t('Chapter {n}', { n: m.e.chapter })} · ${clock(m.t)}` : clock(m.t));
