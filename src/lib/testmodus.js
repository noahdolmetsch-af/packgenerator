/**
 * «Testkopie» (Noah 29.11.2026 «a»: «eine Adresse …/packgenerator/?test mit eigener, getrennter Datenbank und
 * Beispieldaten. Server, Strava und Fitbit sind dort aus, und mit Zurücksetzen fängst du neu an»).
 *
 * The same app, opened as …/packgenerator/?test, is a play copy:
 * - its own database (TEST_DB) and its own snapshot database, so your real data is never read or written;
 * - its own localStorage keys (prefix «test:»), so no key of Strava, Google, Fitbit, the sync or the push is seen;
 * - every request to the server (api/) is refused, also a login that would leave the page;
 * - made-up data on the first start (testdaten.js); «Zurücksetzen» (TestBar.svelte) starts again.
 * Only this file decides what the test copy is; the pieces that act are testboot.js (runs first, patches the
 * browser) and the three places that need a name or a switch (db.js, snapshots.js, folderBackup.js).
 * Pure functions, tested in tests/testmodus.test.js.
 */

/** The database of the test copy (the real one is «pack-generator»). */
export const TEST_DB = 'pack-generator-test';
/** The copies before an update, in their own database too. */
export const TEST_SNAP_DB = 'pack-generator-snapshots-test';
/** localStorage keys of the test copy start with this. */
export const TEST_PREFIX = 'test:';
/** The tab remembers that it is a test copy, also when a page change drops «?test» from the address. */
export const TEST_FLAG = 'pg.testkopie';
/** The server of the app (api/). Nothing the test copy does may reach it. */
export const API_HOST = 'packgen-three.vercel.app';
/** Keys copied once from the real app, harmless and wanted: the language. */
export const COPY_KEYS = ['lang'];
/** The window event «a request to the server was refused» (TestBar shows a line). */
export const BLOCK_EVENT = 'testkopie-blocked';

/** Does this address part (location.search) ask for the test copy? «?test», «?test=1», «&test». */
export const isTestSearch = (search = '') => /(^|[?&])test(=(1|true|ja))?(&|$)/.test(String(search));

/** Is this tab a test copy: «?test» in the address, or the flag a start with «?test» left in this tab. */
export function detectTest(loc = globalThis.location, store = globalThis.sessionStorage) {
  try {
    if (loc && isTestSearch(loc.search)) {
      try { store?.setItem(TEST_FLAG, '1'); } catch { /* private window: «?test» alone then */ }
      return true;
    }
    return store?.getItem(TEST_FLAG) === '1';
  } catch {
    return !!loc && isTestSearch(loc.search);
  }
}

/** Leave the test copy for good in this tab (the flag goes; the address without «?test» is the real app). */
export function forgetTestFlag(store = globalThis.sessionStorage) {
  try { store?.removeItem(TEST_FLAG); } catch { /* nothing to forget */ }
}

export const TEST_MODE = typeof window !== 'undefined' && detectTest();

/**
 * A view of a Storage whose keys all start with `prefix`: reads, writes and lists see only those, so the
 * test copy and the real app never see each other's keys. Works like localStorage (also obj.key and obj.key = v).
 */
export function prefixStorage(real, prefix = TEST_PREFIX) {
  const mine = () => {
    const out = [];
    for (let i = 0; i < real.length; i++) {
      const k = real.key(i);
      if (k != null && k.startsWith(prefix)) out.push(k.slice(prefix.length));
    }
    return out;
  };
  const api = {
    getItem: (k) => real.getItem(prefix + k),
    setItem: (k, v) => real.setItem(prefix + k, v),
    removeItem: (k) => real.removeItem(prefix + k),
    clear: () => mine().forEach((k) => real.removeItem(prefix + k)),
    key: (i) => mine()[i] ?? null,
  };
  return new Proxy(api, {
    get(target, p) {
      if (p === 'length') return mine().length;
      if (p in target) return target[p];
      return typeof p === 'string' ? real.getItem(prefix + p) ?? undefined : undefined;
    },
    set(target, p, v) {
      if (typeof p === 'string') real.setItem(prefix + p, String(v));
      return true;
    },
    deleteProperty(target, p) {
      if (typeof p === 'string') real.removeItem(prefix + p);
      return true;
    },
    has: (target, p) => p in target || (typeof p === 'string' && real.getItem(prefix + p) !== null),
    ownKeys: () => mine(),
    getOwnPropertyDescriptor: (target, p) => (typeof p === 'string' && real.getItem(prefix + p) !== null ? { value: real.getItem(prefix + p), writable: true, enumerable: true, configurable: true } : undefined),
  });
}

/** Take every test key out of a Storage (used by «Zurücksetzen»). */
export function clearTestKeys(real, prefix = TEST_PREFIX) {
  const gone = [];
  for (let i = 0; i < real.length; i++) {
    const k = real.key(i);
    if (k != null && k.startsWith(prefix)) gone.push(k);
  }
  gone.forEach((k) => real.removeItem(k));
  return gone.length;
}

/** Copy the harmless keys (the language) from the real storage into the test keys, only where the test has none yet. */
export function copyStart(real, keys = COPY_KEYS, prefix = TEST_PREFIX) {
  for (const k of keys) {
    const v = real.getItem(k);
    if (v != null && real.getItem(prefix + k) == null) real.setItem(prefix + k, v);
  }
}

/** The address of an input of fetch(): a string, a URL or a Request. */
export const urlOf = (input) => (typeof input === 'string' ? input : input?.href ?? input?.url ?? '');

/**
 * Does this address lead to the app's server? The server host, or «/api/…» of the same page (a Vercel preview serves api/ itself).
 * Relative addresses are read against `base`.
 */
export function isServerUrl(url, base = 'https://example.invalid/') {
  try {
    const u = new URL(String(url), base);
    if (u.hostname === API_HOST) return true;
    return u.origin === new URL(base).origin && /^\/api\//.test(u.pathname);
  } catch {
    return false;
  }
}

/** A fetch that refuses the server like a missing network (the app knows that case) and calls onBlock. */
export function guardFetch(real, { base = globalThis.location?.href, onBlock = () => {} } = {}) {
  return function guarded(input, init) {
    if (isServerUrl(urlOf(input), base)) {
      onBlock(urlOf(input));
      return Promise.reject(new TypeError('Failed to fetch'));
    }
    return real(input, init);
  };
}
