// Bereich: Ich, Daten und Sicherung
// Ein Teil der App fehlt nach einer neuen Version (31.12.2026, Noahs Handy: «Failed to fetch dynamically imported module
// assets/PlanSheet-….js» auf Heute): die Seite lädt einmal frisch, nie in einer Schleife, nie während einer Fahrt.
import { describe, it, expect, vi } from 'vitest';
import { isMissingPart, reloadForMissingPart, loadPage } from '../src/lib/nav/lazy.js';
import { hold } from '../src/lib/holdreload.js';

const store = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};
const GONE = new TypeError('Failed to fetch dynamically imported module: https://x.github.io/packgenerator/assets/PlanSheet-DmPPAQd-.js');

describe('isMissingPart', () => {
  it('knows the wording of Chrome, Firefox and Safari, and nothing else', () => {
    expect(isMissingPart(GONE)).toBe(true);
    expect(isMissingPart(new TypeError('error loading dynamically imported module: x.js'))).toBe(true);
    expect(isMissingPart(new TypeError('Importing a module script failed.'))).toBe(true);
    expect(isMissingPart(new Error('Unable to preload CSS for /assets/a.css'))).toBe(true);
    expect(isMissingPart(new Error('x is not a function'))).toBe(false);
    expect(isMissingPart(null)).toBe(false);
  });
});

describe('reloadForMissingPart', () => {
  it('loads fresh once, and not again within a minute', () => {
    const reload = vi.fn();
    const s = store();
    expect(reloadForMissingPart(GONE, { reload, store: s, now: 1_000_000 })).toBe(true);
    expect(reloadForMissingPart(GONE, { reload, store: s, now: 1_030_000 })).toBe(false);
    expect(reloadForMissingPart(GONE, { reload, store: s, now: 1_070_000 })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('does not load fresh without a net: the browser would only show its offline page (a part missing offline is no new version)', () => {
    const reload = vi.fn();
    expect(reloadForMissingPart(GONE, { reload, store: store(), now: 1_000_000, online: false })).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    expect(reloadForMissingPart(GONE, { reload, store: store(), now: 1_000_000, online: true })).toBe(true);
  });

  it('does nothing for other errors', () => {
    const reload = vi.fn();
    expect(reloadForMissingPart(new Error('boom'), { reload, store: store(), now: 5 })).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it('does nothing while a ride is recorded or something plays', () => {
    const reload = vi.fn();
    const release = hold('test');
    expect(reloadForMissingPart(GONE, { reload, store: store(), now: 5 })).toBe(false);
    release();
    expect(reload).not.toHaveBeenCalled();
  });
});

describe('loadPage', () => {
  it('a missing part loads fresh once; the second time within a minute the error shows', async () => {
    const reload = vi.fn();
    const s = store();
    const load = () => Promise.reject(GONE);
    const first = loadPage(load, { reload, store: s, now: 1_000_000 });
    const settled = await Promise.race([first.then(() => 'done', () => 'error'), new Promise((r) => setTimeout(() => r('waits'), 20))]);
    expect(settled).toBe('waits'); // the page reloads, nothing to draw
    expect(reload).toHaveBeenCalledTimes(1);
    await expect(loadPage(load, { reload, store: s, now: 1_010_000 })).rejects.toBe(GONE);
  });
});
