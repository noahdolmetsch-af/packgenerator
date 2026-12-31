// Updates kommen auch aufs offene Handy (20.10.2026): Noah's Samsung stayed on 0.157 while 0.163 was live.
// The browser looks for a new service worker only when a page is loaded anew. An installed app that
// stays open in the background (Android keeps it for days) is only brought back, never loaded anew,
// so it never asked. And when a new worker took over anyway, the open page kept running the old code.
// Now:
// - when the app comes back to the screen, and every hour while it is open, it asks for a new version;
// - 27.11.2026 (Noah: «die App lädt von alleine immer wieder neu», mitten in der Arbeit): a new version waits
//   quietly (vite.config.js: no skipWaiting). It is switched on and the page loads anew ONLY while the app is in the
//   background (screen off, other app, other tab), so the person never sees it. A visible page is never reloaded.
// - 30.11.2026 (Noah: «die app lädt für den nutzer sichtbar immer wieder neu»; with a new version every 15 minutes on a day with many
//   merges, every short trip to another app or tab loaded the app anew, and it came back with its windows closed): the background
//   switch waits QUIET_MS (2 minutes) after the app went out of sight, and is dropped when the person comes back before that.
//   A short look at the chat and back never loads anything; the version comes at the next longer break or the next start.
//   And the service worker itself only takes over when no window of the app is in sight (public/update-sw.js): a hidden second tab
//   or the installed app used to switch the worker on under a visible one, whose old code then missed its parts and loaded fresh.
// - 29.12.2026 (Noah: «neuste Versionen sollen immer automatisch geladen werden»; Ich › Hilfe › Version said «the new version is loading …»
//   and nothing happened): the quiet rule above is kept for a page in use, but a new version no longer waits for ever. It is switched on
//   (message SKIP_WAITING with `now: true`, the worker then only checks that no OTHER window is in sight) at three moments in which the person
//   has not started to work yet: (1) on a start with a stored new version waiting, (2) when the app comes back after a break of the quiet
//   time or longer (a phone freezes the 2-minute timer of a hidden page, so the version never switched on), as soon as the version is stored
//   and while nothing has been tapped, (3) when the person looks at the version row in Ich and asks for it (loadNewVersionNow). A page in use is
//   still never reloaded.
// - 31.12.2026 (Noah: the phone still ran 0.1988 while 0.2034 was online; "Updates auf dem Handy automatisch laden, wie auf dem Computer"):
//   the three moments above were too narrow for a phone. The new version was only asked for when the person came back, and it needs
//   seconds to be stored; the person had tapped by then, so the «moment» was over and nothing was ever switched on. Now the new version is
//   asked for and stored WHILE THE APP RESTS (as soon as it goes out of sight, the browser keeps storing it without the page), so on the way
//   back it is already there and is switched on at once, before the first tap. On a start the watcher also waits for a version that is
//   still being stored (up to MOMENT_MS) instead of looking once. A page in use is still never reloaded.
// - never while a ride is recorded (holdreload.js): then after the ride, when the app goes to the background.
// - when the new version still has not arrived 15 minutes after it went online, a bar says so (behind.js).
// 27.10.2026 (Noah «1-5 a»): the bar comes after 2 minutes; and 30 seconds after a start the app loads itself
// fresh once when a newer version is online but has not arrived (autofresh.js).

import { warnIfBehind, verifyFresh } from './behind.js';
import { held as heldNow } from './holdreload.js';
import { autoFresh, AFTER } from './autofresh.js';
import { cleanFreshMarker } from './freshreload.js';

const HOUR = 60 * 60 * 1000;
/** How long the app must be out of sight before a stored new version is switched on (tests: window.__PG_QUIET_MS__ = 0). */
export const QUIET_MS = 2 * 60 * 1000;
/** How long after a start or a return nothing may have been tapped for a new version to be switched on at once. */
export const MOMENT_MS = 20 * 1000;
/** Marker on the window: a new worker taking over is wanted now and loads the page anew even though it is in sight. */
const WANTED = '__pgLoadNow';

/**
 * Starts the watcher. `w` is the window (tests pass a fake one).
 * Returns { check, reloadPending } for the tests.
 */
