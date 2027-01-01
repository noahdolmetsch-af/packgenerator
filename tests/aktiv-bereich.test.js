// «Aktiv neu» (Noah 22.10.2026, Beschreibung «Aktiv-Bereich»): Aktiv is for doing (Heute, Meine Sportarten,
// Training, Erholung), «Auswerten» for looking; it shares Aktiv's place in the bar. Pure functions, no data.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { PLACES, SIDE_PLACES, PLACE_TABS, ANALYSIS, barPlace, placeOf, pageOf, subOf } from '../src/lib/nav.js';
import { sportHref, actSport } from '../src/lib/flow/mysports.js';
import { BIKE_ACT } from '../src/lib/sportsbase.js';

describe('the places', () => {
  it('V4a (Noah 21.11.2026 «1a 2a»): Aktiv is part of Woche, Auswerten has its own place', () => {
    expect(PLACES.map((p) => p.key)).not.toContain('active');
    expect(PLACES.map((p) => p.key)).toContain('analysis');
    expect(ANALYSIS.shares).toBeUndefined();
    expect(barPlace('analysis')).toBe('analysis');
    expect(PLACE_TABS.active).toBeUndefined();
  });
  it('Woche has the four tabs of the new order (the pages of Aktiv are chips under Training), Auswerten the looking pages', () => {
    expect(PLACE_TABS.week.map((x) => x.key)).toEqual(['week', 'training', 'notes', 'alltag']);
    expect(PLACE_TABS.week.find((x) => x.key === 'training').subs.map((x) => x.key)).toEqual(['flowhome', 'training', 'ziele', 'wochenplan', 'sports', 'rest']);
    // Schritt 12: tabs by question, every old page is a chip under one of them (since «Auswerten neu» three: Heute, Woche, Verlauf)
    expect(PLACE_TABS.analysis.map((x) => x.key)).toEqual(['start', 'rides', 'verlauf', 'good', 'reached']); // «Auswerten neu» (Noah 24.11.2026 «2a»): Heute, Woche, Verlauf; «Vereinfachen» 2 (Noah 01.12.2026): Erreicht; «Gut tut» (Noah «2a» 13.12.2026)
    expect(PLACE_TABS.analysis.flatMap((x) => x.subs.map((s) => s.key))).toEqual(expect.arrayContaining(['fragen', 'quellen', 'sportjahr', 'form', 'body', 'rides', 'ticks', 'history', 'wohl', 'ideen', 'insights', 'weight', 'milestones']));
  });
  it('the start of Auswerten is its own page', () => {
    expect(pageOf('#/auswerten')).toBe('auswerten');
    expect(placeOf('auswerten')).toBe('analysis');
    expect(placeOf('flow', '#/flow')).toBe('week');
    expect(placeOf('flow', '#/flow/form')).toBe('analysis');
  });
  it('Beobachtung and Wochen-Detail sit under Auswerten › Wochenblick (Noah «3a» 09.12.2026)', () => {
    for (const hash of ['#/flow/review/obs?kind=sleep&w=2026-10-26', '#/flow/review/tile?k=hours&w=2026-10-26']) {
      expect(placeOf(pageOf(hash), hash), hash).toBe('analysis');
      const sub = PLACE_TABS.analysis.flatMap((x) => x.subs).find((x) => x.match(hash));
      expect(sub?.key, hash).toBe('woche');
    }
  });
});

describe('Meine Sportarten', () => {
  it('a sport opens its page; Meditation keeps its page with the timer', () => {
    expect(sportHref({ id: 'yoga' })).toBe('#/flow/sport/act%3Ayoga');
    expect(sportHref({ id: 'meditation' })).toBe('#/flow/act/meditation');
    expect(sportHref({ id: 'm2', page: 'meditation' })).toBe('#/flow/act/m2');
    expect(sportHref(null)).toBe('#/flow/sports');
  });
  it('the sport of an activity, also of the bike activity the list of sports leaves out', () => {
    expect(actSport({ id: 'yoga', name: 'Yoga', icon: 'leaf', ring: 'rest' })).toMatchObject({ id: 'act:yoga', kind: 'act', key: 'yoga', icon: 'leaf', ring: 'rest', bike: false });
    expect(actSport({ id: BIKE_ACT, name: 'Velo' }).bike).toBe(true);
    expect(actSport(undefined)).toBe(null);
  });
});

