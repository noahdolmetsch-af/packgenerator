/**
 * «Motivierende Sätze aus deinen eigenen Zahlen» (Noah «4a» 07.12.2026, Thread «App reagiert auf jeden Haken», Schritt 3, `docs/decisions/app-reagiert-haken-saetze.md`):
 * after an activity the card «Letzte Aktivität» may say one short sentence that only repeats a fact of the person's own list of activities
 * (flow/abgeschlossen.js, the last 120 days): the longest distance, the most climbing, the Nth day of the month, the Nth week in a row. Observation only:
 * nothing is graded, nobody is praised or scolded, no quote, no text from outside, no AI. A sentence appears only when enough is behind it.
 *
 * 8 kinds of facts with 3 wordings each (24 templates); the wording is chosen by the day of the activity (an anchor, no memory, so it never flips on a reload).
 * Records win over the calm counts (rang.js: `rekord` above `satz`); the strongest one line of the whole place still wins in the end.
 * Pure: no database, no clock, the texts go through t(). Tested in tests/rueckmeldung-saetze.test.js.
 */
import { t, num, locale } from '../i18n.svelte.js';
import { addDays, daysBetween } from '../flow.js';
import { mondayOf } from '../flow/hakenverlauf.js';
import { dauerSek } from '../dauer.js';

/** The rows that count: the days of the window (abgeschlossen-lesen.js reads 120 days, a bit more than 4 months). */
export const WINDOW_DAYS = 120;
/** A record needs this many earlier rows of the same sport with the same number, or it only says «the longest of three». */
export const MIN_BEFORE = 5;
/** A count is said from this many days, weeks or weekdays. */
export const MIN_COUNT = 3;

const fin = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null);

/** The sport of a row as a key: bike and run are one sport each, everything else by its own type or name. */
export function sportKey(r) {
  if (!r) return '';
  if (r.kind === 'bike' || r.kind === 'run') return r.kind;
  return String(r.type || r.exType || r.name || r.kind || '').trim().toLowerCase();
}

/** The word for the sport in a sentence («Velo», «Lauf», or the name of the sport); '' when there is none. */
export function sportWord(r) {
  if (!r) return '';
  if (r.kind === 'bike') return t('Bike|sportword');
  if (r.kind === 'run') return t('Run|sportword');
  return r.fromTick || r.fromWatch ? String(r.name ?? '').trim() : '';
}

const hash = (s) => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};
/** The wording of a fact: one of its variants, chosen by the activity (day and id), so the same activity always says the same. */
const pick = (variants, row, fact) => variants[hash(`${row.day}|${row.id ?? ''}|${fact}`) % variants.length];

