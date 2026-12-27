/**
 * «Alle Aktivitäten» (Noah 23.12.2026 «1c 2a 3a 4abcd 5a», Thread «Alle Aktivitäten als Tabelle zeigen», `docs/decisions/alle-aktivitaeten.md`):
 * the rows of the page `#/flow/alle` — everything done, newest first, as ONE table with columns the person chooses.
 *
 * The rows are the list of `abgeschlossen.js` (Strava, the watch, the sports ticked by hand; the same list as Training › Aktivitäten and the card
 * «Letzte Aktivität» on Heute), plus the quiet things (meditation, sauna: ring «mind» and «rest», `ruheRows`), each with the resting pulse of its day and
 * the sleep of the night before (healthDays), a note, and the sport it belongs to (`sportOf`: Strava, the watch and a tick of the same sport are ONE sport).
 * Only reading: nothing is saved here. The sums of a choice (`summe`) say what they count (the rows chosen), the csv (`csv`) writes the chosen columns.
 * Pure; tests/alle-aktivitaeten.test.js. The reading of the tables is in abgeschlossen-lesen.js.
 */
import { abgeschlossen } from './abgeschlossen.js';
import { normAct } from '../flow.js';
import { actFor } from '../stravaticks.js';
import { prefsOf, TICKS_KEY } from '../stravaticks.js';
import { typeOf, actFor as watchActFor } from './fitbittraining.js';
import { tickClock } from './tick-gleich.js';
import { byNewest } from '../training.js';

/** Which rings are the quiet things («Ruhe»): meditation (mind) and sauna (rest); «Alltag» (brushing teeth) is no activity. */
export const RUHE_RINGS = ['mind', 'rest'];

const num = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null);

/** The quiet things done (ticks of acts in the rings «mind» and «rest»), as rows like those of `abgeschlossen`: { id, day, time, actId, movingS, ruhe: true, fromTick: true }. */
export function ruheRows({ log = [], acts = [] } = {}) {
  const byId = new Map(acts.map((a) => [a.id, normAct(a)]));
  const out = [];
  for (const e of log) {
    const a = byId.get(e?.actId);
    if (!a || !RUHE_RINGS.includes(a.ring) || e.src === 'tp' || !e.day) continue;
    const min = num(e.min);
    out.push({
      id: e.id,
      day: e.day,
      time: e.at ? tickClock(e.at) : '12:00',
      actId: a.id,
      name: '',
      kind: 'other',
      movingS: min ? min * 60 : 0,
      km: 0,
      hm: null,
      hrAvg: null,
      ...(e.feel ? { feel: e.feel } : {}),
      ...(typeof e.note === 'string' && e.note.trim() ? { note: e.note.trim() } : {}),
      fromTick: true,
      ruhe: true,
    });
  }
  return out;
}

/**
 * The sport of a row: { key, actId|null, label (English key or the person's own act name), own: true when the label is a name the person typed }.
 * Strava, the watch and a tick of the same sport share the act, so «Tennis» is one chip.
 */
export function sportOf(row, { acts = [], map = {}, log = [] } = {}) {
  const live = acts.map(normAct);
  const byId = new Map(live.map((a) => [a.id, a]));
  let actId = null;
  if (row.fromTick) actId = row.actId ?? null;
  else if (row.fromWatch) {
    const k = typeOf({ name: row.name, type: row.exType, km: row.exKm });
    actId = k ? watchActFor(k.key, live, log) : null;
  } else actId = actFor({ type: row.type, trainer: row.trainer }, live, map) || null;
  const act = actId ? byId.get(actId) : null;
  if (act) return { key: `act:${act.id}`, actId: act.id, label: act.nameDe || act.name, own: true };
  const t0 = String(row.type ?? row.exType ?? row.name ?? '').trim() || 'other';
  // A watch workout without an act of its own: its key stays the raw type, its label is the name the watch wrote («Schwimmen»), not «SWIMMING» or «ROWING_MACHINE» (Gesamttest 24.12.2026).
  const label = row.fromWatch && String(row.name ?? '').trim() ? String(row.name).trim() : t0;
  return { key: `type:${t0}`, actId: null, label, own: false, typeKey: row.type ?? null };
}

