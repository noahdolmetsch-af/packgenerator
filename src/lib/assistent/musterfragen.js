/**
 * «Frag deine Daten freier» (Noah «alle Ideen 1-9» 29.12.2026, Idee 8, `docs/decisions/frag-daten-freier.md`): three more kinds of free question
 * to the app, on top of «Sportart und Zeitraum» (sportfragen.js):
 *
 *   Wochentag-Muster   «An welchem Wochentag trainiere ich am meisten?», «Wie schlafe ich je Wochentag?»
 *   Zwei Zeiträume     «Laufen dieses Jahr gegen letztes Jahr», «Vergleiche Oktober mit November: Meditation»
 *   Zuletzt            «Wann war ich zuletzt im Gym?», «Wann habe ich zuletzt meditiert?»
 *
 * Nothing is counted here that the shared places do not count: the units come from `loadSport` (the same as the Sportjahr), the body values from
 * the day table of messwerte.js. This file only picks days (a weekday, a window) and puts two windows next to each other. Fixed rules, no AI,
 * nothing leaves the device. Pure functions; every answer has the shape of answers.js: { kind: 'sport', title, lines, rows?, link }.
 * Every answer says which days it counted and that it is a look at the data, no cause.
 */
import { t, tn, num } from '../i18n.svelte.js';
import { fold } from '../search.js';
import { dauer } from '../dauer.js';
import { addDays } from '../flow.js';
import { weekdayOf } from '../daymath.js';
import { windowValue, shown } from '../messwerte.js';
import { unitsIn } from '../training/wochenzahlen.js';
import { periodIn, sportIn, bodyIn, keepSport, rangeLabel } from './sportfragen.js';

const has = (q, re) => re.test(q);
const daysIn = (from, to) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 864e5) + 1;
const dmy = (iso) => `${+iso.slice(8, 10)}.${+iso.slice(5, 7)}.`;
const dmyFull = (iso) => `${dmy(iso)}${iso.slice(0, 4)}`;
const pad = (n) => String(n).padStart(2, '0');
const lastOfMonth = (y, m) => addDays(`${m === 12 ? y + 1 : y}-${pad(m === 12 ? 1 : m + 1)}-01`, -1);
const units = (n) => tn(n, '{n} unit', '{n} units');
const sumLine = (tot) => `${units(tot.n)}, ${dauer(tot.mins)}`;

/** Without a period a pattern by weekday looks at the last 90 days (13 of each weekday); the answer always names the days. */
export const PATTERN_DAYS = 90;
/** A pattern by weekday needs at least four weeks, and a sport at least this many units, before it says anything. */
export const MIN_WEEKS = 4;
export const MIN_UNITS = 6;
/** A weekday counts for a body value only with at least this many days that have a value. */
export const MIN_DAYS = 3;

// ---- which kind of question ---------------------------------------------------------------------------------------------------------------

const WEEKDAY = /wochentag|weekday|welche[mnr]? tag|which day|on which day|\b(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)s\b/;
const COMPARE = /vergleich|verglichen|\bgegen\b|\bvs\b|versus|\bcompare|compared|(mehr|weniger|oefter|seltener|laenger|kuerzer|besser|schlechter) als/;
const LAST = /\bzuletzt\b|letztes mal|last time|\bwhen did i last\b|\bwhen was i last\b/;
/** A question with no sport word that is about training anyway: «Wie viel habe ich trainiert?». */
const MOVE = /trainier|bewegt|bewege|einheiten|sport\b|sportart|workout|training|exercis/;

export const asksWeekday = (q) => has(q, WEEKDAY);
export const asksCompare = (q) => has(q, COMPARE);
export const asksLast = (q) => has(q, LAST);
/** A quick look before the data is read: could this be a question for `musterAnswer`? (`loadSport` reads once, only for such a question.) */
export const asksMuster = (q) => {
  const s = fold(String(q ?? '')); // the search box hands over the question as typed
  return has(s, WEEKDAY) || has(s, COMPARE) || has(s, LAST);
};

const WD = [() => t('Sunday'), () => t('Monday'), () => t('Tuesday'), () => t('Wednesday'), () => t('Thursday'), () => t('Friday'), () => t('Saturday')];
/** Monday first, as the week is written everywhere in the app. */
const MON_FIRST = [1, 2, 3, 4, 5, 6, 0];
const BODY_NAME = { sleep: () => t('Night sleep'), rhr: () => t('Resting pulse'), hrv: () => t('HRV'), steps: () => t('Steps') };

