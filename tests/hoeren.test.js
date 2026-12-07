// Bereich: Kochen und Alltag
import { describe, it, expect } from 'vitest';
import { SUGGESTED_TOPICS, suggestedTopics, topicRound, topicFrom, stateOf, startShelves, words, wordsOf, cleanText, episodeFrom, searchEpisodes, groupLookup, passes, langOf, shelfEpisodes, candidates, sigOf, todayShelf, todayEpisode, savedEpisodes, daysSince, lengthOf, episodeLink, cacheFresh, keep } from '../src/lib/hoeren/hoeren.js';

const TODAY = '2026-12-05';
const ep = (o = {}) => ({ id: '1', showId: '10', show: 'Radio Velo', title: 'Training im Winter', min: 40, date: '2026-12-01', text: '', link: '', genres: ['Sports'], src: 'search', ...o });
const shelf = (o = {}) => ({ id: 's', name: 'Rad', terms: ['Radtraining'], lang: 'both', block: [], genres: ['Sports'], shows: [], ...o });

describe('Hören: Einstellung', () => {
  it('ohne gespeicherte Daten die Start-Themen, mit Suchwörtern und ohne Sendungen', () => {
    const st = stateOf(null);
    expect(st.shelves.map((s) => s.id)).toEqual(['rennen', 'training', 'erholung', 'meditation', 'skitouren', 'tennis', 'kochen', 'draussen']);
    expect(st.shelves.every((s) => s.terms.length && s.shows.length === 0 && s.genres.length)).toBe(true);
    expect(startShelves((s) => `de:${s}`)[0].name).toBe('de:Bikepacking and races');
  });
  it('räumt Wörter, Sprache und Sendungsnummern auf', () => {
    const st = stateOf({ shelves: [{ id: 'a', name: ' Berge ', terms: [' Berge ', 'berge', '', 'Gipfel'], lang: 'fr', block: ['Golf', 'golf'], shows: [{ id: '12' }, { id: '123456', name: 'X' }] }] });
    expect(st.shelves[0]).toMatchObject({ name: 'Berge', terms: ['Berge', 'Gipfel'], lang: 'both', block: ['Golf'], shows: [{ id: '123456', name: 'X' }] });
  });
  it('wordsOf trennt bei Komma, Semikolon und Zeilenumbruch', () => {
    expect(wordsOf('Golf, Baby;  Kinder\nGolf')).toEqual(['Golf', 'Baby', 'Kinder']);
    expect(words(null)).toEqual([]);
  });
  it('gemerkte Folgen behalten ihre Daten, andere Markierungen nicht', () => {
    const st = stateOf({ shelves: [], marks: { 1: { s: 'saved', at: TODAY, e: { title: 'A', min: 5 } }, 2: { s: 'heard', at: TODAY, e: { title: 'B' } }, 3: { s: 'x' } } });
    expect(Object.keys(st.marks)).toEqual(['1', '2']);
    expect(st.marks[2].e).toBeUndefined();
    expect(savedEpisodes(st).map((e) => e.title)).toEqual(['A']);
    expect(keep({ id: 9, title: 'T', text: 'x'.repeat(500) }).text.length).toBe(160);
  });
});

