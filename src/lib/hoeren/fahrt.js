/**
 * «Für die Fahrt» (Noah 20.12.2026 «1a»): the app knows the planned tour and its riding time and fills that time with things to listen to,
 * one after the other: first your saved episodes (Hören › Saved), then the next chapters of the audiobook you are listening to, then fitting
 * episodes of the topic for this kind of tour (tour.js). Pure, tested in tests/hoeren-fahrt.test.js; the card is FuerDieFahrt.svelte.
 *
 * fillRide({ target, saved, chapters, topic, heard }) → { items, total, target }
 *   target: minutes to fill; saved/topic: episodes ({ id, title, show, min, audio }); chapters: chapter items of buecher.js chapterItems
 *   (with `sec`), starting at the chapter you are at; heard: ids to leave out. An item that would pass the time by more than SLACK is skipped
 *   (a shorter one later may fit); the list stops once FULL of the time is filled.
 */
export const DEFAULT_MIN = 120; // a tour without a known riding time
export const SLACK = 20; // minutes an item may pass the riding time
export const FULL = 0.92; // stop once this share is filled
export const MAX_ITEMS = 12;

/** The riding time of a tour in minutes: the hours the app knows (situation.js hoursOf), else DEFAULT_MIN. Rounded to 5 minutes. */
export function rideMinutes(hours) {
  const h = Number(hours);
  const min = Number.isFinite(h) && h > 0 ? h * 60 : DEFAULT_MIN;
  return Math.max(15, Math.min(14 * 60, Math.round(min / 5) * 5));
}

const minOf = (x) => (x.min > 0 ? x.min : x.sec > 0 ? Math.max(1, Math.round(x.sec / 60)) : 0);

export function fillRide({ target, saved = [], chapters = [], topic = [], heard = [] }) {
  const skip = new Set(heard);
  const seen = new Set();
  const pool = [
    ...saved.map((e) => ({ ...e, from: 'saved' })),
    ...chapters.map((c) => ({ ...c, from: 'book' })),
    ...topic.map((e) => ({ ...e, from: 'topic' })),
  ].filter((x) => x?.audio && minOf(x) > 0 && !skip.has(x.id) && !seen.has(x.id) && seen.add(x.id));
  const items = [];
  let total = 0;
  for (const x of pool) {
    if (total >= target * FULL || items.length >= MAX_ITEMS) break;
    const m = minOf(x);
    if (total + m > target + SLACK) {
      if (x.from === 'book') break; // chapters only in their order: a skipped chapter would break the story
      continue;
    }
    items.push({ ...x, min: m });
    total += m;
  }
  return { items, total, target };
}

/** The items as the player knows them, chained: at the end of one the next starts (player.svelte.js `after`). */
export function chained(items) {
  const out = items.map((x) => ({ ...x, after: null }));
  for (let i = 0; i < out.length - 1; i++) out[i].after = out[i + 1];
  return out;
}
