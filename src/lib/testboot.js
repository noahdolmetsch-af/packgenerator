/**
 * «Testkopie» (testmodus.js): the first thing the app loads (main.js imports this file before everything else).
 * Only when the address carries «?test» (or the tab already is a test copy) it changes the browser for this page:
 * localStorage, fetch, window.open, navigation and push now keep away from the real data and the server.
 * Otherwise it does nothing at all.
 */
import { TEST_MODE, TEST_PREFIX, BLOCK_EVENT, prefixStorage, copyStart, guardFetch, isServerUrl, urlOf } from './testmodus.js';

if (TEST_MODE) {
  const say = (url) => {
    try {
      window.dispatchEvent(new CustomEvent(BLOCK_EVENT, { detail: { url: String(url ?? '') } }));
    } catch {
      /* no line, the block stays */
    }
  };
  // 1. own keys: the language comes along once, nothing else (no key of Strava, Google, Fitbit, sync, push)
  try {
    const real = window.localStorage;
    copyStart(real);
    const mine = prefixStorage(real, TEST_PREFIX);
    Object.defineProperty(window, 'localStorage', { configurable: true, get: () => mine });
  } catch {
    /* a browser that does not allow it: the test copy still has its own database */
  }
  // 2. no request to the server
  // (the app asks for the lake, the weather or the news by itself; that stays silent, the app knows «no network»)
  window.fetch = guardFetch(window.fetch.bind(window), { base: location.href });
  // 3. no login or link that leaves for the server (a tap of the person: the bar says so)
  const open = window.open?.bind(window);
  if (open) window.open = (url, ...rest) => (isServerUrl(urlOf(url ?? ''), location.href) ? (say(url), null) : open(url, ...rest));
  try {
    window.navigation?.addEventListener('navigate', (e) => {
      if (e.cancelable && isServerUrl(e.destination?.url ?? '', location.href)) {
        e.preventDefault();
        say(e.destination.url);
      }
    });
  } catch {
    /* an older browser: fetch and window.open are guarded anyway */
  }
  // 4. no push: the browser's subscription belongs to the real app (same address), the test copy neither reads nor changes it
  try {
    if (typeof PushManager !== 'undefined') {
      PushManager.prototype.getSubscription = () => Promise.resolve(null);
      PushManager.prototype.subscribe = () => Promise.reject(new DOMException('Test copy', 'NotAllowedError'));
    }
  } catch {
    /* no push in this browser */
  }
  document.documentElement.dataset.testkopie = '1';
}
