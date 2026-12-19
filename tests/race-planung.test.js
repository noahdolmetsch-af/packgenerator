// Bereich: Rennen
// «Rennplanung» (Noah 05.12.2026): the points of the first tab of a race, their state and their count.
import { describe, it, expect } from 'vitest';
import { lackedOf, lackedPast, lackedByPoint, lackedTexts, excessOf, excessPast } from '../src/lib/race/lacked-lib.js';
import { POINTS, GROUPS, SOURCE_DONE, NEXT_STEP, planungOf, countOf, tickPatch, hrefOf, autoOf, listOf, addToList, changeInList, removeFromList, bottlesOf, lightsOf, lightPatch, notePatch, remindDay, remindPatch, remindsToMove, takeCounts, takeOverPlan, snapData, snapsOf, snapCounts, addSnap, renameSnap, removeSnap, restoreSnap, seenOf, hidePatch, hiddenOf, sumPatch, sumOf, briefOf } from '../src/lib/race/planung-lib.js';
import { PART_KEYS, raceRoute } from '../src/lib/race/parts.js';
import { localOf } from '../src/lib/race/race.js';

const trip = { id: 'trip-1', title: 'Beispiel', startDate: '2027-06-12', entries: [], bikeId: null };
const ctx = (over = {}) => ({ trip, stored: {}, bike: null, items: [], today: '2027-05-01', ...over });

