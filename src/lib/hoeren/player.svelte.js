/**
 * The podcast player of «Hören» (Noah 19.12.2026): one sound element for the whole app, not tied to a page, so an episode keeps playing when you
 * leave Hören, with the screen locked and while you use other apps (a playing media element keeps the page alive; the lock screen shows the
 * show and title with Pause, ±15/30 s and the position through the Media Session). The sound comes straight from the show's own server (the
 * address the directory gave); nothing of ours is in between.
 * Functions: play/pause, 15 s back and 30 s on, seek, speed, sleep timer (minutes or end of the episode; when the minutes stop a chapter or an
 * episode, its place goes 5 minutes back and `pl.slept` says so, schlaf.js, Noah 22.12.2026), the place you stopped at (kept per
 * episode on this device, db.meta, not in the backup), «Next up» (the next saved episode starts when one ends; the end counts as heard).
 * Starts only from a tap (the browser's rule). A meditation audio and the podcast never play together.
 * A live item (a radio station, radio.js: `live: true`) has no bar, no jumps and no speed; nothing is remembered and nothing is marked heard; Go on
 * after a pause starts the stream anew, so you hear what is on now. The sleep timer works the same.
 * A chapter of an audiobook (buecher.js chapterItems: `book`, `after`) keeps its place like an episode; the chapter you are at is kept per book
 * (db.meta BOOKPOS_KEY) and at its end the next chapter starts by itself. A chapter is never marked as heard; after the last chapter the book goes under «Heard» on the shelf (regal.js).
 * An item with `after` (a chapter, the list «Für die Fahrt») goes on with that one. A file kept on the phone (offline.js) plays from there through
 * the service worker part public/hoeren-offline-sw.js, with the same address; its end notes the day, so it goes after a few days.
 * «Als Nächstes» (Noah 20.12.2026 «4a», queue.svelte.js): the first entry of the list comes before anything else (a chain, a saved episode); a sound starts
 * by itself, a video or an exercise waits in the card for a tap (`pl.next.wait`). Whatever starts leaves the list.
 * «Weiterhören, wo ich war» (Noah 20.12.2026): the item that is on and its place are kept (localStorage LAST_KEY); after an update, a reload or a new start
 * restoreLast() brings it back paused at its place (`pl.restored`: nothing is loaded until Play). A chapter finds its next chapter again.
 */
import { db } from '../db.js';
import { localDay } from '../localday.js';
import { own, stopOwn } from '../med/ownaudio.svelte.js';
import { HOEREN_KEY, stateOf, savedEpisodes } from './hoeren.js';
import { BOOKPOS_KEY, keepBookPos, chapterItems } from './buecher.js';
import { isLastChapter, withDone } from './regal.js';
import { noteHeard } from './offline.js';
import { hold } from '../holdreload.js';
import { qs, loadQueue, dropNext } from './queue.svelte.js';
import { isSound, hrefOf } from './queue.js';
import { CALM_FADE_SEC } from './klaenge.js';
import { SLEPT_KEY, sleptNote, sleptFor, sleptPassed } from './schlaf.js';
import { POS_KEY, RATE_KEY, RATES, JUMP_BACK, JUMP_FWD, END_OF_EPISODE, LAST_KEY, clampPos, resumeAt, keepPos, sleepLeft, finished, lastFrom, lastOf, lastPos } from './player.js';

export const pl = $state({ e: null, playing: false, loading: false, failed: false, t: 0, d: 0, rate: 1, sleepEnd: 0, sleepEpisode: false, sleepIn: 0, next: null, heardNote: '', restored: false, slept: null });

let el = null;
let lastSave = 0;
// while something plays, no update reloads the page (holdreload.js): with the screen off the app counts as «in the background»,
// and a new version used to load the page anew in the middle of an audiobook (Noah 20.12.2026); it comes at the next quiet moment
let release = null;
const holdOn = () => (release ??= hold('hoeren-player'));
const holdOff = () => {
  release?.();
  release = null;
};
let lastState = 0;
let sleepTimer = null;
let sleepTick = null;
let fade = null;
let prefsLoaded = false;

const session = () => globalThis.navigator?.mediaSession ?? null;
const snap = (x) => JSON.parse(JSON.stringify(x));

async function loadPrefs() {
  if (prefsLoaded) return;
  prefsLoaded = true;
  try {
    const r = Number((await db.meta.get(RATE_KEY))?.value);
    if (RATES.includes(r)) {
      pl.rate = r;
      if (el) el.playbackRate = r;
    }
  } catch {
    /* default speed */
  }
}

