/**
 * «Protokoll» of the meditation (Noah 23.12.2026 «1c 2b 3a», Thread «Länger meditiert automatisch erfassen», `docs/decisions/meditations-protokoll.md`):
 * every finished meditation as ONE row of a table — date, exercise, length, what you planned, how long you sat on, depth, mood, pulse, place, what helped, note.
 * The same table part as «Alle Aktivitäten» (ui/DatenTabelle.svelte) and the same file for Excel (`csv` of alle-aktivitaeten.js).
 *
 * The rows are the log rows of the Sitzungen page (`logRows` of flowmed.js: the log entry and its session record) with the pulse rows of the watch (medpuls.js: before → lowest).
 * Nothing is calculated again here: the length is the log entry's minutes, the time after the gong is `extraSecOf` (laenger.js), the lowest pulse is `tiefOf` (pulstief.js),
 * the drop is `dropOf` (medpuls.js). Only reading; observation only (pure; tests/medprotokoll.test.js). The words of ids (kind, mood, place, what helped, template) come in as `labels`.
 */
import { tickClock } from './tick-gleich.js';
import { extraSecOf, clockOf } from './laenger.js';
import { tiefOf } from './pulstief.js';
import { dropOf } from './medpuls.js';

const num = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null);
const same = (x) => x;

/**
 * The rows of the table, newest first (the order of `logRows`): { id, day, at, time, endTime, art (id of the kind), title (its words), min, target, extraSec, depth, before (mood before),
 * after (moods after), pre, low, drop, place, helped, tpl, note, longer (true when you sat on) }.
 * `rows` are the log rows up to today, `pulsBy` is a Map id → pulse row of the watch, `labels` = { art(row), mood(id), place(id), helped(id), tpl(row) }.
 */
export function protokollZeilen({ rows = [], pulsBy = new Map(), labels = {} } = {}) {
  const L = { art: (r) => r.art ?? '', mood: same, place: same, helped: same, tpl: () => '', ...labels };
  return rows.map((r) => {
    const s = r.s ?? null;
    const p = pulsBy.get(r.id) ?? null;
    const extra = s ? extraSecOf(s) : 0;
    return {
      id: r.id,
      day: r.day,
      at: r.at ?? null,
      time: r.at ? tickClock(r.at) : '',
      endTime: s?.endAt ? tickClock(s.endAt) : '',
      art: r.art ?? '',
      title: L.art(r) || '',
      min: r.min || 0,
      target: num(s?.target),
      extraSec: extra > 0 ? extra : 0,
      depth: r.depth ?? null,
      before: s?.moodBefore ? L.mood(s.moodBefore) : '',
      after: (r.moods ?? []).map((m) => L.mood(m)).join(', '),
      pre: p?.pre ?? null,
      low: p ? (tiefOf(p) ?? null) : null,
      drop: p ? (dropOf(p) ?? null) : null,
      place: r.place ? L.place(r.place) : '',
      helped: (r.helped ?? []).map((h) => L.helped(h)).join(', '),
      tpl: r.tplId ? L.tpl(r) : '',
      note: r.note || '',
      longer: extra > 0,
    };
  });
}

/** The filter: { art: id | '', longer: bool, note: bool, month: 'YYYY-MM' | '', q: text } — a text finds the kind, the note, the place and what helped. */
export function protokollFilter(zeilen, f = {}) {
  const q = String(f.q ?? '').trim().toLowerCase();
  return zeilen.filter((z) => {
    if (f.art && z.art !== f.art) return false;
    if (f.longer && !z.longer) return false;
    if (f.note && !z.note) return false;
    if (f.month && !z.day.startsWith(f.month)) return false;
    if (q && !`${z.title} ${z.note} ${z.place} ${z.helped} ${z.after} ${z.before}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

/** The line above the table: how many, together how long, the mean depth over those with one and how often you sat on. It counts only the rows chosen. */
export function protokollSumme(zeilen) {
  let min = 0;
  let dSum = 0;
  let dN = 0;
  let longer = 0;
  for (const z of zeilen) {
    min += z.min || 0;
    if (z.depth) {
      dSum += z.depth;
      dN++;
    }
    if (z.longer) longer++;
  }
  return { n: zeilen.length, min, depth: dN ? Math.round((dSum / dN) * 10) / 10 : null, longer };
}

/**
 * The columns (every one is shown from the start, Noah «2b»; «Spalten» switches off what you do not want). `get(row)` is the raw value for sorting, `csv(row)` the value in the file
 * (minutes, seconds, 1–5, the pulse as numbers). `label` is an English key for t().
 */
export const MED_COLS = [
  { key: 'date', label: 'Date|log', std: true, get: (r) => r.at ?? r.day, csv: (r) => `${r.day}${r.time ? ` ${r.time}` : ''}` },
  { key: 'name', label: 'Exercise|log', std: true, name: true, get: (r) => r.title, csv: (r) => r.title },
  { key: 'time', label: 'Time|duration', std: true, num: true, get: (r) => r.min, csv: (r) => (r.min ? r.min : '') },
  { key: 'target', label: 'Planned', std: true, num: true, get: (r) => r.target ?? 0, csv: (r) => r.target ?? '' },
  { key: 'longer', label: 'After the gong|col', std: true, num: true, get: (r) => r.extraSec, csv: (r) => (r.extraSec ? r.extraSec : '') },
  { key: 'end', label: 'Got up at', std: true, get: (r) => r.endTime, csv: (r) => r.endTime },
  { key: 'depth', label: 'Depth|log', std: true, num: true, get: (r) => r.depth ?? 0, csv: (r) => r.depth ?? '' },
  { key: 'before', label: 'Mood before', std: true, get: (r) => r.before, csv: (r) => r.before },
  { key: 'after', label: 'Mood after', std: true, get: (r) => r.after, csv: (r) => r.after },
  { key: 'pre', label: 'Pulse before', std: true, num: true, get: (r) => r.pre ?? 0, csv: (r) => r.pre ?? '' },
  { key: 'low', label: 'Lowest pulse|col', std: true, num: true, get: (r) => r.low ?? 0, csv: (r) => r.low ?? '' },
  { key: 'drop', label: 'Pulse drop', std: true, num: true, get: (r) => r.drop ?? 0, csv: (r) => r.drop ?? '' },
  { key: 'place', label: 'Place|log', std: true, get: (r) => r.place, csv: (r) => r.place },
  { key: 'helped', label: 'What helped', std: true, wide: true, get: (r) => r.helped, csv: (r) => r.helped },
  { key: 'tpl', label: 'Template|log', std: true, get: (r) => r.tpl, csv: (r) => r.tpl },
  { key: 'note', label: 'Note|log', std: true, wide: true, get: (r) => r.note, csv: (r) => r.note },
];
export const MED_STD = MED_COLS.filter((c) => c.std).map((c) => c.key);

/** The column of a «+3:25» cell: the time after the gong as minutes and seconds. */
export const longerText = (r) => (r.extraSec ? `+${clockOf(r.extraSec)}` : '');
