/**
 * «Als Nächstes» (Noah 20.12.2026 «4a»: «eine Liste Als Nächstes»): one row of what comes next in Hören, whatever it is: an episode, a chapter
 * of an audiobook, a video or a guided exercise. The player takes the first entry when the item that is on ends (queue.svelte.js, player.svelte.js);
 * a sound (episode, chapter) starts by itself, a video or an exercise waits for a tap («Watch», «Start»), because they show on a page.
 * The list is the person's own: it lives in the setting QUEUE_KEY (in the backup), at most QUEUE_MAX entries, sorted by hand.
 *
 * An entry: { qid, kind: 'ep'|'chapter'|'video'|'exercise', title, sub, min, e?: the player item (ep, chapter), v?: { video, list } (video), ex?: id (exercise) }.
 * qid is stable per thing (e:<episode id>, v:<YouTube id>, x:<exercise id>), so the same thing never stands twice.
 */
import { audioUrl } from './hoeren.js';

export const QUEUE_KEY = 'hoeren.queue';
export const QUEUE_MAX = 30;
export const KINDS = ['ep', 'chapter', 'video', 'exercise'];

const str = (v, n) => String(v ?? '').slice(0, n);
const okYt = (v) => /^[\w-]{11}$/.test(String(v ?? ''));
const okList = (v) => /^[\w-]{10,64}$/.test(String(v ?? ''));

/** The player item an entry carries, cleaned (no chain: what comes after is the list's business). */
function itemOf(e) {
  if (!e || typeof e !== 'object' || !e.id || !audioUrl(e.audio)) return null;
  const out = { id: str(e.id, 120), title: str(e.title, 200), show: str(e.show, 100), audio: audioUrl(e.audio), link: str(e.link, 700), min: Number(e.min) || 0 };
  if (e.book) Object.assign(out, { book: str(e.book, 120), chapter: Number(e.chapter) || 1, chapters: Number(e.chapters) || 1, bookTitle: str(e.bookTitle, 140), author: str(e.author, 80), sec: Number(e.sec) || 0 });
  return out;
}

/** One entry as kept, or null when it is not one. */
export function entryOf(x) {
  if (!x || typeof x !== 'object' || !KINDS.includes(x.kind) || !String(x.title ?? '').trim()) return null;
  const base = { qid: str(x.qid, 140), kind: x.kind, title: str(x.title, 200), sub: str(x.sub, 120), min: Math.max(0, Math.round(Number(x.min) || 0)) };
  if (!base.qid) return null;
  if (x.kind === 'ep' || x.kind === 'chapter') {
    const e = itemOf(x.e);
    return e ? { ...base, e } : null;
  }
  if (x.kind === 'video') {
    const video = okYt(x.v?.video) ? x.v.video : '';
    const list = okList(x.v?.list) ? x.v.list : '';
    return video || list ? { ...base, v: { video, list } } : null;
  }
  return /^[a-z0-9-]{2,40}$/.test(String(x.ex ?? '')) ? { ...base, ex: x.ex } : null;
}

/** The list from the stored value: only good entries, each thing once, at most QUEUE_MAX. */
export function queueOf(raw) {
  const out = [];
  for (const x of Array.isArray(raw) ? raw : []) {
    const q = entryOf(x);
    if (q && !out.some((y) => y.qid === q.qid)) out.push(q);
  }
  return out.slice(0, QUEUE_MAX);
}

/** An episode or a chapter of the player (EpisodeRow, BookRow) as an entry. */
export function fromItem(e) {
  const item = itemOf(e);
  if (!item) return null;
  const min = item.book ? Math.round((item.sec || 0) / 60) : item.min;
  return entryOf({ qid: `e:${item.id}`, kind: item.book ? 'chapter' : 'ep', title: item.title, sub: item.book ? item.bookTitle || item.show : item.show, min, e: item });
}
/** A YouTube suggestion ({ id, title, channel, sec }) or a video of yours ({ title, video, list }) as an entry. */
export function fromVideo(x) {
  const video = x?.video ?? (okYt(x?.id) ? x.id : '');
  const list = x?.list ?? '';
  return entryOf({ qid: `v:${video || list}`, kind: 'video', title: x?.title, sub: x?.channel ?? '', min: Math.round((Number(x?.sec) || 0) / 60), v: { video, list } });
}
/** A guided exercise (uebungen.js GUIDED: { id, name, min }) as an entry; name is already in the person's language. */
export const fromExercise = (g, name) => entryOf({ qid: `x:${g?.id}`, kind: 'exercise', title: name ?? g?.name, sub: '', min: g?.min, ex: g?.id });

/** The list with this entry at the end (once; a full list keeps its first QUEUE_MAX). */
export const withEntry = (list, q) => (!q || list.some((y) => y.qid === q.qid) ? list : [...list, q].slice(0, QUEUE_MAX));
export const withoutEntry = (list, qid) => list.filter((y) => y.qid !== qid);
/** The list with entry `from` moved to place `to`. */
export function moved(list, from, to) {
  if (from === to || from < 0 || from >= list.length) return list;
  const next = [...list];
  const [x] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, x);
  return next;
}
/** Is this entry a sound the player can play by itself? */
export const isSound = (q) => !!q?.e?.audio;
/** The address that shows a video or an exercise of the list (Hören, the right tab). */
export const hrefOf = (q) => (q?.kind === 'video' ? `#/hoeren?tab=videos&next=${encodeURIComponent(q.qid)}` : q?.kind === 'exercise' ? `#/hoeren?tab=uebungen&play=${q.ex}` : '#/hoeren');
/** The qid a video tab address asks for (&next=…), or ''. */
export function nextOf(hash) {
  const m = /[?&]next=([^&]*)/.exec(String(hash ?? ''));
  if (!m) return '';
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return '';
  }
}
/** Minutes of the whole list (for «4 · 1 h 20 min»). */
export const minutesOf = (list) => list.reduce((s, q) => s + (q.min || 0), 0);
