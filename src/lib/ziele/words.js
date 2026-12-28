/**
 * «Ziele im Blick»: the words of the overview. The model (modell.js, quellen.js) carries kinds and numbers, this file turns them into
 * short sentences in the current language. Calm and plain: never red, never «missed», an offer is a sentence with a place to go.
 * The texts are written out in the t() calls so that tests/de-luecken.test.js finds them.
 */
import { t, tn, num } from '../i18n.svelte.js';
import { dauer } from '../dauer.js';
import { actName } from '../flow/ui.svelte.js';
import { msName } from '../flow/hobby/words.js';
import { weekdayLong } from '../flow/auswertung/words.js';
import { shareLine } from '../woche/words.js';


/** An amount with its unit: «45 min», «1:30 h», «120 km», «3». */
export function amount(unit, n) {
  const v = Math.round(Number(n) || 0);
  if (unit === 'km') return `${num(v)} km`;
  if (unit === 'm') return `${num(v)} m`;
  if (unit === 'times') return `${num(v)}×`;
  if (unit === 'min') return v >= 60 ? t('{n} h|ziele', { n: dauer(v) }) : t('{n} min|ziele', { n: v });
  return num(v);
}

const HORIZON_TITLE = {
  today: () => t('Today|ziele'),
  week: () => t('This week|ziele'),
  until: () => t('Until the day|ziele'),
  year: () => t('This year|ziele'),
  almost: () => t('Almost there|ziele'),
  side: () => t('On the side|ziele'),
};
export const horizonTitle = (h) => (HORIZON_TITLE[h] ?? (() => ''))();

/** The name of a goal: the app's word, the name you typed, or the name of the activity. */
export function titleOf(i, acts = []) {
  const x = i.title ?? {};
  if (x.text) return x.text;
  if (x.act) return x.week ? t('{name} · goal of the week|ziele', { name: actName(x.act) }) : actName(x.act);
  if (x.ms) {
    const a = x.actId ? acts.find((q) => q.id === x.actId) : null;
    return a ? `${actName(a)} · ${msName(x.ms)}` : msName(x.ms);
  }
  switch (x.kind) {
    case 'outdoor':
      return t('Outdoors');
    case 'weekHours':
      return t('Hours of the week|ziele');
    case 'plan':
      return t('My training plan');
    case 'bikeKm':
      return t('{name} · goal of the week|ziele', { name: t('Bike km') }); // the year goal below is «Bike km» too: the frame tells them apart (B5)
    case 'year.km':
      return t('Bike km');
    case 'year.hm':
      return t('Metres climbed');
    case 'year.azm':
      return t('Active zone minutes');
    case 'gemeinden':
      return t('Municipalities|ziele');
    default:
      return t('Activity');
  }
}

