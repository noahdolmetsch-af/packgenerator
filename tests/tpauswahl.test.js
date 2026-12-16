// Bereich: Training, Woche und Challenge
// «TrainingPeaks jede Woche auswählen» (Noah 13.12.2026 «1-5a»): the proposal of the week, the offer mode of the feed and the take/decline of offers.
// Everything is made up: a week like Noah's in shape (tennis, hockey, a bike-only feed), no real data.
import { describe, it, expect } from 'vitest';
import { proposeWeek, loadOf, HARD_MAX } from '../src/lib/training/tpauswahl.js';
import { mergeFeed, prefsOf, takeOffers, declineOffers, importIcs, TP_KEY, TP_CHOICE_KEY, readChoice, clearChoice, choiceOf } from '../src/lib/trainingpeaks.js';
import { PLAN_KEY } from '../src/lib/training.js';

const MON = '2026-12-14';
const day = (n) => new Date(Date.parse(`${MON}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const off = (id, d, name, mins, extra = {}) => ({ id, day: day(d), kind: 'bike', name, mins, zone: null, src: 'tp', ...extra });
const WEEK = [
  off('tp2-a', 1, 'K3 75 + Steady State 55', 130),
  off('tp2-b', 2, 'VO2max 53', 90),
  off('tp2-c', 3, 'Basemiles long', 310),
  off('tp2-d', 6, 'Active Recovery', 72),
];
const OWN = [
  { d: 1, load: 'H', mins: 90 }, // tennis Tuesday
  { d: 3, load: 'H', mins: 90 }, // tennis Thursday
  { d: 5, load: 'H', mins: 90 }, // ice hockey Saturday
];
const run = (o = {}) => proposeWeek({ offers: WEEK, own: OWN, goalMins: 660, monday: MON, today: '2026-12-13', ...o });
const pickOf = (r, id) => r.items.find((x) => x.id === id);

describe('how hard a workout is', () => {
  it('from the zone, else from the title', () => {
    expect(loadOf({ zone: 4, name: 'x' })).toBe('H');
    expect(loadOf({ zone: 2, name: 'x' })).toBe('L');
    expect(loadOf({ name: 'VO2max 53' })).toBe('H');
    expect(loadOf({ name: 'Active Recovery' })).toBe('L');
    expect(loadOf({ name: 'Basemiles long' })).toBe('L');
    expect(loadOf({ name: 'Steady State' })).toBe('M');
    expect(loadOf({ name: 'Ausfahrt' })).toBe('M');
  });
});

describe('the proposal of the week', () => {
  it('is the same every time', () => {
    expect(run()).toEqual(run());
  });
  it('keeps the hours of the week and the bike share', () => {
    const r = run();
    expect(r.ownMins + r.pickedMins).toBeLessThanOrEqual(660);
    expect(r.pickedMins).toBeLessThanOrEqual(Math.round(660 * 0.4));
  });
  it('never has two hard days in a row nor more than the maximum', () => {
    const r = run();
    const hardDays = new Set(OWN.filter((u) => u.load === 'H').map((u) => u.d));
    for (const x of r.items) if (x.pick && x.load === 'H') hardDays.add(Math.round((Date.parse(`${x.day}T12:00:00Z`) - Date.parse(`${MON}T12:00:00Z`)) / 864e5));
    const list = [...hardDays].sort((a, b) => a - b);
    expect(list.length).toBeLessThanOrEqual(HARD_MAX);
    for (let i = 1; i < list.length; i++) expect(list[i] - list[i - 1]).toBeGreaterThan(1);
  });
  it('leaves out a hard workout when the hard days are full, and says why', () => {
    const r = run({ goalMins: null, bikeShare: 1 });
    const vo2 = pickOf(r, 'tp2-b'); // Wednesday, between two hard days
    expect(vo2.pick).toBe(false);
    expect(vo2.why).toContain('hard');
  });
  it('gives every change a reason', () => {
    for (const x of run().items) {
      const o = WEEK.find((w) => w.id === x.id);
      if (x.pick && (x.day !== o.day)) expect(x.why).toContain('moved');
      if (x.pick && x.mins < o.mins) expect(x.why).toContain('shortened');
      if (!x.pick) expect(x.why.length).toBeGreaterThan(0);
    }
  });
  it('shortens an easy workout that does not fit the hours, never below the minimum', () => {
    const r = run({ goalMins: 420 });
    for (const x of r.items.filter((y) => y.pick)) expect(x.mins).toBeGreaterThanOrEqual(45);
    expect(r.ownMins + r.pickedMins).toBeLessThanOrEqual(420);
  });
  it('takes everything when there is room and no own plan', () => {
    const r = run({ own: [], goalMins: null, bikeShare: 1 });
    expect(r.items.filter((x) => x.pick).length).toBeGreaterThanOrEqual(3);
  });
  it('never plans on a day that is kept free nor before today', () => {
    const r = run({ freeDays: [0, 1, 2], today: '2026-12-16' });
    for (const x of r.items.filter((y) => y.pick)) expect(x.day >= day(3)).toBe(true);
  });
});

describe('the feed as an offer', () => {
  const FEED = { sessions: WEEK.map((s) => ({ ...s })), skipped: 0, rest: [], from: day(-5), to: day(20) };
  it('writes nothing into the plan, but offers from today on', () => {
    const m = mergeFeed([], FEED, {}, { offer: true, today: '2026-12-13' });
    expect(m.plan).toEqual([]);
    expect(m.offers.map((o) => o.id).sort()).toEqual(['tp2-a', 'tp2-b', 'tp2-c', 'tp2-d']);
  });
  it('does not offer what is in the plan, what was left out by hand, nor the past', () => {
    const plan = [{ ...WEEK[0], day: day(1) }];
    const m = mergeFeed(plan, FEED, { 'tp2-a': 'x' }, { offer: true, today: day(2), declined: { 'tp2-b': day(2) } });
    expect(m.offers.map((o) => o.id).sort()).toEqual(['tp2-c', 'tp2-d']);
  });
  it('the first time moves what nobody touched back into the offers', () => {
    const sig = (s) => JSON.stringify(s);
    const plan = WEEK.map((s) => ({ ...s }));
    const seen = {};
    const first = mergeFeed(plan, FEED, seen, { offer: true, migrate: true, today: '2026-12-13' });
    expect(first.plan).toEqual([]);
    expect(first.offers.length).toBe(4);
    expect(sig(first.plan)).toBe('[]');
  });
  it('keeps what was ticked', () => {
    const plan = [{ ...WEEK[0], done: true }];
    const m = mergeFeed(plan, FEED, {}, { offer: true, migrate: true, today: '2026-12-13' });
    expect(m.plan.map((s) => s.id)).toEqual(['tp2-a']);
  });
  it('the record is cleaned and on by default', () => {
    expect(prefsOf(null)).toMatchObject({ pick: true, offered: false, offers: [], declined: {} });
    expect(prefsOf({ pick: false })).toMatchObject({ pick: false });
    expect(prefsOf({ declined: { 'tp2-a': day(1), evil: day(1), 'tp2-b': 'no' } }).declined).toEqual({ 'tp2-a': day(1) });
    expect(prefsOf({ offers: [{ ...WEEK[0] }, { id: 'x', day: 'bad', mins: 5 }, { ...WEEK[1], src: 'other' }] }).offers.map((o) => o.id)).toEqual(['tp2-a']);
  });
});

const memDb = (rows = {}) => {
  const m = new Map(Object.entries(rows).map(([k, v]) => [k, { key: k, value: v }]));
  return { settings: { get: async (k) => m.get(k), put: async (r) => void m.set(r.key, r) }, peek: (k) => m.get(k)?.value };
};

describe('taking and leaving out offers', () => {
  const rec = () => ({ url: 'https://www.trainingpeaks.com/ical/TEST_aaaa-1.ics', pick: true, offered: true, offers: WEEK.map((s) => ({ ...s })) });
  it('writes the ticked ones into the plan with the day and minutes chosen', async () => {
    const db = memDb({ [TP_KEY]: rec(), [PLAN_KEY]: { sessions: [], rest: [day(4)] } });
    const r = await takeOffers(db, [{ id: 'tp2-a', day: day(2), mins: 90, time: '07:30' }, { id: 'nope' }], { today: '2026-12-13' });
    expect(r.taken).toBe(1);
    const plan = db.peek(PLAN_KEY);
    expect(plan.sessions).toHaveLength(1);
    expect(plan.sessions[0]).toMatchObject({ id: 'tp2-a', day: day(2), mins: 90, time: '07:30', src: 'tp' });
    expect(plan.rest).toEqual([day(4)]);
    expect(db.peek(TP_KEY).offers.map((o) => o.id)).toEqual(['tp2-b', 'tp2-c', 'tp2-d']);
  });
  it('undo puts the plan and the record back', async () => {
    const db = memDb({ [TP_KEY]: rec(), [PLAN_KEY]: { sessions: [] } });
    const r = await takeOffers(db, [{ id: 'tp2-a' }, { id: 'tp2-c' }], { today: '2026-12-13' });
    expect(r.taken).toBe(2);
    await r.undo();
    expect(db.peek(PLAN_KEY).sessions).toEqual([]);
    expect(db.peek(TP_KEY).offers).toHaveLength(4);
  });
  it('takes nothing twice', async () => {
    const db = memDb({ [TP_KEY]: rec(), [PLAN_KEY]: { sessions: [] } });
    await takeOffers(db, [{ id: 'tp2-a' }], { today: '2026-12-13' });
    const again = await takeOffers(db, [{ id: 'tp2-a' }], { today: '2026-12-13' });
    expect(again.taken).toBe(0);
    expect(db.peek(PLAN_KEY).sessions).toHaveLength(1);
  });
  it('a workout left out is not offered again', async () => {
    const db = memDb({ [TP_KEY]: rec() });
    const r = await declineOffers(db, ['tp2-b', 'unknown']);
    expect(r.left).toBe(1);
    expect(db.peek(TP_KEY).declined).toEqual({ 'tp2-b': day(2) });
    expect(db.peek(TP_KEY).offers.map((o) => o.id)).not.toContain('tp2-b');
  });
});

describe('a read of the feed never brings the old way back', () => {
  const ymd = (d) => d.replace(/-/g, '');
  const ev = (i, n, name) => ['BEGIN:VEVENT', `UID:u${i}@t`, `SUMMARY:${name}`, `DTSTART;VALUE=DATE:${ymd(day(n))}`, 'DESCRIPTION:Planned duration: 1:30', 'END:VEVENT'];
  const ICS = ['BEGIN:VCALENDAR', 'VERSION:2.0', ...[ev(1, 1, 'Bike K3'), ev(2, 2, 'Bike Endurance'), ev(3, 3, 'Bike Recovery')].flat(), 'END:VCALENDAR'].join('\r\n');
  const NOW = Date.parse('2026-12-13T11:00:00Z');
  const read = (db) => importIcs(db, ICS, { today: '2026-12-13', now: NOW });
  const ids = (db) => (db.peek(PLAN_KEY)?.sessions ?? []).map((x) => x.id);

  it('what came back into the plan untouched (another device) is offered again at the next read', async () => {
    const db = memDb({ [TP_KEY]: { url: 'https://www.trainingpeaks.com/ical/TESTaaaa11bbbb.ics', pick: true } });
    await read(db);
    expect(ids(db)).toEqual([]);
    const offers = prefsOf(db.peek(TP_KEY)).offers;
    expect(offers).toHaveLength(3);
    // the other device writes them into the plan again, as the old way did
    await db.settings.put({ key: PLAN_KEY, value: { sessions: offers.map((o) => ({ ...o })) } });
    await read(db);
    expect(ids(db)).toEqual([]);
    expect(prefsOf(db.peek(TP_KEY)).offers).toHaveLength(3);
  });
  it('what was chosen stays in the plan, also unchanged', async () => {
    const db = memDb({ [TP_KEY]: { url: 'https://www.trainingpeaks.com/ical/TESTaaaa11bbbb.ics', pick: true } });
    await read(db);
    const first = prefsOf(db.peek(TP_KEY)).offers[0];
    await takeOffers(db, [{ id: first.id }], { today: '2026-12-13' });
    expect(prefsOf(db.peek(TP_KEY)).taken[first.id]).toBe(first.day);
    await read(db);
    expect(ids(db)).toEqual([first.id]);
    expect(prefsOf(db.peek(TP_KEY)).offers.map((o) => o.id)).not.toContain(first.id);
    expect(prefsOf(db.peek(TP_KEY)).offers).toHaveLength(2);
  });
  it('the old way (pick off) still writes everything into the plan', async () => {
    const db = memDb({ [TP_KEY]: { url: 'https://www.trainingpeaks.com/ical/TESTaaaa11bbbb.ics', pick: false } });
    await read(db);
    expect(ids(db)).toHaveLength(3);
  });
});

describe('the offers are the same on every device (Noah 14.12.2026 «ja»)', () => {
  const ymd = (d) => d.replace(/-/g, '');
  const ev = (i, n, name) => ['BEGIN:VEVENT', `UID:u${i}@t`, `SUMMARY:${name}`, `DTSTART;VALUE=DATE:${ymd(day(n))}`, 'DESCRIPTION:Planned duration: 1:30', 'END:VEVENT'];
  const ICS = ['BEGIN:VCALENDAR', 'VERSION:2.0', ...[ev(1, 1, 'Bike K3'), ev(2, 2, 'Bike Endurance'), ev(3, 3, 'Bike Recovery')].flat(), 'END:VCALENDAR'].join('\r\n');
  const NOW = Date.parse('2026-12-13T11:00:00Z');
  const LINK = 'https://www.trainingpeaks.com/ical/TESTaaaa11bbbb.ics';
  const OFFER = (id, n) => ({ id, day: day(n), kind: 'bike', name: `Bike ${id}`, mins: 60, zone: null, src: 'tp' });

  it('a fetch writes the offers into the synced record, which holds no link', async () => {
    const db = memDb({ [TP_KEY]: { url: LINK, pick: true } });
    await importIcs(db, ICS, { today: '2026-12-13', now: NOW });
    const c = db.peek(TP_CHOICE_KEY);
    expect(choiceOf(c).offers).toHaveLength(3);
    expect(JSON.stringify(c)).not.toMatch(/trainingpeaks\.com|ical/);
  });
  it('a device without the link (the phone) sees the offers and can take and leave out', async () => {
    const phone = memDb({ [TP_CHOICE_KEY]: { offers: [OFFER('tp2-a', 1), OFFER('tp2-b', 2)], declined: {}, taken: {} }, [PLAN_KEY]: { sessions: [] } });
    expect((await readChoice(phone)).offers.map((o) => o.id)).toEqual(['tp2-a', 'tp2-b']);
    expect((await declineOffers(phone, ['tp2-b'])).left).toBe(1);
    const r = await takeOffers(phone, [{ id: 'tp2-a' }], { today: '2026-12-13' });
    expect(r.taken).toBe(1);
    expect(phone.peek(TP_KEY)).toBeUndefined(); // no record with a link is made on the phone
    const c = choiceOf(phone.peek(TP_CHOICE_KEY));
    expect(c.offers).toEqual([]);
    expect(c.declined).toEqual({ 'tp2-b': day(2) });
    expect(c.taken).toEqual({ 'tp2-a': day(1) });
    await r.undo();
    expect((await readChoice(phone)).offers.map((o) => o.id)).toEqual(['tp2-a']);
  });
  it('what the phone left out is not offered again at the next fetch of the Mac', async () => {
    const mac = memDb({ [TP_KEY]: { url: LINK, pick: true }, [TP_CHOICE_KEY]: { offers: [], declined: { 'tp2-zz': day(1) }, taken: {} } });
    await importIcs(mac, ICS, { today: '2026-12-13', now: NOW });
    const first = choiceOf(mac.peek(TP_CHOICE_KEY)).offers[0];
    const phone = memDb({ [TP_CHOICE_KEY]: mac.peek(TP_CHOICE_KEY) });
    await declineOffers(phone, [first.id]);
    const macAgain = memDb({ [TP_KEY]: mac.peek(TP_KEY), [TP_CHOICE_KEY]: phone.peek(TP_CHOICE_KEY), [PLAN_KEY]: mac.peek(PLAN_KEY) });
    await importIcs(macAgain, ICS, { today: '2026-12-13', now: NOW });
    const ids = choiceOf(macAgain.peek(TP_CHOICE_KEY)).offers.map((o) => o.id);
    expect(ids).toHaveLength(2);
    expect(ids).not.toContain(first.id);
  });
  it('before the synced record exists the offers of the device record count (nothing is lost on update)', async () => {
    const db = memDb({ [TP_KEY]: { url: LINK, pick: true, offers: [OFFER('tp2-a', 1)] } });
    expect((await readChoice(db)).offers.map((o) => o.id)).toEqual(['tp2-a']);
  });
  it('switching the choice off takes the offers away everywhere', async () => {
    const db = memDb({ [TP_CHOICE_KEY]: { offers: [OFFER('tp2-a', 1)], declined: { 'tp2-b': day(2) }, taken: {} } });
    await clearChoice(db, { all: false });
    expect(choiceOf(db.peek(TP_CHOICE_KEY))).toMatchObject({ offers: [], declined: { 'tp2-b': day(2) } });
    await clearChoice(db, { all: true });
    expect(choiceOf(db.peek(TP_CHOICE_KEY))).toEqual({ offers: [], declined: {}, taken: {} });
  });
});