describe('the race planning', () => {
  it('has 21 points in four groups, each point once, each with a known group', () => {
    expect(POINTS.length).toBe(21);
    expect(new Set(POINTS.map((p) => p.key)).size).toBe(21);
    const groups = GROUPS.map((g) => g.key);
    expect(POINTS.every((p) => groups.includes(p.group))).toBe(true);
    expect(POINTS.map((p) => p.group)).toEqual([...POINTS.map((p) => p.group)].sort((a, b) => groups.indexOf(a) - groups.indexOf(b)));
  });

  it('is the first part of a race, and a race opens on it (Noah «1-5a» 18.12.2026)', () => {
    expect(PART_KEYS[0]).toBe('planung');
    expect(raceRoute('#/race/trip-1').part).toBe('planung');
    expect(raceRoute('#/race/trip-1/plan').part).toBe('plan');
    expect(raceRoute('#/race/trip-1/planung').part).toBe('planung');
  });

  it('leads to the part, the race check or the way', () => {
    expect(hrefOf('map', 'trip-1')).toBe('#/race/trip-1/map');
    expect(hrefOf('check', 'a b')).toBe('#/racecheck/a%20b');
    expect(hrefOf('weg', 'trip-1')).toBe('#/trips/weg');
  });

  it('starts with every point open and nothing counted', () => {
    const pts = planungOf(ctx());
    expect(pts.every((p) => p.state === 'open')).toBe(true);
    expect(countOf(pts)).toMatchObject({ done: 0, of: 21 });
  });

  it('puts the route first and sends you to load it as long as there is none (Noah 14.12.2026)', () => {
    expect(POINTS[0].key).toBe('route');
    const none = planungOf(ctx())[0];
    expect(none).toMatchObject({ key: 'route', state: 'open', href: '#/race/trip-1/prepare' });
    expect(none.text).toMatch(/Load the route first/);
    const have = planungOf(ctx({ stored: { route: { km: 903 } } }))[0];
    expect(have).toMatchObject({ key: 'route', state: 'begun', href: '#/race/trip-1/map' });
  });

  it('reads what the race knows: bike, route, registration, packing list', () => {
    const c = ctx({
      bike: { id: 'b1', name: 'Gravelrad Beispiel' },
      stored: { atlas: { registered: true }, route: { km: 903 }, way: 'hotel' },
      trip: { ...trip, entries: [{ packed: true }, { packed: false }] },
    });
    const by = Object.fromEntries(planungOf(c).map((p) => [p.key, p]));
    expect(by.bike.state).toBe('begun'); // chosen, not checked: green only by your tick
    expect(by.register.state).toBe('begun');
    expect(by.route.state).toBe('begun');
    expect(by.sleep.state).toBe('done');
    expect(by.bags).toMatchObject({ state: 'begun', args: { a: 1, b: 2 } });
  });

  it('Verschleiss: a part that runs out before or on the race turns the point Bike into a warning', () => {
    const bike = { id: 'b1', name: 'Gravelrad Beispiel' };
    expect(autoOf(ctx({ bike })).bike.state).toBe('begun');
    expect(autoOf(ctx({ bike, wear: [] })).bike.state).toBe('begun');
    expect(autoOf(ctx({ bike, wear: [{ key: 'chain', name: 'Chain', when: 'during', left: 80 }] })).bike).toMatchObject({ state: 'warn', args: { name: 'Chain' } });
    expect(autoOf(ctx({ bike, wear: [{ name: 'Chain' }, { name: 'Tyres' }] })).bike).toMatchObject({ state: 'warn', args: { n: 2 } });
    expect(autoOf(ctx({ bike: null, wear: [{ name: 'Chain' }] })).bike).toBeUndefined();
  });

  it('Cut-offs: the tightest buffer fills the point Hours, and under 2 hours it warns', () => {
    const start = Date.parse('2027-06-12T08:00');
    const plan = { etaOf: (km) => start + (km / 20) * 36e5 }; // 20 km/h
    const at = (km, h) => ({ id: `c${km}`, name: `CP${km}`, km, cutoff: localOf(start + (km / 20) * 36e5 + h * 36e5) });
    const race = (list) => ({ checkpoints: list });
    const buf = (list) => autoOf(ctx({ race: race(list), plan })).hours;
    expect(autoOf(ctx({ race: race([]), plan })).hours).toBeUndefined();
    expect(autoOf(ctx({ race: race([at(100, 6)]) })).hours).toBeUndefined(); // no plan yet: nothing to compare
    const tight = buf([at(100, 6), at(200, 1)]);
    expect(tight.state).toBe('warn');
    expect(tight.args.name).toBe('CP200');
    expect(buf([at(100, 6), at(200, 5)]).state).toBe('begun');
    // your own numbers are said, not checked: the point stays begun even when nothing is tight
    expect(autoOf(ctx({ race: race([at(100, 6)]), plan, stored: { assume: { kmh: 22 } } })).hours.state).toBe('begun');
  });

  it('warns when a stretch is longer than your limit without supply', () => {
    const c = ctx({ stored: { route: { km: 400 }, pois: [{ kind: 'shop', km: 10 }] } });
    expect(autoOf(c).food.state).toBe('warn');
  });

  it('counts a point you ticked, and takes the tick back without touching the rest', () => {
    const stored = { sample: true, planung: { ticks: { hygiene: true } } };
    const pts = planungOf(ctx({ stored }));
    expect(pts.find((p) => p.key === 'hygiene')).toMatchObject({ state: 'done', ticked: true });
    expect(countOf(pts)).toMatchObject({ done: 1 });
    expect(tickPatch(stored, 'tracker', true)).toEqual({ planung: { ticks: { hygiene: true, tracker: true } } });
    expect(tickPatch(stored, 'hygiene', false)).toEqual({ planung: { ticks: {} } });
  });

  it('gives the bike service a due day from the bike countdown', () => {
    const p = planungOf(ctx()).find((x) => x.key === 'bikecheck');
    expect(p.due.day).toBe('2027-05-22');
    expect(p.due.days).toBe(21);
  });

  it('keeps your own lists per race: add, change, delete; the rest of the record stays', () => {
    let st = { sample: true, planung: { ticks: { tracker: true } } };
    st = { ...st, ...addToList(st, 'bottles', ' Flasche 0,75 l ', 'a', '0.75') };
    st = { ...st, ...addToList(st, 'bottles', 'Trinkblase', 'b', '') };
    expect(addToList(st, 'bottles', '   ', 'c')).toBe(null);
    expect(listOf(st, 'bottles')).toEqual([{ id: 'a', text: 'Flasche 0,75 l', l: 0.75, done: false }, { id: 'b', text: 'Trinkblase', l: null, done: false }]);
    expect(st.planung.ticks).toEqual({ tracker: true });
    expect(autoOf(ctx({ stored: st })).bottles).toMatchObject({ state: 'begun', args: { a: 0, b: 2 } });
    st = { ...st, ...changeInList(st, 'bottles', 'a', { done: true }) };
    st = { ...st, ...changeInList(st, 'bottles', 'b', { done: true }) };
    expect(autoOf(ctx({ stored: st })).bottles).toMatchObject({ state: 'done', args: { n: 2 } });
    st = { ...st, ...removeFromList(st, 'bottles', 'a') };
    expect(listOf(st, 'bottles').map((r) => r.id)).toEqual(['b']);
    expect(listOf({}, 'mounts')).toEqual([]);
  });

  it('adds the litres of the bottles and names the longest stretch without water', () => {
    const st = addToList({}, 'bottles', 'A', 'a', 0.75);
    const st2 = { ...st, ...addToList(st, 'bottles', 'B', 'b', 2) };
    const pois = [{ kind: 'water', km: 40 }, { kind: 'water', km: 100 }];
    expect(bottlesOf(st2, 160, pois)).toMatchObject({ litres: 2.75, gapKm: 60 });
    expect(bottlesOf(st2, 0, [])).toMatchObject({ litres: 2.75, gapKm: null });
  });

  it('counts the lights against the longest night and warns about the missing hours', () => {
    const H = 36e5;
    const t0 = Date.parse('2027-06-12T12:00:00Z');
    const plan = { start: t0, end: t0 + 40 * H, blocks: [] };
    // the night of the 12th: sunset 19:00, sunrise 05:00 next day (UTC ms) → 10 h in the dark
    const sun = (d) => ({ set: Date.parse(`${d}T19:00:00Z`), rise: Date.parse(`${d}T05:00:00Z`) });
    const items = [{ id: 'l1', name: 'Licht eins', runH: 6, chargeH: 4 }, { id: 'l2', name: 'Licht zwei', runH: 8, chargeH: null }, { id: 'x', name: 'Zelt' }];
    const c = ctx({ items, plan, sun, trip: { ...trip, entries: [{ itemId: 'l1' }, { itemId: 'l2' }, { itemId: 'x' }, { itemId: 'l1' }] } });
    const lc = lightsOf(c);
    expect(lc.lights.map((l) => l.id)).toEqual(['l1', 'l2']);
    expect(lc.burnH).toBe(14);
    expect(lc.nightH).toBeGreaterThan(0);
    expect(lc.missingH).toBe(Math.max(0, Math.round((lc.nightH - 14) * 10) / 10));
    // without the helmet light: less burn time, more missing
    const off = { ...c, stored: { planung: lightPatch({}, 'l2', false).planung } };
    expect(lightsOf(off).burnH).toBe(6);
    expect(lightsOf(off).missingH).toBeGreaterThan(lc.missingH);
    expect(autoOf(off).lights.state).toBe('warn');
    // no plan or no sun: the lights are listed, nothing is counted against a night
    expect(lightsOf(ctx({ items, trip: c.trip })).nightH).toBe(null);
    expect(autoOf(ctx({ items, trip: c.trip })).lights.state).toBe('begun');
    expect(lightPatch(lightPatch({}, 'l2', false), 'l2', true).planung.lightsOff).toEqual([]);
  });

  it('keeps a note per point and takes it away when it is empty', () => {
    const st = { planung: { ticks: { a: true } }, ...notePatch({}, 'lights', 'Nacht 2 mit Stirnlampe') };
    expect(st.planung.notes).toEqual({ lights: 'Nacht 2 mit Stirnlampe' });
    expect(notePatch(st, 'lights', '  ').planung.notes).toEqual({});
  });

  it('works out the day of a reminder from the start, and finds the ones that move with it', () => {
    expect(remindDay('2027-06-12', '1w')).toBe('2027-06-05');
    expect(remindDay('2027-06-12', '3d')).toBe('2027-06-09');
    expect(remindDay('2027-06-12', 'eve')).toBe('2027-06-11');
    expect(remindDay('', '3d')).toBe('');
    expect(remindDay('2027-06-12', 'day', '2027-05-01')).toBe('2027-05-01');
    expect(remindDay('2027-06-12', 'day', 'x')).toBe('');
    const st = { planung: { remind: { lights: { when: '3d', day: '2027-06-09', todoId: 't1' }, bike: { when: 'day', day: '2027-05-01', todoId: 't2' } } } };
    expect(remindsToMove(st, '2027-06-12')).toEqual([]);
    expect(remindsToMove(st, '2027-06-20')).toEqual([{ key: 'lights', day: '2027-06-17', todoId: 't1' }]);
    expect(remindsToMove(st, '')).toEqual([]);
    expect(remindPatch(st, 'lights', null).planung.remind).toEqual({ bike: st.planung.remind.bike });
    expect(planungOf(ctx({ stored: st })).find((p) => p.key === 'lights').remind.day).toBe('2027-06-09');
  });

  it('takes the planning of another race over: lists after yours, notes where you wrote none, nothing ticked off', () => {
    const other = { planung: { ticks: { tracker: true, hygiene: true }, lists: { bottles: [{ id: 'o1', text: 'Flasche', l: 0.75, done: true }, { id: 'o2', text: 'Trinkblase', l: 2, done: true }], hygiene: [{ id: 'o3', text: 'Zahnbürste', l: null, done: true }] }, notes: { lights: 'Stirnlampe', bike: 'Kette neu' }, lightsOff: ['l3'], remind: { lights: { when: '3d', day: '2026-06-09', todoId: 't9' }, bike: { when: 'day', day: '2026-05-01', todoId: 't8' } } } };
    const mine = { planung: { lists: { bottles: [{ id: 'm1', text: 'flasche', l: 1, done: false }] }, notes: { bike: 'Meine Notiz' }, ticks: { hygiene: true } } };
    expect(takeCounts(other)).toEqual({ lists: 3, notes: 2, ticks: 2, lights: 1, hidden: 0, remind: 1 });
    expect(takeCounts({})).toEqual({ lists: 0, notes: 0, ticks: 0, lights: 0, hidden: 0, remind: 0 });
    let k = 0;
    const r = takeOverPlan(mine, other, { lists: true, notes: true, ticks: true, lights: true, remind: true }, () => `n${++k}`);
    const pl = r.patch.planung;
    expect(pl.lists.bottles.map((x) => x.text)).toEqual(['flasche', 'Trinkblase']); // «Flasche» is already there by name
    expect(pl.lists.bottles.every((x) => x.done === false)).toBe(true);
    expect(pl.lists.hygiene).toEqual([{ id: 'n2', text: 'Zahnbürste', l: null, done: false }]);
    expect(pl.notes).toEqual({ bike: 'Meine Notiz', lights: 'Stirnlampe' }); // yours stays
    expect(pl.ticks).toEqual({ hygiene: true, tracker: true });
    expect(pl.lightsOff).toEqual(['l3']);
    expect(r.reminds).toEqual([{ key: 'lights', when: '3d' }]); // an own date does not come along
    expect(r.n).toBe(2 + 1 + 1 + 1 + 1);
    // only what you choose; the old record stays as it is
    const part = takeOverPlan(mine, other, { notes: true });
    expect(part.patch.planung.lists).toEqual(mine.planung.lists);
    expect(part.patch.planung.ticks).toEqual({ hygiene: true });
    expect(part.reminds).toEqual([]);
    expect(takeOverPlan({}, {}, { lists: true, notes: true, ticks: true, lights: true, remind: true }).n).toBe(0);
  });

  it('keeps named states of the planning, puts one back and leaves the others', () => {
    const now = { planung: { ticks: { hygiene: true }, lists: { bottles: [{ id: 'a', text: 'Flasche', l: 0.75, done: true }] }, notes: { bike: 'Kette' }, lightsOff: ['l1'], remind: { bike: { when: '3d', day: '2027-06-09', todoId: 't1' }, lights: { when: 'day', day: '2027-05-30', todoId: 't2' } } } };
    // a state keeps no to-do id and no day for a reminder that counts from the start
    const d = snapData(now);
    expect(d.remind).toEqual({ bike: { when: '3d', day: '' }, lights: { when: 'day', day: '2027-05-30' } });
    let next = { ...now, ...addSnap(now, '  Vor dem Training  ', 's1', '2027-05-01T10:00:00Z', 'Stand') };
    next = { ...next, ...addSnap(next, '', 's2', '2027-05-02T10:00:00Z', 'Stand 2 Mai') };
    expect(snapsOf(next).map((x) => x.name)).toEqual(['Stand 2 Mai', 'Vor dem Training']); // newest first, empty name → fallback
    expect(snapCounts(snapsOf(next)[1])).toEqual({ ticks: 1, things: 1, notes: 1, remind: 2 });
    // a state does not hold the states (no nesting)
    expect(snapsOf(next)[0].data.snaps).toBeUndefined();
    // change things, then put the first state back
    const changed = { ...next, planung: { ...next.planung, ticks: {}, lists: {}, notes: {}, remind: {} } };
    const r = restoreSnap(changed, 's1');
    const pl = r.patch.planung;
    expect(pl.ticks).toEqual({ hygiene: true });
    expect(pl.lists.bottles.map((x) => x.text)).toEqual(['Flasche']);
    expect(pl.notes).toEqual({ bike: 'Kette' });
    expect(pl.lightsOff).toEqual(['l1']);
    expect(pl.remind).toEqual({}); // the to-dos are made again by the caller
    expect(r.reminds).toEqual([{ key: 'bike', when: '3d', day: '' }, { key: 'lights', when: 'day', day: '2027-05-30' }]);
    expect(snapsOf({ planung: pl }).length).toBe(2); // both states stay
    expect(r.drop).toEqual([]);
    expect(restoreSnap(next, 's1').drop.sort()).toEqual(['t1', 't2']); // the to-dos of the reminders you have now go
    expect(restoreSnap(next, 'nope')).toBeNull();
    // rename and delete
    expect(snapsOf({ planung: renameSnap(next, 's1', 'Nach dem Test').planung }).map((x) => x.name)).toContain('Nach dem Test');
    expect(renameSnap(next, 's1', '   ')).toEqual({});
    expect(snapsOf({ planung: removeSnap(next, 's1').planung }).map((x) => x.id)).toEqual(['s2']);
    expect(snapsOf({}).length).toBe(0);
  });
});