describe('Gipfelbuch on the page of a sport (Noah 22.10.2026 «1a»)', () => {
  it('maps the sport pages to the sports of the book and finds own activities by name', async () => {
    const { gbSportOf, placesOfSport, addPlace, emptyBook } = await import('../src/lib/gipfelbuch.js');
    expect(gbSportOf('trip:cycling')).toBe('bike');
    expect(gbSportOf('trip:hiking')).toBe('hike');
    expect(gbSportOf('act:run')).toBe(null);
    let book = emptyBook();
    book = addPlace(book, { name: 'Testpass', sport: 'bike', ele: 1900 }, { day: '2026-07-01' });
    book = addPlace(book, { name: 'Testgipfel', sport: 'hike', ele: 2100 }, { day: '2026-08-01' });
    book = addPlace(book, { name: 'Testsee', sport: 'other', label: 'Schwimmen' }, { day: '2026-08-02' });
    expect(placesOfSport(book, { id: 'trip:cycling' }).map((r) => r.place.name)).toEqual(['Testpass']);
    expect(placesOfSport(book, { id: 'trip:hiking' }).map((r) => r.place.name)).toEqual(['Testgipfel']);
    expect(placesOfSport(book, { id: 'act:x', name: 'schwimmen' }).map((r) => r.place.name)).toEqual(['Testsee']);
    expect(placesOfSport(book, { id: 'act:y', name: 'Yoga' })).toEqual([]);
  });
  it('the sport page shows the part, the book reads ?sport=', () => {
    const page = readFileSync('src/pages/flow/Sport.svelte', 'utf8');
    expect(page).toContain('<GipfelSlot');
    expect(readFileSync('src/pages/flow/Gipfelbuch.svelte', 'utf8')).toContain("params.get('sport')");
  });
});

describe('A06 (Klick-Rundgang 22.10.2026): the tabs on a phone never change', () => {
  it('V4a: Woche, Training, Notizen, Alltag on every page of the old Aktiv, nothing under «Mehr»', async () => {
    const { phoneTabs } = await import('../src/lib/nav.js');
    for (const h of ['#/flow', '#/flow/sports', '#/flow/sport/act%3Ax', '#/flow/training', '#/flow/rest', '#/flow/gipfelbuch', '#/flow/week']) {
      const { shown, more } = phoneTabs('week', h);
      expect(shown.map((x) => x.key), h).toEqual(['week', 'training', 'notes', 'alltag']);
      expect(more, h).toEqual([]);
    }
  });
});

describe('a cover on every sport page (Noah 27.10.2026 «1a»)', () => {
  it('keeps one cover per sport, takes only images, removes with null', async () => {
    const { coverOf, withCover } = await import('../src/lib/sportpage/covers.js');
    expect(coverOf(null, 'trip:hiking')).toEqual({ cover: null, y: 50 });
    let v = withCover({}, 'trip:hiking', { cover: 'data:image/jpeg;base64,AAAA', y: 130 });
    v = withCover(v, 'act:x', { cover: 'data:image/png;base64,BBBB', y: 20 });
    expect(coverOf(v, 'trip:hiking')).toEqual({ cover: 'data:image/jpeg;base64,AAAA', y: 100 });
    expect(coverOf({ a: { cover: 'javascript:alert(1)' } }, 'a').cover).toBe(null);
    v = withCover(v, 'trip:hiking', { cover: null });
    expect(Object.keys(v)).toEqual(['act:x']);
  });
  it('Sport.svelte shows the cover for every sport but Tennis, which has its own', () => {
    const page = readFileSync('src/pages/flow/Sport.svelte', 'utf8');
    expect(page).toMatch(/TENNIS_ID\}<TennisTop[\s\S]*\{:else\}<SportCover/);
  });
});

describe('«Nächstes Ziel» and shorter milestones (Noah 27.10.2026 «2a 3a»)', () => {
  it('Meine Sportarten shows the next goal; the milestones page folds on a phone', () => {
    expect(readFileSync('src/pages/flow/MySports.svelte', 'utf8')).toContain('<NextGoalRow');
    expect(readFileSync('src/pages/flow/Milestones.svelte', 'utf8')).toContain('data-ms-fold="all"');
  });
});

