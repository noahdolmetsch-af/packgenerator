/**
 * «Sortieren» on the tour suggestions (Noah 30.11.2026 «5a»): the list and the map can be put in another order.
 * Pure; the filters decide WHICH tours are shown, this only decides the ORDER. Equal tours keep the order they had.
 *   default = as suggested (nearest first, the weather day first when one is chosen)
 *   fit     = «Fits you today»: what is doable today first (form and free time), then the one that fills the free time best
 *   travel  = shortest journey first (the longer of there and back, public transport or car as chosen)
 *   neu     = most new ground first (the share of new line, only with your own rides)
 *   length  = shortest tour first (km)
 *   longer  = longest tour first (km)
 *   up      = most metres up first
 *   steep   = steepest on average first (metres up per km)
 *   high    = highest point first
 *   gravel  = most gravel and paths first (the share of unpaved ground; tours without data last)
 *   road    = most asphalt first, the flatter one first when equal (the share of paved ground, then metres up per km; tours without data last; Noah 23.12.2026 «c Beides nacheinander», road bike)
 *   taste   = «Your taste»: the tours with the most traits that pleased you in the debrief first (geschmack.js; only offered once the app has learned one)
 */
import { hoursOf } from './regeln.js';
import { anreiseOf, dayHours } from './anreise.js';
import { doableToday } from './passt.js';
import { neuSort } from './neuland.js';
import { tasteSort } from './geschmack.js';

export const SORTS = ['default', 'fit', 'travel', 'neu', 'length', 'longer', 'up', 'steep', 'high', 'gravel', 'road', 'taste'];
export const SORT_NAME = {
  default: 'As suggested',
  fit: 'Fits you today',
  travel: 'Shortest journey',
  neu: 'Most new ground',
  length: 'Shortest tour',
  longer: 'Longest tour',
  up: 'Most metres up',
  steep: 'Steepest on average',
  high: 'Highest point',
  gravel: 'Most gravel and paths',
  road: 'Most asphalt, flat',
  taste: 'Your taste',
};

/** The tours in the order of `key` ({ home, mode, pace, win, level, shareOf } as the page knows them). Never changes the list it gets. */
export function sortTours(tours = [], key = 'default', ctx = {}) {
  const list = [...tours];
  if (key === 'taste') return tasteSort(list, ctx.taste ?? null);
  if (key === 'neu') return neuSort(list, ctx.shareOf ?? (() => null));
  const by = (score) => list.map((x, i) => [x, score(x), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((e) => e[0]);
  if (key === 'length') return by((x) => x.km ?? 0);
  if (key === 'longer') return by((x) => -(x.km ?? 0));
  if (key === 'up') return by((x) => -(x.up ?? 0));
  if (key === 'steep') return by((x) => -((x.km ?? 0) > 0 ? (x.up ?? 0) / x.km : 0));
  if (key === 'high') return by((x) => -(x.max ?? 0));
  if (key === 'gravel') return by((x) => -(x.unpaved ?? -1));
  // paved share first (rounded to 5 % so that a hair of difference does not beat a much flatter tour), then the flatter one
  if (key === 'road') return by((x) => (x.paved == null ? 1e6 : -Math.round(x.paved / 5) * 1000 + ((x.km ?? 0) > 0 ? (x.up ?? 0) / x.km : 0)));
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
