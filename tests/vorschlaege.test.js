import { describe, it, expect } from 'vitest';
import TOURS from '../src/lib/vorschlaege/data/netz.js';
import MORE from '../src/lib/vorschlaege/data/netz-mehr.js';
import { daysOf, joinStages, MAX_STAGES } from '../src/lib/vorschlaege/tage.js';
import KANTONE from '../src/lib/vorschlaege/data/kantone.js';
import { kmMarks, stepFor, lineKm, pointAtKm, nearestOnLine } from '../src/lib/spur/kmmarks.js';
import { fineOfTour, coarseOfTour, kmsOf, steepest, stretchOf } from '../src/lib/vorschlaege/steil.js';
import { sortTours, SORTS } from '../src/lib/vorschlaege/sortieren.js';
import { FRAME, lv95, toXY, pathOf, ZURICH, countBy, sizes, tipPos, viewOf, TIP, LEAVE_MS } from '../src/lib/vorschlaege/karte.js';
import { technikQuery, carryStretches, scaleOf, carryOf, letterOf, technikOf, loadTechnik, readTechnik, technikKey, TECHNIK_FRESH_MS } from '../src/lib/vorschlaege/technik.js';
import { sourceUrl, routeOfTour, planDefaults, tripFromTour, plannedOf, bikesForTour } from '../src/lib/vorschlaege/planen.js';
import { stopsOf, connectionsUrl, stationsUrl, nearUrl, parseNear, minutesOf, parseConnections, parseStations, backTime, loadFahrplan, FAHRPLAN_KEY, FAHRPLAN_FRESH_MS } from '../src/lib/vorschlaege/fahrplan.js';
import { stitch, lengthM, resample, climbOf, surfaceClass, condEstimate, effortKm } from '../src/lib/vorschlaege/osmtour.js';
import { crowKm, travelMin, anreiseOf, dayHours, fitsHalfDay, withinTravel, TRAVELS, ZURICH_HB } from '../src/lib/vorschlaege/anreise.js';
import { CELL, cellOf, cellsOf, wetterUrl, parseWetter, dayVerdict, rainBefore, wetTrail, slipperyKm, snowCheck, technical, addDays, weekdayOf, dateOfChoice, datesOfChoice, verdictFor, bestDay, weekOf, sortByWeather, loadWetter, BEST_DAYS } from '../src/lib/vorschlaege/wetter.js';
import { NEAR_KM, HALF, spotList, reachedOf, spotsAlong, spotIndex, freshSpots, cantonNew, runsOf, neuOk, neuSort, toursNear, goalOf, monthOf, doneIn, tickTour, GOAL_STD } from '../src/lib/vorschlaege/neuland.js';
import { freeToday, freeOn, formFit, freeFit, bikeFit, doableToday, notDoableWhy, EASY_MAX_H } from '../src/lib/vorschlaege/passt.js';
import { REGIONS, LEVELS, COND_STD, ARTS, artsOf, levelsOf, condOf, matchCond, matchTech, sortNear, nearKm, hoursOf, splitHours, snowOf, filterTours, splitNow, gridOf, densify, newShare, awayKm, whyOf, warnsOf, gpxOf } from '../src/lib/vorschlaege/regeln.js';

const by = (id) => TOURS.find((t) => t.id === id);

const PILOT = ['sm-33', 'sm-10711', 'sm-250', 'sm-636', 'sm-332'];
/** The five pilot tours in their old order (the other tests keep their numbers). */
const P = PILOT.map(by);
const ids = (o, list = TOURS) => filterTours(list, o).map((t) => t.id);

describe('Tourenvorschläge: die Daten', () => {
  it('hat 200 Touren in der ersten Datei, je mit Linie, Höhenprofil, Untergrund und Kanton', () => {
    expect(TOURS.length).toBe(200);
    expect(new Set(TOURS.map((t) => t.id)).size).toBe(200);
    for (const t of TOURS) {
      expect(t.line.length).toBeGreaterThan(20);
      expect(t.ele.length).toBe(t.cls.length);
      expect(t.ele.length).toBeGreaterThan(10);
      expect(t.single + t.unpaved + t.paved).toBeGreaterThanOrEqual(98);
      expect(REGIONS.map((r) => r.key)).toContain(t.region);
      expect(Number.isFinite(t.dz)).toBe(true);
      for (const l of levelsOf(t)) expect(LEVELS).toContain(l);
    }
  });
  it('die fünf Pilot-Touren bleiben mit ihren Nummern', () => {
    for (const id of PILOT) expect(by(id)).toBeTruthy();
    expect(by('sm-33').title).toBe('Winterthur → Hulftegg');
  });
  it('liegt in der Schweiz und verteilt sich auf viele Kantone', () => {
    for (const t of TOURS) {
      const [la, lo] = t.line[0];
      expect(la).toBeGreaterThan(45.7);
      expect(la).toBeLessThan(47.9);
      expect(lo).toBeGreaterThan(5.9);
      expect(lo).toBeLessThan(10.6);
    }
    const n = {};
    for (const t of TOURS) n[t.region] = (n[t.region] ?? 0) + 1;
    expect(Object.keys(n).length).toBeGreaterThanOrEqual(20);
    expect(by('sm-332').single).toBeGreaterThan(40);
  });
  it('alle offiziell schweren Etappen sind dabei, dazu die stärksten «mittel» (best, in Kantonen ohne schwere Tour) und mittlere mit viel Aufstieg', () => {
    const best = TOURS.filter((t) => t.best);
    expect(best.length).toBeGreaterThanOrEqual(5);
    for (const t of best) {
      expect(t.cond).toBe('medium');
      expect(TOURS.filter((x) => x.region === t.region && x.cond === 'difficult')).toEqual([]);
    }
    expect(TOURS.filter((t) => t.cond === 'difficult').length).toBeGreaterThanOrEqual(125);
    for (const t of TOURS.filter((x) => x.cond === 'medium' && !x.best && !PILOT.includes(x.id))) expect(t.up).toBeGreaterThanOrEqual(900);
  });
});

describe('Tourenvorschläge: Stufen und Reihenfolge', () => {
  it('Standard: nur schwere Kondition (Noah 23.11.2026); Technik schränkt nur ein', () => {
    expect(COND_STD).toEqual(['difficult']);
    expect(ids({}, P)).toEqual(['sm-33', 'sm-332']);
    expect(ids({ conds: ['medium'] }, P)).toEqual(['sm-250', 'sm-636']);
    expect(ids({ conds: [] }, P).length).toBe(5);
    expect(ids({ techs: ['difficult'] }, P)).toEqual(['sm-332']);
    expect(ids({ conds: [], techs: ['medium'] }, P).sort()).toEqual(['sm-10711', 'sm-33', 'sm-636']);
  });
  it('eine Abfahrt hat keine Kondition: sie zählt als leicht und hat nur Technik', () => {
    const d = by('sm-10711');
    expect(levelsOf(d)).toEqual(['medium']);
    expect(condOf(d)).toBe('easy');
    expect(matchCond(d, ['difficult'], [])).toBe(false);
    expect(matchCond(d, ['easy'], [])).toBe(true);
    expect(matchTech(d, ['medium'])).toBe(true);
    expect(matchTech(d, ['difficult'])).toBe(false);
  });
  it('die stärkste Tour eines gewählten Kantons zeigt sich auch bei «schwer», sonst nicht', () => {
    const b = TOURS.find((t) => t.best);
    expect(ids({}).includes(b.id)).toBe(false);
    expect(ids({ regions: [b.region] })).toEqual([b.id]);
  });
  it('Kanton, Zeit und ausgeblendete Touren', () => {
    expect(ids({ regions: ['zh'], conds: [] }, P)).toEqual(['sm-10711', 'sm-33']); // nearest first
    expect(ids({ regions: ['gr'], conds: [], hidden: ['sm-250'] }, P)).toEqual(['sm-636', 'sm-332']);
    expect(ids({ maxHours: 1, conds: [] }, P)).toEqual(['sm-10711']);
    expect(ids({ maxHours: 6 }).length).toBeGreaterThan(10);
  });
  it('zuerst die Nächsten: ohne Wohnort ab Zürich Hauptbahnhof, mit Wohnort ab dort', () => {
    const list = sortNear(TOURS, null);
    for (let i = 1; i < list.length; i++) expect(list[i - 1].dz).toBeLessThanOrEqual(list[i].dz);
    expect(nearKm(by('sm-33'), null)).toBe(by('sm-33').dz);
    const home = { lat: 46.8, lon: 9.83 }; // Davos
    expect(sortNear(TOURS, home)[0].region).toBe('gr');
    expect(ids({}, TOURS)[0]).toBe(sortNear(TOURS, null).find((t) => t.cond === 'difficult').id);
  });
});

describe('Tourenvorschläge: Zeit', () => {
  it('rechnet mit deinem Tempo, sonst mit dem Standard, in 5-Minuten-Schritten', () => {
    const t = by('sm-250');
    const std = hoursOf(t);
    expect(std).toBeGreaterThan(2);
    expect(hoursOf(t, { kmh: 24, climbMh: 900 })).toBeLessThan(std);
    expect(Math.round(std * 60) % 5).toBe(0);
    expect(splitHours(2.75)).toEqual({ h: 2, min: 45 });
  });
});

describe('Tourenvorschläge: Schnee (Faustregel nach Monat und Höhe)', () => {
  it('Hulftegg (1004 m) im November kein Schnee, Flims (1861 m) möglich, Davos (2348 m) wahrscheinlich', () => {
    expect(snowOf(by('sm-33'), 11)).toBeNull();
    expect(snowOf(by('sm-250'), 11)).toBe('possible');
    expect(snowOf(by('sm-332'), 11)).toBe('likely');
    expect(snowOf(by('sm-332'), 7)).toBeNull();
    expect(snowOf(by('sm-33'), 1)).toBe('possible');
  });
  it('trennt «passt jetzt» und «heute nicht»', () => {
    const { fits, notNow } = splitNow(P, 11);
    expect(fits.map((t) => t.id)).toEqual(['sm-33', 'sm-10711', 'sm-250']);
    expect(notNow.map((t) => t.id)).toEqual(['sm-636', 'sm-332']);
    expect(splitNow(P, 7).notNow).toEqual([]);
  });
});