/** Keep the place of the episode that is on (now, or when it has been listened to long enough). */
async function savePlace(drop = false, last = true) {
  if (!pl.e || pl.restored) return;
  if (last) keepLast(pl.e, pl.t, pl.d); // at once (before anything waits): a pause right before closing is kept
  if (pl.e.live || pl.e.loop) return;
  try {
    const all = (await db.meta.get(POS_KEY))?.value ?? {};
    await db.meta.put({ key: POS_KEY, value: keepPos(all, pl.e.id, pl.t, pl.d, Date.now(), drop || finished(pl.t, pl.d)) });
  } catch {
    /* the place is a convenience */
  }
}
/** Keep the item that is on, for «go on where I was» after an update or a new start. */
function keepLast(e, t = null, d = null) {
  const v = lastFrom(e, Date.now(), t, d);
  try {
    if (v) globalThis.localStorage?.setItem(LAST_KEY, JSON.stringify(v));
  } catch {
    /* storage full or off: the place per episode is still kept */
  }
}
function readLast() {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(LAST_KEY) ?? 'null');
  } catch {
    return null;
  }
}
/** The kept item as written (for the line «Keep listening» on Heute, weiterhoeren.js). */
export const peekLast = readLast;
function dropLast() {
  try {
    globalThis.localStorage?.removeItem(LAST_KEY);
  } catch {
    /* nothing kept */
  }
}

/**
 * Bring back the item that was last on, paused at its place (call at the start; maxHours: only when it was on in that time).
 * Nothing is loaded until Play. Returns true when it came back.
 */
export async function restoreLast({ maxHours } = {}) {
  if (pl.e) return false;
  try {
    const raw = readLast();
    const e = lastOf(raw, Date.now(), maxHours);
    if (!e || pl.e) return false;
    // the place kept with it (written at once) or else the place of the episode (db.meta, saved every 10 s)
    const kept = e.live || e.loop ? null : (lastPos(raw) ?? (await db.meta.get(POS_KEY))?.value?.[e.id]);
    if (pl.e) return false;
    pl.e = e;
    pl.restored = true;
    pl.playing = false;
    pl.failed = false;
    pl.loading = false;
    pl.d = Number(kept?.d) || 0;
    pl.t = resumeAt(kept, pl.d);
    loadSlept(e);
    computeNext();
    return true;
  } catch {
    return false;
  }
}

function setSession() {
  const ms = session();
  if (!ms || !pl.e) return;
  try {
    if (globalThis.MediaMetadata) ms.metadata = new globalThis.MediaMetadata({ title: pl.e.title, artist: pl.e.show, album: 'Pack Generator' });
    ms.setActionHandler('play', () => toggle(true));
    ms.setActionHandler('pause', () => toggle(false));
    const live = !!(pl.e.live || pl.e.loop); // a station or a calm sound: no seeking
    ms.setActionHandler('seekbackward', live ? null : () => jump(-JUMP_BACK));
    ms.setActionHandler('seekforward', live ? null : () => jump(JUMP_FWD));
    ms.setActionHandler('seekto', live ? null : (d) => d?.seekTime != null && seekTo(d.seekTime));
    ms.setActionHandler('stop', () => stop());
    ms.setActionHandler('nexttrack', pl.next && !pl.next.wait ? () => playNext() : null);
  } catch {
    /* no lock-screen controls */
  }
}
function clearSession() {
  const ms = session();
  if (!ms) return;
  try {
    ms.metadata = null;
    ms.playbackState = 'none';
    for (const a of ['play', 'pause', 'seekbackward', 'seekforward', 'seekto', 'stop', 'nexttrack']) ms.setActionHandler(a, null);
  } catch {
    /* nothing to clear */
  }
}
function positionState() {
  const ms = session();
  if (!ms?.setPositionState || pl.e?.live || pl.e?.loop || !pl.d || !Number.isFinite(pl.d)) return;
  try {
    ms.setPositionState({ duration: pl.d, playbackRate: pl.rate, position: clampPos(pl.t, pl.d) });
  } catch {
    /* some browsers refuse odd values */
  }
}