// «Ganze App neu denken» Schritt 12 (Noah 18.11.2026): Auswerten has tabs sorted by the question you ask (before: three groups in «Alle n»)
// «Bereich Auswerten verbessern» (Noah «1-5a» 13.12.2026): five tabs, the fourth is «Gut tut»; the Sports year and the data sources got a chip,
// «Erkenntnisse» moved to «Erreicht», the Overview left the chips and stays reachable from Stand
describe('Auswerten in five tabs by question', () => {
  const all = PLACE_TABS.analysis;
  it('five tabs: Stand, Wochenblick, Verlauf, Gut tut, Erreicht (before: overview, body, rides, how you are, own diagram)', () => {
    expect(all.map((x) => x.key)).toEqual(['start', 'rides', 'verlauf', 'good', 'reached']);
    const subs = Object.fromEntries(all.map((x) => [x.key, x.subs.map((s) => s.key)]));
    expect(subs.start).toEqual(['heute', 'fragen', 'quellen']); // «Auswerten neu» (Noah 24.11.2026): «Heute» is the first chip; «3a» 13.12.2026: data sources instead of the Overview
    expect(subs.rides).toEqual(['woche', 'sportjahr', 'rides']);
    expect(subs.verlauf).toEqual(['verlauf', 'fortschritt', 'form', 'body', 'weight', 'analyse']); // «2a» 13.12.2026: five chips instead of ten; + «Mein Fortschritt» (Noah «1a» 21.12.2026), «Mein Jahr» (Noah «1-5a» 01.01.2027)
    expect(subs.good).toEqual(['wohl', 'idealwoche', 'insights', 'weiss', 'ideen', 'history', 'ticks']); // «Meine ideale Woche» (Noah «1-5a» 19.12.2026)
    expect(subs.reached).toEqual(['milestones', 'challenges', 'gipfel', 'neuland', 'myyear', 'year', 'heatmap', 'learned']); // «Vereinfachen» 2 (Noah 01.12.2026); + «Mein Jahr» (Noah «1-5a» 01.01.2027)
  });
  it('no page of the old eighteen tabs is lost or stands twice', () => {
    const shown = all.flatMap((x) => x.subs.map((s) => s.key));
    expect(new Set(shown).size).toBe(shown.length);
    expect([...shown].sort()).toEqual(['analyse', 'fragen', 'form', 'body', 'rides', 'ticks', 'history', 'wohl', 'weiss', 'ideen', 'insights', 'weight', 'milestones', 'heatmap', 'neuland', 'gipfel', 'learned', 'year', 'myyear', 'quellen', 'sportjahr', 'challenges', 'heute', 'woche', 'verlauf', 'idealwoche', 'fortschritt'].sort()); // + «Meine ideale Woche» (Noah «1-5a» 19.12.2026), «Mein Fortschritt» (Noah «1a» 21.12.2026)
    // the Overview has no chip any more, but its address still belongs to the tab Stand (it is lit there)
    expect(all[0].match('#/auswerten/uebersicht')).toBe(true);
  });
});

