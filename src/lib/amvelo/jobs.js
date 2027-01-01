/**
 * «Am Velo gemacht» (Noah 29.12.2026 «1a, b und d, 2a, 3a, 4a, 5a b c», docs/decisions/am-velo-gemacht.md): one window in which you say
 * what you did on a bike (chain lubed, bike washed, sealant, tyres pumped, or something else), on which bike and when. It writes what the
 * buttons of Today and the search write (quickcare.js quickLog: the part's history with date and km; the wash list `bike.washes`), plus one
 * new list for «something else»: `bike.jobs` [{ date, km, text, by }]. Nothing is a new table.
 * Pure functions, tested in tests/amvelo.test.js; the database side is record.js.
 */
import { quickLog } from '../quickcare.js';
import { partInfo } from '../care.js';
import { lastBikeId } from '../dayride.js';
import { activeBikes } from '../bikeretire.js';
import { sortBikes } from '../bikes.js';

/** The jobs of the window, in this order (Noah 3a). key: what it is; kind: what quickLog writes ('other' has its own list). */
export const JOBS = [
  { key: 'chain', kind: 'chain', name: 'Chain lubed|job' },
  { key: 'wash', kind: 'wash', name: 'Bike washed|job' },
  { key: 'sealant', kind: 'sealant', name: 'Sealant topped up|job' },
  { key: 'pressure', kind: 'pressure', name: 'Tyres pumped|job' },
  { key: 'other', kind: 'other', name: 'Something else|job' },
];
export const JOB = Object.fromEntries(JOBS.map((j) => [j.key, j]));
/** The jobs that can carry a value («2 bar», «30 ml», «1 cm lower»): tyres pumped and something else. Their window asks for it, so a tap does not enter them at once. */
export const READING_JOBS = ['pressure', 'other'];

const DAY = 864e5;
const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);
export const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY);
const clean = (s, max = 80) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

/**
 * The bikes to choose from: the one ridden last on top (dayride.js lastBikeId), then the others as the bike list has them.
 * bikes: all bikes; trips: all trips. → [{ bike, last }] (last: true for the first one when it was ridden, not just first in the list).
 */
export function bikeChoices(bikes = [], trips = [], today) {
  const act = sortBikes(activeBikes(bikes));
  const first = lastBikeId(trips, act, today);
  const top = act.find((b) => b.id === first);
  const rest = act.filter((b) => b.id !== first);
  return [...(top ? [{ bike: top, last: true }] : []), ...rest.map((bike) => ({ bike, last: false }))];
}

/** The days offered under «When»: today, yesterday, two days ago (the window adds «Another day»). */
export const dayChoices = (today) => [0, 1, 2].map((n) => ({ n, day: addDays(today, -n) }));

/** The text typed for «something else» made safe (empty: not valid). */
export const otherText = (s) => clean(s, 80);

/** A day typed or picked: a real day that is not in the future, else today. */
export const safeDay = (day, today) => (isDay(day) && day <= today ? day : today);

/**
 * What a new entry writes on a stored bike: { changes, entry, key } or null (nothing to write).
 * job: a key of JOBS; day: the day it was done; km: the bike's km on that day (null: unknown);
 * text: «something else» (required for it); product: what the chain got (oil or wax; optional, chain only).
 */
export function writeJob(stored, job, { day, km = null, text = '', product = '', reading = '' } = {}) {
  const res = writeJobPlain(stored, job, { day, km, text, product });
  return res && withReading(res, job, reading);
}

/** The value typed with a job («2 bar», «1 cm lower»), made safe; '' when there is none (Noah «4a» 01.01.2027). */
export const readingText = (s) => clean(s, 24);

/** The value goes on the entry just written (the last entry of the job's own list); nothing changes without one. */
function withReading(res, job, reading) {
  const rd = readingText(reading);
  if (!rd) return res;
  const last = (list) => list.map((x, i) => (i === list.length - 1 ? { ...x, reading: rd } : x));
  const changes = { ...res.changes };
  if (job === 'wash') changes.washes = last(changes.washes);
  else if (job === 'other') changes.jobs = last(changes.jobs);
  else {
    const key = job === 'chain' ? 'chain' : 'tyres';
    changes.parts = changes.parts.map((p) => (p.key === key ? { ...p, history: last(p.history) } : p));
  }
  return { ...res, entry: { ...res.entry, reading: rd }, changes };
}

