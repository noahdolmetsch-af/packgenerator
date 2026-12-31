// src/lib/swupdate.js: an app left open asks for a new version when it comes back, and loads it
// only while it is in the background (27.11.2026), never on a visible page.
import { describe, it, expect, vi } from 'vitest';
import { watchUpdates, loadNewVersionNow } from '../src/lib/swupdate.js';

function fake({ controller = true } = {}) {
  const on = {};
  const add = (target) => (name, f) => ((target[name] ??= []).push(f));
  const reg = { update: vi.fn(async () => {}) };
  const docEv = {};
  const w = {
    navigator: { serviceWorker: { controller, getRegistration: async () => reg, addEventListener: add(on) } },
    document: { visibilityState: 'visible', activeElement: null, addEventListener: add(docEv) },
    location: { reload: vi.fn() },
    setInterval: vi.fn(),
    setTimeout: (f) => f(),
  };
  const fire = (ev, name) => (ev[name] ?? []).forEach((f) => f());
  return { w, reg, swFire: (n) => fire(on, n), docFire: (n) => fire(docEv, n) };
}

// the fake window runs a timer at once; this one holds the timers so a test can let time pass
function slow({ waiting = true } = {}) {
  const f = fake();
  const timers = [];
  f.w.setTimeout = (fn, ms) => timers.push({ fn, ms, live: true }) - 1;
  f.w.clearTimeout = (id) => {
    if (timers[id]) timers[id].live = false;
  };
  const waitingWorker = { postMessage: vi.fn() };
  if (waiting) f.reg.waiting = waitingWorker;
  return { ...f, timers, waitingWorker, runTimers: () => timers.filter((t) => t.live && t.ms >= 1000).forEach((t) => ((t.live = false), t.fn())) };
}
const later = () => new Promise((r) => setTimeout(r, 0));
// like slow(), but the half-second naps of the watcher run at once (the long timers stay held)
function napping() {
  const f = slow({ waiting: false });
  const hold = f.w.setTimeout;
  f.w.setTimeout = (fn, ms) => (ms <= 500 ? (setTimeout(fn, 0), 0) : hold(fn, ms));
  return f;
}
// the app is open and the new version is stored afterwards (a stored version at the very start is switched on at once, see below)
async function startThenStore(f, opts) {
  const waiting = f.reg.waiting;
  delete f.reg.waiting;
  const u = watchUpdates(f.w, opts);
  await later();
  if (waiting) f.reg.waiting = waiting;
  return u;
}