/** What a question is about: a sport ({ ids, name, innen, key }), all movement ('all'), a body value ({ body }) or nothing (null). */
function subjectOf(q, d) {
  const s = sportIn(q, d.acts ?? []);
  if (s && s !== 'all') return { sport: s };
  if (s === 'all' || has(q, MOVE)) return { all: true };
  const body = bodyIn(q);
  return body ? { body } : null;
}

/** The units a subject counts: one sport (drinnen or draussen when named) or all movement as in the Sportjahr. */
const listOf = (subj, d) => (subj.sport ? d.all : d.move);
const keepOf = (subj) => (subj.sport ? keepSport(subj.sport) : () => true);
const nameOfSubject = (subj) => {
  const s = subj.sport;
  if (!s) return t('Movement');
  if (s.innen === true && s.key !== 'laufband') return t('{sport}, indoors', { sport: s.name });
  if (s.innen === false) return t('{sport}, outdoors', { sport: s.name });
  return s.name;
};
const linkOf = (subj) => (subj.sport ? { label: t('Open this sport'), href: `#/auswerten/sportjahr/${encodeURIComponent(subj.sport.ids[0])}` } : subj.body ? { label: t('Open the course'), href: '#/auswerten/verlauf' } : { label: t('Open the sports year'), href: '#/auswerten/sportjahr' });

// ---- Wochentag-Muster ---------------------------------------------------------------------------------------------------------------------

/** How many days of each weekday (0 Sunday … 6 Saturday) lie in the days from..to. */
function occurrences(from, to) {
  const n = [0, 0, 0, 0, 0, 0, 0];
  for (let x = from; x <= to; x = addDays(x, 1)) n[weekdayOf(x)] += 1;
  return n;
}

function weekdayCard(subj, d, p0) {
  const p = p0.given ? p0 : { from: addDays(d.today, -PATTERN_DAYS + 1), to: d.today };
  const range = rangeLabel(p.from, p.to, d.today);
  const link = linkOf(subj);
  const days = daysIn(p.from, p.to);
  if (days < MIN_WEEKS * 7) return { kind: 'sport', title: t('A pattern by weekday needs at least four weeks. Ask for more days, for example «in the last 3 months».'), lines: [], link };
  const occ = occurrences(p.from, p.to);
  const what = subj.body ? BODY_NAME[subj.body]() : nameOfSubject(subj);

  if (subj.body) {
    const key = subj.body;
    const f = (v) => (key === 'sleep' ? dauer(v) : shown(key, v, num));
    const per = MON_FIRST.map((w) => {
      const vals = [];
      for (let x = p.from; x <= p.to; x = addDays(x, 1)) if (weekdayOf(x) === w) {
        const v = windowValue(d.table, key, x, x);
        if (v != null) vals.push(v);
      }
      return { w, n: vals.length, avg: vals.length ? vals.reduce((s, v) => s + v, 0) / vals.length : null };
    });
    const ok = per.filter((r) => r.n >= MIN_DAYS);
    if (ok.length < 5) return { kind: 'sport', title: t('Not enough days with {what} in {range} for a pattern by weekday.', { what, range }), lines: [t('It comes from your Fitbit; connect it under Me › Connections.')], link: { label: t('Open connections'), href: '#/me/connections' } };
    const hi = ok.reduce((a, b) => (b.avg > a.avg ? b : a));
    const lo = ok.reduce((a, b) => (b.avg < a.avg ? b : a));
    return {
      kind: 'sport',
      title: t('{what} by weekday, {range}: highest on {hi} ({a}), lowest on {lo} ({b}).', { what, range, hi: WD[hi.w](), a: f(hi.avg), lo: WD[lo.w](), b: f(lo.avg) }),
      lines: [t('Average of the days with a value, a look at your data, no cause.')],
      rows: per.map((r) => ({ text: r.n >= MIN_DAYS ? `${WD[r.w]()}: ${f(r.avg)} (${tn(r.n, '{n} day', '{n} days')})` : `${WD[r.w]()}: ${t('too few days')}`, href: link.href })),
      link,
    };
  }

  const list = listOf(subj, d);
  const keep = keepOf(subj);
  const total = unitsIn(list, p, keep);
  if (total.n < MIN_UNITS) return { kind: 'sport', title: t('Too few units for a pattern by weekday: {what} has only {u} in {range}.', { what, u: units(total.n), range }), lines: [t('Ask for more days, for example «in the last 3 months».')], link };
  const per = MON_FIRST.map((w) => ({ w, ...unitsIn(list, p, (u) => keep(u) && weekdayOf(u.day) === w) }));
  const top = Math.max(...per.map((r) => r.n));
  const mostly = per.filter((r) => r.n === top);
  const title = mostly.length === 1
    ? t('{what}: most often on {day}, {u} of {all} in {range}.', { what, day: WD[mostly[0].w](), u: units(top), all: total.n, range })
    : t('{what}: most often on {days}, {u} each in {range}.', { what, days: mostly.map((r) => WD[r.w]()).join(` ${t('and|days')} `), u: units(top), range });
  return {
    kind: 'sport',
    title,
    lines: [t('A look at your habit, no cause.'), t('Counted: what you ticked, what Strava has and what your watch recorded, every unit once (the same units as in the sports year).')],
    rows: per.map((r) => ({ text: `${WD[r.w]()}: ${r.n ? `${units(r.n)}, ${dauer(r.mins)} · ${t('on {a} of {b} days', { a: r.days, b: occ[r.w] })}` : t('none|days')}`, href: link.href })),
    link,
  };
}

