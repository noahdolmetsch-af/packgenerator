// «Wege» (thread «Navigation ohne Sackgassen»): the start of the path comes from the map of the app (nav.js).
import { describe, it, expect } from 'vitest';
import { trailOf, keepSteps, placeKeyOf, isRoot, withoutPage, pfadRegel, isRootPage, PFAD_STUFEN } from '../src/lib/nav/wege.js';

const keys = (h) => (trailOf(h) ?? []).map((s) => (s.kind === 'place' ? s.place : `${s.place}/${s.entry.key}`));

describe('trailOf: the place and the tab, as the sidebar lights them', () => {
  it('a page under Woche › Training starts with «week» and the tab «training», no longer with Aktiv', () => {
    expect(keys('#/flow/rest')).toEqual(['week', 'week/training', 'week/rest']); // Erholung is a chip under Training: the path names it too («Woche › Training › Erholung»)
    expect(keys('#/routine')).toEqual(['week', 'week/training', 'week/rest']); // «Das tut mir gut» lives under that chip
    expect(keys('#/flow/training')).toEqual(['week', 'week/training']); // the first chip is the tab itself
    expect(keys('#/flow/alle')).toEqual(['week', 'week/training']); // «Aktivitäten» is a view of Training: the tab stays lit (Noah 01.01.2027 «diese seite hat keinen ort im menü»)
    expect(keys('#/flow/training?view=ana')).toEqual(keys('#/flow/alle')); // like the view «Analysen»
    expect(keys('#/flow/geschafft?e=x')).toEqual(['week', 'week/training']);
    // «Menü-Lücken» (Noah «5b» 01.01.2027): Kursblick and Hören are places of their own
    expect(keys('#/kurse/titel')).toEqual(['kurse']);
    expect(keys('#/hoeren')).toEqual(['hoeren']); // the page of one done entry is no stray page either
  });
  it('the insights of «Ich › Daten» start under Auswerten, where the sidebar lights them', () => {
    expect(placeKeyOf('#/me/insights')).toBe('analysis');
    expect(keys('#/me/insights')[0]).toBe('analysis');
  });
  it('the assistant opened from «Fragen» stays where «Fragen» is (Auswerten › Übersicht; Noah 23.11.2026 «5a»); on its own it is a page of Ich', () => {
    expect(placeKeyOf('#/assistent?von=fragen')).toBe('analysis');
    expect(keys('#/assistent?von=fragen')).toEqual(keys('#/auswerten/fragen'));
    expect(placeKeyOf('#/assistent')).toBe('me');
    expect(placeKeyOf('#/assistent?q=km')).toBe('me');
  });
  it('a page of Ich starts with «me»', () => {
    expect(keys('#/me/look')).toEqual(['me']);
    expect(keys('#/me/ruhig/aus')).toEqual(['me']);
  });
  it('Material pages start with the place «bikes» (Velos und Material)', () => {
    expect(keys('#/favorites')[0]).toBe('bikes');
    expect(keys('#/gear/supplies')[0]).toBe('bikes');
  });
  it('Quick Links stands under Heute', () => {
    expect(keys('#/quick')).toEqual(['today']);
  });
});

describe('keepSteps: only what still fits after that start', () => {
  const passed = [
    { href: '#/flow', label: 'Active' }, // the old place
    { href: '#/flow/sports', label: 'My sports' }, // a tab
    { href: '#/flow/review?w=2026-11-16', label: 'Week in review' }, // a page of the same place
    { href: '#/me/data', label: 'Data' }, // a page of another place
    { href: '#/', label: 'Today' },
  ];
  it('drops places, tabs and steps of another place', () => {
    expect(keepSteps('#/flow/review/obs', passed).map((s) => s.label)).toEqual(['Week in review']);
  });
  it('keeps the page of a bike: «#/bikes?bike=…» is no place', () => {
    const s = [{ href: '#/bikes?bike=b1', label: 'Gravel' }];
    expect(keepSteps('#/bikes?tab=care&bike=b1', s)).toEqual(s);
    expect(isRoot('#/bikes')).toBe(true);
    expect(isRoot('#/bikes?bike=b1')).toBe(false);
  });
});