describe('what the real rides show (idea 3.1: observation only)', () => {
  // a fixed sun: light from 05:00 to 17:00 UTC, dark from 17:00 to 05:00 the next day
  const sunAt = (lat, lon, day) => ({ rise: Date.parse(`${day}T05:00:00Z`) + (lon > 100 ? 6 * 36e5 : 0), set: Date.parse(`${day}T17:00:00Z`) + (lon > 100 ? 6 * 36e5 : 0) });
  const home = { lat: 47, lon: 8 };
  const act = (id, day, km, over = {}) => ({ id, day, km, kind: 'bike', trainer: false, commute: false, start: `${day}T08:00:00Z`, movingS: km * 150, elapsedS: km * 170, ...over });
  const plan = { start: Date.parse('2027-06-12T06:00:00Z'), end: Date.parse('2027-06-14T20:00:00Z'), blocks: [], days: [{ day: '2027-06-12', km: 120 }, { day: '2027-06-13', km: 190 }, { day: '2027-06-14', km: 160 }] };
  const base = { today: '2027-05-01', plan, sunAt, home, trips: [], stored: {} };

  it('shows nothing without rides', () => {
    expect(seenOf({ ...base, acts: [], rides: [] })).toEqual({});
    expect(planungOf(ctx({ ...base })).every((p) => p.seen === null)).toBe(true);
  });

  it('counts the long rides of the last 8 weeks, without a verdict', () => {
    const acts = [act('a', '2027-04-20', 80), act('b', '2027-04-10', 55), act('c', '2027-02-01', 90), act('d', '2027-04-22', 30)];
    expect(seenOf({ ...base, acts }).training).toEqual({ text: '{n} rides of 40 km or more in the last 8 weeks, {km} km in all', args: { n: 2, km: 135 } });
    expect(seenOf({ ...base, acts: [acts[0]] }).training.text).toBe('One ride of 40 km or more in the last 8 weeks, {km} km');
  });

  it('sets the longest loaded ride next to the longest planned day', () => {
    const acts = [act('a', '2027-04-02', 142), act('b', '2027-04-20', 160)];
    // a two-day trip makes its days loaded; the 142 km ride lies on its first day
    const trips = [{ id: 't', startDate: '2027-04-02', days: 2 }];
    expect(seenOf({ ...base, acts, trips }).long).toEqual({ text: 'Longest loaded ride {km} km, planned {plan} km', args: { km: 142, plan: 190 } });
    // marked by hand
    expect(seenOf({ ...base, acts, stored: { loadedIds: ['b'] } }).long.args.km).toBe(160);
    // no loaded ride: the longest ride, said so
    expect(seenOf({ ...base, acts }).long).toEqual({ text: 'Longest ride {km} km, planned {plan} km', args: { km: 160, plan: 190 } });
    // no plan: no planned value
    expect(seenOf({ ...base, plan: null, acts }).long).toEqual({ text: 'Longest ride {km} km', args: { km: 160 } });
  });

  it('counts the rides that went into the dark, not the trainer and not the way to work, with the longest stretch', () => {
    const acts = [
      act('a', '2027-04-10', 60, { start: '2027-04-10T14:00:00Z', elapsedS: 5 * 3600 }), // 17:00 to 19:00 dark: 2 h
      act('b', '2027-04-12', 60, { start: '2027-04-12T03:00:00Z', elapsedS: 4 * 3600 }), // 03:00 to 05:00 dark: 2 h
      act('c', '2027-04-14', 60, { start: '2027-04-14T08:00:00Z', elapsedS: 5 * 3600 }), // daylight
      act('d', '2027-04-16', 60, { start: '2027-04-16T15:00:00Z', elapsedS: 3 * 3600, trainer: true }),
      act('e', '2027-04-18', 60, { start: '2027-04-18T15:00:00Z', elapsedS: 3 * 3600, commute: true }),
      act('f', '2027-04-20', 60, { start: '2027-04-20T14:00:00Z', elapsedS: 3.2 * 3600 }), // 17:00 to 17:12: under 30 min
      act('g', '2027-04-22', 60, { start: '2027-04-22T15:00:00Z', elapsedS: 6 * 3600 }), // 17:00 to 21:00 dark: 4 h
    ];
    expect(seenOf({ ...base, acts }).nights).toEqual({ text: '{n} rides in the dark in the last year, the longest {h} h in the dark', args: { n: 3, h: 4 } });
    expect(seenOf({ ...base, acts: [acts[0]] }).nights).toEqual({ text: 'One ride in the dark in the last year, {h} h in the dark', args: { h: 2 } });
    // without the sun nothing is said about the dark; rides without a time or a place never count
    expect(seenOf({ ...base, sunAt: null, acts }).nights).toBeUndefined();
    expect(seenOf({ ...base, home: null, acts }).nights).toBeUndefined();
    expect(seenOf({ ...base, acts: [], rides: [{ id: 'r', date: '2027-04-10', km: 90 }] }).nights).toBeUndefined();
  });

  it('judges the dark where the ride began, not at the start of the race', () => {
    // the line of a ride: one point far in the east (lon 120), where this fixed sun sets six hours later
    const east = '_p~iF~ps|U'; // encoded (38.5, -120.2): only the first point counts, its longitude decides below
    const far = { id: 'x', day: '2027-04-10', km: 60, kind: 'bike', trainer: false, commute: false, start: '2027-04-10T14:00:00Z', movingS: 5 * 3600, elapsedS: 5 * 3600, line: east };
    const seenAt = (lon) => seenOf({ ...base, acts: [far], sunAt: (la, lo, day) => sunAt(la, lon, day) }).nights;
    expect(seenAt(8)?.args.h).toBe(2); // sunset 17:00 UTC: the last 2 h are dark
    expect(seenAt(120)).toBeUndefined(); // sunset 23:00 UTC: the ride is over before
    // a ride with a line and no home place still counts (the line gives the place)
    expect(seenOf({ ...base, home: null, acts: [far] }).nights?.args.h).toBe(2);
  });

  it('uses the start time of recorded rides too', () => {
    const rides = [{ id: 'r1', date: '2027-04-10', startAt: '2027-04-10T14:00:00.000Z', km: 80, totalH: 5, movingH: 4.5 }];
    expect(seenOf({ ...base, acts: [], rides }).nights?.args.h).toBe(2);
  });

  it('adds recorded rides to the longest ride and puts the lines on the points; the state stays as it was', () => {
    const rides = [{ id: 'r1', date: '2027-04-05', km: 150 }];
    const pts = planungOf(ctx({ ...base, acts: [], rides }));
    const long = pts.find((p) => p.key === 'long');
    expect(long.seen).toEqual({ text: 'Longest ride {km} km, planned {plan} km', args: { km: 150, plan: 190 } });
    expect(long.state).toBe('open');
    expect(pts.find((p) => p.key === 'bike').seen).toBeNull();
  });
});

