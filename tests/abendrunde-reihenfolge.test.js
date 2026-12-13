// Bereich: Heute
// Noah 13.12.2026 «2a»: the evening card follows the order set on the evening page; without one the core questions come first.
import { describe, it, expect } from 'vitest';
import { eveningItems } from '../src/lib/home/AbendRunde.svelte';
import { roundQuestions, moveRound } from '../src/lib/abfragen.js';

const today = '2026-12-14';
const ids = (cfg) => eveningItems({ cfg, today }).map((x) => x.q.id);

describe('eveningItems order', () => {
  it('puts the core questions first when no order is set', () => {
    expect(ids(null).slice(0, 2)).toEqual(['spass.stimmung', 'erreicht.zufrieden']);
  });
  it('follows your order of the evening page', () => {
    const page = roundQuestions(null, 'evening', today).map((d) => d.q.id);
    const cfg = moveRound(null, 'evening', page, page.length - 1, 0);
    expect(ids(cfg)[0]).toBe(page[page.length - 1]);
    expect(ids(cfg)).toEqual(roundQuestions(cfg, 'evening', today).map((d) => d.q.id));
  });
});
