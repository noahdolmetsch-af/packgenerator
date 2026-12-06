/**
 * «Position merken» (thread «Navigation ohne Sackgassen», Noah 23.11.2026 «ja», point 5): after «Zurück» you are at the same place on the
 * page you left, not at the top. Before, the app jumped to the top on every change of address, also back to a long list.
 *   - While a page is shown, its scroll position is kept per address (this tab only: sessionStorage, 60 addresses).
 *   - A step forward (a link) opens at the top, as before. A step back or forward in the history (the entry was shown before and
 *     carries the mark `pgv` in its history state) goes back to the kept position once the page has built up to the height it had
 *     (pages load later and Heute draws its blocks one after the other; it holds the place meanwhile, waits up to 3 s and gives up
 *     the moment you scroll yourself). A page that rewrites its own address (history.replaceState with another state) keeps the mark.
 * `remember` is pure and tested in tests/scrollmem.test.js; the rest touches the window and is tested in tests/e2e/zurueck-position.spec.js.
 */
import { trackUi, forgetUi, restoreUi } from './uimem.js';

const KEY = 'pg.scrollmem';
const HKEY = 'pg.scrollmem.h'; // the height of the page when the position was kept: a restore waits until the page is that long again
const MAX = 60;
/** The longest a restore waits for a page that builds up in steps (Heute draws its blocks one after the other, about a second). */
const WAIT_MS = 3000;
/** A page of unknown old height counts as finished when it has not changed its height for this long. */
const STABLE_MS = 600;
/** The same for a page whose old height is known but not reached again (it may really have become shorter): waits longer, Heute has gaps of over 600 ms. */
const STABLE_SHORT_MS = 1500;

/** The kept positions with one more: newest last, at most `max` addresses, a position of 0 is dropped. Pure. */
export function remember(mem, key, y, max = MAX) {
  const out = { ...mem };
  delete out[key];
  if (y > 0) out[key] = Math.round(y);
  const keys = Object.keys(out);
  for (const k of keys.slice(0, Math.max(0, keys.length - max))) delete out[k];
  return out;
}

const read = (key = KEY) => {
  try {
    const v = JSON.parse(sessionStorage.getItem(key) ?? '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
};
let mem = read();
let hmem = read(HKEY);
const write = () => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(mem));
    sessionStorage.setItem(HKEY, JSON.stringify(hmem));
  } catch {
    /* private window: the positions last until the page is closed */
  }
};

/**
 * The key of an address. The app opened from the icon has NO hash (start_url is the bare address): that is Heute, the same page as
 * «#/». An empty key counted as «nothing to keep», so the page shown at the start never remembered its place (Back to Heute after a
 * step forward opened at the top: 01.12.2026, found on the live app).
 */
export const keyOf = (hash) => hash || '#/';

/**
 * The links «‹ Back to …» and the steps of the path line lead one step UP. They are ordinary links (a new entry of the history), so the
 * page they open started at the top, not where the person had been (06.12.2026, Noah: «mit dem Zurück soll der Nutzer immer an derselben
 * Stelle landen … momentan oft nur auf der Seite, aber zuoberst»). A click on such a link is noted; the page that opens within a moment
 * is put back to its kept place like after a step back. Pure: tests/scrollmem.test.js.
 */
export const UP_MS = 1500;
export const upValid = (at, now) => at > 0 && now - at >= 0 && now - at < UP_MS;
let upAt = 0;

let current = null; // the address whose position is being kept now (null: not now, e.g. while a position is restored)
let raf = 0;
let cancelRestore = null;
const restoring = () => !!cancelRestore;

/**
 * The page got shorter and the browser moved the position up with it: that is no place the person chose. It happens when the page below
 * is already being replaced while the address changes (a sub page of the same page: Ich › Was ist neu), so the position kept at the
 * moment of leaving was the clamped one (900 became 765; found 06.12.2026 with the path line). Pure: tests/scrollmem.test.js.
 */
