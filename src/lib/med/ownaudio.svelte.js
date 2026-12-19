/**
 * The player of «Eigene Audios» (Noah 05.12.2026 «4a», docs/decisions/meditation-audio.md).
 * One audio element for the whole app, not tied to a page: it keeps playing when the user leaves the meditation
 * page, and with the screen locked (a playing media element keeps the page alive; the lock screen shows the name
 * with Pause and Weiter through the Media Session). It is not repeated: a file shorter than the time is followed
 * by silence until the end gong (answer «3a»). The session pause also pauses the audio; the end of the session
 * fades it out (the end gong rings over it).
 * Starts only from a tap (the browser's rule): the caller has the file ready before the tap.
 */
export const own = $state({ on: false, paused: false, title: '', session: false, failed: false });

let el = null;
let url = null;
let handlers = null;
let fadeTimer = null;

function setSession(title) {
  try {
    const ms = globalThis.navigator?.mediaSession;
    if (!ms) return;
    if (globalThis.MediaMetadata) ms.metadata = new globalThis.MediaMetadata({ title: title || 'Audio', artist: 'Pack Generator' });
    ms.setActionHandler('play', () => (handlers?.toggle ? handlers.toggle() : resumeOwn()));
    ms.setActionHandler('pause', () => (handlers?.toggle ? handlers.toggle() : pauseOwn()));
    ms.setActionHandler('stop', () => stopOwn(0));
  } catch {
    /* no lock-screen controls */
  }
}
function clearSession() {
  try {
    const ms = globalThis.navigator?.mediaSession;
    if (!ms) return;
    ms.metadata = null;
    for (const a of ['play', 'pause', 'stop']) ms.setActionHandler(a, null);
  } catch {
    /* nothing to clear */
  }
}

function cleanup() {
  clearTimeout(fadeTimer);
  fadeTimer = null;
  if (el) {
    try {
      el.pause();
      el.removeAttribute('src');
      el.load();
    } catch {
      /* gone */
    }
    el = null;
  }
  if (url) {
    URL.revokeObjectURL(url);
    url = null;
  }
  own.on = false;
  own.paused = false;
  own.session = false;
  own.title = '';
  handlers = null;
  clearSession();
}

/**
 * Play a file now (call it from a tap). opts: { title, session, toggle } — toggle: what the lock screen's
 * Pause/Weiter does (a running session passes its pause, so the timer stops with the audio).
 * Returns true when it started.
 */
export function startOwn(blob, { title = '', session = false, toggle = null } = {}) {
  cleanup();
  globalThis.dispatchEvent?.(new Event('pg:own-audio')); // a podcast of «Hören» steps aside
  if (!blob || typeof Audio === 'undefined') return false;
  try {
    url = URL.createObjectURL(blob);
    el = new Audio(url);
    el.preload = 'auto';
    own.failed = false;
    handlers = { toggle };
    el.addEventListener('ended', () => cleanup());
    el.addEventListener('error', () => {
      own.failed = true;
      cleanup();
    });
    const p = el.play();
    if (p && typeof p.catch === 'function') p.catch(() => {
      own.failed = true;
      cleanup();
    });
    own.on = true;
    own.paused = false;
    own.session = session;
    own.title = title;
    setSession(title);
    return true;
  } catch {
    cleanup();
    own.failed = true;
    return false;
  }
}

export function pauseOwn() {
  if (!el || own.paused) return;
  try {
    el.pause();
    own.paused = true;
    if (globalThis.navigator?.mediaSession) globalThis.navigator.mediaSession.playbackState = 'paused';
  } catch {
    /* gone */
  }
}
export function resumeOwn() {
  if (!el || !own.paused) return;
  try {
    el.play()?.catch?.(() => {});
    own.paused = false;
    if (globalThis.navigator?.mediaSession) globalThis.navigator.mediaSession.playbackState = 'playing';
  } catch {
    /* gone */
  }
}

/** Stop; with fadeMs the sound goes down softly first (the end gong of a session rings over it). */
export function stopOwn(fadeMs = 0) {
  if (!el) return cleanup();
  if (!(fadeMs > 0) || own.paused) return cleanup();
  const e = el;
  const steps = 12;
  let i = 0;
  clearTimeout(fadeTimer);
  const tick = () => {
    i += 1;
    try {
      e.volume = Math.max(0, 1 - i / steps);
    } catch {
      /* gone */
    }
    if (i >= steps || e !== el) {
      if (e === el) cleanup();
      return;
    }
    fadeTimer = setTimeout(tick, fadeMs / steps);
  };
  tick();
}

/** The session is over or stopped: the audio of a session goes (one that was only played stays). */
export function endSessionAudio() {
  if (own.on && own.session) stopOwn(2000);
}
/** The session pauses or goes on: the audio of a session does the same. */
export function pauseSessionAudio(paused) {
  if (!own.on || !own.session) return;
  if (paused) pauseOwn();
  else resumeOwn();
}