// ---- zwei Zeiträume -----------------------------------------------------------------------------------------------------------------------

const MONTHS = { januar: 1, jaenner: 1, january: 1, februar: 2, february: 2, maerz: 3, march: 3, april: 4, mai: 5, may: 5, juni: 6, june: 6, juli: 7, july: 7, august: 8, september: 9, oktober: 10, october: 10, november: 11, dezember: 12, december: 12 };
const WORDS = { ein: 1, eine: 1, einen: 1, one: 1, zwei: 2, two: 2, drei: 3, three: 3, vier: 4, four: 4, fuenf: 5, five: 5, sechs: 6, six: 6, acht: 8, eight: 8, zwoelf: 12, twelve: 12 };
const UNIT = [[/^(tag|day)/, 1], [/^(woche|week)/, 7], [/^(monat|month)/, 30]];

// the words that name a period, in the order they are tried at one place of the question
const PERIOD = new RegExp(
  [
    `(?<month>${Object.keys(MONTHS).join('|')})(?:\\s+(?<year>20\\d\\d))?`,
    '(?<thisMonth>(?:diese[nrm]?|dieses|aktuelle[nrm]?|laufende[nrm]?|this)\\s+(?:monat|month))',
    '(?<prevMonth>(?:letzte[nrm]?|vorige[nrm]?|vergangene[nrm]?|last)\\s+(?:monat|month)|vormonat)',
    '(?<thisYear>(?:diese[nrm]?|dieses|this)\\s+(?:jahr|year))',
    '(?<prevYear>(?:letztes|letzten|vergangenes|voriges|last)\\s+(?:jahr|year)|vorjahr)',
    '(?<thisWeek>(?:diese[nrm]?|this)\\s+(?:woche|week))',
    '(?<prevWeek>(?:letzte[nrm]?|vorige[nrm]?|last)\\s+(?:woche|week)|vorwoche)',
    '(?<rolling>(?:letzte[nrm]?|vergangene[nrm]?|last|past)\\s+(?<n>\\d+|[a-z]+)\\s+(?<unit>tag\\w*|day\\w*|woche\\w*|week\\w*|monat\\w*|month\\w*))',
    '(?<before>\\b(?:davor|zuvor|vorher|before that)\\b)',
  ].join('|'),
  'g',
);

/** The calendar month of a month number: { from, to } up to today at the latest. A month without a year is the latest one that has begun. */
function monthPeriod(m, year, today) {
  const cy = Number(today.slice(0, 4));
  const cm = Number(today.slice(5, 7));
  const y = year ? Number(year) : m > cm ? cy - 1 : cy;
  const from = `${y}-${pad(m)}-01`;
  if (from > today) return null;
  const end = lastOfMonth(y, m);
  return { from, to: end > today ? today : end, unit: 'month', partial: end > today };
}

/**
 * The periods a (folded) question names, in the order they stand: [{ from, to, unit, partial }]. «unit»: the calendar unit it is a whole one of
 * (month, year, week), «partial»: that unit has not ended yet (this month so far). `before`: the words «davor» / «vorher» are in the question.
 */