describe('Hören: Antworten des Verzeichnisses', () => {
  it('cleanText entfernt Links, Emoji und Werbezeilen', () => {
    expect(cleanText('Wir sprechen über Training und Erholung im Winter. Mehr: https://example.org/x')).toBe('Wir sprechen über Training und Erholung im Winter. Mehr:');
    expect(cleanText('🚀 Try Foo risk-free! Share and rate the podcast on all the apps you like to use today')).toBe('');
    expect(cleanText('Zu kurz')).toBe('');
    expect(cleanText('wort '.repeat(60)).endsWith('…')).toBe(true);
  });
  it('episodeFrom liest Genres und Länge, verlangt Nummer und Titel', () => {
    const e = episodeFrom({ trackId: 5, collectionId: 7, trackName: ' Titel ', collectionName: 'Show', trackTimeMillis: 61 * 60000, releaseDate: '2026-12-04T08:00:00Z', genres: [{ name: 'Sports' }, { name: 'Tennis' }] });
    expect(e).toMatchObject({ id: '5', showId: '7', title: 'Titel', min: 61, date: '2026-12-04', genres: ['Sports', 'Tennis'], src: 'search', link: episodeLink('7', '5') });
    expect(episodeFrom({ trackId: 5, collectionId: 7 })).toBeNull();
  });
  it('searchEpisodes nimmt nur Folgen, groupLookup gruppiert pro Sendung als «own»', () => {
    const rows = [{ wrapperType: 'track', collectionId: 7, collectionName: 'Show' }, { wrapperType: 'podcastEpisode', trackId: 1, collectionId: 7, trackName: 'A', collectionName: 'Show' }];
    expect(searchEpisodes(rows).map((e) => e.id)).toEqual(['1']);
    const g = groupLookup(rows);
    expect(g[7].name).toBe('Show');
    expect(g[7].eps[0].src).toBe('own');
  });
  it('Zeit- und Längenangaben', () => {
    expect(daysSince('2026-12-01', TODAY)).toBe(4);
    expect(lengthOf(58)).toBe('58 min');
    expect(lengthOf(80)).toBe('1 h 20 min');
    expect(cacheFresh({ at: 1000 }, 1000 + 5 * 3600e3)).toBe(true);
    expect(cacheFresh({ at: 1000 }, 1000 + 7 * 3600e3)).toBe(false);
  });
});

describe('Hören: Filter', () => {
  it('Sprache wird aus den Wörtern erraten', () => {
    expect(langOf(ep({ title: 'Wie du mit dem Rad und der Erholung umgehst', show: 'Radio' }))).toBe('de');
    expect(langOf(ep({ title: 'How to train for the winter and the road', show: 'Velo' }))).toBe('en');
    expect(langOf(ep({ title: 'Zwift', show: 'FTP' }))).toBe('');
  });
  it('Suchtreffer: Genre, Alter, Sprache, Ausschlusswörter, Länge', () => {
    const s = shelf({ lang: 'de', block: ['Golf'] });
    expect(passes(ep({ title: 'Wie du dich mit dem Rad erholst' }), s, TODAY)).toBe(true);
    expect(passes(ep({ genres: ['Golf'], title: 'Wie du den Ball schlägst' }), s, TODAY)).toBe(false); // Genre zählt nicht
    expect(passes(ep({ date: '2026-06-01' }), s, TODAY)).toBe(false); // zu alt
    expect(passes(ep({ date: '2026-06-01' }), s, TODAY, 365)).toBe(true);
    expect(passes(ep({ title: 'The best way to train for the road and the hills' }), s, TODAY)).toBe(false); // englisch
    expect(passes(ep({ title: 'Golf und Rad im Winter' }), s, TODAY)).toBe(false); // Ausschlusswort
    expect(passes(ep({ min: 3 }), s, TODAY)).toBe(false);
    expect(passes(ep({ genres: [] }), s, TODAY)).toBe(true); // ohne Genre-Angabe nicht ausschliessen
  });
  it('eigene Sendungen werden nicht nach Alter, Genre und Sprache gefiltert, aber nach Ausschlusswörtern', () => {
    const s = shelf({ lang: 'de', block: ['Golf'] });
    expect(passes(ep({ src: 'own', date: '2024-01-01', genres: ['Golf'], title: 'The English title of the day' }), s, TODAY)).toBe(true);
    expect(passes(ep({ src: 'own', title: 'Golf Special' }), s, TODAY)).toBe(false);
  });
});

