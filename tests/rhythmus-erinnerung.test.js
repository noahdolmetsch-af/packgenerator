// Bereich: Wi gaht's und Fragen
// «Rhythmus-Erinnerung» (Noah «alles umsetzen» 01.01.2027): the usual activity of a weekday, worked out from the ticks; the message in «Täglich».
import { describe, it, expect } from 'vitest';
import { rhythmPlan, wdOf, RHYTHM_MIN } from '../src/lib/push/rhythmus.js';
import { DAILY, dailyItems, RHYTHM_BODY } from '../src/lib/push/taeglich.js';
import { KINDS, PUSH_GROUPS, pushOf } from '../src/lib/push/schedule.js';
import DE from '../src/lib/i18n/de/rhythmus-erinnerung.js';

// Friday 2027-01-01 is «today»; earlier Fridays: 25.12., 18.12., 11.12., 4.12., 27.11., 20.11.
const TODAY = '2027-01-01';
const gym = { id: 'gym', name: 'Gym', ring: 'move' };
const fridays = ['2026-12-25', '2026-12-18', '2026-12-11', '2026-12-04', '2026-11-27'];
const tick = (actId, day) => ({ actId, day, n: 1 });

describe('Rhythmus-Erinnerung', () => {
  it('the weekday counts from Monday', () => {
    expect(wdOf('2027-01-01')).toBe(4);
    expect(wdOf('2027-01-03')).toBe(6);
    expect(wdOf('2027-01-04')).toBe(0);
  });
  it('an activity ticked on at least 4 of the last Fridays is the usual one of Friday and still open today', () => {
    const log = fridays.slice(0, RHYTHM_MIN).map((d) => tick('gym', d));
    const p = rhythmPlan({ acts: [gym], log, today: TODAY });
    expect(p.days[TODAY]).toMatchObject({ actId: 'gym', name: 'Gym', wd: 4 });
    expect(p.doneToday).toBe(false);
    expect(Object.keys(p.days)).toEqual([TODAY]);
  });
  it('3 Fridays are no rhythm yet', () => {
    const log = fridays.slice(0, 3).map((d) => tick('gym', d));
    expect(rhythmPlan({ acts: [gym], log, today: TODAY }).days).toEqual({});
  });
  it('done today: no message, and doneToday says so', () => {
    const log = [...fridays.map((d) => tick('gym', d)), tick('gym', TODAY)];
    const p = rhythmPlan({ acts: [gym], log, today: TODAY });
    expect(p.days).toEqual({});
    expect(p.doneToday).toBe(true);
  });
  it('the next days are planned as well (Saturday and Sunday here), up to two days ahead', () => {
    const sat = ['2026-12-26', '2026-12-19', '2026-12-12', '2026-12-05'];
    const log = sat.map((d) => tick('run', d));
    const p = rhythmPlan({ acts: [{ id: 'run', name: 'Laufen', ring: 'move' }], log, today: TODAY });
    expect(Object.keys(p.days)).toEqual(['2027-01-02']);
    expect(p.days['2027-01-02'].wd).toBe(5);
  });
  it('a daily activity (three ticks on five weekdays), a paused one and one of the everyday care give no message', () => {
    const alle = [];
    for (let i = 1; i <= 56; i++) {
      const d = new Date(Date.UTC(2027, 0, 1 - i, 12)).toISOString().slice(0, 10);
      alle.push(tick('med', d));
    }
    const med = { id: 'med', name: 'Meditation', ring: 'move' };
    expect(rhythmPlan({ acts: [med], log: alle, today: TODAY }).days).toEqual({});
    const log = fridays.map((d) => tick('gym', d));
    expect(rhythmPlan({ acts: [{ ...gym, paused: true }], log, today: TODAY }).days).toEqual({});
    expect(rhythmPlan({ acts: [{ ...gym, ring: 'everyday' }], log, today: TODAY }).days).toEqual({});
  });
  it('with two activities on the same weekday the one done more often is the usual one', () => {
    const log = [...fridays.slice(0, 4).map((d) => tick('gym', d)), ...fridays.map((d) => tick('yoga', d))];
    const p = rhythmPlan({ acts: [gym, { id: 'yoga', name: 'Yoga', ring: 'move' }], log, today: TODAY });
    expect(p.days[TODAY].actId).toBe('yoga');
  });
  it('the switch is off until you switch it on and stands in the card «Täglich»', () => {
    expect(pushOf({ on: true, kinds: {} }).kinds.rhythm).toBe(false);
    expect(DAILY.some((e) => e.kind === 'rhythm')).toBe(true);
    expect(KINDS.some((k) => k.key === 'rhythm')).toBe(true);
    expect(PUSH_GROUPS.filter((g) => g.keys.includes('rhythm'))).toHaveLength(1);
  });
  it('the message names the activity and the weekday, at 17:00 until a time is set, and only on the days that have one', () => {
    const tr = (s, p) => s.replace('{name}', p?.name ?? '');
    const data = { settings: {}, rhythm: { [TODAY]: { actId: 'gym', name: 'Gym', wd: 4 } } };
    const items = dailyItems({ on: (k) => k === 'rhythm', data, today: TODAY, nowHm: '08:00', ahead: 3, tr });
    const main = items.filter((x) => x.key.startsWith('rhythm:'));
    expect(main).toHaveLength(1);
    expect(main[0]).toMatchObject({ day: TODAY, hm: '17:00', body: 'On Fridays you usually do «Gym». Today it is still open.', url: '#/flow' });
    expect(items.some((x) => x.key.startsWith('follow:'))).toBe(false);
  });
  it('done today drops the message of today (doneKey)', () => {
    const data = { settings: {}, rhythmDone: true, rhythm: {} };
    const items = dailyItems({ on: (k) => k === 'rhythm', data, today: TODAY, nowHm: '08:00', ahead: 3, tr: (s) => s });
    expect(items).toEqual([]);
  });
  it('every sentence has its German text and names the name', () => {
    for (const s of RHYTHM_BODY) {
      expect(DE[s]).toBeTruthy();
      expect(DE[s]).toContain('{name}');
    }
    for (const e of DAILY.filter((x) => x.kind === 'rhythm')) for (const k of [e.label, e.hint, e.title, e.body]) expect(DE[k]).toBeTruthy();
  });
});
