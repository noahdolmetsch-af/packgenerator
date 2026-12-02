// Bereich: Auswerten und Analyse
// «Alle Auswertungen» (Noah «a» 01.12.2026, Vereinfachungen): the five areas at the top of Auswerten and the line «Mehr in Auswerten» at the end
// of an evaluation outside Auswerten. Every way in is a real page with a German name, the search finds it by «Auswertung», no evaluation
// that already stands in Auswerten gets the line.
import { describe, it, expect } from 'vitest';
import { AREAS, areas, wayOf, mehrOf, MEHR } from '../src/lib/auswerten/alle.js';
import { FEATURE } from '../src/lib/features.js';
import { isUnknown, placeOf, pageOf } from '../src/lib/nav.js';
import DE from '../src/lib/i18n/de/index.js';

describe('the five areas', () => {
  it('are five, each with 2 to 4 ways in that all resolve', () => {
    expect(AREAS).toHaveLength(5);
    for (const a of AREAS) {
      expect(a.items.length, a.key).toBeGreaterThanOrEqual(2);
      expect(a.items.length, a.key).toBeLessThanOrEqual(4);
      for (const it of a.items) expect(wayOf(it), `${a.key} ${JSON.stringify(it)}`).toBeTruthy();
    }
    expect(areas()).toHaveLength(5);
  });
  it('lead to real pages and have a German name', () => {
    for (const a of areas()) {
      expect(DE[a.title], a.title).toBeTruthy();
      for (const w of a.ways) {
        expect(isUnknown(w.href), w.href).toBe(false);
        expect(DE[w.title], w.title).toBeTruthy();
      }
    }
  });
  it('are found by the search under «Auswertung» (every function carries the word)', () => {
    for (const a of AREAS) for (const it of a.items) if (it.f) expect(FEATURE[it.f].words, it.f).toMatch(/auswertung/);
  });
});

describe('«Mehr in Auswerten»', () => {
  it('leads in from the evaluations that stand outside Auswerten', () => {
    for (const h of ['#/flow/training', '#/flow/act/meditation/log', '#/flow/sport/act%3Atennis', '#/bikes?tab=care&view=wear', '#/bikes?tab=care&view=year', '#/debrief']) {
      expect(mehrOf(h), h).toBeTruthy();
      expect(isUnknown(mehrOf(h).href), h).toBe(false);
    }
  });
  it('is not shown on the bike overview, on Heute or inside Auswerten', () => {
    for (const h of ['#/', '#/race', '#/bikes', '#/bikes?tab=shop', '#/auswerten', '#/auswerten/woche', '#/flow/milestones', '#/me/insights']) expect(mehrOf(h), h).toBeNull();
  });
  it('every rule leads to a page of Auswerten', () => {
    for (const m of MEHR) expect(['week', 'course', 'reached']).toContain(m.to);
    expect(DE['More in Auswerten']).toBe('Mehr in Auswerten');
  });
  it('no address of the rules stands in Auswerten already', () => {
    for (const h of ['#/flow/training', '#/flow/act/meditation/log', '#/bikes?tab=care&view=wear', '#/debrief']) expect(placeOf(pageOf(h) ?? '', h), h).not.toBe('analysis');
  });
});