/** The quiet line under a goal. */
export function lineOf(i) {
  const L = i.line;
  if (!L) return '';
  const v = L.vars ?? {};
  switch (L.kind) {
    case 'day':
      return i.state === 'done'
        ? t('Reached today · day {dayNo} of {total}|ziele', { dayNo: v.dayNo, total: v.total })
        : t('{left} to go today · day {dayNo} of {total}|ziele', { left: amount(i.unit, v.left), dayNo: v.dayNo, total: v.total });
    case 'weekHours':
      return i.state === 'done' ? t('The goal of the week is reached.|ziele') : t('{missing} to go until Sunday, the plan holds {planLeft}.|ziele', { missing: amount('min', v.missing), planLeft: amount('min', v.planLeft) });
    case 'plan':
      return shareLine(v.share);
    case 'weekGoal':
      return i.state === 'done' ? t('Reached this week|ziele') : v.days <= 1 ? t('{left} to go today|ziele', { left: amount(i.unit, v.left) }) : t('{left} to go until Sunday|ziele', { left: amount(i.unit, v.left) });
    case 'year': {
      if (i.state === 'done') return t('Year goal reached|ziele');
      const known = v.partial ? ` · ${t('so far known|ziele')}` : '';
      if (i.state === 'plain') return `${t('{left} to go|ziele', { left: amount(i.unit, v.left) })}${known}`;
      return `${v.ahead >= 0 ? t('{n} ahead of the plan|ziele', { n: amount(i.unit, v.ahead) }) : t('{n} behind the plan|ziele', { n: amount(i.unit, -v.ahead) })}${known}`;
    }
    case 'actOpen':
      return t('Open today|ziele');
    case 'actOk':
      return t('On track|ziele');
    case 'actLeft':
      return v.days === 7 ? t('{n}× still to go this week|ziele', { n: v.n }) : tn(v.days, '{n}× still to go today|ziele', '{n}× still to go in {days} days|ziele', { n: v.n, days: v.days });
    case 'weg': {
      const parts = [];
      if (v.days != null && v.days >= 0) parts.push(tn(v.days, 'in {n} day', 'in {n} days'));
      parts.push(v.late > 0 ? tn(v.late, '{n} step is due|ziele', '{n} steps are due|ziele') : v.next ? t('Next step: {step}|ziele', { step: v.next }) : t('On course|ziele'));
      return parts.join(' · ');
    }
    case 'race': {
      const parts = [v.days === 0 ? t('today|ziele') : tn(v.days, 'in {n} day', 'in {n} days')];
      if (v.of > 0) parts.push(t('{done} of {of} steps ready|ziele', { done: v.done, of: v.of }));
      return parts.join(' · ');
    }
    case 'star':
      return t('{left} to go for star {star}|ziele', { left: amount(i.unit === 'km' || i.unit === 'm' || i.unit === 'min' ? i.unit : 'count', v.left), star: v.star });
    case 'gemeinden':
      return t('{pct} % of all municipalities · {left} to go|ziele', { pct: v.pct, left: num(v.left) });
    default:
      return '';
  }
}

/** The sentence of an offer to step on the gas, and the label of its button. */
export function gasText(i) {
  const G = i.gas;
  if (!G) return '';
  const v = G.vars ?? {};
  switch (G.kind) {
    case 'outdoor':
      return t('{left} outside are still open today. A walk is often enough.|ziele', { left: amount('min', v.left) });
    case 'challenge':
      return t('«{name}» still wants {left} today.|ziele', { name: v.name, left: amount(i.unit, v.left) });
    case 'weekHours':
      return t('The plan holds {gap} too little. One easy session helps.|ziele', { gap: amount('min', v.gap) });
    case 'plan':
      return t('The plan held {missing} more until today. Catch one unit up?|ziele', { missing: amount('min', v.missing) });
    case 'weekGoal':
      return t('{left} are missing this week.|ziele', { left: amount(v.unit, v.left) });
    case 'year':
      return t('{n} behind the plan of the year.|ziele', { n: amount(v.unit, v.ahead) });
    case 'actLeft':
      return v.days === 7 ? t('{n}× still to go this week.|ziele', { n: v.n }) : tn(v.days, '{n}× still to go today.|ziele', '{n}× still to go in {days} days.|ziele', { n: v.n, days: v.days });
    case 'weg':
      return v.late > 0 ? tn(v.late, '{n} step is due: «{next}».|ziele', '{n} steps are due, the first: «{next}».|ziele', { next: v.next }) : t('The time until the start is getting short.|ziele');
    case 'race':
      return tn(v.late, '{n} step before «{name}» is due.|ziele', '{n} steps before «{name}» are due.|ziele', { name: v.name });
    default:
      return '';
  }
}

/** The sentence of the headline: «4 of 6 goals are on course». */
export function headlineText(h) {
  if (!h) return '';
  return h.behind === 0 ? (h.m === 1 ? t('Your goal is on course.|ziele') : t('All {m} goals are on course.|ziele', { m: h.m })) : t('{n} of {m} goals are on course.|ziele', { n: h.n, m: h.m });
}

/**
 * The sentence of the form of the day as the head of «Ziele im Blick» shows it. On a rest day the line «Resting counts today. No offers.»
 * says the same, so the rest sentence is left out then (Widersprüche-Jagd Runde 5: «Heute zählt Erholen. Heute zählt Erholen. Keine Vorschläge.»).
 */
