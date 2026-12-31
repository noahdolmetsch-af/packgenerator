/**
 * «Kommende Rennen» (Noah 29.11.2026 «1b 2a 3a 4a 5a»): the pure part of the tab «Kommende» of Touren › Rennen.
 * It puts two lists side by side that did not know each other: the races of the app (a trip with a race
 * record: packing list, route, bike countdown) and the races of your race list (the Rennatlas) that you are
 * registered for or have as favourite. Nothing is stored here and nothing is made: a race of the list only
 * becomes a trip when you tap «Vorbereiten» (coming-make.js). Tested in tests/race-coming.test.js.
 *
 * An item: { key, kind: 'app' | 'list', name, date, days, end, km, hm, land, registered, fav, row (list row or null),
 * trip (trip or null), st (statusOf of the row or null), prep (kind 'app': route, packed, total, steps, sum), clash: [names] }.
 */
import { isKnown, keyOf, rangeOf } from './atlas.js';
import { statusOf, lineOf, diffDays } from './atlas-view.js';
import { raceTrips, addDay } from './race.js';
import { stepsOf, dueOf, summary, sinceOf } from './countdown-lib.js';
import { localDay } from '../localday.js';
import { travelOf } from './travel-lib.js';
import { biggestGaps } from './files.js';

/** The longest stretch without a shop or water that is fine (km), until you set your own (Noah 02.12.2026 «4c»). */
export const SUPPLY_KM = 80;
export const supplyLimit = (stored = {}) => (Number(stored?.supplyKm) >= 10 ? Math.round(Number(stored.supplyKm)) : SUPPLY_KM);

/**
 * The supply check of a race of the app (Noah 02.12.2026 «1a 2a 3a 4c»): the longest stretch of the route without a shop,
 * restaurant, petrol station or water (the same stops as «Dry stretches» of the route part), against your limit.
 * → { state: 'noroute' | 'nostops' | 'ok' | 'gap', limit, km, fromKm, toKm } (km, fromKm, toKm only when the stops are known)
 */
export function supplyOf(routeKm, pois = [], limit = SUPPLY_KM) {
  if (!routeKm) return { state: 'noroute', limit };
  if (!pois.length) return { state: 'nostops', limit };
  const g = biggestGaps(pois, routeKm, ['water'], 1)[0];
  return { state: g.km > limit ? 'gap' : 'ok', limit, km: g.km, fromKm: g.fromKm, toKm: g.toKm };
}

/** The last day of a race: its start plus its days; '' without a start. */
const endOf = (date, days) => (date ? addDay(date, Math.max(1, Number(days) || 1) - 1) : '');

/** What is ready for a race of the app: route, packing list and the steps of the bike countdown. */
export function prepOf(trip, stored = {}, today = '', t = (x) => x, osm = []) {
  const route = stored.route ?? trip.route ?? null;
  const entries = Array.isArray(trip.entries) ? trip.entries : [];
  const steps = stepsOf(stored, t);
  return {
    route: route?.km ? Math.round(route.km) : null,
    gain: route?.gainM ? Math.round(route.gainM) : null,
    packed: entries.filter((e) => e.packed).length,
    total: entries.length,
    steps,
    sum: summary(steps, trip.startDate ?? '', today, sinceOf(trip.createdAt, localDay)),
    travel: travelOf(stored, trip, today),
    supply: supplyOf(route?.km ? Math.round(route.km) : 0, [...(Array.isArray(stored.pois) ? stored.pois : []), ...osm], supplyLimit(stored)),
  };
}

/**
 * The coming races of both lists, by day (races without a day last). `atlas` = the rows of the race list; `osm` = the
 * places from OpenStreetMap kept on this device, by trip id (they count for the supply check).
 * A row of the list that is already a race of the app is one item (kind 'app'); a row of a trip that is
 * not marked as a race yet stays a row of the list with `trip` set, so «Vorbereiten» only marks it.
 */
export function comingItems({ trips = [], races = {}, atlas = [], today = '', t = (x) => x, osm = {} } = {}) {
  const items = [];
  const used = new Set();
  for (const trip of raceTrips(trips, races, today).coming) {
    const stored = races[trip.id] ?? {};
    const row = atlas.find((r) => !used.has(keyOf(r)) && isKnown(r, [trip])) ?? null;
    if (row) used.add(keyOf(row));
    const prep = prepOf(trip, stored, today, t, osm[trip.id] ?? []);
    const mark = stored.atlas ?? {};
    items.push({
      key: trip.id,
      kind: 'app',
      name: trip.title,
      date: trip.startDate ?? '',
      days: Math.max(1, Number(trip.days) || 1),
      end: endOf(trip.startDate, trip.days),
      km: prep.route ?? row?.km ?? mark.km ?? null,
      hm: prep.gain ?? row?.hm ?? mark.hm ?? null,
      land: row?.land ?? mark.land ?? '',
      registered: !!(row?.registered ?? mark.registered),
      fav: !!row?.fav,
      row,
      trip,
      st: row ? statusOf(row, today) : null,
      prep,
      clash: [],
    });
  }
  for (const row of atlas) {
    if (!(row.registered || row.fav) || used.has(keyOf(row))) continue;
    const end = endOf(row.date, row.days);
    if (row.date && end < today) continue;
    items.push({
      key: keyOf(row),
      kind: 'list',
      name: row.name,
      date: row.date,
      days: row.days || 1,
      end,
      km: row.km,
      hm: row.hm,
      land: row.land,
      registered: !!row.registered,
      fav: !!row.fav,
      row,
      trip: trips.find((x) => !x.skipped && isKnown(row, [x])) ?? null,
      st: statusOf(row, today),
      prep: null,
      clash: [],
    });
  }
  return items.sort((a, b) => (a.date || '9999').localeCompare(b.date || '9999') || a.name.localeCompare(b.name));
}

