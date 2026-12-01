// «Geschichte fortschreiben» (Noah «4a» 30.11.2026, Thread «Alle Releases mit Testanleitung auflisten»): docs/geschichte.md bekommt
// Woche für Woche drei Sätze aus den Updates (dieselben wie in Ich › Was ist neu, src/lib/know/woche.js), auf Deutsch.
//
//   node scripts/geschichte.mjs            schreibt die ganzen Wochen seit dem 26.10.2026 in docs/geschichte.md (zwischen den Marken)
//   node scripts/geschichte.mjs --woche    druckt nur die Sätze der letzten ganzen Woche (für den Wochenbrief)
//   node scripts/geschichte.mjs --check    prüft, ob docs/geschichte.md aktuell ist (Exit 1, wenn nicht)
//
// Das Ergebnis hängt nur von den Updates ab: ein zweiter Lauf am selben Stand ändert nichts.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const START = '<!-- wochen:start -->';
export const END = '<!-- wochen:end -->';
/** The first Monday the weeks stand: the hand-written part ends on 25.10.2026. */
export const FROM_MONDAY = '2026-10-26';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'docs', 'geschichte.md');

const MONTH = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const dayDe = (iso) => `${Number(iso.slice(8))}. ${MONTH[Number(iso.slice(5, 7)) - 1].slice(0, 3)}.`;
const dayLong = (iso) => `${Number(iso.slice(8))}. ${MONTH[Number(iso.slice(5, 7)) - 1]}`;

/** The German translator of the app, with the titles of the updates (each news file brings its own German). */
export function germanOf(DE, news) {
  const own = {};
  for (const e of news) Object.assign(own, e.de ?? {});
  const t = (en, vars) => {
    const text = DE[en] ?? own[en] ?? en.replace(/\|[a-z]+$/, '');
    return vars ? text.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m) : text;
  };
  return { t, tn: (n, one, many, vars = {}) => t(n === 1 ? one : many, { n, ...vars }) };
}

/** The ISO week number of a Monday (for the heading). */
export function isoWeek(monday) {
  const d = new Date(`${monday}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 3); // the Thursday of this week decides the year
  const jan1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.floor((d - jan1) / 864e5 / 7) + 1;
}

/** The block between the marks: one section per complete week, oldest first. Pure. */
export function block(weeks, { t, tn }, today) {
  const done = weeks.filter((w) => w.sunday < today && w.monday >= FROM_MONDAY).sort((a, b) => (a.monday < b.monday ? -1 : 1));
  const parts = done.map((w) => {
    const head = `### KW ${isoWeek(w.monday)} · ${dayLong(w.monday)} bis ${dayLong(w.sunday)} ${w.sunday.slice(0, 4)}`;
    return `${head}\n\n${w.sentencesOf({ t, tn, day: dayDe }).join(' ')}`;
  });
  return `${START}\n\n${parts.join('\n\n')}\n\n${END}`;
}

/** Puts the block into the text of docs/geschichte.md (between the marks; first time before «Was wir dabei gelernt haben»). */
export function insert(text, blockText) {
  if (text.includes(START) && text.includes(END)) return text.slice(0, text.indexOf(START)) + blockText + text.slice(text.indexOf(END) + END.length);
  const at = text.indexOf('\n## Was wir dabei gelernt haben');
  const intro = '\n## Woche für Woche seit dem 26. Oktober 2026\n\nDiese Sätze entstehen automatisch aus den Updates (`node scripts/geschichte.mjs`, dieselben wie in Ich › Was ist neu unter «Die Woche in drei Sätzen»). Der Abschnitt davor ist von Hand geschrieben.\n\n';
  return at < 0 ? `${text.trimEnd()}\n${intro}${blockText}\n` : `${text.slice(0, at)}${intro}${blockText}\n${text.slice(at)}`;
}

async function main() {
  const { writeNewsIndex } = await import('./news.mjs');
  writeNewsIndex();
  // The app's own modules use runes (.svelte.js): Vite loads them the way the build does.
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, server: { middlewareMode: true, watch: null }, appType: 'custom', logLevel: 'error' });
  const load = (p) => vite.ssrLoadModule(`/${p}`);
  const [{ NEWS }, { weeks, sentences }, DEmod] = await Promise.all([load('src/lib/news/index.gen.js'), load('src/lib/know/woche.js'), load('src/lib/i18n/de/index.js')]);
  const tr = germanOf(DEmod.default, NEWS);
  const ws = weeks(NEWS).map((w) => ({ ...w, sentencesOf: (o) => sentences(w, { ...o }) }));
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
  const finish = async (code = 0) => {
    await vite.close();
    process.exit(code);
  };
  if (process.argv.includes('--woche')) {
    const w = ws.find((x) => x.sunday < today);
    console.log(w ? w.sentencesOf({ ...tr, day: dayDe }).join(' ') : '');
    return finish();
  }
  const text = readFileSync(FILE, 'utf8');
  const next = insert(text, block(ws, tr, today));
  if (process.argv.includes('--check')) {
    if (next !== text) {
      console.error('docs/geschichte.md ist nicht aktuell: «node scripts/geschichte.mjs» ausführen.');
      return finish(1);
    }
    return finish();
  }
  if (next !== text) writeFileSync(FILE, next);
  console.log(next !== text ? 'docs/geschichte.md aktualisiert.' : 'docs/geschichte.md war schon aktuell.');
  await finish();
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await main();