export function watchUpdates(w = globalThis, { every = HOUR, behind = warnIfBehind, held = heldNow, fresh = autoFresh, verify = verifyFresh } = {}) {
  // true when this start came from «load fresh» (the button, the error page or autofresh.js)
  const triedFresh = cleanFreshMarker(w);
  const sw = w.navigator?.serviceWorker;
  if (!sw) return null;
  const d = w.document;
  let hadController = !!sw.controller;
  let pending = false;
  let last = 0;
  // the «moment» after a start or a return: nothing tapped yet, so a new version may be switched on at once (29.12.2026)
  const nap = (ms) => new Promise((r) => (w.setTimeout ? w.setTimeout(r, ms) : setTimeout(r, ms)));
  let moment = { at: Date.now(), touched: false };
  const inMoment = () => !!moment && !moment.touched && Date.now() - moment.at < MOMENT_MS && d.visibilityState === 'visible' && !held();
  for (const name of ['pointerdown', 'keydown', 'touchstart']) d.addEventListener?.(name, () => moment && (moment.touched = true), true);

  const check = async () => {
    last = Date.now();
    try {
      const reg = await sw.getRegistration();
      await reg?.update();
    } catch {
      /* offline or no worker: next time */
    }
    try {
      // a new version that is stored and waits for the background is no «stuck» case: no bar (behind.js)
      const reg = await sw.getRegistration();
      if (!reg?.waiting) await behind(w);
    } catch {
      /* next time */
    }
  };
  const check2 = async () => {
    const reg = await sw.getRegistration().catch(() => null);
    if (!reg?.waiting) await behind(w);
  };
  const reloadNow = () => {
    pending = false;
    w.location.reload();
  };
  const reloadWhenSafe = () => {
    // a ride is being recorded (holdreload.js): the new version waits until it has stopped
    // a visible page is never reloaded (27.11.2026): it waits until the app goes to the background
    if (held() || d.visibilityState !== 'hidden') return void (pending = true);
    reloadNow();
  };
  /** In the background: switch a waiting new version on (its taking over then loads the page anew, unseen). */
  const applyWaiting = async () => {
    try {
      const reg = await sw.getRegistration();
      if (!reg?.waiting || held()) return false;
      // tests (window.__PG_QUIET_MS__ set): a test browser is always «in sight» for the worker, so the test says the page is not (public/update-sw.js)
      reg.waiting.postMessage(w.__PG_QUIET_MS__ === undefined ? { type: 'SKIP_WAITING' } : { type: 'SKIP_WAITING', unseen: true });
      return true;
    } catch {
      return false;
    }
  };

  /** Switches a waiting new version on although the page is in sight; the worker still refuses when ANOTHER window is in sight. */
  const applyNow = async () => {
    try {
      const reg = await sw.getRegistration();
      // asked again after the await: a tap in between ends the moment (31.12.2026)
      if (!reg?.waiting || held() || !inMoment()) return false;
      w[WANTED] = true;
      reg.waiting.postMessage({ type: 'SKIP_WAITING', now: true });
      return true;
    } catch {
      return false;
    }
  };
  /** In the moment (and only then): switch the new version on as soon as it is stored; `wait` lets it still be on its way. */
  const settle = async (wait) => {
    for (let i = 0; i < 40 && inMoment(); i++) {
      if (await applyNow()) return true;
      if (!wait) return false;
      await nap(500);
    }
    return false;
  };

  sw.addEventListener('controllerchange', () => {
    // the very first worker taking over (first visit) is no update: nothing to reload
    if (!hadController) return void (hadController = true);
    // asked for by the person or at a moment of rest (29.12.2026): loads at once, a page in use never gets here
    if (w[WANTED] && !held()) return reloadNow();
    reloadWhenSafe();
  });
  let quiet = 0; // the timer of the quiet moment
  let hiddenAt = 0; // when the app went out of sight (a hidden page's timer may be frozen, so the break is measured by the clock)
  const dropQuiet = () => {
    if (quiet) w.clearTimeout?.(quiet);
    quiet = 0;
  };
  d.addEventListener('visibilitychange', () => {
    dropQuiet();
    if (d.visibilityState === 'hidden') {
      hiddenAt = Date.now();
      moment = null; // the moment of the start or of the last return is over once the app leaves the screen
      // 31.12.2026: the app rests now, so the browser can store a new version without the person waiting for it (at most once a minute)
      if (Date.now() - last > 60_000) check().catch(() => {});
      if (pending && !held()) return reloadNow();
      // the app is out of sight for a while: the quiet moment for a new version (stored and waiting, or online but not yet arrived).
      // A short trip to another app and back (the person comes back before the timer runs out) loads nothing.
      const wait = Number(w.__PG_QUIET_MS__ ?? QUIET_MS);
      quiet = w.setTimeout(() => {
        quiet = 0;
        if (d.visibilityState !== 'hidden') return;
        applyWaiting().then((started) => started || fresh(w)).catch(() => {});
      }, wait);
      return;
    }
    // back after a break of the quiet time or longer: a stored new version is switched on now, before anything is tapped (29.12.2026)
    const away = hiddenAt ? Date.now() - hiddenAt : 0;
    const broke = !!hiddenAt && away >= Number(w.__PG_QUIET_MS__ ?? QUIET_MS);
    hiddenAt = 0;
    if (broke) {
      moment = { at: Date.now(), touched: false };
      // not «check, then settle»: a slow check must not eat the moment; a version stored while the app rested is switched on at once
      settle(true).catch(() => {});
      check().catch(() => {});
      return;
    }
    if (Date.now() - last > 60_000) check();
  });
  // on a start: a new version that is already stored and waits is switched on at once (nothing is on the screen to lose yet)
  // 31.12.2026: one that is still on its way (the browser looks for a new worker on a start and needs seconds to store it) is waited for, as long as nothing is tapped
  settle(true).catch(() => {});
  w.setInterval(() => d.visibilityState === 'visible' && check(), every);
  // on start too (the browser itself looks for a new worker on a start; this only asks for the version):
  // 27.11.2026: a newer version that has not arrived after 30 seconds no longer loads the page by itself (autofresh.js
  // waits for the background); only the bar may come, when nothing is waiting
  // 07.11.2026: a start that came from «load fresh» checks after 5 seconds that the newest version really arrived;
  // if not, the bar says so honestly (behind.js verifyFresh) instead of the button looking as if nothing happened
  w.setTimeout?.(
    () => (triedFresh ? verify(w).then((late) => late || check2()) : check2()).catch(() => {}),
    triedFresh ? 5000 : AFTER,
  );
  return { check, reloadPending: () => pending };
}