describe('Tourenvorschläge: neu für dich', () => {
  const t = by('sm-33');
  it('ohne eigene Fahrten kein Wert', () => {
    expect(gridOf([])).toBeNull();
    expect(newShare(t, null)).toBeNull();
  });
  it('eine Fahrt auf der ganzen Strecke: nichts neu; eine weit weg: alles neu', () => {
    const same = gridOf([densify(t.line, 50)]);
    expect(newShare(t, same)).toBe(0);
    const far = gridOf([[[46.0, 7.0], [46.01, 7.01]]]);
    expect(newShare(t, far)).toBe(1);
  });
  it('eine halbe Strecke gefahren: etwa die Hälfte neu', () => {
    const half = gridOf([densify(t.line.slice(0, Math.floor(t.line.length / 2)), 50)]);
    const s = newShare(t, half);
    expect(s).toBeGreaterThan(0.35);
    expect(s).toBeLessThan(0.65);
  });
  it('Abstand zum Wohnort', () => {
    expect(awayKm(t, null)).toBeNull();
    const km = awayKm(t, { lat: 47.3769, lon: 8.5417 });
    expect(km).toBeGreaterThan(10);
    expect(km).toBeLessThan(40);
  });
});

describe('Tourenvorschläge: «Warum dieser Vorschlag?» und Warnungen', () => {
  it('nennt Zeit, Schnee, Stufe, neu und Abstand', () => {
    const t = by('sm-332');
    const w = whyOf(t, { month: 11, maxHours: 3, pace: null, grid: gridOf([[[46.0, 7.0]]]), home: { lat: 47.38, lon: 8.54 } });
    expect(w.map((x) => x.k)).toEqual(['time', 'trip', 'snow', 'level', 'new', 'away']);
    expect(w.find((x) => x.k === 'time').tone).toBe('warn');
    expect(w.find((x) => x.k === 'snow').state).toBe('likely');
    expect(w.find((x) => x.k === 'new').share).toBe(100);
  });
  it('eine ruhige Tour hat keine Warnung', () => {
    const t = by('sm-33');
    expect(warnsOf(t, 11)).toEqual([{ k: 'level' }]); // Kondition schwierig
    expect(warnsOf(by('sm-10711'), 11)).toEqual([]);
    expect(whyOf(by('sm-10711'), { month: 11 }).find((x) => x.k === 'snow').tone).toBe('ok');
  });
});

describe('Tourenvorschläge: GPX', () => {
  it('schreibt eine Spur mit Höhe', () => {
    const g = gpxOf(by('sm-33'));
    expect(g).toContain('<trkpt');
    expect(g).toContain('<ele>');
    expect(g).toContain('Winterthur');
  });
});

describe('Tourenvorschläge: Art und Start', () => {
    it('Art: Singletrail, Abfahrt, Schotter und Wege, Runde', () => {
    expect(artsOf(by('sm-332'))).toEqual(['trail', 'loop']);
    expect(artsOf(by('sm-10711'))).toEqual(['trail', 'downhill']);
    expect(artsOf(by('sm-33'))).toEqual(['gravel']);
    expect(artsOf(by('sm-636'))).toEqual(['gravel', 'loop']);
    for (const t of TOURS) for (const k of artsOf(t)) expect(ARTS).toContain(k);
  });
  it('filtert nach Art (eine genügt); ohne Wahl alle', () => {
    expect(ids({ conds: [], arts: ['downhill'] }, P)).toEqual(['sm-10711']);
    expect(ids({ conds: [], arts: ['trail'] }, P)).toEqual(['sm-10711', 'sm-332']);
    expect(ids({ conds: [], arts: ['loop', 'downhill'] }, P)).toEqual(['sm-10711', 'sm-250', 'sm-636', 'sm-332']);
    expect(ids({ conds: [], arts: [] }, P).length).toBe(5);
  });
  it('Start: bis x km vom Wohnort, ohne Wohnort kein Filter', () => {
    const home = { lat: 47.3769, lon: 8.5417 };
    expect(ids({ conds: [], maxAway: 30, home }, P)).toEqual(['sm-10711', 'sm-33']);
    expect(ids({ conds: [], maxAway: 30, home: null }, P).length).toBe(5);
    expect(ids({ conds: [], maxAway: 100, home }, P).length).toBeGreaterThanOrEqual(2);
  });
});

describe('Tourenvorschläge: die Karte', () => {
  it('rechnet Breite und Länge in das Landesnetz um (Zürich HB und Bern)', () => {
    const [e, n] = lv95(47.3779, 8.5403);
    expect(Math.abs(e - 2683260)).toBeLessThan(300);
    expect(Math.abs(n - 1247900)).toBeLessThan(300);
    const [be, bn] = lv95(46.9511, 7.4386);
    expect(Math.abs(be - 2600000)).toBeLessThan(300);
    expect(Math.abs(bn - 1200000)).toBeLessThan(100);
  });
  it('legt Zürich und jede Tour in den Rahmen 1440 × 900', () => {
    expect(FRAME.w).toBe(1440);
    expect(FRAME.h).toBe(900);
    expect(KANTONE.w).toBe(1440);
    expect(ZURICH[0]).toBeGreaterThan(700);
    expect(ZURICH[0]).toBeLessThan(900);
    for (const t of TOURS) {
      const [x, y] = toXY(t.line[0]);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(1440);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(900);
    }
    expect(pathOf(by('sm-33').line)).toMatch(/^M[\d.]+ [\d.]+L/);
  });
  it('hat für jeden Kanton der Touren eine Fläche und eine Beschriftung', () => {
    expect(Object.keys(KANTONE.paths).length).toBe(26);
    for (const t of TOURS) {
      expect(KANTONE.paths[t.region]).toBeTruthy();
      expect(KANTONE.labels[t.region]).toBeTruthy();
    }
    for (const r of REGIONS) expect(KANTONE.paths[r.key]).toBeTruthy();
  });
  it('zählt die Touren je Kanton, und die Zeichengrössen bleiben lesbar', () => {
    expect(countBy(P).gr).toBe(3);
    expect(countBy([]).gr).toBeUndefined();
    expect(sizes(1).dot).toBe(3.2);
    expect(sizes(0.27).dot).toBeGreaterThan(sizes(1).dot);
    // the same size on the screen: dot (frame units) times the scale is the same everywhere
    expect(sizes(0.27).dot * 0.27).toBeCloseTo(sizes(2).dot * 2, 5);
    expect(sizes(0.27).font * 0.27).toBeGreaterThanOrEqual(12);
  });

  it('die Karte zoomt auf die gewählten Kantone, im Format des Rahmens', () => {
    const paths = { a: 'M100 100L300 100L300 200L100 200', b: 'M1000 700L1100 700L1100 800' };
    expect(viewOf(paths, [])).toEqual({ x: 0, y: 0, w: FRAME.w, h: FRAME.h });
    expect(viewOf(paths, ['zz'])).toEqual({ x: 0, y: 0, w: FRAME.w, h: FRAME.h });
    const v = viewOf(paths, ['a']);
    expect(v.w / v.h).toBeCloseTo(FRAME.w / FRAME.h, 5);
    expect(v.x).toBeLessThanOrEqual(100);
    expect(v.x + v.w).toBeGreaterThanOrEqual(300);
    expect(v.y).toBeLessThanOrEqual(100);
    expect(v.y + v.h).toBeGreaterThanOrEqual(200);
    const two = viewOf(paths, ['a', 'b']);
    expect(two.w).toBeLessThanOrEqual(FRAME.w);
    expect(two.x).toBeGreaterThanOrEqual(0);
    expect(two.y + two.h).toBeLessThanOrEqual(FRAME.h);
  });
});

describe('Tourenvorschläge: die Karte zeigt die Zahlen beim Hovern', () => {
  it('die Karte steht über dem Punkt, in der Mitte', () => {
    const p = tipPos([600, 400], [1200, 800]);
    expect(p.below).toBe(false);
    expect(p.left).toBe(600 - p.width / 2);
    expect(p.top).toBe(400 - TIP.gap - TIP.h);
  });
  it('am Rand rutscht sie in die Karte zurück, ganz oben darunter', () => {
    const l = tipPos([5, 400], [1200, 800]);
    expect(l.left).toBeGreaterThanOrEqual(4);
    const r = tipPos([1195, 400], [1200, 800]);
    expect(r.left + r.width).toBeLessThanOrEqual(1200 - 4);
    const top = tipPos([600, 20], [1200, 800]);
    expect(top.below).toBe(true);
    expect(top.top).toBeGreaterThan(20);
  });
  it('auf einer schmalen Karte wird sie schmaler, nie breiter als die Karte', () => {
    const p = tipPos([100, 300], [300, 500]);
    expect(p.width).toBeLessThanOrEqual(300 - 8);
    expect(p.left).toBeGreaterThanOrEqual(4);
  });
});

describe('Tourenvorschläge: die Hover-Karte deckt ihren Punkt nie zu (Flackern, Noah 30.11.2026)', () => {
  const R = 12; // the dot with its ring
  const covers = (p, h, dot) => p.left <= dot[0] + R && dot[0] - R <= p.left + p.width && p.top <= dot[1] + R && dot[1] - R <= p.top + h;
  it('mit der echten Höhe (auch 230 px mit Kondition, Technik und Wetter) bleibt der Punkt frei', () => {
    for (const h of [132, 180, 230, 280]) {
      for (const dot of [[600, 400], [600, 120], [60, 300], [1150, 700]]) {
        const p = tipPos(dot, [1200, 800], { ...TIP, h });
        expect(covers(p, h, dot)).toBe(false);
      }
    }
  });
  it('mit der geschätzten Höhe 132 und einer echten von 230 wäre er zugedeckt (der alte Fehler)', () => {
    const dot = [600, 400];
    const p = tipPos(dot, [1200, 800]);
    expect(covers(p, 230, dot)).toBe(true);
  });
  it('die Karte schliesst erst nach einer kurzen Zeit, damit der Zeiger sie erreichen kann', () => {
    expect(LEAVE_MS).toBeGreaterThanOrEqual(100);
    expect(LEAVE_MS).toBeLessThanOrEqual(400);
  });
});

