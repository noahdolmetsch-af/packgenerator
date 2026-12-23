// Bereich: Heute
// «Jedes Ding hat ein ⋯» (Noah 06.12.2026): the verbs of the menu come in one fixed order, only the ones given, Delete last and red.
import { describe, it, expect } from 'vitest';
import { itemActions, VERBS } from '../src/lib/ui/itemverbs.js';

const noop = () => {};
describe('the verbs of every menu', () => {
  it('are always in the same order, whatever order the place gives them', () => {
    expect(VERBS).toEqual(['rename', 'replace', 'copy', 'move', 'up', 'down', 'top', 'hide', 'notdone', 'remove']);
    const keys = itemActions({ remove: noop, notdone: noop, hide: noop, top: noop, down: noop, up: noop, rename: noop, copy: noop, replace: noop, move: noop }).map((a) => a.key);
    expect(keys).toEqual(VERBS);
  });
  it('show only the verbs the place gives, and nothing for a verb without a function', () => {
    expect(itemActions({ rename: noop, remove: noop }).map((a) => a.key)).toEqual(['rename', 'remove']);
    expect(itemActions({ rename: { explain: 'x' } }).map((a) => a.key)).toEqual([]);
    expect(itemActions({ copy: { run: noop, disabled: true } })).toEqual([]);
    expect(itemActions()).toEqual([]);
  });
  it('put «Not done» between Hide and Delete (Noah 23.12.2026)', () => {
    expect(itemActions({ remove: noop, notdone: noop, hide: noop, rename: noop }).map((a) => a.key)).toEqual(['rename', 'hide', 'notdone', 'remove']);
  });
  it('make Delete red and set it apart, last', () => {
    const list = itemActions({ rename: noop, remove: noop });
    expect(list.at(-1)).toMatchObject({ key: 'remove', danger: true, sep: true });
    expect(list[0].danger).toBeUndefined();
  });
  it('take a place\'s own one-line explanation', () => {
    const [a] = itemActions({ hide: { run: noop, explain: 'Own words' } });
    expect(a.explain).toBe('Own words');
  });
  it('give every entry a name, a line and a symbol', () => {
    for (const a of itemActions({ rename: noop, replace: noop, copy: noop, move: noop, up: noop, down: noop, top: noop, hide: noop, notdone: noop, remove: noop })) {
      expect(a.name && a.explain && a.icon && typeof a.run === 'function').toBeTruthy();
    }
  });
});
