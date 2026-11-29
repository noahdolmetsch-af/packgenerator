// «Heute neu» A «Ein Blick» (Noah 20.10.2026 10:14 «1A 2 … 3a 4a 5b»): the ready wall of Heute, the move of a
// stored wall and the German words. Lists come from the app source. Fictional data only.
import { describe, it, expect } from 'vitest';
import { READY, READY_A, READY_0155, TILE, wallOf, wallRecord, catalog, tripUp, OLD_QUICK, withPins } from '../src/lib/home/tiles.js';
import { byTime } from '../src/lib/clear/tipweek.js';
import DE from '../src/lib/i18n/de/index.js';

const ids = (w) => w.map((x) => x.id);

describe('«Heute neu» N2: the ready wall (Noah 20.10.2026 «5a»)', () => {
  it('meditation and the weekly weight, the body and the Aktiv tiles, Körperwerte, then the week, the ring, the last activity, the trip, «Up now», the bikes and 8 shortcuts', () => {
    // Noah 21.10.2026 «Körperwerte und countdown ok»: «Körperwerte» as a whole row under the two tiles on top
    // P6 «Heute ergänzen» (Noah 21.10.2026 «2b»): ME1 meditation on top, SN2l the weekly weight, TR1 the last activity
    // «Heute ruhiger» (Noah 26.10.2026 «2a», changed on purpose): «Körperwerte» left the ready wall, its values are in «Dein Körper heute»
    // «VO2max auf Heute» (Noah 28.10.2026 «2 a und b», changed on purpose): the VO2max tile after the last activity
    // «Heute als Begleiter» PR 4 (Noah 28.10.2026, changed on purpose): the moment card right under the habits
    // «Spruch zum Einstieg» (Noah 07.11.2026, changed on purpose): the tile «Spruch» right under the moment card
    // «Meine Tour» (Plan 2a, Noah 08.11.2026, changed on purpose): the card of the planned tour right under the greeting, on top
    const order = ['haken', 'pins', 'body', 'meinetour', 'meditation', 'moment', 'spruch', 'discover', 'wochentraum', 'weighin', 'acts', 'heutecheck', 'week', 'balance', 'strava', 'vo2max', 'trip', 'important', 'bikes'];
    expect(ids(READY).slice(0, order.length)).toEqual(order);
    expect(READY.filter((x) => ['body', 'acts', 'week', 'balance', 'strava', 'trip', 'important'].includes(x.id)).every((x) => x.size === 'l')).toBe(true);
    // «Schnell öffnen» (Noah 01.11.2026 «5a», changed on purpose): the tile with your pins replaces the 8 shortcuts
    expect(READY.filter((x) => x.size === 's').length).toBe(0);
    expect(ids(READY).slice(order.length)).toEqual([]); // Favoriten (Noah 27.11.2026 «1-5a»): the tile stands first, not last
    for (const x of READY) expect(TILE[x.id].sizes, x.id).toContain(x.size);
    // the 8 shortcuts of A are the ones the pins tile replaces
    expect(ids(READY_A.filter((x) => x.size === 's'))).toEqual(OLD_QUICK);
  });
  it('near a trip its card moves up right under the head (meditation, weight, body, Aktiv, Körperwerte)', () => {
    expect(ids(tripUp(READY, true)).slice(0, 9)).toEqual(['haken', 'pins', 'body', 'meinetour', 'meditation', 'moment', 'trip', 'spruch', 'discover']);
    expect(tripUp(READY, false)).toBe(READY);
  });
  it('3a: the cards that left Heute stay in the catalog («Add a tile»)', () => {
    const all = catalog().flatMap((a) => a.tiles.map((x) => x.id));
    for (const x of READY_0155) expect(all, x.id).toContain(x.id);
    expect(all).toContain('du');
    for (const x of READY_A) expect(all, x.id).toContain(x.id);
  });
  it('a wall stored before (v < 10) becomes the new ready wall once; saved again it stays as it was put', () => {
    const old = { v: 8, tiles: [{ id: 'meditation', size: 'long' }, { id: 'flow', size: 'l' }, { id: 'strava', size: 'w' }] };
    expect(wallOf(old)).toEqual(READY);
    expect(wallOf({ v: 9, tiles: READY_A })).toEqual(READY);
    const mine = wallRecord([{ id: 'week', size: 'l' }, { id: 'important', size: 'l' }, { id: 'strava', size: 'w' }]);
    expect(mine.v).toBe(25);
    expect(ids(wallOf(mine))).toEqual(['week', 'important', 'strava']);
    // a wall of N2 (v 10) gets «Körperwerte» once, after «Aktiv heute» (else after the body, else on top); taken away it stays away
    // (and, as v < 12, the P6 tiles once: meditation and the weight on top, the last activity after the balance or the week)
    // «Heute als Begleiter» PR 4 (v < 15, Noah 28.10.2026): the moment card once right under the habits
    const p6 = ['meinetour', 'meditation', 'moment', 'spruch', 'discover', 'wochentraum', 'weighin']; // + «Spruch» (v < 19) right under the moment card; // PR 5: «Discover» too (v < 16)
    // «VO2max auf Heute» (v < 14, Noah 28.10.2026): the VO2max tile once after the body and Aktiv, else at the end
    // «Heute ruhiger» (v < 13, Noah 26.10.2026 «2a»): beside «Dein Körper heute» «Körperwerte» is a double and goes again
    expect(ids(wallOf({ v: 10, tiles: [{ id: 'body', size: 'l' }, { id: 'acts', size: 'l' }, { id: 'week', size: 'l' }] }))).toEqual(['haken', 'pins', 'body', ...p6, 'acts', 'heutecheck', 'vo2max', 'week', 'strava']);
    expect(ids(wallOf({ v: 10, tiles: [{ id: 'body', size: 'l' }, { id: 'week', size: 'l' }] }))).toEqual(['haken', 'pins', 'body', ...p6, 'heutecheck', 'vo2max', 'week', 'strava']);
    expect(ids(wallOf({ v: 10, tiles: [{ id: 'week', size: 'l' }] }))).toEqual(['haken', 'pins', ...p6, 'vitals', 'week', 'strava', 'vo2max', 'heutecheck']);
    expect(ids(wallOf(wallRecord([{ id: 'week', size: 'l' }])))).toEqual(['week']);
    // P6 on a wall of 0.170–0.179 (v 11): a small meditation tile becomes the card on top; a last activity there stays where it is
    const v11 = { v: 11, tiles: [{ id: 'body', size: 'l' }, { id: 'balance', size: 'l' }, { id: 'meditation', size: 's' }, { id: 'bikes', size: 'long' }] };
    expect(wallOf(v11)).toEqual([{ id: 'haken', size: 'long' }, { id: 'pins', size: 'long' }, { id: 'body', size: 'l' }, { id: 'meinetour', size: 'long' }, { id: 'meditation', size: 'long' }, { id: 'moment', size: 'long' }, { id: 'spruch', size: 'long' }, { id: 'discover', size: 'long' }, { id: 'wochentraum', size: 'long' }, { id: 'weighin', size: 'long' }, { id: 'heutecheck', size: 'w' }, { id: 'vo2max', size: 'w' }, { id: 'balance', size: 'l' }, { id: 'strava', size: 'l' }, { id: 'bikes', size: 'long' }]); // «Spruch» (v 19) right under the moment card
    expect(ids(wallOf({ v: 11, tiles: [{ id: 'strava', size: 'w' }, { id: 'body', size: 'l' }] }))).toEqual(['haken', 'pins', 'body', ...p6, 'strava', 'heutecheck', 'vo2max']);
  });
  it('the time of day keeps the head on top (meditation, weight, body, Aktiv)', () => {
    for (const h of [7, 13, 19, 23]) expect(ids(byTime(READY, h)).slice(0, 9)).toEqual(['haken', 'pins', 'body', 'meinetour', 'meditation', 'moment', 'spruch', 'discover', 'wochentraum']);
  });
});