describe('hiding points of the planning (Noah 10.12.2026 «2a»)', () => {
  it('a hidden point is not counted, and nothing of it is lost', () => {
    const stored = { planung: { ticks: { hygiene: true }, notes: { tracker: 'Spot mitnehmen' } } };
    const all = planungOf(ctx({ stored }));
    expect(countOf(all)).toMatchObject({ done: 1, of: 21 });
    const hidden = { ...stored, ...hidePatch(stored, 'hygiene', true), ...{} };
    const pts = planungOf(ctx({ stored: { ...stored, planung: hidePatch(stored, 'tracker', true).planung } }));
    expect(pts.find((p) => p.key === 'tracker').hidden).toBe(true);
    expect(countOf(pts)).toMatchObject({ done: 1, of: 20 });
    // the ticked point hidden: the done count goes down with it, its tick stays in the record
    const h2 = hidePatch(stored, 'hygiene', true);
    expect(countOf(planungOf(ctx({ stored: { ...stored, ...h2 } })))).toMatchObject({ done: 0, of: 20 });
    expect(h2.planung.ticks.hygiene).toBe(true);
    expect(hidden.planung.hidden).toEqual({ hygiene: true });
    // bring it back
    const back = hidePatch({ ...stored, ...h2 }, 'hygiene', false);
    expect(hiddenOf({ ...stored, ...back })).toEqual({});
    expect(countOf(planungOf(ctx({ stored: { ...stored, ...back } })))).toMatchObject({ done: 1, of: 21 });
  });

  it('knows only real points and ignores junk', () => {
    expect(hiddenOf({ planung: { hidden: { tracker: true, nonsense: true, route: false } } })).toEqual({ tracker: true });
    expect(hiddenOf({ planung: { hidden: ['tracker'] } })).toEqual({});
    expect(hiddenOf({})).toEqual({});
  });

  it('a group with every point hidden counts 0 of 0', () => {
    const keys = POINTS.filter((p) => p.group === 'train').map((p) => p.key);
    let stored = {};
    for (const k of keys) stored = { ...stored, ...hidePatch(stored, k, true) };
    const c = countOf(planungOf(ctx({ stored })));
    expect(c.groups.find((g) => g.key === 'train')).toMatchObject({ done: 0, of: 0 });
    expect(c.of).toBe(21 - keys.length);
  });

  it('is kept in a state and taken over from another race', () => {
    const stored = { planung: { hidden: { tracker: true, nights: true } } };
    expect(snapData(stored).hidden).toEqual({ tracker: true, nights: true });
    const withSnap = { ...stored, ...addSnap(stored, 'Tagesrennen', 's1', '2027-05-01T10:00:00Z', 'x') };
    const changed = { ...withSnap, ...hidePatch(withSnap, 'tracker', false) };
    expect(hiddenOf(changed)).toEqual({ nights: true });
    expect(hiddenOf({ ...changed, ...restoreSnap(changed, 's1').patch })).toEqual({ tracker: true, nights: true });
    // take over: added to yours
    expect(takeCounts({ planung: { hidden: { tracker: true } } }).hidden).toBe(1);
    const res = takeOverPlan({ planung: { hidden: { nights: true } } }, { planung: { hidden: { tracker: true } } }, { hidden: true });
    expect(res.patch.planung.hidden).toEqual({ nights: true, tracker: true });
  });

  it('keeps a count with the race for the race row, and says nothing before there is something to say', () => {
    const pts = planungOf(ctx({ stored: { planung: { ticks: { hygiene: true } } } }));
    expect(sumPatch({}, planungOf(ctx()))).toBeNull(); // nothing done, nothing kept yet
    const patch = sumPatch({ planung: { ticks: { hygiene: true } } }, pts);
    expect(patch.planung.sum).toEqual({ done: 1, of: 21 });
    expect(sumPatch({ planung: { ticks: { hygiene: true }, sum: { done: 1, of: 21 } } }, pts)).toBeNull(); // unchanged: no write
    expect(sumOf({ planung: { sum: { done: 12, of: 21 } } })).toEqual({ done: 12, of: 21 });
    expect(sumOf({ planung: { sum: { done: 'x' } } })).toBeNull();
    expect(sumOf({})).toBeNull();
    // after hiding a point the kept count follows
    const hid = planungOf(ctx({ stored: { planung: { ticks: { hygiene: true }, hidden: { tracker: true }, sum: { done: 1, of: 21 } } } }));
    expect(sumPatch({ planung: { sum: { done: 1, of: 21 } } }, hid).planung.sum).toEqual({ done: 1, of: 20 });
  });
});

