/** «Woche planen»: the words of an entry or a suggestion (the same in the week, the planning and on Heute). */
import { t, tn, locale } from '../i18n.svelte.js';
import { KIND_NAMES as TRAIN_KINDS, isoWeek } from '../training.js';
import { awayName } from '../woche/away.js';
import { planShare } from '../training/wochenzahlen.js';
import { statParts } from '../ui/stat.js';
import { HOLIDAY_NAMES, SEASON_TITLES } from './kalender.js';

const TOUR_TITLES = { pack: 'Packing list: {trip}', wx: 'Check the weather: {trip}', bike: 'Bike check: {trip}' };

const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, '0')}` : ''}` : t('{n} min', { n: m }));
export const hours = dur;

/** The title of an entry (a training session without a name gets its kind). */
export const titleOf = (e) =>
  e.title ||
  (e.tour ? t(TOUR_TITLES[e.tour.what], { trip: e.tour.trip || t('Trip|week') }) : '') ||
  (e.season ? t(SEASON_TITLES[e.season]) : '') ||
  (e.sessionKind ? t(TRAIN_KINDS[e.sessionKind] ?? 'Other|kind') : e.kind === 'away' ? t('Holidays|away') : '');

/** The small line under an entry. */
export function subOf(e, { quiet = false } = {}) {
  const s = e.sub;
  if (!s) return e.done ? t('done|week') : '';
  // «Woche»: the words «done in Aktiv» stand once under the days (Noah «3a» 07.12.2026), so an entry keeps only its minutes
  if (s.aktiv && quiet) return s.mins ? dur(s.mins) : '';
  if (s.aktiv) return s.mins ? `${dur(s.mins)} · ${t('done in Aktiv')}` : t('done in Aktiv');
  // «Vorschläge in den Wochenplan übernehmen» (Noah 06.12.2026 «5»): an activity of Aktiv that is due by your own rhythm
  if (s.due) return [t('{n} days since the last tick, usually every {k} days', { n: s.due.since, k: s.due.every }), s.mins ? dur(s.mins) : ''].filter(Boolean).join(' · ');
  if (s.mins) return `${dur(s.mins)}${e.done ? ` · ${t('done|week')}` : ''}`;
  if (s.src === 'spielerplus') return [t('Spielerplus'), s.name, t('Sign up ›')].filter(Boolean).join(' · ');
  if (s.src) return s.src === 'google' ? t('Google Calendar') : s.src === 'google-tasks' ? t('Google Tasks') : t('Calendar');
  if (s.away) return awayName(s.away, t);
  if (s.trip) return s.of > 1 ? t('Trip · day {n} of {m}', { n: s.trip, m: s.of }) : t('Trip|week');
  // Gesamttest 20.10.2026 B6: the bike is in the title already (the same job on two bikes)
  if (s.bike && s.named) return s.before ? t('before the holidays') : '';
  if (s.bike) return s.before ? t('{bike} · before the holidays', { bike: s.bike }) : s.bike;
  if (s.paused) return t('Paused: holidays');
  if (s.wet) return t('rain on {day}, dry here', { day: dayName(s.wet) });
  if (h.key === 'over') {
    const base = t('{over} more than the {goal} of your weekly plan. It is fine to move or leave out a unit.', { over: hours(h.over), goal: hours(h.goal) });
    return h.mins ? `${base} ${t('The longest one still open: «{name}», {day}, {mins}.', { name: titleOf({ title: h.title, sessionKind: h.kind }), day: dayName(h.day), mins: hours(h.mins) })}` : base;
  }
  return '';
}

/** A day as «Mo 19.» (short) or «Montag, 19. Oktober» (long). */
export const dayName = (d, long = false) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), long ? { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' } : { timeZone: 'UTC', weekday: 'short', day: 'numeric' }).replace(/[.,]+(?=\s)/, '');
export const shortDate = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { timeZone: 'UTC', day: 'numeric', month: 'numeric' });

/** The name of a public holiday (kalender.js key). */
export const holidayName = (key) => (key ? t(HOLIDAY_NAMES[key]) : '');

