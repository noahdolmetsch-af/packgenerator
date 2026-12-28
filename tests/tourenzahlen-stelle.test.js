// Bereich: Ganze App
// «Tourenzahlen gleich» (Noah «ja» 20.12.2026, Zahlen-Abgleich 27.12.2026: «Dein Tourenjahr 2026» zeigte 20 Touren, Touren und Rückblick 18).
// Eine Seite, die Touren ZÄHLT oder als Statistik zeigt, liest sie aus `listTrips` (touren/aufraeumen.js): ohne archivierte, ohne Test-Touren und
// ohne die zwei Beispiel-Touren, sobald es eine echte Tour gibt. `homeTrips` bleibt für Heute und alles, was nur die nächste Tour sucht.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const STAT_FILES = [
  'src/pages/Trips.svelte',
  'src/pages/PastTrips.svelte',
  'src/pages/JahrStory.svelte',
  'src/pages/Gelernt.svelte',
  'src/pages/Chronik.svelte',
  'src/pages/Quellen.svelte',
  'src/lib/home/YearRow.svelte',
  'src/lib/woche/WocheGeschichte.svelte',
  'src/lib/review/Hub.svelte',
  'src/lib/review/Logbook.svelte',
  'src/lib/debrief/Pace.svelte',
  'src/lib/touren/tourdata.js',
  'src/lib/analyse/data.svelte.js',
];

describe('Tourenzahlen kommen von einer Stelle', () => {
  for (const f of STAT_FILES) {
    it(`${f} zählt mit listTrips, nicht mit homeTrips`, () => {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const code = src.replace(/\/\/.*$/gm, '');
      expect(/\bhomeTrips\s*\(/.test(code), `${f} ruft homeTrips auf; für Zahlen listTrips nehmen`).toBe(false);
    });
  }
});
