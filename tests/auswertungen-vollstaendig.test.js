// Bereich: Ganze App
// «Jede Auswertung nutzt alle Daten, und jede Quelle zählt genau einmal» (Noah 09.12.2026, Thread «Alle Auswertungen mit allen Daten sicherstellen»).
// Eine Woche in Noahs Form (erfundene Daten): Haken mit und ohne Minuten, ein Strava-Haken, eine Strava-Fahrt ohne Haken, ein Uhr-Training allein, ein
// Uhr-Training, das auch auf Strava steht, Erholungs- und Achtsamkeits-Haken, gezählte Mengen. Von Hand gezählt; jede Stelle, die die Zeit oder die Tage
// einer Woche zeigt, muss dieselbe Zahl haben, und eine Quelle darf weder fehlen noch doppelt zählen. Die Zahlen sind nicht gelockert: ein neuer Widerspruch
// wird behoben, nicht hier eingetragen.
import { describe, it, expect } from 'vitest';
import { weekCalc, moveLog } from '../src/lib/weekcalc.js';
import { einheiten, summe, ohneMessung } from '../src/lib/flow/einheiten.js';
import { watchUnits } from '../src/lib/flow/uhreinheiten.js';
import { training } from '../src/lib/flow/sportjahr.js';
import { unitMinByDay } from '../src/lib/flow/msdata.js';
import { withStrava } from '../src/lib/analyse/alle.js';
import { normAct } from '../src/lib/flow.js';
import { usualMap } from '../src/lib/flow/usualmin.js';
import { weekAzm, azmWeek } from '../src/lib/health.js';
import { weekLine } from '../src/lib/wetter/sonnenrest.js';
import { bodyTiles } from '../src/lib/weekmore.js';

const MON = '2026-11-02';
const day = (n) => new Date(Date.UTC(2026, 10, 2 + n)).toISOString().slice(0, 10); // 0 = Montag
const FLOW = [
  normAct({ id: 'gym', name: 'Gym', ring: 'move', goals: [{ id: 'g', count: 1, days: 7 }] }),
  normAct({ id: 'tennis', name: 'Tennis', ring: 'move', goals: [{ id: 'g', count: 1, days: 7 }] }),
  normAct({ id: 'stretch', name: 'Stretching + mini workout', ring: 'move', goals: [{ id: 'g', count: 1, days: 7 }] }),
  normAct({ id: 'pushups', name: 'Push-ups', ring: 'move', perTap: 10, goals: [{ id: 'g', count: 10, days: 7 }] }),
  normAct({ id: 'bike', name: 'Cycling outdoors', ring: 'move', goals: [{ id: 'g', count: 1, days: 7 }] }),
  normAct({ id: 'sauna', name: 'Sauna', ring: 'rest', goals: [{ id: 'g', count: 1, days: 7 }] }),
  normAct({ id: 'cold', name: 'Kaltwasser', ring: 'rest', goals: [{ id: 'g', count: 1, days: 7 }] }),
  normAct({ id: 'friends', name: 'Freunde', ring: 'rest', goals: [{ id: 'g', count: 1, days: 7 }] }),
  normAct({ id: 'meditation', name: 'Meditation', ring: 'mind', goals: [{ id: 'g', count: 1, days: 1 }] }),
];
const USUAL = usualMap({ gym: 30, stretch: 15 }); // tennis and the others: the standard of the sport (60 / 12 …)
const strava = (id, d, kind, type, movingS, start) => ({ id: `t_${id}`, day: d, time: start, start: `${d}T${start}:00Z`, name: `t_${id}`, type, kind, km: kind === 'bike' ? 25 : 5, hm: 100, movingS, elapsedS: movingS + 60, gearId: null });
const tick = (id, actId, d, f = {}) => ({ id: `t_${id}`, actId, day: d, at: `${d}T10:00:00.000Z`, n: 1, ...f });
const ex = (type, name, start, end, min) => ({ type, name, start, end, min });

const ACTS = [
  strava('ride', day(2), 'bike', 'Ride', 3600, '07:00'), // Mi: Fahrt MIT Haken (Strava), 60 Min
  strava('run1', day(2), 'run', 'Run', 1800, '18:00'), // Mi: Lauf OHNE Haken, 30 Min
  strava('run2', day(3), 'run', 'Run', 1200, '07:00'), // Do: Lauf, den die Uhr auch kennt, 20 Min
];
const LOG = [
  tick('gym1', 'gym', day(0), { min: 40 }), // Mo: mit Minuten
  tick('gym2', 'gym', day(1)), // Di: ohne Minuten, übliche Dauer 30
  tick('ridetick', 'bike', day(2), { via: 'strava', stravaId: 't_ride', min: 60 }), // Mi: der Strava-Haken derselben Fahrt
  tick('tennis', 'tennis', day(2)), // Mi: ohne Minuten, ohne eigene übliche Dauer: Standard 60
  tick('sauna', 'sauna', day(4)), // Fr: Erholung, ohne Minuten
  tick('cold', 'cold', day(4)), // Fr: Erholung, «nur abhaken»
  tick('push', 'pushups', day(4), { n: 20 }), // Fr: gezählte Menge, keine Minuten
  tick('stretch', 'stretch', day(5)), // Sa: ohne Minuten, übliche Dauer 15
  tick('med', 'meditation', day(6), { via: 'timer', min: 20 }), // So: Achtsamkeit
  tick('friends', 'friends', day(6)), // So: Erholung
];
const HEALTH = [
  { date: day(3), exercises: [ex('RUN', 'Lauf', '07:02', '07:22', 20)] }, // dieselbe Einheit wie t_run2: einmal
  { date: day(3), exercises: [ex('SWIMMING', 'Schwimmen', '18:00', '18:45', 45)] }, // nur die Uhr: zählt
];
// zwei Zeilen für den Donnerstag zusammen
const ROWS = [{ date: day(3), exercises: [...HEALTH[0].exercises, ...HEALTH[1].exercises] }];

