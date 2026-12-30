// Bereich: Ganze App
// «Neue Zahl nur an der gemeinsamen Stelle» (Noah 06.12.2026 «ja», Gesamtklicktest Funde B1 bis B4, docs/decisions/zahlen-eine-stelle.md).
// Dieselbe Zahl hatte an sieben Orten sieben Antworten, weil jede Seite sie selber aus den Rohdaten gerechnet hat. Jede Familie von Zahlen
// hat darum EINE gemeinsame Stelle (`home`); die rohen Bausteine darunter (`low`) dürfen nur die Dateien der Liste `allowed` einbinden.
// Eine neue Seite, die eine Zahl dieser Familien zeigt, nimmt die gemeinsame Stelle (und nicht den Baustein). Muss ein Baustein trotzdem direkt
// gelesen werden, steht die Datei hier in `allowed` (mit Grund im Pull Request) und die Zahl bekommt eine Zeile im Zahlen-Wächter
// (`tests/e2e/gesamttest/zahlen-waechter*.spec.js`, Schlüssel unter `waechter`). Die Liste darf nur kürzer werden: eine Datei, die den Baustein nicht
// mehr einbindet, fliegt aus `allowed` (der Test sagt es).
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

/**
 * Die Familien. home: die gemeinsame Stelle (Datei), exports: ihre Namen. low: Bausteine, deren Einbinden gezählt wird (Pfad im import oder Name im Aufruf).
 * allowed: die Dateien, die einen Baustein heute noch selber einbinden (Altbestand, Stand 06.12.2026, nur kürzer werden).
 * waechter: Schlüssel im Zahlen-Wächter, der die Zahl an allen Orten vergleicht.
 */
