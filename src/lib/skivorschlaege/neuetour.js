/**
 * «Neue Tour» bei Skitouren (Noah 05.12.2026 «1-5a»): under the sport the block «Welcher Berg?» (the same block as for the bike sports,
 * routen/RouteBlock.svelte). This file is the pure part: which routes in which order, the short line of a row, the reasons as small chips, and the
 * numbers of the weather model for the day of the tour. Tested in tests/neuetour-ski.test.js. Facts only, never a rating
 * (no «good», «safe»): the avalanche bulletin is a link, the numbers are those of the weather model.
 */
import { gradeName, reasonsOf, heroOf, groupsOf, filterRoutes } from './regeln.js';
import { myMinOf } from './genauer.js';

export const MAX_ROWS = 20;
export const MAX_CHIPS = 3;

/**
 * The routes of the block, each once: your wish tours first (as you saved them), then the suggestion of the day, the groups of ideas,
 * then what else fits your filter. Hidden routes («Not for me») never come back; a wish for a route that is not in the data is skipped.
 * → [{ r, wish }], at most MAX_ROWS.
 */
export function orderedRoutes({ routes = [], wishes = [], flt = null, ctx = {}, seed = '' } = {}) {
  const byId = new Map(routes.map((r) => [r.id, r]));
  const hidden = ctx.hidden ?? new Set();
  const out = [];
  const seen = new Set();
  const add = (r, wish = false) => {
    if (!r || seen.has(r.id) || out.length >= MAX_ROWS) return;
    seen.add(r.id);
    out.push({ r, wish });
  };
  for (const w of wishes) {
    const r = byId.get(w?.routeId);
    if (r && !hidden.has(r.id)) add(r, true);
  }
  const hero = heroOf(routes, flt, ctx, seed);
  add(hero);
  for (const g of groupsOf(routes, flt, ctx, seed, new Set(hero ? [hero.id] : []))) for (const r of g.items) add(r);
  for (const r of filterRoutes(routes, flt, ctx)) add(r);
  return out;
}

/** The day of a new tour: how many days it takes. A route that starts at a hut needs a night there: two days, else one. */
export const daysOf = (r) => (r?.kind === 'hut' ? 2 : 1);

/**
 * The short line of a row: «↑ 960 m · WS · 2 h 50 at your pace · 2’401 m». The time is yours (moving, up and down) once two ski tours
 * are known, else the SAC guide value for the ascent. t, hText (minutes → «2 h 50») and fmt (thousands) come from the caller.
 */
export function metaOf(r, pace, { t, hText, fmt }) {
  const mine = myMinOf(r, pace);
  const time = mine ? t('{t} at your pace|ski', { t: hText(mine) }) : t('{t} after the SAC guide|ski', { t: hText(r.min) });
  return `↑ ${fmt(r.hm)} m · ${gradeName(r.grade)} · ${time} · ${fmt(r.alt)} m`;
}

/**
 * The reasons of a route as small chips [{ k, tone: 'ok', text }]: the journey first, then what you know about the route, at most MAX_CHIPS.
 * Facts of yours, no rating. wayText: minutes → «1 h 30».
 */
export function chipsOf(r, ctx, { t, wayText, fmt }) {
  const out = [];
  for (const x of reasonsOf(r, ctx)) {
    if (x.key === 'way') out.push({ k: 'way', tone: 'ok', text: x.fromHome ? t('Journey about {car} by car, {pt} by public transport|ski', { car: wayText(x.car), pt: wayText(x.pt) }) : t('From Zurich about {car} by car, {pt} by public transport|ski', { car: wayText(x.car), pt: wayText(x.pt) }) });
    else if (x.key === 'new') out.push({ k: 'new', tone: 'ok', text: t('New for you|ski') });
    else if (x.key === 'usual') out.push({ k: 'usual', tone: 'ok', text: t('Like your usual tour|ski') });
    else if (x.key === 'more') out.push({ k: 'more', tone: 'ok', text: t('{n} m more than usual|ski', { n: fmt(x.n) }) });
    else if (x.key === 'hut') out.push({ k: 'hut', tone: 'ok', text: t('Hut, a night there|ski') });
    else if (x.key === 'road') out.push({ k: 'road', tone: 'ok', text: t('Start on a pass|ski') });
    else if (x.key === 'lift') out.push({ k: 'lift', tone: 'ok', text: t('Start at a lift|ski') });
  }
  return out.slice(0, MAX_CHIPS);
}

/**
 * The numbers of the weather model for the day of the tour: nums = numbersOf() of wetter.js ({ cellM, days: [{ date, snowCm, windKmh, freezeM,
 * snowDepthCm }] }) or null; day = «2026-12-06». → null while there are no numbers at all, { day: false } when the model does not reach that day
 * (it knows today and the next two days), else { day: true, snowCm, freezeM, snowDepthCm, windKmh, cellM } with null for a missing value.
 */
export function dayNumbers(nums, day) {
  if (!nums || !day) return null;
  const d = nums.days?.find((x) => x.date === day);
  if (!d) return { day: false };
  const n = (v) => (Number.isFinite(v) ? v : null);
  return { day: true, snowCm: n(d.snowCm), freezeM: n(d.freezeM), snowDepthCm: n(d.snowDepthCm), windKmh: n(d.windKmh), cellM: n(nums.cellM) };
}
