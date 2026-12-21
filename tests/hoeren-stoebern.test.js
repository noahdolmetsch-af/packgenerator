// Bereich: Kochen und Alltag
// «Stöbern» on Hören (Noah 19.12.2026 «1b 2a 3b 4a 5a»): links out to podcast collections, own links, hide with Undo.
import { describe, it, expect } from 'vitest';
import DE from '../src/lib/i18n/de/index.js';
import { LINK_GROUPS, BUILT_IN_IDS, linkUrl, nameFromUrl, linksOf, shownGroups, hiddenLinks, linkCount, linkName, withHidden, withLink, withLinkRenamed, withLinkAddress, withoutLink, knownUrl, MAX_OWN } from '../src/lib/hoeren/stoebern.js';
import { stateOf } from '../src/lib/hoeren/hoeren.js';

const st0 = () => stateOf(null);

describe('the built-in collections', () => {
  it('are four groups in a fixed order, every link https and once', () => {
    expect(LINK_GROUPS.map((g) => g.id)).toEqual(['genres', 'charts', 'people', 'radio', 'bewusstsein']);
    expect(new Set(BUILT_IN_IDS).size).toBe(BUILT_IN_IDS.length);
    for (const g of LINK_GROUPS) for (const l of g.links) expect(linkUrl(l.url), l.id).toBe(l.url);
  });
  it('Apple categories and charts use the Swiss store and the genre numbers', () => {
    const sport = LINK_GROUPS[0].links.find((l) => l.id === 'genre-1545');
    expect(sport.url).toBe('https://podcasts.apple.com/ch/genre/1545');
    expect(LINK_GROUPS[1].links.map((l) => l.url)).toContain('https://podcasts.apple.com/ch/charts');
    expect(LINK_GROUPS[1].links.map((l) => l.url)).toContain('https://podcasts.apple.com/ch/charts?genre=1545');
  });
  it('names the broadcasters SRF, ARD and Deutschlandfunk and the lists of fyyd', () => {
    const urls = LINK_GROUPS.flatMap((g) => g.links.map((l) => l.url)).join(' ');
    for (const host of ['srf.ch', 'ardaudiothek.de', 'deutschlandfunk.de', 'fyyd.de']) expect(urls).toContain(host);
  });
  it('every text that is translated has German', () => {
    const keys = LINK_GROUPS.flatMap((g) => [g.name, g.sub, ...g.links.flatMap((l) => [l.brand ? null : l.name, l.note])]).filter(Boolean);
    expect(keys.filter((k) => !(k in DE))).toEqual([]);
    expect(linkName({ id: 'genre-1545', name: 'Sports|podcast genre' }, (k) => DE[k])).toBe('Sport');
    expect(linkName({ id: 'srf', name: 'SRF Audio', brand: true }, (k) => DE[k])).toBe('SRF Audio');
  });
});

describe('a typed address', () => {
  it('becomes https, a bare host gets https://', () => {
    expect(linkUrl('fyyd.de/curation/1')).toBe('https://fyyd.de/curation/1');
    expect(linkUrl('http://example.org/a')).toBe('https://example.org/a');
    expect(linkUrl('  https://example.org  ')).toBe('https://example.org/');
  });
  it('anything else is refused', () => {
    for (const bad of ['', 'javascript:alert(1)', 'mailto:a@b.ch', 'hallo', 'ftp://example.org', 'https://a b.ch', 'https://user:pw@example.org', 'x'.repeat(600)]) expect(linkUrl(bad), bad).toBe('');
  });
  it('gives a short name from the host', () => {
    expect(nameFromUrl('https://www.example.org/x')).toBe('example.org');
  });
});

describe('own links and hidden links in the state', () => {
  it('a fresh state has none, stateOf keeps them and drops the broken ones', () => {
    expect(st0().links).toEqual([]);
    expect(st0().hideLinks).toEqual([]);
    const st = stateOf({ links: [{ id: 'own-a', name: 'Meine Liste', url: 'example.org/l' }, { id: 'own-b', url: 'javascript:x' }, { id: 'bad', url: 'https://x.ch' }, { id: 'own-a', url: 'https://twice.ch' }], hideLinks: ['srf', 'srf', 'nope'] });
    expect(st.links).toEqual([{ id: 'own-a', name: 'Meine Liste', url: 'https://example.org/l' }]);
    expect(st.hideLinks).toEqual(['srf']);
    expect(linksOf({}).links).toEqual([]);
  });
  it('a new link stands first and takes the host as name; a full list or a bad address is refused', () => {
    const st = withLink(st0(), { id: 'own-1', url: 'www.example.org/podcasts' });
    expect(st.links[0]).toEqual({ id: 'own-1', name: 'example.org', url: 'https://www.example.org/podcasts' });
    expect(withLink(st0(), { id: 'own-2', url: 'nope' })).toBe(false);
    const full = { ...st0(), links: Array.from({ length: MAX_OWN }, (_, i) => ({ id: `own-${i}`, name: 'x', url: 'https://x.ch' })) };
    expect(withLink(full, { id: 'own-z', url: 'https://y.ch' })).toBe(false);
  });
  it('rename, other address, delete', () => {
    let st = withLink(st0(), { id: 'own-1', url: 'https://example.org' });
    st = withLinkRenamed(st, 'own-1', '  Meine Sammlung ');
    expect(st.links[0].name).toBe('Meine Sammlung');
    expect(withLinkAddress(st, 'own-1', 'bad')).toBe(false);
    st = withLinkAddress(st, 'own-1', 'example.com/b');
    expect(st.links[0].url).toBe('https://example.com/b');
    expect(withoutLink(st, 'own-1').links).toEqual([]);
  });
  it('knows an address that is already here', () => {
    expect(knownUrl(st0(), 'https://www.srf.ch/audio')).toBe(true);
    expect(knownUrl(st0(), 'example.org')).toBe(false);
  });
  it('a hidden link leaves its group, comes back, and the count follows', () => {
    const all = linkCount(st0());
    expect(all).toBe(BUILT_IN_IDS.length);
    let st = withHidden(st0(), 'srf', true);
    expect(shownGroups(st).find((g) => g.id === 'radio').links.some((l) => l.id === 'srf')).toBe(false);
    expect(hiddenLinks(st).map((l) => l.id)).toEqual(['srf']);
    expect(linkCount(st)).toBe(all - 1);
    st = withHidden(st, 'srf', false);
    expect(st.hideLinks).toEqual([]);
    expect(withHidden(st0(), 'not-a-link', true).hideLinks).toEqual([]);
  });
  it('a group with every link hidden goes away', () => {
    let st = st0();
    for (const l of LINK_GROUPS[2].links) st = withHidden(st, l.id, true);
    expect(shownGroups(st).map((g) => g.id)).toEqual(['genres', 'charts', 'radio', 'bewusstsein']);
  });
});
