/**
 * The words of the observations (sentence, chart labels, values), shared by the cards on the week review and
 * the detail page of one observation. Observation only: what was, never what is good.
 */
import { t, num, locale } from '../i18n.svelte.js';
import { dauer } from '../dauer.js';

const REF_MON = '2026-10-12';
export const wd = (i, weekday = 'short') => {
  const d = new Date(`${REF_MON}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + i);
  return d.toLocaleDateString(locale(), { timeZone: 'UTC', weekday });
};
export const hm = (min) => dauer(min);
/** minutes after midnight → 23:40 */
export const clock = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m) % 60).padStart(2, '0')}`;
const PART = { morning: 'In the last 12 weeks most of your rides started in the morning: {p} % of {n}.', midday: 'In the last 12 weeks most of your rides started around midday: {p} % of {n}.', afternoon: 'In the last 12 weeks most of your rides started in the afternoon: {p} % of {n}.', evening: 'In the last 12 weeks most of your rides started in the evening: {p} % of {n}.' };
export function sentence(o) {
  const v = o.vars ?? {};
  const a = num(v.a);
  const b = num(v.b);
  const sport = v.std ? t(v.sport) : v.sport; // a sport you named stays as you wrote it
  switch (o.key) {
    case 'week-hours-more': return t('This week {a} h on the move, {p} % more than your usual {b} h.', { a, b, p: v.p });
    case 'week-hours-less': return t('This week {a} h on the move, {p} % less than your usual {b} h.', { a, b, p: v.p });
    case 'week-km-more': return t('This week {a} km, {p} % more than your usual {b} km.', { a, b, p: v.p });
    case 'week-km-less': return t('This week {a} km, {p} % less than your usual {b} km.', { a, b, p: v.p });
    case 'week-days-more': return t('This week active on {a} days, usually on {b}.', { a, b });
    case 'week-days-less': return t('This week active on {a} days, usually on {b}.', { a, b });
    case 'sleep-min-more': return t('After a day on the bike you slept {d} min longer: {a} against {b} on the other nights.', { d: num(Math.round(v.diff)), a: hm(v.a), b: hm(v.b) });
    case 'sleep-min-less': return t('After a day on the bike you slept {d} min less: {a} against {b} on the other nights.', { d: num(Math.round(v.diff)), a: hm(v.a), b: hm(v.b) });
    case 'sleep-felt-more':
    case 'sleep-felt-less': return t('After a day on the bike you rated your sleep {a}, on the other nights {b} (1–10).', { a, b });
    case 'after-rhr-more':
    case 'after-rhr-less': return t('In the 1–3 days after a long tour your resting heart rate was {a}, on normal days {b} bpm ({n} long tours).', { a: num(Math.round(v.a)), b: num(Math.round(v.b)), n: v.n });
    case 'after-sleep-more':
    case 'after-sleep-less': return t('In the 1–3 days after a long tour you slept {a}, on normal days {b} ({n} long tours).', { a: hm(v.a), b: hm(v.b), n: v.n });
    case 'after-mood-more':
    case 'after-mood-less': return t('In the 1–3 days after a long tour your mood was {a}, on normal days {b} (1–10, {n} long tours).', { a, b, n: v.n });
    case 'time-day': return t('In the last 12 weeks you rode most on {day}: {p} % of {n} rides.', { day: wd(v.i, 'long'), p: v.p, n: v.n });
    case 'time-part': return t(PART[v.part] ?? PART.morning, { p: v.p, n: v.n });
    case 'streak-run': return t('{n} active days in a row.', { n: v.n });
    case 'streak-gap': return t('{n} days in a row without activity; usually you are active on {u} days a week.', { n: v.n, u: num(v.u) });
    case 'mind-more':
    case 'mind-less': return t('On days with meditation your mood was {a}, without {b} (1–10).', { a, b });
    case 'lastyear-hours-more': return t('This week {a} h on the move, {p} % more than in the same week a year ago ({b} h).', { a, b, p: v.p });
    case 'lastyear-hours-less': return t('This week {a} h on the move, {p} % less than in the same week a year ago ({b} h).', { a, b, p: v.p });
    case 'lastyear-km-more': return t('This week {a} km, {p} % more than in the same week a year ago ({b} km).', { a, b, p: v.p });
    case 'lastyear-km-less': return t('This week {a} km, {p} % less than in the same week a year ago ({b} km).', { a, b, p: v.p });
    case 'balance-fewer': return t('Sports this week: {a}, fewer than in the four weeks before ({b} on average).', { a, b });
    case 'balance-more': return t('Sports this week: {a}, more than in the four weeks before ({b} on average).', { a, b });
    case 'double-since': return t('This week two sports on one day, the first time for {n} weeks.', { n: v.since });
    case 'double-never': return t('This week two sports on one day: that has not happened in your data before.');
    case 'rhythm-pair': return t('This week two hard days in a row. In the last 12 weeks a day off followed {p} % of your {n} hard days.', { p: v.p, n: v.n });
    case 'rhythm-rest': return t('After a hard day a day off followed {p} % of the time in the last 12 weeks ({n} hard days).', { p: v.p, n: v.n });
    case 'friends-more':
    case 'friends-less': return t('On days with friends your mood was {a}, on other days {b} (1–10).', { a, b });
    case 'body-rhr-more':
    case 'body-rhr-less': return t('Your resting heart rate this week was {a} bpm, usually {b} (the same days of the four weeks before).', { a, b });
    case 'body-hrv-more':
    case 'body-hrv-less': return t('Your HRV this week was {a} ms, usually {b} (the same days of the four weeks before).', { a, b });
    case 'body-steps-more':
    case 'body-steps-less': return t('You took {a} steps a day this week, usually {b} (the same days of the four weeks before).', { a: num(Math.round(v.a)), b: num(Math.round(v.b)) });
    case 'weather-dry':
    case 'weather-wet': return t('On dry days you were active on {a} % of the days, on rainy days on {b} % (12 weeks).', { a, b });
    case 'often-since': return t('This week {n} times {sport}, as often as not for {since} weeks.', { n: num(v.n), sport, since: num(v.since) });
    case 'often-never': return t('This week {n} times {sport}, as often as never before in your data.', { n: num(v.n), sport });
    case 'record-long': return t('Your longest ride for {since} weeks: {a} km.', { a, since: num(v.since) });
    case 'record-long-never': return t('Your longest ride so far: {a} km.', { a });
    case 'record-climb': return t('The most climbing in one ride for {since} weeks: {a} m.', { a, since: num(v.since) });
    case 'record-climb-never': return t('The most climbing in one ride so far: {a} m.', { a });
    case 'effect-sleep-more': return t('On the morning after a day with «{sport}» you had slept {d} min longer: {a} against {b} on other mornings.', { sport, d: num(Math.round(v.diff)), a: hm(v.a), b: hm(v.b) });
    case 'effect-sleep-less': return t('On the morning after a day with «{sport}» you had slept {d} min less: {a} against {b} on other mornings.', { sport, d: num(Math.round(v.diff)), a: hm(v.a), b: hm(v.b) });
    case 'effect-hrv-more':
    case 'effect-hrv-less': return t('On the morning after a day with «{sport}» your HRV was {a} ms, on other mornings {b} ms.', { sport, a: num(Math.round(v.a)), b: num(Math.round(v.b)) });
    case 'rest-more': return t('In the nights before training days you slept {d} min longer than before rest days: {a} against {b}.', { d: num(Math.round(v.diff)), a: hm(v.a), b: hm(v.b) });
    case 'rest-less': return t('In the nights before training days you slept {d} min less than before rest days: {a} against {b}.', { d: num(Math.round(v.diff)), a: hm(v.a), b: hm(v.b) });
    case 'bed-earlier': return t('After training days you went to bed {d} min earlier than after rest days: {a} against {b}.', { d: num(Math.round(v.diff)), a: clock(v.a), b: clock(v.b) });
    case 'bed-later': return t('After training days you went to bed {d} min later than after rest days: {a} against {b}.', { d: num(Math.round(v.diff)), a: clock(v.a), b: clock(v.b) });
    default: return '';
  }
}
export const label = (l) => (l?.day != null ? wd(l.day) : l?.kw != null ? t('Wk {n}', { n: l.kw }) : l?.en ? t(l.en, l.vars?.std ? { ...l.vars, sport: t(l.vars.sport) } : l.vars) : '');
export function value(v, unit) {
  if (v == null) return '–';
  if (unit === 'min') return hm(v);
  if (unit === 'clock') return clock(v);
  if (unit === 'hours') return `${num(v)} h`;
  if (unit === 'km') return `${num(v)} km`;
  if (unit === 'bpm') return `${num(Math.round(v))}`;
  if (unit === 'ms') return `${num(Math.round(v))} ms`;
  if (unit === 'steps') return num(Math.round(v));
  if (unit === 'pct') return `${num(v)} %`;
  if (unit === 'minutes') return v > 1 ? `${num(v)} min` : v ? '✓' : '–';
  return num(v);
}
export const chartText = (c) => (c.type === 'two' ? [c.a, c.b] : c.bars).map((x) => `${label(x.l)}: ${value(x.v, c.unit)}`).join(', ');

