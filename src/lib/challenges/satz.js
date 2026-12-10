/**
 * «Eigene Challenge in einem Satz» (Noah «17» 09.12.2026): «5 × Gym im Dezember» becomes a counter challenge of a sport (src/lib/challenge.js newActChallenge:
 * how many ticks of the sport between two days). Plain rules, no AI, German and English; tested in tests/challenge-satz.test.js.
 * An understanding is only a suggestion: the page shows it as one line first and the person decides (Alles ist ein Vorschlag).
 *
 * Understood: a count («5 ×», «5x», «5 mal», «5 times», or a leading number), a sport (its name, also a part of it) and a period:
 * «im Dezember» / «in December», «diesen Monat», «diese Woche», «bis Ende Jahr», «bis Ende Monat», «in 6 Wochen», «bis 31.12.».
 * Without a period the challenge runs to the end of this month, and the line says so («angenommen»).
 */
import { monthEnd, yearEnd } from '../challenge.js';

const MONTHS = [
  ['januar', 'january', 'jan'],
  ['februar', 'february', 'feb'],
  ['märz', 'march', 'mär', 'mrz', 'maerz'],
  ['april', 'apr'],
  ['mai', 'may'],
  ['juni', 'june', 'jun'],
  ['juli', 'july', 'jul'],
  ['august', 'aug'],
  ['september', 'sept', 'sep'],
  ['oktober', 'october', 'okt', 'oct'],
  ['november', 'nov'],
  ['dezember', 'december', 'dez', 'dec'],
];
const pad = (n) => String(n).padStart(2, '0');
const addDays = (day, n) => {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const norm = (s) => String(s ?? '').toLowerCase().replace(/\s+/g, ' ').trim();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const monthEndOf = (y, m) => new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
/** The Sunday of the week of a day. */
const weekEnd = (day) => addDays(day, (7 - (new Date(`${day}T00:00:00Z`).getUTCDay() || 7)) % 7);

// the period phrases, most specific first; each returns { from, until, text } and the part of the sentence it used
const PERIODS = [
  { re: /\bbis\s+(?:zum\s+)?(\d{1,2})\.\s?(\d{1,2})\.?(?:\s?(\d{2,4}))?/, make: (m, today) => {
      const y0 = Number(today.slice(0, 4));
      let y = m[3] ? Number(m[3].length === 2 ? `20${m[3]}` : m[3]) : y0;
      let until = `${y}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`;
      if (!m[3] && until < today) until = `${y + 1}-${pad(Number(m[2]))}-${pad(Number(m[1]))}`;
      return Number.isNaN(Date.parse(until)) || Number(m[2]) > 12 || Number(m[1]) > 31 ? null : { until };
    } },
  { re: /\b(?:bis\s+(?:zum\s+)?ende\s+(?:des\s+)?jahr(?:es)?|bis\s+jahresende|dieses\s+jahr|this\s+year|until\s+the\s+end\s+of\s+the\s+year|by\s+the\s+end\s+of\s+the\s+year)\b/, make: (m, today) => ({ until: yearEnd(today) }) },
  { re: /\b(?:bis\s+(?:zum\s+)?ende\s+(?:des\s+)?monat(?:s)?|bis\s+monatsende|diesen\s+monat|this\s+month|until\s+the\s+end\s+of\s+the\s+month|by\s+the\s+end\s+of\s+the\s+month)\b/, make: (m, today) => ({ until: monthEnd(today) }) },
  { re: /\b(?:diese\s+woche|this\s+week)\b/, make: (m, today) => ({ until: weekEnd(today) }) },
  { re: /\b(?:in|within|innerhalb\s+von)\s+(\d{1,2})\s+(wochen?|weeks?|tagen?|days?)\b/, make: (m, today) => ({ until: addDays(today, (/^w/.test(m[2]) ? 7 : 1) * Number(m[1]) - 1) }) },
];

/** The month named in a sentence → { n (1–12), match } or null; whole words only. */
function monthIn(s) {
  for (let i = 0; i < 12; i++)
    for (const w of MONTHS[i]) {
      const m = new RegExp(`(?:\\b(?:im|in|until|by|bis\\s+(?:zum\\s+)?ende)\\s+)?(?<![\\p{L}])${esc(w)}(?![\\p{L}])`, 'u').exec(s);
      if (m) return { n: i + 1, match: m[0] };
    }
  return null;
}

/**
 * Understand one sentence.
 * → { times, what (the words left for the sport), from, until, assumed (no period named) } or null without a count.
 * today: 'YYYY-MM-DD'.
 */
export function parseSatz(text, today) {
  let s = norm(text).replace(/[«»"]/g, '');
  const cm = /(\d{1,3})\s*(?:×|x\b|mal\b|mol\b|times?\b|\*)/.exec(s) ?? /^(\d{1,3})\s+/.exec(s);
  if (!cm) return null;
  const times = Number(cm[1]);
  if (!(times >= 1 && times <= 1000)) return null;
  s = (s.slice(0, cm.index) + ' ' + s.slice(cm.index + cm[0].length)).trim();
  let from = today;
  let until = null;
  for (const p of PERIODS) {
    const m = p.re.exec(s);
    const r = m && p.make(m, today);
    if (r) {
      until = r.until;
      s = s.replace(m[0], ' ');
      break;
    }
  }
  if (!until) {
    const mo = monthIn(s);
    if (mo) {
      const y0 = Number(today.slice(0, 4));
      const m0 = Number(today.slice(5, 7));
      const y = mo.n < m0 ? y0 + 1 : y0; // a month already past means the next one of that name
      until = monthEndOf(y, mo.n);
      if (!(y === y0 && mo.n === m0)) from = `${y}-${pad(mo.n)}-01`;
      s = s.replace(mo.match, ' ');
    }
  }
  const assumed = !until;
  if (assumed) until = monthEnd(today);
  const what = s.replace(/\b(?:mal|mol|x|×|times?|of|von|am|im|in|für|for|a|the|der|die|das|den)\b/g, ' ').replace(/[,;.]/g, ' ').replace(/\s+/g, ' ').trim();
  return { times, what, from, until, assumed };
}

/**
 * The sport the words mean. acts: [{ id, … }]; nameOf(act): the name shown. → { act } for one clear match, { options } for several, {} for none.
 * Exact name first, then names that start with the words, then names that contain them (or the other way round).
 */
export function findAct(what, acts, nameOf) {
  const w = norm(what);
  if (!w) return {};
  const names = (acts ?? []).filter((a) => !a.paused).map((a) => ({ a, n: [norm(nameOf(a)), norm(a.id)] }));
  const tiers = [(n) => n === w, (n) => n.startsWith(w) || w.startsWith(n), (n) => n.includes(w) || (n.length >= 3 && w.includes(n))];
  for (const hit of tiers) {
    const found = names.filter((x) => x.n.some((n) => n && hit(n))).map((x) => x.a);
    if (found.length === 1) return { act: found[0] };
    if (found.length > 1) return { options: found };
  }
  return {};
}