describe('what the briefing sheet takes from the planning', () => {
  const H = 36e5;
  const t0 = Date.parse('2027-06-12T12:00:00Z');
  const plan = { start: t0, end: t0 + 40 * H, blocks: [] };
  const sun = (d) => ({ set: Date.parse(`${d}T19:00:00Z`), rise: Date.parse(`${d}T05:00:00Z`) });
  const items = [{ id: 'l1', name: 'Front', runH: 6, chargeH: 4 }];
  const stored = {
    planung: {
      lists: { bottles: [{ id: 'a', text: 'Bottle big', l: 0.75, done: true }, { id: 'b', text: 'Bottle small', l: null, done: false }], mounts: [{ id: 'c', text: 'Cage left', l: null, done: false }], hygiene: [] },
      notes: { tracker: 'Take the Spot', hygiene: 'Wet wipes', bad: 'x' },
    },
  };

  it('lists, notes and lights, in the order of the planning', () => {
    const b = briefOf(ctx({ stored, items, plan, sun, trip: { ...trip, entries: [{ itemId: 'l1' }] } }));
    expect(b.lists.map((l) => l.key)).toEqual(['bottles', 'mounts']);
    expect(b.lists[0].items.map((r) => [r.text, r.l, r.done])).toEqual([['Bottle big', 0.75, true], ['Bottle small', null, false]]);
    expect(b.notes.map((n) => n.key)).toEqual(['hygiene', 'tracker']);
    expect(b.lights.items.map((l) => l.name)).toEqual(['Front']);
    expect(b.lights.nightH).toBeGreaterThan(0);
  });

  it('a hidden point stays off the sheet, a light you switched off too', () => {
    const hid = { planung: { ...stored.planung, hidden: { mounts: true, tracker: true }, lightsOff: ['l1'] } };
    const b = briefOf(ctx({ stored: hid, items, plan, sun, trip: { ...trip, entries: [{ itemId: 'l1' }] } }));
    expect(b.lists.map((l) => l.key)).toEqual(['bottles']);
    expect(b.notes.map((n) => n.key)).toEqual(['hygiene']);
    expect(b.lights).toBeNull();
  });

  it('an empty planning gives an empty sheet part', () => {
    expect(briefOf(ctx({}))).toEqual({ lists: [], notes: [], lights: null });
  });
});

