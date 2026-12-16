// Bereich: Heute
// «Gestern» (Noah 29.11.2026): the rules of the daily review card. Fictional days only.
import { describe, it, expect } from 'vitest';
import { gestern, numbers, insight, bodyToday, openTodos, tip, feel, perDay, outdoorYesterday } from '../src/lib/home/gestern.js';
import { usualOf } from '../src/lib/home/body.js';

const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const TODAY = '2026-11-29';
const Y = '2026-11-28';
const unit = (day, min, extra = {}) => ({ id: `u${day}${min}`, day, min, minQuelle: 'gemessen', ring: 'move', sport: 'bike', actId: 'bike', ...extra });

/** 40 days: the days with more movement are followed by longer nights. */
function history() {
  const units = [];
  const health = [];
  for (let i = 1; i <= 40; i++) {
    const day = addDays(Y, -i);
    const min = 30 + ((i * 7) % 60);
    units.push(unit(day, min));
    health.push({ date: addDays(day, 1), azm: 20 + (i % 10), hrvMs: 50 + (i % 3), restingHr: 52, sleep: { asleepMin: 400 + (min > 60 ? 30 : 0) } });
  }
  return { units, health };
}

describe('gestern', () => {
  it('counts the minutes of yesterday and marks the estimated ones', () => {
    const by = perDay([unit(Y, 60), unit(Y, 30, { minQuelle: 'ca.' }), unit(addDays(Y, -1), 99)]);
    expect(by.get(Y)).toEqual({ min: 90, ca: 30, n: 2 });
  });

  it('gives the usual only with enough days', () => {
    // the first number is the sleep of last night (Noah 08.12.2026 «A»: it replaced the active minutes); its usual is the 12-month range of bodyToday
    // («üblich lo–hi», the middle half of 12 months from 30 days on, Noah «4a» 16.12.2026); zone 2 names the middle of its 4 weeks (mid4), never «usual»
    const few = numbers({ yday: Y, units: [unit(Y, 50)], activities: [], health: [{ date: TODAY, sleep: { asleepMin: 299 } }], bounds: null, body: bodyToday({ today: TODAY, health: [{ date: TODAY, sleep: { asleepMin: 299 } }] }) });
    expect(few[0]).toMatchObject({ key: 'sleep', value: 299, span: null });
    expect(few[0].usual).toBeUndefined();
    const { health } = history();
    const all = [...health, { date: TODAY, azm: 30, sleep: { asleepMin: 299 } }];
    const many = numbers({ yday: Y, units: [], activities: [], health: all, bounds: null, body: bodyToday({ today: TODAY, health: all }) });
    expect(many[0]).toMatchObject({ key: 'sleep', value: 299 });
    expect(many[0].span.lo).toBeGreaterThan(0);
    expect(many[0].span.hi).toBeGreaterThanOrEqual(many[0].span.lo);
    expect(many[2].span.lo).toBeGreaterThanOrEqual(0);
    expect(many[2].span.hi).toBeGreaterThan(0);
    expect(many.some((n) => 'usual' in n)).toBe(false);
  });

  it('has no sleep number without a night, and no active minutes in the numbers any more', () => {
    const none = numbers({ yday: Y, units: [unit(Y, 50)], activities: [], health: [], bounds: null, body: null });
    expect(none.map((n) => n.key)).toEqual(['sleep', 'zone2', 'azm']);
    expect(none[0].value).toBeNull();
  });

  it('says how the nights after stronger days differ, only with enough nights and a clear difference', () => {
    const { units, health } = history();
    const row = insight({ yday: Y, today: TODAY, units: [...units, unit(Y, 90)], health: [...health, { date: TODAY, sleep: { asleepMin: 460 } }] });
    expect(row).toMatchObject({ kind: 'sleep', high: true, nowMin: 460 });
    expect(row.diff).toBeGreaterThanOrEqual(15);
    // too little history: the plain day sentence, or nothing
    expect(insight({ yday: Y, today: TODAY, units: [unit(Y, 90)], health: [] })).toBeNull();
  });

  it('reads today\'s body values against the usual', () => {
    const { health } = history();
    const b = bodyToday({ today: TODAY, health: [...health, { date: TODAY, hrvMs: 30, restingHr: 56, sleep: { asleepMin: 450, deepMin: 80, start: '23:10' } }] });
    expect(b.hrv.value).toBe(30);
    expect(b.hrv.usual).toBeGreaterThan(45);
    expect(b.sleep).toMatchObject({ asleepMin: 450, deepMin: 80, start: '23:10' });
    expect(bodyToday({ today: TODAY, health: [] })).toBeNull();
  });

  it('the usual of the body values is the 12-month middle, the same as on the banner (Fund B3: 28 days gave 67 against 68)', () => {
    // 40 quiet days of 60 ms, a busy last 4 weeks of 90 ms: the 28-day middle would be 90, the 12-month middle is 60
    const rows = Array.from({ length: 68 }, (_, i) => ({ date: addDays(TODAY, -(i + 1)), hrvMs: i < 28 ? 90 : 60, restingHr: 50, sleep: { asleepMin: 400 } }));
    const b = bodyToday({ today: TODAY, health: [...rows, { date: TODAY, hrvMs: 62, restingHr: 50, sleep: { asleepMin: 421 } }] });
    expect(b.hrv.usual).toBe(usualOf(rows, 'hrv', TODAY));
    expect(b.hrv.usual).toBe(60);
    expect(b.sleep.usual).toBe(400);
  });

  it('shows the open tasks that were due before today and no others', () => {
    const todos = [
      { id: 'a', text: 'late', due: Y, doneAt: null },
      { id: 'b', text: 'today', due: TODAY, doneAt: null },
      { id: 'c', text: 'done', due: Y, doneAt: `${Y}T10:00:00Z` },
    ];
    expect(openTodos({ today: TODAY, todos })).toEqual({ n: 1, items: [{ id: 'a', text: 'late', due: Y }] });
    expect(openTodos({ today: TODAY, todos: [] })).toBeNull();
  });

  it('tip: calm when the body asks for it, move after a quiet day', () => {
    const body = { hrv: { value: 30, usual: 50 } };
    expect(tip({ yday: Y, units: [unit(Y, 60)], body, outdoorDone: true })).toBe('easy');
    expect(tip({ yday: Y, units: [], body: null, outdoorDone: null })).toBe('move');
    expect(tip({ yday: Y, units: [unit(Y, 60)], body: { hrv: { value: 50, usual: 50 } }, outdoorDone: true })).toBe('steady');
  });

  it('feeling: fits or differs only when the body leans clearly', () => {
    const mood = new Map([[Y, 5]]);
    expect(feel({ yday: Y, mood, body: { hrv: { value: 60, usual: 50 } } }).fits).toBe('fits');
    expect(feel({ yday: Y, mood, body: { hrv: { value: 40, usual: 50 } } }).fits).toBe('differs');
    expect(feel({ yday: Y, mood, body: { hrv: { value: 50, usual: 50 } } }).fits).toBeNull();
    expect(feel({ yday: Y, mood: new Map(), body: null })).toBeNull();
  });

  it('puts the ticked things in sport and rest, done to-dos are no group', () => {
    const g = gestern({
      today: TODAY,
      units: [unit(Y, 60), unit(Y, 15, { ring: 'mind', actId: 'meditation', sport: 'meditation' })],
      todos: [{ id: 't', text: 'Kette ölen', doneAt: `${Y}T10:00:00Z`, due: null }],
      nameOf: (u) => u.actId,
    });
    expect(g.day).toBe(Y);
    expect(g.groups.sport.n).toBe(1);
    expect(g.groups.rest.names[0].name).toBe('meditation');
    expect(g.groups.other).toBeUndefined();
    expect(g.any).toBe(true);
  });

  it('counts a walk of the watch for the outdoors challenge (Strava and the watch together)', () => {
    const outdoor = { name: 'Outdoors', goalMin: 90, from: addDays(Y, -6), until: '2026-12-31', hand: {}, stopped: false, closed: false, no: null, remindAt: '16:00' };
    const health = [{ date: Y, exercises: [{ type: 'WALKING', name: 'Gehen', start: `${Y}T10:00:00`, min: 95 }] }];
    expect(outdoorYesterday({ yday: Y, outdoor, activities: [], health })).toMatchObject({ min: 95, done: true, dayNo: 7 });
    expect(outdoorYesterday({ yday: Y, outdoor, activities: [], health: [] })).toMatchObject({ min: 0, done: false });
    expect(outdoorYesterday({ yday: Y, outdoor: null, activities: [], health })).toBeNull();
  });

  it('has nothing to say without data', () => {
    expect(gestern({ today: TODAY }).any).toBe(false);
    expect(gestern({})).toBeNull();
  });
  it('the tip follows the level of the card «Für heute»', () => {
    const units = [unit(Y, 60)];
    expect(tip({ yday: Y, units, body: null, outdoorDone: true, level: 'rest' })).toBe('easy');
    expect(tip({ yday: Y, units, body: null, outdoorDone: true, level: 'easy' })).toBe('easy');
    expect(tip({ yday: Y, units, body: null, outdoorDone: true, level: 'hard' })).toBe('steady');
    expect(tip({ yday: Y, units: [], body: null, outdoorDone: null, level: 'normal' })).toBe('move');
    expect(gestern({ today: TODAY, units, level: 'rest' }).tip).toBe('easy');
  });
});
