// Bereich: Wi gaht's und Fragen
// Essen und Gewicht (Noah «1-5a» 19.12.2026, Frage 4a, Thread «Lücken in meinen Daten erfassen»): the question about food is on, a new morning
// question «late dinner», the weights of the watch on the page Gewicht, and «Wiegen» on Sunday in «Täglich». Fictional data only.
import { describe, it, expect } from 'vitest';
import { QUESTION, ON_AT_START, settingOf } from '../src/lib/abfragen.js';
import { withWatch } from '../src/lib/weight.js';
import { DAILY, dailyItems } from '../src/lib/push/taeglich.js';
import { KINDS, PUSH_GROUPS } from '../src/lib/push/schedule.js';
import DE from '../src/lib/i18n/de/index.js';

const SUN = '2026-10-11'; // a Sunday

describe('food and late dinner', () => {
  it('both questions are on at the start; late dinner is a yes/no in the morning about the evening before', () => {
    expect(ON_AT_START.has('koerper.essen')).toBe(true);
    expect(ON_AT_START.has('koerper.spaet')).toBe(true);
    expect(settingOf(null, QUESTION['koerper.essen']).on).toBe(true);
    const q = QUESTION['koerper.spaet'];
    expect(q.form.kind).toBe('yesno');
    expect(q.every).toMatchObject({ kind: 'daily', time: '07:00' });
    expect(DE[q.text]).toBe('Hast du gestern spät gegessen, nach 21 Uhr?');
  });
});

describe('the weights of the watch', () => {
  it('fill the days without an own entry, marked watch; the own entry of a day wins; nonsense is left out', () => {
    const own = [{ day: '2026-10-01', kg: 72.4 }, { day: '2026-10-05', kg: 72 }];
    const health = [{ date: '2026-10-03', fitKg: 71.8 }, { date: '2026-10-05', fitKg: 80 }, { date: '2026-10-07', weightKg: 71.6, fitKg: 90 }, { date: '2026-10-08', fitKg: 0 }, { date: 'x', fitKg: 70 }];
    expect(withWatch(own, health)).toEqual([
      { day: '2026-10-01', kg: 72.4, src: 'own' },
      { day: '2026-10-03', kg: 71.8, src: 'watch' },
      { day: '2026-10-05', kg: 72, src: 'own' },
      { day: '2026-10-07', kg: 71.6, src: 'watch' },
    ]);
    expect(withWatch([], [])).toEqual([]);
  });
});

describe('«Wiegen» on Sunday', () => {
  const e = DAILY.find((x) => x.id === 'weigh');
  const items = (data) => dailyItems({ on: (k) => k === 'weigh', data: { settings: {}, ...data }, today: '2026-10-09', nowHm: '12:00', ahead: 7, tr: (s) => s });
  it('is a switch of «Täglich» in the group «Everyday life», Sunday 08:00, opens the page Gewicht', () => {
    expect(e).toMatchObject({ kind: 'weigh', weekday: 0, std: '08:00', url: '#/me/weight' });
    expect(KINDS.some((k) => k.key === 'weigh')).toBe(true);
    expect(PUSH_GROUPS.find((g) => g.key === 'day').keys).toContain('weigh');
    for (const k of [e.label, e.hint, e.title, e.body, KINDS.find((k) => k.key === 'weigh').label]) expect(DE[k]).toBeTruthy();
  });
  it('comes on Sunday, not when the last 7 days have a weight', () => {
    expect(items({}).map((x) => x.day)).toEqual([SUN]);
    expect(items({ lastWeigh: '2026-10-05' }).map((x) => x.day)).toEqual([]); // 6 days before Sunday: weighed this week, no message
    expect(items({ lastWeigh: '2026-10-04' }).map((x) => x.day)).toEqual([SUN]); // 7 days before: time again
  });
});
