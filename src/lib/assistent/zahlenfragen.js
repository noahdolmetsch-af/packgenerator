/**
 * «Frag deine Daten» (Noah «1 alle 4 ideen jetzt, 4a» 10.12.2026, `docs/decisions/ki-frag-daten.md`): feste Fragen zu den Zahlen der
 * Woche, und die kurze Zahlenliste, die mit Noahs Haken zu Gemini darf. Nichts wird hier selbst gerechnet: die Stunden einer Woche
 * kommen aus der gemeinsamen Wochenrechnung (`training/wochenzahlen.js` doneWeek), Schlaf, Ruhepuls und HFV aus der gemeinsamen
 * Tabelle der Körperwerte (`messwerte.js` weekNumbers). Reine Funktionen; `loadZahlen` liest nur.
 */
import { t, tn, num } from '../i18n.svelte.js';
import { dauer, dauerSek } from '../dauer.js';
import { dayTable, weekNumbers, shown } from '../messwerte.js';
import { loadWeekData, doneWeek } from '../training/wochenzahlen.js';
import { mondayOf, shiftDay } from '../training.js';

/** Weeks of training hours in the list for Gemini (full weeks before this one). */
export const LIST_WEEKS = 8;
/** The most characters of the list: the question and the list together stay under the server's 1500. */
export const LIST_MAX = 900;

const units = (n) => tn(n, '{n} unit', '{n} units');
const has = (q, words) => words.some((w) => q.includes(w));
const HOW_MUCH = ['wie viel', 'wieviel', 'wie viele', 'wie lange', 'how much', 'how many', 'how long'];
const TRAIN = ['training', 'trainier', 'stunden', 'bewegt', 'sport', 'hours', 'exercise', 'trained', 'workout'];
const WEEK = ['woche', 'week'];
const SLEEP = ['schlaf', 'geschlafen', 'sleep', 'slept'];
/** Sleep, but not the sleeping bag or mat («schlafsak» typed in the search is gear). */
const SLEEP_RE = /schlaf(?!s[a-z]*ack|sak|matte|platz|zimmer|zeug)|sleep(?!ing ?(bag|mat))|slept/;
const FORM = /\bmu(e)?de\b|mu(e)?digkeit|erschopft|erschoepft|ausgeruht|\berholt\b|wie geht(s| es) mir|wie fuhle|wie fuehle|soll ich (heute )?(trainieren|fahren|sport)|kann ich (heute )?(trainieren|hart)|\btired\b|recovered|how am i|should i (train|ride)/;
const WEEK_HOW = /wie (war|lief|ging)|bilanz|ruckblick|rueckblick|zusammenfassung|how (was|did)/;
const RHR = ['ruhepuls', 'resting pulse', 'resting heart'];
const HRV = ['hfv', 'hrv', 'herzfrequenzvariab'];

