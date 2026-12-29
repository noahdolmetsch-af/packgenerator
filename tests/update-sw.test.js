// Bereich: Sprache, Wissen und Neuigkeiten
// public/update-sw.js: the service worker switches a waiting new version on only when no window of the app is in sight
// (30.11.2026, Noah: «die app lädt für den nutzer sichtbar immer wieder neu»). The worker file runs here with a fake `self`.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const SRC = readFileSync(fileURLToPath(new URL('../public/update-sw.js', import.meta.url)), 'utf8');

function worker(windows, { fails = false } = {}) {
  const handlers = [];
  const self = {
    addEventListener: (name, f) => name === 'message' && handlers.push(f),
    skipWaiting: vi.fn(async () => {}),
    clients: { matchAll: vi.fn(async () => (fails ? Promise.reject(new Error('no clients')) : windows)) },
  };
  vm.runInNewContext(SRC, { self });
  const send = async (data, source) => {
    const done = [];
    const event = { data, source, waitUntil: (p) => done.push(p), stopImmediatePropagation: vi.fn() };
    handlers.forEach((f) => f(event));
    await Promise.all(done);
    return event;
  };
  return { self, send };
}

describe('update-sw.js', () => {
  it('switches on when every window of the app is out of sight', async () => {
    const w = worker([{ visibilityState: 'hidden' }, { visibilityState: 'hidden' }]);
    await w.send({ type: 'SKIP_WAITING' });
    expect(w.self.skipWaiting).toHaveBeenCalledTimes(1);
  });

  it('switches on when no window is left at all', async () => {
    const w = worker([]);
    await w.send({ type: 'SKIP_WAITING' });
    expect(w.self.skipWaiting).toHaveBeenCalledTimes(1);
  });

  it('does not switch on under a window that is in sight (a hidden second tab asked)', async () => {
    const w = worker([{ visibilityState: 'hidden' }, { visibilityState: 'visible' }]);
    await w.send({ type: 'SKIP_WAITING' });
    expect(w.self.skipWaiting).not.toHaveBeenCalled();
  });

  it('a test browser says the page is not in sight (unseen): switches on although the window counts as visible', async () => {
    const w = worker([{ visibilityState: 'visible' }]);
    await w.send({ type: 'SKIP_WAITING', unseen: true });
    expect(w.self.skipWaiting).toHaveBeenCalledTimes(1);
  });

  // 29.12.2026: the page that asks with now: true (the person asked, or nothing was tapped yet) may be the one in sight
  it('now: true switches on when the only window in sight is the page that asked', async () => {
    const w = worker([{ id: 'a', visibilityState: 'visible' }, { id: 'b', visibilityState: 'hidden' }]);
    await w.send({ type: 'SKIP_WAITING', now: true }, { id: 'a' });
    expect(w.self.skipWaiting).toHaveBeenCalledTimes(1);
  });

  it('now: true still waits when another window of the app is in sight', async () => {
    const w = worker([{ id: 'a', visibilityState: 'visible' }, { id: 'b', visibilityState: 'visible' }]);
    await w.send({ type: 'SKIP_WAITING', now: true }, { id: 'a' });
    expect(w.self.skipWaiting).not.toHaveBeenCalled();
  });

  it('a page in sight without now: true is still not switched on under', async () => {
    const w = worker([{ id: 'a', visibilityState: 'visible' }]);
    await w.send({ type: 'SKIP_WAITING' }, { id: 'a' });
    expect(w.self.skipWaiting).not.toHaveBeenCalled();
  });

  it('keeps Workbox own handler from switching on at once, and ignores other messages', async () => {
    const w = worker([{ visibilityState: 'visible' }]);
    const e = await w.send({ type: 'SKIP_WAITING' });
    expect(e.stopImmediatePropagation).toHaveBeenCalled();
    const other = await w.send({ type: 'SOMETHING_ELSE' });
    expect(other.stopImmediatePropagation).not.toHaveBeenCalled();
    expect(w.self.skipWaiting).not.toHaveBeenCalled();
  });

  it('switches on when the windows cannot be listed (better an update than none)', async () => {
    const w = worker([], { fails: true });
    await w.send({ type: 'SKIP_WAITING' });
    expect(w.self.skipWaiting).toHaveBeenCalledTimes(1);
  });

  it('is loaded before the other worker parts, so it sees the message first', () => {
    const cfg = readFileSync(fileURLToPath(new URL('../vite.config.js', import.meta.url)), 'utf8');
    expect(cfg).toMatch(/importScripts:\s*\['update-sw\.js',/);
  });
});