describe('«Heute neu» A: German words', () => {
  it('the new words are German', () => {
    for (const k of ['Up now', 'You today', 'All areas|home', 'Start|round', 'Show {n} more questions', '{n} days until {trip}.', '{n} things are up today.']) expect(DE[k], k).toBeTruthy();
    expect(DE['Up now']).toBe('Jetzt dran');
    expect(DE['You today']).toBe('Du heute');
    expect(DE['Your body today']).toBe('Dein Körper heute');
    for (const k of ['Active today', 'Resting pulse|body', 'Sleep score|body', 'Active zone minutes|body', 'yesterday {v}', 'Morning check: nothing open', 'Evening check: nothing open']) expect(DE[k], k).toBeTruthy();
  });
  it('«Schnell öffnen» (Noah 01.11.2026 «5a»): a wall of before (v < 18) swaps the 8 shortcuts for the pins tile once, where the first stood', () => {
    const old = { v: 17, tiles: [{ id: 'week', size: 'l' }, ...OLD_QUICK.map((id) => ({ id, size: 's' })), { id: 'bikes', size: 'long' }] };
    expect(ids(wallOf(old))).toEqual(['haken', 'pins', 'week', 'bikes', 'spruch']); // «Spruch» (v 19) comes once, at the end when no anchor is there
    // stored as v 18: left as it is, also when the person put the 8 back by hand
    expect(ids(wallOf({ v: 18, tiles: old.tiles }))).toEqual(['haken', 'pins', ...ids(old.tiles).filter((id) => id !== 'pins'), 'spruch']);
    expect(ids(wallOf({ v: 19, tiles: old.tiles }))).toEqual(['haken', 'pins', ...ids(old.tiles).filter((id) => id !== 'pins')]); // v < 24: Favoriten once on the first place
    // a wall without any of them (made their own): nothing is added
    expect(ids(wallOf({ v: 17, tiles: [{ id: 'week', size: 'l' }] }))).toEqual(['haken', 'pins', 'week', 'spruch']);
    expect(withPins([{ id: 'pins', size: 'long' }, { id: 'fn:note', size: 's' }]).length).toBe(2);
  });
});

