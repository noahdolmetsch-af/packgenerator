// Bereich: Touren
// «Runde für mich» (Noah «1 alles jetzt, 2a 3a 4b 5a» 14.12.2026): Kandidaten, Etappen, Messen und Wählen, Aufbauer, Wald, Winter, Orte.
// Alles mit erfundenen Orten und Router-Antworten, nichts geht ins Netz.
import { describe, it, expect, beforeEach } from 'vitest';
import { clearRouterCache } from '../src/lib/reroute.js';
import { SHAPES, KM_STD, FACTOR_START, FACTOR_MIN, FACTOR_MAX, viaOf, loopCrowKm, radiusFor, planOf, sectorOrder, slots, learnFactor } from '../src/lib/runde/kandidaten.js';
import { chunksOf, sumSurface, maxEleOf, joinLegs, routeLoop, routeLoopReserve, CHUNK, BACKOFF_MS } from '../src/lib/runde/etappen.js';
import { offsetFor } from '../src/lib/blockplan.js';
import { sampled, doubleShare, cellsOf, overlap, measure, score, pickBest, winterMinutes } from '../src/lib/runde/bewerten.js';
import { buildRounds } from '../src/lib/runde/bauen.js';
import { legsOf, forestQuery, parseForest, inRing, edgeM, inForest, countLeg, loadWald } from '../src/lib/runde/wald.js';
import { lightOf, lightLine, weatherLines, dayLines } from '../src/lib/runde/winter.js';
import { picksOf, placesOf, stopsOf, remember, idOf, KEEP } from '../src/lib/runde/orte.js';
import { stockRounds } from '../src/lib/runde/bestand.js';
import { surfaceOf } from '../src/lib/live/belag.js';
import { distKm } from '../src/lib/route.js';

// ein erfundener Ort in der Mitte von Nirgendwo (nicht Noahs Zuhause)
const HOME = { lat: 47.1, lon: 8.3 };

const fakeDb = () => {
  const m = new Map();
  return { meta: { get: async (k) => m.get(k), put: async (r) => void m.set(r.key, r), delete: async (k) => void m.delete(k) }, _m: m };
};

/** BRouter-GeoJSON für eine Linie von Punkten {lat, lon}: jede Strecke ein Feldweg (track), gerade Linie. */
function geo(way, { hw = 'highway=track surface=gravel' } = {}) {
  const coords = [];
  let km = 0;
  way.forEach((p, i) => {
    coords.push([p.lon, p.lat, 500 + i * 10]);
    if (i) km += distKm(way[i - 1], p);
  });
  const dist = Math.round(km * 1000);
  return {
    type: 'FeatureCollection',
    features: [{ type: 'Feature', properties: { 'track-length': String(dist), 'filtered ascend': String(40 * (way.length - 1)), 'total-time': String(Math.round(km * 240)), messages: [['Longitude', 'Latitude', 'Elevation', 'Distance', 'CostPerKm', 'ElevCost', 'NodeCost', 'InitialCost', 'WayTags', 'NodeTags'], [0, 0, 0, dist, 0, 0, 0, 0, hw, '']] }, geometry: { type: 'LineString', coordinates: coords } }],
  };
}
const ok = (json) => ({ ok: true, status: 200, json: async () => json, text: async () => JSON.stringify(json), clone() { return this; } });
const lonlatsOf = (url) => new URL(url).searchParams.get('lonlats').split('|').map((s) => { const [lon, lat] = s.split(',').map(Number); return { lat, lon }; });
const noWait = async () => {};

beforeEach(() => clearRouterCache());

