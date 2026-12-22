// Bereich: Packen
// Klicktest 4.2: the same tip of an imported list stands once under the bag, with its source; English ones can be translated.
import { describe, it, expect } from 'vitest';
import { looksEnglish, sourceText, tipGroups } from '../src/lib/pack/tippgruppen.js';

const tip = (rule, extra = {}) => [{ key: 'tip', text: rule, rule, source: 'Hope 1000 (2025); Hope 1000 (2026)', ...extra }];
const nameOf = (id) => id.toUpperCase();

describe('tippgruppen', () => {
  it('knows English from German', () => {
    expect(looksEnglish('Too much food, powder and gels; buy in shops every hour and eat right away.')).toBe(true);
    expect(looksEnglish('Bike must be dialed, inner bar ends and the brakes checked.')).toBe(true);
    expect(looksEnglish('Zu viel Essen, Pulver und Gels: stündlich im Laden kaufen.')).toBe(false);
    expect(looksEnglish('Nur Gel')).toBe(false);
  });
  it('writes the source with its years', () => {
    expect(sourceText('Hope 1000 (2025); Hope 1000 (2026)')).toBe('Hope 1000 · 2025, 2026');
    expect(sourceText('Hope 1000 (2025)')).toBe('Hope 1000 · 2025');
    expect(sourceText('Written by you')).toBe('Written by you');
    expect(sourceText('')).toBe('');
  });
  it('groups the same tip on several rows, once', () => {
    const rule = 'Too much food, powder and gels; buy in shops every hour and eat right away.';
    const badges = { a: tip(rule), b: tip(rule), c: tip(rule) };
    const g = tipGroups([{ itemId: 'a' }, { itemId: 'b' }, { itemId: 'c' }], badges, nameOf);
    expect(g).toHaveLength(1);
    expect(g[0].itemIds).toEqual(['a', 'b', 'c']);
    expect(g[0].names).toEqual(['A', 'B', 'C']);
    expect(g[0].english).toBe(true);
  });
  it('keeps a single German tip under its row, but lifts a single English one', () => {
    const german = 'Immer eine zweite Mütze mitnehmen, auch im Sommer.';
    const english = 'Bike must be dialed, inner bar ends and the brakes checked.';
    const badges = { a: tip(german), b: tip(english) };
    const g = tipGroups([{ itemId: 'a' }, { itemId: 'b' }], badges, nameOf);
    expect(g.map((x) => x.rule)).toEqual([english]);
  });
  it('a translated tip is no longer English, but two rows still make a group', () => {
    const rule = 'Too much food, powder and gels; buy in shops every hour.';
    const badges = { a: tip(rule, { text: 'Zu viel Essen.', ruleDe: 'Zu viel Essen.' }), b: tip(rule, { text: 'Zu viel Essen.', ruleDe: 'Zu viel Essen.' }) };
    const g = tipGroups([{ itemId: 'a' }, { itemId: 'b' }], badges, nameOf);
    expect(g).toHaveLength(1);
    expect(g[0].english).toBe(false);
    expect(g[0].text).toBe('Zu viel Essen.');
  });
  it('ignores rows without a tip', () => {
    expect(tipGroups([{ itemId: 'a' }], {}, nameOf)).toEqual([]);
  });
});