describe('Tourenvorschläge: km-Marken auf der Tourlinie', () => {
  it('die Schrittweite passt zur Länge', () => {
    expect(stepFor(4)).toBe(1);
    expect(stepFor(12)).toBe(5);
    expect(stepFor(44)).toBe(10);
    expect(stepFor(130)).toBe(20);
  });
  it('eine Marke alle 10 km, nicht ganz am Ende, in der Reihenfolge der Linie', () => {
    const t = by('sm-33');
    const marks = kmMarks(t.line);
    expect(marks.length).toBeGreaterThanOrEqual(2);
    expect(marks.map((m) => m.km)).toEqual(marks.map((_, i) => (i + 1) * stepFor(t.km)));
    expect(marks.at(-1).km).toBeLessThan(t.km + 1);
    for (const m of marks) expect(m.pos).toHaveLength(2);
  });
  it('ohne Linie gibt es keine Marken', () => {
    expect(kmMarks([])).toEqual([]);
    expect(kmMarks([[47, 8]])).toEqual([]);
  });
});

describe('Tourenvorschläge: Ort auf der Linie (Profil und Karte zeigen dieselbe Stelle)', () => {
  const t = by('sm-33');
  it('die Länge der Linie passt ungefähr zur Tour', () => {
    expect(lineKm(t.line)).toBeGreaterThan(t.km * 0.6);
    expect(lineKm(t.line)).toBeLessThan(t.km * 1.4);
  });
  it('Anfang und Ende der Linie sind ihre Endpunkte', () => {
    expect(pointAtKm(t.line, 0)).toEqual(t.line[0]);
    const end = pointAtKm(t.line, lineKm(t.line));
    expect(Math.abs(end[0] - t.line.at(-1)[0])).toBeLessThan(1e-3);
  });
  it('ein Punkt der Linie liegt bei seinem km und ist nicht entfernt', () => {
    const km = lineKm(t.line) / 2;
    const p = pointAtKm(t.line, km);
    const n = nearestOnLine(t.line, p);
    expect(Math.abs(n.km - km)).toBeLessThan(0.1);
    expect(n.away).toBeLessThan(0.05);
  });
  it('ein Punkt weit weg meldet seine Entfernung', () => {
    expect(nearestOnLine(t.line, [t.line[0][0] + 0.5, t.line[0][1]]).away).toBeGreaterThan(20);
  });
});

describe('Tourenvorschläge: Höhenprofil aus den Höhen', () => {
  const t = by('sm-33');
  it('die km der Höhen liegen gleichmässig von 0 bis zur Länge', () => {
    const ks = kmsOf(t.ele, t.km);
    expect(ks[0]).toBe(0);
    expect(ks.at(-1)).toBeCloseTo(t.km, 6);
  });
  it('grobes und feines Profil haben für jede Höhe einen Punkt oder mehr', () => {
    expect(coarseOfTour(t)).toHaveLength(t.ele.length);
    expect(fineOfTour(t)).toBeTruthy();
  });
  it('ohne Höhen gibt es kein Profil', () => {
    expect(fineOfTour({ ele: [], km: 5 })).toBeNull();
    expect(coarseOfTour({})).toEqual([]);
  });
});

describe('Tourenvorschläge: die steilsten Stücke', () => {
  const flat = { km: 10, ele: Array.from({ length: 101 }, (_, i) => 500 + i) }; // 1 m per 100 m = 1 %
  it('eine flache Tour hat kein steiles Stück', () => {
    expect(steepest(flat)).toEqual([]);
    expect(steepest({ km: 0, ele: [] })).toEqual([]);
  });
  it('ein steiles Stück wird gefunden, mit km, Schnitt und Höhenmetern', () => {
    // km 4–5 climbs 150 m over 1 km = 15 %
    const ele = flat.ele.map((m, i) => (i < 40 ? 500 : i <= 50 ? 500 + (i - 40) * 15 : 650));
    const r = steepest({ km: 10, ele });
    expect(r).toHaveLength(1);
    expect(r[0].fromKm).toBeGreaterThanOrEqual(3.5);
    expect(r[0].toKm).toBeLessThanOrEqual(5.5);
    expect(r[0].avg).toBeGreaterThanOrEqual(12);
    expect(r[0].up).toBeGreaterThan(100);
  });
  it('höchstens drei Stücke, das steilste zuerst, ein Gefälle zählt nicht', () => {
    const ele = [];
    let m = 500;
    for (let i = 0; i <= 200; i++) {
      const up = [20, 60, 100, 140, 180].some((a) => i >= a && i < a + 5) ? 20 + [20, 60, 100, 140, 180].indexOf([20, 60, 100, 140, 180].find((a) => i >= a && i < a + 5)) : 0;
      m += up ? up : i > 190 ? -30 : 0;
      ele.push(m);
    }
    const r = steepest({ km: 20, ele });
    expect(r.length).toBeLessThanOrEqual(3);
    for (let i = 1; i < r.length; i++) expect(r[i - 1].avg).toBeGreaterThanOrEqual(r[i].avg);
    expect(r.every((x) => x.up > 0)).toBe(true);
  });
  it('die Stücke der echten Touren sind plausibel (Prozent, km innerhalb der Tour)', () => {
    for (const t of TOURS) {
      for (const p of steepest(t)) {
        expect(p.fromKm).toBeGreaterThanOrEqual(0);
        expect(p.toKm).toBeLessThanOrEqual(t.km + 0.1);
        expect(p.avg).toBeGreaterThanOrEqual(12);
        expect(p.max).toBeGreaterThanOrEqual(p.avg);
      }
    }
  });
  it('das Stück auf der Linie beginnt und endet an Punkten der Linie', () => {
    const t = by('sm-33');
    const s = stretchOf(t.line, 5, 6, pointAtKm, 1);
    expect(s.length).toBeGreaterThanOrEqual(2);
    expect(nearestOnLine(t.line, s[0]).away).toBeLessThan(0.05);
    expect(nearestOnLine(t.line, s.at(-1)).away).toBeLessThan(0.05);
  });
});

describe('Tourenvorschläge: Anreise (Schätzung)', () => {
  it('rechnet ÖV mit Velo und Auto aus der Luftlinie, in 5-Minuten-Schritten', () => {
    expect(travelMin(0, 'pt')).toBe(30);
    expect(travelMin(100, 'pt')).toBe(105);
    expect(travelMin(100, 'car')).toBe(105);
    expect(travelMin(20, 'car')).toBeLessThan(travelMin(20, 'pt'));
    for (const km of [3, 17, 66, 143]) expect(travelMin(km, 'pt') % 5).toBe(0);
    expect(crowKm([47, 8], [47, 8])).toBe(0);
    expect(Math.round(crowKm([47.0, 8.0], [48.0, 8.0]))).toBe(111);
  });
  it('ohne Wohnort ab Zürich Hauptbahnhof; eine Strecke kommt vom Ende zurück, eine Runde vom Start', () => {
    const one = by('sm-33'); // Winterthur → Hulftegg, Einweg
    const a = anreiseOf(one, null, 'pt');
    expect(a.fromHome).toBe(false);
    expect(a.outKm).toBeGreaterThan(10);
    expect(a.backKm).not.toBe(a.outKm);
    const loop = by('sm-332'); // Davos, Runde
    const b = anreiseOf(loop, { lat: ZURICH_HB.lat, lon: ZURICH_HB.lon }, 'pt');
    expect(b.fromHome).toBe(true);
    expect(b.out).toBe(b.back);
    expect(anreiseOf({ line: [] }, null)).toBeNull();
  });
  it('ganzer Tag und halber Tag', () => {
    const a = { out: 60, back: 90 };
    expect(dayHours(4, a)).toBe(6.5);
    expect(dayHours(4, null)).toBe(4);
    expect(fitsHalfDay(2, { out: 30, back: 30 })).toBe(true);
    expect(fitsHalfDay(4, a)).toBe(false);
  });
  it('Filter: die längste Anreise (hin oder zurück) bis x Minuten; ohne Wahl alle', () => {
    expect(withinTravel({ out: 60, back: 90 }, 60)).toBe(false);
    expect(withinTravel({ out: 60, back: 90 }, 120)).toBe(true);
    expect(withinTravel({ out: 60, back: 90 }, null)).toBe(true);
    const all = filterTours(TOURS, { conds: [] });
    const near = filterTours(TOURS, { conds: [], maxTravel: TRAVELS[0] });
    expect(near.length).toBeGreaterThan(0);
    expect(near.length).toBeLessThan(all.length);
    for (const t of near) {
      const a = anreiseOf(t, null, 'pt');
      expect(Math.max(a.out, a.back)).toBeLessThanOrEqual(60);
    }
    expect(filterTours(TOURS, { conds: [], maxTravel: 60, mode: 'car' }).length).toBeGreaterThanOrEqual(near.length);
  });
  it('«Warum dieser Vorschlag?» nennt die Anreise und den ganzen Tag', () => {
    const w = whyOf(by('sm-33'), { month: 11, mode: 'pt' }).find((x) => x.k === 'trip');
    expect(w.out).toBeGreaterThan(0);
    expect(w.day).toBeGreaterThan(w.out / 60);
    expect(typeof w.half).toBe('boolean');
    const far = whyOf(by('sm-332'), { month: 11, mode: 'pt' }).find((x) => x.k === 'trip');
    expect(far.half).toBe(false);
    expect(far.tone).toBe('warn');
  });
});

