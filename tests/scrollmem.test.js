// «Position merken» and «Link auf den Abschnitt» (thread «Navigation ohne Sackgassen»): the pure parts.
import { describe, it, expect } from 'vitest';
import { remember, restartOf, restoreStep, keyOf } from '../src/lib/nav/scrollmem.js';
import { atOf, atHref } from '../src/lib/nav/at.js';

describe('remember: the kept positions', () => {
  it('keeps a position per address and replaces the old one', () => {
    let m = remember({}, '#/a', 400);
    m = remember(m, '#/b', 900);
    m = remember(m, '#/a', 120);
    expect(m).toEqual({ '#/a': 120, '#/b': 900 });
  });
  it('drops an address that is back at the top', () => {
    expect(remember({ '#/a': 400 }, '#/a', 0)).toEqual({});
  });
  it('keeps at most `max` addresses, the oldest go first', () => {
    let m = {};
    for (let i = 1; i <= 5; i++) m = remember(m, `#/p${i}`, i * 100, 3);
    expect(Object.keys(m)).toEqual(['#/p3', '#/p4', '#/p5']);
  });
});

describe('restartOf: a start that should return to the kept place', () => {
  it('a reload and a restored tab do, a fresh start does not', () => {
    expect(restartOf('reload')).toBe(true);
    expect(restartOf('back_forward')).toBe(true);
    expect(restartOf('navigate')).toBe(false);
    expect(restartOf(undefined)).toBe(false);
  });
});

describe('restoreStep: when a page that builds up in steps is put back', () => {
  const base = { y: 1500, h: 6134, vh: 844, stable: 0, elapsed: 0 };
  it('does not stop at the first step where the place is merely possible (Heute: 844, 3571, then 6134 px)', () => {
    const r = restoreStep({ ...base, sh: 3571, stable: 60, elapsed: 120 });
    expect(r.go).toBe(true); // hold the place already
    expect(r.done).toBe(false); // but wait: blocks that come later land above it
  });
  it('is done when the page is as tall as when the person left, and has stopped growing', () => {
    expect(restoreStep({ ...base, sh: 6134, stable: 20 }).done).toBe(false);
    expect(restoreStep({ ...base, sh: 6134, stable: 130 }).done).toBe(true);
  });
  it('is done when the page stays shorter than before but has been still for a while', () => {
    expect(restoreStep({ ...base, sh: 5000, stable: 700, elapsed: 900 }).done).toBe(false); // Heute has gaps of 600 ms between its steps
    expect(restoreStep({ ...base, sh: 5000, stable: 1600, elapsed: 2200 })).toEqual({ go: true, done: true });
  });
  it('does not scroll while the page cannot hold the place yet, and gives up after a while', () => {
    expect(restoreStep({ ...base, sh: 844, stable: 100, elapsed: 200 })).toEqual({ go: false, done: false });
    expect(restoreStep({ ...base, sh: 844, stable: 100, elapsed: 3100 }).done).toBe(true);
    expect(restoreStep({ ...base, sh: 1200, stable: 1600, elapsed: 2100 }).done).toBe(true); // a page that became short: stop waiting
  });
  it('without a remembered height it waits for stillness', () => {
    expect(restoreStep({ ...base, h: 0, sh: 6134, stable: 130 }).done).toBe(false);
    expect(restoreStep({ ...base, h: 0, sh: 6134, stable: 610 }).done).toBe(true);
  });
});

describe('at: the section an address names', () => {
  it('reads and writes the section', () => {
    expect(atOf('#/me/lists?at=names-h')).toBe('names-h');
    expect(atOf('#/me/lists?a=1&at=x')).toBe('x');
    expect(atOf('#/me/lists')).toBe('');
    expect(atHref('#/me/lists', 'names-h')).toBe('#/me/lists?at=names-h');
    expect(atHref('#/bikes?tab=care', 'x')).toBe('#/bikes?tab=care&at=x');
    expect(atHref('#/bikes?tab=care&at=old', 'x')).toBe('#/bikes?tab=care&at=x');
    expect(atHref('#/bikes?at=x', '')).toBe('#/bikes');
  });
});

describe('keyOf: the app opened from the icon has no address', () => {
  it('the bare address is Heute, never an empty key (an empty key kept nothing)', () => {
    expect(keyOf('')).toBe('#/');
    expect(keyOf(undefined)).toBe('#/');
    expect(keyOf('#/')).toBe('#/');
    expect(keyOf('#/week')).toBe('#/week');
  });
});
