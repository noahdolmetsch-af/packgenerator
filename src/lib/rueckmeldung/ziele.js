/**
 * «Fast geschafft» and «Ziel erreicht» as candidates of the one place (rang.js), read from «Ziele im Blick» (Noah «3a» 07.12.2026, «App reagiert auf jeden Haken»,
 * Schritt 2). The numbers are NOT calculated here: the items come from `ziele/quellen.js` (`itemsOf`), the same ones the page and the card on Heute show, so a
 * goal never says two different things (rule «Neue Zahl nur an der gemeinsamen Stelle»). Pure: no database, no clock; the texts are in words.js and here.
 *
 * Only for an activity of today («this one brought you near»), only as a hint, never an order. «Draussen» is left out: its line «Für heute» already says
 * what is missing («Jede Sache nur einmal», Noah 07.12.2026).
 */
import { t, num } from '../i18n.svelte.js';
import { amount, titleOf } from '../ziele/words.js';
import { weekReached } from '../kurs.js';

/** The sources that can be «almost there»: the hours of the week, the goals of a sport for the week, the own challenges and the year goals. */
export const FAST_SOURCES = ['weekHours', 'weekGoals', 'challenges', 'year'];
/** From this share of the goal on (and below the whole), a goal is «almost there»; a year goal only very near the end, or it would say it all December long. */
export const FAST_FROM = { weekHours: 0.8, weekGoals: 0.8, challenges: 0.8, year: 0.95 };

const whole = (n) => Math.max(0, Math.round(Number(n) || 0));

/** The goal that is nearest to done (but not done): an item of «Ziele im Blick» or null. */
export function nearest(items = []) {
  let best = null;
  for (const i of items) {
    if (!FAST_SOURCES.includes(i.source) || i.state === 'done' || !(i.of > 0)) continue;
    if (!(i.fill >= FAST_FROM[i.source] && i.fill < 1) || !(i.of - i.have > 0)) continue;
    if (!best || i.fill > best.fill) best = i;
  }
  return best;
}

/**
 * The candidates for the activity of a row: row { day, movingS }, items of «Ziele im Blick», today, acts (names of the sports).
 * → [{ kind: 'wochenziel' | 'fast', text, href?, label? }]
 */
export function kandidatenAusZielen({ row, items = [], today, acts = [] } = {}) {
  if (!row || row.day !== today || !items.length) return [];
  const out = [];
  const week = items.find((i) => i.id === 'weekhours');
  if (week && week.state === 'done' && weekReached({ mins: week.have, goalMins: week.of, justMins: Math.round((Number(row.movingS) || 0) / 60) })) {
    out.push({ kind: 'wochenziel', text: t('With this you reached the {h} h of the week.', { h: num(Math.round((week.of / 60) * 10) / 10) }), href: '#/flow/training', label: t('Set the next goal') });
  }
  const near = nearest(items);
  if (near) {
    const left = amount(near.unit, whole(near.of - near.have));
    out.push({ kind: 'fast', text: t('Almost there: {title}, {left} to go.|fast', { title: titleOf(near, acts), left }), href: near.href || '#/flow/ziele', label: t('All goals') });
  }
  return out;
}