const data = { acts: ACTS, log: LOG, flowActs: FLOW, usual: USUAL, health: ROWS };
// Von Hand gezählt (Minuten): Gym 40 + Gym ca. 30 + Fahrt 60 + Tennis ca. 60 + Lauf 30 + Lauf 20 + Schwimmen 45 + Stretching ca. 15 = 300; Liegestütze 0
const HAND = { min: 300, measured: 195, ca: 105, units: 9, noTime: 1, days: 6 };

/** Das Rezept, mit dem Auswerten › Woche, Sportjahr und der Rückblick pro Sportart ihre Einheiten bauen. */
const pageRecipe = (d) => {
  const watch = watchUnits({ rows: d.health, activities: d.acts, acts: d.flowActs, log: d.log, declined: [], value: null });
  return training(einheiten({ log: moveLog(d.log, d.flowActs), activities: d.acts, acts: d.flowActs, usual: d.usual, map: {}, watch }));
};

describe('jede Quelle einer Woche zählt genau einmal, an jeder Stelle gleich', () => {
  const calc = weekCalc(data, MON);
  const units = pageRecipe(data);

  it('die gemeinsame Wochenrechnung gibt die von Hand gezählten Minuten, Einheiten und Tage', () => {
    expect(Math.round(calc.secs / 60)).toBe(HAND.min);
    expect(Math.round(calc.measuredSecs / 60)).toBe(HAND.measured);
    expect(Math.round(calc.caSecs / 60)).toBe(HAND.ca);
    expect(calc.n).toBe(HAND.units);
    expect(calc.noTime).toBe(HAND.noTime);
    expect(calc.days).toHaveLength(HAND.days);
  });
  it('die Seiten (Auswerten › Woche, Sportjahr, pro Sportart) bauen aus denselben Zeilen dieselbe Summe', () => {
    expect(units.reduce((s, u) => s + (u.min ?? 0), 0)).toBe(HAND.min);
    expect(units).toHaveLength(HAND.units);
    const s = summe(units);
    expect(s).toMatchObject({ gemessen: HAND.measured, ca: HAND.ca, n: HAND.units, nOhne: HAND.noTime });
  });
  it('Minuten pro Tag (Meilensteine, Challenges, Zusammenhänge) ergeben dieselbe Summe', () => {
    const perDay = unitMinByDay(einheiten({ log: moveLog(data.log, data.flowActs), activities: data.acts, acts: data.flowActs, usual: data.usual, map: {}, watch: watchUnits({ rows: ROWS, activities: ACTS, acts: FLOW, log: LOG }) }));
    expect([...perDay.values()].reduce((a, b) => a + b, 0)).toBe(HAND.min);
  });
  it('die Strava-Fahrt mit Haken und der Lauf mit Uhr-Gegenstück zählen je einmal; das Uhr-Training allein zählt', () => {
    const names = units.map((u) => u.stravaId ?? u.sport);
    expect(names.filter((n) => n === 't_ride')).toHaveLength(1);
    expect(units.filter((u) => u.quelle === 'fitbit')).toHaveLength(1); // nur das Schwimmen; der Lauf steht auf Strava
    expect(units.find((u) => u.quelle === 'fitbit').min).toBe(45);
    expect(units.filter((u) => u.stravaId === 't_run2')).toHaveLength(1);
  });
  it('Erholung und Achtsamkeit zählen nicht als Sportstunden, werden aber als Einheiten gelesen (Häufigkeit)', () => {
    const all = einheiten({ log: LOG, activities: ACTS, acts: FLOW, usual: USUAL, map: {} });
    const ring = (r) => all.filter((u) => u.ring === r).map((u) => u.actId).sort();
    expect(ring('rest')).toEqual(['cold', 'friends', 'sauna']);
    expect(ring('mind')).toEqual(['meditation']);
    expect(training(all).some((u) => ['rest', 'mind'].includes(u.ring))).toBe(false);
  });
});