async function computeNext() {
  // a calm sound (klaenge.js) plays in a loop until the timer or you stop it: nothing comes next
  if (pl.e?.loop) {
    pl.next = null;
    return setSession();
  }
  // «Als Nächstes»: the list comes first (not after a live station)
  if (!pl.e?.live) {
    await loadQueue();
    const q = qs.list.find((x) => x.qid !== `e:${pl.e?.id}`);
    if (q) {
      pl.next = isSound(q) ? { ...q.e, qid: q.qid } : { id: q.qid, qid: q.qid, title: q.title, kind: q.kind, wait: hrefOf(q) };
      return pl.e && setSession();
    }
  }
  // a chain (an audiobook, the list «Für die Fahrt», fahrt.js `chained`) says itself what comes next
  if (pl.e?.live || pl.e?.book || pl.e?.after !== undefined) {
    pl.next = pl.e?.after ?? null;
    if (!pl.next && pl.e?.book && pl.e.chapter < pl.e.chapters) pl.next = await nextChapter(pl.e);
    return setSession();
  }
  try {
    const st = stateOf((await db.settings.get(HOEREN_KEY))?.value);
    pl.next = savedEpisodes(st).find((x) => x.audio && x.id !== pl.e?.id) ?? null;
  } catch {
    pl.next = null;
  }
  if (pl.e) setSession();
}

/** The next chapter of a book whose chain was not kept (an item brought back after a new start): asked once from the Internet Archive. */
async function nextChapter(e) {
  try {
    const list = await (await import('./buecher-api.js')).chaptersOf(e.book);
    const items = chapterItems({ id: e.book, title: e.bookTitle, author: e.author }, list, e.show);
    return pl.e?.id === e.id ? (items.find((c) => c.chapter === e.chapter + 1) ?? null) : null;
  } catch {
    return null; // offline: the book goes on from Hören › Audiobooks
  }
}

function ensure() {
  if (el || typeof Audio === 'undefined') return el;
  el = new Audio();
  el.preload = 'metadata';
  try {
    el.preservesPitch = true;
  } catch {
    /* default */
  }
  el.addEventListener('timeupdate', () => {
    pl.t = el.currentTime;
    if (pl.slept && pl.playing && sleptPassed(pl.slept, pl.t)) dropSlept();
    const now = Date.now();
    if (now - lastSave > 10000) {
      lastSave = now;
      savePlace();
    }
    if (now - lastState > 5000) {
      lastState = now;
      positionState();
    }
  });
  el.addEventListener('durationchange', () => {
    if (Number.isFinite(el.duration) && !pl.e?.live) pl.d = el.duration;
  });
  el.addEventListener('play', () => {
    pl.playing = true;
    holdOn();
    if (session()) session().playbackState = 'playing';
  });
  el.addEventListener('pause', () => {
    pl.playing = false;
    holdOff();
    if (session()) session().playbackState = 'paused';
    savePlace();
  });
  el.addEventListener('waiting', () => (pl.loading = true));
  el.addEventListener('playing', () => ((pl.loading = false), (pl.failed = false)));
  el.addEventListener('canplay', () => (pl.loading = false));
  el.addEventListener('error', () => {
    pl.failed = true;
    pl.loading = false;
    pl.playing = false;
    holdOff();
  });
  el.addEventListener('ended', onEnded);
  globalThis.addEventListener?.('pagehide', () => savePlace());
  // a meditation audio starts: the podcast steps aside
  globalThis.addEventListener?.('pg:own-audio', () => el && !el.paused && el.pause());
  return el;
}

async function markHeard(e) {
  try {
    const st = stateOf((await db.settings.get(HOEREN_KEY))?.value);
    if (st.marks[e.id]?.s === 'hidden') return;
    const next = { ...st, marks: { ...st.marks, [e.id]: { s: 'heard', at: localDay() } } };
    await db.settings.put({ key: HOEREN_KEY, value: snap(next) });
  } catch {
    /* the mark is a convenience */
  }
}

/** The last chapter of a book ended: the book moves under «Heard» on the shelf, without a question (Noah 22.12.2026 «Am Ende, still»). */
async function markBookDone(e) {
  try {
    const st = stateOf((await db.settings.get(HOEREN_KEY))?.value);
    const next = withDone(st, { id: e.book, title: e.bookTitle, author: e.author }, localDay());
    await db.settings.put({ key: HOEREN_KEY, value: snap(next) });
  } catch {
    /* the shelf is a convenience */
  }
}

