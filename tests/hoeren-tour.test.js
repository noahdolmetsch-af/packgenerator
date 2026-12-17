// Bereich: Kochen und Alltag
// «Hör-Tipp» trifft «Hören» (Noah 17.12.2026): the topic and the episode for a kind of tour, the marks, the target of a link. Made-up data only.
import { describe, it, expect } from 'vitest';
import { stateOf, keep, START_SHELVES, SUGGESTED_TOPICS } from '../src/lib/hoeren/hoeren.js';
import { shelfForKind, tourEpisode, showLink, withMark, linkTarget, SHELF_FOR_KIND } from '../src/lib/hoeren/tour.js';

const TODAY = '2026-12-17';
const ep = (o = {}) => ({ id: '1', showId: '10', show: 'Radio Velo', title: 'Training im Winter', min: 40, date: '2026-12-10', text: '', link: 'https://podcasts.apple.com/podcast/id10?i=1', genres: ['Sports'], src: 'search', ...o });
const cacheOf = (id, eps) => ({ at: 1, byShelf: { [id]: { sig: 'bikepacking|ultracycling rennen', at: 1, eps } } });

describe('which topic of Hören fits which kind of tour', () => {
  const st = stateOf(null);
  it('takes the first topic of the kind that you have', () => {
    expect(shelfForKind(st, 'bikepacking').id).toBe('rennen');
    expect(shelfForKind(st, 'ski').id).toBe('skitouren');
    expect(shelfForKind(st, 'hiking').id).toBe('draussen'); // «Hiking and mountains» is a suggested topic, not yet yours
    expect(shelfForKind(st, 'unbekannt').id).toBe('draussen');
  });
  it('takes a suggested topic once you made it your own, and leaves a deleted one out', () => {
    const own = { ...st, shelves: [...st.shelves, { id: 'own-wandern', name: 'Wandern', terms: ['Wandern'], lang: 'de', block: [], genres: [], shows: [] }] };
    expect(shelfForKind(own, 'hiking').id).toBe('own-wandern');
    const none = { ...st, shelves: st.shelves.filter((s) => s.id !== 'rennen') };
    expect(shelfForKind(none, 'bikepacking').id).toBe('draussen');
    expect(shelfForKind({ ...st, shelves: [] }, 'bikepacking')).toBe(null);
  });
  it('lists only ids that exist as start or suggested topics', () => {
    const known = new Set([...START_SHELVES.map((s) => s.id), ...SUGGESTED_TOPICS.map((s) => `own-${s.id}`)]);
    for (const ids of Object.values(SHELF_FOR_KIND)) for (const id of ids) expect(known.has(id), id).toBe(true);
  });
});

describe('the episode for a tour', () => {
  const st = stateOf(null);
  const cache = cacheOf('rennen', [ep({ id: '1', title: 'Neu', date: '2026-12-15', showId: '11' }), ep({ id: '2', title: 'Älter', date: '2026-12-10', showId: '12' }), ep({ id: '3', title: 'Am ältesten', date: '2026-12-01', showId: '13' })]);
  // the saved answer of a topic counts only for the search words it was made for (sigOf)
  const sig = (s) => s.terms.map((w) => w.toLowerCase()).join('|');
  cache.byShelf.rennen.sig = sig(st.shelves.find((s) => s.id === 'rennen'));
  it('is the newest fitting one; «Other» goes on and starts again after the last one', () => {
    const at = (skip) => tourEpisode(st, cache, { domain: 'bikepacking', today: TODAY, skip }).episode?.title;
    expect(at(0)).toBe('Neu');
    expect(at(1)).toBe('Älter');
    expect(at(2)).toBe('Am ältesten');
    expect(at(3)).toBe('Neu');
  });
  it('leaves out heard, hidden and saved ones (saved ones stand on top in Hören)', () => {
    const marked = { ...st, marks: { 1: { s: 'heard', at: TODAY }, 2: { s: 'hidden', at: TODAY } } };
    expect(tourEpisode(marked, cache, { domain: 'bikepacking', today: TODAY }).episode.title).toBe('Am ältesten');
  });
  it('knows the topic even when nothing fits, and nothing when the topic is gone', () => {
    const r = tourEpisode(st, { at: 1, byShelf: {} }, { domain: 'ski', today: TODAY });
    expect(r.shelf.id).toBe('skitouren');
    expect(r.episode).toBe(null);
    expect(tourEpisode({ ...st, shelves: [] }, cache, { domain: 'ski', today: TODAY })).toBe(null);
  });
  it('applies the filters of the topic (a word to leave out)', () => {
    const golf = { ...st, shelves: st.shelves.map((s) => (s.id === 'rennen' ? { ...s, block: ['golf'] } : s)) };
    const c = cacheOf('rennen', [ep({ id: '5', title: 'Golf im Winter', date: '2026-12-16' }), ep({ id: '6', title: 'Rennen im Winter', date: '2026-12-15' })]);
    c.byShelf.rennen.sig = sig(golf.shelves.find((s) => s.id === 'rennen'));
    expect(tourEpisode(golf, c, { domain: 'bikepacking', today: TODAY }).episode.title).toBe('Rennen im Winter');
  });
});

describe('marks and the show as a tip', () => {
  it('sets a mark as Hören does and takes it off again', () => {
    const st = stateOf(null);
    const e = ep({ id: '7', title: 'Merken' });
    const saved = withMark(st, e, 'saved', TODAY, keep);
    expect(saved.marks['7']).toMatchObject({ s: 'saved', at: TODAY, e: { id: '7', title: 'Merken' } });
    expect(withMark(saved, e, 'heard', TODAY, keep).marks['7']).toEqual({ s: 'heard', at: TODAY });
    expect(withMark(saved, e, null, TODAY, keep).marks['7']).toBeUndefined();
    expect(st.marks['7']).toBeUndefined(); // the old state stays as it was (Undo)
  });
  it('makes the page of a show from its number only', () => {
    expect(showLink('123456')).toBe('https://podcasts.apple.com/podcast/id123456');
    expect(showLink('12abc3')).toBe('https://podcasts.apple.com/podcast/id123');
  });
});

describe('where a link jumps to', () => {
  it('names the known services, the host of an unknown site, and nothing for no address', () => {
    expect(linkTarget('https://open.spotify.com/show/abc')).toBe('Spotify');
    expect(linkTarget('https://podcasts.apple.com/ch/podcast/id1')).toBe('Apple Podcasts');
    expect(linkTarget('https://www.youtube.com/playlist?list=x')).toBe('YouTube');
    expect(linkTarget('https://youtu.be/x')).toBe('YouTube');
    expect(linkTarget('https://music.youtube.com/playlist?list=x')).toBe('YouTube Music');
    expect(linkTarget('https://soundcloud.com/a/b')).toBe('SoundCloud');
    expect(linkTarget('https://www.example.org/pod')).toBe('example.org');
    expect(linkTarget('nicht eine adresse')).toBe('');
    expect(linkTarget('')).toBe('');
  });
});