describe('Kandidaten', () => {
  it('die Form gibt 2 bis 4 Zwischenpunkte, die Schleife hat ungefähr die Länge, die man will', () => {
    for (const shape of Object.keys(SHAPES)) {
      const p = planOf(HOME, { sector: 3, shape }, 100, 1.25);
      expect(p.via.length).toBe(SHAPES[shape].length);
      // Luftlinie mal Faktor = gewünschte Länge
      expect(loopCrowKm(HOME, p.via) * 1.25).toBeGreaterThan(98);
      expect(loopCrowKm(HOME, p.via) * 1.25).toBeLessThan(102);
    }
  });
  it('ein grösserer Faktor macht die Schleife kleiner, ohne Ort oder Länge kommt nichts', () => {
    expect(radiusFor(HOME, 90, 'leaf', 100, 1.5)).toBeLessThan(radiusFor(HOME, 90, 'leaf', 100, 1.2));
    expect(planOf(null, { sector: 0, shape: 'leaf' }, 50)).toBeNull();
    expect(planOf(HOME, { sector: 0, shape: 'nope' }, 50)).toBeNull();
    expect(planOf(HOME, { sector: 0, shape: 'leaf' }, 0)).toBeNull();
  });
  it('die Richtung liegt dort, wo sie sein soll: Sektor 2 ist Osten', () => {
    const p = planOf(HOME, { sector: 2, shape: 'triangle' }, 60);
    for (const v of p.via) expect(v.lon).toBeGreaterThan(HOME.lon);
  });
  it('die am wenigsten gefahrene Seite zuerst, bei Gleichstand ab einem Zufallspunkt', () => {
    const known = [9, 9, 0, 9, 9, 9, 9, 1];
    expect(sectorOrder(known, 0).slice(0, 2)).toEqual([2, 7]);
    expect(sectorOrder([0, 0, 0, 0, 0, 0, 0, 0], 0)[0]).toBe(0);
    expect(sectorOrder([0, 0, 0, 0, 0, 0, 0, 0], 0.5)[0]).toBe(4);
  });
  it('die Plätze: höchstens so viele wie gewünscht, schon gezeigte kommen zuletzt, Formen wechseln', () => {
    const a = slots({ tries: 6 });
    expect(a.length).toBe(6);
    expect(new Set(a.map((s) => s.shape)).size).toBe(2);
    const b = slots({ tries: 8, skip: [`${a[0].sector}-${a[0].shape}`] });
    expect(`${b.at(-1).sector}-${b.at(-1).shape}`).toBe(`${a[0].sector}-${a[0].shape}`);
  });
  it('der Faktor lernt: zu lang gibt einen grösseren Faktor, bleibt zwischen den Grenzen', () => {
    expect(learnFactor(1.25, 100, 120)).toBeGreaterThan(1.25);
    expect(learnFactor(1.25, 100, 80)).toBeLessThan(1.25);
    expect(learnFactor(1.25, 100, 100)).toBeCloseTo(1.25, 3);
    expect(learnFactor(1.7, 100, 300)).toBe(FACTOR_MAX);
    expect(learnFactor(1.1, 100, 10)).toBe(FACTOR_MIN);
    expect(learnFactor(1.25, 0, 50)).toBe(1.25);
    expect(KM_STD).toBeGreaterThan(0);
    expect(FACTOR_START).toBeGreaterThan(FACTOR_MIN);
  });
  it('viaOf macht aus Winkel und Radius echte Orte', () => {
    const v = viaOf(HOME, 0, 'triangle', 10);
    expect(v.length).toBe(2);
    for (const p of v) expect(distKm(HOME, p)).toBeGreaterThan(9.9);
  });
});