/** The weather of a day in words for screen readers and the small line: «dry, 14°» / «rain, 9°». */
export const wxWords = (wx) => (wx ? `${wx.wet ? t('rain|wx') : wx.dry ? t('dry|wx') : t('showers|wx')}${wx.max != null ? `, ${Math.round(wx.max)}°` : ''}` : '');

/** Last week in one line (3b). */
export function reviewLine(r) {
  if (!r) return '';
  const parts = [];
  if (r.planned) parts.push(t('{done} of {planned} sessions', { done: r.done, planned: r.planned }));
  if (r.rides) parts.push(r.mins ? `${r.km} km · ${dur(r.mins)}` : `${r.km} km`);
  if (r.todos) parts.push(r.todos === 1 ? t('1 to-do done') : t('{n} to-dos done', { n: r.todos }));
  return parts.length ? t('Last week: {list}', { list: parts.join(' · ') }) : '';
}

/** The share as a big number and its words, for a stat tile: «5» + «of 11 planned sessions done + 4 more»; without a plan «4» + «sessions done». */
export function shareStat(s) {
  if (!s) return ['', ''];
  if (s.of) return statParts(`${s.done} ${t('of {n} planned sessions done|week', { n: s.of })}${s.extra ? ` ${t('+ {n} more', { n: s.extra })}` : ''}`);
  // nothing done and nothing planned: the short label «Einheiten» (the tile stays one line on a narrow phone)
  return s.extra ? statParts(tn(s.extra, '{n} session done|week', '{n} sessions done|week')) : statParts(tn(0, '{n} session|week', '{n} sessions|week'));
}

/** «5 of 11 planned sessions + 4 more» (Noah «a» 14.12.2026): the share of the plan that is done, said the same way on every page (training/wochenzahlen.js `planShare`). */
export function shareLine(s) {
  if (!s) return '';
  if (s.of) return `${t('{done} of {planned} planned sessions', { done: s.done, planned: s.of })}${s.extra ? ` ${t('+ {n} more', { n: s.extra })}` : ''}`;
  return s.extra ? tn(s.extra, 'One session done', '{n} sessions done') : '';
}

/**
 * «Letzte Woche: 12 of 19 sessions · 7 h 26» (Noah 08.12.2026 screenshots: the line said «1 von 8 Einheiten · 16 km · 28 Min» although the header of the week before said 12 of 19 · 7 h 26):
 * the sessions and the hours are the shared numbers of the week before (training/wochenzahlen.js doneWeek and geplantWeek, the same as that week's own header), the kilometres and to-dos from its rides.
 * l: { done, units, mins, km, todos }.
 */
export function lastWeekLine(l) {
  if (!l) return '';
  const parts = [];
  const line = shareLine(planShare(l.done, l.units));
  if (line) parts.push(line);
  if (l.mins) parts.push(dur(l.mins));
  if (l.km) parts.push(`${l.km} km`);
  if (l.todos) parts.push(l.todos === 1 ? t('1 to-do done') : t('{n} to-dos done', { n: l.todos }));
  return parts.length ? t('Last week: {list}', { list: parts.join(' · ') }) : '';
}

/** A hint on the load (2a) in words. */
export function hintText(h) {
  if (h.key === 'twoHard') return t('Two hard days in a row ({day}). An easy day between them helps you recover.', { day: dayName(h.day) });
  if (h.key === 'noRest') return t('No day without sport this week. One rest day keeps you fresh.');
  if (h.key === 'jump') return t('More than a usual week of yours ({usual}). Better to raise it slowly, about a tenth a week.', { usual: hours(h.usual) });
  return '';
}

/** «Woche beliebig blättern»: the name of the shown week; offset 0 is this week, 1 next, -1 last, any other «Week 50». */
export function weekTitle(offset, monday) {
  if (offset === 0) return t('This week');
  if (offset === 1) return t('Next week');
  if (offset === -1) return t('Last week');
  return t('Week {n}', { n: isoWeek(monday) });
}
