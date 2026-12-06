// Bereich: Training, Woche und Challenge
// «Erinnerung lernt deine Zeit» für die Draussen-Challenge (Lern-Paket Stufe 3): die Startzeiten der Strava-Aktivitäten ergeben ein
// Angebot, nie eine Änderung von selbst. Alles erfundene Daten, Tage per Kalenderrechnung (Europe/Zurich).
import { describe, it, expect } from 'vitest';
import { startMinutes, dayStarts, outdoorOffer, hmOf, MIN_DAYS } from '../src/lib/remindlearn/zeit.js';
import { learnOf, declineOut, declineEve } from '../src/lib/remindlearn/learn.js';

const TODAY = '2026-12-05';
const day = (n) => {
  const d = new Date(`${TODAY}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const walk = (n, time, over = {}) => ({ id: `w${n}`, day: day(-n), time, type: 'Walk', movingS: 3600, trainer: false, ...over });
const evenings = (count, time = '17:30') => Array.from({ length: count }, (_, i) => walk(i + 1, time));

describe('startMinutes', () => {
  it('reads the local time, else the ISO start in Zurich time', () => {
    expect(startMinutes({ time: '07:10' })).toBe(430);
    expect(startMinutes({ start: '2026-12-04T16:30:00Z' })).toBe(17 * 60 + 30); // winter time: +1 h
    expect(startMinutes({ start: '2026-10-05T15:30:00Z' })).toBe(17 * 60 + 30); // summer time: +2 h
    expect(startMinutes({ day: '2026-12-04' })).toBe(null);
  });
});

describe('dayStarts', () => {
  it('the first long start of each past day, outdoors only; today, indoors, short and night starts do not count', () => {
    const acts = [
      walk(1, '18:00'),
      walk(1, '07:15', { id: 'early' }),
      walk(2, '12:00', { type: 'Ride', trainer: true }),
      walk(3, '12:00', { movingS: 300 }),
      walk(4, '03:30'),
      { id: 'today', day: TODAY, time: '10:00', type: 'Walk', movingS: 3600, trainer: false },
      walk(30, '10:00'),
    ];
    expect(dayStarts(acts, TODAY)).toEqual({ [day(-1)]: 7 * 60 + 15 });
  });
});

describe('outdoorOffer', () => {
  it('too few days: no offer', () => {
    expect(outdoorOffer(evenings(MIN_DAYS - 1), TODAY, '16:00')).toBe(null);
  });
  it('a quarter of an hour before the usual start, when that is far enough from today\'s reminder', () => {
    const o = outdoorOffer(evenings(10), TODAY, '16:00');
    expect(o).toEqual({ usual: 17 * 60 + 30, at: 17 * 60 + 15, days: 10 });
    expect(hmOf(o.at)).toBe('17:15');
  });
  it('already close to the reminder, or the same time declined: no offer', () => {
    expect(outdoorOffer(evenings(10), TODAY, '17:00')).toBe(null);
    expect(outdoorOffer(evenings(10), TODAY, '16:00', 17 * 60 + 15)).toBe(null);
    expect(outdoorOffer(evenings(10), TODAY, '16:00', 17 * 60)).not.toBe(null);
  });
  it('the middle start decides, one odd day does not', () => {
    const acts = [...evenings(9), walk(10, '06:30')];
    expect(outdoorOffer(acts, TODAY, '16:00').usual).toBe(17 * 60 + 30);
  });
});

describe('declineOut keeps the evening answer', () => {
  it('both answers live side by side in the same record', () => {
    const a = declineOut(declineEve(null, 1290), 1035);
    expect(learnOf(a).no).toEqual({ eve: 1290, out: 1035 });
    expect(learnOf({ eve: [], no: { eve: 1290 } }).no).toEqual({ eve: 1290 });
  });
});
