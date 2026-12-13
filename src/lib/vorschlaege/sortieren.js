/**
 * «Sortieren» on the tour suggestions (Noah 30.11.2026 «5a»): the list and the map can be put in another order.
 * Pure; the filters decide WHICH tours are shown, this only decides the ORDER. Equal tours keep the order they had.
 *   default = as suggested (nearest first, the weather day first when one is chosen)
 *   fit     = «Fits you today»: what is doable today first (form and free time), then the one that fills the free time best
 *   travel  = shortest journey first (the longer of there and back, public transport or car as chosen)
 *   neu     = most new ground first (the share of new line, only with your own rides)
 *   length  = shortest tour first (km)
 *   taste   = «Your taste»: the tours with the most traits that pleased you in the debrief first (geschmack.js; only offered once the app has learned one)
 */
import { hoursOf } from './regeln.js';
import { anreiseOf, dayHours } from './anreise.js';
import { doableToday } from './passt.js';
import { neuSort } from './neuland.js';
import { tasteSort } from './geschmack.js';

export const SORTS = ['default', 'fit', 'travel', 'neu', 'length', 'taste'];
export const SORT_NAME = {
  default: 'As suggested',
  fit: 'Fits you today',
  travel: 'Shortest journey',
  neu: 'Most new ground',
  length: 'Shortest tour',
  taste: 'Your taste',
};

/** The tours in the order of `key` ({ home, mode, pace, win, level, shareOf } as the page knows them). Never changes the list it gets. */
export function sortTours(tours = [], key = 'default', ctx = {}) {
  const list = [...tours];
  if (key === 'taste') return tasteSort(list, ctx.taste ?? null);
  if (key === 'neu') return neuSort(list, ctx.shareOf ?? (() => null));
  const by = (score) => list.map((x, i) => [x, score(x), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((e) => e[0]);
  if (key === 'length') return by((x) => x.km ?? 0);
  if (key === 'travel') {
    return by((x) => {
      const a = anreiseOf(x, ctx.home ?? null, ctx.mode ?? 'pt');
      return a ? Math.max(a.out, a.back) : 1e9;
    });
  }
  if (key === 'fit') {
    return by((x) => {
      const ok = doableToday(x, { level: ctx.level ?? null, win: ctx.win ?? null, pace: ctx.pace ?? null, home: ctx.home ?? null, mode: ctx.mode ?? 'pt' });
      const ride = hoursOf(x, ctx.pace ?? null);
      const day = dayHours(ride, anreiseOf(x, ctx.home ?? null, ctx.mode ?? 'pt'));
      const gap = ctx.win && ctx.win.hours > 0 ? Math.abs(ctx.win.hours - day) : day;
      return (ok ? 0 : 1000) + gap;
    });
  }
  return list;
}
