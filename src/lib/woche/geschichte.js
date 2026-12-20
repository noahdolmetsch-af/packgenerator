/**
 * «Deine Woche als Geschichte» (UX mutiger, Probe 4; Noah 19.12.2026 «1-5a», `docs/decisions/wochengeschichte.md`): the week as about
 * five pictures to tap through, like the year story (#/jahr, lernen/jahrstory.js), opened from the Wochenrückblick (#/auswerten/woche,
 * ?geschichte) and announced by one line in the week card on Heute (Sunday 17:00 to Monday 12:00). A trial behind the switch
 * `ops.wochengeschichte` (Me › Appearance › To try out).
 *
 * Every number comes from its one place: the week from weekreview.js weekFive (weekcalc.js), the days in motion from weekrhythm.js
 * dayDots, outdoors from home/wochenstand.js weekStand and outdoor.js dayOf (the challenge rule), the tour from review/rueckblick.js
 * tripFacts, «what does you good» from the strongest lever of Zusammenhänge (erkenntnisse.js leversOf, with its certainty), the look
 * ahead from weekreview.js weekAhead. Nothing here counts anew. Pure: no database, no clock.
 */
import { shiftDay, mondayOf } from '../training.js';
import { defaultMonday } from '../weekreview.js';
import { dayOf } from '../outdoor.js';

/** The word in the address of the Wochenrückblick that opens the story (#/auswerten/woche?w=<monday>&geschichte). */
export const STORY_PARAM = 'geschichte';

const dow = (day) => new Date(`${day}T12:00:00Z`).getUTCDay(); // 0 Sunday … 6 Saturday

/** The week the story tells by default: on a Sunday the running week (it is nearly over), otherwise the one the Wochenrückblick shows. */
export const storyMonday = (today) => (dow(today) === 0 ? mondayOf(today) : defaultMonday(today));

/** The address that opens the story of a week (the review page under it shows the same week). */
export const storyHref = (monday) => `#/auswerten/woche?w=${monday}&${STORY_PARAM}=1`;

/** Whether an address asks for the story (…?geschichte or …&geschichte=1). */
export const wantsStory = (hash = '') => new RegExp(`[?&]${STORY_PARAM}(=|&|$)`).test(String(hash));

/** The same address without the word that opens the story (after closing it, a reload shows the Wochenblick). */
export function withoutStory(hash = '') {
  const [path, q = ''] = String(hash).split('?');
  const rest = q.split('&').filter((x) => x && x.split('=')[0] !== STORY_PARAM);
  return rest.length ? `${path}?${rest.join('&')}` : path;
}

/** Whether the week is over for the look ahead: from its Sunday on (the story is told on Sunday evening). */
export const weekOver = (monday, today) => shiftDay(monday, 6) <= today;

/**
 * The seven days of the challenge «Outdoors» in the week: [{ day, done, future, out }] (out: the day lies outside the challenge),
 * with the same rule as Heute and the week card (outdoor.js dayOf). null when no challenge covers a day of the week.
 */
export function outdoorDots(rec, acts = [], monday, today) {
  if (!rec?.from || rec.stopped) return null;
  const dots = Array.from({ length: 7 }, (_, i) => {
    const day = shiftDay(monday, i);
    const out = day < rec.from || day > rec.until;
    return { day, out, future: day > today, done: !out && day <= today && !!dayOf(rec, acts, day).done };
  });
  return dots.some((d) => !d.out) ? dots : null;
}

/** The trip of the week: the done trip (tripFacts rows) that touches Monday..Sunday with the most km (else the longest). null without one. */
export function tripOfWeek(facts = [], monday) {
  const sunday = shiftDay(monday, 6);
  const rows = facts.filter((r) => r?.kind === 'trip' && r.start && r.start <= sunday && (r.end ?? r.start) >= monday);
  if (!rows.length) return null;
  return [...rows].sort((a, b) => (b.km ?? 0) - (a.km ?? 0) || (b.days ?? 0) - (a.days ?? 0))[0];
}

/**
 * The slides, in order (a slide without data is left out, the first and the last always stay):
 *   cover   { monday, sunday, hours (s), km, n }                     the week in three numbers (weekFive)
 *   days    { what: 'outdoor' | 'move', dots, n, of }                outdoors (with a challenge) or days in motion (dayDots)
 *   trip    { id, title, start, end, km, lines, href }               the trip of the week, its route drawn
 *   act     { id, name, type, sport, secs, km }                           else the longest activity of the week (weekHighs.longest)
 *   good    { line, tip, level }                                     the strongest lever of Zusammenhänge, with how sure
 *   take    { ahead, next, goal }                                    «What do you take along?»: one look ahead, a goal for next week
 * five: weekFive rows; dots: dayDots(); outdoor: { dots, stand } (outdoorDots + weekStand.outdoor) or null; trip: a tripFacts row or null;
 * longest: weekHighs().longest or null; lever: { line, tip, level } or null; ahead: weekAhead() or null; goal: the goal already set for next week.
 */
export function weekStory({ monday, five = [], dots = null, outdoor = null, trip = null, longest = null, lever = null, ahead = null, goal = '' } = {}) {
  const val = (k) => five.find((f) => f.key === k)?.value ?? 0;
  const slides = [{ kind: 'cover', monday, sunday: shiftDay(monday, 6), hours: val('hours'), km: val('km'), n: val('n') }];
  if (outdoor?.dots && outdoor.stand) slides.push({ kind: 'days', what: 'outdoor', dots: outdoor.dots.map((d) => ({ day: d.day, on: d.done, future: d.future, out: d.out })), n: outdoor.stand.days, of: outdoor.stand.of });
  else if (dots?.of && dots.active > 0) slides.push({ kind: 'days', what: 'move', dots: dots.dots.map((d) => ({ day: d.day, on: d.active, future: d.future, out: false })), n: dots.active, of: dots.of });
  if (trip) {
    const lines = (trip.rides ?? []).map((x) => x.line).filter((l) => Array.isArray(l) && l.length > 1);
    if (!lines.length && trip.trip?.route?.line?.length > 1) lines.push(trip.trip.route.line);
    slides.push({ kind: 'trip', id: trip.id, title: trip.title, start: trip.start, end: trip.end, km: trip.km == null ? null : Math.round(trip.km), lines, href: trip.href ?? null });
  } else if (longest && Number(longest.movingS) > 0) {
    slides.push({ kind: 'act', id: longest.id, name: longest.name ?? '', type: longest.type ?? '', sport: longest.kind ?? null, secs: Number(longest.movingS), km: Number(longest.km) > 0 ? Math.round(longest.km * 10) / 10 : null });
  }
  if (lever?.line) slides.push({ kind: 'good', line: lever.line, tip: lever.tip ?? '', level: lever.level ?? 'few' });
  slides.push({ kind: 'take', ahead, next: shiftDay(monday, 7), goal: typeof goal === 'string' ? goal : '' });
  return slides;
}