describe('Etappen', () => {
  it('chunksOf: jede Etappe beginnt, wo die vorige endete, alle Punkte sind dabei', () => {
    expect(chunksOf([1, 2, 3, 4, 5, 6], 4)).toEqual([[1, 2, 3, 4], [4, 5, 6]]);
    expect(chunksOf([1, 2, 3, 4], 4)).toEqual([[1, 2, 3, 4]]);
    expect(chunksOf([1, 2], 4)).toEqual([[1, 2]]);
    expect(chunksOf([1, 2, 3, 4, 5, 6, 7], 4)).toEqual([[1, 2, 3, 4], [4, 5, 6, 7]]);
    expect(CHUNK).toBeGreaterThanOrEqual(3);
  });
  it('Beläge werden addiert, fehlt einer Etappe der Belag, kommt keine Zahl', () => {
    const a = { km: 1, paved: 0.5, unpaved: 0.5, unknown: 0, rough: 0, stepsM: 0, track: 0.5 };
    expect(sumSurface([a, a]).track).toBe(1);
    expect(sumSurface([a, null])).toBeNull();
    expect(sumSurface([])).toBeNull();
  });
  it('maxEleOf nimmt den höchsten Punkt, ohne Höhen null', () => {
    expect(maxEleOf([[1, 1, 400], [1, 1, 733], [1, 1]])).toBe(733);
    expect(maxEleOf([[1, 1], [2, 2]])).toBeNull();
  });
  it('joinLegs fügt die Etappen ohne doppelten Punkt zusammen', () => {
    const l1 = { line: [[1, 1, 10], [2, 2, 20]], km: 3, gainM: 10, min: 5, surface: null };
    const l2 = { line: [[2, 2, 20], [3, 3, 30]], km: 4, gainM: 20, min: 6, surface: null };
    const j = joinLegs([l1, l2]);
    expect(j.line.length).toBe(3);
    expect(j.km).toBe(7);
    expect(j.gainM).toBe(30);
    expect(j.maxEle).toBe(30);
    expect(joinLegs([l1, { ...l2, gainM: null }]).gainM).toBeNull();
  });
  it('routeLoop: vier Zwischenpunkte gehen in zwei kurzen Fragen, die Antwort ist eine Linie', async () => {
    const urls = [];
    const fetcher = async (url) => {
      urls.push(url);
      return ok(geo(lonlatsOf(url)));
    };
    const via = planOf(HOME, { sector: 1, shape: 'leaf' }, 60).via;
    const r = await routeLoop(HOME, via, { fetcher, wait: noWait });
    expect(urls.length).toBe(2);
    for (const u of urls) expect(lonlatsOf(u).length).toBeLessThanOrEqual(CHUNK);
    expect(urls[0]).toContain('profile=gravel');
    expect(r.km).toBeGreaterThan(40);
    expect(r.surface.track).toBeGreaterThan(40);
    expect(r.maxEle).toBeGreaterThan(500);
  });
  it('ein «killed by thread-priority-watchdog» (400) heisst beschäftigt und wird nach einer Pause wiederholt', async () => {
    let n = 0;
    const pauses = [];
    const fetcher = async (url) => {
      n++;
      if (n === 1) return { ok: false, status: 400, json: async () => ({}), text: async () => 'operation killed by thread-priority-watchdog after 0 seconds', clone() { return this; } };
      return ok(geo(lonlatsOf(url)));
    };
    const via = planOf(HOME, { sector: 1, shape: 'triangle' }, 40).via;
    const r = await routeLoop(HOME, via, { fetcher, wait: async (ms) => void pauses.push(ms) });
    expect(r.km).toBeGreaterThan(20);
    expect(n).toBe(2); // eine Etappe (vier Punkte): erst abgelehnt, nach der Pause nochmals gefragt
    expect(pauses[0]).toBe(BACKOFF_MS[0]);
  });
  it('ein 400 ohne diesen Satz heisst «kein Weg» und wird nicht wiederholt', async () => {
    let n = 0;
    const fetcher = async () => {
      n++;
      return { ok: false, status: 400, json: async () => ({}), text: async () => 'to-position not mapped in existing datafile', clone() { return this; } };
    };
    await expect(routeLoop(HOME, planOf(HOME, { sector: 1, shape: 'triangle' }, 40).via, { fetcher, wait: noWait })).rejects.toThrow('noroute');
    expect(n).toBe(1);
  });
  it('bleibt der Server beschäftigt, scheitert die Etappe nach den Wiederholungen', async () => {
    let n = 0;
    const fetcher = async () => {
      n++;
      return { ok: false, status: 429, json: async () => ({}), text: async () => '', clone() { return this; } };
    };
    await expect(routeLoop(HOME, planOf(HOME, { sector: 1, shape: 'triangle' }, 40).via, { fetcher, wait: noWait })).rejects.toThrow('busy');
    expect(n).toBe(1 + BACKOFF_MS.length); // eine Frage und je eine Wiederholung nach jeder Pause
  });
  it('die Reserve fragt einmal die ganze Schleife und sagt, wer geantwortet hat', async () => {
    const fetcher = async (url) => {
      if (String(url).includes('valhalla')) {
        return ok({ trip: { legs: [{ shape: '' }], summary: { length: 41.2, time: 9000 } } });
      }
      return { ok: false, status: 500, json: async () => ({}), text: async () => '', clone() { return this; } };
    };
    const via = planOf(HOME, { sector: 1, shape: 'triangle' }, 40).via;
    const r = await routeLoopReserve(HOME, via, { fetcher });
    // ohne lesbare Linie kommt von der Reserve nichts brauchbares
    expect(r === null || r.via === 'valhalla').toBe(true);
  });
});

