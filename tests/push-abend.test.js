// Bereich: Erinnerungen und Push
// «Der Abend davor» (Noah «1a 2a 3a» 13.12.2026): the message the evening before a planned trip (src/lib/push/abend.js, schedule.js). Fictional data only.
import { describe, it, expect } from 'vitest';
import { buildList, KINDS, atMs, EVE_STD } from '../src/lib/push/schedule.js';
import { abendFacts, abendBody, abendUrl, rainOf, chainOf, savedDay, hasNews, MAX_BODY } from '../src/lib/push/abend.js';
import de from '../src/lib/i18n/de/index.js';

const now = new Date(2026, 9, 20, 10, 0); // Tuesday 20 Oct 2026, 10:00
const allOn = { on: true, kinds: Object.fromEntries(KINDS.map((k) => [k.key, true])), morning: false };
const dry = Array(24).fill(0);
const wetFrom = (h) => dry.map((_, i) => (i >= h ? 70 : 0));
const bike = (km, lubedAt) => ({ id: 'b1', name: 'Gravel', km, parts: [{ key: 'chain', history: [{ date: '2026-09-01', km: lubedAt, action: 'service', result: 'done' }] }] });
const trip = (extra = {}) => ({ id: 't1', title: 'Einsiedeln', status: 'planned', startDate: '2026-10-21', bikeId: 'b1', route: { km: 85 }, entries: [{ itemId: 'e1' }, { itemId: 'e2' }], ...extra });
const gear = [
  { id: 'e1', name: 'Edge', category: 'elec' },
  { id: 'e2', name: 'Licht', category: 'light' },
];
const list = (over = {}, tr = trip()) => buildList({ trips: [tr], repairs: [], bikes: [bike(1000, 690)], visits: [], gearItems: gear, settings: { push: allOn }, lastBackup: null, now, ...over });
const eve = (l) => l.items.find((i) => i.key.startsWith('eve:'));

describe('the evening before: the words', () => {
  it('says the tour, the rain from its hour, the chain and the devices in one message', () => {
    const e = eve(list({ abendForecast: { t1: { date: '2026-10-21', hourly: { p: wetFrom(14) } } } }));
    expect(e.title).toBe('The evening before|message');
    expect(e.body).toBe('Tomorrow 85 km: Einsiedeln. Rain from 14:00, so the rain jacket comes along. The chain wants oil: 310 km since the last time. Still to charge: Edge, Licht.');
    expect(e.url).toBe('#/pack?abend=t1');
    expect(e.at).toBe(atMs('2026-10-20', '20:00'));
  });
  it('is at 20:00 at the start and at the own time when set', () => {
    expect(EVE_STD).toBe(20 * 60);
    expect(eve(list({ settings: { push: allOn, ownValues: { eveRemindAt: 19 * 60 + 30 } } })).at).toBe(atMs('2026-10-20', '19:30'));
  });
  it('keeps the old words when there is nothing to add', () => {
    const l = list({ bikes: [bike(1000, 990)], gearItems: [] }, trip({ entries: [] }));
    expect(eve(l).body).toBe('Tomorrow: Einsiedeln. The evening-before check is waiting.');
  });
  it('a charged device is left out; all charged and nothing else keeps the old words', () => {
    const tr = trip({ charge: { e1: true } });
    expect(eve(list({ bikes: [bike(1000, 990)] }, tr)).body).toContain('Still to charge: Licht.');
    expect(eve(list({ bikes: [bike(1000, 990)] }, trip({ charge: { e1: true, e2: true } }))).body).toBe('Tomorrow: Einsiedeln. The evening-before check is waiting.');
  });
  it('names at most three devices and counts the rest', () => {
    const f = abendFacts({ trip: trip(), todo: ['A', 'B', 'C', 'D', 'E'] });
    expect(abendBody(f, 'Einsiedeln', (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]))).toContain('Still to charge: A, B, C +2.');
  });
  it('never passes 240 signs: whole lines are dropped from the end', () => {
    const f = abendFacts({ trip: trip(), day: { hourly: { p: wetFrom(9) } }, chain: { left: -10, every: 150 }, todo: ['Ein sehr langer Name eines Geraets', 'Noch ein sehr langer Name', 'Und ein dritter langer Name'] });
    const body = abendBody(f, 'Eine sehr lange Tour mit einem sehr langen Namen quer durch die ganze Schweiz', (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]));
    expect(body.length).toBeLessThanOrEqual(MAX_BODY);
    expect(body.startsWith('Tomorrow 85 km:')).toBe(true);
  });
  it('has no health value in the words (sleep stays on the page)', () => {
    const e = eve(list({ abendForecast: { t1: { date: '2026-10-21', hourly: { p: wetFrom(14) } } } }));
    expect(e.body).not.toMatch(/sleep|schlaf/i);
  });
  it('has German for every new text', () => {
    const f = abendFacts({ trip: trip(), day: { hourly: { p: wetFrom(14) } }, chain: { left: -10, every: 150 }, todo: ['Edge'] });
    const seen = [];
    abendBody(f, 'X', (s) => (seen.push(s), s));
    abendBody(abendFacts({ trip: trip({ route: null }), day: { rainMm: 4 } }), 'X', (s) => (seen.push(s), s));
    abendBody(abendFacts({ trip: trip() }), 'X', (s) => (seen.push(s), s));
    for (const s of [...seen, 'The evening before|message']) expect(de[s], s).toBeTruthy();
    for (const k of KINDS.filter((x) => x.key === 'eve')) expect(de[k.label] && de[k.hint]).toBeTruthy();
  });
});

describe('the evening before: the facts', () => {
  it('rain: the first wet riding hour, a dry day says nothing, a day without hours says maybe', () => {
    expect(rainOf({ hourly: { p: wetFrom(14) } }, 30)).toEqual({ hour: 14 });
    expect(rainOf({ hourly: { p: dry } }, 30)).toBeNull();
    expect(rainOf({ hourly: { p: dry.map((_, i) => (i === 3 ? 90 : 0)) } }, 30)).toBeNull(); // the night does not count
    expect(rainOf({ rainMm: 4, rainPct: 20 }, 30)).toEqual({ maybe: true });
    expect(rainOf({ rainMm: 0, rainPct: 10 }, 30)).toBeNull();
    expect(rainOf(null, 30)).toBeNull();
  });
  it('chain: only when it wants oil before or on the trip', () => {
    expect(chainOf({ left: -160, every: 150 }, trip())).toEqual({ since: 310 });
    expect(chainOf({ left: 100, every: 150 }, trip({ route: { km: 85 } }))).toEqual({ since: 50 }); // the 85 km of the tour reach it
    expect(chainOf({ left: 140, every: 150 }, trip({ route: { km: 85 } }))).toBeNull();
    expect(chainOf(null, trip())).toBeNull();
  });
  it('a saved forecast counts only while it is fresh', () => {
    const f = (at) => ({ fetchedAt: at, days: [{ date: '2026-10-21', rainMm: 3 }] });
    expect(savedDay(trip({ forecast: f('2026-10-19T20:00:00.000Z') }), now)).toMatchObject({ rainMm: 3 });
    expect(savedDay(trip({ forecast: f('2026-10-10T20:00:00.000Z') }), now)).toBeNull();
    expect(savedDay(trip(), now)).toBeNull();
  });
  it('hasNews: a tour alone is no news; the url encodes the id', () => {
    expect(hasNews(abendFacts({ trip: trip() }))).toBe(false);
    expect(abendUrl('a b')).toBe('#/pack?abend=a%20b');
  });
});
