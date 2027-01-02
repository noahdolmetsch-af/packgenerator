// «Eigene Tempo-Vorlagen» (Noah «beides» 02.01.2027, Thread «Laufband-Tempo erfassen, Aktivitäten kürzen»): the sections of a treadmill run (minutes and speed, each
// with its level when it has one) kept under a name, put back with one tap in the window «Tempo» (TempoSheet.svelte) and changed or deleted there with the one
// menu of the app (⋯). Stored in the settings row «training.tempovorlagen» = { list: [{ id, name, parts: [{ m, v, lv? }] }] }, so it travels with the backup.
// The minutes are fitted to the length of the run it is put on (the last section takes the rest, like the built-in templates); the speeds are the person's own.
// Pure functions, tested in tests/tempovorlagen.test.js. Every write keeps the fields it does not touch.
import { fit } from './tempoabschnitte.js';
import { SEG_MAX } from './healthfeel.js';

export const TEMPOVORLAGEN_KEY = 'training.tempovorlagen';
export const NAME_MAX = 30;
export const MAX_TEMPLATES = 20;

const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const cleanName = (n) => String(n ?? '').trim().replace(/\s+/g, ' ').slice(0, NAME_MAX);
const kmh = (v) => (Number.isFinite(Number(v)) && Number(v) >= 1 && Number(v) <= 40 ? Math.round(Number(v) * 10) / 10 : null);

/** The sections of a stored template: minutes 1 to 1440, a speed of 1 to 40 km/h, a level only when it is one of the three. */
function cleanParts(parts) {
  const out = [];
  for (const x of (Array.isArray(parts) ? parts : []).slice(0, SEG_MAX)) {
    const m = Math.round(Number(x?.m));
    const v = kmh(String(x?.v ?? '').replace(',', '.'));
    if (!(m >= 1 && m <= 1440) || !v) continue;
    out.push({ m, v, ...('emh'.includes(x?.lv) && x?.lv ? { lv: x.lv } : {}) });
  }
  return out;
}

/** The templates of the stored value: rows with an id, a name and at least two usable sections; the first of a name stays. */
export function vorlagenOf(value) {
  const seen = new Set();
  const out = [];
  for (const x of Array.isArray(value?.list) ? value.list : []) {
    const name = cleanName(x?.name);
    const id = typeof x?.id === 'string' ? x.id : '';
    const parts = cleanParts(x?.parts);
    if (!id || !name || parts.length < 2 || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    out.push({ id, name, parts });
  }
  return out;
}

const keepRest = (value, list) => ({ ...plain(value), list });

/** Is this name free (other than for the template `except`)? Case does not count. */
export const nameFree = (value, name, except = null) => {
  const n = cleanName(name).toLowerCase();
  return !!n && !vorlagenOf(value).some((x) => x.id !== except && x.name.toLowerCase() === n);
};

/** The sections of the window (rows of { m, v, lv? } as typed) as clean parts, or null when it is no template (fewer than two usable sections, or one without speed). */
export function partsOfRows(rows) {
  const list = Array.isArray(rows) ? rows : [];
  const parts = cleanParts(list);
  return list.length >= 2 && parts.length === list.length ? parts : null;
}

/** The value with a new template at the end (the list holds at most MAX_TEMPLATES; a name that exists, an empty name or no usable sections change nothing). */
export function withVorlage(value, { id, name, parts }) {
  const list = vorlagenOf(value);
  const n = cleanName(name);
  const p = partsOf(parts);
  if (!id || !p || !nameFree(value, n) || list.length >= MAX_TEMPLATES) return keepRest(value, list);
  return keepRest(value, [...list, { id, name: n, parts: p }]);
}
const partsOf = (parts) => {
  const p = cleanParts(parts);
  return p.length >= 2 ? p : null;
};

/** The value with template `id` under a new name (a name that exists or is empty changes nothing). */
export function withRenamed(value, id, name) {
  const n = cleanName(name);
  const list = vorlagenOf(value);
  if (!nameFree(value, n, id)) return keepRest(value, list);
  return keepRest(value, list.map((x) => (x.id === id ? { ...x, name: n } : x)));
}

/** The value with the sections of template `id` set to these (name stays); unusable sections change nothing. */
export function withReplaced(value, id, parts) {
  const p = partsOf(parts);
  const list = vorlagenOf(value);
  if (!p) return keepRest(value, list);
  return keepRest(value, list.map((x) => (x.id === id ? { ...x, parts: p } : x)));
}

/** The value with template `id` taken off. */
export const withoutVorlage = (value, id) => keepRest(value, vorlagenOf(value).filter((x) => x.id !== id));

/** The sections of a template for `total` minutes: [{ m, v, lv? }] summing to total (the last one takes the rest, or gives back what is too much). */
export function fromEigene(template, total) {
  const n = Math.round(Number(total));
  return template?.parts?.length && n > 0 ? fit(template.parts, n) : [];
}