describe('what was missing in earlier races (Noah 12.12.2026 «7»)', () => {
  const trips = [
    { id: 'r-old', title: 'Race 2025', startDate: '2025-06-14', days: 3, kind: 'race' },
    { id: 'r-last', title: 'Race 2026', startDate: '2026-06-13', days: 3, kind: 'race' },
    { id: 'r-next', title: 'Race 2027', startDate: '2027-06-12', days: 3, kind: 'race' },
  ];
  const races = {
    'r-old': { lacked: [{ id: 'a', point: 'lights', text: 'Spare light' }] },
    'r-last': { lacked: [{ id: 'b', point: 'bottles', text: ' Third bottle ' }, { id: 'c', point: 'nonsense', text: 'Chain lube' }, { id: 'd', point: 'lights', text: '   ' }, { text: 'no id' }] },
    'r-next': {},
  };
  it('reads only the safe entries of a race', () => {
    expect(lackedOf(races['r-last'])).toEqual([{ id: 'b', point: 'bottles', text: 'Third bottle' }, { id: 'c', point: '', text: 'Chain lube' }]);
    expect(lackedOf({})).toEqual([]);
    expect(lackedOf({ lacked: 'x' })).toEqual([]);
  });
  it('collects the earlier races, the newest first, and leaves the race itself out', () => {
    const rows = lackedPast({ trip: trips[2], trips, races, today: '2026-12-12' });
    expect(rows.map((r) => [r.title, r.point, r.text])).toEqual([['Race 2026', 'bottles', 'Third bottle'], ['Race 2026', '', 'Chain lube'], ['Race 2025', 'lights', 'Spare light']]);
    // the race of last year does not see itself
    expect(lackedPast({ trip: trips[1], trips, races, today: '2026-12-12' }).map((r) => r.tripId)).toEqual(['r-old']);
    // a race that has not happened yet gives nothing
    expect(lackedPast({ trip: trips[2], trips, races, today: '2026-01-01' }).map((r) => r.tripId)).toEqual(['r-old']);
  });
  it('groups by point and names each text once', () => {
    const rows = lackedPast({ trip: trips[2], trips, races, today: '2026-12-12' });
    expect(Object.keys(lackedByPoint(rows))).toEqual(['bottles', '', 'lights']);
    expect(lackedTexts([{ text: 'Spare light' }, { text: 'spare light' }, { text: 'Lube' }])).toEqual(['spare light', 'Lube']);
  });
  it('reads «too much» from its own field and never mixes it with «missing»', () => {
    const r2 = { 'r-old': { lacked: [{ id: 'a', point: 'lights', text: 'Spare light' }], excess: [{ id: 'x', point: 'bottles', text: 'Second jacket' }] }, 'r-last': {}, 'r-next': {} };
    expect(excessOf(r2['r-old'])).toEqual([{ id: 'x', point: 'bottles', text: 'Second jacket' }]);
    expect(excessOf({ lacked: [{ id: 'a', text: 'x' }] })).toEqual([]);
    expect(excessOf({ excess: 'x' })).toEqual([]);
    expect(excessPast({ trip: trips[2], trips, races: r2, today: '2026-12-12' }).map((r) => [r.title, r.point, r.text])).toEqual([['Race 2025', 'bottles', 'Second jacket']]);
    expect(lackedPast({ trip: trips[2], trips, races: r2, today: '2026-12-12' }).map((r) => r.text)).toEqual(['Spare light']);
  });
});