describe('Tourenvorschläge: passt zu dir', () => {
  // 23.11.2026, 08:00 Zürich (UTC+1); Sonnenuntergang 16:30
  const OFF = 3600;
  const at = (h, m = 0) => Date.parse('2026-11-23T00:00:00Z') + (h * 60 + m) * 6e4 - OFF * 1000;
  const core = { offset: OFF, days: [{ date: '2026-11-23', set: at(16, 30), rise: at(7, 45) }] };
  const now = at(8, 0);

  it('freie Zeit: von jetzt plus Bereitmachen bis Sonnenuntergang', () => {
    const w = freeToday(core, [], [], now);
    expect(w.start).toBe(at(8, 30));
    expect(w.end).toBe(at(16, 30));
    expect(w.until).toBe('sunset');
    expect(w.hours).toBeCloseTo(8, 5);
  });
  it('freie Zeit: ein eigener Termin begrenzt das Fenster; ohne Wetterdaten gibt es keins', () => {
    const items = [{ kind: 'date', day: '2026-11-23', time: '12:00', mins: 60, title: 'Zahnarzt' }];
    const w = freeToday(core, [], items, now);
    expect(w.end).toBe(at(12, 0));
    expect(w.until).toBe('date');
    expect(w.hours).toBeCloseTo(3.5, 5);
    expect(freeToday(null, [], [], now)).toBeNull();
  });
  it('freie Zeit: ein Termin am Anfang schiebt den Start nach hinten', () => {
    const items = [{ kind: 'date', day: '2026-11-23', time: '08:00', mins: 120, title: 'Termin' }];
    const w = freeToday(core, [], items, now);
    expect(w.start).toBe(at(10, 0));
  });
  it('freie Zeit eines spaeteren Tages: ab 7 Uhr bis Sonnenuntergang, mit eigenem Termin kuerzer', () => {
    const at2 = (h, m = 0) => at(h, m) + 864e5;
    const core2 = { offset: OFF, days: [{ date: '2026-11-23', set: at(16, 30), rise: at(7, 45) }, { date: '2026-11-24', set: at2(16, 28), rise: at2(7, 47) }] };
    const w = freeOn(core2, [], [], '2026-11-24', now);
    expect(w.start).toBe(at2(7, 0));
    expect(w.end).toBe(at2(16, 28));
    expect(w.until).toBe('sunset');
    const items = [{ kind: 'date', day: '2026-11-24', time: '13:00', mins: 60, title: 'Termin' }];
    const w2 = freeOn(core2, [], items, '2026-11-24', now);
    expect(w2.end).toBe(at2(13, 0));
    expect(w2.until).toBe('date');
    expect(freeOn(null, [], [], '2026-11-24', now)).toBeNull();
  });
  it('Tage eines Chips: Wochenende ist Samstag und Sonntag, ein Sonntag allein, sonst ein Tag', () => {
    expect(datesOfChoice('weekend', '2026-11-24')).toEqual(['2026-11-28', '2026-11-29']);
    expect(datesOfChoice('weekend', '2026-11-29')).toEqual(['2026-11-29']);
    expect(datesOfChoice('tomorrow', '2026-11-24')).toEqual(['2026-11-25']);
    expect(datesOfChoice('nope', '2026-11-24')).toEqual([]);
  });
  it('Form: Ruhe warnt immer, leicht warnt bei langen Touren, normal und bereit passen', () => {
    const long = by('sm-332');
    const t = TOURS.find((x) => hoursOf(x) <= EASY_MAX_H && (x.up ?? 0) <= 1200);
    expect(formFit(t, 'rest').tone).toBe('warn');
    expect(formFit(t, 'easy').tone).toBe('ok');
    expect(formFit(long, 'easy').tone).toBe('warn');
    expect(formFit(t, 'normal').key).toBe('fit');
    expect(formFit(t, 'hard').tone).toBe('ok');
    expect(formFit(t, null)).toBeNull();
  });
  it('freie Zeit gegen Tour: der ganze Tag (Fahrt plus Anreise) muss ins Fenster passen', () => {
    const t = by('sm-332');
    const small = freeFit(t, { hours: 1, end: at(10), until: 'date' });
    expect(small.tone).toBe('warn');
    const big = freeFit(t, { hours: 24, end: at(23), until: 'late' });
    expect(big.tone).toBe('ok');
    expect(freeFit(t, null)).toBeNull();
  });
  it('Velo: mit Mountainbike passt es, ohne warnt es, ohne Velos sagt es nichts', () => {
    expect(bikeFit([])).toBeNull();
    expect(bikeFit([{ id: 1, kind: 'mtb' }]).key).toBe('mtb');
    expect(bikeFit([{ id: 2, kind: 'road' }]).key).toBe('nomtb');
    expect(bikeFit([{ id: 3, kind: 'mtb', retired: true }])).toBeNull();
  });
  it('heute machbar: Ruhe sagt nein; mit Fenster zählt der ganze Tag; ohne Angaben ja', () => {
    const t = by('sm-332');
    expect(doableToday(t, {})).toBe(true);
    expect(doableToday(t, { level: 'rest' })).toBe(false);
    expect(doableToday(t, { level: 'hard', win: { hours: 1, end: at(10), until: 'date' } })).toBe(false);
    expect(doableToday(t, { level: 'hard', win: { hours: 24, end: at(23), until: 'late' } })).toBe(true);
  });
  it('nicht machbar nennt den Grund: Ruhe, zu wenig freie Zeit, sonst keinen', () => {
    const t = by('sm-332');
    expect(notDoableWhy(t, {})).toBeNull();
    expect(notDoableWhy(t, { level: 'rest' })).toEqual({ key: 'rest' });
    const w = notDoableWhy(t, { level: 'hard', win: { hours: 1, end: at(10), until: 'date' } });
    expect(w.key).toBe('free');
    expect(w.free).toBe(1);
    expect(w.day).toBeGreaterThan(1);
    expect(notDoableWhy(t, { level: 'hard', win: { hours: 24, end: at(23), until: 'late' } })).toBeNull();
  });
  it('«Warum dieser Vorschlag?» hat die Zeilen frei, Form und Velo nur, wenn die App sie kennt', () => {
    const t = by('sm-33');
    const ks = (c) => whyOf(t, { month: 11, ...c }).map((r) => r.k);
    expect(ks({})).not.toContain('free');
    expect(ks({})).not.toContain('form');
    expect(ks({})).not.toContain('bike');
    const all = ks({ win: { hours: 5, end: at(14), until: 'date' }, form: 'normal', bikes: [{ id: 1, kind: 'mtb' }] });
    expect(all).toEqual(expect.arrayContaining(['free', 'form', 'bike']));
    expect(all.indexOf('free')).toBeLessThan(all.indexOf('snow'));
  });
  it('filterTours: ok(t) engt zusätzlich ein', () => {
    const base = filterTours(TOURS, { conds: [] });
    const some = filterTours(TOURS, { conds: [], ok: (t) => t.region === 'gr' });
    expect(some.length).toBeGreaterThan(0);
    expect(some.length).toBeLessThan(base.length);
  });
});