export const FAMILIEN = [
  {
    name: 'Wochenzahlen (Einheiten und Stunden einer Woche, Erledigt)',
    home: 'src/lib/weekcalc.js',
    exports: ['weekCalc'],
    low: [{ import: /from '[^']*\/flow\/(einheiten|uhreinheiten|sportjahr)\.js'/ }],
    // training/wochenzahlen.js: die gemeinsame Stelle des Wochenplan-Threads (Fund B1); sie rechnet Erledigt über weekCalc und darf die Bausteine einbinden
    // flow/abgeschlossen.js: die eine Liste aller abgeschlossenen Aktivitäten (Strava, Uhr, abgehakte Sportarten) für Training › Aktivitäten und die Karte «Letzte Aktivität» auf Heute (Noah 06.12.2026); sie zählt nichts, sie liefert Zeilen
    also: ['src/lib/training/wochenzahlen.js', 'src/lib/flow/abgeschlossen.js'],
    allowed: [
      'src/lib/home/GesternKarte.svelte',
      'src/lib/home/gestern.js',
      'src/lib/training/inhalt/AnaPlan.svelte',
      'src/lib/training/week/AnaWLoad.svelte',
      'src/pages/AuswertenWoche.svelte',
      'src/pages/SportRueckblick.svelte',
      'src/pages/Sportjahr.svelte',
      'src/pages/flow/TrainingPlans.svelte',
    ],
    waechter: ['woche-stunden', 'woche-einheiten'],
  },
  {
    name: 'Tourenzahlen (wartet auf den Rückblick, bewertet)',
    home: 'src/lib/review/state.js',
    exports: ['waitingCount', 'factCounts'],
    low: [{ call: /\b(stateCounts|tripStates)\(/ }],
    also: ['src/lib/tripstate.js'], // der Baustein selbst
    allowed: ['src/lib/tpl/view.js', 'src/lib/tripsoverview.js', 'src/pages/Home.svelte', 'src/pages/Templates.svelte'],
    waechter: ['touren-warten-alle'],
  },
  {
    name: 'Körperwerte im Vergleich (üblich, Anteil von 100 Tagen)',
    home: 'src/lib/auswerten/normal.js',
    exports: ['normalOf', 'shareBelow', 'yearAgo', 'seasonOf'],
    low: [{ import: /from '[^']*\/normal\.js'/ }],
    // health.js: sein normalOf ruft die gemeinsame Stelle nur auf (Fund B3, 07.12.2026), es rechnet nicht selber
    // healthnormal.js: the same call without runes, so wohl.js (read by node tests) can use it; health.js normalOf calls it (Widersprüche-Jagd Runde 6)
    also: ['src/lib/health.js', 'src/lib/healthnormal.js'],
    allowed: [
      'src/lib/auswerten/heute.js',
      'src/lib/auswerten/hfv.js',
      'src/lib/auswerten/woche.js',
      // Noah «1b 2a 3a 4b 5a» 21.12.2026 (Meditations-Puls): the usual pulse drop reads «üblich» through the shared place (normalOf, placeIn, WORD)
      'src/lib/flow/hobby/MedPulsAuswertung.svelte',
      // Noah «1a 2c 3c 4b 5c» 29.12.2026 (Tagesakte, Idee 2): the sheet of one day names the usual range of the day's value through the shared place (normalOf, placeIn, WORD); nothing is counted again
      'src/lib/tagesakte/akte.js',
      'src/lib/tagesakte/Tagesakte.svelte',
      'src/lib/flow/medpulsmuster.js',
      'src/lib/flow/WeekMore.svelte',
      'src/lib/home/hfv.js',
      'src/lib/home/recovery.js',
      'src/lib/weiss/weiss.js',
      'src/pages/AuswertenVerlauf.svelte',
      // Noah «4a» 13.12.2026: the range of Fragen and Analyse (signals.js bandOf) reads «üblich» here instead of its own middle 80 %
      'src/lib/analyse/signals.js',
    ],
    waechter: ['hfv-anteil', 'ueblich-fragen-ruhepuls', 'puls-abfall-mittel'],
  },
];

function sources(dir = 'src', out = []) {
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (p === 'src/lib/i18n' || p === 'src/lib/news') continue;
      sources(p, out);
    } else if (/\.(svelte|js)$/.test(e.name) && !/\.gen\.js$/.test(e.name)) out.push(p);
  }
  return out;
}
const FILES = sources();
const TEXT = new Map(FILES.map((f) => [f, read(f)]));
const waechterSrc = fs
  .readdirSync(path.join(root, 'tests/e2e/gesamttest'))
  .filter((f) => /^zahlen-waechter.*\.spec\.js$/.test(f))
  .map((f) => read(`tests/e2e/gesamttest/${f}`))
  .join('\n');

describe('Neue Zahl nur an der gemeinsamen Stelle', () => {
  for (const fam of FAMILIEN) {
    const users = (f) => fam.low.some((l) => (l.import ? l.import.test(TEXT.get(f)) : l.call.test(TEXT.get(f))));
    const found = FILES.filter((f) => f !== fam.home && !(fam.also ?? []).includes(f) && !f.startsWith('src/lib/news/') && users(f));

    describe(fam.name, () => {
      it('die gemeinsame Stelle gibt es und sie hat ihre Namen', () => {
        expect(fs.existsSync(path.join(root, fam.home)), `${fam.home} fehlt`).toBe(true);
        const src = read(fam.home);
        for (const name of fam.exports) expect(new RegExp(`export (async )?(function|const) ${name}\\b`).test(src), `${fam.home} gibt ${name} nicht aus`).toBe(true);
      });
      it('eine neue Seite rechnet die Zahl nicht selber aus den Bausteinen', () => {
        const neu = found.filter((f) => !fam.allowed.includes(f));
        expect(neu, `Neue Stelle für «${fam.name}»: ${neu.join(', ')}. Nimm die gemeinsame Stelle (${fam.home}: ${fam.exports.join(', ')}) statt der Bausteine. Geht es nicht, trage die Datei in tests/zahlen-stellen.test.js unter «allowed» ein, schreibe den Grund in den Pull Request und gib der Zahl eine Zeile im Zahlen-Wächter.`).toEqual([]);
      });
      it('die Liste der Altlasten wird nur kürzer', () => {
        const alt = fam.allowed.filter((f) => !found.includes(f));
        expect(alt, `Diese Dateien binden den Baustein nicht mehr ein: streiche sie aus «allowed» (${fam.name}).`).toEqual([]);
      });
      it('der Zahlen-Wächter prüft die Zahl an allen Orten', () => {
        for (const key of fam.waechter) expect(waechterSrc.includes(`'${key}'`), `im Zahlen-Wächter fehlt die Prüfung «${key}» (${fam.name})`).toBe(true);
      });
    });
  }

  it('die bekannten Widersprüche des Zahlen-Wächters werden nur weniger', () => {
    const basis = JSON.parse(read('tests/zahlen-bekannt-basis.json')).bekannt;
    const keys = [];
    for (const f of fs.readdirSync(path.join(root, 'tests/e2e/gesamttest')).filter((x) => /^zahlen-waechter.*\.spec\.js$/.test(x))) {
      const block = read(`tests/e2e/gesamttest/${f}`).match(/const KNOWN = \{([\s\S]*?)\n\};/)?.[1] ?? '';
      keys.push(...[...block.matchAll(/^\s+'([a-z-]+)':/gm)].map((m) => m[1]));
    }
    const neu = keys.filter((k) => !basis.includes(k));
    expect(neu, `Neuer bekannter Widerspruch im Zahlen-Wächter: ${neu.join(', ')}. Behebe die Zahl, trage nichts ein: die Liste tests/zahlen-bekannt-basis.json darf nur kürzer werden.`).toEqual([]);
    const weg = basis.filter((k) => !keys.includes(k));
    expect(weg, `Diese Widersprüche stehen nicht mehr in KNOWN: streiche sie auch aus tests/zahlen-bekannt-basis.json: ${weg.join(', ')}`).toEqual([]);
  });

  it('die Regel steht in CLAUDE.md und in docs/ablauf-technik.md', () => {
    expect(read('CLAUDE.md')).toContain('Neue Zahl nur an der gemeinsamen Stelle');
    expect(read('docs/ablauf-technik.md')).toContain('Neue Zahl nur an der gemeinsamen Stelle');
  });
});