export function periodsIn(q, today) {
  const out = [];
  let before = false;
  const dow = (weekdayOf(today) + 6) % 7; // Monday 0
  for (const m of q.matchAll(PERIOD)) {
    const g = m.groups;
    if (g.month) {
      const p = monthPeriod(MONTHS[g.month], g.year, today);
      if (p) out.push(p);
    } else if (g.thisMonth) out.push({ from: `${today.slice(0, 7)}-01`, to: today, unit: 'month', partial: true });
    else if (g.prevMonth) {
      const prev = addDays(`${today.slice(0, 7)}-01`, -1);
      out.push({ from: `${prev.slice(0, 7)}-01`, to: prev, unit: 'month', partial: false });
    } else if (g.thisYear) out.push({ from: `${today.slice(0, 4)}-01-01`, to: today, unit: 'year', partial: true });
    else if (g.prevYear) {
      const y = Number(today.slice(0, 4)) - 1;
      out.push({ from: `${y}-01-01`, to: `${y}-12-31`, unit: 'year', partial: false });
    } else if (g.thisWeek) out.push({ from: addDays(today, -dow), to: today, unit: 'week', partial: true });
    else if (g.prevWeek) out.push({ from: addDays(today, -dow - 7), to: addDays(today, -dow - 1), unit: 'week', partial: false });
    else if (g.rolling) {
      const n = /^\d+$/.test(g.n) ? Number(g.n) : WORDS[g.n];
      const per = UNIT.find(([re]) => re.test(g.unit));
      if (n >= 1 && n <= 60 && per) out.push({ from: addDays(today, -(n * per[1]) + 1), to: today, unit: null, partial: false });
    } else if (g.before) before = true;
  }
  return { periods: out, before };
}

/** The window just before one of the same length. */
const beforeOf = (p) => {
  const n = daysIn(p.from, p.to);
  return { from: addDays(p.from, -n), to: addDays(p.from, -1), unit: null, partial: false };
};

/**
 * The two periods of a comparison, or null: «Oktober gegen November», «dieses Jahr gegen letztes Jahr», «die letzten 4 Wochen gegen die 4 davor».
 * One period alone is compared with the days just before it («Vergleiche meinen November»). A period that has not ended (this month so far)
 * against a whole one of the same kind (last month) is cut to the same number of days, so both are as long: `cut` says which one was.
 */
export function comparePeriods(q, today) {
  const { periods, before } = periodsIn(q, today);
  let [a, b] = periods;
  if (!a) return null;
  if (!b) b = beforeOf(a);
  else if (before && periods.length === 1) b = beforeOf(a);
  let cut = null;
  if (a.unit && a.unit === b.unit && a.partial !== b.partial) {
    const [short, long, key] = a.partial ? [a, b, 'b'] : [b, a, 'a'];
    const n = daysIn(short.from, short.to);
    if (daysIn(long.from, long.to) > n) {
      long.to = addDays(long.from, n - 1);
      cut = key;
    }
  }
  return { a, b, cut };
}