describe('«Dein Körper heute» as a band under the greeting (Noah 23.11.2026 «1-4a», point 1a)', () => {
  it('a stored wall gets the tile on the first place once; taken away or moved after that, it stays so', async () => {
    const { withBanner } = await import('../src/lib/home/tiles.js');
    const ids2 = (l) => l.map((x) => x.id);
    expect(ids2(withBanner([{ id: 'meinetour', size: 'long' }, { id: 'week', size: 'l' }, { id: 'body', size: 'l' }]))).toEqual(['body', 'meinetour', 'week']);
    expect(ids2(withBanner([{ id: 'week', size: 'l' }]))).toEqual(['week']); // taken away by hand: stays away
    const mine = wallRecord([{ id: 'week', size: 'l' }, { id: 'body', size: 'l' }]); // saved as v 22: left as put
    expect(ids2(wallOf(mine))).toEqual(['week', 'body']);
    expect(ids2(wallOf({ v: 21, tiles: [{ id: 'week', size: 'l' }, { id: 'body', size: 'l' }] }))).toEqual(['haken', 'pins', 'body', 'week']);
    expect(READY[0].id).toBe('haken'); // «Heute abhaken» (Noah 23.11.2026 «2a») stands first, the main thing of Heute (Noah 29.11.2026 «b», impeccable F-13)
    expect(READY[1].id).toBe('pins'); // «Favoriten» (Noah 27.11.2026 «1-5a») stand right under it
    expect(READY[2].id).toBe('body');
  });
  it('a wall of v 24 as shipped (Favoriten first, then the block) swaps them once; a wall put otherwise stays', async () => {
    const { pinsUnderHaken } = await import('../src/lib/home/tiles.js');
    const ids2 = (l) => l.map((x) => x.id);
    const shipped = [{ id: 'pins', size: 'long' }, { id: 'haken', size: 'long' }, { id: 'body', size: 'l' }];
    expect(ids2(wallOf({ v: 24, tiles: shipped }))).toEqual(['haken', 'pins', 'body']);
    expect(ids2(wallOf({ v: 25, tiles: shipped }))).toEqual(['pins', 'haken', 'body']); // saved as v 25: left as put
    const mine = [{ id: 'body', size: 'l' }, { id: 'pins', size: 'long' }, { id: 'haken', size: 'long' }];
    expect(pinsUnderHaken(mine)).toBe(mine); // moved by hand: stays
    expect(ids2(wallOf({ v: 23, tiles: [{ id: 'haken', size: 'long' }, { id: 'week', size: 'l' }] }))).toEqual(['haken', 'pins', 'week']);
  });
});
