/**
 * «Ist es offen, wenn du kommst?» (Noah 06.12.2026 «richtige Restaurants mit Öffnungszeiten»): reads the `opening_hours` tag of OpenStreetMap
 * (the common part of the format) and says for one moment: open, closed or unknown. Free and offline: no service, only the text of the tag.
 * This is the ONE reader of the app (Noah «1b» 06.12.2026, `docs/decisions/orte-an-der-strecke.md`): the tour suggestions, «Wo schlafen»,
 * the race page, «Rast suchen», the fuel plan and the live map all read opening hours through it (`race/outside.js openAt` hands over to `legacyAt`).
 * Supported: «Mo-Su 09:00-18:00», lists of days («Sa,Su»), several time spans («09:00-12:00,14:00-18:00»), months («Jun-Oct»), «24/7», «off»,
 * rules after «;» that replace the earlier ones for their days, a comma and a space before a day or month adds a second rule, spans past midnight
 * («Fr 18:00-02:00» is still open on Saturday 01:00), «PH off» (public holidays are not known and stay unsaid). Everything else
 * (sunrise, week numbers, single dates, «by appointment») is «unknown»: the app never guesses. Times are Swiss local time, or the time of the
 * device with `{ local: true }` (live use, a race abroad). Pure, tested in tests/oeffnung.test.js.
 */
const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ZONE = 'Europe/Zurich';
const DAY_MIN = 1440;

/** The Swiss local time of a moment: { day: 0 (Mo) … 6 (Su), month: 0–11, min: minutes since midnight, date: 'YYYY-MM-DD' }. */
export function localParts(ms) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  return { day: DAYS.findIndex((d) => d === parts.weekday.slice(0, 2)), month: Number(parts.month) - 1, min: Number(parts.hour) * 60 + Number(parts.minute), date: `${parts.year}-${parts.month}-${parts.day}` };
}