describe('Haken ohne Minuten: jede Art hat eine Regel und wird nie stillschweigend zu 0', () => {
  const all = einheiten({ log: LOG, activities: ACTS, acts: FLOW, usual: USUAL, map: {} });
  const of = (id) => all.find((u) => u.id === `t_${id}`);
  it('Bewegung mit eigener üblicher Dauer: «ca.» mit dieser Dauer (Gym 30, Stretching 15)', () => {
    expect(of('gym2')).toMatchObject({ min: 30, minQuelle: 'ca.' });
    expect(of('stretch')).toMatchObject({ min: 15, minQuelle: 'ca.' });
  });
  it('Bewegung ohne eigene übliche Dauer: der Standard der Sportart (Tennis 60), als «ca.» gekennzeichnet', () => {
    expect(of('tennis')).toMatchObject({ min: 60, minQuelle: 'ca.' });
  });
  it('mit Minuten bleibt gemessen, auch wenn eine übliche Dauer da ist', () => {
    expect(of('gym1')).toMatchObject({ min: 40, minQuelle: 'gemessen' });
  });
  it('eine gezählte Menge (Liegestütze) und «nur abhaken» (Kaltwasser) sind Einheiten ohne Minuten und stehen in der Liste «Dauer nachtragen»', () => {
    expect(of('push')).toMatchObject({ min: null, minQuelle: null });
    expect(of('cold')).toMatchObject({ min: null, minQuelle: null });
    const open = ohneMessung(all).map((u) => u.actId);
    expect(open).toEqual(expect.arrayContaining(['pushups', 'cold', 'gym', 'tennis', 'stretch']));
  });
  it('ein Haken ohne Minuten verschwindet in keiner Zählung: Einheiten, Tage und Häufigkeit zählen ihn, nur die Stunden nehmen «ca.» getrennt auf', () => {
    const w = weekCalc(data, MON);
    expect(w.nCa).toBe(3); // Gym, Tennis, Stretching
    expect(w.noTime).toBe(1); // Liegestütze
    expect(w.days).toContain(day(4)); // der Freitag zählt wegen der Liegestütze
  });
});

describe('Analyse und Zusammenhänge sehen dieselben Tage und Sportarten wie die Woche', () => {
  const watch = watchUnits({ rows: ROWS, activities: ACTS, acts: FLOW, log: LOG });
  const seen = withStrava({ acts: FLOW, log: LOG, activities: ACTS, usual: USUAL, map: {}, watch });
  const daysOf = (log) => new Set(log.map((e) => e.day));
  it('das Uhr-Training allein (Schwimmen) steht in der Analyse, unter einer Sportart der Uhr', () => {
    const e = seen.log.find((x) => x.via === 'watch-only');
    expect(e).toBeTruthy();
    expect(e.day).toBe(day(3));
    expect(seen.acts.some((a) => a.id === e.actId)).toBe(true);
  });
  it('jeder Tag mit Training der Woche kommt in der Analyse vor', () => {
    const calc = weekCalc(data, MON);
    const have = daysOf(seen.log);
    for (const d of calc.days) expect(have.has(d), `Tag ${d} fehlt in Analyse und Zusammenhängen`).toBe(true);
  });
  it('ohne die Uhr-Einheiten fehlt dieser Tag nicht, weil schon ein Strava-Lauf darauf steht: der Lauf zählt nicht zweimal', () => {
    const n = seen.log.filter((e) => e.day === day(3)).length;
    expect(n).toBe(2); // der Strava-Lauf und das Schwimmen
  });
});

describe('Aktivzonenminuten: jede Stelle rechnet die Woche gleich', () => {
  const rows = [10, 20, 30, 40, 50, 60, 70].map((azm, i) => ({ date: day(i), azm }));
  it('volle Woche: Summe 280 an allen Stellen', () => {
    const sun = day(6);
    expect(weekAzm(rows, sun)).toBe(280);
    expect(azmWeek(rows, sun).sum).toBe(280);
    expect(weekLine(rows, sun, undefined)?.sum).toBe(280);
    expect(bodyTiles(rows, MON, sun).find((t) => t.key === 'azm')?.value).toBe(280);
  });
  it('Woche mit einem Tag ohne Wert: alle Stellen zählen die bekannten Tage, keine Stelle erfindet 0 gegen «fehlt»', () => {
    const part = rows.filter((r) => r.date !== day(3));
    const sun = day(6);
    expect(weekAzm(part, sun)).toBe(240);
    expect(azmWeek(part, sun).sum).toBe(240);
    expect(weekLine(part, sun, undefined)?.sum).toBe(240);
    expect(bodyTiles(part, MON, sun).find((t) => t.key === 'azm')?.value).toBe(240);
  });
  it('die laufende Woche bis heute (Mittwoch): alle Stellen Summe bis heute', () => {
    const wed = day(2);
    expect(weekAzm(rows, wed)).toBe(60);
    expect(azmWeek(rows, wed).sum).toBe(60);
    expect(weekLine(rows, wed, undefined)?.sum).toBe(60);
    expect(bodyTiles(rows, MON, wed).find((t) => t.key === 'azm')?.value).toBe(60);
  });
});