const signed = (v, f) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${f(Math.abs(v))}`;

function compareCard(subj, d, pp) {
  const { a, b, cut } = pp;
  const ra = rangeLabel(a.from, a.to, d.today);
  const rb = rangeLabel(b.from, b.to, d.today);
  const link = linkOf(subj);
  const lines = [];
  if (cut) lines.push(t('The longer period is counted only as far as the shorter one, so both have {n} days.', { n: daysIn(a.from, a.to) }));
  const note = () => lines.push(t('A look at your data, no cause.'));

  if (subj.body) {
    const key = subj.body;
    const what = BODY_NAME[key]();
    const f = (v) => (key === 'sleep' ? dauer(v) : shown(key, v, num));
    const va = windowValue(d.table, key, a.from, a.to);
    const vb = windowValue(d.table, key, b.from, b.to);
    if (va == null || vb == null) return { kind: 'sport', title: t('No {what} in {range}.', { what, range: va == null ? ra : rb }), lines: [t('It comes from your Fitbit; connect it under Me › Connections.')], link: { label: t('Open connections'), href: '#/me/connections' } };
    lines.unshift(t('Difference: {v} on average.', { v: signed(Math.round(va - vb), (x) => (key === 'sleep' ? dauer(x) : shown(key, x, num))) }));
    note();
    return { kind: 'sport', title: t('{what}: {a} against {b}.', { what, a: ra, b: rb }), lines, rows: [{ text: t('{range}: on average {v}', { range: ra, v: f(va) }), href: link.href }, { text: t('{range}: on average {v}', { range: rb, v: f(vb) }), href: link.href }], link };
  }

  const keep = keepOf(subj);
  const list = listOf(subj, d);
  const ta = unitsIn(list, a, keep);
  const tb = unitsIn(list, b, keep);
  const what = nameOfSubject(subj);
  const row = (r, tot) => ({ text: `${r}: ${tot.n ? `${sumLine(tot)}${tot.km > 0 ? `, ${num(tot.km)} km` : ''}` : t('none|days')}`, href: link.href });
  if (!ta.n && !tb.n) return { kind: 'sport', title: t('No {sport} in {a} and in {b}.', { sport: what, a: ra, b: rb }), lines: [], link };
  lines.unshift(t('Difference: {u}, {time}.', { u: signed(ta.n - tb.n, (x) => units(x)), time: signed(Math.round(ta.mins - tb.mins), (x) => dauer(x)) }));
  // two windows of different length: the same numbers per week, so the comparison stays fair
  const da = daysIn(a.from, a.to);
  const db = daysIn(b.from, b.to);
  if (Math.abs(da - db) > Math.max(2, 0.2 * Math.max(da, db))) {
    const wk = (tot, days) => Math.round(((tot.mins * 7) / days) * 10) / 10;
    lines.push(t('The periods are {a} and {b} long. Per week: {x} against {y}.', { a: tn(da, '{n} day', '{n} days'), b: tn(db, '{n} day', '{n} days'), x: dauer(wk(ta, da)), y: dauer(wk(tb, db)) }));
  }
  note();
  lines.push(t('Counted: what you ticked, what Strava has and what your watch recorded, every unit once (the same units as in the sports year).'));
  return { kind: 'sport', title: t('{sport}: {a} against {b}.', { sport: what, a: ra, b: rb }), lines, rows: [row(ra, ta), row(rb, tb)], link };
}

// ---- zuletzt ------------------------------------------------------------------------------------------------------------------------------

/** How many days ago a day was: 0 today. */
const agoOf = (day, today) => daysIn(day, today) - 1;
const agoText = (n) => (n === 0 ? t('today|last') : tn(n, '{n} day ago|last', '{n} days ago|last'));
const dayText = (day, today) => `${WD[weekdayOf(day)]()} ${day.slice(0, 4) === today.slice(0, 4) ? dmy(day) : dmyFull(day)}`;

function lastCard(subj, d) {
  const keep = keepOf(subj);
  const link = linkOf(subj);
  const what = nameOfSubject(subj);
  const mine = d.all.filter((u) => u.day <= d.today && keep(u));
  const days = [...new Set(mine.map((u) => u.day))].sort().reverse();
  if (!days.length) return { kind: 'sport', title: t('No {sport} found yet.', { sport: what }), lines: [t('It counts what you ticked, what Strava has and what your watch recorded.')], link };
  const last = days[0];
  const tot = unitsIn(mine, { from: last, to: last });
  const lines = [t('{time} in {u} that day.', { time: dauer(tot.mins), u: units(tot.n) })];
  if (tot.km > 0) lines.push(t('{km} km, where Strava or you know the distance.', { km: num(tot.km) }));
  if (days.length > 1) lines.push(t('Before that: {a}.', { a: days.slice(1, 3).map((x) => dayText(x, d.today)).join(` ${t('and|days')} `) }));
  const from90 = addDays(d.today, -PATTERN_DAYS + 1);
  const recent = days.filter((x) => x >= from90).length;
  if (recent >= 3) lines.push(t('In the last {days} days on {n} days, about every {gap} days.', { days: PATTERN_DAYS, n: recent, gap: Math.max(1, Math.round(PATTERN_DAYS / recent)) }));
  lines.push(t('Counted: what you ticked, what Strava has and what your watch recorded, every unit once (the same units as in the sports year).'));
  return { kind: 'sport', title: t('Last {sport}: {date} ({ago}).', { sport: what, date: dayText(last, d.today), ago: agoText(agoOf(last, d.today)) }), lines, link };
}

// ---- the answer ---------------------------------------------------------------------------------------------------------------------------

/**
 * The answer to a free question about a pattern by weekday, two periods or «zuletzt», in the shape of answers.js, or null (then the other rules
 * of the app try). q: the question, folded; d: what `loadSport` read. A question without a sport or a body value that names nothing it could
 * count («Compare my last four weeks») stays with the fixed questions of trainfragen.js.
 */
export function musterAnswer(q, d) {
  if (!d?.all || !d.today) return null;
  if (asksLast(q)) {
    const s = sportIn(q, d.acts ?? []);
    if (s && s !== 'all') return lastCard({ sport: s }, d);
    return null;
  }
  if (asksWeekday(q)) {
    const subj = subjectOf(q, d);
    return subj ? weekdayCard(subj, d, periodIn(q, d.today)) : null;
  }
  if (asksCompare(q)) {
    const subj = subjectOf(q, d);
    const pp = subj ? comparePeriods(q, d.today) : null;
    return pp ? compareCard(subj, d, pp) : null;
  }
  return null;
}