/** The race on top: the next one of the app or one you are registered for, not over yet. */
export const heroOf = (items, today) => items.find((it) => (it.kind === 'app' || it.registered) && it.date && it.end >= today) ?? null;

/** Days from today to the start; negative once it began. */
export const daysToStart = (it, today) => (it.date ? diffDays(today, it.date) : null);

/** The line of a race for the clash check (two rest days behind it, like the year line of the race list). */
const lineOfItem = (it) => (it.date ? lineOf(it.row ?? { date: it.date, days: it.days, daysText: '' }) : null);
const touch = (a, b) => a.from <= b.restTo && b.from <= a.restTo;

/**
 * Which races do not fit together (the same rule as the year line, two rest days included). Sets `clash`
 * (the names of the others) on each item and returns the groups of neighbours that clash, in order:
 * [[item, item], …].
 */
export function clashGroups(items) {
  const lines = items.map(lineOfItem);
  items.forEach((it) => (it.clash = []));
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (lines[i] && lines[j] && touch(lines[i], lines[j])) {
        items[i].clash.push(items[j].name);
        items[j].clash.push(items[i].name);
      }
    }
  }
  const groups = [];
  let cur = null;
  items.forEach((it, i) => {
    if (!it.clash.length) {
      cur = null;
      return;
    }
    if (cur && cur.some((m) => m.clash.includes(it.name))) cur.push(it);
    else groups.push((cur = [it]));
  });
  return groups.filter((g) => g.length > 1);
}

/** The dates that wait, nearest first: { kind: 'stop' | 'shop' | 'step' | 'opens' | 'closes', d, n (days from today), item, text?, late, wecker }. */
export function eventsOf(items, today) {
  const out = [];
  for (const it of items) {
    if (it.kind === 'app' && it.date) {
      // the two steps of the bike countdown that come next (a step you ticked is no date any more)
      it.prep.steps
        .filter((s) => !s.done)
        .map((s) => ({ s, due: dueOf(it.date, s.weeks) }))
        .sort((a, b) => a.due.localeCompare(b.due))
        .slice(0, 2)
        .forEach(({ s, due }) => out.push({ kind: s.id === 'cd-freeze' ? 'stop' : s.id === 'cd-shop' ? 'shop' : 'step', d: due, item: it, text: s.text, late: due < today }));
    }
    if (it.row && !it.registered) {
      if (it.row.opens && it.row.opens >= today) out.push({ kind: 'opens', d: it.row.opens, item: it, wecker: !!it.row.wecker });
      if (it.row.closes && it.row.closes >= today) out.push({ kind: 'closes', d: it.row.closes, item: it });
    }
  }
  return out
    .map((e) => ({ ...e, n: diffDays(today, e.d) }))
    .sort((a, b) => a.d.localeCompare(b.d) || a.item.name.localeCompare(b.item.name));
}

/** The weeks before the start that the band of the bike countdown covers. */
export const BAND_WEEKS = 8;

/**
 * The band of the bike countdown of a race of the app: the steps as points on the line from 8 weeks before to
 * the start, with today. → { from, todayPos, steps: [{ id, text, weeks, due, pos, done }], next (the first step not done) } or null
 * (no steps, no start day) ; `started` is false while the band is still ahead.
 */
export function bandOf(it, today) {
  if (it.kind !== 'app' || !it.date || !it.prep.steps.length) return null;
  const total = BAND_WEEKS * 7;
  const from = addDay(it.date, -total);
  const pos = (d) => Math.max(0, Math.min(100, (diffDays(from, d) / total) * 100));
  const steps = it.prep.steps
    .map((s) => ({ id: s.id, text: s.text, weeks: s.weeks, done: s.done, due: dueOf(it.date, s.weeks) }))
    .sort((a, b) => a.due.localeCompare(b.due))
    .map((s) => ({ ...s, pos: pos(s.due) }));
  return { from, started: today >= from, todayPos: pos(today), steps, next: steps.find((s) => !s.done) ?? null };
}

/** What to do next with a race on top: 'prepare' (not a race of the app yet), 'route', 'pack' or 'race'. */
export function nextOf(it) {
  if (it.kind !== 'app') return 'prepare';
  if (!it.prep.route) return 'route';
  if (it.prep.total && it.prep.packed < it.prep.total) return 'pack';
  return 'race';
}

/** The chips above the timeline. */
export const FILTERS = ['all', 'reg', 'fav'];
/** «Mine» = a race of the app or one you are registered for (shown big); the rest are favourites (shown quieter). */
export const isMine = (it) => it.kind === 'app' || it.registered;
export const filterItems = (items, how) => (how === 'reg' ? items.filter(isMine) : how === 'fav' ? items.filter((it) => !isMine(it)) : items);

/** The numbers for the head: how many of mine, favourites, and clashes. */
export function countsOf(items, groups) {
  const mine = items.filter(isMine).length;
  return { reg: mine, fav: items.length - mine, clash: groups.length };
}
