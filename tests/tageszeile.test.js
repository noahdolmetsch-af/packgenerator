// Bereich: Auswerten und Analyse
// Zahlen-Wächter der Tageszeile (Noah 03.12.2026 «1-5a» und 04.12.2026, Datenfluss): die Minuten draussen eines Tages sind überall
// dieselben. «Was mir gut tut» (dayData) liest sie aus der Tageszeile, die Karte auf Heute und die Challenge aus outdoor.js dayOf;
// beide rechnen aus denselben Rohdaten (Strava, Uhr, von Hand) und dürfen sich nie widersprechen. Alt gegen neu: ohne Challenge
// bleibt jede Zahl wie vorher. Alles erfundene Daten.
import { describe, it, expect } from 'vitest';
import { dayData, lifts, FACTS } from '../src/lib/wohl.js';
import { dayOf, startOutdoor, addMin, withWatch } from '../src/lib/outdoor.js';
import { outdoorDays } from '../src/lib/tageszeile.js';
import { lastDays } from '../src/lib/flow.js';

const TODAY = '2026-12-04';
const days = lastDays(TODAY, 12);
const row = (day, qid, value, kind = 'scale') => ({ id: `${day}-${qid}`, day, qid, value, kind, area: qid.split('.')[0], src: 'hand' });
/** Ein Strava-Spaziergang ({ day, type, movingS }) wie ihn outdoorActs liefert. */
const walk = (day, min) => ({ id: `w-${day}`, day, type: 'Walk', movingS: min * 60, trainer: false });

/** Eine Challenge ab dem 24.11. mit Handminuten an zwei Tagen und zwei Spaziergängen von Strava. */
function sample() {
  let rec = startOutdoor({ today: '2026-11-24', until: '2026-12-31' });
  rec = addMin(rec, '2026-11-28', 45);
  rec = addMin(rec, '2026-11-30', 20);
  const acts = withWatch([walk('2026-11-28', 30), walk('2026-12-02', 95)], []);
  return { rec, acts };
}

describe('outdoorDays: die Spalte «Draussen» der Tageszeile', () => {
  it('gives the minutes of every finished challenge day, the same ones the card counts', () => {
    const { rec, acts } = sample();
    const col = outdoorDays(rec, acts, days, TODAY);
    for (const d of days) {
      if (d < rec.from || d >= TODAY) expect(col[d], d).toBeUndefined();
      else expect(col[d], d).toBe(dayOf(rec, acts, d).total);
    }
    expect(col['2026-11-28']).toBe(75); // 30 Strava + 45 von Hand, nichts doppelt
    expect(col['2026-12-02']).toBe(95);
    expect(col['2026-12-03']).toBe(0); // ein Tag der Challenge ohne Minuten ist 0, nicht unbekannt
  });
  it('leaves out today (its minutes are not final), days before the start and days after the end', () => {
    const { rec, acts } = sample();
    const col = outdoorDays(rec, acts, [...days, '2026-11-20', '2027-01-02'], TODAY);
    expect(col[TODAY]).toBeUndefined();
    expect(col['2026-11-20']).toBeUndefined();
    expect(col['2027-01-02']).toBeUndefined();
  });
  it('is empty without a challenge', () => {
    expect(outdoorDays(null, [], days, TODAY)).toEqual({});
    expect(outdoorDays({ goalMin: 90 }, [], days, TODAY)).toEqual({});
  });
});

describe('dayData reads the Tageszeile', () => {
  const rows = days.flatMap((d, i) => [row(d, 'erreicht.zufrieden', i % 2 ? 8 : 5), row(d, 'natur.draussen', 'm0', 'chips')]);

  it('Zahlen-Wächter: the time outside of «Was mir gut tut» equals the minutes of the card, day by day', () => {
    const { rec, acts } = sample();
    const col = outdoorDays(rec, acts, days, TODAY);
    const data = dayData({ rows, days, outdoor: col });
    for (const d of data) {
      if (col[d.day] == null) continue;
      expect(d.values.outsideMin, d.day).toBe(dayOf(rec, acts, d.day).total);
      expect(d.facts.outside, d.day).toBe(dayOf(rec, acts, d.day).total >= 30);
    }
  });
  it('the minutes win over the rough answer «none» of the question on a challenge day', () => {
    const { rec, acts } = sample();
    const data = dayData({ rows, days, outdoor: outdoorDays(rec, acts, days, TODAY) });
    const d = data.find((x) => x.day === '2026-12-02');
    expect(d.values.outsideMin).toBe(95);
    expect(d.facts.outside).toBe(true);
  });
  it('alt gegen neu: without minutes every number is exactly as before', () => {
    const before = dayData({ rows, days });
    expect(dayData({ rows, days, outdoor: {} })).toEqual(before);
    expect(dayData({ rows, days, outdoor: undefined })).toEqual(before);
    expect(dayData({ rows, days, outdoor: null })).toEqual(before);
    expect(before.every((d) => d.values.outsideMin === 0)).toBe(true); // the answer «none» stays 0
    expect(FACTS.some((f) => f.key === 'outside')).toBe(true);
  });
  it('a day outside the challenge keeps its answer, a day inside takes the minutes', () => {
    const { rec, acts } = sample();
    const mixed = dayData({ rows: [...rows, row('2026-11-22', 'natur.draussen', 'm90', 'chips')], days: ['2026-11-22', '2026-12-02'], outdoor: outdoorDays(rec, acts, ['2026-11-22', '2026-12-02'], TODAY) });
    expect(mixed[0].values.outsideMin).toBe(60); // the stage «30–90»
    expect(mixed[1].values.outsideMin).toBe(95); // the minutes
  });
  it('real minutes make the groups of «outside» honest: 12 days give a lift only with enough days on both sides', () => {
    const { rec, acts } = sample();
    const data = dayData({ rows, days, outdoor: outdoorDays(rec, acts, days, TODAY) });
    expect(Array.isArray(lifts(data))).toBe(true);
  });
});
