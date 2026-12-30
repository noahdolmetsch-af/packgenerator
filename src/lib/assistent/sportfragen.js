/**
 * «Frag die App: Sportart und Zeitraum» (Noah «jetzt» 14.12.2026, Frage «Wie lange bin ich in den letzten 30 Tagen indoor gerannt?»,
 * `docs/decisions/frag-sport-zeitraum.md`): freie Fragen wie «Wie viel habe ich im letzten Monat meditiert?», «Wie oft war ich diese Woche
 * im Gym?», «Wie war mein Ruhepuls in den letzten 3 Monaten?» beantwortet die App aus den gemeinsamen Zahlenstellen: die Einheiten kommen
 * aus `flow/einheiten.js` (Haken, Strava und Uhr, jede Einheit einmal, wie im Sportjahr), die Körperwerte aus `messwerte.js`. Hier wird nichts
 * selbst gezählt ausser dem Filtern nach Sportart und Tagen. Feste Regeln, keine KI, nichts verlässt das Gerät. Reine Funktionen;
 * `loadSport` liest nur. Antwort in der Form von answers.js: { kind: 'sport', title, lines, rows?, link }.
 */
import { t, tn, num, lang } from '../i18n.svelte.js';
import { fold } from '../search.js';
import { dauer } from '../dauer.js';
import { addDays, normAct } from '../flow.js';
import { dayTable, windowValue, shown } from '../messwerte.js';
import { loadSportUnits, unitsIn, sportsIn, looseLabel } from '../training/wochenzahlen.js';

/** Without a period in the question the last 30 days count (the answer always names the days). */
export const DEFAULT_DAYS = 30;
/** The most sports in the list «per sport». */
export const MAX_ROWS = 8;

const has = (q, re) => re.test(q);
const dmy = (iso) => `${+iso.slice(8, 10)}.${+iso.slice(5, 7)}.`;
const dmyFull = (iso) => `${dmy(iso)}${iso.slice(0, 4)}`;
const daysIn = (from, to) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 864e5) + 1;
const WORDS = { ein: 1, eine: 1, einen: 1, one: 1, zwei: 2, two: 2, drei: 3, three: 3, vier: 4, four: 4, fuenf: 5, five: 5, sechs: 6, six: 6, sieben: 7, seven: 7, acht: 8, eight: 8, zehn: 10, ten: 10, zwoelf: 12, twelve: 12 };
const UNIT_DAYS = [[/^(tag|day)/, 1], [/^(woche|week)/, 7], [/^(monat|month)/, 30], [/^(jahr|year)/, 365]];

/**
 * The days a (folded) question names: { from, to, given } (calendar days up to today). «im letzten Monat» and «in den letzten 30 Tagen» are the
 * last 30 days, «den Vormonat» the calendar month before; without a period the last 30 days with given: false. The answer names the days.
 */
export function periodIn(q, today) {
  const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7; // Monday 0
  const last = q.match(/(?:letzte[nrms]?|vergangene[nrms]?|last|past)\s+(\d+|[a-z]+)\s+(tag\w*|day\w*|woche\w*|week\w*|monat\w*|month\w*|jahr\w*|year\w*)/);
  if (last) {
    const n = /^\d+$/.test(last[1]) ? Number(last[1]) : WORDS[last[1]];
    const per = UNIT_DAYS.find(([re]) => re.test(last[2]));
    if (n >= 1 && n <= 60 && per) return { from: addDays(today, -(n * per[1]) + 1), to: today, given: true };
  }
  if (has(q, /\b(heute|today)\b/)) return { from: today, to: today, given: true };
  if (has(q, /\b(gestern|yesterday)\b/)) return { from: addDays(today, -1), to: addDays(today, -1), given: true };
  if (has(q, /(letzte[rn]?|vorige[rn]?)\s+woche|vorwoche|last week/)) return { from: addDays(today, -dow - 7), to: addDays(today, -dow - 1), given: true };
  if (has(q, /(diese[rn]?|dieser)\s+woche|this week/)) return { from: addDays(today, -dow), to: today, given: true };
  if (has(q, /vormonat|letzte[nr]?\s+kalendermonat/)) {
    const prev = addDays(`${today.slice(0, 7)}-01`, -1);
    return { from: `${prev.slice(0, 7)}-01`, to: prev, given: true };
  }
  if (has(q, /(letzte[nrm]?|vergangene[nrm]?|last)\s+(monat|month)/)) return { from: addDays(today, -DEFAULT_DAYS + 1), to: today, given: true };
  if (has(q, /(diese[nrm]?)\s+monat|this month/)) return { from: `${today.slice(0, 7)}-01`, to: today, given: true };
  if (has(q, /(letztes|vergangenes)\s+jahr|vorjahr|last year/)) {
    const y = Number(today.slice(0, 4)) - 1;
    return { from: `${y}-01-01`, to: `${y}-12-31`, given: true };
  }
  if (has(q, /(dieses)\s+jahr|this year/)) return { from: `${today.slice(0, 4)}-01-01`, to: today, given: true };
  return { from: addDays(today, -DEFAULT_DAYS + 1), to: today, given: false };
}