describe('Messen und Wählen', () => {
  const loopLine = (n = 200) => Array.from({ length: n }, (_, i) => [47.1 + 0.01 * Math.sin((i / n) * 2 * Math.PI), 8.3 + 0.015 * Math.cos((i / n) * 2 * Math.PI), 500]);
  it('sampled hält etwa alle 100 m einen Punkt', () => {
    const line = Array.from({ length: 1001 }, (_, i) => [47.1 + i * 0.00001, 8.3]); // 1.11 km
    const s = sampled(line, 100);
    expect(s.length).toBeGreaterThan(9);
    expect(s.length).toBeLessThan(14);
  });
  it('eine Runde ohne doppelte Strecke hat 0, hin und zurück fast alles doppelt', () => {
    expect(doubleShare(loopLine(400))).toBeLessThan(0.05);
    const out = Array.from({ length: 300 }, (_, i) => [47.1 + i * 0.0003, 8.3]);
    const back = [...out].reverse();
    expect(doubleShare([...out, ...back])).toBeGreaterThan(0.6);
  });
  it('überlappen: gleiche Linie ganz, weit entfernte gar nicht', () => {
    const a = cellsOf(loopLine());
    const far = cellsOf(loopLine().map(([la, lo]) => [la + 1, lo]));
    expect(overlap(a, a)).toBe(1);
    expect(overlap(a, far)).toBe(0);
    expect(overlap(new Set(), a)).toBe(0);
  });
  const surface = (track, paved) => ({ km: 100, track, paved, unpaved: 0, unknown: 100 - track - paved, rough: 0, stepsM: 0 });
  it('measure rechnet Anteile aus dem Belag; ohne Belag null; Reserve ist markiert', () => {
    const m = measure({ km: 100, gainM: 1500, maxEle: 700, line: loopLine(), surface: surface(68, 35) });
    expect(m.track).toBeCloseTo(0.68, 2);
    expect(m.paved).toBeCloseTo(0.35, 2);
    expect(m.reserve).toBe(false);
    const n = measure({ km: 100, line: loopLine(), via: 'valhalla' });
    expect(n.track).toBeNull();
    expect(n.reserve).toBe(true);
  });
  it('score: mehr Feldweg ist besser, falsche Länge, zu viele Höhenmeter und Reserve kosten', () => {
    const want = { km: 100, maxGain: 1500, maxEle: null };
    const base = { km: 100, gainM: 1200, maxEle: 600, track: 0.6, paved: 0.3, unpaved: 0.1, twice: 0, steps: 0, reserve: false };
    expect(score({ ...base, track: 0.8 }, want)).toBeLessThan(score(base, want));
    expect(score({ ...base, km: 130 }, want)).toBeGreaterThan(score(base, want));
    expect(score({ ...base, km: 105 }, want)).toBeLessThan(score({ ...base, km: 125 }, want));
    expect(score({ ...base, gainM: 2200 }, want)).toBeGreaterThan(score(base, want));
    expect(score({ ...base, twice: 0.5 }, want)).toBeGreaterThan(score(base, want));
    expect(score({ ...base, reserve: true }, want)).toBeGreaterThan(score(base, want));
    expect(score({ ...base, maxEle: 1100 }, { ...want, maxEle: 900 })).toBeGreaterThan(score(base, { ...want, maxEle: 900 }));
  });
  it('score fürs Rennvelo: mehr Asphalt ist besser, Feldwege zählen nicht', () => {
    const want = { km: 100, maxGain: null, maxEle: null, road: true };
    const base = { km: 100, gainM: 800, maxEle: 600, track: 0.6, paved: 0.3, unpaved: 0.1, twice: 0, steps: 0, reserve: false };
    expect(score({ ...base, paved: 0.8 }, want)).toBeLessThan(score(base, want));
    // der Feldweg-Anteil ändert die Wertung fürs Rennvelo nicht
    expect(score({ ...base, track: 0.9 }, want)).toBe(score(base, want));
    // ohne Belagsangabe: aus dem Ungeteerten geschätzt, nicht als «alles Asphalt»
    expect(score({ ...base, paved: null, unpaved: 0.6 }, want)).toBeGreaterThan(score({ ...base, paved: 0.8 }, want));
    // beim Gravel bleibt es wie bisher
    expect(score({ ...base, track: 0.8 }, { ...want, road: false })).toBeLessThan(score(base, { ...want, road: false }));
  });
  it('pickBest mit Rennvelo wählt die asphaltreichste Runde zuerst', () => {
    const mk = (dLat, track, paved) => ({ km: 100, gainM: 1000, line: loopLine().map(([la, lo]) => [la + dLat, lo, 500]), surface: surface(track, paved) });
    const best = pickBest([mk(0, 80, 15), mk(0.5, 10, 85), mk(1, 40, 55)], { km: 100, road: true });
    expect(best.map((b) => b.measure.paved)).toEqual([0.85, 0.55, 0.15]);
  });
  it('pickBest: die drei besten, die sich deutlich unterscheiden', () => {
    const mk = (dLat, track) => ({ km: 100, gainM: 1000, line: loopLine().map(([la, lo]) => [la + dLat, lo, 500]), surface: surface(track, 100 - track) });
    const rounds = [mk(0, 80), mk(0.0005, 85), mk(0.5, 60), mk(1, 50), mk(1.5, 40)];
    const best = pickBest(rounds, { km: 100 });
    expect(best.length).toBe(3);
    // die zweite liegt fast auf der ersten und fällt weg
    expect(best.map((b) => b.measure.track)).toEqual([0.85, 0.6, 0.5]);
    expect(pickBest([], { km: 100 })).toEqual([]);
  });
  it('winterMinutes: Länge durch 15 km/h plus 1 h je 600 m, ein Zehntel Pausen', () => {
    expect(winterMinutes(60, 600)).toBe(Math.round((4 + 1) * 60 * 1.1));
    expect(winterMinutes(30, null)).toBeGreaterThan(0);
  });
  it('surfaceOf zählt Feld- und Waldwege (track, path) mit, auch ohne Belag-Angabe', () => {
    const t = [['Longitude', 'Latitude', 'Elevation', 'Distance', 'CostPerKm', 'ElevCost', 'NodeCost', 'InitialCost', 'WayTags', 'NodeTags'], [0, 0, 0, 3000, 0, 0, 0, 0, 'highway=track tracktype=grade2', ''], [0, 0, 0, 1000, 0, 0, 0, 0, 'highway=residential surface=asphalt', ''], [0, 0, 0, 500, 0, 0, 0, 0, 'highway=path', '']];
    const s = surfaceOf(t);
    expect(s.track).toBe(3.5);
    expect(s.km).toBe(4.5);
  });
});

