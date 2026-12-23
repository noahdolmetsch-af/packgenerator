/**
 * «Hören» (Noah 05.12.2026 «1a und b später 2a 3a», round 2 «1b … 3a 4a 5b»): a small library of podcast episodes for the topics the app covers.
 * A topic («Regal») has search words (the main way: the directory is asked for episodes about them), a language choice, a list of words
 * to leave out, and optionally shows you chose yourself (their newest episodes come in addition). Apple's free podcast directory is the
 * source (no account, nothing sent but a search word or show numbers). A tap opens the episode in your podcast app (a link, no server).
 *
 * Setting HOEREN_KEY (in the backup like every setting):
 *   { shelves: [{ id, name, terms: [word], lang: 'de'|'en'|'both', block: [word], genres: [genre], shows: [{ id, name }] }], marks: { [episode id]: { s, at, e? } }, off,
 *     favs: [{ id, name }], links: [{ id, name, url }], hideLinks: [id], stations: [{ id, name, url, home, info }], books: [{ id, title, author, min }] }
 *   (links and hideLinks: «Stöbern», stoebern.js; stations: «My stations», radio.js; books: «My bookshelf», buecher.js and regal.js)
 * The episodes themselves are not kept in the backup: db.meta HOEREN_CACHE holds the last answers for a few hours (and offline).
 * Pure, tested in tests/hoeren.test.js.
 */
import { linksOf } from './stoebern.js';
import { stationsOf } from './radio.js';
import { booksOf } from './buecher.js';
import { bookmarksOf } from './schlaf.js';
import { videosOf } from './videos.js';
import { exfavsOf } from './favoriten.js';
import { filmsOf } from './meinefilme.js';
import { breathsOf } from './atem.js';

export const HOEREN_KEY = 'hoeren';
export const HOEREN_CACHE = 'hoeren.cache';
export const CACHE_HOURS = 6;
export const SHELF_SHOW = 4; // episodes per shelf on the page
export const MIN_MINUTES = 5;
export const MAX_AGE_DAYS = 120; // a hit of a search is «new» up to this age; episodes of your own shows are not limited
export const MAX_AGE_LONG = 365; // a topic with few new hits (ski touring in autumn) looks back this far
export const PER_SHOW = 2; // at most this many episodes of one show in a shelf, so one show does not fill it
export const CALM_MAX = 45; // minutes: on a calm day only shorter episodes
export const LOOKUP = 'https://itunes.apple.com/lookup';
export const SEARCH = 'https://itunes.apple.com/search';
export const LANGS = ['de', 'en', 'both'];

/**
 * The first topics, from the areas of the app. Search words, language and genres were tried on 05.12.2026; they are a start:
 * every topic can be renamed, its words changed, deleted. name: English key for t(). genres: the genres of the directory that count
 * (the search also finds golf, baby care and the like; a hit outside these genres is left out).
 */
export const START_SHELVES = [
  { id: 'rennen', name: 'Bikepacking and races', terms: ['Bikepacking', 'Ultracycling Rennen'], lang: 'both', genres: ['Sports', 'Wilderness', 'Leisure', 'Places & Travel', 'Hobbies'] },
  { id: 'training', name: 'Training', terms: ['Radtraining', 'cycling training'], lang: 'both', genres: ['Sports', 'Fitness', 'Health & Fitness'] },
  { id: 'erholung', name: 'Recovery and sleep', terms: ['Erholung Regeneration', 'Schlaf Entspannung'], lang: 'de', genres: ['Health & Fitness', 'Mental Health', 'Self-Improvement', 'Fitness', 'Nature', 'Sports'], block: ['wechseljahre', 'menopause', 'schwanger', 'baby', 'kinder', 'abnehmen', 'diabetes', 'golf'] },
  { id: 'meditation', name: 'Meditation', terms: ['Meditation', 'Achtsamkeit'], lang: 'de', genres: ['Mental Health', 'Self-Improvement', 'Spirituality', 'Buddhism', 'Health & Fitness', 'Religion & Spirituality'], block: ['schwanger', 'baby', 'kinder'] },
  { id: 'skitouren', name: 'Ski touring|topic', terms: ['Skitouren', 'ski touring'], lang: 'both', genres: ['Wilderness', 'Sports', 'Leisure', 'Places & Travel'] },
  { id: 'tennis', name: 'Tennis', terms: ['Tennis Training', 'tennis coaching'], lang: 'both', genres: ['Tennis', 'Sports'] },
  { id: 'kochen', name: 'Cooking', terms: ['Kochen Rezepte', 'Kochen Podcast'], lang: 'de', genres: ['Food', 'How To', 'Hobbies'] },
  { id: 'draussen', name: 'Inspiration outdoors', terms: ['Abenteuer Draussen', 'adventure outdoors'], lang: 'both', genres: ['Wilderness', 'Sports', 'Leisure', 'Places & Travel'] },
];