// «Auswerten neu» (Noah 24.11.2026 «2a 3b»): the new start «Heute» at #/auswerten, the old overview unchanged at #/auswerten/uebersicht
describe('Auswerten: Heute is the start, the old overview moved', () => {
  it('the addresses tell the two pages apart, the tab stays the first one', () => {
    expect(subOf('analysis', '#/auswerten')?.key).toBe('heute');
    expect(subOf('analysis', '#/auswerten?x=1')?.key).toBe('heute');
    expect(subOf('analysis', '#/auswerten/uebersicht')).toBe(null); // no chip of its own since «3a» 13.12.2026, the tab Stand is still lit
    expect(subOf('analysis', '#/auswerten/quellen')?.key).toBe('quellen');
    expect(subOf('analysis', '#/auswerten/sportjahr/velo')?.key).toBe('sportjahr');
    expect(PLACE_TABS.analysis.find((x) => x.match('#/auswerten/sportjahr'))?.key).toBe('rides');
    expect(subOf('analysis', '#/auswerten/fragen')?.key).toBe('fragen');
    // «Auswerten neu» Teil 2: «Woche» is the first chip of the tab that was «Rides»; the Heute tab does not claim its address
    expect(subOf('analysis', '#/auswerten/woche')?.key).toBe('woche');
    expect(PLACE_TABS.analysis.find((x) => x.match('#/auswerten/woche'))?.key).toBe('rides');
    // «Auswerten neu» Teil 3: «Verlauf» is the first chip of the third tab, which also holds the pages of the old tabs Body, How you are and Own diagram
    expect(subOf('analysis', '#/auswerten/verlauf')?.key).toBe('verlauf');
    for (const [h, k] of [['#/auswerten/fortschritt', 'fortschritt'], ['#/flow/form', 'form'], ['#/auswerten/analyse', 'analyse'], ['#/me/weight', 'weight']]) {
      expect(subOf('analysis', h)?.key, h).toBe(k);
      expect(PLACE_TABS.analysis.find((x) => x.match(h))?.key, h).toBe('verlauf');
    }
    // «Gut tut» (Noah «2a» 13.12.2026)
    expect(subOf('analysis', '#/me/wohl')?.key).toBe('wohl');
    expect(PLACE_TABS.analysis.find((x) => x.match('#/me/wohl'))?.key).toBe('good');
    expect(subOf('analysis', '#/me/idealwoche')?.key).toBe('idealwoche');
    expect(PLACE_TABS.analysis.find((x) => x.match('#/me/idealwoche'))?.key).toBe('good');
    expect(PLACE_TABS.analysis.find((x) => x.key === 'rides').href).toBe('#/auswerten/woche');
    const tab = PLACE_TABS.analysis[0];
    expect(tab.href).toBe('#/auswerten');
    expect(tab.match('#/auswerten') && tab.match('#/auswerten/uebersicht')).toBe(true);
    expect(PLACE_TABS.analysis.flatMap((x) => x.subs).find((x) => x.key === 'start')).toBe(undefined);
  });
});

describe('Heatmap, Neuland, Gelernt and Jahr stand in Auswerten («Aktiv und Auswerten» 3a, Noah 03.11.2026)', () => {
  const FOUR = [['#/heatmap', 'heatmap', 'heatmap'], ['#/neuland', 'neuland', 'neuland'], ['#/gelernt', 'gelernt', 'learned'], ['#/jahr', 'jahr', 'year']];
  it('the addresses stay and belong to the place Auswerten, each with a tab', () => {
    for (const [hash, page, tab] of FOUR) {
      expect(pageOf(hash), hash).toBe(page);
      expect(placeOf(pageOf(hash), hash), hash).toBe('analysis');
      expect(PLACE_TABS.analysis.flatMap((x) => x.subs).find((x) => x.key === tab)?.href, tab).toBe(hash);
    }
    expect(placeOf(pageOf('#/neuland?c=cantons'), '#/neuland?c=cantons')).toBe('analysis');
    expect(placeOf(pageOf('#/gelernt/2026-10'), '#/gelernt/2026-10')).toBe('analysis');
  });
  it('Touren › Rückblick keeps its buttons to them, and its tab no longer claims them', () => {
    // changed on purpose (Impeccable Touren 24.12.2026, Noah «1-5a», point 2): the second chip row of the Hub is gone; its buttons
    // stand on the page behind «Mehr» (FahrtenMehr), and the Hub keeps the one link «Mehr» to it
    const hub = readFileSync(new URL('../src/lib/review/Hub.svelte', import.meta.url), 'utf8');
    const mehr = readFileSync(new URL('../src/lib/review/FahrtenMehr.svelte', import.meta.url), 'utf8');
    expect(hub).toContain('#/debrief/mehr');
    for (const [hash] of FOUR) expect(mehr, hash).toContain(`href="${hash}"`);
    const look = PLACE_TABS.trips.find((x) => x.key === 'lookback');
    for (const [hash] of FOUR) expect(look.match(hash), hash).toBe(false);
    expect(look.match('#/debrief')).toBe(true);
  });
});