describe('Aufbauer', () => {
  /** Ein Router, der jede Schleife gerade durch die Punkte führt: Länge = Luftlinie mal 1.3. */
  const fakeRoute = (calls = []) => async (home, via) => {
    calls.push(via);
    const way = [home, ...via, home];
    const g = geo(way);
    const r = (await routeLoop(home, via, { fetcher: async () => ok(g), wait: noWait }));
    return { ...r, km: Math.round(r.km * 1.3 * 10) / 10 };
  };
  it('baut mehrere Schleifen, wählt höchstens drei verschiedene und lernt den Faktor', async () => {
    const progress = [];
    const res = await buildRounds({ home: HOME, km: 80, rnd: 0, route: fakeRoute(), onProgress: (p) => progress.push(p) });
    expect(res.rounds.length).toBeGreaterThan(0);
    expect(res.rounds.length).toBeLessThanOrEqual(3);
    expect(progress.at(-1).done).toBe(progress.at(-1).total);
    expect(res.reserve).toBe(false);
    for (const r of res.rounds) expect(Math.abs(r.round.km - 80) / 80).toBeLessThan(0.35);
  });
  it('ohne Zuhause: Fehler, kein Netz-Aufruf', async () => {
    await expect(buildRounds({ home: null, route: async () => { throw new Error('no'); } })).rejects.toThrow('failed');
  });
  it('antwortet der Server zweimal hintereinander gar nicht, übernimmt die Reserve und sagt es', async () => {
    let n = 0;
    const route = async () => {
      n++;
      throw new Error('busy');
    };
    const reserveRoute = async (home, via) => ({ ...geoRound(home, via), via: 'valhalla' });
    const res = await buildRounds({ home: HOME, km: 60, route, reserveRoute, tries: 5 });
    expect(n).toBe(2);
    expect(res.reserve).toBe(true);
    expect(res.rounds[0].round.via).toBe('valhalla');
  });
  it('geht weder Server noch Reserve, kommt der letzte Fehler zurück', async () => {
    const route = async () => {
      throw new Error('busy');
    };
    await expect(buildRounds({ home: HOME, km: 60, route, reserveRoute: async () => null, tries: 4 })).rejects.toThrow('busy');
  });
  it('«kein Weg» für eine Schleife stoppt nicht: die nächste wird versucht', async () => {
    let n = 0;
    const route = async (home, via) => {
      n++;
      if (n === 1) throw new Error('noroute');
      return geoRound(home, via);
    };
    const res = await buildRounds({ home: HOME, km: 60, route, tries: 3 });
    expect(res.failed).toBe(1);
    expect(res.rounds.length).toBeGreaterThan(0);
  });
  it('«zu weit» und «offline» brechen ab, statt sechsmal zu fragen', async () => {
    let n = 0;
    const route = async () => {
      n++;
      throw new Error('offline');
    };
    await expect(buildRounds({ home: HOME, km: 60, route, tries: 6 })).rejects.toThrow('offline');
    expect(n).toBe(1);
  });
  it('die erste Schleife, die weit von der Länge abweicht, wird mit dem gelernten Faktor einmal neu gebaut', async () => {
    const asked = [];
    const route = async (home, via) => {
      asked.push(via);
      const r = geoRound(home, via);
      return asked.length === 1 ? { ...r, km: 140 } : { ...r, km: 98 };
    };
    const res = await buildRounds({ home: HOME, km: 100, route, tries: 1 });
    expect(asked.length).toBe(2);
    expect(res.rounds[0].round.km).toBe(98);
  });
  function geoRound(home, via) {
    const line = [home, ...via, home].map((p, i) => [p.lat, p.lon, 500 + i]);
    return { line: Array.from({ length: 60 }, (_, i) => line[Math.floor((i / 60) * line.length)]), km: 60, gainM: 800, min: 200, surface: { km: 60, track: 30, paved: 20, unpaved: 5, unknown: 5, rough: 0, stepsM: 0 }, maxEle: 600 };
  }
});