async function onEnded() {
  const e = pl.e;
  if (!e) return;
  if (e.live) return void (pl.playing = false); // a stream that ends has gone off the air
  await savePlace(true);
  if (!e.book) await markHeard(e);
  else if (isLastChapter(e)) await markBookDone(e);
  noteHeard(e.audio).catch(() => {}); // a file kept on the phone goes after a few days (offline.js)
  if (pl.sleepEpisode) {
    cancelSleep();
    return stop(false);
  }
  await computeNext();
  if (pl.next && !pl.next.wait) return playNext();
  pl.playing = false;
  pl.t = 0;
  dropLast(); // nothing more to go on with
}

/** Play an episode (call it from a tap). The same episode again: pause or go on. Without a sound address nothing starts and false comes back. */
export function play(e, { next = false, at = null } = {}) {
  if (!e?.audio || !ensure()) return false;
  // brought back after a new start: it starts now, at the place shown (also after a jump on the bar); a bookmark: at its place
  const startAt = at != null ? Math.max(0, Number(at) || 0) : pl.restored && pl.e?.id === e.id ? pl.t : null;
  if (pl.e?.id === e.id && !pl.failed && !pl.restored) {
    if (at != null) {
      seekTo(startAt);
      if (el.paused) toggle(true);
      return true;
    }
    toggle();
    return true;
  }
  if (pl.e?.id !== e.id) pl.slept = null;
  if (pl.e && !pl.restored) savePlace();
  pl.restored = false;
  if (own.on) stopOwn(0);
  pl.e = e;
  pl.t = 0;
  pl.d = 0;
  pl.failed = false;
  pl.loading = true;
  pl.heardNote = next ? e.title : '';
  dropNext(e.qid ?? `e:${e.id}`, { quiet: true }); // «Als Nächstes»: what starts leaves the list
  el.src = e.audio;
  el.loop = !!e.loop; // a calm sound starts again by itself
  el.playbackRate = e.live || e.loop ? 1 : pl.rate;
  const kept = e.live || e.loop ? Promise.resolve(null) : db.meta.get(POS_KEY).then((r) => r?.value?.[e.id]).catch(() => null);
  const go = async () => {
    const at = startAt != null ? clampPos(startAt, el.duration) : resumeAt(await kept, el.duration);
    if (at && pl.e?.id === e.id) {
      el.currentTime = at;
      pl.t = at;
    }
  };
  if (el.readyState >= 1) go();
  else el.addEventListener('loadedmetadata', go, { once: true });
  if (at == null) loadSlept(e);
  else dropSlept();
  const p = el.play();
  if (p && typeof p.catch === 'function') p.catch(() => ((pl.failed = true), (pl.loading = false)));
  loadPrefs();
  computeNext();
  setSession();
  keepLast(e);
  if (e.book) keepChapter(e);
  return true;
}

/** The chapter of a book you are at (for «Listening» on the shelf and to start there next time). */
async function keepChapter(e) {
  try {
    const all = (await db.meta.get(BOOKPOS_KEY))?.value ?? {};
    await db.meta.put({ key: BOOKPOS_KEY, value: keepBookPos(all, { id: e.book, title: e.bookTitle, author: e.author }, e.chapter) });
  } catch {
    /* a convenience */
  }
}

export function toggle(want) {
  if (pl.restored && pl.e && want !== false) return void play(pl.e);
  if (!el || !pl.e) return;
  const go = want ?? el.paused;
  if (go && pl.e.live) {
    // live: start anew, so you hear what is on now (not the minutes since the pause)
    pl.loading = true;
    el.src = pl.e.audio;
  }
  if (go) el.play()?.catch?.(() => ((pl.failed = true), (pl.loading = false)));
  else el.pause();
}

/** A live item gets another stream address (the retry by name, radio-api.js); plays it at once. */
export function restream(url) {
  if (!el || !pl.e?.live || !url) return false;
  pl.e = { ...pl.e, audio: url };
  pl.failed = false;
  pl.loading = true;
  el.src = url;
  el.play()?.catch?.(() => ((pl.failed = true), (pl.loading = false)));
  return true;
}

export function jump(sec) {
  if (pl.restored && pl.e && !pl.e.live) return seekTo(pl.t + sec);
  if (!el || !pl.e || pl.e.live) return;
  seekTo(el.currentTime + sec);
}
export function seekTo(sec) {
  if (pl.restored && pl.e && !pl.e.live) return void (pl.t = clampPos(sec, pl.d));
  if (!el || !pl.e || pl.e.live) return;
  const to = clampPos(sec, el.duration);
  el.currentTime = to;
  pl.t = to;
  positionState();
}

