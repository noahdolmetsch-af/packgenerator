/**
 * The podcast player of «Hören» (Noah 19.12.2026): one sound element for the whole app, not tied to a page, so an episode keeps playing when you
 * leave Hören, with the screen locked and while you use other apps (a playing media element keeps the page alive; the lock screen shows the
 * show and title with Pause, ±15/30 s and the position through the Media Session). The sound comes straight from the show's own server (the
 * address the directory gave); nothing of ours is in between.
 * Functions: play/pause, 15 s back and 30 s on, seek, speed, sleep timer (minutes or end of the episode), the place you stopped at (kept per
 * episode on this device, db.meta, not in the backup), «Next up» (the next saved episode starts when one ends; the end counts as heard).
 * Starts only from a tap (the browser's rule). A meditation audio and the podcast never play together.
 * A live item (a radio station, radio.js: `live: true`) has no bar, no jumps and no speed; nothing is remembered and nothing is marked heard; Go on
 * after a pause starts the stream anew, so you hear what is on now. The sleep timer works the same.
 * A chapter of an audiobook (buecher.js chapterItems: `book`, `after`) keeps its place like an episode; the chapter you are at is kept per book
 * (db.meta BOOKPOS_KEY) and at its end the next chapter starts by itself. A chapter is never marked as heard.
 * An item with `after` (a chapter, the list «Für die Fahrt») goes on with that one. A file kept on the phone (offline.js) plays from there through
 * the service worker part public/hoeren-offline-sw.js, with the same address; its end notes the day, so it goes after a few days.
 */
import { db } from '../db.js';
import { localDay } from '../localday.js';
import { own, stopOwn } from '../med/ownaudio.svelte.js';
import { HOEREN_KEY, stateOf, savedEpisodes } from './hoeren.js';
import { BOOKPOS_KEY, keepBookPos } from './buecher.js';
import { noteHeard } from './offline.js';
import { POS_KEY, RATE_KEY, RATES, JUMP_BACK, JUMP_FWD, END_OF_EPISODE, clampPos, resumeAt, keepPos, sleepLeft, finished } from './player.js';

export const pl = $state({ e: null, playing: false, loading: false, failed: false, t: 0, d: 0, rate: 1, sleepEnd: 0, sleepEpisode: false, sleepIn: 0, next: null, heardNote: '' });

let el = null;
let lastSave = 0;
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
async function savePlace(drop = false) {
  if (!pl.e || pl.e.live) return;
  try {
    const all = (await db.meta.get(POS_KEY))?.value ?? {};
    await db.meta.put({ key: POS_KEY, value: keepPos(all, pl.e.id, pl.t, pl.d, Date.now(), drop || finished(pl.t, pl.d)) });
  } catch {
    /* the place is a convenience */
  }
}

function setSession() {
  const ms = session();
  if (!ms || !pl.e) return;
  try {
    if (globalThis.MediaMetadata) ms.metadata = new globalThis.MediaMetadata({ title: pl.e.title, artist: pl.e.show, album: 'Pack Generator' });
    ms.setActionHandler('play', () => toggle(true));
    ms.setActionHandler('pause', () => toggle(false));
    const live = !!pl.e.live;
    ms.setActionHandler('seekbackward', live ? null : () => jump(-JUMP_BACK));
    ms.setActionHandler('seekforward', live ? null : () => jump(JUMP_FWD));
    ms.setActionHandler('seekto', live ? null : (d) => d?.seekTime != null && seekTo(d.seekTime));
    ms.setActionHandler('stop', () => stop());
    ms.setActionHandler('nexttrack', pl.next ? () => playNext() : null);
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
  if (!ms?.setPositionState || pl.e?.live || !pl.d || !Number.isFinite(pl.d)) return;
  try {
    ms.setPositionState({ duration: pl.d, playbackRate: pl.rate, position: clampPos(pl.t, pl.d) });
  } catch {
    /* some browsers refuse odd values */
  }
}

async function computeNext() {
  // a chain (an audiobook, the list «Für die Fahrt», fahrt.js `chained`) says itself what comes next
  if (pl.e?.live || pl.e?.book || pl.e?.after !== undefined) {
    pl.next = pl.e?.after ?? null;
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
    if (session()) session().playbackState = 'playing';
  });
  el.addEventListener('pause', () => {
    pl.playing = false;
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

async function onEnded() {
  const e = pl.e;
  if (!e) return;
  if (e.live) return void (pl.playing = false); // a stream that ends has gone off the air
  await savePlace(true);
  if (!e.book) await markHeard(e);
  noteHeard(e.audio).catch(() => {}); // a file kept on the phone goes after a few days (offline.js)
  if (pl.sleepEpisode) {
    cancelSleep();
    return stop(false);
  }
  await computeNext();
  if (pl.next) return playNext();
  pl.playing = false;
  pl.t = 0;
}

/** Play an episode (call it from a tap). The same episode again: pause or go on. Without a sound address nothing starts and false comes back. */
export function play(e, { next = false } = {}) {
  if (!e?.audio || !ensure()) return false;
  if (pl.e?.id === e.id && !pl.failed) {
    toggle();
    return true;
  }
  if (pl.e) savePlace();
  if (own.on) stopOwn(0);
  pl.e = e;
  pl.t = 0;
  pl.d = 0;
  pl.failed = false;
  pl.loading = true;
  pl.heardNote = next ? e.title : '';
  el.src = e.audio;
  el.playbackRate = e.live ? 1 : pl.rate;
  const kept = e.live ? Promise.resolve(null) : db.meta.get(POS_KEY).then((r) => r?.value?.[e.id]).catch(() => null);
  const go = async () => {
    const at = resumeAt(await kept, el.duration);
    if (at && pl.e?.id === e.id) {
      el.currentTime = at;
      pl.t = at;
    }
  };
  if (el.readyState >= 1) go();
  else el.addEventListener('loadedmetadata', go, { once: true });
  const p = el.play();
  if (p && typeof p.catch === 'function') p.catch(() => ((pl.failed = true), (pl.loading = false)));
  loadPrefs();
  computeNext();
  setSession();
  if (e.book) keepChapter(e);
  return true;
}

/** The chapter of a book you are at (for «Go on listening» and to start there next time). */
async function keepChapter(e) {
  try {
    const all = (await db.meta.get(BOOKPOS_KEY))?.value ?? {};
    await db.meta.put({ key: BOOKPOS_KEY, value: keepBookPos(all, { id: e.book, title: e.bookTitle, author: e.author }, e.chapter) });
  } catch {
    /* a convenience */
  }
}

export function toggle(want) {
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
  if (!el || !pl.e || pl.e.live) return;
  seekTo(el.currentTime + sec);
}
export function seekTo(sec) {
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
  sleepTimer = setTimeout(() => {
    clearInterval(sleepTick);
    let i = 0;
    fade = setInterval(() => {
      i += 1;
      if (el) el.volume = Math.max(0, 1 - i / 10);
      if (i >= 10) {
        el?.pause();
        cancelSleep();
      }
    }, 400);
  }, v * 60000);
}

export function playNext() {
  const n = pl.next;
  if (!n) return false;
  return play(n, { next: true });
}

/** Stop and clear the player (the place is kept). */
export function stop(keepPlace = true) {
  if (keepPlace) savePlace();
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
