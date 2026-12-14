// Bereich: Rennen
// «Routenbuch» as a book (Noah 13.12.2026): the check of the file and the calculation of the next stops from a kilometre.
import { describe, it, expect } from 'vitest';
import { inventedBook } from './e2e/routenbuch-buch-fixture.js';
import { bookOf, eleAt, gainAt, statusOf, stopsOf, ahead, nextClimb, comfortAhead, stationsNear, warnOf, hoursOf, refillAt, gapsOf, nextGap, climbsOf, callsOf, keyStops, bookRows, directory } from '../src/lib/routenbuch/book.js';

const book = bookOf(inventedBook());

describe('bookOf', () => {
  it('takes the invented file and gives every place an id', () => {
    expect(book.k1).toBe(300);
    expect(book.pois.length).toBeGreaterThan(40);
    expect(new Set(book.pois.map((p) => p.id)).size).toBe(book.pois.length);
  });
  it('turns away things that are not a book', () => {
    expect(bookOf(null)).toBeNull();
    expect(bookOf({})).toBeNull();
    expect(bookOf({ ...inventedBook(), cum: [1, 2] })).toBeNull();
    expect(bookOf({ ...inventedBook(), pois: [] })).toBeNull();
    expect(bookOf({ ...inventedBook(), k1: -5 })).toBeNull();
  });
  it('drops fields it does not know and places of an unknown kind', () => {
    const raw = inventedBook();
    raw.pois.push({ kind: 'bogus', km: 5, lat: 1, lon: 1 });
    raw.pois[0].secret = 'x';
    const b = bookOf(raw);
    expect(b.pois.length).toBe(book.pois.length);
    expect(b.pois[0].secret).toBeUndefined();
  });
});

describe('height and climb', () => {
  it('reads the height and the metres climbed between two kilometres', () => {
    expect(eleAt(book, 0)).toBe(book.ele[0]);
    expect(gainAt(book, 50) - gainAt(book, 10)).toBeGreaterThan(0);
    expect(gainAt(book, 10)).toBeLessThanOrEqual(gainAt(book, 50));
  });
  it('finds the next climb that has not ended', () => {
    expect(nextClimb(book, 0).name).toBe('Muster-Pass');
    expect(nextClimb(book, 31).k0).toBe(95);
    expect(nextClimb(book, 299)).toBeNull();
  });
});

describe('opening times', () => {
  const p = { kind: 'food', oh: { wf: 5, wm: 2, wa: 0, sa: 1, so: 0, sp: 0, nt: 0 } };
  it('says open, partly, closed or unknown for a time of day', () => {
    expect(statusOf(p, 'egal')).toBe('x');
    expect(statusOf(p, 'wf')).toBe('ok');
    expect(statusOf(p, 'wm')).toBe('part');
    expect(statusOf(p, 'wa')).toBe('no');
    expect(statusOf(p, 'sa')).toBe('ok');
    expect(statusOf(p, 'so')).toBe('no');
    expect(statusOf({ kind: 'food' }, 'wf')).toBe('?');
    expect(statusOf({ kind: 'water' }, 'nt')).toBe('ok');
  });
  it('turns the times into small facts', () => {
    expect(hoursOf(p).week).toMatchObject({ wf: '●', wm: '◐', wa: '○', sa: '●', so: '○' });
    expect(hoursOf({ kind: 'food', oh: { h24: 1 } })).toEqual({ h24: true });
    expect(hoursOf({ kind: 'food', hours: 'Mo–Fr 8–12' }).text).toBe('Mo–Fr 8–12');
    expect(hoursOf({ kind: 'food' })).toEqual({ unknown: true });
    expect(hoursOf({ kind: 'water', conf: 'ok' })).toEqual({ water: 'sure' });
  });
});

