/**
 * «Ist es offen, wenn du kommst?» (Noah 06.12.2026 «richtige Restaurants mit Öffnungszeiten»): reads the `opening_hours` tag of OpenStreetMap
 * (the common part of the format) and says for one moment: open, closed or unknown. Free and offline: no service, only the text of the tag.
 * Supported: «Mo-Su 09:00-18:00», lists of days («Sa,Su»), several time spans («09:00-12:00,14:00-18:00»), months («Jun-Oct»), «24/7», «off»,
 * rules after «;» that replace the earlier ones for their days, «PH off» (public holidays are not known and stay unsaid). Everything else
 * (sunrise, week numbers, single dates, «by appointment») is «unknown»: the app never guesses. Times are Swiss local time. Pure, tested in tests/oeffnung.test.js.
 */
const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ZONE = 'Europe/Zurich';

/** The Swiss local time of a moment: { day: 0 (Mo) … 6 (Su), month: 0–11, min: minutes since midnight, date: 'YYYY-MM-DD' }. */
export function localParts(ms) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
  return { day: DAYS.findIndex((d) => d === parts.weekday.slice(0, 2)), month: Number(parts.month) - 1, min: Number(parts.hour) * 60 + Number(parts.minute), date: `${parts.year}-${parts.month}-${parts.day}` };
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

/** «Mo-Fr,Su» → Set of 0–6, or null when something else stands there. */
function daysOfSel(sel) {
  const out = new Set();
  for (const part of sel.split(',')) {
    const m = /^(Mo|Tu|We|Th|Fr|Sa|Su)(?:-(Mo|Tu|We|Th|Fr|Sa|Su))?$/.exec(part.trim());
    if (!m) return null;
    const a = DAYS.indexOf(m[1]);
    const b = m[2] ? DAYS.indexOf(m[2]) : a;
    range(a, b, 7).forEach((d) => out.add(d));
  }
  return out;
}
function monthsOfSel(sel) {
  const out = new Set();
  for (const part of sel.split(',')) {
    const m = /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?:-(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))?$/.exec(part.trim());
    if (!m) return null;
    const a = MONTHS.indexOf(m[1]);
    const b = m[2] ? MONTHS.indexOf(m[2]) : a;
    range(a, b, 12).forEach((d) => out.add(d));
  }
  return out;
}
const hm = (s) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};
/** «09:00-12:00,13:00-17:00» → [[540, 720], [780, 1020]], or null. */
function spans(text) {
  const out = [];
  for (const part of text.split(',')) {
    const m = /^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/.exec(part.trim());
    if (!m) return null;
    const a = hm(m[1]);
    let b = hm(m[2]);
    if (a === null || b === null) return null;
    if (b <= a) b = 24 * 60; // past midnight: only the evening of this day counts
    out.push([a, b]);
  }
  return out;
}

/** One rule: { months: Set|null, days: Set|null, spans: [[a, b]] (empty = closed) } or null when it cannot be read; {skip: true} for public holidays. */
function parseRule(text) {
  let rest = text.trim();
  if (!rest) return { skip: true };
  if (/^24\/7$/i.test(rest)) return { months: null, days: null, spans: [[0, 1440]] };
  if (/^PH\b/.test(rest)) return { skip: true };
  if (/\b(PH|SH|sunrise|sunset|dawn|dusk|week|\d{4}|easter)\b|\[|\+|"/i.test(rest) && !/^(Mo|Tu|We|Th|Fr|Sa|Su|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/.test(rest)) return null;
  let months = null;
  let days = null;
  const mm = /^((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?:-(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))?(?:,(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?:-(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))?)*)\s*(.*)$/.exec(rest);
  if (mm) {
    months = monthsOfSel(mm[1]);
    if (!months) return null;
    rest = mm[2];
  }
  const dd = /^((?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?(?:,(?:Mo|Tu|We|Th|Fr|Sa|Su)(?:-(?:Mo|Tu|We|Th|Fr|Sa|Su))?)*)\s*(.*)$/.exec(rest);
  if (dd) {
    days = daysOfSel(dd[1]);
    if (!days) return null;
    rest = dd[2];
  }
  if (/^(off|closed)$/i.test(rest)) return { months, days, spans: [] };
  if (/^open$/i.test(rest) || rest === '') return rest === '' && !months && !days ? null : { months, days, spans: [[0, 1440]] };
  const s = spans(rest);
  return s ? { months, days, spans: s } : null;
}

/**
 * Is a place open at a moment? → { state: 'open' | 'closed' | 'unknown', spans: today's spans as «09:00-18:00» text or '' }.
 * spec: the `opening_hours` tag. The last rule that fits the day decides (as in OpenStreetMap); public holidays are not known.
 */
export function openAt(spec, ms) {
  const text = String(spec ?? '').trim();
  if (!text) return { state: 'unknown', today: '' };
  const at = localParts(ms);
  let todays = null; // null = no rule fits the day yet
  let prevRule = null;
  for (const seg of text.split(';')) {
    // inside a segment a comma before a weekday or month starts a second rule that adds to the first
    const subs = seg.split(/,\s*(?=(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b)/);
    let fresh = true;
    for (const sub of subs) {
      const rule = parseRule(sub);
      if (rule === null) return { state: 'unknown', today: '' };
      if (rule.skip) continue;
      const fits = (!rule.months || rule.months.has(at.month)) && (!rule.days || rule.days.has(at.day));
      if (!fits) continue;
      todays = fresh ? rule.spans : [...(todays ?? []), ...rule.spans];
      fresh = false;
      prevRule = rule;
    }
  }
  void prevRule;
  if (todays === null) return { state: 'closed', today: '' }; // a rule list that never names this day: closed that day
  const label = todays.map(([a, b]) => `${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}-${b >= 1440 ? '24:00' : `${String(Math.floor(b / 60)).padStart(2, '0')}:${String(b % 60).padStart(2, '0')}`}`).join(', ');
  return { state: todays.some(([a, b]) => at.min >= a && at.min < b) ? 'open' : 'closed', today: label };
}
