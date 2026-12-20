// Bereich: Rennen
// The route book makes itself when a route is loaded (Noah 20.12.2026 «ja»; src/lib/routenbuch/autorun.svelte.js bookAfterRoute,
// src/lib/race/routefiles.js keepRouteFiles). Invented route (sample race) and no real places.
import './setup/de.js';
import { describe, it, expect, vi, afterEach } from 'vitest';
import 'fake-indexeddb/auto';
import { sampleRoute } from '../src/lib/race/sample.js';
import { runs, bookAfterRoute } from '../src/lib/routenbuch/autorun.svelte.js';
import { readBook, saveBook } from '../src/lib/routenbuch/bookstore.js';
import { sectionsOf } from '../src/lib/routenbuch/auto.js';
import { SECTION_KM } from '../src/lib/routenbuch/autofetch.js';
import { keepRouteFiles } from '../src/lib/race/routefiles.js';
import { racesOf, RACES_KEY } from '../src/lib/race/race.js';
import { db } from '../src/lib/db.js';

const route = sampleRoute();
const empty = async () => ({ ok: true, status: 200, json: async () => ({ elements: [] }) });
const until = async (id) => {
  for (let i = 0; i < 200 && runs[id]?.running; i++) await new Promise((r) => setTimeout(r, 5));
};

afterEach(() => vi.unstubAllGlobals());

describe('the route book after a route is loaded', () => {
  it('makes itself with all parts of places', async () => {
    vi.stubGlobal('fetch', vi.fn(empty));
    expect(await bookAfterRoute('rs-1', route, 'Muster')).toBe('started');
    await until('rs-1');
    const rec = await readBook('rs-1');
    expect(rec.data.meta.auto.done.length).toBe(sectionsOf(route.km, SECTION_KM).length);
    expect(runs['rs-1'].error).toBe('');
  });
  it('without internet it still makes the part from the route and says offline', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    const fetch = vi.fn(empty);
    vi.stubGlobal('fetch', fetch);
    expect(await bookAfterRoute('rs-2', route, 'Muster')).toBe('started');
    await until('rs-2');
    const rec = await readBook('rs-2');
    expect(rec.data.meta.auto.done).toEqual([]);
    expect(rec.data.meta.auto.km).toBeGreaterThan(0);
    expect(runs['rs-2'].error).toBe('offline');
    expect(fetch).not.toHaveBeenCalled();
  });
  it('never replaces a book file of your own', async () => {
    const own = { meta: { title: 'Eigenes Buch', sectors: [] }, pois: [] };
    await saveBook('rs-3', own);
    const fetch = vi.fn(empty);
    vi.stubGlobal('fetch', fetch);
    expect(await bookAfterRoute('rs-3', route, 'Muster')).toBe('own');
    expect((await readBook('rs-3')).data).toEqual(own);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('makes a book of the app anew for another route', async () => {
    vi.stubGlobal('fetch', vi.fn(empty));
    await bookAfterRoute('rs-4', route, 'Muster');
    await until('rs-4');
    const shorter = { ...route, km: route.km - 50 };
    expect(await bookAfterRoute('rs-4', shorter, 'Muster')).toBe('started');
    await until('rs-4');
    expect((await readBook('rs-4')).data.meta.auto.km).toBeCloseTo(shorter.km, 0);
  });
  it('does nothing for a route without length', async () => {
    expect(await bookAfterRoute('rs-5', { km: 0 }, 'Muster')).toBe('none');
    expect(await readBook('rs-5')).toBeNull();
  });
});

describe('keeping the route files of a race', () => {
  it('puts the route into race and trip and Undo takes it back', async () => {
    await db.trips.put({ id: 'rs-trip', title: 'Muster', route: null, entries: [] });
    const undo = await keepRouteFiles('rs-trip', 'Muster', { route });
    const races = racesOf((await db.settings.get(RACES_KEY))?.value ?? {});
    expect(races['rs-trip'].route.km).toBe(route.km);
    expect((await db.trips.get('rs-trip')).route).toBeTruthy();
    await undo();
    expect(racesOf((await db.settings.get(RACES_KEY))?.value ?? {})['rs-trip']).toBeUndefined();
    expect((await db.trips.get('rs-trip')).route).toBeNull();
  });
});
