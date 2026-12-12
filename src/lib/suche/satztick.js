/**
 * «Abhaken in einem Satz» (Noah «1 alle 4 ideen jetzt, 2a» 10.12.2026, `docs/decisions/ki-saetze.md`): «30 Min Gym, danach Sauna und
 * Kaltwasser» becomes one tick per activity, with the minutes where they were said. By rules on the device (no AI, nothing leaves it):
 * the names are the person's own activities («Meine Aktivitäten»), so nothing is guessed. The search shows «Ich würde das tun»
 * first; one Undo takes all of it back. Pure, tested in tests/satztick.test.js.
 */

const fold = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9.,]+/g, ' ')
    .trim();

const addDays = (iso, d) => {
  const x = new Date(`${iso}T12:00:00Z`);
  x.setUTCDate(x.getUTCDate() + d);
  return x.toISOString().slice(0, 10);
};

/** Words that carry no activity and no minutes (said around a tick). */
const FILLER = new Set(['habe', 'hab', 'ich', 'war', 'gemacht', 'gemachts', 'heute', 'gestern', 'noch', 'dann', 'danach', 'ca', 'circa', 'etwa', 'ungefaehr', 'fuer', 'mit', 'a', 'i', 'did', 'today', 'yesterday', 'then', 'about', 'for', 'minuten', 'min']);
const LEAD = /\b(?:heute|gestern|habe|hab|war|gemacht|today|yesterday|did)\b/i;

/** «30 Min», «1,5 h», «1h30», «eine halbe Stunde», «anderthalb Stunden» → { min, rest } (min null when none; rest = the text without it). */
export function minutesIn(part) {
  const s = String(part ?? '');
  const cut = (m, min) => ({ min: Math.min(600, Math.max(1, Math.round(min))), rest: `${s.slice(0, m.index)} ${s.slice(m.index + m[0].length)}`.replace(/\s+/g, ' ').trim() });
  let m = /\b(\d{1,2})\s*h\s*(\d{1,2})\b/i.exec(s);
  if (m) return cut(m, +m[1] * 60 + +m[2]);
  m = /\b(?:eine|1)\s+halbe\s+(?:stunde|std)\b|\bhalbe\s+(?:stunde|std)\b|\bhalf an hour\b/i.exec(s);
  if (m) return cut(m, 30);
  m = /\banderthalb\s+(?:stunden|stunde|std)\b/i.exec(s);
  if (m) return cut(m, 90);
  m = /(\d+(?:[.,]\d+)?)\s*(stunden|stunde|std|h|hours?|hrs?)\b/i.exec(s);
  if (m) return cut(m, Number(m[1].replace(',', '.')) * 60);
  m = /(\d+(?:[.,]\d+)?)\s*(minuten|minute|min|mins|minutes?|')(?![a-z])/i.exec(s);
  if (m) return cut(m, Number(m[1].replace(',', '.')));
  return { min: null, rest: s.replace(/\s+/g, ' ').trim() };
}

/** The activity that a few words name: by the whole name first, then a name inside the words, then the words inside one name (4+ letters, only if one fits). */
export function actIn(words, acts = []) {
  const w = fold(words)
    .split(' ')
    .filter((x) => x && !FILLER.has(x))
    .join(' ');
  if (!w) return null;
  const names = acts.flatMap((a) => (a.names ?? []).filter(Boolean).map((n) => ({ id: a.id, n: fold(n) }))).filter((x) => x.n);
  const exact = names.filter((x) => x.n === w);
  if (new Set(exact.map((x) => x.id)).size === 1) return exact[0].id;
  const inside = names.filter((x) => x.n.length >= 3 && ` ${w} `.includes(` ${x.n} `)).sort((a, b) => b.n.length - a.n.length);
  if (inside.length && (inside.length === 1 || inside[0].n.length > inside[1].n.length)) return inside[0].id;
  if (w.length >= 4) {
    const part = names.filter((x) => x.n.startsWith(w) || x.n.split(' ').some((p) => p.startsWith(w)));
    if (new Set(part.map((x) => x.id)).size === 1) return part[0].id;
  }
  return null;
}

/**
 * The sentence → { kind: 'ticks', day, rows: [{ actId, min }], unknown: [text] } or null.
 * acts: [{ id, names: [name, German name] }] (the person's activities). Needs at least one activity that is named, and minutes or a
 * word like «heute», «habe», «gestern» (so a plain search word like «Sauna» stays a search). A part that is not an activity of the
 * person goes to `unknown` and is shown, never guessed.
 */
export function ticksOf(text, acts = [], today) {
  const raw = String(text ?? '').trim().replace(/[.!]+$/, '');
  if (raw.length < 5 || raw.length > 240 || !acts.length) return null;
  // names with «und» in them stay one name
  const keep = [];
  let s = raw;
  for (const n of acts.flatMap((a) => a.names ?? []).filter((n) => / (?:und|and) /i.test(n)).sort((a, b) => b.length - a.length)) {
    const re = new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    if (re.test(s)) s = s.replace(re, () => `\u0001${keep.push(n) - 1}\u0001`);
  }
  const parts = s
    .split(/\s*(?:,|;|\+|\bund dann\b|\bund danach\b|\bdanach\b|\bdann\b|\bsowie\b|\bplus\b|\bund\b|\band then\b|\band\b)\s*/i)
    .map((p) => p.replace(/\u0001(\d+)\u0001/g, (_, i) => keep[+i]).trim())
    .filter(Boolean);
  if (!parts.length || parts.length > 8) return null;
  const rows = [];
  const unknown = [];
  let anyMin = false;
  for (const p of parts) {
    const { min, rest } = minutesIn(p);
    if (min) anyMin = true;
    const id = actIn(rest, acts);
    if (id) rows.push({ actId: id, min });
    else if (fold(rest).split(' ').some((x) => x && !FILLER.has(x))) unknown.push(rest.replace(/^(?:ich|habe|hab)\s+/i, '').trim());
  }
  if (!rows.length || (!anyMin && !LEAD.test(raw))) return null;
  const day = /\bgestern\b|\byesterday\b/i.test(raw) ? addDays(today, -1) : today;
  return { kind: 'ticks', day, rows, unknown };
}