describe('Wald', () => {
  // ein Wald von etwa 1 km mal 1 km um (47.1, 8.3)
  const sq = (cLat, cLon, h) => ({ type: 'way', geometry: [[cLat - h, cLon - h * 1.4], [cLat - h, cLon + h * 1.4], [cLat + h, cLon + h * 1.4], [cLat + h, cLon - h * 1.4], [cLat - h, cLon - h * 1.4]].map(([lat, lon]) => ({ lat, lon })) });
  const forest = parseForest({ elements: [sq(47.1, 8.3, 0.005)] });
  it('parseForest liest Wege und Aussenringe von Relationen, ignoriert Unbrauchbares', () => {
    expect(forest.length).toBe(1);
    expect(forest[0].box[0]).toBeCloseTo(47.095, 3);
    const rel = parseForest({ elements: [{ type: 'relation', members: [{ type: 'way', role: 'outer', geometry: sq(47, 8, 0.002).geometry }, { type: 'way', role: 'inner', geometry: sq(47, 8, 0.001).geometry }] }, { type: 'node' }, { type: 'way', geometry: [{ lat: 1, lon: 1 }] }] });
    expect(rel.length).toBe(1);
    expect(parseForest(null)).toEqual([]);
  });
  it('Punkt im Ring, am Rand und weit weg', () => {
    const ring = forest[0].ring;
    expect(inRing(47.1, 8.3, ring)).toBe(true);
    expect(inRing(47.2, 8.3, ring)).toBe(false);
    expect(edgeM(47.1, 8.3, ring)).toBeGreaterThan(400);
    expect(inForest(47.1, 8.3, forest)).toBe(true);
    // 10 m neben dem Rand zählt, 100 m nicht
    expect(inForest(47.1, 8.3 + 0.007 * 1 + 0.0001, forest)).toBe(true);
    expect(inForest(47.1, 8.3 + 0.007 + 0.0015, forest)).toBe(false);
    expect(inForest(47.5, 8.9, forest)).toBe(false);
  });
  it('countLeg: eine Linie quer durch den Wald und darüber hinaus zählt den Waldteil', () => {
    const line = Array.from({ length: 200 }, (_, i) => [47.1, 8.28 + i * 0.0002]); // 8.28 bis 8.32, Wald von 8.293 bis 8.307
    const c = countLeg(line, forest);
    expect(c.total).toBeGreaterThan(20);
    expect(c.inside / c.total).toBeGreaterThan(0.25);
    expect(c.inside / c.total).toBeLessThan(0.5);
  });
  it('legsOf teilt eine lange Linie in Etappen; die Frage nennt Radius und beide Waldarten', () => {
    const line = Array.from({ length: 800 }, (_, i) => [47.1 + i * 0.0001, 8.3]); // 8.9 km
    const legs = legsOf(line, 5);
    expect(legs.length).toBeGreaterThan(2);
    const q = forestQuery(legs[0]);
    expect(q).toContain('landuse');
    expect(q).toContain('natural');
    expect(q).toContain('around:40');
    expect(forestQuery([])).toBeNull();
  });
  it('loadWald fragt die Etappen, speichert die Zahl und fragt beim zweiten Mal nicht mehr', async () => {
    const db = fakeDb();
    let n = 0;
    const fetcher = async () => {
      n++;
      return ok({ elements: [sq(47.1, 8.3, 0.005)] });
    };
    const line = Array.from({ length: 200 }, (_, i) => [47.1, 8.28 + i * 0.0002]);
    const round = { line, km: 3 };
    const r = await loadWald(db, round, { fetcher, urls: ['https://x.test/api'] });
    expect(r.share).toBeGreaterThan(0.25);
    expect(r.cover).toBeGreaterThan(0.5);
    const asked = n;
    const r2 = await loadWald(db, round, { fetcher, urls: ['https://x.test/api'] });
    expect(r2.share).toBe(r.share);
    expect(n).toBe(asked);
  });
  it('antwortet kein Server, bleibt die Zahl leer und wird nicht gespeichert', async () => {
    const db = fakeDb();
    const fetcher = async () => {
      throw new Error('down');
    };
    const line = Array.from({ length: 200 }, (_, i) => [47.1, 8.28 + i * 0.0002]);
    const r = await loadWald(db, { line, km: 3 }, { fetcher, urls: ['https://x.test/api'] });
    expect(r.share).toBeNull();
    expect(db._m.size).toBe(0);
  });
});