export function formSentence(level, gas) {
  return gas?.rest ? '' : levelText(level);
}

/** The sentence from the form of the day: «Today suits: easy». */
export function levelText(level) {
  if (level === 'rest') return t('Today, resting counts.|ziele');
  if (level === 'easy') return t('Today suits: easy.|ziele');
  if (level === 'normal') return t('Today suits: normal.|ziele');
  if (level === 'hard') return t('Today suits: a hard one.|ziele');
  return '';
}

/**
 * «8 more on track»: the closed line of a section. It says how many goals of the headline sit behind it, so the headline («22 of 32») adds up with
 * what is on the page (Gesamtklicktest B5, 07.12.2026). The goals that need something stand above it and are not counted again.
 */
export function calmText({ ok }) {
  return tn(ok, '{n} more goal on track|ziele', '{n} more on track|ziele');
}

export const stateWord = (s) => (s === 'done' ? t('Done') : s === 'behind' ? t('A little behind') : s === 'ok' ? t('On course') : '');

/** «Going on like this»: the sentence under the chart (never a verdict). */
export function forecastText(f, unit = 'count') {
  if (!f) return '';
  return f.kind === 'days'
    ? t('Going on like this you reach {projected} of {target} days.|ziele', { projected: num(Math.round(f.projected)), target: num(f.target) })
    : t('Going on like this you reach {projected} of {target} by the end of the year.|ziele', { projected: amount(unit, f.projected), target: amount(unit, f.target) });
}

/** How far the pace reaches, in a calm word. */
export function reachText(reach) {
  if (reach === 'sure') return t('That is enough for your goal.|ziele');
  if (reach === 'close') return t('That is close to your goal.|ziele');
  if (reach === 'far') return t('Your goal asks for a little more than this pace.|ziele');
  return '';
}

/** The offer «Is the goal realistic?»: a question to look at, with the way to the goal. */
export const realisticText = (projectedText) => t('Is the goal realistic? At this pace you reach {projected}. Look at the goal again if you like; it stays as it is until you change it.|ziele', { projected: projectedText });

/** The word of a day of a challenge (for screen readers and the legend). */
export function dayWord(s) {
  if (s === 'ok') return t('Reached|ziele');
  if (s === 'today') return t('Today|ziele');
  if (s === 'miss') return t('Not reached|ziele');
  return t('To come|ziele');
}

/** The offer after a goal is passed: a higher one, only as an offer. */
export const raiseText = () => t('You have passed this goal. Want a new, higher one?|ziele');

/** A pattern as one calm sentence (observation only, no rating). */
export function musterText(m, acts = []) {
  const v = m.vars ?? {};
  if (m.kind === 'weekday') return t('Most of your ticks fall on {day}: {n} of {total} in the last {weeks} weeks.|ziele', { day: weekdayLong(v.dow), n: v.n, total: v.total, weeks: v.weeks });
  if (m.kind === 'streak') return tn(v.best, 'Your longest streak in «{name}»: {n} day.|ziele', 'Your longest streak in «{name}»: {n} days.|ziele', { name: titleOf(v.item, acts) });
  if (m.kind === 'weeks') return t('The hours of the week were reached in {n} of the last {of} weeks.|ziele', { n: v.n, of: v.of });
  return '';
}

/** «Where does the number come from?»: what a pattern counts, in one sentence. */
export function musterQuelle(m, acts = []) {
  const s = m.source ?? {};
  if (s.kind === 'ticks') return t('Counted from your ticks of the last {weeks} weeks ({n} ticks). Nothing else is counted.|ziele', { weeks: s.weeks, n: s.n });
  if (s.kind === 'days') return t('Counted from the days of «{name}»: a day counts when its goal was reached.|ziele', { name: titleOf(s.item, acts) });
  if (s.kind === 'weeks') return t('Counted from the finished weeks of your plan: a week counts when its hours reach the goal of the week.|ziele', {});
  return '';
}