describe('withoutPage: the page is named once (impeccable F-10)', () => {
  const steps = [{ href: '#/auswerten', label: 'Auswerten' }, { href: '#/auswerten/verlauf', label: 'Verlauf' }, { href: '#/me/abfragen', label: "Wi gaht's?" }];
  it('a last step with the name of the page goes', () => {
    expect(withoutPage(steps, "Wi gaht's?").map((x) => x.label)).toEqual(['Auswerten', 'Verlauf']);
    expect(withoutPage(steps, " Wi gaht's? ").length).toBe(2); // spaces do not matter
  });
  it('another name, an empty name or an empty path stays as it is', () => {
    expect(withoutPage(steps, 'Gewicht')).toBe(steps);
    expect(withoutPage(steps, '')).toBe(steps);
    expect(withoutPage([], "Wi gaht's?")).toEqual([]);
  });
  it('only the last step counts: the same name further up stays', () => {
    const s = [{ href: '#/a', label: 'Wi gaht\'s?' }, { href: '#/b', label: 'Verlauf' }];
    expect(withoutPage(s, "Wi gaht's?")).toBe(s);
  });
});

// Test «App aus einem Guss» (Noah «1-5a» 01.12.2026), F1/F3: ONE rule for the path above every page
describe('pfadRegel: three steps at most, no word twice', () => {
  const st = (...l) => l.map((label) => ({ label, href: `#/${label}` }));
  const names = (x) => x.map((a) => a.label);
  it('keeps a short path as it is', () => {
    expect(PFAD_STUFEN).toBe(3);
    expect(names(pfadRegel(st('Touren', 'Rennen'), 'Rennatlas'))).toEqual(['Touren', 'Rennen']);
    expect(names(pfadRegel(st('Ich'), 'Erinnerungen'))).toEqual(['Ich']);
  });
  it('drops a word that stands twice, and the page itself', () => {
    expect(names(pfadRegel(st('Woche', 'Training', 'Heute abhaken', 'Woche'), 'Woche'))).toEqual(['Woche', 'Heute abhaken']); // the place stays first, the page is named once
    expect(names(pfadRegel(st('Touren', 'Rückblick', 'Erkenntnisse'), 'Erkenntnisse'))).toEqual(['Touren', 'Rückblick']);
    expect(names(pfadRegel(st('Touren', 'Abenteuer', 'Als Nächstes', 'Abenteuer'), 'Nächstes Abenteuer'))).toEqual(['Touren', 'Als Nächstes']);
    expect(names(pfadRegel(st('Auswerten', 'Verlauf', "Wi gaht's?", 'Verlauf'), 'Verlauf'))).toEqual(['Auswerten', "Wi gaht's?"]);
  });
  it('a long path keeps its first step (the place) and the step just above the page', () => {
    const lang = st('Velos und Material', 'Pflege', 'Velo', 'Pflege', 'Verschleiss');
    expect(names(pfadRegel(lang, 'Verschleiss-Fotos'))).toEqual(['Velos und Material', 'Verschleiss']);
    expect(names(pfadRegel(st('Auswerten', 'Heute', 'Übersicht'), 'Sportjahr'))).toEqual(['Auswerten', 'Übersicht']);
  });
  it('ignores case and a step without a name', () => {
    expect(names(pfadRegel([...st('Woche'), { label: '', href: '#/x' }, ...st('WOCHE')], 'Seite'))).toEqual(['Woche']);
  });
});

describe('isRootPage: a place, a tab or a chip has no path', () => {
  it('knows places, tabs and chips, also with a chosen bike', () => {
    for (const h of ['#/', '#/week', '#/flow/rest', '#/trips', '#/bikes?tab=care', '#/bikes?tab=care&bike=7', '#/auswerten/verlauf', '#/me']) expect(isRootPage(h), h).toBe(true);
  });
  it('a page below a tab has a path', () => {
    for (const h of ['#/bikes?tab=care&view=wear', '#/me/reminders', '#/me/album', '#/kurse/gold', '#/debrief/logbook']) expect(isRootPage(h), h).toBe(false);
  });
});