describe('Tourenvorschläge: Wetter', () => {
  const day = (o = {}) => ({ date: '2026-11-24', code: 3, tmax: 12, tmin: 4, rain: 0, chance: 10, gust: 20, ...o });
  const tour = { id: 't', line: [[47.4, 8.5]], max: 900, single: 10, tech: 'easy' };
  const cell = cellOf(tour);
  const mk = (days, elevation = 500) => ({ [cell]: { elevation, days } });

  it('die Zelle ist der Start der Tour, alle Touren haben eine', () => {
    expect(cell).toBe(`${Math.round(47.4 / CELL)}:${Math.round(8.5 / CELL)}`);
    expect(cellOf({})).toBe(null);
    expect(TOURS.every((t) => cellOf(t))).toBe(true);
    const cells = cellsOf(TOURS);
    expect(cells.length).toBeGreaterThan(5);
    expect(cells.length).toBeLessThan(120);
    expect(cellsOf(TOURS)).toEqual(cells);
  });
  it('eine Anfrage für alle Zellen, ohne Wohnort', () => {
    const u = wetterUrl(cellsOf(TOURS));
    expect(u).toContain('past_days=2');
    expect(u).toContain('precipitation_sum');
    expect(u.length).toBeLessThan(4000);
  });
  it('parseWetter: eine Liste von Orten und ein einzelner Ort', () => {
    const one = { elevation: 450, daily: { time: ['2026-11-24'], weather_code: [3], temperature_2m_max: [10], temperature_2m_min: [2], precipitation_sum: [1.2], precipitation_probability_max: [30], wind_gusts_10m_max: [25] } };
    const r = parseWetter([one, one], ['1:1', '2:2']);
    expect(Object.keys(r)).toEqual(['1:1', '2:2']);
    expect(r['1:1'].days[0]).toEqual({ date: '2026-11-24', code: 3, tmax: 10, tmin: 2, rain: 1.2, chance: 30, gust: 25, snow: null });
    expect(Object.keys(parseWetter(one, ['9:9']))).toEqual(['9:9']);
    expect(parseWetter(null, ['1:1'])).toEqual({});
  });
  it('dayVerdict: Ampel nach Gewitter, Regen, Wind, Kälte oben und Hitze', () => {
    expect(dayVerdict(day(), tour, 500).level).toBe('good');
    expect(dayVerdict(day({ rain: 3 }), tour, 500)).toMatchObject({ level: 'fair', reasons: ['rain'] });
    expect(dayVerdict(day({ rain: 9 }), tour, 500)).toMatchObject({ level: 'bad', reasons: ['rain'] });
    expect(dayVerdict(day({ code: 95 }), tour, 500)).toMatchObject({ level: 'bad', reasons: ['thunder'] });
    expect(dayVerdict(day({ gust: 50 }), tour, 500)).toMatchObject({ level: 'fair', reasons: ['wind'] });
    expect(dayVerdict(day({ gust: 80 }), tour, 500)).toMatchObject({ level: 'bad', reasons: ['wind'] });
    expect(dayVerdict(day({ tmax: 34 }), tour, 500)).toMatchObject({ level: 'fair', reasons: ['hot'] });
    // 400 m höher als der Ort: 2,6 Grad kälter
    expect(dayVerdict(day({ tmax: 5 }), tour, 500).top).toBe(2.4);
    expect(dayVerdict(day({ tmax: 5 }), tour, 500)).toMatchObject({ level: 'fair', reasons: ['cold'] });
    expect(dayVerdict(day({ tmax: -1 }), tour, 500)).toMatchObject({ level: 'bad', reasons: ['cold'] });
    expect(dayVerdict(day({ rain: 9, gust: 50 }), tour, 500).reasons).toEqual(['rain', 'wind']);
    expect(dayVerdict(null, tour, 500)).toBe(null);
    expect(dayVerdict(day({ rain: null, gust: null, code: null }), tour, 500)).toBe(null);
  });
  it('rutschige Kilometer: Anteil Singletrail mal Laenge, gerundet, 0 ohne Angabe', () => {
    expect(slipperyKm({ km: 40, single: 35 })).toBe(14);
    expect(slipperyKm({ km: 40, single: 0 })).toBe(0);
    expect(slipperyKm({ km: 40 })).toBe(0);
    expect(slipperyKm({ single: 50 })).toBe(0);
    expect(slipperyKm({ km: 10, single: 140 })).toBe(10);
    expect(slipperyKm(null)).toBe(0);
  });

  it('nasse Wege: Regen der zwei Tage davor, rutschig nur bei Trail oder Technik', () => {
    const days = [day({ date: '2026-11-22', rain: 4 }), day({ date: '2026-11-23', rain: 3 }), day()];
    expect(rainBefore(days, 2)).toBe(7);
    expect(rainBefore(days, 0)).toBe(null);
    expect(technical({ single: 50 })).toBe(true);
    expect(technical({ single: 5, tech: 'medium' })).toBe(true);
    expect(technical({ single: 5, tech: 'easy' })).toBe(false);
    expect(wetTrail({ single: 60 }, days, 2)).toEqual({ mm: 7, state: 'slippery' });
    expect(wetTrail({ single: 0, tech: 'easy' }, days, 2)).toEqual({ mm: 7, state: 'fine' });
    expect(wetTrail({ single: 60 }, [day({ rain: 1 }), day({ rain: 1 }), day()], 2)).toBe(null);
  });
  it('Schnee-Check: Neuschnee der Tage davor und des Tages gegen den höchsten Punkt, kein Schnee = keine Zeile', () => {
    const high = { id: 'h', line: [[46.9, 8.6]], max: 2100 };
    const d = (o) => day({ tmax: 4, rain: 0, snow: 0, ...o });
    // zwei Tage davor 3 + 2 cm, der Tag selbst trocken und auf 2100 m ca. -4 Grad: liegt
    const lies = snowCheck(high, [d({ snow: 3 }), d({ snow: 2 }), d()], 2, 800);
    expect(lies).toMatchObject({ state: 'lies', cm: 5, max: 2100 });
    expect(lies.from).toBe(1100);
    // der Tag selbst bringt Schnee: fällt
    expect(snowCheck(high, [d(), d(), d({ snow: 4 })], 2, 800)).toMatchObject({ state: 'falls', cm: 4 });
    // Regen, der oben als Schnee fällt (kalt genug auf dem höchsten Punkt)
    expect(snowCheck(high, [d(), d(), d({ rain: 6 })], 2, 800)).toMatchObject({ state: 'falls', cm: 6 });
    // warm: die Schneegrenze liegt über dem höchsten Punkt, nichts zu sagen
    expect(snowCheck(high, [d({ snow: 3 }), d({ snow: 2 }), d({ tmax: 20 })], 2, 800)).toBe(null);
    // kein Schnee in den Tagen davor und heute
    expect(snowCheck(high, [d(), d(), d()], 2, 800)).toBe(null);
    // eine kleine Menge davor (unter 2 cm) zählt nicht
    expect(snowCheck(high, [d({ snow: 1 }), d({ snow: 0.5 }), d()], 2, 800)).toBe(null);
    // ohne Höhe der Zelle, ohne höchsten Punkt, ohne Tag: nichts
    expect(snowCheck(high, [d({ snow: 5 })], 0, null)).toBe(null);
    expect(snowCheck({ id: 'x' }, [d({ snow: 5 })], 0, 800)).toBe(null);
    expect(snowCheck(high, [], 0, 800)).toBe(null);
    // ältere gespeicherte Antworten ohne Schnee-Feld bleiben ohne Zeile
    expect(snowCheck(high, [day(), day(), day({ tmax: 4 })], 2, 800)).toBe(null);
  });
  it('Schnee-Check: die Antwort von Open-Meteo trägt den Schnee des Tages, die Adresse fragt ihn mit', () => {
    expect(wetterUrl([cellOf(tour)])).toContain('snowfall_sum');
    const out = parseWetter({ elevation: 500, daily: { time: ['2026-11-24'], weather_code: [3], temperature_2m_max: [4], temperature_2m_min: [1], precipitation_sum: [1], precipitation_probability_max: [30], wind_gusts_10m_max: [20], snowfall_sum: [2.5] } }, [cellOf(tour)]);
    expect(out[cellOf(tour)].days[0].snow).toBe(2.5);
  });
  it('Tage rechnen ohne Uhr', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30'); // Zeitumstellung
    expect(weekdayOf('2026-11-28')).toBe(6);
    expect(dateOfChoice('weekend', '2026-11-24')).toBe('2026-11-28');
    expect(dateOfChoice('weekend', '2026-11-28')).toBe('2026-11-28');
    expect(dateOfChoice('weekend', '2026-11-29')).toBe('2026-11-29');
    expect(dateOfChoice('tomorrow', '2026-11-30')).toBe('2026-12-01');
    expect(dateOfChoice('x', '2026-11-30')).toBe(null);
  });
  it('verdictFor, bestDay und weekOf: der beste Tag ist der erste gute, sonst der erste mit Vorsicht', () => {
    const days = ['24', '25', '26', '27', '28'].map((d, i) => day({ date: `2026-11-${d}`, rain: [9, 3, 0, 0, 0][i] }));
    const wx = mk(days);
    expect(verdictFor(tour, wx, 'today', '2026-11-24').level).toBe('bad');
    expect(verdictFor(tour, wx, 'tomorrow', '2026-11-24').level).toBe('fair');
    expect(verdictFor(tour, wx, 'weekend', '2026-11-24')).toMatchObject({ date: '2026-11-28', level: 'good' });
    expect(bestDay(tour, wx, '2026-11-24')).toMatchObject({ date: '2026-11-26', level: 'good' });
    const onlyFair = mk(days.map((d) => ({ ...d, rain: 3 })));
    expect(bestDay(tour, onlyFair, '2026-11-24')).toMatchObject({ date: '2026-11-24', level: 'fair' });
    expect(bestDay(tour, mk(days.map((d) => ({ ...d, rain: 12 }))), '2026-11-24')).toBe(null);
    expect(bestDay(tour, null, '2026-11-24')).toBe(null);
    expect(BEST_DAYS).toBe(10);
    const w = weekOf(tour, wx, '2026-11-24');
    expect(w.map((x) => x.level)).toEqual(['bad', 'fair', 'good', 'good', 'good']);
    expect(w[2].trail).toEqual({ mm: 12, state: 'fine' }); // 9 + 3 mm an den zwei Tagen davor
    expect(w[4].trail).toBe(null);
  });
  it('sortByWeather: gute Tage zuerst, schlechte und ohne Daten dahinter, stabil', () => {
    const a = { ...tour, id: 'a', line: [[47.4, 8.5]] };
    const b = { ...tour, id: 'b', line: [[46.0, 7.0]] };
    const c = { ...tour, id: 'c', line: [[47.4, 8.5]] };
    const wx = { [cellOf(a)]: { elevation: 500, days: [day({ rain: 9 })] }, [cellOf(b)]: { elevation: 500, days: [day()] } };
    expect(sortByWeather([a, b, c], wx, 'today', '2026-11-24').map((x) => x.id)).toEqual(['b', 'a', 'c']);
  });
  it('whyOf: die Zeile «weather» nur mit Vorhersage', () => {
    const t0 = by('sm-33');
    expect(whyOf(t0, { month: 11 }).some((x) => x.k === 'weather')).toBe(false);
    const w = whyOf(t0, { month: 11, weather: { today: { level: 'bad', reasons: ['rain'] }, best: { date: '2026-11-26' } } }).find((x) => x.k === 'weather');
    expect(w).toMatchObject({ tone: 'warn', level: 'bad', reasons: ['rain'] });
  });
  it('loadWetter: hält die Antwort drei Stunden, bei Ausfall die alte bis zu einem Tag', async () => {
    const rows = new Map();
    const db = { meta: { get: async (k) => rows.get(k), put: async (r) => rows.set(r.key, r) } };
    const two = [by('sm-33'), by('sm-10711')];
    const cells = cellsOf(two);
    const reply = () => cells.map(() => ({ elevation: 500, daily: { time: ['2026-11-24'], weather_code: [3], temperature_2m_max: [10], temperature_2m_min: [2], precipitation_sum: [0], precipitation_probability_max: [0], wind_gusts_10m_max: [20] } }));
    let n = 0;
    const fetcher = async () => { n++; return { ok: true, json: async () => (cells.length === 1 ? reply()[0] : reply()) }; };
    const t0 = 1_700_000_000_000;
    const first = await loadWetter(db, two, { fetcher, now: t0, online: true });
    expect(Object.keys(first)).toEqual(cells);
    await loadWetter(db, two, { fetcher, now: t0 + 2 * 36e5, online: true });
    expect(n).toBe(1);
    const down = async () => { throw new Error('offline'); };
    expect(await loadWetter(db, two, { fetcher: down, now: t0 + 5 * 36e5, online: true })).toEqual(first);
    expect(await loadWetter(db, two, { fetcher: down, now: t0 + 30 * 36e5, online: true })).toBe(null);
    expect(await loadWetter(db, [], { fetcher, now: t0 })).toBe(null);
  });
});

