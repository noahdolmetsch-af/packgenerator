// Bereich: Kochen und Alltag
// «Hören»: der Player (Noah 19.12.2026 «Podcasts direkt in der App abspielen») und die Favoriten-Sendungen («Podcast Vorschläge als Favoriten markieren»).
import { describe, it, expect } from 'vitest';
import { clock, clampPos, nextRate, rateText, resumeAt, keepPos, sleepLeft, finished, fraction, RATES, POS_KEEP_MAX } from '../src/lib/hoeren/player.js';
import { audioUrl, episodeFrom, keep, stateOf, withFav, isFav, favEpisodes, allShows } from '../src/lib/hoeren/hoeren.js';

describe('Player: Regeln', () => {
  it('clock schreibt Minuten und Stunden, nie negativ', () => {
    expect(clock(0)).toBe('0:00');
    expect(clock(65.9)).toBe('1:05');
    expect(clock(3723)).toBe('1:02:03');
    expect(clock(-5)).toBe('0:00');
    expect(clock(undefined)).toBe('0:00');
  });
  it('clampPos haelt die Stelle in der Folge', () => {
    expect(clampPos(-3, 100)).toBe(0);
    expect(clampPos(150, 100)).toBe(100);
    expect(clampPos(50, 0)).toBe(50);
    expect(clampPos(50, NaN)).toBe(50);
  });
  it('das Tempo geht der Reihe nach und beginnt wieder vorn', () => {
    expect(nextRate(1)).toBe(1.2);
    expect(nextRate(RATES.at(-1))).toBe(RATES[0]);
    expect(nextRate(7)).toBe(RATES[0]);
    expect(rateText(1.5)).toBe('1,5×');
    expect(rateText(1)).toBe('1×');
  });
  it('resumeAt: erst ab 10 s, 3 s davor, am Ende wieder von vorn', () => {
    expect(resumeAt(null)).toBe(0);
    expect(resumeAt({ t: 8, d: 600 })).toBe(0);
    expect(resumeAt({ t: 300, d: 600 })).toBe(297);
    expect(resumeAt({ t: 590, d: 600 })).toBe(0);
    expect(resumeAt({ t: 300 }, 600)).toBe(297);
  });
  it('keepPos: neueste zuerst, alte und zu viele fallen weg, drop nimmt eine heraus', () => {
    const now = Date.UTC(2026, 11, 19);
    let all = keepPos({}, 'a', 120.4, 600, now);
    expect(all.a).toEqual({ t: 120, d: 600, at: now });
    all = keepPos(all, 'b', 30, 100, now + 1000);
    expect(Object.keys(all)).toEqual(['b', 'a']);
    expect(Object.keys(keepPos(all, 'a', 0, 0, now, true))).toEqual(['b']);
    expect(Object.keys(keepPos(all, 'c', 5, 50, now + 100 * 86400e3))).toEqual(['c']);
    const many = Object.fromEntries(Array.from({ length: POS_KEEP_MAX + 20 }, (_, i) => [`e${i}`, { t: 1, d: 2, at: now + i }]));
    expect(Object.keys(keepPos(many, 'new', 1, 2, now + 9999)).length).toBe(POS_KEEP_MAX);
  });
  it('sleepLeft rundet auf und endet bei 0', () => {
    const now = 1_000_000;
    expect(sleepLeft(0, now)).toBe(0);
    expect(sleepLeft(now + 61000, now)).toBe(2);
    expect(sleepLeft(now - 5, now)).toBe(0);
  });
  it('finished und fraction', () => {
    expect(finished(590, 600)).toBe(true);
    expect(finished(100, 600)).toBe(false);
    expect(finished(30, 40)).toBe(false);
    expect(fraction(150, 600)).toBe(0.25);
    expect(fraction(5, 0)).toBe(0);
    expect(fraction(900, 600)).toBe(1);
  });
});

describe('Hören: Klangadresse und Favoriten-Sendungen', () => {
  it('audioUrl macht http zu https und lässt anderes weg', () => {
    expect(audioUrl('http://cdn.example.org/a.mp3')).toBe('https://cdn.example.org/a.mp3');
    expect(audioUrl('https://cdn.example.org/a.mp3?x=1')).toBe('https://cdn.example.org/a.mp3?x=1');
    expect(audioUrl('javascript:alert(1)')).toBe('');
    expect(audioUrl('ftp://x/y.mp3')).toBe('');
    expect(audioUrl(undefined)).toBe('');
    expect(audioUrl(`https://x.org/${'a'.repeat(800)}`)).toBe('');
  });
  it('episodeFrom und keep tragen die Klangadresse', () => {
    const x = { trackId: 5, collectionId: 123, trackName: 'T', collectionName: 'S', trackTimeMillis: 600000, releaseDate: '2026-12-01T08:00:00Z', episodeUrl: 'http://cdn.example.org/t.mp3' };
    const e = episodeFrom(x);
    expect(e.audio).toBe('https://cdn.example.org/t.mp3');
    expect(keep(e).audio).toBe('https://cdn.example.org/t.mp3');
    expect(episodeFrom({ ...x, episodeUrl: undefined }).audio).toBe('');
    // eine gemerkte Folge behält die Adresse in der Einstellung
    const st = stateOf({ shelves: [], marks: { 5: { s: 'saved', at: '2026-12-19', e } } });
    expect(st.marks[5].e.audio).toBe('https://cdn.example.org/t.mp3');
  });
  it('Favoriten: aufräumen, ergänzen (neuer zuerst), herausnehmen', () => {
    const st = stateOf({ shelves: [], favs: [{ id: '123456', name: 'A' }, { id: '12' }, { id: '123456' }, { id: '777777', name: 'B' }] });
    expect(st.favs).toEqual([{ id: '123456', name: 'A' }, { id: '777777', name: 'B' }]);
    expect(stateOf(null).favs).toEqual([]);
    const s2 = withFav(st, 555555, 'C', true);
    expect(s2.favs.map((f) => f.id)).toEqual(['555555', '123456', '777777']);
    expect(isFav(s2, '555555')).toBe(true);
    expect(withFav(s2, '555555', 'C', false).favs.map((f) => f.id)).toEqual(['123456', '777777']);
    expect(withFav(st, 'x', 'Y', true)).toBe(st);
    expect(allShows(s2)).toContain('555555');
  });
  it('favEpisodes: neueste Folgen der Favoriten, ohne markierte, höchstens zwei je Sendung', () => {
    const e = (id, showId, date, o = {}) => ({ id, showId, show: `S${showId}`, title: `T${id}`, min: 30, date, src: 'own', ...o });
    const st = { ...stateOf({ shelves: [], marks: { 3: { s: 'heard', at: '2026-12-01' } } }), favs: [{ id: '111', name: 'S111' }, { id: '222', name: 'S222' }] };
    const cache = { byShow: { 111: { eps: [e('1', '111', '2026-12-10'), e('2', '111', '2026-12-09'), e('3', '111', '2026-12-08'), e('4', '111', '2026-12-07')] }, 222: { eps: [e('5', '222', '2026-12-11'), e('6', '222', '2026-12-01', { min: 2 })] }, 999: { eps: [e('7', '999', '2026-12-12')] } } };
    expect(favEpisodes(st, cache, 6, { today: '2026-12-19' }).map((x) => x.id)).toEqual(['5', '1', '2']);
    expect(favEpisodes({ ...st, favs: [] }, cache)).toEqual([]);
  });
});
