/**
 * «Zurück» keeps more than the place (Noah 06.12.2026 «2a», thread «Sichtbares Neuladen und Scroll-Sprünge beheben»):
 * Folds (<details>) the person opened or closed on a page are as they were after «Zurück» (same address, this device only).
 * Reiter and filters that stand in the address come back with the address itself; this file adds what the address does not hold.
 * Menus (class «more», «list-menu») are left out: a menu that opened a page must not pop open again.
 * scrollmem.js calls trackUi/forgetUi/restoreUi; every part that touches the page is guarded (a page without them stays as it was).
 */
const KEY = 'pg.uimem';
const MAX = 40;
const WAIT_MS = 2500;
const SKIP = '.more, .list-menu, [role="menu"], dialog';

let mem = {};
try {
  mem = JSON.parse(sessionStorage.getItem(KEY) ?? '{}') || {};
} catch {
  mem = {};
}
const write = () => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(mem));
  } catch {
    /* private window: lives until the page is closed */
  }
};

/** A key for a fold: its title plus how many folds with the same title came before it (the order on the page). Pure. */
export function foldKeys(titles) {
  const seen = {};
  return titles.map((t) => {
    const k = String(t).trim().replace(/\s+/g, ' ').slice(0, 40);
    const n = (seen[k] = (seen[k] ?? -1) + 1);
    return `${k}#${n}`;
  });
}

/** The entries to keep: an object of key → open, at most MAX of the newest. Pure. */
export function trimEntries(obj, max = MAX) {
  const keys = Object.keys(obj);
  return Object.fromEntries(keys.slice(Math.max(0, keys.length - max)).map((k) => [k, obj[k]]));
}

const folds = () => [...document.querySelectorAll('main details')].filter((d) => !d.closest(SKIP) && d.querySelector(':scope > summary'));

function snapshotFolds() {
  const list = folds();
  const keys = foldKeys(list.map((d) => d.querySelector(':scope > summary')?.textContent ?? ''));
  return Object.fromEntries(list.map((d, i) => [keys[i], d.open ? 1 : 0]));
}

let installed = false;
/** Start watching the folds of the page (call once). Returns a function that stops it. */
export function trackUi() {
  if (installed || typeof document === 'undefined') return () => {};
  installed = true;
  const onToggle = (e) => {
    if (!(e.target instanceof HTMLDetailsElement) || !folds().includes(e.target)) return;
    const h = location.hash || '#/';
    mem[h] = { ...(mem[h] ?? {}), d: { ...(mem[h]?.d ?? {}), ...snapshotFolds() } };
    mem = trimEntries(mem);
    write();
  };
  document.addEventListener('toggle', onToggle, true);
  return () => {
    installed = false;
    document.removeEventListener('toggle', onToggle, true);
  };
}

/** A page is opened as a new link: what was kept for its address is no longer true. */
export function forgetUi(hash) {
  if (mem[hash]) {
    delete mem[hash];
    write();
  }
}

/**
 * A page is shown again (Back, a link up): put the folds back while it builds up (once per fold, so a tap of the person is never undone).
 */
export function restoreUi(hash) {
  const kept = mem[hash];
  if (!kept || typeof requestAnimationFrame === 'undefined') return;
  const done = new WeakSet();
  const seenKeys = new Set();
  const start = performance.now();
  const step = () => {
    const now = performance.now();
    if (kept.d) {
      const list = folds();
      const keys = foldKeys(list.map((d) => d.querySelector(':scope > summary')?.textContent ?? ''));
      list.forEach((d, i) => {
        if (done.has(d) || !(keys[i] in kept.d)) return;
        done.add(d);
        seenKeys.add(keys[i]);
        const want = !!kept.d[keys[i]];
        if (d.open !== want) d.open = want;
      });
    }
    const waitingForFolds = kept.d && Object.keys(kept.d).some((k) => !seenKeys.has(k));
    if (now - start < WAIT_MS && waitingForFolds) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