describe('Tourenvorschläge: Neuland', () => {
  const tour = by('sm-33');
  const mid = tour.line[Math.floor(tour.line.length / 2)];
  const cols = (spots = []) => [
    { id: 'passes', items: spots.filter((x) => x.kind === 'pass'), visited: new Map() },
    { id: 'peaks', items: spots.filter((x) => x.kind === 'peak'), visited: new Map([['k-gipfel', { years: {} }]]) },
    { id: 'cantons', items: [{ id: 'ZH' }, { id: 'GR' }], visited: new Map([['ZH', {}]]) },
  ];
  const spotsRaw = [
    { id: 'p-nahe', name: 'Nahe', kind: 'pass', lat: mid[0], lon: mid[1], alt: 1500 },
    { id: 'k-gipfel', name: 'Gipfel', kind: 'peak', lat: mid[0] + 0.0005, lon: mid[1], alt: 3100 },
    { id: 'p-fern', name: 'Fern', kind: 'pass', lat: 46.0, lon: 7.0, alt: 2000 },
  ];
  it('spotList und reachedOf: nur Pässe und Gipfel, mit Besuchen', () => {
    const cs = cols(spotsRaw);
    expect(spotList(cs).map((x) => x.id)).toEqual(['p-nahe', 'p-fern', 'k-gipfel']);
    expect(spotList([{ id: 'huts', items: [{ id: 'h', lat: 1, lon: 1 }] }])).toEqual([]);
    expect([...reachedOf(cs)]).toEqual(['k-gipfel']);
  });
  it('spotsAlong: nur was am Weg liegt, in der Reihenfolge der Tour, mit km', () => {
    const list = spotsAlong(tour, spotList(cols(spotsRaw)));
    expect(list.map((x) => x.id).sort()).toEqual(['k-gipfel', 'p-nahe']);
    expect(list[0].km).toBeLessThanOrEqual(list[1].km);
    expect(list.every((x) => x.away <= NEAR_KM)).toBe(true);
    expect(spotsAlong({ line: [] }, spotList(cols(spotsRaw)))).toEqual([]);
    expect(spotIndex([tour], spotList(cols(spotsRaw))).get(tour.id).length).toBe(2);
  });
  it('freshSpots: was du noch nicht erreicht hast', () => {
    const list = spotsAlong(tour, spotList(cols(spotsRaw)));
    expect(freshSpots(list, reachedOf(cols(spotsRaw))).map((x) => x.id)).toEqual(['p-nahe']);
  });
  it('cantonNew: neu, wenn du im Kanton noch nie gefahren bist', () => {
    const cs = cols(spotsRaw);
    expect(cantonNew({ region: 'zh' }, cs)).toBe(false);
    expect(cantonNew({ region: 'gr' }, cs)).toBe(true);
    expect(cantonNew({ region: 'gr' }, [])).toBe(null);
  });
  it('runsOf: Teile, die du gefahren bist, und neue Teile hängen ohne Lücke aneinander', () => {
    const line = tour.line;
    expect(runsOf(line, null)).toBeNull();
    const half = gridOf([densify(line.slice(0, Math.floor(line.length / 2)), 50)]);
    const runs = runsOf(line, half);
    expect(runs.some((r) => r.fresh)).toBe(true);
    expect(runs.some((r) => !r.fresh)).toBe(true);
    for (let i = 1; i < runs.length; i++) expect(runs[i].pts[0]).toEqual(runs[i - 1].pts.at(-1));
    expect(runsOf(line, gridOf([[[46.0, 7.0]]])).every((r) => r.fresh)).toBe(true);
  });
  it('neuOk und neuSort', () => {
    expect(HALF).toBe(0.5);
    expect(neuOk('half', { share: 0.6 })).toBe(true);
    expect(neuOk('half', { share: 0.3 })).toBe(false);
    expect(neuOk('half', { share: null })).toBe(true);
    expect(neuOk('places', { fresh: [] })).toBe(false);
    expect(neuOk('places', { fresh: [{}] })).toBe(true);
    expect(neuOk('canton', { canton: true })).toBe(true);
    expect(neuOk('canton', { canton: null })).toBe(false);
    expect(neuOk('sort', {})).toBe(true);
    const shares = { a: 0.2, b: 0.9, c: null, d: 0.9, e: 0.5 };
    expect(neuSort(['a', 'b', 'c', 'd', 'e'].map((id) => ({ id })), (x) => shares[x.id]).map((x) => x.id)).toEqual(['b', 'd', 'e', 'a', 'c']);
  });
  it('toursNear: Touren an einem Punkt, die nächste zuerst', () => {
    const r = toursNear(TOURS, mid[0], mid[1]);
    expect(r.length).toBeGreaterThan(0);
    expect(r.length).toBeLessThanOrEqual(3);
    expect(r[0].tour.id).toBe(tour.id);
    expect(r[0].away).toBeLessThanOrEqual(NEAR_KM);
    expect(toursNear(TOURS, 10, 10)).toEqual([]);
    expect(toursNear(TOURS, NaN, 1)).toEqual([]);
  });
  it('Ziel des Monats: Standard, abhaken, zurücknehmen, Fremdes wird bereinigt', () => {
    expect(goalOf(null)).toEqual({ ...GOAL_STD, done: {} });
    expect(goalOf({ on: false, n: 9, pct: 60, done: { '2026-11': ['a', 'a', 5], x: ['b'] } })).toEqual({ on: false, n: 3, pct: 60, done: { '2026-11': ['a'] } });
    const m = monthOf('2026-11-24');
    expect(m).toBe('2026-11');
    let g = goalOf(null);
    g = tickTour(g, m, 'a', true);
    g = tickTour(g, m, 'a', true);
    g = tickTour(g, m, 'b', true);
    expect(doneIn(g, m)).toBe(2);
    expect(doneIn(g, '2026-12')).toBe(0);
    g = tickTour(g, m, 'a', false);
    expect(g.done[m]).toEqual(['b']);
  });
});

describe('Tourenvorschläge: dreimal so viele Touren (Noah 24.11.2026)', () => {
  const STAGES = [...TOURS, ...MORE];
  const DAYS = daysOf(STAGES);
  it('die zweite Datei bringt die übrigen Etappen, keine doppelt', () => {
    expect(MORE.length).toBeGreaterThan(200);
    expect(new Set(STAGES.map((t) => t.id)).size).toBe(STAGES.length);
    for (const t of MORE) {
      expect(t.line.length).toBeGreaterThan(5);
      expect(t.ele.length).toBe(t.cls.length);
      expect(t.region).toMatch(/^[a-z]{2}$/);
      expect(Number.isFinite(t.et)).toBe(true);
    }
  });
  it('Etappen und Tagestouren sind zusammen mehr als dreimal so viele wie vorher (200)', () => {
    expect(STAGES.length + DAYS.length).toBeGreaterThanOrEqual(600);
    expect(new Set([...STAGES, ...DAYS].map((t) => t.id)).size).toBe(STAGES.length + DAYS.length);
  });
  it('eine Tagestour fügt aufeinanderfolgende Etappen derselben Route zusammen', () => {
    expect(DAYS.length).toBeGreaterThan(100);
    const byId = new Map(STAGES.map((t) => [`${t.route}:${t.et}`, t]));
    for (const d of DAYS) {
      expect(d.days).toBeGreaterThanOrEqual(2);
      expect(d.days).toBeLessThanOrEqual(MAX_STAGES);
      const parts = Array.from({ length: d.days }, (_, i) => byId.get(`${d.route}:${d.et + i}`));
      expect(parts.every(Boolean)).toBe(true);
      expect(d.line.length).toBe(parts.reduce((n, p, i) => n + p.line.length - (i ? 1 : 0), 0));
      expect(d.ele.length).toBe(d.cls.length);
      expect(d.up).toBe(parts.reduce((n, p) => n + p.up, 0));
      expect(d.lenM).toBe(parts.reduce((n, p) => n + p.lenM, 0));
      expect(d.dz).toBe(parts[0].dz);
      expect(d.single + d.unpaved + d.paved).toBeGreaterThanOrEqual(99);
    }
  });
  it('die Schwierigkeit der Tagestour ist die höchste ihrer Etappen', () => {
    const a = { id: 'a', route: '1', et: 1, title: 'A → B', region: 'gr', km: 10, up: 100, down: 50, cond: 'easy', tech: 'medium', lenM: 10000, max: 900, min: 600, dz: 5, line: [[46, 9], [46.1, 9.1]], ele: [600, 700], cls: 'sp' };
    const b = { ...a, id: 'b', et: 2, title: 'B → C', cond: 'difficult', tech: null, line: [[46.1, 9.1], [46.2, 9.2]], cls: 'us' };
    const j = joinStages([a, b]);
    expect(j.cond).toBe('difficult');
    expect(j.tech).toBe('medium');
    expect(j.title).toBe('A → C');
    expect(j.km).toBe(20);
    expect(j.line).toEqual([[46, 9], [46.1, 9.1], [46.2, 9.2]]);
    expect(j.id).toBe('sm-1-1_2');
  });
  it('Etappen, die nicht aufeinander folgen oder weit auseinander liegen, werden nicht verbunden', () => {
    const mk = (et, line) => ({ id: `x${et}`, route: '9', et, title: 'A → B', region: 'zh', km: 5, up: 1, down: 1, cond: 'easy', tech: 'easy', lenM: 5000, max: 5, min: 1, dz: 1, line, ele: [1, 2], cls: 'pp' });
    expect(daysOf([mk(1, [[46, 9], [46.1, 9]]), mk(3, [[46.1, 9], [46.2, 9]])])).toEqual([]);
    expect(daysOf([mk(1, [[46, 9], [46.1, 9]]), mk(2, [[46.5, 9], [46.6, 9]])])).toEqual([]);
    expect(daysOf([mk(1, [[46, 9], [46.1, 9]]), mk(2, [[46.1, 9], [46.2, 9]])]).length).toBe(1);
  });
});