describe('stops ahead', () => {
  it('puts places that lie next to each other into one stop and keeps the best one in front', () => {
    const near = stopsOf(book, 'food', 'egal', true).find((c) => c.m.some((m) => m.name === 'Dorfladen Doppel'));
    expect(near.m.length).toBeGreaterThanOrEqual(2);
    expect(near.lead).toBe(near.m[0]);
  });
  it('gives the next five food stops in order, none behind the kilometre', () => {
    const l = ahead(book, 'food', 100, 5, 'egal', true);
    expect(l).toHaveLength(5);
    expect(l.every((c) => c.km >= 99.95)).toBe(true);
    expect(l.map((c) => c.km)).toEqual([...l.map((c) => c.km)].sort((a, b) => a - b));
  });
  it('leaves out places far off the route unless asked', () => {
    expect(stopsOf(book, 'food', 'egal', true).some((c) => c.m.some((m) => m.name === 'Kiosk Weit'))).toBe(true);
    expect(stopsOf(book, 'food', 'egal', false).some((c) => c.m.some((m) => m.name === 'Kiosk Weit'))).toBe(false);
  });
  it('leaves out stops that are surely closed at the time of arrival', () => {
    const all = ahead(book, 'food', 0, 50, 'egal', true).length;
    const eve = ahead(book, 'food', 0, 50, 'nt', true).length;
    expect(eve).toBeLessThan(all);
  });
  it('keeps the shelter apart from the beds', () => {
    expect(ahead(book, 'sleep', 0, 20, 'egal', true).some((c) => c.lead.sub === 'Unterstand')).toBe(false);
    expect(ahead(book, 'sleep', 0, 1, 'egal', true, true)[0].lead.name).toBe('Hütte Nord');
  });
  it('finds the stations of the way out, nearest first by kilometre', () => {
    expect(stationsNear(book, 100, 2).map((p) => p.name)).toEqual(['Bahnhof Talstation', 'Bahnhof Mitte']);
  });
  it('names a place to fill the bottle when no fountain is near', () => {
    expect(refillAt(book, 0).km).toBeGreaterThanOrEqual(0);
  });
});

describe('comfort and warnings', () => {
  it('shows comfort hotels, simpler ones only fill up when fewer than 3 are near', () => {
    const l = comfortAhead(book, 0, 5, true);
    expect(l.length).toBeGreaterThanOrEqual(3);
    expect(l.every((p) => p.lx >= 1)).toBe(true);
    expect(comfortAhead(book, 295, 5, true).every((p) => p.km >= 295)).toBe(true);
  });
  it('warns when the next one is far away or none comes any more', () => {
    expect(warnOf([], 10, 10, 300)).toEqual({ none: true, end: 300 });
    expect(warnOf([{ lead: { km: 40 } }], 10, 10, 300)).toEqual({ far: 30 });
    expect(warnOf([{ lead: { km: 12 } }], 10, 10, 300)).toBeNull();
  });
});

describe('gaps', () => {
  it('lists the longest stretches without a shop, longest first, with the climb', () => {
    const g = gapsOf(book, 'shop', 'egal', 5);
    expect(g.length).toBeGreaterThan(0);
    expect(g.map((x) => x.dist)).toEqual([...g.map((x) => x.dist)].sort((a, b) => b - a));
    expect(g[0].to).toBeGreaterThan(g[0].from);
    expect(g[0].up).toBeGreaterThanOrEqual(0);
  });
  it('lets a stretch without any food or water be shorter than one without a shop', () => {
    expect(gapsOf(book, 'any', 'egal', 1)[0].dist).toBeLessThanOrEqual(gapsOf(book, 'shop', 'egal', 1)[0].dist);
  });
  it('makes the gaps longer when the places are shut at the time of arrival', () => {
    expect(gapsOf(book, 'any', 'nt', 1)[0].dist).toBeGreaterThanOrEqual(gapsOf(book, 'any', 'egal', 1)[0].dist);
    expect(gapsOf(book, 'shop', 'nt', 1)[0].dist).toBeGreaterThan(gapsOf(book, 'shop', 'egal', 1)[0].dist);
    expect(gapsOf(book, 'shop', 'nt', 1)[0].closed).toBeGreaterThan(0);
  });
  it('warns of a long stretch that begins soon and says nothing when none does', () => {
    const raw = inventedBook();
    raw.pois = raw.pois.filter((p) => p.kind === 'food' && p.sub === 'Bäckerei').slice(0, 1).map((p) => ({ ...p, km: 10 })).concat(raw.pois.filter((p) => p.kind === 'food' && p.sub === 'Bäckerei').slice(1, 2).map((p) => ({ ...p, km: 100 })));
    const b = bookOf(raw);
    const w = nextGap(b, 0, 'egal');
    expect(w).toMatchObject({ from: 10, to: 100, which: 'any' });
    expect(w.dist).toBe(90);
    expect(nextGap(b, 0, 'egal', 5)).toBeNull();
    expect(nextGap(b, 150, 'egal')).toBeNull();
  });
});

