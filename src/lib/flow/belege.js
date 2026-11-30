/**
 * «Woher kommt die Zahl?» (Noah 29.11.2026, Punkt 3 des Pakets «Haken-Verlauf», nach dem Fehler «Gym: 10 Tage her», der nicht stimmte): behind every
 * sentence of the card «Dein Tag und deine Woche» stand the ticks it was made from, in a window, with date, time, what was logged and
 * where it came from. Pure rules, no page, no database. The lines are the same as in the list (flow/hakenliste.js). The window is BelegeSheet.svelte.
 * A sentence that counts the units (day, week, mix, rhythm, year) shows the units it counted (ticks and Strava sessions); «Rests longest» shows
 * the ticks of the activity, with every activity of the same name taken as one (satz.js sameActs).
 */
import { addDays, daysBetween, normAct } from '../flow.js';
import { mondayOf } from './hakenverlauf.js';
import { listOf, timeOf } from './hakenliste.js';
import { sameActs } from './satz.js';
import { WINDOW, MIX_DAYS, WEEKS } from './tagwoche.js';

/** How many lines a group shows at most (the rest is only counted). */
export const CAP = 40;
const QUELLE = { strava: 'strava', timer: 'timer', plan: 'plan', weg: 'commute', tp: 'tp', fitbit: 'fitbit', hand: 'hand' };

/** The lines of some shared units (einheiten.js), newest first; the device comes from the tick of the same id. */
export function itemsOfUnits(units = [], { acts = [], log = [] } = {}) {
  const by = new Map(acts.map((a) => [a.id, normAct(a)]));
  const ticks = new Map(log.map((e) => [e.id, e]));
  return units
    .map((u) => {
      const e = ticks.get(u.id);
      return {
        id: u.id,
        day: u.day,
        time: timeOf({ day: u.day, at: u.at }),
        actId: u.actId ?? null,
        act: u.actId ? (by.get(u.actId) ?? null) : null,
        name: u.name ? String(u.name) : '',
        n: Number(e?.n) > 0 ? Number(e.n) : 1,
        min: u.minQuelle === 'gemessen' && u.min ? Math.round(u.min) : null,
        sub: e?.sub ? String(e.sub) : '',
        fbType: e?.fbType ? String(e.fbType) : '',
        source: QUELLE[u.quelle] ?? 'hand',
        dev: e?.dev === 'phone' || e?.dev === 'computer' ? e.dev : '',
        auto: !!e?.auto,
        at: u.at ?? '',
      };
    })
    .sort((x, y) => y.day.localeCompare(x.day) || y.at.localeCompare(x.at) || x.id.localeCompare(y.id));
}

const group = (key, from, to, all, extra = {}) => ({ key, from, to, items: all.slice(0, CAP), more: Math.max(0, all.length - CAP), n: all.length, ...extra });

/**
 * What stands behind a sentence of the card. key: 'day' | 'week' | 'mix' | 'free' | 'rhythm' | 'year' | 'pause'.
 * ctx: { when: 'today' | 'yesterday' } for the day, { act } for «Rests longest».
 * → { groups: [{ key, from, to, items, more, n, ... }], freeDays?: [day] } (days without movement, for 'free')
 */
export function belegeOf(key, { units = [], log = [], acts = [], today, ctx = {} } = {}) {
  const U = (from, to) => itemsOfUnits(units.filter((u) => u.day >= from && u.day <= to), { acts, log });
  if (key === 'day') {
    const day = ctx.when === 'yesterday' ? addDays(today, -1) : today;
    return { groups: [group('day', day, day, U(day, day))] };
  }
  if (key === 'week') {
    const monday = mondayOf(today);
    const span = daysBetween(monday, today);
    const groups = [group('week', monday, today, U(monday, today))];
    for (let w = 1; w <= WEEKS; w++) {
      const from = addDays(monday, -7 * w);
      groups.push(group('weekBefore', from, addDays(from, span), U(from, addDays(from, span))));
    }
    return { groups };
  }
  if (key === 'mix') {
    const from = addDays(today, -(MIX_DAYS - 1));
    return { groups: [group('mix', from, today, U(from, today))] };
  }
  if (key === 'free') {
    const from = addDays(today, -7);
    const to = addDays(today, -1);
    const on = new Set(units.filter((u) => u.day >= from && u.day <= to).map((u) => u.day));
    const freeDays = [];
    for (let d = from; d <= to; d = addDays(d, 1)) if (!on.has(d)) freeDays.push(d);
    return { groups: [group('free', from, to, U(from, to))], freeDays };
  }
  if (key === 'rhythm') {
    const from = addDays(today, -(WINDOW - 1));
    return { groups: [group('rhythm', from, today, U(from, today))] };
  }
  if (key === 'year') {
    const y = Number(today.slice(0, 4));
    const m = today.slice(5, 7);
    const dd = today.slice(8, 10);
    return { groups: [group('year', `${y}-${m}-01`, today, U(`${y}-${m}-01`, today)), group('yearBefore', `${y - 1}-${m}-01`, `${y - 1}-${m}-${dd}`, U(`${y - 1}-${m}-01`, `${y - 1}-${m}-${dd}`))] };
  }
  if (key === 'pause' && ctx.act) {
    const ids = new Set(sameActs(ctx.act, acts.map(normAct)));
    const all = listOf({ log, acts, to: today }).flatMap((d) => d.items).filter((i) => ids.has(i.actId));
    const days = [...new Set(all.map((i) => i.day))];
    return { groups: [{ ...group('pause', all.at(-1)?.day ?? today, today, all.slice(0, 8)), more: Math.max(0, all.length - 8), n: all.length, lastDay: days[0] ?? null }] };
  }
  return { groups: [] };
}