describe('Tourenvorschläge: Technik laut OpenStreetMap', () => {
  // a line of about 1 km going east at latitude 47 (0.0132 degrees of longitude are about 1 km)
  const line = [[47, 8], [47, 8.0066], [47, 8.0132]];
  const way = (tags, from, to) => ({ type: 'way', tags, geometry: [{ lat: 47, lon: from }, { lat: 47, lon: to }] });
  it('scaleOf: liest «1+» und «2-» als 1 und 2, sonst null', () => {
    expect(scaleOf({ 'mtb:scale': '1+' })).toBe(1);
    expect(scaleOf({ 'mtb:scale': '2-' })).toBe(2);
    expect(scaleOf({ 'mtb:scale': '0' })).toBe(0);
    expect(scaleOf({ 'mtb:scale': 'x' })).toBe(null);
    expect(scaleOf({})).toBe(null);
    expect(scaleOf()).toBe(null);
  });
  it('letterOf: Tragen gewinnt vor der Stufe', () => {
    expect(carryOf({ highway: 'steps' })).toBe(true);
    expect(carryOf({ highway: 'path', bicycle: 'dismount' })).toBe(true);
    expect(carryOf({ highway: 'path' })).toBe(false);
    expect(letterOf({ highway: 'steps', 'mtb:scale': '1' })).toBe('c');
    expect(letterOf({ highway: 'path', 'mtb:scale': '0' })).toBe('0');
    expect(letterOf({ highway: 'path', 'mtb:scale': '1' })).toBe('0');
    expect(letterOf({ highway: 'path', 'mtb:scale': '2' })).toBe('2');
    expect(letterOf({ highway: 'path', 'mtb:scale': '3' })).toBe('3');
    expect(letterOf({ highway: 'path', 'mtb:scale': '5' })).toBe('3');
    expect(letterOf({ highway: 'track' })).toBe('-');
  });
  it('technikQuery: eine Frage mit allen Wegen im Umkreis, leer ohne Linie', () => {
    const q = technikQuery(line);
    expect(q).toContain('[out:json]');
    expect(q).toContain('way(around:30,47,8,');
    expect(q).toContain('out tags geom;');
    expect(technikQuery([[47, 8]])).toBe('');
    expect(technikQuery(null)).toBe('');
  });
  it('technikOf: ein Buchstabe pro 100 m, nächster Weg im Umkreis, Anteile und Tragestellen', () => {
    const json = { elements: [
      way({ highway: 'path', 'mtb:scale': '1' }, 7.999, 8.0044),
      way({ highway: 'steps' }, 8.0044, 8.0088),
      way({ highway: 'path', 'mtb:scale': '3' }, 8.0088, 8.02),
    ] };
    const r = technikOf(json, line);
    expect(r.n).toBe(r.str.length);
    expect(r.str.length).toBe(Math.floor(lineKm(line) / 0.1) + 1);
    expect(r.str[0]).toBe('0');
    expect(r.str.at(-1)).toBe('3');
    expect(r.str).toMatch(/^0+c+3+$/);
    expect(r.carry).toBe(1);
    expect(r.carryM).toBe((r.str.match(/c/g) ?? []).length * 100);
    expect(r.scaleMax).toBe(3);
    expect(r.entered).toBe(100);
    expect(r.shares['0'] + r.shares.c + r.shares['3']).toBeGreaterThanOrEqual(98);
  });
  it('carryStretches: ein Stück pro Reihe von Tragestellen, in km', () => {
    expect(carryStretches('00cc0-c3')).toEqual([{ fromKm: 0.2, toKm: 0.4 }, { fromKm: 0.6, toKm: 0.7 }]);
    expect(carryStretches('000')).toEqual([]);
    expect(carryStretches()).toEqual([]);
  });
  it('technikOf: nichts eingetragen heisst «-» und keine Höchststufe; zu kurze Linie gibt null', () => {
    const r = technikOf({ elements: [way({ highway: 'track' }, 7.99, 8.02)] }, line);
    expect(r.str).toMatch(/^-+$/);
    expect(r.entered).toBe(0);
    expect(r.scaleMax).toBe(null);
    expect(r.carry).toBe(0);
    expect(technikOf({ elements: [] }, [[47, 8]])).toBe(null);
    expect(technikOf(null, line).entered).toBe(0);
  });
  it('technikOf: ein Weg weiter als 30 m zählt nicht', () => {
    const far = { type: 'way', tags: { highway: 'path', 'mtb:scale': '2' }, geometry: [{ lat: 47.001, lon: 8 }, { lat: 47.001, lon: 8.02 }] };
    expect(technikOf({ elements: [far] }, line).entered).toBe(0);
  });
  it('loadTechnik: hält die Antwort einen Monat, zählt Force und bei Ausfall die alte', async () => {
    const rows = new Map();
    const db = { meta: { get: async (k) => rows.get(k), put: async (r) => rows.set(r.key, r) } };
    const tour = { id: 'x1', km: lineKm(line), line };
    let n = 0;
    const asked = [];
    const fetcher = async (u) => { n++; asked.push(u); return { ok: true, json: async () => ({ elements: [way({ highway: 'path', 'mtb:scale': '2' }, 7.99, 8.02)] }) }; };
    const t0 = 1_700_000_000_000;
    const a = await loadTechnik(db, tour, { fetcher, now: t0 });
    expect(asked[0]).toContain('overpass.osm.ch'); // a tour in Switzerland asks the Swiss server first
    expect(a.error).toBe(false);
    expect(a.rec.str).toMatch(/^2+$/);
    expect((await readTechnik(db, 'x1')).rec).toEqual(a.rec);
    expect(rows.has(technikKey('x1'))).toBe(true);
    await loadTechnik(db, tour, { fetcher, now: t0 + 1000 });
    expect(n).toBe(1);
    await loadTechnik(db, tour, { fetcher, now: t0 + 1000, force: true });
    expect(n).toBe(2);
    const down = async () => { throw new Error('offline'); };
    const old = await loadTechnik(db, tour, { fetcher: down, now: t0 + TECHNIK_FRESH_MS + 1000 });
    expect(old.error).toBe(true);
    expect(old.rec.str).toBe(a.rec.str);
    const other = await loadTechnik(db, { ...tour, id: 'x2' }, { fetcher: down, now: t0 });
    expect(other).toEqual({ rec: null, error: true });
    expect(await loadTechnik(db, { id: 'x3', line: [] }, { fetcher, now: t0 })).toEqual({ rec: null, error: false });
  });
});

describe('Tourenvorschläge: als Tour planen', () => {
  const tour = by('sm-33');
  const bike = { id: 'b1', name: 'Hardtail', setup: {} };
  it('routeOfTour: die Zahlen, die Linie und das Profil der Tour', () => {
    const r = routeOfTour(tour);
    expect(r.km).toBe(tour.km);
    expect(r.gainM).toBe(tour.up);
    expect(r.lossM).toBe(tour.down);
    expect(r.line.length).toBe(tour.line.length);
    expect(r.start).toEqual({ lat: r.line[0][0], lon: r.line[0][1] });
    expect(r.end).toEqual({ lat: r.line.at(-1)[0], lon: r.line.at(-1)[1] });
    expect(r.profile.length).toBe(tour.ele.length);
    expect(r.profile[0][0]).toBe(0);
    expect(r.profile.at(-1)[0]).toBeCloseTo(tour.km, 1);
    expect(r.profile[0][1]).toBe(tour.ele[0]);
    expect(r.source).toBe('schweizmobil');
  });
  it('planDefaults: der beste Tag der Vorhersage, sonst das nächste Wochenende', () => {
    const today = '2026-11-25';
    expect(planDefaults(tour, null, today)).toMatchObject({ name: tour.title, start: '2026-11-28', days: 1, why: null });
    const cell = cellOf(tour);
    const dayOf = (date, code, rain) => ({ date, code, tmax: 15, tmin: 6, rain, chance: rain ? 90 : 0, gust: 15 });
    const times = Array.from({ length: 7 }, (_, i) => addDays(today, i));
    const wx = { [cell]: { elevation: 500, days: times.map((d, i) => (i === 1 ? dayOf(d, 1, 0) : dayOf(d, 63, 15))) } };
    const d = planDefaults(tour, wx, today);
    expect(d.start).toBe('2026-11-26');
    expect(d.why).toBe('good');
    const noWx = planDefaults(tour, {}, today);
    expect(noWx.start).toBe('2026-11-28');
  });
  it('planDefaults: Tagestouren planen so viele Tage, wie sie Etappen haben', () => {
    expect(planDefaults({ ...tour, days: 3 }, null, '2026-11-25').days).toBe(3);
    expect(planDefaults({ ...tour, days: undefined }, null, '2026-11-25').days).toBe(1);
  });
  it('tripFromTour: Tour mit Strecke, Velo, Packliste und Quelle; ohne Tag ist es eine Idee', () => {
    const items = [{ id: 'i1', name: 'Pumpe', qty: 1, ownership: 'own' }];
    const tr = tripFromTour(tour, { name: 'Meine Runde', start: '2026-11-28', days: 1, bike }, [], items, 1_700_000_000_000);
    expect(tr.title).toBe('Meine Runde');
    expect(tr.startDate).toBe('2026-11-28');
    expect(tr.idea).toBe(false);
    expect(tr.bikeId).toBe('b1');
    expect(tr.route.km).toBe(tour.km);
    expect(tr.fromTour).toBe(tour.id);
    expect(tr.note).toContain(sourceUrl(tour));
    expect(Array.isArray(tr.entries)).toBe(true);
    expect(tripFromTour(tour, { name: '', start: '', days: 2, bike }, [], items).idea).toBe(true);
    expect(tripFromTour(tour, { name: '', start: '', days: 2, bike }, [], items).title).toBe(tour.title);
  });
  it('bikesForTour: Mountainbikes zuerst, ausgemusterte nie', () => {
    const list = bikesForTour([{ id: 'g', name: 'Gravel', type: 'gravel' }, { id: 'm', name: 'Hardtail MTB', type: 'mtb' }, { id: 'o', name: 'Altes MTB', type: 'mtb', retired: true }]);
    expect(list.map((b) => b.id)).toEqual(['m', 'g']);
    expect(bikesForTour()).toEqual([]);
  });
  it('plannedOf: eine offene Tour dieser Strecke, vergangene zählen nicht', () => {
    const trips = [{ id: 'a', fromTour: tour.id, startDate: '2026-11-20' }, { id: 'b', fromTour: 'other', startDate: '2026-12-01' }];
    expect(plannedOf(trips, tour, '2026-11-25')).toBe(null);
    trips.push({ id: 'c', fromTour: tour.id, startDate: '2026-11-28' }, { id: 'd', fromTour: tour.id, startDate: null });
    expect(plannedOf(trips, tour, '2026-11-25').id).toBe('c');
    expect(plannedOf([{ id: 'd', fromTour: tour.id, startDate: null }], tour, '2026-11-25').id).toBe('d');
  });
});