describe('Hören: Regal', () => {
  const cacheOf = (s, eps, own = {}) => ({ byShow: own, byShelf: { [s.id]: { sig: sigOf(s), eps } } });
  it('neueste zuerst, nicht mehr als 2 pro Sendung, doppelte Folgen nur einmal, Markierte weg', () => {
    const s = shelf();
    const eps = [ep({ id: '1', title: 'A', date: '2026-12-01' }), ep({ id: '2', title: 'B', date: '2026-12-03' }), ep({ id: '3', title: 'C', date: '2026-12-02' }), ep({ id: '4', showId: '11', show: 'Andere', date: '2026-11-20', title: 'Anderes' }), ep({ id: '5', showId: '12', show: 'Radio Velo', title: 'B', date: '2026-12-03' })]; // 5 = die Folge 2 unter einer zweiten Sendungsnummer
    const ids = (marks) => shelfEpisodes(s, cacheOf(s, eps), marks, 9, { today: TODAY }).map((e) => e.id);
    expect(ids({})).toEqual(['2', '3', '4']);
    expect(ids({ 2: { s: 'heard' } })).toEqual(['5', '3', '1', '4']);
  });
  it('wenig Neues: schaut bis zu einem Jahr zurück', () => {
    const s = shelf();
    const old = [ep({ id: '1', date: '2026-03-20' }), ep({ id: '2', showId: '3', show: 'B', title: 'x', date: '2026-03-10' })];
    expect(shelfEpisodes(s, cacheOf(s, old), {}, 3, { today: TODAY }).map((e) => e.id)).toEqual(['1', '2']);
    expect(shelfEpisodes(s, cacheOf(s, [...old, ep({ id: '3', showId: '4', show: 'C', title: 'neu', date: '2026-12-02' }), ep({ id: '4', showId: '5', show: 'D', title: 'neu2', date: '2026-12-01' }), ep({ id: '5', showId: '6', show: 'E', title: 'neu3', date: '2026-11-30' })]), {}, 3, { today: TODAY }).map((e) => e.id)).toEqual(['3', '4', '5']);
  });
  it('die Antwort einer Suche gilt nur für die Suchwörter, mit denen sie gemacht wurde', () => {
    const s = shelf();
    const c = cacheOf(s, [ep()]);
    expect(candidates(s, c)).toHaveLength(1);
    expect(candidates({ ...s, terms: ['Anderes'] }, c)).toHaveLength(0);
  });
  it('eigene Sendungen kommen dazu', () => {
    const s = shelf({ shows: [{ id: '99', name: 'Eigene' }] });
    const own = { 99: { name: 'Eigene', eps: [ep({ id: '9', showId: '99', show: 'Eigene', src: 'own', date: '2025-01-01' })] } };
    expect(shelfEpisodes(s, cacheOf(s, [], own), {}, 3, { today: TODAY }).map((e) => e.id)).toEqual(['9']);
  });
  it('ein Wechsel der Suchwörter ändert die Signatur', () => {
    expect(sigOf(shelf({ terms: ['A', 'b'] }))).toBe('a|b');
  });
});

describe('Hören: Heute hören', () => {
  const st = stateOf(null);
  const base = { today: TODAY, hour: 10, trips: [], level: null };
  const id = (c) => todayShelf(st, { ...base, ...c })?.shelf.id;
  it('tiefer Erholungswert: etwas Ruhiges, vor einer nahen Tour', () => {
    const trips = [{ startDate: '2026-12-10', title: 'Test' }];
    expect(id({ level: 'rest', trips })).toBe('erholung');
    expect(todayShelf(st, { ...base, level: 'easy' }).why).toBe('A light day: something calm');
  });
  it('nahe Tour: Rennen; sonst Abend: Erholung; sonst draussen', () => {
    expect(id({ trips: [{ startDate: '2026-12-20', title: 'T' }] })).toBe('rennen');
    expect(id({ trips: [{ startDate: '2027-02-01', title: 'T' }] })).toBe('draussen');
    expect(id({ hour: 20 })).toBe('erholung');
    expect(todayShelf(st, { ...base, level: 'hard' }).why).toBe('You are fit today: inspiration for outdoors');
    expect(id({ level: 'normal' })).toBe('draussen');
  });
  it('fehlt das Thema, gibt es keinen Vorschlag', () => {
    expect(todayShelf({ ...st, shelves: [] }, base)).toBeNull();
  });
  it('an einem ruhigen Tag nur Folgen bis 45 Minuten', () => {
    const s = st.shelves.find((x) => x.id === 'erholung');
    const cache = { byShow: {}, byShelf: { erholung: { sig: sigOf(s), eps: [ep({ id: 'a', min: 127, date: '2026-12-04', genres: ['Health & Fitness'], title: 'Abendliche Ozeanwellen und die Ruhe' }), ep({ id: 'b', min: 29, date: '2026-12-01', genres: ['Mental Health'], title: 'Gute Nacht Meditation für den Schlaf und die Ruhe' })] } } };
    expect(todayEpisode(st, cache, { ...base, level: 'rest' }).episode.id).toBe('b');
    expect(todayEpisode(st, cache, { ...base, level: 'rest' }).calm).toBe(true);
  });
});

