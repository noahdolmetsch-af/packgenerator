// Bereich: Heute
import { describe, it, expect } from 'vitest';
import { brauchstDu, splitName, MAX_CHIPS } from '../src/lib/home/brauchst.js';

describe('Das brauchst du heute', () => {
  it('shows nothing when nothing applies', () => {
    expect(brauchstDu({})).toEqual([]);
    expect(brauchstDu({ wx: { when: 'today', dry: true }, upRows: [{ key: 'bikes', text: 'x' }] })).toEqual([]);
  });
  it('shows the rain jacket on a wet day, not for tomorrow', () => {
    expect(brauchstDu({ wx: { when: 'today', dry: false } }).map((c) => c.kind)).toEqual(['rain']);
    expect(brauchstDu({ wx: { when: 'tomorrow', dry: false } })).toEqual([]);
  });
  it('reads the chain, care and charge rows of «Up now» and takes no number of its own', () => {
    const rows = [
      { key: 'chain:b1', text: 'Gravel: lube the chain in 40 km' },
      { key: 'care:b2', text: 'Road: 3 due' },
      { key: 'charge', text: 'Charge batteries: 2 devices for Napf', act: { href: '#/pack?charge' } },
      { key: 'other', text: 'y' },
    ];
    const c = brauchstDu({ wx: null, upRows: rows });
    expect(c.map((x) => x.kind)).toEqual(['chain', 'care', 'charge']);
    expect(c[0].bikeId).toBe('b1');
    expect(c[2].href).toBe('#/pack?charge');
  });
  it('splits the bike name from the number so the chip can shorten only the name', () => {
    expect(splitName('Gravel Bike: 4 due')).toEqual({ head: 'Gravel Bike', tail: ': 4 due' });
    expect(splitName('Rain')).toEqual({ head: 'Rain', tail: '' });
    const c = brauchstDu({ upRows: [{ key: 'care:b', text: 'Very long bike name: 4 due' }] });
    expect(c[0].head).toBe('Very long bike name');
    expect(c[0].tail).toBe(': 4 due');
  });
  it('shows at most three chips, the rain first', () => {
    const rows = ['chain:a', 'care:b', 'charge'].map((key) => ({ key, text: key }));
    const c = brauchstDu({ wx: { when: 'today', dry: false }, upRows: rows });
    expect(c).toHaveLength(MAX_CHIPS);
    expect(c[0].kind).toBe('rain');
  });
});
