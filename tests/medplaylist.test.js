// Bereich: Training, Woche und Challenge
// «Playlist» auf der Meditationsseite (Noah 30.11.2026): Adressen lesen, Listen verwalten, Player-Adresse, Vorschlag «Heute vielleicht».
// Alles erfundene Daten (Test-Ids), keine echte Playlist.
import { describe, it, expect } from 'vitest';
import { parseYoutube, playlistsOf, curOf, newPlaylist, addPlaylist, pickPlaylist, renamePlaylist, removePlaylist, restorePlaylist, embedUrl, openUrl, medSuggest, suggestOf, SUGGEST_TEXT, GUIDED_ART } from '../src/lib/medplaylist.js';
import { ARTS } from '../src/lib/flowmed.js';

const LIST = 'PLtestAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
const VID = 'abcDEF12345';

describe('parseYoutube', () => {
  it('reads a playlist address, a video inside a list, a short link and an embed address', () => {
    expect(parseYoutube(`https://www.youtube.com/playlist?list=${LIST}`)).toEqual({ list: LIST, video: null });
    expect(parseYoutube(`https://www.youtube.com/watch?v=${VID}&list=${LIST}`)).toEqual({ list: LIST, video: VID });
    expect(parseYoutube(`https://youtu.be/${VID}?si=x`)).toEqual({ list: null, video: VID });
    expect(parseYoutube(`https://m.youtube.com/watch?v=${VID}`)).toEqual({ list: null, video: VID });
    expect(parseYoutube(`https://www.youtube-nocookie.com/embed/${VID}`)).toEqual({ list: null, video: VID });
    expect(parseYoutube(`www.youtube.com/playlist?list=${LIST}`)).toEqual({ list: LIST, video: null });
  });
  it('leaves out auto-made mixes and refuses everything else', () => {
    expect(parseYoutube(`https://www.youtube.com/watch?v=${VID}&list=RDabcDEF12345`)).toEqual({ list: null, video: VID });
    expect(parseYoutube('https://www.youtube.com/playlist?list=RDabcDEF12345')).toBeNull();
    expect(parseYoutube('https://example.com/watch?v=abcDEF12345')).toBeNull();
    expect(parseYoutube('https://www.youtube.com/')).toBeNull();
    expect(parseYoutube('javascript:alert(1)')).toBeNull();
    expect(parseYoutube('')).toBeNull();
    expect(parseYoutube('https://www.youtube.com/watch?v=bad"><x')).toBeNull();
  });
});

describe('the lists', () => {
  const one = addPlaylist(null, newPlaylist('Morgen', `https://www.youtube.com/playlist?list=${LIST}`, 1000));
  it('adds and chooses; an empty name becomes «Playlist 2»', () => {
    expect(one.items).toHaveLength(1);
    expect(one.cur).toBe(one.items[0].id);
    const two = addPlaylist(one, newPlaylist('', `https://youtu.be/${VID}`, 2000), 'Playlist');
    expect(two.items.map((x) => x.title)).toEqual(['Morgen', 'Playlist 2']);
    expect(two.cur).toBe(two.items[1].id);
    expect(addPlaylist(null, newPlaylist('', `https://youtu.be/${VID}`, 3000), 'Playlist').items[0].title).toBe('Playlist');
    expect(newPlaylist('x', 'https://example.com')).toBeNull();
  });
  it('picks, renames (never to empty) and removes with the next one chosen', () => {
    const two = addPlaylist(one, newPlaylist('Abend', `https://youtu.be/${VID}`, 2000));
    expect(pickPlaylist(two, one.items[0].id).cur).toBe(one.items[0].id);
    expect(pickPlaylist(two, 'nope').cur).toBe(two.cur);
    expect(renamePlaylist(two, two.cur, 'Einschlafen').items[1].title).toBe('Einschlafen');
    expect(renamePlaylist(two, two.cur, '   ')).toEqual(two);
    const gone = removePlaylist(two, two.cur);
    expect(gone.items).toHaveLength(1);
    expect(gone.cur).toBe(one.items[0].id);
    expect(removePlaylist(gone, gone.cur)).toEqual({ cur: null, items: [] });
  });
  it('puts a removed one back where it was (Undo)', () => {
    const two = addPlaylist(one, newPlaylist('Abend', `https://youtu.be/${VID}`, 2000));
    const first = two.items[0];
    const back = restorePlaylist(removePlaylist(two, first.id), first, 0);
    expect(back.items.map((x) => x.id)).toEqual(two.items.map((x) => x.id));
  });
  it('makes a stored setting safe', () => {
    expect(playlistsOf(null)).toEqual({ cur: null, items: [] });
    expect(playlistsOf({ cur: 'x', items: [{ id: 'a', title: 'T', list: LIST }, { id: 'b', list: '<bad>' }, null] })).toEqual({ cur: 'a', items: [{ id: 'a', title: 'T', list: LIST, video: null }] });
    expect(curOf(one).title).toBe('Morgen');
    expect(curOf(null)).toBeNull();
  });
});