/** The same for the clock of the device (a ride on the spot, a race in another country). */
export function devicePartsAt(ms) {
  const d = new Date(ms);
  const p2 = (n) => String(n).padStart(2, '0');
  return { day: (d.getDay() + 6) % 7, month: d.getMonth(), min: d.getHours() * 60 + d.getMinutes(), date: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}` };
}

/** The moment of a Swiss local day and time: zurichMs('2026-12-06', 9, 30). */
export function zurichMs(date, hour = 9, minute = 0) {
  const guess = Date.parse(`${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00Z`);
  const off = Date.parse(new Date(guess).toLocaleString('en-US', { timeZone: 'UTC' })) - Date.parse(new Date(guess).toLocaleString('en-US', { timeZone: ZONE }));
  return guess + off;
}

const range = (a, b, size) => {
  const out = [];
  for (let i = a, n = 0; n <= size; i = (i + 1) % size, n++) {
    out.push(i);
    if (i === b) return out;
  }
  return out;
};

const DAY_RE = '(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?';
const MON_RE = '(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?:-(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))?';
const SPAN_RE = '\\d{1,2}:\\d{2}\\s*-\\s*\\d{1,2}:\\d{2}';
const RULE_RE = new RegExp(`^(?:(${MON_RE}(?:,${MON_RE})*)\\s+)?(?:(${DAY_RE}(?:,${DAY_RE})*)\\s*)?(24/7|off|closed|open|${SPAN_RE}(?:\\s*,\\s*${SPAN_RE})*)?\\s*(.*)$`, 'i');

const hm = (s) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
/** «09:00-12:00,13:00-17:00» → [[540, 720], [780, 1020]]; an end at or before the start runs past midnight (end + 1440). */
function spansOf(text) {
  const out = [];
  for (const part of text.split(',')) {
    const m = /^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/.exec(part.trim());
    if (!m) return null;
    const a = hm(m[1]);
    let b = hm(m[2]);
    if (a === null || b === null) return null;
    if (b <= a) b += DAY_MIN;
    out.push([a, b]);
  }
  return out;
}
const setOf = (sel, names, size, skip = []) => {
  const out = new Set();
  for (const part of sel.split(',')) {
    const m = new RegExp(`^(${names.join('|')})(?:-(${names.join('|')}))?$`, 'i').exec(part.trim());
    if (!m) return null;
    if (skip.includes(m[1])) continue;
    const norm = (v) => names.findIndex((n) => n.toLowerCase() === v.toLowerCase());
    const a = norm(m[1]);
    const b = m[2] ? norm(m[2]) : a;
    range(a, b, size).forEach((d) => out.add(d));
  }
  return out;
};

/**
 * One segment (the text between two «;») → [{ months: Set|null, days: Set|null, spans }] (spans empty = closed), or null when it cannot be read.
 * Rules inside the segment are read one after the other; a comma and a space after a rule starts the next one («Mo-Fr 08:00-12:00, Sa 09:00-11:00»).
 * A rule that names only public holidays gives no rule (they are not known).
 */
function parseSegment(text) {
  let rest = text.trim();
  if (!rest) return [];
  if (/^24\/7$/i.test(rest)) return [{ months: null, days: null, spans: [[0, DAY_MIN]] }];
  const out = [];
  while (rest) {
    if (/\b(SH|sunrise|sunset|dawn|dusk|week|easter)\b|\[|\+|"|\d{4}/i.test(rest)) return null;
    const m = RULE_RE.exec(rest);
    if (!m) return null;
    const [, mon, day, what, after] = m;
    if (!mon && !day && !what) return null;
    let months = null;
    let days = null;
    if (mon) {
      months = setOf(mon, MONTHS, 12);
      if (!months) return null;
    }
    let holidaysOnly = false;
    if (day) {
      days = setOf(day, DAYS.concat('PH'), 7, ['PH']);
      if (!days) return null;
      if (days.size === 0) holidaysOnly = true; // «PH off»: holidays are not known
    }
    let spans;
    if (!what) spans = [[0, DAY_MIN]]; // «Mo-Fr» without times: open all day
    else if (/^24\/7$/i.test(what) || /^open$/i.test(what)) spans = [[0, DAY_MIN]];
    else if (/^(off|closed)$/i.test(what)) spans = [];
    else {
      spans = spansOf(what);
      if (!spans) return null;
    }
    if (!what && !day && !mon) return null;
    if (!holidaysOnly) out.push({ months, days, spans });
    const next = after.replace(/^,\s*/, '');
    if (after && next === after) return null; // something we do not know follows
    rest = next;
  }
  return out;
}

/** The whole text → [segment, …] (each a list of rules) or null when anything cannot be read. */
function parseSpec(text) {
  const out = [];
  for (const seg of text.split(';')) {
    const rules = parseSegment(seg);
    if (rules === null) return null;
    out.push(rules);
  }
  return out;
}

/** The spans of one day (weekday 0–6, month 0–11) under a parsed text: null when no rule names the day. Ends may pass 1440. */
function spansOfDay(parsed, day, month) {
  let todays = null;
  for (const rules of parsed) {
    let fresh = true;
    for (const rule of rules) {
      const fits = (!rule.months || rule.months.has(month)) && (!rule.days || rule.days.has(day));
      if (!fits) continue;
      todays = fresh ? rule.spans : [...(todays ?? []), ...rule.spans];
      fresh = false;
    }
  }
  return todays;
}

const clock = (m) => `${String(Math.floor((m % DAY_MIN) / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const label = (spans) => spans.map(([a, b]) => `${clock(a)}-${b >= DAY_MIN ? '24:00' : clock(b)}`).join(', ');

/**
 * Is a place open at a moment? → { state: 'open' | 'closed' | 'unknown', today: today's spans as «09:00-18:00» text or '',
 *   closes: 'HH:MM' when open (null for 24 hours), opens: 'HH:MM' of the next opening when closed (null when unknown), inDays: days until then (only when not today) }.
 * spec: the `opening_hours` tag. The last rule that fits the day decides (as in OpenStreetMap); public holidays are not known.
 * options.local: take the clock of the device instead of Swiss time.
 */
export function openAt(spec, ms, { local = false } = {}) {
  const text = String(spec ?? '').trim();
  const none = { state: 'unknown', today: '', closes: null, opens: null };
  if (!text) return none;
  const parsed = parseSpec(text);
  if (!parsed) return none;
  const partsAt = local ? devicePartsAt : localParts;
  const at = partsAt(ms);
  const mine = spansOfDay(parsed, at.day, at.month) ?? [];
  const before = partsAt(ms - DAY_MIN * 6e4);
  const yesterday = spansOfDay(parsed, before.day, before.month) ?? [];
  const spill = yesterday.filter(([, b]) => b > DAY_MIN).map(([, b]) => [0, b - DAY_MIN]);
  const nowIn = [...spill, ...mine].find(([a, b]) => at.min >= a && at.min < b);
  const todayText = label(mine);
  if (nowIn) return { state: 'open', today: todayText, closes: nowIn[0] === 0 && nowIn[1] === DAY_MIN ? null : clock(nowIn[1]), opens: null };
  const later = [...mine].sort((x, y) => x[0] - y[0]).find(([a]) => a > at.min);
  if (later) return { state: 'closed', today: todayText, closes: null, opens: clock(later[0]) };
  for (let k = 1; k <= 7; k++) {
    const when = partsAt(ms + k * DAY_MIN * 6e4);
    const spans = spansOfDay(parsed, when.day, when.month);
    if (spans?.length) return { state: 'closed', today: todayText, closes: null, opens: clock(Math.min(...spans.map(([a]) => a))), inDays: k };
  }
  return { state: 'closed', today: todayText, closes: null, opens: null };
}

/**
 * The shape the older readers use (`race/outside.js openAt`): → { open: true|false|null, closes, opens, inDays? } at a Date on the clock of the device.
 * open null = we do not know. This is a thin coat over openAt, so there is only one reader.
 */
export function legacyAt(spec, date) {
  const r = openAt(spec, date.getTime(), { local: true });
  if (r.state === 'unknown') return { open: null, closes: null, opens: null };
  return { open: r.state === 'open', closes: r.closes, opens: r.opens, ...(r.inDays ? { inDays: r.inDays } : {}) };
}