/** The days as words: «15.11. bis 14.12.», one day «heute» or «3.12.». Years are written when the days are not all in this year. */
export function rangeLabel(from, to, today) {
  if (from === to) return to === today ? t('today|period') : dmyFull(from);
  const y = today.slice(0, 4);
  const f = from.slice(0, 4) === y && to.slice(0, 4) === y ? dmy : dmyFull;
  return t('{a} to {b}|range', { a: f(from), b: f(to) });
}

/** The sports a question can name, by words (the question is folded). `ids`: the stock activities; `name`: how a custom activity of that kind is called. */
const KINDS = [
  { key: 'laufband', re: /laufband|treadmill/, ids: ['run'], name: /lauf|run/, innen: true },
  { key: 'meditation', re: /meditier|meditat/, ids: ['meditation'], name: /medit/ },
  { key: 'run', re: /\b(gerannt|gelaufen|laufen|joggen|gejoggt|jogging|running|laufe|laeufe|lauf)\b/, ids: ['run'], name: /lauf|run|jogg/ },
  { key: 'spin', re: /indoor.?cycling|spinning|\bzwift\b|\brolle\b|(indoor|innen|drinnen).*(rad|velo|cycling|gefahren)|(rad|velo|cycling).*(indoor|drinnen)/, ids: ['spin'], name: /spin|indoor.*(cycl|rad|velo)/ },
  { key: 'bike', re: /(rad|velo|bike|cycling).*(draussen|outdoor)|(draussen|outdoor).*(rad|velo|bike|cycling)/, ids: ['bike'], name: /cycling outdoor|velo draussen/ },
  { key: 'gym', re: /\bgym\b|fitnessstudio|fitness|krafttraining/, ids: [], name: /gym|fitness|kraft/ },
  { key: 'tennis', re: /tennis/, ids: ['tennis'], name: /tennis/ },
  { key: 'yoga', re: /\byoga\b/, ids: ['yoga'], name: /yoga/ },
  { key: 'sauna', re: /sauna/, ids: ['sauna'], name: /sauna/ },
  { key: 'hockey', re: /hockey/, ids: ['hockey'], name: /hockey/ },
  { key: 'walk', re: /spazier|\bwalk\b|spaziert|gewandert|wandern/, ids: ['walk'], name: /walk|spazier|wander/ },
  { key: 'cold', re: /kaltwasser|eisbad|kaltbad|kalt baden/, ids: ['cold'], name: /kalt|cold/ },
  { key: 'stretch', re: /dehnen|gedehnt|stretching|mini.?workout/, ids: ['stretch'], name: /stretch|dehn/ },
  { key: 'skitour', re: /skitour/, ids: [], name: /skitour/ },
];

const nameOf = (a) => (lang.v === 'de' && a?.nameDe ? a.nameDe : a?.name) || '';
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasWord = (q, w) => new RegExp(`(^|[^a-z0-9])${esc(w)}([^a-z0-9]|$)`).test(q);

/**
 * The sport a (folded) question names: { ids: [activity ids], name (the app's word), innen: true | false | null (null: both), key }, 'all'
 * (a question «per sport»), or null. acts: flowActs (names of the person's own activities count too, longest name first).
 */
export function sportIn(q, acts = []) {
  const live = acts.map(normAct);
  if (has(q, /(je|pro|jede|jeder|alle|jeden)\s+(sportart|sportarten|aktivitaet|aktivitaeten)|welche\s+sportart|which sport/)) return 'all';
  const inn = has(q, /\b(draussen|outdoor|outdoors|im freien|aussen)\b/) ? false : has(q, /\b(indoor|innen|drinnen|laufband|treadmill|halle)\b/) ? true : null;
  // the person's own words: the whole name of an activity in the question («Rennen indoor», «Tennis spielen»)
  const names = live.map((a) => [a, [fold(a.name), fold(a.nameDe ?? '')].filter((n) => n.length >= 3)]).sort((a, b) => Math.max(...b[1].map((n) => n.length), 0) - Math.max(...a[1].map((n) => n.length), 0));
  for (const [a, ns] of names) if (ns.some((n) => hasWord(q, n)) && !KINDS.some((k) => k.ids.includes(a.id) && has(q, k.re))) return { key: a.id, ids: [a.id], name: nameOf(a), innen: null };
  for (const k of KINDS) {
    if (!has(q, k.re)) continue;
    let ids = k.ids.filter((id) => live.some((a) => a.id === id));
    if (!ids.length) ids = live.filter((a) => k.name.test(fold(a.name)) || k.name.test(fold(a.nameDe ?? ''))).map((a) => a.id);
    if (!ids.length) continue;
    const a = live.find((x) => x.id === ids[0]);
    const run = k.key === 'run' || k.key === 'laufband';
    return { key: k.key, ids, name: k.key === 'laufband' ? t('Treadmill') : nameOf(a), innen: k.innen ?? (run ? inn : null) };
  }
  return null;
}