export function setRate(r) {
  if (!RATES.includes(r)) return;
  pl.rate = r;
  if (el && !pl.e?.live) el.playbackRate = r;
  db.meta.put({ key: RATE_KEY, value: r }).catch(() => {});
  positionState();
}

function cancelSleep() {
  clearTimeout(sleepTimer);
  clearInterval(sleepTick);
  clearInterval(fade);
  sleepTimer = sleepTick = fade = null;
  pl.sleepEnd = 0;
  pl.sleepEpisode = false;
  pl.sleepIn = 0;
  if (el) el.volume = 1;
}
/** Sleep timer: minutes, END_OF_EPISODE, or 0 to switch it off. The sound goes down softly during the last seconds. */
export function setSleep(v) {
  cancelSleep();
  if (!v) return;
  if (v === END_OF_EPISODE) {
    pl.sleepEpisode = true;
    return;
  }
  pl.sleepEnd = Date.now() + v * 60000;
  pl.sleepIn = sleepLeft(pl.sleepEnd);
  sleepTick = setInterval(() => (pl.sleepIn = sleepLeft(pl.sleepEnd)), 15000);
  // a calm sound goes quiet over the last minute (it ends at the time you chose); an episode in a few seconds after it
  const calm = !!pl.e?.loop;
  const steps = calm ? 30 : 10;
  const stepMs = calm ? (CALM_FADE_SEC * 1000) / steps : 400;
  sleepTimer = setTimeout(
    () => {
      clearInterval(sleepTick);
      let i = 0;
      fade = setInterval(() => {
        i += 1;
        if (el) el.volume = Math.max(0, 1 - i / steps);
        if (i >= steps) {
          fellAsleep();
          el?.pause();
          cancelSleep();
        }
      }, stepMs);
    },
    Math.max(0, v * 60000 - (calm ? CALM_FADE_SEC * 1000 : 0)),
  );
}

/** The sleep timer stopped a chapter or an episode: its place goes 5 minutes back, and the player says so (schlaf.js). */
function fellAsleep() {
  const note = el && pl.e ? sleptNote(pl.e, el.currentTime) : null;
  if (!note) return;
  try {
    el.currentTime = note.to;
  } catch {
    /* not seekable yet */
  }
  pl.t = note.to;
  pl.slept = { from: note.from, to: note.to };
  db.meta.put({ key: SLEPT_KEY, value: note }).catch(() => {});
}
/** The kept note for the item that starts (after a new start or from its row). */
async function loadSlept(e) {
  try {
    const v = sleptFor((await db.meta.get(SLEPT_KEY))?.value, e.id);
    if (pl.e?.id === e.id) pl.slept = v;
  } catch {
    /* a convenience */
  }
}
function dropSlept() {
  pl.slept = null;
  db.meta.delete(SLEPT_KEY).catch(() => {});
}
/** «From 28:10 after all»: back to where the sleep timer stopped it. */
export function wakeBack() {
  const s = pl.slept;
  if (!s || !pl.e) return;
  dropSlept();
  seekTo(s.from);
}

export function playNext() {
  const n = pl.next;
  if (!n) return false;
  // a video or an exercise of the list: its page shows it (the player steps aside there), and it leaves the list
  if (n.wait) {
    if (pl.playing) toggle(false);
    if (n.kind !== 'video') dropNext(n.qid, { quiet: true }); // a video leaves the list when the tab Videos shows it (&next=)
    pl.next = null;
    globalThis.location.hash = n.wait;
    return true;
  }
  return play(n, { next: true });
}

/** Stop and clear the player (the place is kept). */
export function stop(keepPlace = true) {
  if (keepPlace) savePlace(false, false);
  dropLast(); // closed on purpose: it does not come back at the next start
  pl.restored = false;
  holdOff();
  cancelSleep();
  if (el) {
    try {
      el.pause();
      el.removeAttribute('src');
      el.load();
    } catch {
      /* gone */
    }
  }
  pl.e = null;
  pl.slept = null;
  pl.playing = false;
  pl.loading = false;
  pl.failed = false;
  pl.t = 0;
  pl.d = 0;
  pl.next = null;
  clearSession();
}

/** The episode that is on and how it stands, for the rows. */
export const isOn = (e) => !!pl.e && pl.e.id === e?.id;
export const isPlaying = (e) => isOn(e) && pl.playing;
