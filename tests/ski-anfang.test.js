// Bereich: Touren
import { describe, it, expect } from 'vitest';
import { fillPlan, STARTERS, starterRows } from '../src/lib/startlists.js';
import { examplesOf, EXAMPLES, SKI_EXAMPLES } from '../src/lib/plannotes.js';
import { lightTip, WORDS } from '../src/lib/toursky.js';

const own = (id, name, extra = {}) => ({ id, name, ownership: 'owned', domains: ['ski'], category: 'tools', ...extra });

describe('Ski von Anfang an: fillPlan', () => {
  it('an empty gear makes every line with a category, except the optional airbag', () => {
    const { take, make } = fillPlan('ski', [], [], []);
    expect(take).toEqual([]);
    const names = make.map((l) => l.name);
    expect(names).toContain('Avalanche transceiver');
    expect(names).toContain('Shovel');
    expect(names).not.toContain('Avalanche airbag (if you have one)');
    expect(make.length).toBe(STARTERS.ski.filter((l) => l.cat && !l.opt).length);
  });
  it('what you have is taken along once, what is on the trip or skipped stays out', () => {
    const items = [own('WZ01', 'Schaufel'), own('WZ02', 'Sonde')];
    const first = fillPlan('ski', items, [], []);
    expect(first.take.sort()).toEqual(['WZ01', 'WZ02']);
    expect(first.make.map((l) => l.name)).not.toContain('Shovel');
    const next = fillPlan('ski', items, [{ itemId: 'WZ01' }], ['Probe']);
    expect(next.take).toEqual([]);
    expect(next.make.map((l) => l.name)).not.toContain('Probe');
  });
  it('a sport without categories makes nothing', () => {
    expect(fillPlan('hiking', [], [], []).make).toEqual([]);
  });
  it('a thing made from a line with its German name is found by the line again', () => {
    const de = { 'Avalanche transceiver': 'LVS-Gerät', Shovel: 'Schaufel', Probe: 'Sonde', Skins: 'Felle', 'Ski crampons': 'Harscheisen', Helmet: 'Helm', Goggles: 'Brille', 'Warm gloves': 'Warme Handschuhe', 'Down jacket': 'Daunenjacke', Hat: 'Mütze', Thermos: 'Thermoskanne', Snacks: 'Snacks', Sunscreen: 'Sonnencreme', 'First-aid kit': 'Erste-Hilfe-Set', 'Rescue blanket': 'Rettungsdecke', 'Head torch': 'Stirnlampe', Phone: 'Handy', 'Power bank': 'Powerbank', 'Map and compass': 'Karte und Kompass' };
    const items = Object.values(de).map((n, i) => own('X' + i, n, { ownership: 'unclear' }));
    const on = items.map((i) => ({ itemId: i.id }));
    const plan = fillPlan('ski', items, on, []);
    expect(plan.take).toEqual([]);
    expect(plan.make.map((l) => l.name)).toEqual([]);
  });
  it('rows still list every line', () => {
    expect(starterRows('ski', [], []).length).toBe(STARTERS.ski.length);
  });
});

describe('Ski von Anfang an: the words of a ski tour', () => {
  it('plan notes: ski examples, no brake pads', () => {
    expect(examplesOf({ domain: 'ski' })).toBe(SKI_EXAMPLES);
    expect(SKI_EXAMPLES.join(' ')).not.toMatch(/brake|Garmin/);
    expect(examplesOf({ domain: 'bikepacking' })).toBe(EXAMPLES);
  });
  it('the light hint of a ski tour wants only the lamp', () => {
    const trip = { domain: 'ski', startDate: '2027-01-09', days: 1, entries: [], packs: [{ key: 'pack' }], hours: 12, startTime: '14:00' };
    const tip = lightTip(trip, [], { lat: 46.8, lon: 8.2 });
    if (tip) expect(tip.want.map((w) => w.kind)).toEqual(['lamp']);
  });
  // Skitour «planen bis Abfahrt» 19.12.2026: «Halterung Frontlicht» was offered as the light of a ski tour
  it('a lamp mount is no lamp', () => {
    expect(WORDS.lamp({ name: 'Halterung Frontlicht (kompatibel mit Taschen-Setup)', category: 'light' })).toBe(false);
    expect(WORDS.lamp({ name: 'Frontlicht 800 lm', category: 'light' })).toBe(true);
  });
  it('a ski tour offers the head torch before the bike light', () => {
    const items = [own('f', 'Frontlicht 800 lm', { category: 'light' }), own('s', 'Stirnlampe', { category: 'light' })];
    const trip = { domain: 'ski', startDate: '2027-01-09', days: 1, entries: [], packs: [{ key: 'pack' }], hours: 12, startTime: '14:00' };
    const tip = lightTip(trip, items, { lat: 46.8, lon: 8.2 });
    expect(tip).not.toBeNull();
    expect(tip.want[0].item.id).toBe('s');
    const bike = lightTip({ ...trip, domain: 'bikepacking', packs: undefined }, items, { lat: 46.8, lon: 8.2 });
    if (bike) expect(bike.want[0].item.id).toBe('f');
  });
});
