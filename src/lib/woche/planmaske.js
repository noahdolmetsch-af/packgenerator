/**
 * «Woche planen einfacher» (Noah «1-6a» 07.12.2026, `docs/decisions/woche-planen-einfach.md`): the logic of the one mask of `pages/WochePlanen.svelte`,
 * kept out of the page (the page draws, this decides; a card that draws a list and deletes its rows stays out of the .svelte file, tests/itemplaces.test.js).
 *
 *  START           the three starts of the week: «Wie meistens» (your ticks of the last four weeks), «Wie letzte Woche» (copy), «Leer»
 *  proposalOf      one proposal in the common shape, from «Wie meistens» (`training/wiemeistens.js`) or from last week's plan (`training.js` copyWeek)
 *  sessionOfProposal  the session the proposal becomes in the training plan (an own sport keeps its activity: Aktiv ticks it by its entries)
 *  spreadDays      to-dos and bike service without a day: a day with room, at most PER_DAY of them on one day, nothing lands by itself (a tap takes it)
 *  leaveOut        a session leaves the plan with Undo («Zuletzt gelöscht», Noah 23.11.2026 «1a»)
 */
import { cleanSession } from '../training.js';
import { sessionOf } from '../training/einplanen.js';
import { deleteWithUndo } from '../ui/ask.js';
import { PLAN_KEY as TRAIN_KEY, prunePlan } from '../training.js';

export const START = ['usual', 'last', 'empty'];
/** At most this many to-dos and bike jobs are put on one day by the app. */
export const PER_DAY = 2;
/** A proposal with no minutes (a mind activity ticked without a length) is written with this many, changeable in the window. */
export const FALLBACK_MINS = 15;

/** A proposal in the common shape { key, src, actId?, name, day, time, mins, weeks?, session? }. `tag`: a hard or an easy unit of «Der Wochenplan lernt mit» (`erholung/tage.js`). */
export const proposalOf = (src, p) =>
  src === 'usual'
    ? { key: `u|${p.actId}|${p.day}`, src, actId: p.actId, name: p.name, day: p.day, time: p.time || '', mins: p.mins || FALLBACK_MINS, weeks: p.weeks }
    : src === 'tag'
      ? { key: p.key, src, kind: p.kind, name: p.name, day: p.day, time: '', mins: p.mins, zone: p.zone, why: p.why }
      : { key: `l|${p.day}|${p.kind}|${p.mins}`, src, name: p.name || '', kind: p.kind, day: p.day, time: p.time || '', mins: p.mins, session: p };

/** The session to write into the training plan for a proposal taken as it is or changed in the window ({ day, time, mins } override). */
export function sessionOfProposal(p, { day = p.day, time = p.time, mins = p.mins } = {}) {
  if (p.src === 'usual') return sessionOf({ actId: p.actId, name: p.name, mins, day, time });
  if (p.src === 'tag') return cleanSession({ id: '', day, kind: 'bike', name: p.name, mins, zone: p.zone, ...(time ? { time } : {}) });
  return cleanSession({ ...p.session, id: '', day, mins, ...(time ? { time } : {}) });
}

/**
 * Days for suggestions that have none yet (to-dos, bike service): [{ ref, day? }] → { [ref]: day }. A suggestion keeps its own day while that day has room,
 * else the next day with room (then the earlier ones); a day you chose by hand (`moved`) is kept. `load`: how many such things each day holds already.
 * Past days are never chosen. With every day full the proposed day is kept (the person decides).
 */
export function spreadDays(list, { week7, today, load = {}, moved = {} }) {
  const used = { ...load };
  const open = week7.filter((d) => d >= today);
  const out = {};
  for (const s of list) {
    if (moved[s.ref]) {
      out[s.ref] = moved[s.ref];
      used[moved[s.ref]] = (used[moved[s.ref]] ?? 0) + 1;
      continue;
    }
    const start = s.day && s.day >= today && week7.includes(s.day) ? s.day : (open[0] ?? week7[0]);
    const order = [...open.filter((d) => d >= start), ...open.filter((d) => d < start)];
    const pick = order.find((d) => (used[d] ?? 0) < PER_DAY) ?? start;
    out[s.ref] = pick;
    used[pick] = (used[pick] ?? 0) + 1;
  }
  return out;
}

/** A session leaves the training plan; «Rückgängig» and «Zuletzt gelöscht» bring it back. name: its shown name; text: the sentence of the undo bar. */
export function leaveOut({ before, s, name, text, save }) {
  return deleteWithUndo({
    run: () => save(before.filter((x) => x.id !== s.id)),
    undo: () => save(before),
    text,
    name,
    item: { store: TRAIN_KEY, path: 'sessions', row: s, kind: 'week' },
  });
}

/** The training plan as it is saved: sessions pruned to what the plan keeps (120 days). */
export const planValue = (list, today) => ({ sessions: prunePlan(list, today) });