/** Is this row a race (Strava's workout type «race», or «Rennen» / «Race» in the name)? */
export const isRace = (row) => row.workout === 'race' || /\b(rennen|race|marathon|gran ?fondo)\b/i.test(String(row.name ?? ''));

/** healthDays rows → { [date]: row }. */
const byDate = (health) => new Map(health.map((h) => [h.date, h]));
const addDay = (d, n) => {
  const x = new Date(`${d}T12:00:00Z`);
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};

/**
 * Every row of the page: { ...row, sport, race, rhr (resting pulse of the day), sleepMin (the night before: the row of the day itself, Fitbit's night ends that morning),
 * note }. `input` is what `readAbgeschlossen` gives (activities, acts, log, health, declined, set).
 */
export function alleZeilen(input = {}) {
  const { acts = [], log = [], health = [], set = {} } = input;
  const base = abgeschlossen(input);
  const quiet = ruheRows({ log, acts });
  const h = byDate(health);
  const ctx = { acts, log, map: prefsOf(set[TICKS_KEY]).map };
  const noteOf = new Map(log.filter((e) => typeof e.note === 'string' && e.note.trim()).map((e) => [e.id, e.note.trim()]));
  const rows = [...base, ...quiet].map((r) => {
    const day = h.get(r.day);
    const sleep = num(day?.sleep?.asleepMin);
    const note = r.note || (typeof r.note === 'string' ? r.note : '') || noteOf.get(r.id) || '';
    return {
      ...r,
      sport: sportOf(r, ctx),
      race: isRace(r),
      rhr: num(day?.restingHr),
      sleepMin: sleep,
      note,
    };
  });
  return rows.sort(byNewest);
}

/** The chips: [{ key, label, n }] — «Rennen» and «Ruhe» and one chip per sport, the biggest first. */
export function sportChips(rows) {
  const n = new Map();
  for (const r of rows) {
    const k = r.sport.key;
    const cur = n.get(k) ?? { key: k, sport: r.sport, n: 0, ruhe: !!r.ruhe };
    cur.n++;
    n.set(k, cur);
  }
  return [...n.values()].sort((a, b) => b.n - a.n || String(a.sport.label).localeCompare(String(b.sport.label)));
}

/**
 * The filter: { sport: key | '', race: bool, ruhe: bool, q: text, from: 'YYYY-MM-DD' | '', to: '' }.
 * A text finds the name, the sport and the note.
 */