/**
 * More topics to choose from («und auch andere Themen», Noah 05.12.2026): the window «Topics and shows» offers them in rounds; one tap adds one as your own topic
 * (then you can rename, change its words or delete it like any other). name: English key for t(); search words are plain words, not translated.
 */
export const SUGGESTED_TOPICS = [
  { id: 'laufen', name: 'Running|topic', terms: ['Laufen Training', 'running training'], lang: 'both', genres: ['Running', 'Sports', 'Fitness', 'Health & Fitness'] },
  { id: 'triathlon', name: 'Triathlon and endurance|topic', terms: ['Triathlon', 'Ausdauersport'], lang: 'both', genres: ['Running', 'Sports', 'Fitness', 'Health & Fitness'] },
  { id: 'ernaehrung', name: 'Nutrition for sport|topic', terms: ['Sporternährung', 'Ernährung Ausdauer'], lang: 'de', genres: ['Nutrition', 'Health & Fitness', 'Fitness', 'Sports'], block: ['abnehmen', 'diät'] },
  { id: 'wandern', name: 'Hiking and mountains|topic', terms: ['Wandern Berge', 'Alpinismus'], lang: 'de', genres: ['Wilderness', 'Sports', 'Leisure', 'Places & Travel'] },
  { id: 'mtb', name: 'Mountain biking|topic', terms: ['Mountainbike', 'mountain bike'], lang: 'both', genres: ['Sports', 'Wilderness', 'Leisure'] },
  { id: 'gravel', name: 'Gravel and road|topic', terms: ['Gravel Rennrad', 'gravel cycling'], lang: 'both', genres: ['Sports', 'Wilderness', 'Leisure'] },
  { id: 'radreise', name: 'Bike travel|topic', terms: ['Radreise', 'bike touring'], lang: 'both', genres: ['Sports', 'Places & Travel', 'Wilderness', 'Leisure'] },
  { id: 'mental', name: 'Mental strength|topic', terms: ['Mentale Stärke Sport', 'Resilienz'], lang: 'de', genres: ['Mental Health', 'Self-Improvement', 'Sports', 'Health & Fitness'] },
  { id: 'schlaf', name: 'Better sleep|topic', terms: ['Schlaf verbessern', 'sleep science'], lang: 'both', genres: ['Health & Fitness', 'Mental Health', 'Science', 'Medicine'] },
  { id: 'longevity', name: 'Health and longevity|topic', terms: ['Longevity Gesundheit', 'healthspan'], lang: 'both', genres: ['Health & Fitness', 'Medicine', 'Nutrition', 'Science'], block: ['wechseljahre', 'menopause'] },
  { id: 'kraft', name: 'Strength and mobility|topic', terms: ['Krafttraining Mobility', 'strength training endurance'], lang: 'both', genres: ['Fitness', 'Sports', 'Health & Fitness'] },
  { id: 'natur', name: 'Nature and animals|topic', terms: ['Natur Tiere', 'nature'], lang: 'both', genres: ['Nature', 'Science', 'Wilderness'] },
  { id: 'wissen', name: 'Science and knowledge|topic', terms: ['Wissenschaft Alltag', 'science explained'], lang: 'both', genres: ['Science', 'Education', 'Nature'] },
  { id: 'geschichte', name: 'History and stories|topic', terms: ['Geschichte Podcast', 'history'], lang: 'both', genres: ['History', 'Society & Culture', 'Education'] },
  { id: 'fokus', name: 'Habits and focus|topic', terms: ['Gewohnheiten Fokus', 'habits focus'], lang: 'both', genres: ['Self-Improvement', 'Education', 'Business'] },
  { id: 'foto', name: 'Photography|topic', terms: ['Fotografie', 'landscape photography'], lang: 'both', genres: ['Arts', 'Hobbies', 'How To', 'Leisure'] },
  { id: 'werkstatt', name: 'Bike tech and care|topic', terms: ['Velo Technik Werkstatt', 'bike maintenance'], lang: 'both', genres: ['Sports', 'Hobbies', 'How To', 'Leisure'] },
  { id: 'ski', name: 'Skiing and snow|topic', terms: ['Skifahren Freeride', 'skiing'], lang: 'both', genres: ['Sports', 'Wilderness', 'Leisure', 'Places & Travel'] },
  { id: 'klettern', name: 'Climbing|topic', terms: ['Klettern Bouldern', 'climbing'], lang: 'both', genres: ['Sports', 'Wilderness', 'Leisure'] },
  { id: 'kaltwasser', name: 'Swimming and cold water|topic', terms: ['Kaltwasser Schwimmen', 'open water swimming'], lang: 'both', genres: ['Sports', 'Health & Fitness', 'Fitness'] },
  { id: 'schweiz', name: 'Switzerland|topic', terms: ['Schweiz Geschichten', 'Schweizer Alltag'], lang: 'de', genres: ['Society & Culture', 'Places & Travel', 'History', 'News'] },
];