describe('climbs', () => {
  it('lists the climbs in route order and can sort by metres or steepness', () => {
    expect(climbsOf(book).map((c) => c.k0)).toEqual([8, 95, 200]);
    expect(climbsOf(book, 'gain')[0].name).toBe('Beispiel-Joch');
    expect(climbsOf(book, 'steep')[0].max).toBe(9.4);
  });
  it('names the last food before the foot and the first after the top', () => {
    const c = climbsOf(book).find((x) => x.k0 === 95);
    expect(c.before.km).toBeLessThanOrEqual(95.3);
    expect(c.after.km).toBeGreaterThanOrEqual(119.7);
    expect(c.len).toBe(25);
  });
  it('says nothing is before a climb when no food lies behind its foot', () => {
    const raw = inventedBook();
    raw.pois = raw.pois.filter((p) => p.kind !== 'food' || p.km > 50);
    expect(climbsOf(bookOf(raw)).find((x) => x.k0 === 8).before).toBeNull();
  });
});

describe('calls', () => {
  it('lists the marked calls by kilometre', () => {
    const c = callsOf(book);
    expect(c).toHaveLength(2);
    expect(c[0].km).toBeLessThan(c[1].km);
    expect(c[0].call).toContain('Nachtziel');
  });
  it('lists key stops in route order with a reason each, top hotels included', () => {
    const k = keyStops(book);
    expect(k.length).toBeGreaterThan(0);
    expect(k.map((r) => r.km)).toEqual([...k.map((r) => r.km)].sort((a, b) => a - b));
    expect(k.every((r) => ['after', 'before', 'own', 'few', 'sub', 'top'].includes(r.why.k))).toBe(true);
    expect(k.some((r) => r.why.k === 'top')).toBe(true);
    expect(new Set(k.map((r) => r.id)).size).toBe(k.length);
  });
  it('marks a stop with 15 km or more without food after it', () => {
    const raw = inventedBook();
    raw.pois = raw.pois.filter((p) => p.kind === 'food' && p.sub === 'Bäckerei').slice(0, 2).map((p, i) => ({ ...p, km: i ? 100 : 10 }));
    const k = keyStops(bookOf(raw));
    expect(k[0].why).toMatchObject({ k: 'after' });
    expect(k[0].why.n).toBe(90);
  });
});

describe('book rows', () => {
  it('has one row every 5 km with the height and the next stops', () => {
    const r = bookRows(book, 5);
    expect(r.length).toBeGreaterThan(10);
    expect(r.every((x) => x.km % 5 === 0)).toBe(true);
    expect(r[0].km).toBeGreaterThanOrEqual(book.k0);
    expect(r.at(-1).km).toBeLessThanOrEqual(book.k1);
    expect(r.every((x) => x.food.length <= 5 && x.water.length <= 3 && x.sleep.length <= 3)).toBe(true);
    expect(r.every((x) => x.food.every((s) => s.d >= -0.05))).toBe(true);
  });
  it('marks the row where a sector starts', () => {
    const r = bookRows(book, 5);
    expect(r.find((x) => x.km === 0)?.sector?.n).toBe(1);
    expect(r.find((x) => x.km === 150)?.sector?.n).toBe(2);
  });
  it('lists every stop in the directory by kilometre and filters by kind', () => {
    const all = directory(book, 'all');
    expect(all.map((x) => x.km)).toEqual([...all.map((x) => x.km)].sort((a, b) => a - b));
    const food = directory(book, 'food');
    expect(food.length).toBeGreaterThan(0);
    expect(food.every((x) => x.kind === 'food')).toBe(true);
    expect(all.length).toBeGreaterThanOrEqual(food.length);
  });
});