const SLEEP_OUT = /(draussen|outdoor|zelt|biwak|bivouac|\btent\b|camp)/;
/** The body value a (folded) question names: 'rhr' | 'hrv' | 'sleep' | 'steps' | null. */
export function bodyIn(q) {
  if (has(q, /ruhepuls|resting (pulse|heart)/)) return 'rhr';
  if (has(q, /\b(hfv|hrv)\b|herzfrequenzvariab/)) return 'hrv';
  if (has(q, /schlaf(?!s[a-z]*ack|sak|matte|platz)|geschlafen|\bsleep(?!ing ?(bag|mat))|\bslept/) && !has(q, SLEEP_OUT)) return 'sleep';
  if (has(q, /schritte|\bsteps\b/)) return 'steps';
  return null;
}

/** Which number the question is after: 'km' | 'n' | 'min'. The answer gives all three where it has them, this one first. */
export function measureIn(q) {
  if (has(q, /\bkm\b|kilometer|wie weit|strecke/)) return 'km';
  if (has(q, /wie oft|wie viele mal|\bmal\b|einheiten|anzahl|how often|how many times|sessions/)) return 'n';
  return 'min';
}

const HOW = /wie (lange|oft|viel|viele|weit)|how (long|often|much|many)|einheit|minuten|stunden|\bmal\b|anzahl/;
/** A question is a question about numbers: «wie lange», «wie oft» … or it names days («in den letzten 30 Tagen»). A bare word like «Sauna» in the search is not. */
const asksNumber = (s) => has(s, HOW) || periodIn(s, '2000-01-01').given;
/** A quick look before the data is read: could this question be one for `sportAnswer`? (Loads the data once, only for such a question.) */
export function asksSport(q) {
  return asksNumber(fold(String(q ?? ''))); // the names of the person's own activities are known only after reading, so every number question reads once
}

/** Reads what the answers need: the units of the Sportjahr (wochenzahlen.js, ticks, Strava and the watch) and the table of the body values. Only reading. */
export async function loadSport(db, today) {
  const [u, health] = await Promise.all([loadSportUnits(db), db.healthDays.toArray()]);
  return { today, ...u, table: dayTable({ health }) };
}

const units = (n) => tn(n, '{n} unit', '{n} units');
/** The window just before one of the same length. */
const before = (from, to) => {
  const n = daysIn(from, to);
  return { from: addDays(from, -n), to: addDays(from, -1) };
};
const sumLine = (tot) => `${units(tot.n)}, ${dauer(tot.mins)}`;

/** The units of one sport: its ids (and, for a run, drinnen or draussen when the question names it). Shared with musterfragen.js. */
export const keepSport = (s) => (u) => s.ids.includes(u.sport) && (s.innen == null || (s.innen ? !!u.innen : !u.innen));
/** One sport in a window: the units of its ids (and, for a run, drinnen or draussen) and their numbers. */
const pick = (list, s, from, to) => unitsIn(list, { from, to }, keepSport(s));

function sportCard(q, s, d, p) {
  const tot = pick(d.all, s, p.from, p.to);
  const here = tot.list;
  const range = rangeLabel(p.from, p.to, d.today);
  const link = { label: t('Open this sport'), href: `#/auswerten/sportjahr/${encodeURIComponent(s.ids[0])}` };
  const name = s.innen === true && s.key !== 'laufband' ? t('{sport}, indoors', { sport: s.name }) : s.innen === false ? t('{sport}, outdoors', { sport: s.name }) : s.name;
  if (!here.length) {
    const lines = [];
    if (s.key === 'laufband' && !d.all.some((u) => s.ids.includes(u.sport) && u.innen)) lines.push(t('Your watch has recorded no treadmill run yet. A run you ticked by hand counts as a run, with no word about indoors.'));
    return { kind: 'sport', title: t('No {sport} in {range}.', { sport: name, range }), lines, link };
  }
  const m = measureIn(q);
  const title = m === 'n' ? t('{sport}, {range}: {sum}.', { sport: name, range, sum: sumLine(tot) }) : m === 'km' && tot.km > 0 ? t('{sport}, {range}: {km} km in {u}.', { sport: name, range, km: num(tot.km), u: units(tot.n) }) : t('{sport}, {range}: {time} in {u}.', { sport: name, range, time: dauer(tot.mins), u: units(tot.n) });
  const lines = [];
  if (tot.nCa) lines.push(tn(tot.nCa, 'For {n} unit the time is estimated (about {h}, «ca.») with the usual duration of the sport.', 'For {n} units the time is estimated (about {h}, «ca.») with the usual duration of the sport.', { h: dauer(tot.ca) }));
  if (tot.km > 0 && m !== 'km') lines.push(t('{km} km, where Strava or you know the distance.', { km: num(tot.km) }));
  if ((s.key === 'run') && s.innen == null) {
    const inn = unitsIn(here, { from: p.from, to: p.to }, (u) => u.innen);
    if (inn.n) lines.push(t('Of these on the treadmill (your watch says «Treadmill»): {sum}.', { sum: sumLine(inn) }));
  }
  const days = Math.min(daysIn(p.from, p.to), 400);
  if (p.from !== p.to && days >= 2) {
    const b = before(p.from, p.to);
    lines.push(t('The same number of days before ({range}): {sum}.', { range: rangeLabel(b.from, b.to, d.today), sum: sumLine(pick(d.all, s, b.from, b.to)) }));
  }
  lines.push(t('Counted: what you ticked, what Strava has and what your watch recorded, every unit once (the same units as in the sports year).'));
  return { kind: 'sport', title, lines, link };
}