/** The suggested topics you do not have yet (by name or search words), in the fixed order. */
export function suggestedTopics(st) {
  const have = new Set(st.shelves.flatMap((s) => [s.name.toLowerCase(), ...s.terms.map((w) => w.toLowerCase())]));
  return SUGGESTED_TOPICS.filter((x) => !st.shelves.some((s) => s.id === `own-${x.id}`) && !x.terms.some((w) => have.has(w.toLowerCase())));
}
/** Round `round` of `n` suggested topics (the rounds go round: after the last one, the first again). */
export function topicRound(list, round = 0, n = 5) {
  if (!list.length) return [];
  const start = (round * n) % list.length;
  return [...list.slice(start, start + n), ...(start + n > list.length ? list.slice(0, start + n - list.length) : [])].slice(0, Math.min(n, list.length));
}
/** A suggested topic as your own topic. */
export const topicFrom = (x, tr = (s) => s) => ({ id: `own-${x.id}`, name: tr(x.name), terms: [...x.terms], lang: x.lang, block: [...(x.block ?? [])], genres: [...x.genres], shows: [] });

/** The topics for a new device: names go through `tr` (t) once, from then on they are yours. */
export const startShelves = (tr = (s) => s) =>
  START_SHELVES.map((s) => ({ id: s.id, name: tr(s.name), terms: [...s.terms], lang: s.lang, block: [...(s.block ?? [])], genres: [...s.genres], shows: [] }));

const MARKS = new Set(['saved', 'heard', 'hidden']);

/** A list of words, cleaned: trimmed, no duplicates (case ignored), short, at most `n`. */
export function words(list, n = 8, len = 40) {
  const seen = new Set();
  const out = [];
  for (const w of Array.isArray(list) ? list : []) {
    const x = String(w ?? '').trim().replace(/\s+/g, ' ').slice(0, len);
    if (x && !seen.has(x.toLowerCase())) {
      seen.add(x.toLowerCase());
      out.push(x);
    }
  }
  return out.slice(0, n);
}
/** «a, b ,c» → ['a','b','c'] (for the text fields of the window). */
export const wordsOf = (text) => words(String(text ?? '').split(/[,;\n]/));

/** The few fields of an episode that are kept with the mark «saved». */
export const keep = (e, id = e.id) => ({ id: String(id), showId: String(e.showId ?? ''), show: String(e.show ?? '').slice(0, 100), title: String(e.title).slice(0, 200), min: Number(e.min) || 0, date: String(e.date ?? '').slice(0, 10), text: String(e.text ?? '').slice(0, 160), link: String(e.link ?? ''), audio: audioUrl(e.audio) });

/**
 * The address of the sound file of an episode (the directory's `episodeUrl`), or '' when there is none or it cannot be played here.
 * An address with http is asked again with https (the app runs on https; the browser blocks plain http sound there); other kinds of address are dropped.
 */