describe('Hören: andere Vorschläge und andere Themen', () => {
  const cacheOf = (s, eps) => ({ byShow: {}, byShelf: { [s.id]: { sig: sigOf(s), eps } } });
  it('«skip» zeigt die nächsten Folgen des Themas', () => {
    const s = shelf();
    const eps = Array.from({ length: 7 }, (_, i) => ep({ id: String(i), showId: String(i), show: `S${i}`, title: `T${i}`, date: `2026-12-0${7 - i}` }));
    const ids = (skip) => shelfEpisodes(s, cacheOf(s, eps), {}, 3, { today: TODAY, skip }).map((e) => e.id);
    expect(ids(0)).toEqual(['0', '1', '2']);
    expect(ids(3)).toEqual(['3', '4', '5']);
    expect(ids(6)).toEqual(['6']);
    expect(ids(9)).toEqual([]);
  });
  it('vorgeschlagene Themen: keine doppelten, nicht schon vorhandene', () => {
    expect(new Set(SUGGESTED_TOPICS.map((x) => x.id)).size).toBe(SUGGESTED_TOPICS.length);
    expect(SUGGESTED_TOPICS.every((x) => x.terms.length && x.genres.length && x.name.endsWith('|topic'))).toBe(true);
    const st = stateOf(null);
    expect(suggestedTopics(st)).toHaveLength(SUGGESTED_TOPICS.length);
    const added = stateOf({ shelves: [topicFrom(SUGGESTED_TOPICS[0])] });
    expect(suggestedTopics(added).map((x) => x.id)).not.toContain(SUGGESTED_TOPICS[0].id);
    const same = stateOf({ shelves: [{ id: 'x', name: 'Eigenes', terms: ['mountainbike'] }] });
    expect(suggestedTopics(same).map((x) => x.id)).not.toContain('mtb');
  });
  it('die Runden gehen im Kreis herum', () => {
    const list = SUGGESTED_TOPICS.slice(0, 7);
    expect(topicRound(list, 0, 5)).toHaveLength(5);
    expect(topicRound(list, 1, 5).map((x) => x.id)).toEqual([list[5].id, list[6].id, list[0].id, list[1].id, list[2].id]);
    expect(topicRound(list.slice(0, 3), 4, 5)).toHaveLength(3);
    expect(topicRound([], 0)).toEqual([]);
  });
  it('ein vorgeschlagenes Thema wird zu deinem eigenen, mit übersetztem Namen', () => {
    const t = topicFrom(SUGGESTED_TOPICS[0], (s) => `de:${s}`);
    expect(t).toMatchObject({ id: `own-${SUGGESTED_TOPICS[0].id}`, name: `de:${SUGGESTED_TOPICS[0].name}`, shows: [] });
    expect(stateOf({ shelves: [t] }).shelves[0].terms).toEqual(SUGGESTED_TOPICS[0].terms);
  });
  it('die Heute-Zeile kann zur nächsten Folge wechseln und fängt nach der letzten wieder vorn an', () => {
    const st = stateOf(null);
    const s = st.shelves.find((x) => x.id === 'draussen');
    const eps = [1, 2].map((i) => ep({ id: `d${i}`, showId: `${i}`, show: `S${i}`, title: `T${i}`, date: `2026-12-0${3 - i}`, genres: ['Wilderness'] }));
    const cache = { byShow: {}, byShelf: { draussen: { sig: sigOf(s), eps } } };
    const base = { today: TODAY, hour: 10, trips: [], level: null };
    expect(todayEpisode(st, cache, base).episode.id).toBe('d1');
    expect(todayEpisode(st, cache, { ...base, skip: 1 }).episode.id).toBe('d2');
    expect(todayEpisode(st, cache, { ...base, skip: 2 }).episode.id).toBe('d1');
  });
});
