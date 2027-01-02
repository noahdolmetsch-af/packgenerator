// Bereich: Velos und Pflege
// «Meine Werkstatt» (Noah «1a» 01.01.2027): the shops from the saved list and from the visits, links for phone, mail and map.
import { describe, it, expect } from 'vitest';
import { shopsOf, shopByName, telHref, mailHref, mapHref, nameKey } from '../src/lib/werkstatt/shops.js';

const v = (id, shop, date, totalChf) => ({ id, shop, date, totalChf, parts: [] });

describe('shopsOf', () => {
  const saved = [{ id: 's1', name: 'Velo Nord', phone: '062 111 22 33', email: 'a@b.ch' }, { id: 's2', name: 'Ohne Besuch' }];
  const visits = [v('1', 'velo nord ', '2026-05-01', 100), v('2', 'Velo Nord', '2026-08-01', 50), v('3', 'Bike Süd', '2026-06-01', null), v('4', '', '2026-06-02', 5)];
  it('joins the saved shops and the names on the visits (case and spaces do not matter)', () => {
    const list = shopsOf(saved, visits);
    expect(list.map((s) => [s.name, s.visits, s.chf, s.last, !!s.record])).toEqual([['Velo Nord', 2, 150, '2026-08-01', true], ['Bike Süd', 1, 0, '2026-06-01', false], ['Ohne Besuch', 0, 0, '', true]]);
  });
  it('finds a saved shop by the name on a visit', () => {
    expect(shopByName(saved, ' VELO NORD')?.id).toBe('s1');
    expect(shopByName(saved, 'Bike Süd')).toBe(null);
    expect(shopByName(saved, '')).toBe(null);
    expect(nameKey(' A b ')).toBe('a b');
  });
});

describe('links', () => {
  it('builds a tel link from a phone number as typed', () => {
    expect(telHref('062 111 22 33')).toBe('tel:0621112233');
    expect(telHref('+41 62 111 22 33')).toBe('tel:+41621112233');
    expect(telHref('')).toBe('');
  });
  it('builds a mail link with subject and text, and none for a bad address', () => {
    expect(mailHref('a@b.ch', 'Service Canyon', 'Kette & Bremse')).toBe('mailto:a@b.ch?subject=Service%20Canyon&body=Kette%20%26%20Bremse');
    expect(mailHref('a@b.ch')).toBe('mailto:a@b.ch');
    expect(mailHref('kein mail')).toBe('');
  });
  it('builds a map link from an address', () => {
    expect(mapHref('Bahnhofstrasse 1, Aarau')).toContain('openstreetmap.org/search?query=Bahnhofstrasse%201%2C%20Aarau');
    expect(mapHref(' ')).toBe('');
  });
});