/** The kind of fixed question a (folded) question is: 'form' | 'week' | 'hours' | 'sleep' | 'rhr' | 'hrv' | null. */
export function zahlenKind(q) {
  const s = String(q ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  // «Suche versteht Sätze» (Noah «1b» 19.12.2026): «Bin ich müde?», «Wie geht es mir?», «Soll ich heute trainieren?» compare the body with the weeks before (observation only)
  if (FORM.test(s)) return 'form';
  if (has(s, HRV)) return 'hrv';
  if (has(s, RHR)) return 'rhr';
  if (SLEEP_RE.test(s) && !/(draussen|outdoor|zelt|biwak|bivouac|\btent\b|camp)/.test(s)) return 'sleep';
  if (has(s, WEEK) && has(s, TRAIN) && (has(s, HOW_MUCH) || has(s, ['trainiert', 'trained', 'bewegt']))) return 'hours';
  // «Wie war meine Woche?»: the hours of the week with the body values
  if (has(s, WEEK) && WEEK_HOW.test(s)) return 'week';
  return null;
}
export const asksZahlen = (q) => zahlenKind(q) != null;

/** Reads what the numbers need: the week data of the shared week calculation and the table of body values. Only reading. */
export async function loadZahlen(db, today) {
  const [week, health] = await Promise.all([loadWeekData(db, today), db.healthDays.toArray()]);
  return { today, week, table: dayTable({ health }) };
}

/** The numbers: { thisWeek: { secs, n }, lastWeek, weeks: [secs of the full weeks, oldest first], body: [{ key, now, base }] }. */
export function zahlenOf(z) {
  const monday = mondayOf(z.today);
  const week = (m) => {
    const d = doneWeek(z.week, m);
    return d ? { secs: d.secs, n: d.n } : null;
  };
  return {
    monday,
    thisWeek: week(monday),
    lastWeek: week(shiftDay(monday, -7)),
    weeks: Array.from({ length: LIST_WEEKS }, (_, k) => week(shiftDay(monday, -7 * (LIST_WEEKS - k)))?.secs ?? null),
    body: weekNumbers(z.table, z.today, ['sleep', 'rhr', 'hrv']).map((r) => ({ key: r.key, now: r.now, base: r.base })),
  };
}

const bodyRow = (n, key) => n.body.find((b) => b.key === key);

/** The answer to a fixed question, in the shape of answers.js ({ kind, title, lines, link }), or null. */
export function zahlenAnswer(q, z) {
  const kind = zahlenKind(q);
  if (!kind || !z) return null;
  const n = zahlenOf(z);
  const link = { label: t('Open the week'), href: '#/auswerten/woche' };
  const f = (key, v) => (key === 'sleep' ? dauer(v) : shown(key, v, num));
  const NAME = { sleep: t('Night sleep'), rhr: t('Resting pulse'), hrv: t('HRV') };
  // how a value of the last 7 days stands against the 4 weeks before; only words, no advice (health is observation only)
  const vs = (r) => {
    if (r.base == null || !r.base) return '';
    const pct = Math.round(((r.now - r.base) / r.base) * 100);
    if (Math.abs(pct) <= 5) return t('as usual|body');
    return pct > 0 ? t('higher than usual') : t('lower than usual');
  };
  const bodyLines = () => ['sleep', 'rhr', 'hrv'].map((k) => ({ k, r: bodyRow(n, k) })).filter((x) => x.r?.now != null).map(({ k, r }) => t('{what}: {v}, {how} (the 4 weeks before: {base})', { what: NAME[k], v: f(k, r.now), how: vs(r) || '–', base: r.base != null ? f(k, r.base) : '–' }));
  if (kind === 'form') {
    const lines = bodyLines();
    if (!lines.length) return { kind: 'zahlen', title: t('No body values in the last 7 days.'), lines: [t('They come from your Fitbit; connect it under Me › Connections.')], link: { label: t('Open connections'), href: '#/me/connections' } };
    return { kind: 'form', title: t('Your body in the last 7 days, against the 4 weeks before:'), lines: [...lines, t('What today suits stands in «For today» on Today.')], link: { label: t('Open form and recovery'), href: '#/flow/form' } };
  }
  if (kind === 'week') {
    if (!n.thisWeek) return null;
    const lines = [];
    if (n.lastWeek?.secs) lines.push(t('Last week (Mon to Sun): {time} in {u}.', { time: dauerSek(n.lastWeek.secs), u: units(n.lastWeek.n) }));
    lines.push(...bodyLines());
    return { kind: 'week', title: t('This week so far (Mon to today): {time} in {u}.', { time: dauerSek(n.thisWeek.secs), u: units(n.thisWeek.n) }), lines, link: { label: t('Open the week review'), href: '#/auswerten/woche' } };
  }
  if (kind === 'hours') {
    if (!n.thisWeek) return null;
    const lines = [];
    if (n.lastWeek?.secs) lines.push(t('Last week (Mon to Sun): {time} in {u}.', { time: dauerSek(n.lastWeek.secs), u: units(n.lastWeek.n) }));
    lines.push(t('Counted: what you ticked and what your watch recorded, every unit once (the same number as on Today and in the week review).'));
    return { kind: 'zahlen', title: t('This week so far (Mon to today): {time} in {u}.', { time: dauerSek(n.thisWeek.secs), u: units(n.thisWeek.n) }), lines, link };
  }
  const row = bodyRow(n, kind);
  const name = { sleep: t('Night sleep'), rhr: t('Resting pulse'), hrv: t('HRV') }[kind];
  if (row?.now == null) return { kind: 'zahlen', title: t('No {what} in the last 7 days.', { what: name }), lines: [t('It comes from your Fitbit; connect it under Me › Connections.')], link: { label: t('Open connections'), href: '#/me/connections' } };
  const lines = [row.base != null ? t('The 4 weeks before: on average {v}.', { v: f(kind, row.base) }) : t('Not enough days before to compare.')];
  return { kind: 'zahlen', title: t('{what}, last 7 days: on average {v}.', { what: name, v: f(kind, row.now) }), lines, link };
}

/**
 * The list of numbers that goes to Gemini only with the tick, as lines of text: only numbers made by the app, never names, places,
 * photos, notes or the backup. Shown whole before it is sent. → array of lines (empty when there is nothing).
 */
export function zahlenListe(z) {
  const n = zahlenOf(z);
  const lines = [];
  const hours = n.weeks.map((s) => (s == null ? '-' : (s / 3600).toFixed(1)));
  if (n.weeks.some((s) => s) || n.thisWeek?.secs) lines.push(t('Training hours per week (full weeks, oldest first): {list}', { list: hours.join(', ') }));
  if (n.thisWeek?.secs) lines.push(t('This week so far: {h} h in {u}', { h: (n.thisWeek.secs / 3600).toFixed(1), u: units(n.thisWeek.n) }));
  const f = (key, v) => (key === 'sleep' ? dauer(v) : shown(key, v, num));
  for (const [key, name] of [['sleep', t('Night sleep')], ['rhr', t('Resting pulse')], ['hrv', t('HRV')]]) {
    const r = bodyRow(n, key);
    if (r?.now != null) lines.push(t('{what}, last 7 days: {v}{base}', { what: name, v: f(key, r.now), base: r.base != null ? t(' (the 4 weeks before: {v})', { v: f(key, r.base) }) : '' }));
  }
  let out = '';
  return lines.filter((l) => (out.length + l.length + 1 <= LIST_MAX ? ((out += `${l}\n`), true) : false));
}

/** The most characters of the question when the list goes along (the server takes 1500 in all). */
export const ASK_MAX = 1500;

/**
 * The whole text that goes to Gemini when Noah ticks «send my numbers»: his question, then the list. The page shows exactly this
 * before anything is sent. → { text, fits } (fits is false when it would be too long for the server; nothing is cut).
 */
export function geminiText(question, lines) {
  const q = String(question ?? '').trim();
  const text = lines?.length ? `${q}\n\n${t('My numbers, made by the app (no names, places, photos or notes):')}\n${lines.join('\n')}` : q;
  return { text, fits: text.length <= ASK_MAX };
}