export function filtere(rows, f = {}, nameOf = (r) => '') {
  const q = String(f.q ?? '').trim().toLowerCase();
  return rows.filter((r) => {
    if (f.sport && r.sport.key !== f.sport) return false;
    if (f.race && !r.race) return false;
    if (f.ruhe && !r.ruhe) return false;
    if (f.from && r.day < f.from) return false;
    if (f.to && r.day > f.to) return false;
    if (q && !`${nameOf(r)} ${r.sport.label} ${r.note ?? ''}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

/**
 * The sums of the rows chosen (the line above the table): how many, time, km, climb and the mean pulse over the rows that have one.
 * It counts only the rows in the choice, and says so: a label that names the choice is the caller's job.
 */
export function summe(rows) {
  let s = 0;
  let km = 0;
  let hm = 0;
  let hrSum = 0;
  let hrN = 0;
  for (const r of rows) {
    s += num(r.movingS) ?? 0;
    km += num(r.km) ?? 0;
    hm += num(r.hm) ?? 0;
    if (num(r.hrAvg)) {
      hrSum += Number(r.hrAvg);
      hrN++;
    }
  }
  return { n: rows.length, min: Math.round(s / 60), km: Math.round(km * 10) / 10, hm: Math.round(hm), hr: hrN ? Math.round(hrSum / hrN) : null };
}

/**
 * The columns. `get(row)` is the raw value (for sorting and the csv), `fmt` only on the page. Standard: the ones set `std` (Datum, Aktivität, Zeit, km, Hm, Ø Puls, Ruhepuls);
 * «Spalten wählen» switches the others on. `label` is an English key for t().
 */
export const COLS = [
  { key: 'date', label: 'Date', std: true, get: (r) => `${r.day} ${r.time}`, csv: (r) => `${r.day} ${r.time}` },
  { key: 'name', label: 'Activity|one', std: true, get: (r) => r.title ?? '', csv: (r) => r.title ?? '' },
  { key: 'time', label: 'Time|duration', std: true, num: true, get: (r) => num(r.movingS) ?? 0, csv: (r) => (num(r.movingS) ? Math.round(r.movingS / 60) : '') },
  { key: 'km', label: 'km', std: true, num: true, get: (r) => num(r.km) ?? 0, csv: (r) => (num(r.km) ? r.km : '') },
  { key: 'hm', label: 'Hm|short', std: true, num: true, get: (r) => num(r.hm) ?? 0, csv: (r) => (num(r.hm) ? r.hm : '') },
  { key: 'hr', label: 'Ø heart rate', std: true, num: true, get: (r) => num(r.hrAvg) ?? 0, csv: (r) => num(r.hrAvg) ?? '' },
  { key: 'rhr', label: 'Resting pulse', std: true, num: true, get: (r) => r.rhr ?? 0, csv: (r) => r.rhr ?? '' },
  { key: 'sleep', label: 'Sleep before', num: true, get: (r) => r.sleepMin ?? 0, csv: (r) => (r.sleepMin ? Math.round(r.sleepMin) : '') },
  { key: 'zones', label: 'Time in heart rate zones', get: () => 0, csv: () => '' },
  { key: 'hrmax', label: 'Max heart rate', num: true, get: (r) => num(r.hrMax) ?? 0, csv: (r) => num(r.hrMax) ?? '' },
  { key: 'watt', label: 'Ø power', num: true, get: (r) => num(r.wAvg) ?? 0, csv: (r) => num(r.wAvg) ?? '' },
  { key: 'np', label: 'Normalized power', num: true, get: (r) => num(r.wNorm) ?? 0, csv: (r) => num(r.wNorm) ?? '' },
  { key: 'kcal', label: 'Calories', num: true, get: (r) => num(r.kcal ?? r.kj) ?? 0, csv: (r) => num(r.kcal ?? r.kj) ?? '' },
  { key: 'speed', label: 'Ø speed', num: true, get: (r) => speedOf(r) ?? 0, csv: (r) => speedOf(r) ?? '' },
  { key: 'cad', label: 'Cadence', num: true, get: (r) => num(r.cad) ?? 0, csv: (r) => num(r.cad) ?? '' },
  { key: 'temp', label: 'Temperature', num: true, get: (r) => (Number.isFinite(r.tempAvg) ? r.tempAvg : 0), csv: (r) => (Number.isFinite(r.tempAvg) ? r.tempAvg : '') },
  { key: 'gear', label: 'Bike', get: (r) => r.gearName ?? '', csv: (r) => r.gearName ?? '' },
  { key: 'feel', label: 'How was it', get: (r) => r.feel ?? '', csv: (r) => r.feel ?? '' },
  { key: 'note', label: 'Note', std: true, get: (r) => r.note ?? '', csv: (r) => r.note ?? '' },
  { key: 'source', label: 'Source', get: (r) => r.quelle ?? '', csv: (r) => r.quelle ?? '' },
];
export const STD_COLS = COLS.filter((c) => c.std).map((c) => c.key);

/** km/h over the moving time; null without a distance or time. */
export function speedOf(r) {
  const s = num(r.movingS);
  const km = num(r.km);
  return s && km ? Math.round((km / (s / 3600)) * 10) / 10 : null;
}

/** The columns chosen: only known keys in the order of COLS; the standard when nothing (valid) is saved. */
export function colsOf(saved, all = COLS, std = STD_COLS) {
  const want = Array.isArray(saved) ? all.filter((c) => saved.includes(c.key)).map((c) => c.key) : [];
  return want.length ? want : std;
}

/** One cell of the csv text: a semicolon file for Excel (Swiss), quotes doubled. */
const cell = (v) => {
  const s = String(v ?? '');
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
/** The rows with the columns chosen as csv text (semicolons, a line per row; time in minutes, km, Hm …). `heads` are the translated column names; `all` the columns to choose from (the meditation log brings its own). */
export function csv(rows, keys, heads = {}, all = COLS) {
  const cols = keys.map((k) => all.find((c) => c.key === k)).filter(Boolean);
  const lines = [cols.map((c) => cell(heads[c.key] ?? c.label)).join(';')];
  for (const r of rows) lines.push(cols.map((c) => cell(c.csv(r))).join(';'));
  return `\ufeff${lines.join('\r\n')}\r\n`;
}