export const clampedByShrink = ({ lastSh, lastY, sh, y }) => lastSh > 0 && sh < lastSh - 4 && y < lastY;
let lastSh = 0;
let lastY = 0;
const setCurrent = (h) => {
  current = h;
  lastSh = 0;
  lastY = 0;
};

function keep() {
  raf = 0;
  if (!current) return;
  const y = window.scrollY;
  const sh = document.documentElement.scrollHeight;
  if (clampedByShrink({ lastSh, lastY, sh, y })) return;
  lastSh = sh;
  lastY = y;
  mem = remember(mem, current, y);
  hmem = remember(hmem, current, sh);
}

/**
 * One look at a page that is being put back to its kept place. Pure (tests/scrollmem.test.js).
 *   y: the kept position, h: the page height then (0: unknown), sh: the page height now, vh: the window height,
 *   stable: how long the height has not changed (ms), elapsed: how long the restore has been waiting (ms).
 * Returns { go, done }: go = scroll to y now (the page can hold it), done = the page has built up (or the wait is over): stop.
 * Why not «as soon as the page is long enough»: Heute builds in steps (844 px, then 3500, then 6100); at the first step 1500 px
 * is «possible», the blocks that come later land ABOVE the viewport and the browser's scroll anchoring pushed the person to a
 * different place (30.11.2026, Noah: «springt nicht genau an die gleiche stelle»). Now it waits until the old height is back,
 * and holds the position meanwhile.
 */
export function restoreStep({ y, h = 0, sh, vh, stable, elapsed }) {
  const go = sh >= y + vh;
  const rebuilt = h > 0 && sh >= h - 4; // as tall as when the person left
  const calm = stable >= (h > 0 ? STABLE_SHORT_MS : STABLE_MS);
  return { go, done: (go && rebuilt && stable >= 120) || (go && calm) || elapsed >= WAIT_MS || (!go && calm && elapsed >= 1000) };
}

/** 27.11.2026 (Noah: the app loads anew by itself, or the phone throws it out of memory): a start that came from a reload or a restored tab. Pure. */
export const restartOf = (type) => type === 'reload' || type === 'back_forward';

/**
 * Many pages rewrite their own address with replaceState(null, …) (a filter, a tab, a cleaned link). That drops the mark `pgv`
 * of the entry, and a later step back to it then opened at the top. The entry was shown before, so the mark stays.
 */
let replaceGuarded = false;
function guardReplaceState() {
  if (replaceGuarded || typeof history === 'undefined') return;
  replaceGuarded = true;
  const original = history.replaceState.bind(history);
  history.replaceState = (state, ...rest) => {
    try {
      if (history.state?.pgv && !(state && state.pgv) && (state == null || typeof state === 'object')) state = { ...(state ?? {}), pgv: 1 };
    } catch {
      /* the state stays as it was given */
    }
    return original(state, ...rest);
  };
}