describe('every point says where it comes from and when it is done (Noah 16.12.2026, P1)', () => {
  it('has a source and a definition of done for each of the points, in words only', () => {
    for (const p of POINTS) {
      expect(SOURCE_DONE[p.key], p.key).toBeTruthy();
      expect(SOURCE_DONE[p.key].source.endsWith('|planung')).toBe(true);
      expect(SOURCE_DONE[p.key].done.endsWith('|planung')).toBe(true);
    }
    expect(Object.keys(SOURCE_DONE).sort()).toEqual(POINTS.map((p) => p.key).sort());
  });
});

describe('the planning says only what is known (Noah 16.12.2026 «1a 2a 3a 4a 5jetzt»)', () => {
  const items = [
    { id: 'l1', name: 'Frontlicht Beispiel', category: 'light', runH: 10, weightG: 120 },
    { id: 'e1', name: 'Powerbank Beispiel', category: 'elec', weightG: 300 },
    { id: 'e2', name: 'Kabel Beispiel', category: 'elec' },
    { id: 't1', name: 'Zange Beispiel', category: 'tools' },
  ];
  const withEntries = (entries, over = {}) => ctx({ items, trip: { ...trip, entries }, ...over });

  it('a route far from the race list is a warning, a close one is not', () => {
    expect(autoOf(ctx({ stored: { route: { km: 128 }, atlas: { km: 300 } } })).route).toMatchObject({ state: 'warn', args: { km: 128, list: 300 } });
    expect(autoOf(ctx({ stored: { route: { km: 290 }, atlas: { km: 300 } } })).route.state).toBe('begun');
    expect(autoOf(ctx({ stored: { route: { km: 128 } } })).route.state).toBe('begun'); // no length in the list: nothing to compare
  });

  it('registration, bike and own numbers are never green by themselves', () => {
    const out = autoOf(ctx({ bike: { id: 'b1', name: 'Velo Beispiel' }, stored: { atlas: { registered: true }, assume: { kmh: 22 } } }));
    expect(out.register.state).toBe('begun');
    expect(out.bike.state).toBe('begun');
    expect(out.hours.state).toBe('begun');
    // your tick still makes the point done
    const pts = planungOf(ctx({ stored: { atlas: { registered: true }, planung: { ticks: { register: true } } } }));
    expect(pts.find((p) => p.key === 'register')).toMatchObject({ state: 'done', ticked: true });
  });

  it('with a route that is not clear, sleep and supply do not turn green by themselves', () => {
    const clear = autoOf(ctx({ stored: { route: { km: 300 }, atlas: { km: 300 }, way: 'hotel' } }));
    expect(clear.sleep.state).toBe('done');
    const off = autoOf(ctx({ stored: { route: { km: 128 }, atlas: { km: 300 }, way: 'hotel' } }));
    expect(off.sleep).toMatchObject({ state: 'begun', text: expect.stringMatching(/Route not clear/) });
  });

  it('a bottle cage with many things is a warning at the point Bags', () => {
    const entries = Array.from({ length: 8 }, (_, i) => ({ itemId: 't1', slot: 'cage1', packed: false, id: i }));
    expect(autoOf(withEntries(entries)).bags).toMatchObject({ state: 'warn', args: { n: 8 } });
    expect(autoOf(withEntries(entries.slice(0, 3))).bags.state).toBe('begun');
  });

  it('lights: none, or only one end named, is a warning', () => {
    expect(autoOf(withEntries([{ itemId: 'e1', slot: 'frame' }])).lights).toMatchObject({ state: 'warn', text: expect.stringMatching(/No light/) });
    expect(autoOf(withEntries([{ itemId: 'l1', slot: 'bar' }])).lights).toMatchObject({ state: 'warn', text: expect.stringMatching(/rear light is not/) });
    // without any list the point stays quiet
    expect(autoOf(ctx()).lights).toBeUndefined();
  });

  it('tracker: says what the list holds, never green', () => {
    expect(autoOf(withEntries([{ itemId: 'e1', slot: 'frame' }])).tracker.state).toBe('open');
    const own = [{ id: 'k1', name: 'GPS Tracker Beispiel', category: 'elec', weightG: 90 }];
    expect(autoOf(ctx({ items: own, trip: { ...trip, entries: [{ itemId: 'k1', slot: 'frame' }] } })).tracker).toMatchObject({ state: 'begun', args: { name: 'GPS Tracker Beispiel' } });
    expect(autoOf(ctx()).tracker).toBeUndefined();
  });

  it('weights: unknown ones are counted at electronics, repair and the loaded bike', () => {
    const out = autoOf(withEntries([{ itemId: 'e1', slot: 'frame' }, { itemId: 'e2', slot: 'frame' }, { itemId: 't1', slot: 'tool' }]));
    expect(out.electronics).toMatchObject({ state: 'open', args: { n: 1, m: 2 } });
    expect(out.repair).toMatchObject({ args: { n: 1, m: 1 } });
    expect(out.weigh).toMatchObject({ state: 'open', args: { n: 2 } });
  });

  // Noah «1-5a» 18.12.2026 (Klicktest Rennplanung): no row says only «nothing yet», and a jump lands where the point lives
  it('every point but the route (it says its own) has a next step to show while the race knows nothing about it', () => {
    for (const p of POINTS.filter((x) => x.key !== 'route')) expect(NEXT_STEP[p.key], p.key).toMatch(/\|planung$/);
    const row = planungOf(ctx()).find((p) => p.key === 'hygiene');
    expect(row).toMatchObject({ text: '', hint: NEXT_STEP.hygiene });
    // a point with a state of its own has no extra hint
    expect(planungOf(ctx({ stored: { route: { km: 500 } } })).find((p) => p.key === 'route').hint).toBe('');
  });

  it('the race check points name their sheet or card, so the page opens there', () => {
    const at = (key) => planungOf(ctx()).find((p) => p.key === key).href;
    expect(at('bags')).toBe('#/racecheck/trip-1?sheet=setup');
    expect(at('wear')).toBe('#/racecheck/trip-1?sheet=liste');
    expect(at('nights')).toBe('#/racecheck/trip-1?sheet=nacht');
    expect(at('bikecheck')).toBe('#/racecheck/trip-1?to=countdown');
    expect(hrefOf('check', 'trip-1', { sheet: 'setup' })).toBe('#/racecheck/trip-1?sheet=setup');
  });

  it('registration shows the day the paperwork names, and what you ticked there', () => {
    const reg = (over) => autoOf(ctx(over)).register;
    expect(reg({})).toMatchObject({ state: 'open', due: { day: '2027-03-14' } });
    expect(reg({ stored: { papers: [{ id: 'pp-signup', text: 'Registration', daysBefore: 90, done: true }] } })).toMatchObject({ state: 'begun' });
    expect(reg({ stored: { atlas: { registered: true } } })).toMatchObject({ text: expect.stringContaining('race list') });
    expect(reg({ trip: { ...trip, startDate: '' } })).toBeUndefined();
  });
});
