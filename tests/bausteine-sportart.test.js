// Bereich: Touren
// «Nur passende Bausteine je Sportart» (Packvorlagen auffindbar, Schritt 6; Noah «Ja, so umsetzen» 19.12.2026):
// the template editor shows the blocks to add that fit the sport, the others fold away. Fictional data only.
import { describe, it, expect } from 'vitest';
import { sportFit, blockChoices, FIT_SHARE } from '../src/lib/tpl/view.js';
import { STANDARD } from '../src/lib/blocks2026.js';

const item = (id, sets, domains) => ({ id, name: id, ownership: 'owned', sets, ...(domains ? { domains } : {}) });
const many = (pre, n, sets, domains) => Array.from({ length: n }, (_, k) => item(`${pre}${k}`, sets, domains));

const items = [
  ...many('sk', 10, ['skitour'], ['ski']), // a ski block: ten ski items ...
  ...many('sb', 3, ['skitour'], ['ski', 'bikepacking']), // ... and three that also go by bike
  ...many('rn', 4, ['rain'], ['bikepacking']),
  ...many('rv', 2, ['repair'], ['velo']), // Velo counts as bike
  ...many('fa', 5, ['firstaid'], ['all']), // in every area
  item('old', ['skitour', 'mixed'], ['ski']),
  item('mx', ['mixed'], ['bikepacking']),
];

const keys = (list) => list.map((b) => b.key);

describe('sportFit', () => {
  it('a bike template does not get the ski block in sight', () => {
    const choices = blockChoices(items, [], 'bikepacking');
    expect(keys(choices)).toContain('skitour'); // three of its items go by bike, so the block is offered
    const { fit, other } = sportFit(choices, items, 'bikepacking');
    expect(keys(other)).toEqual(['skitour']);
    expect(keys(fit)).toEqual(expect.arrayContaining([STANDARD, 'rain', 'repair', 'firstaid']));
  });

  it('a ski template sees the ski block and the block for every area, not the bike blocks', () => {
    const { fit } = sportFit(blockChoices(items, [], 'ski'), items, 'ski');
    expect(keys(fit)).toEqual(expect.arrayContaining(['skitour', 'firstaid']));
    expect(keys(fit)).not.toContain('rain');
  });

  it('a block that sits in another template of the same area always fits', () => {
    const choices = blockChoices(items, [], 'bikepacking');
    const tpls = [{ id: 't1', domain: 'bikepacking', blocks: ['skitour'] }, { id: 't2', domain: 'ski', blocks: ['rain'] }];
    expect(keys(sportFit(choices, items, 'bikepacking', tpls).other)).toEqual([]);
  });

  it('a template without area counts as bike, a block split half and half fits both', () => {
    const tpls = [{ id: 't1', blocks: ['skitour'] }];
    expect(keys(sportFit(blockChoices(items, [], 'bikepacking'), items, 'bikepacking', tpls).other)).toEqual([]);
    const { fit } = sportFit(blockChoices(items, [], 'ski'), items, 'ski');
    expect(keys(fit)).toContain('mixed'); // one ski, one bike item
    expect(FIT_SHARE).toBeGreaterThan(0.5);
  });

  it('keeps the order and loses no block', () => {
    const choices = blockChoices(items, [], 'bikepacking');
    const { fit, other } = sportFit(choices, items, 'bikepacking');
    expect([...fit, ...other].length).toBe(choices.length);
    expect(keys(fit)).toEqual(keys(choices).filter((k) => keys(fit).includes(k)));
  });
});