describe('Winter', () => {
  const place = { lat: 47.34, lon: 8.57 };
  it('Licht im Dezember: Sonnenuntergang um 16:40, späteste Abfahrt hängt an der Fahrzeit', () => {
    const l = lightOf(place, '2026-12-15', { km: 60, gainM: 800 });
    const shift = offsetFor('2026-12-15') - 60; // the test machine may not be on Zurich time
    const back = (hhmm) => {
      const m = Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3)) - shift;
      return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    };
    expect(back(l.set) >= '16:25' && back(l.set) <= '16:55').toBe(true);
    expect(l.lights).toBe(false);
    expect(l.latest < l.set).toBe(true);
    const long = lightOf(place, '2026-12-15', { km: 130, gainM: 2500 });
    expect(long.lights).toBe(true);
    expect(long.latest).toBeNull();
    expect(lightLine(long).level).toBe('warn');
    expect(lightLine(l).key).toContain('start by');
    expect(lightOf(null, '2026-12-15', { km: 1 })).toBeNull();
    expect(lightLine(null)).toBeNull();
  });
  const days = [
    { date: '2026-12-13', rain: 4, tmin: 3, tmax: 6, snow: 0, chance: 80, gust: 20 },
    { date: '2026-12-14', rain: 3, tmin: 2, tmax: 5, snow: 0, chance: 60, gust: 20 },
    { date: '2026-12-15', rain: 0, tmin: -2, tmax: 3, snow: 0, chance: 10, gust: 55 },
  ];
  it('Matsch nach Regen der letzten zwei Tage, Frost und Böen', () => {
    const keys = weatherLines({ elevation: 450, days }, '2026-12-15', { maxEle: 700 }).map((x) => x.key);
    expect(keys.some((k) => k.startsWith('It rained'))).toBe(true);
    expect(keys.some((k) => k.startsWith('Frost'))).toBe(true);
    expect(keys.some((k) => k.startsWith('Gusts'))).toBe(true);
    expect(keys.some((k) => k.startsWith('Rain on the day'))).toBe(false);
  });
  it('Regen am Tag selbst, kein Datum in der Vorhersage gibt keine Zeile', () => {
    const wet = [{ date: '2026-12-15', rain: 6, tmin: 5, tmax: 8, chance: 90, gust: 10 }];
    expect(weatherLines({ days: wet }, '2026-12-15').map((x) => x.key)[0]).toContain('Rain on the day');
    expect(weatherLines({ days: wet }, '2027-01-01')).toEqual([]);
    expect(weatherLines(null, '2026-12-15')).toEqual([]);
  });
  it('Schnee oben: der höchste Punkt gegen die Schneefallgrenze', () => {
    const snowy = [{ date: '2026-12-14', rain: 0, tmin: -3, tmax: 0, snow: 5 }, { date: '2026-12-15', rain: 0, tmin: -4, tmax: 1, snow: 0, chance: 0, gust: 0 }];
    const keys = weatherLines({ elevation: 450, days: snowy }, '2026-12-15', { maxEle: 1050 }).map((x) => x.key);
    expect(keys.some((k) => k.includes('snow'))).toBe(true);
  });
  it('dayLines: das Licht steht vor dem Wetter', () => {
    const lines = dayLines({ place, day: '2026-12-15', wx: { elevation: 450, days }, round: { km: 60, gainM: 800, maxEle: 600 }, measure: {} });
    expect(lines[0].key).toMatch(/Sunset|Daylight/);
    expect(lines.length).toBeGreaterThan(2);
  });
});