const dayName = (day) => new Date(`${day}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'long', timeZone: 'UTC' });
const distinctDays = (rows) => [...new Set(rows.map((r) => r.day))];

/** The earlier rows of the same sport inside the window (the row itself and later ones left out), newest first. */
export function sameBefore(rows = [], row) {
  const key = sportKey(row);
  if (!key) return [];
  return rows.filter((r) => r !== row && r.id !== row.id && sportKey(r) === key && r.day <= row.day && daysBetween(r.day, row.day) <= WINDOW_DAYS);
}

/** The facts that hold for this row: [{ kind, fact, text }]. */
function facts(row, before) {
  const sport = sportWord(row);
  const days = distinctDays([row, ...before]).sort();
  const ym = row.day.slice(0, 7);
  const out = [];

  // records: the own number is higher than the same number of every earlier row of the sport (and there are enough earlier rows)
  const rec = (fact, value, key, variants) => {
    const prior = before.map((r) => fin(r[key])).filter((v) => v != null);
    if (value == null || prior.length < MIN_BEFORE || !(value > Math.max(...prior))) return;
    out.push({ kind: 'rekord', fact, text: pick(variants(), row, fact) });
  };
  const km = fin(row.km);
  rec('km', km, 'km', () => {
    const v = { km: num(Math.round(km * 10) / 10) };
    return [t('Your longest distance in 4 months: {km} km.', v), t('{km} km: further than any other in the last 4 months.', v), t('The longest distance of the last 4 months: {km} km.', v)];
  });
  const hm = fin(row.hm);
  rec('hm', hm, 'hm', () => {
    const v = { hm: num(Math.round(hm)) };
    return [t('The most climbing in 4 months: {hm} m.', v), t('{hm} m of climbing: the most of the last 4 months.', v), t('No day with more climbing in 4 months: {hm} m.', v)];
  });
  const sec = fin(row.movingS);
  rec('time', sec, 'movingS', () => {
    const v = { time: dauerSek(sec) };
    return [t('Your longest time in 4 months: {time}.', v), t('{time}: the longest of the last 4 months.', v), t('{time} on the way: not so long for 4 months.', v)];
  });

  // calm counts
  const monthDays = days.filter((d) => d.startsWith(ym));
  if (sport && monthDays.length >= MIN_COUNT) {
    const n = monthDays.length;
    out.push({ kind: 'satz', fact: 'monat', text: pick([
      t('Day {n} with {sport} this month.', { n, sport }),
      t('Already {n} days with {sport} this month.', { n, sport }),
      t('This month: {n} days with {sport}.', { n, sport }),
    ], row, 'monat') });
  }
  // weeks in a row: the week of the row and the weeks before, each with a day of this sport
  if (sport) {
    let wk = 0;
    for (let mon = mondayOf(row.day); days.some((d) => d >= mon && d < addDays(mon, 7)); mon = addDays(mon, -7)) wk++;
    if (wk >= MIN_COUNT) {
      out.push({ kind: 'satz', fact: 'woche', text: pick([
        t('Week {n} in a row with {sport}.', { n: wk, sport }),
        t('{n} weeks in a row, {sport} every week.', { n: wk, sport }),
        t('{sport} in every one of the last {n} weeks.', { n: wk, sport }),
      ], row, 'woche') });
    }
    // the same weekday, weeks in a row
    let w = 0;
    for (let d = row.day; days.includes(d); d = addDays(d, -7)) w++;
    if (w >= MIN_COUNT) {
      const day = dayName(row.day);
      out.push({ kind: 'satz', fact: 'wochentag', text: pick([
        t('The {n}th {day} in a row with {sport}.', { n: w, day, sport }),
        t('{day} is your {sport} day: {n} in a row.', { n: w, day, sport }),
        t('Already {n} weeks in a row on {day}.', { n: w, day }),
      ], row, 'wochentag') });
    }
    // this month against the whole last month
    const lastYm = addDays(`${ym}-01`, -1).slice(0, 7);
    const m = days.filter((d) => d.startsWith(lastYm)).length;
    const n = monthDays.length;
    if (m >= MIN_COUNT && n >= MIN_COUNT && n >= Math.ceil(m * 0.75)) {
      out.push({ kind: 'satz', fact: 'vormonat', text: pick([
        t('Last month there were {m} days with {sport}, this month already {n}.', { m, n, sport }),
        t('{n} days with {sport} so far, in all of last month: {m}.', { m, n, sport }),
        t('This month {n}, last month {m}: days with {sport}.', { m, n, sport }),
      ], row, 'vormonat') });
    }
    // round numbers of days in the window
    if (days.length >= 10 && days.length % 10 === 0) {
      out.push({ kind: 'satz', fact: 'jubilaeum', text: pick([
        t('Your {n}th {sport} day of the last 4 months.', { n: days.length, sport }),
        t('{n} days with {sport} in the last 4 months.', { n: days.length, sport }),
        t('Already {n} times {sport} in 4 months.', { n: days.length, sport }),
      ], row, 'jubilaeum') });
    }
  }
  return out;
}

/**
 * The candidates { kind: 'rekord' | 'satz', text } for one activity. rows: the list of activities (newest first, the window), row: the shown one.
 * At most one candidate per kind; the records come with their own wording, the calm counts rotate by the day of the activity.
 */
export function kandidatenSaetze({ row, rows = [] } = {}) {
  if (!row?.day || !sportKey(row)) return [];
  const before = sameBefore(rows, row);
  const list = facts(row, before);
  const out = [];
  for (const kind of ['rekord', 'satz']) {
    const of = list.filter((f) => f.kind === kind);
    if (of.length) out.push({ kind, text: of[hash(`${row.day}|${row.id ?? ''}|${kind}`) % of.length].text });
  }
  return out;
}
