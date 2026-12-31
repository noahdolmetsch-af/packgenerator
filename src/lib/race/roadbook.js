/**
 * «Roadbook einlesen» (Noah «a) Alles einlesen» 29.12.2026, La Gloria): the road book of a race (the text of the organiser's PDF, or pasted text) becomes
 * checkpoints with cut-off times, stops with opening hours and warnings with their km. Pure functions (no browser), tested in tests/roadbook.test.js.
 *
 * What the organisers write (English, one entry per place, the km first):
 *   km-55 Ayacata CP1 · «Check Point 1 … CP1 closes at 12:00 pm»      → checkpoint with cut-off
 *   km 140, Cruz de Tejeda // Hotels, bar & rest (9:00 am–8:30 pm)   → stops (sleep, food) with hours
 *   km 170, Agüimes // (1 km off route) Apts, bar & rest, grocery …  → stops, 1 km off the route
 *   km 215–218 // Hike-a-bike on exposed singletrack (20 minutes)    → warning from km to km
 *   Tirma // long unpaved climb …                                    → no km: listed, you give the km
 * Anything the reader does not understand is left out and listed as such. Nothing is invented: a km, a time or a kind that is not in the text stays empty.
 */

/** The km range at the start of a line: «km-55», «km 140,», «km 60-65», «km 215–218 //». → { km, toKm, rest } or null. */
const KM = /^\s*km[\s\-–:]*(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*(\d+(?:[.,]\d+)?))?(?!\d)[\s,:]*/i;
const num = (s) => Number(String(s).replace(',', '.'));

/** A line that is page furniture of a printed web page (date and time, address, page number, running title). */
const FURNITURE = [/^\s*\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d\d\s*[AP]M/i, /^\s*https?:\/\//i, /^\s*\d+\s*\/\s*\d+\s*$/, /^\s*road\s*book\s*\/\/.*$/i, /^\s*powered by\b/i, /^\s*notes\s*$/i];

const TAG = /\b(CP\s?\d+|Start|Finish|Ziel)\b/i;
const SERVICE = {
  sleep: /\b(hotels?|hostels?|apts?|apartments?|guest ?house|camp ?(?:ing|site|ground)|b&b|unterkunft|schlafen)\b/i,
  food: /\b(bars?|rest(?:aurants?)?|caf[eé]s?|bakery|bistro|snack|pizzeria|fast food|restaurant|gasthaus)\b/i,
  shop: /\b(groceries|grocery|supermarkets?|shops?|stores?|minimarket|laden|lebensmittel)\b/i,
  water: /\b(water fountains?|fountains?|water tap|spring|brunnen)\b/i,
  bike: /\b(bike shops?|bike store|velo)\b/i,
};
const WARN = /\b(hike|hike-a-bike|carry|push|steep|exposed|rocky|technical|singletrack|descent|dangerous|careful|sand|mud|tragen|schieben|steil)\b/i;
const PLACE_HINT = /\((?:[^)]*\d[^)]*)\)|\b(hotels?|bars?|rest|grocery|supermarket|apts?|hostel|water fountain)\b/i;

/** «9:00 am–8:30 pm» → '09:00–20:30'; «7:00 am-10:00 pm»; 24 h «09:00–20:30» stays. null when it is no time range. */
export function hoursOf(text = '') {
  const m = String(text).match(/(\d{1,2})(?::(\d\d))?\s*([ap]m)?\s*[–-]\s*(\d{1,2})(?::(\d\d))?\s*([ap]m)?/i);
  if (!m) return null;
  const at = (h, mi, ap, fallbackAp) => {
    let hh = Number(h);
    const mm = Number(mi ?? 0);
    const x = (ap ?? fallbackAp ?? '').toLowerCase();
    if (x === 'pm' && hh < 12) hh += 12;
    if (x === 'am' && hh === 12) hh = 0;
    if (hh > 24 || mm > 59) return null;
    return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  };
  const a = at(m[1], m[2], m[3], m[6]);
  const b = at(m[4], m[5], m[6], null);
  return a && b ? `${a}–${b}` : null;
}

/** «12:00 pm» → '12:00', «6:00 pm» → '18:00'. */
export function clockOf(text = '') {
  const m = String(text).match(/(\d{1,2})(?::(\d\d))?\s*([ap]m)?/i);
  if (!m) return null;
  let h = Number(m[1]);
  const mi = Number(m[2] ?? 0);
  const ap = (m[3] ?? '').toLowerCase();
  if (ap === 'pm' && h < 12) h += 12;
  if (ap === 'am' && h === 12) h = 0;
  return h <= 24 && mi <= 59 ? `${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}` : null;
}

const DAYS = { monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6, sunday: 0, montag: 1, dienstag: 2, mittwoch: 3, donnerstag: 4, freitag: 5, samstag: 6, sonntag: 0 };

