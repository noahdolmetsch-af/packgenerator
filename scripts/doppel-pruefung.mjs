#!/usr/bin/env node
/**
 * «Doppel-Wächter» für echte Daten (Noah «a» 16.12.2026): liest ein Backup der App (die Datei liegt NIE im Repo, nur in /mnt/project-files/private/)
 * und sagt, ob dieselbe Einheit zweimal vorkommt: in der Liste Training › Aktivitäten, als Strava-Doppel oder als Haken der Uhr neben Strava.
 * Gleiche Regeln wie die App (src/lib/flow/doppelt-pruefen.js, doppelt-aufraeumen.js, dieselbe.js). Schreibt nichts.
 *
 *   node scripts/doppel-pruefung.mjs <backup.json> [--ohne-namen] [--streng]
 *
 * --ohne-namen  gibt nur Tag, Art und Uhrzeit aus (für Berichte ausserhalb von private/)
 * --streng      Ausstiegscode 1, wenn etwas gefunden wurde (für den täglichen Test)
 */
import fs from 'node:fs';

// Die Uhrzeiten der Liste sind die des Geräts (Noahs Handy: Zürich). Ohne diese Zeile rechnet ein Lauf in UTC (der tägliche Test) alles um eine Stunde
// versetzt und meldet Doppelte, die keine sind (16.12.2026: ein Haken von Hand um 20:45 neben einer langen Fahrt).
process.env.TZ = 'Europe/Zurich';
import { abgeschlossen } from '../src/lib/flow/abgeschlossen.js';
import { doppelteZeilen } from '../src/lib/flow/doppelt-pruefen.js';
import { stravaDoppel, uhrHakenNebenStrava } from '../src/lib/flow/doppelt-aufraeumen.js';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
if (!file) {
  console.error('Aufruf: node scripts/doppel-pruefung.mjs <backup.json> [--ohne-namen] [--streng]');
  process.exit(2);
}
const anon = args.includes('--ohne-namen');
const T = JSON.parse(fs.readFileSync(file, 'utf8')).tables ?? {};
const set = Object.fromEntries((T.settings ?? []).map((s) => [s.key, s.value]));
const HEAVY = new Set(['ser', 'sprof', 'prof', 'segs', 'dprof', 'splits', 'hw', 'curve', 'climbs', 'secs5', 'laps', 'photos']);
const slim = (T.activities ?? []).map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !HEAVY.has(k))));
const gone = new Set((set.stravaGone ?? []).map(String));
const activities = slim.filter((a) => a.day && !gone.has(String(a.id)));
const log = T.flowLog ?? [];

const rows = abgeschlossen({ activities, acts: T.flowActs ?? [], log, set, health: T.healthDays ?? [], declined: [] });
const label = (r) => `${r.day} ${r.time} ${r.fromWatch ? 'Uhr' : r.fromTick ? 'Haken' : 'Strava'} ${r.kind}${anon ? '' : ` «${(r.name || r.actId || '').slice(0, 30)}»`} ${Math.round((r.movingS || 0) / 60)} min`;
const zeilen = doppelteZeilen(rows);
const strava = stravaDoppel({ activities, log });
const byId = new Map(activities.map((a) => [String(a.id), a]));
const haken = uhrHakenNebenStrava({ activities, log });

console.log(`Geprüft: ${rows.length} Zeilen der Liste, ${activities.length} Strava-Aktivitäten, ${log.length} Haken.`);
console.log(`\n1. Dieselbe Einheit zweimal in der Liste: ${zeilen.length}`);
for (const z of zeilen.slice(0, 50)) console.log(`   ${label(z.a)}  ↔  ${label(z.b)}  (${z.why})`);
console.log(`\n2. Strava-Doppel (dieselbe Fahrt zweimal): ${strava.length}`);
for (const s of strava.slice(0, 50)) {
  const k = byId.get(s.keep);
  const d = byId.get(s.drop);
  console.log(`   ${k.day} ${anon ? '' : `«${(k.name || '').slice(0, 28)}» `}bleibt, ${anon ? '' : `«${(d.name || '').slice(0, 28)}» `}geht (${Math.round(d.movingS / 60)} min)`);
}
console.log(`\n3. Haken der Uhr neben derselben Einheit bei Strava: ${haken.length}`);
const total = zeilen.length + strava.length + haken.length;
console.log(total ? `\nGefunden: ${total}. Die App räumt 2 und 3 bei der nächsten Strava-Runde selbst auf (Zuletzt gelöscht).` : '\nNichts doppelt.');
if (args.includes('--streng') && total) process.exit(1);
