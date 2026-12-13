// Bereich: Ganze App
// «Nie im Ladebild stecken» (Noah 13.12.2026): back from another app during a running meditation, the grey frame of index.html
// stayed until he loaded by hand. The small script at the end of the body loads once more, then fresh, then stops.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const HTML = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const scripts = [...HTML.matchAll(/<script>\s*([\s\S]*?)<\/script>/g)].map((m) => m[1]);
const script = scripts.find((s) => s.includes('pg.bootWatch'));

/** A fake page: `boot` says whether the frame is still there; timers are collected and fired by hand. */
function page({ boot = true, visible = true, store = {}, online = true, wait } = {}) {
  const timers = [];
  const calls = { reload: 0, replace: null, unregistered: 0, deleted: [] };
  const listeners = {};
  const doc = {
    visibilityState: visible ? 'visible' : 'hidden',
    getElementById: (id) => (id === 'boot' && boot ? {} : null),
    addEventListener: (n, f) => (listeners[n] = f),
  };
  const ctx = {
    document: doc,
    window: { __PG_BOOT_WATCH_MS__: wait, caches: { keys: async () => ['workbox-precache-v2', 'maps'], delete: async (n) => calls.deleted.push(n) } },
    sessionStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => (store[k] = v) },
    navigator: { onLine: online, serviceWorker: { getRegistrations: async () => [{ unregister: async () => calls.unregistered++ }] } },
    location: { reload: () => calls.reload++, replace: (u) => (calls.replace = u), origin: 'https://x.test', pathname: '/packgenerator/', hash: '#/flow/act/meditation' },
    setTimeout: (f, ms) => (timers.push({ f, ms }), timers.length),
    clearTimeout: (i) => { if (i && timers[i - 1]) timers[i - 1].f = null; },
    JSON, Date, Promise, Number, Array, RegExp,
  };
  ctx.window.caches.keys.bind(ctx.window.caches);
  ctx.caches = ctx.window.caches;
  vm.runInNewContext(script, ctx);
  const fire = async () => {
    const t = timers.filter((x) => x.f).pop();
    if (t) { const f = t.f; t.f = null; f(); }
    await new Promise((r) => setImmediate(r));
    await new Promise((r) => setImmediate(r));
  };
  return { calls, timers, fire, store, listeners, doc, setBoot: (v) => (boot = v) };
}

describe('boot watchdog', () => {
  it('is a second script, so the theme script stays the first', () => {
    expect(script).toBeTruthy();
    expect(scripts.indexOf(script)).toBeGreaterThan(0);
  });
  it('waits 10 seconds in sight and does nothing when the app is there', async () => {
    const p = page();
    expect(p.timers.at(-1).ms).toBe(10000);
    p.setBoot(false);
    await p.fire();
    expect(p.calls.reload).toBe(0);
    expect(p.calls.replace).toBe(null);
  });
  it('loads once more when the frame is still there', async () => {
    const p = page();
    await p.fire();
    expect(p.calls.reload).toBe(1);
    expect(JSON.parse(p.store['pg.bootWatch']).n).toBe(1);
  });
  it('then loads fresh (offline copy of the app removed, other caches kept), then stops', async () => {
    const p = page({ store: { 'pg.bootWatch': JSON.stringify({ t: Date.now() - 20000, n: 1 }) } });
    await p.fire();
    expect(p.calls.reload).toBe(0);
    expect(p.calls.unregistered).toBe(1);
    expect(p.calls.deleted).toEqual(['workbox-precache-v2']);
    expect(p.calls.replace).toMatch(/^https:\/\/x\.test\/packgenerator\/\?fresh=\d+#\/flow\/act\/meditation$/);
    const q = page({ store: { 'pg.bootWatch': JSON.stringify({ t: Date.now() - 20000, n: 2 }) } });
    await q.fire();
    expect(q.calls.reload + (q.calls.replace ? 1 : 0)).toBe(0);
  });
  it('starts again after a quiet three minutes', async () => {
    const p = page({ store: { 'pg.bootWatch': JSON.stringify({ t: Date.now() - 200000, n: 2 }) } });
    await p.fire();
    expect(p.calls.reload).toBe(1);
  });
  it('counts only the time in sight: hidden stops the timer, coming back starts it anew', async () => {
    const p = page({ visible: false });
    expect(p.timers.length).toBe(0);
    p.doc.visibilityState = 'visible';
    p.listeners.visibilitychange();
    expect(p.timers.length).toBe(1);
    p.doc.visibilityState = 'hidden';
    p.listeners.visibilitychange();
    await p.fire();
    expect(p.calls.reload).toBe(0);
  });
  it('offline it only reloads (the offline copy is all there is)', async () => {
    const p = page({ online: false, store: { 'pg.bootWatch': JSON.stringify({ t: Date.now() - 1000, n: 1 }) } });
    await p.fire();
    expect(p.calls.reload).toBe(1);
    expect(p.calls.replace).toBe(null);
  });
});