/** The numbers in the header of a road book: «270km · 7,000m+ · 35% unpaved» → { km, hm, unpaved } (each null when missing). */
export function metaOf(text = '') {
  const km = String(text).match(/(\d[\d.,']*)\s*km\b[^\n]*?(?:·|\|)\s*([\d.,']+)\s*m\s*\+/i);
  const unpaved = String(text).match(/(\d{1,3})\s*%\s*(?:unpaved|ungeteert|offroad)/i);
  const clean = (s) => (s == null ? null : Number(String(s).replace(/[,']/g, '')) || null);
  return { km: clean(km?.[1]), hm: clean(km?.[2]), unpaved: unpaved ? Number(unpaved[1]) : null };
}

/** The lines of the text without page furniture, and without a single empty line between them. */
function linesOf(text) {
  return String(text ?? '')
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ' ').trim())
    .filter((l) => l && !FURNITURE.some((re) => re.test(l)));
}

/**
 * The entries: a new one begins at a line that starts with «km …», or at a title line «Name // …» without km (a place or stretch the
 * organisers forgot to number). The following lines belong to it, until the next entry begins.
 */
export function entriesOf(text) {
  const out = parse(linesOf(text));
  // a PDF whose lines were all joined into one: every «km 12» begins a new line then
  if (!out.length && /\bkm[\s\-–]*\d/i.test(String(text ?? ''))) return parse(linesOf(String(text).replace(/\s+(?=km[\s\-–]*\d)/gi, '\n')));
  return out;
}
function parse(lines) {
  const out = [];
  let cur = null;
  for (const line of lines) {
    const km = line.match(KM);
    const title = !km && /^[A-ZÄÖÜ][^/]{1,40}\s\/\/\s/.test(line);
    if (km || title) {
      cur = { km: km ? num(km[1]) : null, toKm: km?.[2] ? num(km[2]) : null, text: line.slice(km ? km[0].length : 0).trim() };
      out.push(cur);
    } else if (cur) cur.text += ` ${line}`;
  }
  return out;
}

const cut = (s, n = 70) => (s.length > n ? `${s.slice(0, n - 1).trim()}…` : s);

/** The services written in a text: [{ kind, hours }] (one per kind; the hours are the ones in the brackets right behind the words). */
export function servicesOf(text = '') {
  const found = new Map();
  // the text in pieces that end with a bracket or a full stop (the hours belong to the words in the same piece): «Hotels, bar & rest (9:00 am–8:30 pm)», «grocery (opening hours uncertain)»
  const pieces = String(text).split(/(?<=\))\s*|(?<=[.!?])\s+/).filter(Boolean);
  for (const piece of pieces) {
    const hours = hoursOf(piece.match(/\(([^)]*)\)/)?.[1] ?? '');
    const uncertain = /uncertain|unsure|unklar/i.test(piece);
    for (const [kind, re] of Object.entries(SERVICE)) {
      if (!re.test(piece.replace(/\([^)]*\)/g, ' '))) continue;
      const old = found.get(kind);
      if (!old || (!old.hours && hours)) found.set(kind, { kind, hours: hours ?? old?.hours ?? null, uncertain });
    }
  }
  return [...found.values()];
}

/** «(1 km off route)», «(2km off route)» → km, else 0. */
export const offKmOf = (text = '') => num(String(text).match(/\(\s*(\d+(?:[.,]\d+)?)\s*km\s*(?:off|abseits)[^)]*\)/i)?.[1] ?? 0) || 0;

/** The cut-off in an entry: { clock: '12:00', day: 0–6 | null } or null. «CP1 closes at 12:00 pm», «Cut-off time: Sunday, 12:00 pm». */
export function cutoffOf(text = '') {
  const t = String(text);
  const closes = t.match(/clos(?:es|ing|ed)(?:\s+at)?\s+(\d{1,2}(?::\d\d)?\s*[ap]m|\d{1,2}:\d\d)/i) ?? t.match(/schliesst\s+(?:um\s+)?(\d{1,2}:\d\d)/i);
  if (closes) return { clock: clockOf(closes[1]), day: null };
  const cutoff = t.match(/cut-?\s?off(?:\s+time)?\s*:?\s*(?:(monday|tuesday|wednesday|thursday|friday|saturday|sunday|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)[,\s]+)?(?:at\s+)?(\d{1,2}(?::\d\d)?\s*[ap]m|\d{1,2}:\d\d)/i);
  if (cutoff) return { clock: clockOf(cutoff[2]), day: cutoff[1] ? DAYS[cutoff[1].toLowerCase()] : null };
  return null;
}

/** The first sentence of a text, as a short name for a warning. */
const firstSentence = (s) => cut(String(s).split(/(?<=[.!])\s/)[0].replace(/[.!]$/, '').trim(), 60);

/**
 * The whole road book: text → { meta, checkpoints, stops, warnings, open, left }.
 *   checkpoints [{ key, name, km, tag: 'start'|'cp'|'finish', label: 'CP1', cutoff: { clock, day } | null }]
 *   stops [{ key, name, km, kind, hours, uncertain, offKm }]            (kind: sleep, food, shop, water, bike)
 *   warnings [{ key, km, toKm, name, text }]
 *   open [{ key, name, text }]   entries without km (the person gives the km, or leaves them out)
 *   left [{ text }]              entries the reader did not understand
 */