describe('watchUpdates: a short trip to another app loads nothing (30.11.2026)', () => {
  it('waits two minutes out of sight before it switches a stored new version on', async () => {
    const f = slow();
    await startThenStore(f);
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    await later();
    expect(f.waitingWorker.postMessage).not.toHaveBeenCalled();
    expect(f.timers.some((t) => t.live && t.ms === 2 * 60 * 1000)).toBe(true);
    f.runTimers();
    await later();
    expect(f.waitingWorker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
  });

  it('drops the timer when the person comes back before it ran out', async () => {
    const f = slow();
    await startThenStore(f);
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    f.w.document.visibilityState = 'visible';
    f.docFire('visibilitychange');
    f.runTimers();
    await later();
    expect(f.waitingWorker.postMessage).not.toHaveBeenCalled();
    expect(f.w.location.reload).not.toHaveBeenCalled();
  });

  it('does nothing when the timer runs after the app has come back (a timer a phone held back)', async () => {
    const f = slow();
    await startThenStore(f);
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    f.w.document.visibilityState = 'visible'; // the visible event never reached us, the timer fires late
    f.runTimers();
    await later();
    expect(f.waitingWorker.postMessage).not.toHaveBeenCalled();
  });

  it('the wait can be set for tests (window.__PG_QUIET_MS__)', async () => {
    const f = slow();
    f.w.__PG_QUIET_MS__ = 0;
    await startThenStore(f);
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    expect(f.timers.some((t) => t.live && t.ms === 0)).toBe(true);
  });
});

describe('watchUpdates', () => {
  it('asks for a new version when the app comes back to the screen, and every hour', async () => {
    const f = fake();
    watchUpdates(f.w);
    f.docFire('visibilitychange');
    await new Promise((r) => setTimeout(r, 0));
    expect(f.reg.update).toHaveBeenCalledTimes(1);
    expect(f.w.setInterval).toHaveBeenCalledWith(expect.any(Function), 60 * 60 * 1000);
  });

  it('a new version taking over never reloads a visible page, only a hidden one', async () => {
    const f = fake();
    const u = watchUpdates(f.w);
    f.swFire('controllerchange');
    expect(f.w.location.reload).not.toHaveBeenCalled();
    expect(u.reloadPending()).toBe(true);
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    expect(f.w.location.reload).toHaveBeenCalledTimes(1);
  });

  it('the first worker of a first visit is no update: no reload', async () => {
    const f = fake({ controller: false });
    await startThenStore(f);
    f.swFire('controllerchange');
    expect(f.w.location.reload).not.toHaveBeenCalled();
  });

  it('a waiting new version is switched on when the app goes to the background, never while visible', async () => {
    const f = fake();
    const waiting = { postMessage: vi.fn() };
    f.reg.waiting = waiting;
    await startThenStore(f);
    f.docFire('visibilitychange'); // visible: only asks for a version
    await new Promise((r) => setTimeout(r, 0));
    expect(waiting.postMessage).not.toHaveBeenCalled();
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    await new Promise((r) => setTimeout(r, 0));
    expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });
  });

  it('a waiting version does not show the behind bar and is not switched on during a ride', async () => {
    const f = fake();
    f.reg.waiting = { postMessage: vi.fn() };
    const behind = vi.fn(async () => {});
    watchUpdates(f.w, { behind, held: () => true });
    f.docFire('visibilitychange');
    await new Promise((r) => setTimeout(r, 0));
    expect(behind).not.toHaveBeenCalled();
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    await new Promise((r) => setTimeout(r, 0));
    expect(f.reg.waiting.postMessage).not.toHaveBeenCalled();
  });

  // 29.12.2026 (Noah: «neuste Versionen sollen immer automatisch geladen werden»)
  it('a new version that is stored when the app starts is switched on at once, and the page loads anew when the worker has taken over', async () => {
    const f = fake();
    f.reg.waiting = { postMessage: vi.fn() };
    watchUpdates(f.w);
    await later();
    expect(f.reg.waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING', now: true });
    f.swFire('controllerchange');
    expect(f.w.location.reload).toHaveBeenCalledTimes(1); // visible, but wanted: nothing was tapped yet
  });

  it('nothing is switched on at the start once something was tapped, or during a ride', async () => {
    const f = fake();
    f.reg.waiting = { postMessage: vi.fn() };
    watchUpdates(f.w, { held: () => true });
    await later();
    expect(f.reg.waiting.postMessage).not.toHaveBeenCalled();
  });

  it('back after a long break: asks for the version and switches it on as soon as it is stored, while nothing was tapped', async () => {
    const f = napping();
    f.w.__PG_QUIET_MS__ = 1000;
    watchUpdates(f.w);
    await later();
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    await new Promise((r) => setTimeout(r, 1100));
    f.w.document.visibilityState = 'visible';
    f.docFire('visibilitychange');
    await later();
    expect(f.reg.update).toHaveBeenCalled();
    const waiting = { postMessage: vi.fn() }; // the new version is stored a moment later
    f.reg.waiting = waiting;
    await new Promise((r) => setTimeout(r, 30));
    expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING', now: true });
  });

  it('back after a long break but something was tapped: the version waits for the next break', async () => {
    const f = napping();
    f.w.__PG_QUIET_MS__ = 1000;
    watchUpdates(f.w);
    await later();
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    await new Promise((r) => setTimeout(r, 1100));
    f.w.document.visibilityState = 'visible';
    f.docFire('visibilitychange');
    f.docFire('pointerdown');
    f.reg.waiting = { postMessage: vi.fn() };
    await new Promise((r) => setTimeout(r, 30));
    expect(f.reg.waiting.postMessage).not.toHaveBeenCalled();
  });

  it('a short trip to another app is no break: nothing is switched on on the way back', async () => {
    const f = napping();
    watchUpdates(f.w);
    await later();
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    f.w.document.visibilityState = 'visible';
    f.docFire('visibilitychange');
    f.reg.waiting = { postMessage: vi.fn() };
    await new Promise((r) => setTimeout(r, 30));
    expect(f.reg.waiting.postMessage).not.toHaveBeenCalled();
  });

  // 31.12.2026 (Noah: the phone stayed on 0.1988 while 0.2034 was online): the version is stored while the app rests, so it is there on the way back
  it('asks for the version as soon as the app goes out of sight, so it is stored while the app rests', async () => {
    const f = napping();
    watchUpdates(f.w);
    await later();
    f.reg.update.mockClear();
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    await later();
    expect(f.reg.update).toHaveBeenCalledTimes(1);
  });

  it('back after a long break: a version stored while the app rested is switched on at once, even when the check is slow', async () => {
    const f = napping();
    f.w.__PG_QUIET_MS__ = 1000;
    watchUpdates(f.w);
    await later();
    f.w.document.visibilityState = 'hidden';
    f.docFire('visibilitychange');
    await new Promise((r) => setTimeout(r, 1100));
    const waiting = { postMessage: vi.fn() };
    f.reg.waiting = waiting;
    f.reg.update = vi.fn(() => new Promise(() => {})); // a check that never answers
    f.w.document.visibilityState = 'visible';
    f.docFire('visibilitychange');
    await later();
    expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING', now: true });
  });

  it('a start waits for a version that is still being stored and switches it on, as long as nothing is tapped', async () => {
    const f = napping();
    watchUpdates(f.w);
    await later();
    const waiting = { postMessage: vi.fn() };
    f.reg.waiting = waiting; // stored a moment after the start
    await new Promise((r) => setTimeout(r, 30));
    expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING', now: true });
  });

  it('a start does not switch a late version on once something was tapped', async () => {
    const f = napping();
    watchUpdates(f.w);
    await later();
    f.docFire('touchstart');
    f.reg.waiting = { postMessage: vi.fn() };
    await new Promise((r) => setTimeout(r, 30));
    expect(f.reg.waiting.postMessage).not.toHaveBeenCalled();
  });

  it('does nothing without service workers', () => {
    expect(watchUpdates({ navigator: {} })).toBe(null);
  });
});

