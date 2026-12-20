/**
 * «Der Tourtag» on Heute (Noah 19.12.2026 «1-5a», Frage 4): on the day of a ski tour the tour stands at the top of Heute with the person's own
 * times, the danger level they entered, the backpack and one button for the next step (start check, then on the way, then after the tour).
 * Pure functions; only the person's own entries, the app never judges a slope or a day.
 */
import { isSki, checkGroups, checkCount, START_CHECKS, turnTime } from '../ski.js';
import { dangerShort, dangerOf } from '../skiplan.js';

/** The ski tour of today: on its day, not skipped, not ended. The one that comes first by start time if there are two. */
export function skiTourToday(trips, today) {
  const list = (trips ?? []).filter((x) => isSki(x) && !x.skipped && !x.finished && x.status !== 'done' && x.startDate === today);
  const at = (x) => turnTime(x.ski?.plan?.leaveAt) || turnTime(x.ski?.plan?.ascentAt) || '99:99';
  return list.sort((a, b) => at(a).localeCompare(at(b)))[0] ?? null;
}

/** How many of the five checks at the car park are ticked. */
export function startDone(trip) {
  const ids = new Set(START_CHECKS.map((c) => c.id));
  return (trip?.ready ?? []).filter((r) => ids.has(r.id) && r.done).length;
}

/**
 * The rows of the card: [{ key, name, value }] with name an English key for t(); only what is there, in the order of the morning.
 * items: the person's items (for the backpack count).
 */
export function tourtagRows(trip, items) {
  const ski = trip?.ski ?? {};
  const plan = ski.plan ?? {};
  const rows = [];
  for (const [key, name, v] of [
    ['leaveAt', 'Leave (train or car)', plan.leaveAt],
    ['ascentAt', 'Start of the ascent', plan.ascentAt],
    ['turnAt', 'Your turnaround', ski.turnAt],
    ['trainAt', 'Last train back', ski.trainAt],
  ]) {
    const time = turnTime(v);
    if (time) rows.push({ key, name, value: time });
  }
  const d = dangerOf(plan.level);
  rows.push({ key: 'danger', name: 'Avalanche danger (your entry)', value: d ? dangerShort(plan) : '', level: d?.level ?? null, dangerName: d?.name ?? '' });
  const c = checkCount(checkGroups(trip, items));
  if (c.total) rows.push({ key: 'pack', name: 'Backpack|tourtag', packed: c.packed, total: c.total });
  return rows;
}

/** The one next step: { key, href, label } (label: English key for t()). */
export function tourtagStep(trip) {
  if (trip?.ski?.startedAt) return { key: 'way', href: '#/ski', label: 'On the way' };
  return { key: 'start', href: `#/ski/start/${trip.id}`, label: 'Start check at the car park' };
}