function writeJobPlain(stored, job, { day, km = null, text = '', product = '' } = {}) {
  const def = JOB[job];
  if (!stored || !def || !isDay(day)) return null;
  const withKm = { ...stored, km: typeof km === 'number' ? km : typeof stored.km === 'number' ? stored.km : null };
  if (job === 'other') {
    const what = otherText(text);
    if (!what) return null;
    const entry = { date: day, km: withKm.km, text: what, by: 'self' };
    return { key: job, entry, changes: { jobs: [...(stored.jobs ?? []), entry] } };
  }
  const res = quickLog(withKm, def.kind, { today: day });
  if (!res) return null;
  const prod = job === 'chain' ? clean(product, 40) : '';
  if (prod) {
    // the product goes on the entry just written (the chain's last history entry)
    const parts = res.changes.parts.map((p) => (p.key === 'chain' ? { ...p, history: p.history.map((h, i) => (i === p.history.length - 1 ? { ...h, product: prod } : h)) } : p));
    return { key: job, entry: { ...res.entry, product: prod }, changes: { ...res.changes, parts } };
  }
  return { key: job, entry: res.entry, changes: res.changes };
}

/** The history entries of a job on a stored bike, oldest first: [{ date, km, product? }]. */
export function entriesOf(stored, job) {
  const part = (key) => (stored?.parts ?? []).find((p) => p.key === key)?.history ?? [];
  const list =
    job === 'chain' ? part('chain').filter((h) => h.action === 'service' && h.result !== 'needed')
    : job === 'sealant' ? part('tyres').filter((h) => h.action === 'service')
    : job === 'pressure' ? part('tyres').filter((h) => h.action === 'check')
    : job === 'wash' ? (stored?.washes ?? [])
    : job === 'other' ? (stored?.jobs ?? [])
    : [];
  return [...list].filter((h) => isDay(h.date)).sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * What the last time before a new entry was: { days, km } or null (there was none before). km: the km since then, when both are known.
 * before: the stored bike as it was before the new entry; day/km: the new entry. text: for «something else», only the same words count.
 */
export function sinceLast(before, job, { day, km = null, text = '' } = {}) {
  let list = entriesOf(before, job).filter((h) => h.date <= day);
  if (job === 'other') list = list.filter((h) => clean(h.text).toLowerCase() === clean(text).toLowerCase());
  const last = list.at(-1);
  if (!last) return null;
  const k = typeof km === 'number' && typeof last.km === 'number' ? Math.max(0, Math.round(km - last.km)) : null;
  return { days: Math.max(0, daysBetween(last.date, day)), km: k };
}

/** The chain's own interval in km (the wax interval of the bike's «Care for …»; null: off). */
export function chainEvery(stored) {
  const chain = (stored?.parts ?? []).find((p) => p.key === 'chain');
  const every = partInfo(chain ?? { key: 'chain' }).everyKm;
  return typeof every === 'number' && every > 0 ? every : null;
}

/** The product words kept for the chain, most used first: [{ name, n, last }] → names (at most 5). */
export function productNames(list = []) {
  return [...(Array.isArray(list) ? list : [])]
    .filter((p) => p && clean(p.name))
    .sort((a, b) => (b.last ?? '').localeCompare(a.last ?? '') || (b.n ?? 0) - (a.n ?? 0))
    .slice(0, 5)
    .map((p) => p.name);
}

/** The product list after one more use: the name counted, its day noted (names are the same without regard to case). */
export function noteProduct(list = [], name, day) {
  const nm = clean(name, 40);
  const old = Array.isArray(list) ? list.filter((p) => p && clean(p.name)) : [];
  if (!nm) return old;
  const i = old.findIndex((p) => clean(p.name).toLowerCase() === nm.toLowerCase());
  if (i < 0) return [...old, { name: nm, n: 1, last: day }].slice(-20);
  return old.map((p, k) => (k === i ? { ...p, n: (p.n ?? 0) + 1, last: day > (p.last ?? '') ? day : p.last } : p));
}