/**
 * The person asks for the newest version and looks at it («Ich › Hilfe › Version», 29.12.2026): fetch it, switch it on as soon as it is
 * stored and load the page anew. When that does not happen (the worker refuses, nothing arrives), the page loads fresh from the internet
 * once per version (autofresh.js). Returns true when it started loading, false when it did not work (the row then says what to do),
 * null when it did nothing on purpose (a ride is recorded; tests set window.__PG_NO_AUTOLOAD__).
 * `fresh`, `held` and `sleep` are for the tests.
 */
export async function loadNewVersionNow(w = globalThis, { wait = 25_000, step = 500, fresh = autoFresh, held = heldNow, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  if (held() || w.__PG_NO_AUTOLOAD__) return null;
  const sw = w.navigator?.serviceWorker;
  if (!sw) return fresh(w, { visible: true });
  try {
    w[WANTED] = true;
    const first = await sw.getRegistration();
    await first?.update();
    // no worker at all (a browser without one, or it was removed): nothing will be stored, load fresh from the internet right away
    for (let i = 0; first && i < Math.ceil(wait / step); i++) {
      const reg = await sw.getRegistration();
      if (reg?.waiting) {
        reg.waiting.postMessage({ type: 'SKIP_WAITING', now: true });
        await sleep(8000); // a page that really loads anew is gone before this ends
        break;
      }
      await sleep(step);
    }
  } catch {
    /* fresh load below */
  }
  w[WANTED] = false;
  return held() ? null : fresh(w, { visible: true });
}