describe('Tourenvorschläge: Fahrplan mit Heimbahnhof', () => {
  const tour = by('sm-33');
  const reply = (dep, arr, dur, transfers = 1) => ({ connections: [{ from: { departure: `2026-12-05T${dep}:00+0100` }, to: { arrival: `2026-12-05T${arr}:00+0100` }, duration: dur, transfers, products: ['IR 13', 'S 5'] }] });
  it('stopsOf: jede Tour hat eine Haltestelle am Start, Streckentouren auch am Ende', () => {
    for (const x of [...TOURS, ...MORE]) {
      const s = stopsOf(x);
      expect(s.from?.name, x.id).toBeTruthy();
      expect(s.to?.name, x.id).toBeTruthy();
      expect(Number.isFinite(s.from.m)).toBe(true);
      if (x.kind === 'loop') expect(s.to).toBe(s.from);
    }
    expect(stopsOf(null)).toEqual({ from: null, to: null });
    expect(stopsOf({ line: [[1, 1]], kind: 'loop' })).toEqual({ from: null, to: null });
  });
  it('die Fragen enthalten nur Namen, nie Koordinaten', () => {
    const u = connectionsUrl('Zürich HB', 'Zernez', '2026-12-05', '07:00');
    expect(decodeURIComponent(u)).toContain('from=Zürich HB&to=Zernez&date=2026-12-05&time=07:00');
    expect(u).not.toMatch(/[?&][xy]=/);
    expect(stationsUrl('Winti')).toContain('query=Winti');
    const s = stopsOf(tour);
    expect(connectionsUrl('A', s.from.name, '2026-12-05', '07:00')).not.toMatch(new RegExp(String(tour.line[0][0]).slice(0, 6)));
  });
  it('nearUrl rundet den Wohnort auf etwa 100 m; parseNear nimmt Bahnhöfe zuerst, nach Abstand', () => {
    const u = nearUrl(47.50567, 8.72412);
    expect(u).toContain('x=47.506');
    expect(u).toContain('y=8.724');
    expect(u).not.toContain('47.5056');
    const r = parseNear({ stations: [{ name: 'Bus', icon: 'bus', distance: 50 }, { name: 'Fern', icon: 'train', distance: 2100.4 }, { name: 'Nah', icon: 'train', distance: 640 }, { icon: 'train' }, { name: 'Ohne', icon: 'train' }] });
    expect(r).toEqual([{ name: 'Nah', m: 640 }, { name: 'Fern', m: 2100 }, { name: 'Ohne', m: null }]);
    expect(parseNear({ stations: [{ name: 'Bus', icon: 'bus', distance: 50 }] })).toEqual([{ name: 'Bus', m: 50 }]);
    expect(parseNear({})).toEqual([]);
  });
  it('minutesOf, parseConnections, parseStations, backTime', () => {
    expect(minutesOf('00d02:21:00')).toBe(141);
    expect(minutesOf('01d00:10:00')).toBe(1450);
    expect(minutesOf('x')).toBe(null);
    const c = parseConnections(reply('07:07', '09:28', '00d02:21:00'));
    expect(c).toEqual([{ dep: '07:07', arr: '09:28', min: 141, changes: 1, lines: ['IR 13', 'S 5'] }]);
    expect(parseConnections({})).toEqual([]);
    expect(parseStations({ stations: [{ name: 'Winterthur, Stadthaus', icon: 'bus' }, { name: 'Winterthur', icon: 'train' }, { icon: 'train' }] })).toEqual(['Winterthur', 'Winterthur, Stadthaus']);
    expect(backTime('09:28', 3)).toBe('13:00');
    expect(backTime('09:28', 20)).toBe('21:00');
    expect(backTime(undefined, 0)).toBe('07:30');
  });
  it('loadFahrplan: hin und zurück, einen Tag gemerkt, bei Ausfall ein Fehler', async () => {
    const rows = new Map();
    const db = { meta: { get: async (k) => rows.get(k), put: async (r) => rows.set(r.key, r) } };
    const urls = [];
    const fetcher = async (u) => { urls.push(decodeURIComponent(u)); return { ok: true, json: async () => reply(u.includes('time=07') ? '07:07' : '16:10', u.includes('time=07') ? '09:28' : '18:30', '00d02:21:00') }; };
    const args = { home: 'Zürich HB', tour, date: '2026-12-05', rideH: 4 };
    const t0 = 1_700_000_000_000;
    const a = await loadFahrplan(db, args, { fetcher, now: t0 });
    expect(a.error).toBe(false);
    expect(a.out[0].dep).toBe('07:07');
    expect(a.back[0].dep).toBe('16:10');
    expect(urls.length).toBe(2);
    expect(urls[0]).toContain('from=Zürich HB&to=');
    expect(urls[1]).toContain('to=Zürich HB');
    expect(urls[1]).toContain('time=14:00'); // 09:28 + 4 h + 30 min
    expect(rows.has(FAHRPLAN_KEY)).toBe(true);
    await loadFahrplan(db, args, { fetcher, now: t0 + 3600_000 });
    expect(urls.length).toBe(2);
    await loadFahrplan(db, args, { fetcher, now: t0 + 3600_000, force: true });
    expect(urls.length).toBe(4);
    const down = async () => { throw new Error('offline'); };
    expect((await loadFahrplan(db, args, { fetcher: down, now: t0 + 2 * FAHRPLAN_FRESH_MS })).error).toBe(true);
    expect((await loadFahrplan(db, { ...args, home: '' }, { fetcher })).none).toBe(true);
    const here = await loadFahrplan(db, { ...args, home: stopsOf(tour).from.name }, { fetcher, now: t0 });
    expect(here.same).toBe(true);
    expect(here.out).toEqual([]);
  });
});

describe('Tourenvorschläge: Touren aus OpenStreetMap', () => {
  const pt = (lat, lon) => ({ lat, lon });
  const way = (...p) => ({ type: 'way', role: '', geometry: p.map(([a, b]) => pt(a, b)) });
  it('stitch: Teile in der Reihenfolge der Relation, falls nötig umgedreht', () => {
    const r = stitch([way([47, 8], [47, 8.01]), way([47, 8.02], [47, 8.01]), way([47, 8.02], [47, 8.03])]);
    expect(r.how).toBe('ordered');
    expect(r.line.map((p) => p.lon)).toEqual([8, 8.01, 8.02, 8.03]);
    expect(r.used).toBe(3);
  });
  it('stitch: unsortierte Teile fügt der gierige Weg zusammen, Varianten bleiben draussen', () => {
    const r = stitch([way([47, 8.02], [47, 8.03]), way([47, 8], [47, 8.01]), way([47, 8.01], [47, 8.02]), { ...way([47.1, 8], [47.1, 8.1]), role: 'alternative' }, way([47, 8.5], [47, 8.6])]);
    expect(r.how).toBe('greedy');
    expect([r.line[0].lon, r.line.at(-1).lon].sort()).toEqual([8, 8.03]);
    expect(r.total).toBe(4);
    expect(r.used).toBe(3);
    expect(stitch([]).line).toEqual([]);
  });
  it('lengthM und resample: höchstens n Punkte, Anfang und Ende bleiben', () => {
    const line = Array.from({ length: 500 }, (_, i) => pt(47, 8 + i * 0.0001));
    expect(lengthM(line)).toBeGreaterThan(3000);
    const r = resample(line, 140);
    expect(r.length).toBeLessThanOrEqual(142);
    expect(r.length).toBeGreaterThan(100);
    expect(r[0]).toEqual([47, 8]);
    expect(r.at(-1)).toEqual([47, 8.0499]);
    expect(resample(line.slice(0, 5), 140).length).toBe(5);
  });
  it('climbOf: kleine Schwankungen zählen nicht', () => {
    expect(climbOf([100, 101, 100, 102, 101])).toEqual({ up: 0, down: 0 });
    expect(climbOf([100, 110, 120, 105, 130])).toEqual({ up: 45, down: 15 });
    expect(climbOf([500])).toEqual({ up: 0, down: 0 });
  });
  it('surfaceClass: Pfad = Single Trail, Naturstrasse = Schotter, Teer = Asphalt', () => {
    expect(surfaceClass({ highway: 'path' })).toBe('s');
    expect(surfaceClass({ highway: 'path', surface: 'asphalt' })).toBe('p');
    expect(surfaceClass({ highway: 'track', tracktype: 'grade3' })).toBe('u');
    expect(surfaceClass({ highway: 'track', tracktype: 'grade1' })).toBe('p');
    expect(surfaceClass({ highway: 'service', surface: 'gravel' })).toBe('u');
    expect(surfaceClass({ highway: 'residential' })).toBe('p');
    expect(surfaceClass({ highway: 'footway' })).toBe('u');
    expect(surfaceClass({ highway: 'unknown', 'mtb:scale': '2' })).toBe('s');
  });
  it('condEstimate: Länge plus ein Kilometer je 100 m Anstieg', () => {
    expect(effortKm(20, 400)).toBe(24);
    expect(condEstimate(19, 500)).toBe('easy');
    expect(condEstimate(29, 980)).toBe('medium');
    expect(condEstimate(40, 1550)).toBe('difficult');
  });
  it('die Touren aus OpenStreetMap haben alle Felder der amtlichen und stimmen in sich', async () => {
    const osm = (await import('../src/lib/vorschlaege/data/osm.js')).default;
    for (const x of osm) {
      expect(x.id).toBe(`osm-${x.rel}`);
      expect(x.src).toBe('osm');
      expect(x.est).toBe(true);
      expect(['easy', 'medium', 'difficult']).toContain(x.cond);
      expect(x.cond).toBe(condEstimate(x.km, x.up));
      expect(x.ele.length).toBe(x.cls.length);
      expect(x.ele.length).toBe(Math.floor(x.lenM / 100) + 1);
      expect(x.single + x.unpaved + x.paved).toBeGreaterThanOrEqual(99);
      expect(x.line.length).toBeGreaterThan(20);
      expect(x.max).toBe(Math.max(...x.ele));
      expect(x.region).toMatch(/^[a-z]{2}$/);
      expect(sourceUrl(x)).toBe(`https://www.openstreetmap.org/relation/${x.rel}`);
    }
  });
});

describe('Tourenvorschläge: Sortieren (Noah 30.11.2026)', () => {
  const mk = (id, km, up, x) => ({ id, km, up, lenM: km * 1000, kind: 'loop', line: [[47.0, 8.0], [47.0 + km / 200, 8.0]], ...x });
  const A = mk('a', 60, 1500);
  const B = mk('b', 20, 500);
  const C = mk('c', 40, 900);
  it('Länge: die kürzeste Tour zuerst, gleiche behalten ihre Reihenfolge', () => {
    expect(sortTours([A, B, C], 'length').map((x) => x.id)).toEqual(['b', 'c', 'a']);
    const D = mk('d', 20, 500);
    expect(sortTours([D, B], 'length').map((x) => x.id)).toEqual(['d', 'b']);
  });
  it('Standard ändert nichts und die Eingabe bleibt unverändert', () => {
    const input = [A, B, C];
    expect(sortTours(input, 'default').map((x) => x.id)).toEqual(['a', 'b', 'c']);
    sortTours(input, 'length');
    expect(input.map((x) => x.id)).toEqual(['a', 'b', 'c']);
    expect(SORTS[0]).toBe('default');
  });
  it('Anreise: die Tour mit der kürzesten Anreise von zu Hause zuerst', () => {
    const near = mk('near', 30, 700, { line: [[47.0, 8.0], [47.1, 8.0]] });
    const far = mk('far', 30, 700, { line: [[46.0, 9.0], [46.1, 9.0]] });
    expect(sortTours([far, near], 'travel', { home: { lat: 47.0, lon: 8.0 }, mode: 'pt' }).map((x) => x.id)).toEqual(['near', 'far']);
  });
  it('Passt heute: Machbares zuerst, dann das, was die freie Zeit am besten füllt', () => {
    const win = { hours: 4, start: 0, end: 0 };
    const long = mk('long', 90, 2500);
    const mid = mk('mid', 35, 800);
    const out = sortTours([long, mid], 'fit', { win, level: 'normal', home: { lat: 47.0, lon: 8.0 } }).map((x) => x.id);
    expect(out[0]).toBe('mid');
  });
  it('Neuland: der grösste Anteil neuer Strecke zuerst, ohne Anteil zuletzt', () => {
    const share = { a: 0.2, b: 0.9 };
    expect(sortTours([A, B, C], 'neu', { shareOf: (x) => share[x.id] ?? null }).map((x) => x.id)).toEqual(['b', 'a', 'c']);
  });
});