describe('the addresses', () => {
  it('embeds with youtube-nocookie, a list alone as «videoseries»', () => {
    const u = embedUrl({ list: LIST, video: null });
    expect(u.startsWith('https://www.youtube-nocookie.com/embed/videoseries?')).toBe(true);
    expect(u).toContain(`list=${LIST}`);
    expect(u).toContain('playsinline=1');
    expect(u).toContain('autoplay=1');
    expect(embedUrl({ list: null, video: VID }, { autoplay: false })).toBe(`https://www.youtube-nocookie.com/embed/${VID}?playsinline=1&rel=0`);
    expect(embedUrl({ list: LIST, video: VID })).toContain(`/embed/${VID}?`);
    expect(embedUrl(null)).toBe('');
  });
  it('opens in YouTube', () => {
    expect(openUrl({ list: LIST, video: null })).toBe(`https://www.youtube.com/playlist?list=${LIST}`);
    expect(openUrl({ list: LIST, video: VID })).toBe(`https://www.youtube.com/watch?v=${VID}&list=${LIST}`);
    expect(openUrl({ list: null, video: VID })).toBe(`https://www.youtube.com/watch?v=${VID}`);
  });
  it('a session with a playlist is of the kind «Guided»', () => {
    expect(ARTS.some((a) => a.id === GUIDED_ART)).toBe(true);
  });
});

describe('«Maybe today»', () => {
  const day = '2026-11-30';
  const ans = (qid, v) => ({ day, qid, value: v, kind: 'scale' });
  it('depends on the time of day', () => {
    expect(medSuggest({ hour: 8, today: day })).toEqual({ key: 'morning', minutes: 10 });
    expect(medSuggest({ hour: 14, today: day })).toEqual({ key: 'day', minutes: 10 });
    expect(medSuggest({ hour: 21, today: day })).toEqual({ key: 'evening', minutes: 10 });
  });
  it('a low battery or mood today wins over the time of day', () => {
    expect(medSuggest({ hour: 8, today: day, rows: [ans('erholung.akku', 3)] })).toEqual({ key: 'low', minutes: 10 });
    expect(medSuggest({ hour: 8, today: day, rows: [ans('erholung.akku', 8)] })).toEqual({ key: 'morning', minutes: 10 });
    expect(medSuggest({ hour: 8, today: day, rows: [{ ...ans('spass.stimmung', 2), day: '2026-11-29' }] })).toEqual({ key: 'morning', minutes: 10 });
  });
  it('says nothing after a session today, when hidden today or switched off', () => {
    expect(medSuggest({ hour: 8, today: day, done: true })).toBeNull();
    expect(medSuggest({ hour: 8, today: day, setting: { day } })).toEqual(null);
    expect(medSuggest({ hour: 8, today: day, setting: { day: '2026-11-29' } })).toEqual({ key: 'morning', minutes: 10 });
    expect(medSuggest({ hour: 8, today: day, setting: { off: true } })).toBeNull();
    expect(suggestOf('x')).toEqual({ off: false, day: null });
  });
  it('every suggestion has a sentence', () => {
    for (const k of ['low', 'morning', 'evening', 'day']) expect(SUGGEST_TEXT[k]).toContain('{n}');
  });
});