export function audioUrl(raw) {
  const s = String(raw ?? '').trim();
  if (!/^https?:\/\//i.test(s) || s.length > 700) return '';
  return s.replace(/^http:\/\//i, 'https://');
}

/** The stored setting, cleaned. Nothing stored yet: the start topics. */
export function stateOf(raw, tr = (s) => s) {
  const shelves = Array.isArray(raw?.shelves)
    ? raw.shelves
        .filter((s) => s && typeof s.id === 'string' && String(s.name ?? '').trim())
        .map((s) => ({
          id: s.id,
          name: String(s.name).trim().slice(0, 60),
          terms: words(s.terms, 6),
          lang: LANGS.includes(s.lang) ? s.lang : 'both',
          block: words(s.block, 20),
          genres: words(s.genres, 20, 40),
          shows: (Array.isArray(s.shows) ? s.shows : []).filter((x) => /^\d{3,}$/.test(String(x?.id))).map((x) => ({ id: String(x.id), name: String(x.name ?? '').slice(0, 80) })),
        }))
    : startShelves(tr);
  const marks = {};
  for (const [k, v] of Object.entries(raw?.marks && typeof raw.marks === 'object' ? raw.marks : {})) {
    if (!v || !MARKS.has(v.s)) continue;
    marks[k] = { s: v.s, at: String(v.at ?? '') };
    if (v.s === 'saved' && v.e?.title) marks[k].e = keep(v.e, k); // a saved episode keeps its own data: the directory shows only the newest ones
  }
  const favs = [];
  for (const x of Array.isArray(raw?.favs) ? raw.favs : []) {
    const id = String(x?.id ?? '');
    if (/^\d{3,}$/.test(id) && !favs.some((f) => f.id === id)) favs.push({ id, name: String(x?.name ?? '').slice(0, 100) });
  }
  return { shelves, marks, favs: favs.slice(0, 100), off: !!raw?.off, ...linksOf(raw), ...stationsOf(raw), ...booksOf(raw), ...videosOf(raw), ...exfavsOf(raw), ...filmsOf(raw), ...breathsOf(raw), ...bookmarksOf(raw) };
}

/** Every show number of all topics, once (one lookup asks for all of them). */
export const allShows = (st) => [...new Set([...st.shelves.flatMap((s) => s.shows.map((x) => x.id)), ...(st.favs ?? []).map((x) => x.id)])];

/** Is this show one of your favourites? */
export const isFav = (st, showId) => (st.favs ?? []).some((f) => f.id === String(showId));
/** The state with a show added to or taken off the favourites (a new favourite stands first). */
export function withFav(st, showId, name, on) {
  const id = String(showId ?? '');
  const rest = (st.favs ?? []).filter((f) => f.id !== id);
  if (!/^\d{3,}$/.test(id)) return st;
  return { ...st, favs: on ? [{ id, name: String(name ?? '').slice(0, 100) }, ...rest] : rest };
}
/**
 * The newest episodes of your favourite shows (Noah 19.12.2026 «Podcast Vorschläge als Favoriten markieren»): from the saved answer for shows
 * (`byShow`), plus the episodes of the topics that belong to a favourite show; without marked ones, at most PER_SHOW of one show, newest first.
 */
export function favEpisodes(st, cache, n = 6, { today = '', skip = 0 } = {}) {
  const ids = new Set((st.favs ?? []).map((f) => f.id));
  if (!ids.size) return [];
  const all = [...ids].flatMap((id) => cache?.byShow?.[id]?.eps ?? []);
  const seen = new Set();
  const perShow = {};
  return all
    .filter((e) => !st.marks[e.id] && e.min >= MIN_MINUTES && (!today || !e.date || daysSince(e.date, today) <= MAX_AGE_LONG * 2))
    .filter((e) => !seen.has(e.id) && seen.add(e.id))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .filter((e) => (perShow[e.showId] = (perShow[e.showId] ?? 0) + 1) <= PER_SHOW)
    .slice(skip, skip + n);
}

/** What identifies the search of a topic: when it changes, the saved answer of that topic is asked again. */
export const sigOf = (shelf) => (shelf.terms ?? []).map((w) => w.toLowerCase()).join('|');

/** The link that opens the episode in the podcast app (Apple's page offers Spotify, Apple and others by itself). */
export const episodeLink = (showId, id) => `https://podcasts.apple.com/podcast/id${showId}?i=${id}`;

const URL_RX = /https?:\/\/\S+|www\.\S+/gi;
const FLAIR_RX = /[\p{Extended_Pictographic}‍️⁠]/gu;
// the lines many shows put first: sponsors, ratings, support links. If nothing else is left, no text is shown.
const NOISE_RX = /\b(support the podcast|discount code|buy .{0,20} (merch|zine)|try \S+ risk-free|share and rate|rate the podcast|abonniere|werbung|anzeige|sponsor|promo ?code|use the code|send us a video|e-?mail us|call:)/i;

/** A short plain text from the show's description: no links, no emoji, no sponsor lines; '' when little is left. */
export function cleanText(raw, max = 150) {
  let s = String(raw ?? '').replace(/<[^>]*>/g, ' ').replace(URL_RX, ' ').replace(FLAIR_RX, ' ').replace(/\s+/g, ' ').trim();
  if (NOISE_RX.test(s.slice(0, 60))) return '';
  if (s.length < 30) return '';
  if (s.length <= max) return s;
  return `${s.slice(0, max).replace(/\s+\S*$/, '')} …`;
}

/** One episode from an answer of the directory (an object of Apple's «podcastEpisode» kind). src: 'own' (a show you chose) or 'search'. */
export function episodeFrom(x, src = 'search') {
  const id = String(x?.trackId ?? '');
  const showId = String(x?.collectionId ?? '');
  const min = Math.round((Number(x?.trackTimeMillis) || 0) / 60000);
  if (!id || !showId || !x?.trackName) return null;
  const genres = (Array.isArray(x.genres) ? x.genres : []).map((g) => String(g?.name ?? g ?? '')).filter(Boolean).slice(0, 4);
  return { id, showId, show: String(x.collectionName ?? ''), title: String(x.trackName).trim(), min, date: String(x.releaseDate ?? '').slice(0, 10), text: cleanText(x.description), link: episodeLink(showId, id), audio: audioUrl(x.episodeUrl), genres, src };
}

/** The cover of a show from the directory (https only), or ''. */
export const artOf = (x) => {
  const s = String(x?.artworkUrl600 ?? x?.artworkUrl100 ?? '');
  return /^https:\/\/[\w.-]+\.mzstatic\.com\//.test(s) ? s : '';
};

/**
 * «Mehr Folgen» (Noah 21.12.2026, answer c): one show with all the episodes the directory lists (up to SHOW_ALL, newest first).
 * → { id, name, maker, art, feed, eps } (feed: the show's own feed address, for its older episodes later).
 */
export const SHOW_ALL = 200;
export function showFrom(results, showId) {
  const id = String(showId ?? '');
  const out = { id, name: '', maker: '', art: '', feed: '', eps: [] };
  const seen = new Set();
  for (const x of Array.isArray(results) ? results : []) {
    if (String(x?.collectionId ?? '') !== id) continue;
    if (x.wrapperType === 'track') {
      out.name = String(x.collectionName ?? '').slice(0, 100);
      out.maker = String(x.artistName ?? '').slice(0, 100);
      out.art = artOf(x);
      out.feed = /^https?:\/\//.test(String(x.feedUrl ?? '')) ? String(x.feedUrl) : '';
    } else if (x.wrapperType === 'podcastEpisode') {
      const e = episodeFrom(x, 'own');
      if (e && !seen.has(e.id)) (seen.add(e.id), out.eps.push(e));
    }
  }
  if (!out.name) out.name = out.eps[0]?.show ?? '';
  out.eps.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return out;
}

/**
 * «Ältere Folgen» and fyyd (Noah 21.12.2026, answers «Dazu alle Folgen per RSS» and «Dazu fyyd»): an episode from our server's answer
 * (api/_lib/podfeed.js: { id, title, date, min, audio, text }) as the page knows an episode. showId: the Apple number, or «fy<n>» for fyyd.
 */
export const FYYD_PREFIX = 'fy';
export const isFyyd = (showId) => String(showId ?? '').startsWith(FYYD_PREFIX);
export function serverEpisode(x, showId, show, link = '') {
  const title = String(x?.title ?? '').trim();
  const audio = audioUrl(x?.audio);
  if (!x?.id || !title || !audio) return null;
  const sid = String(showId);
  return { id: `${sid}-${String(x.id).slice(0, 24)}`, showId: sid, show: String(show ?? '').slice(0, 100), title: title.slice(0, 200), min: Number(x.min) || 0, date: String(x.date ?? '').slice(0, 10), text: String(x.text ?? '').slice(0, 160), link: link || (isFyyd(sid) ? audio : `https://podcasts.apple.com/podcast/id${sid}`), audio, genres: [], src: 'own' };
}

/** The sound address without its query and in small letters: the same file in Apple's list and in the feed. */
const soundKey = (u) => String(u ?? '').toLowerCase().replace(/^https?:\/\//, '').replace(/[?#].*$/, '');
const titleKey = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();

/** The episodes of a show plus the ones of its feed it does not have yet (same sound file or same title), newest first. → { eps, added } */
export function withOlder(eps, more) {
  const sounds = new Set(eps.map((e) => soundKey(e.audio)).filter(Boolean));
  const titles = new Set(eps.map((e) => titleKey(e.title)));
  const add = [];
  for (const e of more ?? []) {
    if (!e) continue;
    const k = soundKey(e.audio);
    const tk = titleKey(e.title);
    if ((k && sounds.has(k)) || titles.has(tk)) continue;
    sounds.add(k);
    titles.add(tk);
    add.push(e);
  }
  const all = [...eps, ...add].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return { eps: all, added: add.length };
}

/** fyyd shows that Apple's answer does not have already (same name), behind Apple's. */
export function plusFyyd(shows, fy) {
  const names = new Set(shows.map((s) => titleKey(s.name)));
  return [...shows, ...(fy ?? []).filter((s) => !names.has(titleKey(s.name)))];
}

/** «Mehr laden» under a topic: how many episodes it shows (3 at first, MORE_STEP more per tap). */
export const MORE_STEP = 5;

/** The answer of a lookup of shows, grouped: { [showId]: { name, eps: [episode] } } */
export function groupLookup(results) {
  const out = {};
  for (const x of Array.isArray(results) ? results : []) {
    const showId = String(x?.collectionId ?? '');
    if (!showId) continue;
    out[showId] ??= { name: '', eps: [] };
    if (x.wrapperType === 'track') out[showId].name = String(x.collectionName ?? '');
    else if (x.wrapperType === 'podcastEpisode') {
      const e = episodeFrom(x, 'own');
      if (e) out[showId].eps.push(e);
    }
  }
  return out;
}

/** The answer of a search for episodes: [episode] (src 'search'). */
export const searchEpisodes = (results) => (Array.isArray(results) ? results : []).filter((x) => x?.wrapperType === 'podcastEpisode' || x?.kind === 'podcast-episode').map((x) => episodeFrom(x, 'search')).filter(Boolean);

/** Is the saved answer still fresh? (calendar clock, hours) */
export const cacheFresh = (cache, now = Date.now()) => !!cache?.at && now - cache.at < CACHE_HOURS * 3600e3;

/** Whole calendar days from `date` to `today` (both YYYY-MM-DD). */
export const daysSince = (date, today) => Math.round((Date.parse(`${today}T12:00:00Z`) - Date.parse(`${date}T12:00:00Z`)) / 86400000);

const DE_RX = /\b(und|der|die|das|ist|nicht|für|mit|ein|eine|wir|ich|zu|auf|von|wie|im|den|dem|auch|oder|zum|zur|über|dich|dein|deine)\b|[äöüß]/gi;
const EN_RX = /\b(the|and|is|of|to|for|with|you|we|in|that|this|your|are|how|on|it|from|about|our)\b/gi;
/** A guess at the language of an episode from its words: 'de', 'en' or '' (not clear: it passes). */
export function langOf(e) {
  const s = `${e.title} ${e.show} ${e.text}`;
  const de = (s.match(DE_RX) ?? []).length;
  const en = (s.match(EN_RX) ?? []).length;
  return de > en ? 'de' : en > de ? 'en' : '';
}

/**
 * Does this episode belong in the topic? Always: long enough, none of the words to leave out. A hit of a search also: not older than
 * `maxAge` days, a genre of the topic (when the topic has some), the language (when one is chosen). Episodes of your own shows are not
 * filtered for age, genre and language: you chose them.
 */
export function passes(e, shelf, today, maxAge = MAX_AGE_DAYS) {
  if (e.min < MIN_MINUTES) return false;
  const hay = `${e.title} ${e.show} ${e.text}`.toLowerCase();
  if ((shelf.block ?? []).some((w) => hay.includes(w.toLowerCase()))) return false;
  if (e.src === 'own') return true;
  if (today && e.date && daysSince(e.date, today) > maxAge) return false;
  if (shelf.genres?.length && e.genres?.length && !e.genres.some((g) => shelf.genres.includes(g))) return false;
  const want = shelf.lang ?? 'both';
  if (want !== 'both') {
    const l = langOf(e);
    if (l && l !== want) return false;
  }
  return true;
}

/** All episodes that the saved answer holds for a topic: your own shows and the search (when it was made for the current words). */
export function candidates(shelf, cache) {
  const own = shelf.shows.flatMap((x) => cache?.byShow?.[x.id]?.eps ?? []);
  const hit = cache?.byShelf?.[shelf.id];
  return [...own, ...(hit && hit.sig === sigOf(shelf) ? hit.eps : [])];
}

/**
 * What a topic shows: the newest fitting episodes, without marked ones (saved ones stand on top of the page), at most PER_SHOW of one show.
 * opts: { today, max (longest, minutes; 0 = no limit), skip (leave out the first ones: «Other suggestions») }.
 */
export function shelfEpisodes(shelf, cache, marks = {}, n = SHELF_SHOW, { today = '', max = 0, skip = 0 } = {}) {
  const all = candidates(shelf, cache);
  const pick = (maxAge) => {
    const seen = new Set();
    const perShow = {};
    return all
      .filter((e) => !marks[e.id] && (!max || e.min <= max) && passes(e, shelf, today, maxAge))
      .filter((e) => !seen.has(`${e.show}|${e.title}`) && seen.add(`${e.show}|${e.title}`)) // the directory lists some episodes twice (also under two show numbers)
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
      .filter((e) => (perShow[e.showId] = (perShow[e.showId] ?? 0) + 1) <= PER_SHOW)
      .slice(skip, skip + n);
  };
  const fresh = pick(MAX_AGE_DAYS);
  return fresh.length >= Math.min(n, 3) || skip ? fresh : pick(MAX_AGE_LONG);
}

/** The saved episodes (the mark «saved» keeps their data), newest first. */
export const savedEpisodes = (st) =>
  Object.values(st.marks)
    .filter((m) => m.s === 'saved' && m.e)
    .map((m) => m.e)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

/** Calendar-day arithmetic. */
const plus = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/**
 * «Heute hören» (Noah 05.12.2026 «5b»: also the recovery value): which topic fits today. Low recovery value ('rest') or a light day ('easy'):
 * the calm topic, short episodes; a trip that starts in the next 21 days: races and trips; in the evening the calm topic; a fit day ('hard'):
 * inspiration for outdoors; otherwise outdoors. ctx: { today, hour, level, skip, trips: [{ startDate, title }] }. Only a suggestion; the person can switch it off.
 * Returns { shelf, why, calm, name? } with why a key for t(), or null when no such topic exists any more.
 */
export function todayShelf(st, ctx) {
  const by = (id) => st.shelves.find((s) => s.id === id);
  const soon = (ctx.trips ?? []).filter((x) => x.startDate && x.startDate >= ctx.today && x.startDate <= plus(ctx.today, 21)).sort((a, b) => (a.startDate < b.startDate ? -1 : 1))[0];
  if (ctx.level === 'rest' && by('erholung')) return { shelf: by('erholung'), why: 'Your recovery is low today: something calm', calm: true };
  if (ctx.level === 'easy' && by('erholung')) return { shelf: by('erholung'), why: 'A light day: something calm', calm: true };
  if (soon && by('rennen')) return { shelf: by('rennen'), why: 'Your trip «{name}» is coming up', name: soon.title, calm: false };
  if ((ctx.hour ?? 12) >= 18 && by('erholung')) return { shelf: by('erholung'), why: 'To wind down this evening', calm: true };
  if (by('draussen')) return { shelf: by('draussen'), why: ctx.level === 'hard' ? 'You are fit today: inspiration for outdoors' : 'Some inspiration for outdoors', calm: false };
  return null;
}

/** The episode «Heute hören» shows: the newest of the topic that fits (on a calm day a short one), that you have not heard or hidden. */
export function todayEpisode(st, cache, ctx) {
  const p = todayShelf(st, ctx);
  if (!p) return null;
  const at = (skip) => shelfEpisodes(p.shelf, cache, st.marks, 1, { today: ctx.today, max: p.calm ? CALM_MAX : 0, skip })[0];
  const e = at(ctx.skip || 0) ?? (ctx.skip ? at(0) : undefined); // «Other» (Noah 05.12.2026 «Heute auch»): the next one; after the last one, the first again
  return e ? { ...p, episode: e } : null;
}

/** «58 min» or «1 h 20 min». */
export const lengthOf = (min) => (min >= 60 ? `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ''}` : `${min} min`);