// the version row in Ich › Hilfe: «the new version is loading …» now really loads it (29.12.2026)
describe('loadNewVersionNow', () => {
  const win = (reg) => ({ navigator: { serviceWorker: { getRegistration: async () => reg } } });
  const nosleep = async () => {};

  it('asks for the version, switches it on as soon as it is stored and loads no second time', async () => {
    const reg = { update: vi.fn(async () => {}) };
    const w = win(reg);
    let calls = 0;
    const sleep = async () => {
      if (++calls === 3) reg.waiting = { postMessage: vi.fn() }; // stored after a moment
    };
    const fresh = vi.fn(async () => true);
    await loadNewVersionNow(w, { held: () => false, fresh, sleep });
    expect(reg.update).toHaveBeenCalled();
    expect(reg.waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING', now: true });
  });

  it('loads fresh from the internet when nothing arrives', async () => {
    const reg = { update: vi.fn(async () => {}) };
    const fresh = vi.fn(async () => true);
    const ok = await loadNewVersionNow(win(reg), { held: () => false, fresh, sleep: nosleep, wait: 2000, step: 500 });
    expect(fresh).toHaveBeenCalledWith(expect.anything(), { visible: true });
    expect(ok).toBe(true);
  });

  it('loads fresh when the worker was told but the page is still here', async () => {
    const reg = { update: vi.fn(async () => {}), waiting: { postMessage: vi.fn() } };
    const fresh = vi.fn(async () => false);
    const ok = await loadNewVersionNow(win(reg), { held: () => false, fresh, sleep: nosleep });
    expect(reg.waiting.postMessage).toHaveBeenCalled();
    expect(fresh).toHaveBeenCalledTimes(1);
    expect(ok).toBe(false); // the row then says what to do
  });

  it('does nothing during a ride, and without service workers it loads fresh', async () => {
    const fresh = vi.fn(async () => true);
    expect(await loadNewVersionNow(win({}), { held: () => true, fresh, sleep: nosleep })).toBe(null);
    expect(fresh).not.toHaveBeenCalled();
    await loadNewVersionNow({ navigator: {} }, { held: () => false, fresh, sleep: nosleep });
    expect(fresh).toHaveBeenCalledTimes(1);
  });

  it('no worker registered: loads fresh at once, without waiting', async () => {
    const fresh = vi.fn(async () => true);
    const sleep = vi.fn(async () => {});
    await loadNewVersionNow(win(undefined), { held: () => false, fresh, sleep });
    expect(fresh).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });

  it('tests can switch it off (window.__PG_NO_AUTOLOAD__)', async () => {
    const fresh = vi.fn(async () => true);
    expect(await loadNewVersionNow({ ...win({}), __PG_NO_AUTOLOAD__: true }, { held: () => false, fresh, sleep: nosleep })).toBe(null);
    expect(fresh).not.toHaveBeenCalled();
  });

  it('a controllerchange asked for by the person loads the visible page anew', async () => {
    const reg = { update: vi.fn(async () => {}), waiting: { postMessage: vi.fn() } };
    const f = fake();
    f.w.navigator.serviceWorker.getRegistration = async () => reg;
    watchUpdates(f.w, { held: () => false });
    await later();
    reg.waiting = undefined; // the start already switched it on: only the flag matters here
    f.w.__pgLoadNow = false;
    f.swFire('controllerchange');
    expect(f.w.location.reload).not.toHaveBeenCalled(); // not asked for: a visible page waits
    f.w.__pgLoadNow = true;
    f.swFire('controllerchange');
    expect(f.w.location.reload).toHaveBeenCalledTimes(1);
  });
});
