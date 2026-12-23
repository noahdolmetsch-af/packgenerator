// Bereich: Kochen und Alltag
import { describe, it, expect } from 'vitest';
import { BS_AREAS, BS_HOME, areasOf, bsOffOf } from '../src/lib/bewusstseinsschule.js';

describe('BewusstseinsSchule: nur Links', () => {
  it('every area is an https link on robinkaiser.eu with its own name and a note', () => {
    expect(BS_AREAS.length).toBe(5);
    for (const a of BS_AREAS) {
      const u = new URL(a.url);
      expect(u.protocol).toBe('https:');
      expect(u.hostname).toBe('robinkaiser.eu');
      expect(u.searchParams.get('bereich')).toBe(a.id);
      expect(a.name.length).toBeGreaterThan(2);
      expect(a.note.length).toBeGreaterThan(10);
    }
    expect(new Set(BS_AREAS.map((a) => a.id)).size).toBe(BS_AREAS.length);
    expect(BS_HOME.startsWith('https://robinkaiser.eu/')).toBe(true);
  });
  it('areasOf keeps the asked order and drops unknown ids', () => {
    expect(areasOf(['soul', 'meditationen', 'nope']).map((a) => a.id)).toEqual(['soul', 'meditationen']);
    expect(areasOf(undefined)).toEqual([]);
  });
  it('is off only when the setting says so', () => {
    expect(bsOffOf({ off: true })).toBe(true);
    expect(bsOffOf(undefined)).toBe(false);
    expect(bsOffOf({ off: false })).toBe(false);
  });
});

import { playlistParams, cleanHash, withImported, playlistsOf } from '../src/lib/medplaylist.js';
import { LINK_GROUPS } from '../src/lib/hoeren/stoebern.js';

describe('Playlist per Adresse hinzufügen (erfundene Liste)', () => {
  const url = 'https://www.youtube.com/playlist?list=PLabcdefghij123456';
  const hash = `#/flow/act/meditation?playlist=${encodeURIComponent(url)}&name=${encodeURIComponent('Mein Mix')}&x=1`;
  it('reads the parameters and cleans them off the address', () => {
    expect(playlistParams(hash)).toEqual({ url, name: 'Mein Mix' });
    expect(playlistParams('#/flow/act/meditation')).toBeNull();
    expect(cleanHash(hash)).toBe('#/flow/act/meditation?x=1');
    expect(cleanHash(`#/flow/act/meditation?playlist=${encodeURIComponent(url)}`)).toBe('#/flow/act/meditation');
  });
  it('adds a list once and only chooses it the second time', () => {
    const a = withImported(null, url, 'Mein Mix', 'Playlist', 1);
    expect(a.added).toBe(true);
    expect(playlistsOf(a.store).items.map((x) => x.title)).toEqual(['Mein Mix']);
    const b = withImported(a.store, url, '', 'Playlist', 2);
    expect(b.added).toBe(false);
    expect(playlistsOf(b.store).items.length).toBe(1);
  });
  it('refuses an address that is no YouTube address', () => {
    expect(withImported(null, 'https://example.com/x', 'x')).toBeNull();
  });
});

describe('Stöbern: die Vorträge der BewusstseinsSchule', () => {
  it('the group holds the three talk areas and the podcast on radio.de, once each, as brand names', () => {
    const g = LINK_GROUPS.find((x) => x.id === 'bewusstsein');
    expect(g.links.map((l) => l.id)).toEqual(['bs-reflexionen', 'bs-impulse1', 'bs-physik', 'bs-podcast']);
    expect(g.links.every((l) => l.brand)).toBe(true);
    expect(g.links.slice(0, 3).every((l) => l.url.startsWith('https://robinkaiser.eu/'))).toBe(true);
    expect(g.links[3].url).toBe('https://www.radio.de/podcast/robin-kaiser');
  });
});
