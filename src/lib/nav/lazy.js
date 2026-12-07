// Tempo «Seiten später laden» (Noah 19.10.2026, idea #1045): a page's code is loaded the first time it opens,
// not at the start. The app file stays small (the offline store keeps files up to 6 MiB each, vite.config.js),
// and the start reads less. The service worker still stores every part at install, so all pages open offline.
//
// A new page: add it to PAGES in App.svelte as `Name: () => import('./pages/Name.svelte')` and show it with
// <LazyPage load={PAGES.Name} />. Only Heute (Home) is loaded at the start.

import { held } from '../holdreload.js';
import { freshReload } from '../freshreload.js';
import { lang, loadDe } from '../i18n.svelte.js';

const done = new Map(); // loader → component, once loaded
const RELOAD_KEY = 'lazy.reloadedAt';

/** The component of a loader once it is loaded (else null), so a second visit draws at once. */
export const loadedOf = (load) => done.get(load) ?? null;

/**
 * Loads a page. After a new version went live, an open app may ask for a part whose old name is gone:
 * then the page loads fresh once (freshreload.js: old offline copy removed, data stays; at most once a minute, so it can never loop).
 * 30.10.2026 (Noah: «Touren» failed with a missing part): a plain reload() was answered by the old offline copy again.
 */
export async function loadPage(load, { reload = () => freshReload(), store = globalThis.sessionStorage, now = Date.now() } = {}) {
  if (done.has(load)) return done.get(load);
  try {
    // «Grösse» (06.12.2026): the German texts of every other page are there before the page's code runs (it may build texts while it loads)
    if (lang.v === 'de') await loadDe();
    const m = await load();
    done.set(load, m.default);
    return m.default;
  } catch (err) {
    let last = 0;
    try {
      last = Number(store?.getItem(RELOAD_KEY)) || 0;
    } catch {
      /* private mode */
    }
    // never in the middle of a recorded ride (holdreload.js): then the error page shows, the ride goes on
    if (now - last > 60_000 && !held()) {
      try {
        store?.setItem(RELOAD_KEY, String(now));
      } catch {
        /* private mode */
      }
      reload();
      return new Promise(() => {}); // the page reloads; nothing to draw meanwhile
    }
    throw err; // the error page shows (App.svelte svelte:boundary)
  }
}

/** Tempo (29.11.2026): the quiet loading starts this long after the app started, not at once (App.svelte). */
export const WARM_UP_MS = 12_000;

/** Loads pages in the background when the browser is idle, so a later first visit is instant too. */
export function warmUp(loaders, idle = globalThis.requestIdleCallback ?? ((f) => setTimeout(f, 1500))) {
  const list = [...loaders];
  const next = () => {
    const load = list.shift();
    if (!load) return;
    loadPage(load, { reload: () => {} })
      .catch(() => {})
      .finally(() => idle(next));
  };
  idle(next);
}
