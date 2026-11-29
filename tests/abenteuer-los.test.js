// Bereich: Neuland, Träume und Abenteuer
// «Los»: from a good day to a planned ride, each part switchable. Fictional bikes, trips and dreams only.
import './setup/de.js';
import { describe, it, expect, beforeEach } from 'vitest';
import 'fake-indexeddb/auto';
import { lang } from '../src/lib/i18n.svelte.js';
import { createDb } from '../src/lib/db.js';
import { DREAMS_KEY } from '../src/lib/dreams.js';
import { MERKEN_KEY } from '../src/lib/merkendb.js';
import { hoursOf, nameOf, vorschlag, losAnlegen } from '../src/lib/abenteuer/los.js';

const bikes = [{ id: 'b1', name: 'test_data_gtp_ Scale', setup: { seat: 'bag1' }, slots: ['seat'] }];
const day = '2026-12-05';
const lage = (f = {}) => ({ day, kind: 'runde', window: { from: '09:00', to: '15:00', minutes: 330 }, ...f });
const forecast = { days: [{ date: day, min: 0, max: 6, rainMm: 0, rainPct: 10 }] };
let db;
beforeEach(() => {
  db = createDb(`ab-los-${Math.random().toString(36).slice(2)}`);
});

describe('the proposal', () => {
  it('riding hours from the window: half hours, between 1.5 and 6', () => {
    expect(hoursOf(330)).toBe(5.5);
    expect(hoursOf(700)).toBe(6);
    expect(hoursOf(40)).toBe(1.5);
    expect(hoursOf(null)).toBe(1.5);
  });
  it('the name: the dream, or what the day is good for, with the date, and a free one', () => {
    const was = lang.v;
    lang.v = 'de';
    try {
      expect(nameOf(lage({ kind: 'nebel' }), null)).toBe('Nebelmeer-Runde 5.12.');
      expect(nameOf(lage(), null)).toBe('Abenteuer-Runde 5.12.');
      expect(nameOf(lage(), { title: 'test_data_gtp_ Jura' })).toBe('test_data_gtp_ Jura 5.12.');
      expect(nameOf(lage(), { title: 'test_data_gtp_ Jura' }, [{ title: 'test_data_gtp_ Jura 5.12.' }])).toBe('test_data_gtp_ Jura 5.12. (2)');
    } finally {
      lang.v = was;
    }
  });
  it('no bike: no proposal', () => {
    expect(vorschlag({ lage: lage(), bikes: [], trips: [], forecast })).toBeNull();
  });
  it('the bike, the weather of the day and the parts; a dream adds its own part', () => {
    const v = vorschlag({ lage: lage(), bikes, trips: [], forecast });
    expect(v).toMatchObject({ day, hours: 5.5, wxFrom: 'forecast', wx: { min: 0, max: 6 } });
    expect(v.bike.id).toBe('b1');
    expect(v.parts.map((p) => p.key)).toEqual(['trip', 'remind']);
    expect(vorschlag({ lage: lage(), traum: { id: 'd1', title: 'x' }, bikes, trips: [], forecast }).parts.map((p) => p.key)).toEqual(['trip', 'remind', 'dream']);
  });
  it('without a forecast the day has no weather set', () => {
    const v = vorschlag({ lage: lage(), bikes, trips: [], forecast: null });
    expect(v.wxFrom).toBeNull();
    expect(v.wx.min).toBeNull();
  });
});

describe('making it', () => {
  const items = [{ id: 'i1', name: 'test_data_gtp_ Pump', standard: true, owned: 'yes' }];
  const dreams = { dreams: [{ id: 'd1', title: 'test_data_gtp_ Jura', kind: 'hills', days: 1 }] };

  it('the trip is made on the day with the hours and the weather; the reminder is the evening before', async () => {
    const plan = vorschlag({ lage: lage(), bikes, trips: [], forecast });
    const r = await losAnlegen(db, { plan, sel: ['trip', 'remind'], items, now: new Date(2026, 11, 3, 12, 0) });
    const saved = await db.trips.toArray();
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ startDate: day, days: 1, hours: 5.5, bikeId: 'b1' });
    const todos = (await db.settings.get(MERKEN_KEY)).value;
    expect(todos).toHaveLength(1);
    expect(todos[0]).toMatchObject({ due: day, remind: { at: '18:00', before: 1 } });
    expect(todos[0].text).toContain(plan.title);
    await r.undo();
    expect(await db.trips.count()).toBe(0);
    expect((await db.settings.get(MERKEN_KEY)).value).toEqual([]);
  });
  it('a part taken off is not made', async () => {
    const plan = vorschlag({ lage: lage(), bikes, trips: [], forecast });
    await losAnlegen(db, { plan, sel: ['trip'], items });
    expect(await db.trips.count()).toBe(1);
    expect(await db.settings.get(MERKEN_KEY)).toBeUndefined();
    await losAnlegen(db, { plan, sel: ['remind'], items });
    expect(await db.trips.count()).toBe(1);
    expect((await db.settings.get(MERKEN_KEY)).value).toHaveLength(1);
  });
  it('nothing chosen makes nothing; a dream is not linked without a trip', async () => {
    await db.settings.put({ key: DREAMS_KEY, value: dreams });
    const plan = vorschlag({ lage: lage(), bikes, trips: [], forecast });
    const r = await losAnlegen(db, { plan, sel: ['dream'], traum: dreams.dreams[0], items });
    expect(r.trip).toBeNull();
    expect(await db.trips.count()).toBe(0);
    expect((await db.settings.get(DREAMS_KEY)).value.dreams[0].tripId).toBeUndefined();
  });
  it('the dream is marked as planned, and Undo gives it back', async () => {
    await db.settings.put({ key: DREAMS_KEY, value: dreams });
    const traum = dreams.dreams[0];
    const plan = vorschlag({ lage: lage(), traum, bikes, trips: [], forecast });
    const r = await losAnlegen(db, { plan, sel: ['trip', 'dream'], traum, items });
    const trip = (await db.trips.toArray())[0];
    expect((await db.settings.get(DREAMS_KEY)).value.dreams[0].tripId).toBe(trip.id);
    await r.undo();
    expect((await db.settings.get(DREAMS_KEY)).value.dreams[0].tripId).toBeUndefined();
  });
});