describe('Orte und GPX', () => {
  const items = [
    { id: 'a', kind: 'restaurant', name: 'Waldhaus', km: 27, off: 30, open: 'Mo-Su 08:00-22:00', lat: 47.1, lon: 8.3 },
    { id: 'b', kind: 'cafe', name: 'Bäckerei', km: 55, off: 120, open: '', lat: 47.11, lon: 8.31 },
    { id: 'c', kind: 'restaurant', name: 'Zu weit weg', km: 56, off: 900, open: '', lat: 47.12, lon: 8.32 },
    { id: 'd', kind: 'fountain', name: '', km: 40, off: 20, lat: 47.1, lon: 8.3 },
    { id: 'e', kind: 'fountain', name: '', km: 41, off: 500, lat: 47.1, lon: 8.3 },
    { id: 'f', kind: 'hut', name: 'Hütte', km: 80, off: 200, open: '', lat: 47.13, lon: 8.33 },
  ];
  it('picksOf: je ein Ort nahe 30, 55 und 80 Prozent, keiner weit neben der Strecke', () => {
    const p = picksOf(items, 100);
    expect(p.map((x) => x.name)).toEqual(['Waldhaus', 'Bäckerei', 'Hütte']);
    expect(picksOf([], 100)).toEqual([]);
  });
  it('placesOf zählt Einkehr, Brunnen und die längste Lücke', () => {
    const s = placesOf(items, 100);
    expect(s.bites).toBe(3);
    expect(s.fountains).toBe(2);
    expect(s.gapKm).toBe(28); // 0 → 27 → 55 → 80 → 100: die längste Lücke ist 27 → 55
    expect(s.longGap).toBe(true);
  });
  it('stopsOf: Einkehr zuerst, Brunnen nur nahe an der Strecke, Art für Garmin', () => {
    const s = stopsOf(items);
    expect(s.map((x) => x.kind)).toEqual(['food', 'food', 'food', 'water']);
    expect(s.length).toBe(4);
    expect(stopsOf(items, 2).length).toBe(2);
  });
  it('remember behält die letzten Runden und löscht die Orte und die Waldzahl der älteren', async () => {
    const db = fakeDb();
    const mk = (i) => ({ line: [[47 + i, 8], [47 + i, 8.1]], km: i + 1 });
    for (let i = 0; i < KEEP + 2; i++) {
      const r = mk(i);
      await db.meta.put({ key: `einkehr.${idOf(r)}`, value: { items: [] } });
      await db.meta.put({ key: `w${i}`, value: {} });
      await remember(db, r, { waldKey: `w${i}` });
    }
    const left = (await db.meta.get('runde.recent')).value;
    expect(left.length).toBe(KEEP);
    expect(db._m.has(`einkehr.${idOf(mk(0))}`)).toBe(false);
    expect(db._m.has('w0')).toBe(false);
    expect(db._m.has(`einkehr.${idOf(mk(KEEP + 1))}`)).toBe(true);
  });
});

describe('Runden aus eigenen Touren (letzte Reserve)', () => {
  const loop = (km, startLat = HOME.lat, startLon = HOME.lon) => {
    const n = 40;
    const r = km / 6.28 / 111;
    return Array.from({ length: n + 1 }, (_, i) => [startLat + r * Math.sin((i / n) * 6.283) , startLon + (r * (1 - Math.cos((i / n) * 6.283))) / Math.cos((startLat * Math.PI) / 180)]);
  };
  const trip = (id, km, gainM, line) => ({ id, title: `Tour ${id}`, route: { km, gainM, line } });
  it('nimmt nur Schleifen, die zu Hause starten und enden, ungefähr so lang wie gewünscht, die nächsten zuerst', () => {
    const trips = [
      trip('a', 62, 900, loop(62)),
      trip('b', 59, 700, loop(59)),
      trip('weit', 60, 500, loop(60, HOME.lat + 0.5, HOME.lon)), // startet nicht zu Hause
      trip('kurz', 12, 100, loop(12)), // viel zu kurz
      trip('einweg', 60, 500, Array.from({ length: 20 }, (_, i) => [HOME.lat + i * 0.02, HOME.lon])), // keine Schleife
      { id: 'ohne', title: 'ohne Strecke' },
    ];
    const r = stockRounds(trips, HOME, 60);
    expect(r.map((x) => x.name)).toEqual(['Tour b', 'Tour a']);
    expect(r[0].stock).toBe(true);
    expect(r[0].surface).toBeNull();
    expect(r[0].min).toBeGreaterThan(60);
  });
  it('gleiche Länge und gleiche Höhenmeter zählen nur einmal; ohne Wohnort oder Touren kommt nichts', () => {
    const l = loop(60);
    expect(stockRounds([trip('a', 60, 500, l), trip('b', 60, 500, l)], HOME, 60).length).toBe(1);
    expect(stockRounds([], HOME, 60)).toEqual([]);
    expect(stockRounds([trip('a', 60, 500, l)], null, 60)).toEqual([]);
  });
});