function allCard(d, p) {
  const tot = unitsIn(d.move, p);
  const range = rangeLabel(p.from, p.to, d.today);
  const link = { label: t('Open the sports year'), href: '#/auswerten/sportjahr' };
  if (!tot.list.length) return { kind: 'sport', title: t('No movement in {range}.', { range }), lines: [], link };
  const rows = sportsIn(d.move, p).slice(0, MAX_ROWS);
  const act = new Map(d.acts.map(normAct).map((a) => [a.id, a]));
  const word = (r) => (act.get(r.actId) ? nameOf(act.get(r.actId)) : t(looseLabel(r.stravaType ?? String(r.sport).replace(/^strava:/, ''))));
  return {
    kind: 'sport',
    title: t('{range}: {sum} in {s}.', { range, sum: sumLine(tot), s: tn(tot.sports, '{n} sport', '{n} sports') }),
    lines: [t('Movement only, the same units as in the sports year; meditation, sauna and the like are not in it.')],
    rows: rows.map((r) => ({ text: `${word(r)}: ${units(r.n)}, ${dauer(r.mins)}`, href: `#/auswerten/sportjahr/${encodeURIComponent(r.sport)}` })),
    link,
  };
}

const BODY_NAME = { sleep: () => t('Night sleep'), rhr: () => t('Resting pulse'), hrv: () => t('HRV'), steps: () => t('Steps') };
function bodyCard(key, d, p) {
  const range = rangeLabel(p.from, p.to, d.today);
  const what = BODY_NAME[key]();
  const link = { label: t('Open the course'), href: '#/auswerten/verlauf' };
  const f = (v) => (key === 'sleep' ? dauer(v) : shown(key, v, num));
  const now = windowValue(d.table, key, p.from, p.to);
  if (now == null) return { kind: 'sport', title: t('No {what} in {range}.', { what, range }), lines: [t('It comes from your Fitbit; connect it under Me › Connections.')], link: { label: t('Open connections'), href: '#/me/connections' } };
  let nDays = 0;
  for (let x = p.from; x <= p.to; x = addDays(x, 1)) if (d.table.get(x)?.[key] != null) nDays += 1;
  const lines = [];
  if (p.from !== p.to) {
    const b = before(p.from, p.to);
    const old = windowValue(d.table, key, b.from, b.to);
    lines.push(old != null ? t('The same number of days before ({range}): on average {v}.', { range: rangeLabel(b.from, b.to, d.today), v: f(old) }) : t('Not enough days before to compare.'));
  }
  lines.push(tn(nDays, 'Counted: the {n} day with a value in these days. A look, no cause.', 'Counted: the {n} days with a value in these days. A look, no cause.'));
  return { kind: 'sport', title: p.from === p.to ? t('{what}, {range}: {v}.', { what, range, v: f(now) }) : t('{what}, {range}: on average {v}.', { what, range, v: f(now) }), lines, link };
}

/**
 * The answer to a free question about one sport or one body value in some days, in the shape of answers.js, or null (then the other rules of the
 * app try). q: the question, folded; d: what `loadSport` read. A body value without a period of its own stays with the fixed questions of
 * zahlenfragen.js (the last 7 days).
 */
export function sportAnswer(q, d) {
  if (!d?.all || !d.today) return null;
  const p = periodIn(q, d.today);
  if (!asksNumber(q)) return null;
  const s = sportIn(q, d.acts ?? []);
  if (s === 'all') return allCard(d, p);
  if (s) return sportCard(q, s, d, p);
  const body = bodyIn(q);
  if (body && p.given) return bodyCard(body, d, p);
  return null;
}