export function readRoadbook(text) {
  const meta = metaOf(text);
  const out = { meta, checkpoints: [], stops: [], warnings: [], open: [], left: [] };
  const lastKm = Math.max(0, ...entriesOf(text).map((e) => e.km ?? 0));
  entriesOf(text).forEach((e, i) => {
    const key = `e${i}`;
    const text1 = e.text.replace(/^\/\/\s*/, '');
    const [first, ...restParts] = text1.split(/\s\/\/\s/);
    const hasSlash = restParts.length > 0;
    const body = hasSlash ? restParts.join(' // ') : text1;
    const head = hasSlash ? first : text1;
    const tagM = text1.slice(0, 120).match(TAG);
    const tag = tagM ? (/^cp/i.test(tagM[1]) ? 'cp' : /^start/i.test(tagM[1]) ? 'start' : 'finish') : null;
    const cutoff = cutoffOf(text1);
    // the name of the place: the words before «//», or the first words without the tag and before the words of services
    let name = head.replace(new RegExp(TAG.source, 'gi'), ' ').replace(/\s+/g, ' ').trim();
    if (!hasSlash) {
      const stops = Object.values(SERVICE).map((re) => name.search(re));
      const lead = name.search(/\b(Check ?point|Small|Basic|The |Make sure)\b/i);
      const at = Math.min(...[...stops, lead].filter((n) => n > 0));
      if (Number.isFinite(at)) name = name.slice(0, at).trim();
      else if (name.length > 40) name = name.split(/[.:]/)[0].slice(0, 40).trim();
    }
    name = name.replace(/[.,;:]+$/, '');
    const services = servicesOf(hasSlash ? body : text1.slice(text1.indexOf(name) + name.length));
    // a warning: a stretch (km to km) or words of rough going, and nothing that sells something
    const warn = !tag && (e.toKm != null || WARN.test(body)) && !services.length;
    if (e.km == null) {
      out.open.push({ key, name: cut2(name), text: text1 });
      return;
    }
    if (warn) {
      out.warnings.push({ key, km: e.km, toKm: e.toKm, name: firstSentence(body), text: body.trim() });
      return;
    }
    if (/^water fountain/i.test(name)) {
      out.stops.push({ key, name: cut2(name), km: e.km, kind: 'water', hours: null, uncertain: false, offKm: 0 });
      return;
    }
    const isFinish = tag === 'finish' || (tag == null && e.km >= lastKm && lastKm > 0 && /finish|ziel/i.test(text1.slice(0, 160)));
    if (tag || isFinish) {
      out.checkpoints.push({ key, name: cut2(name), km: e.km, tag: isFinish ? 'finish' : tag, label: tagM && tag === 'cp' ? tagM[1].replace(/\s/g, '').toUpperCase() : '', cutoff });
    }
    if (services.length) {
      const off = offKmOf(text1);
      for (const s of services) out.stops.push({ key: `${key}-${s.kind}`, name: cut2(name), km: e.km, kind: s.kind, hours: s.hours, uncertain: s.uncertain, offKm: off });
    } else if (!tag && !isFinish) {
      out.left.push({ text: cut(`km ${e.km} ${text1}`, 100) });
    }
  });
  // the finish keeps the cut-off written after it («Cut-off time: Sunday, 12:00 pm.») even when that sentence stands in its own paragraph
  const fin = out.checkpoints.find((c) => c.tag === 'finish');
  if (fin && !fin.cutoff) fin.cutoff = cutoffOf(String(text).slice(String(text).search(/cut-?\s?off time/i) >= 0 ? String(text).search(/cut-?\s?off time/i) : 0));
  return out;
}

const cut2 = (s) => cut(String(s ?? '').replace(/\s+/g, ' ').trim(), 60);

/**
 * The km of the road book on the loaded route: organisers count a little differently from the GPS (La Gloria: 270 km in the book, 264.6 km in the
 * files). With the lengths of both within 10 % the km are scaled; otherwise they stay as written. → factor (1 = as written).
 */
export function scaleOf(bookKm, routeKm) {
  const b = Number(bookKm);
  const r = Number(routeKm);
  if (!(b > 0) || !(r > 0)) return 1;
  const f = r / b;
  return Math.abs(f - 1) <= 0.1 && Math.abs(f - 1) > 0.002 ? f : 1;
}

/**
 * The cut-off as 'YYYY-MM-DDTHH:MM' on the days of the race: no weekday = the first day, a weekday = the first such day from the start on.
 * null without a start day or a clock.
 */
export function cutoffAt(cutoff, startDay) {
  if (!cutoff?.clock || !/^\d{4}-\d{2}-\d{2}$/.test(String(startDay ?? ''))) return null;
  const d = new Date(`${startDay}T12:00:00Z`);
  if (cutoff.day != null) {
    const diff = (cutoff.day - d.getUTCDay() + 7) % 7;
    d.setUTCDate(d.getUTCDate() + diff);
  }
  return `${d.toISOString().slice(0, 10)}T${cutoff.clock}`;
}