/** Start keeping the position of the page shown (call once). Returns a function that stops it. */
export function trackScroll() {
  guardReplaceState();
  const stopUi = trackUi();
  const onScroll = () => {
    if (current && !raf) raf = requestAnimationFrame(keep);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  // a click on a link that leads one step up (path line, «‹ Back to …»): the page it opens keeps its place
  const onUp = (e) => {
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target?.closest?.('a[href]');
    if (!a) return;
    if (a.closest('[data-pfadzeile], [data-crumb-back]')) upAt = Date.now();
    // a place of the bottom bar or the sidebar (Noah 06.12.2026 «1b»): it comes back at the place where it was left; a second tap
    // on the place that is open goes to the top
    else if (a.matches('a[data-place], li[data-place] > a.pa')) {
      if (!a.hasAttribute('aria-current')) upAt = Date.now();
      else if (a.getAttribute('href') === location.hash) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  document.addEventListener('click', onUp, true);
  window.addEventListener('pagehide', write);
  // a phone often takes a hidden app out of memory without a pagehide: write the position when the app goes out of sight
  const onHide = () => {
    if (document.visibilityState !== 'hidden') return;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    keep();
    write();
  };
  document.addEventListener('visibilitychange', onHide);
  return () => {
    window.removeEventListener('scroll', onScroll);
    document.removeEventListener('click', onUp, true);
    stopUi();
    window.removeEventListener('pagehide', write);
    document.removeEventListener('visibilitychange', onHide);
  };
}

/** The address is about to change: keep the position of the page that goes. */
export function leavePage() {
  if (cancelRestore) cancelRestore();
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  keep();
  write();
  current = null;
}

/** Mark the entry of the history that shows this page, so a later step back to it restores the position. */
const mark = () => {
  try {
    if (!history.state?.pgv) history.replaceState({ ...(history.state ?? {}), pgv: 1 }, '', location.href);
  } catch {
    /* no history: nothing to restore */
  }
};

/**
 * A page opened. back: the entry was shown before (a step in the history). Forward: to the top. Back: to the kept position.
 * hash: the address shown (the key). Returns nothing.
 */
export function arrivePage(hash, back) {
  hash = keyOf(hash);
  back = back || upValid(upAt, Date.now());
  upAt = 0;
  if (back) restoreUi(hash, restoring);
  else forgetUi(hash);
  const y = back ? mem[hash] ?? 0 : 0;
  const h = back ? hmem[hash] ?? 0 : 0;
  mark();
  if (!(y > 0)) {
    window.scrollTo(0, 0);
    setCurrent(hash);
    return;
  }
  current = null; // while the page is still short, the browser clamps the position: do not keep that
  const root = document.documentElement;
  let done = false;
  const stop = () => {
    done = true;
    cancelRestore = null;
    root.style.removeProperty('overflow-anchor');
    window.removeEventListener('wheel', stop);
    window.removeEventListener('touchstart', stop);
    window.removeEventListener('keydown', stop);
  };
  cancelRestore = stop;
  window.addEventListener('wheel', stop, { passive: true, once: true });
  window.addEventListener('touchstart', stop, { passive: true, once: true });
  window.addEventListener('keydown', stop, { once: true });
  // While the page builds up, the browser must not move the position by itself (scroll anchoring), and it is put back every frame.
  root.style.setProperty('overflow-anchor', 'none');
  const start = performance.now();
  let lastH = -1;
  let changedAt = start;
  const step = () => {
    if (done) {
      setCurrent(hash); // the person scrolled by hand: keep from now on
      return;
    }
    const now = performance.now();
    const sh = root.scrollHeight;
    if (sh !== lastH) {
      lastH = sh;
      changedAt = now;
    }
    const r = restoreStep({ y, h, sh, vh: window.innerHeight, stable: now - changedAt, elapsed: now - start });
    if (r.go && Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
    if (r.done) {
      stop();
      setCurrent(hash);
      return;
    }
    requestAnimationFrame(step);
  };
  window.scrollTo(0, 0);
  requestAnimationFrame(step);
}

/**
 * The first page of the visit: mark its entry and start keeping. After a reload (a new version, a phone that took the app out of
 * memory) the page goes back to its kept position, waiting for the page to be long enough (pages load later; the browser's own
 * restoring comes too early and is clamped). A new start from the icon opens at the top, as before.
 */
export function startPage(hash, type = globalThis.performance?.getEntriesByType?.('navigation')?.[0]?.type) {
  hash = keyOf(hash);
  if (restartOf(type) && mem[hash] > 0) return arrivePage(hash, true);
  mark();
  setCurrent(hash);
}

/** For the tests: forget everything. */
export function resetScrollMemory() {
  mem = {};
  hmem = {};
  current = null;
  try {
    sessionStorage.removeItem(KEY);
    sessionStorage.removeItem(HKEY);
  } catch {
    /* nothing to forget */
  }
}
