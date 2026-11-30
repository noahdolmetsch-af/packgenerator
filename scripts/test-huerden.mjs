// Hürden für neue Tests (Noah «1-8» 26.11.2026, Schritt 4 des Plans «Tests auf den neuen App-Stand bringen», docs/tests.md).
// Zwei Hürden, die nur Neues treffen; der Altbestand steht in tests/huerden-basis.json und wird in Schritt 6 Bereich für Bereich abgebaut:
//   1. Keine neuen festen Wartezeiten: eine Test-Datei darf nicht mehr `waitForTimeout`-Aufrufe haben als in der Basis (neue Datei: keinen).
//   2. Bereich im Kopf: eine neue Test-Datei nennt in den ersten Zeilen `// Bereich: <Name>` (ein Name aus docs/tests.md);
//      steht die Zeile da, muss der Name stimmen (auch in alten Dateien).
// Aufruf:
//   node scripts/test-huerden.mjs               prüft und sagt, was verletzt ist (Ausstieg 1 bei Verstössen)
//   node scripts/test-huerden.mjs --schreiben   schreibt die Basis neu (nur, wenn die Zahlen gesunken sind oder Dateien weg sind)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { landkarte, GUELTIGE_BEREICHE } from './test-landkarte.mjs';

export const BASIS_PFAD = 'tests/huerden-basis.json';

/** Die Basis aus dem heutigen Stand: Wartezeiten je Datei (nur > 0) und die Dateien ohne Bereich im Kopf. */
export function basisAus(rows) {
  const wartezeiten = {};
  for (const r of rows) if (r.festeWartezeiten > 0) wartezeiten[r.path] = r.festeWartezeiten;
  const ohneKopf = rows.filter((r) => !r.bereichImKopf).map((r) => r.path);
  return { wartezeiten, ohneKopf };
}

/** Was gegen die Hürden verstösst. Leere Liste = alles in Ordnung. */
export function verstoesse(rows, basis) {
  const out = [];
  const alt = new Set(basis.ohneKopf ?? []);
  for (const r of rows) {
    const erlaubt = basis.wartezeiten?.[r.path] ?? 0;
    if (r.festeWartezeiten > erlaubt) {
      out.push(`${r.path}: ${r.festeWartezeiten} feste Wartezeiten (erlaubt ${erlaubt}). Auf den Zustand warten (expect.poll, toBeVisible, waitForFunction), nie auf Zeit.`);
    }
    if (r.bereichImKopf && !GUELTIGE_BEREICHE.includes(r.bereichImKopf)) {
      out.push(`${r.path}: «Bereich: ${r.bereichImKopf}» ist kein Bereich aus docs/tests.md.`);
    }
    if (!r.bereichImKopf && !alt.has(r.path)) {
      out.push(`${r.path}: neue Datei ohne «// Bereich: <Name>» in den ersten Zeilen (Namen: docs/tests.md).`);
    }
  }
  return out;
}

/** Stand der Basis gegenüber heute: wie viele Dateien und Wartezeiten sie noch führt. Dient dem Bericht, nicht der Prüfung. */
export function abbau(rows, basis) {
  const heute = Object.fromEntries(rows.map((r) => [r.path, r.festeWartezeiten]));
  const basisSumme = Object.values(basis.wartezeiten ?? {}).reduce((a, b) => a + b, 0);
  const heuteSumme = Object.keys(basis.wartezeiten ?? {}).reduce((a, p) => a + Math.min(heute[p] ?? 0, basis.wartezeiten[p]), 0);
  return { basisSumme, heuteSumme, ohneKopf: (basis.ohneKopf ?? []).length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const rows = landkarte('.');
  if (process.argv.includes('--schreiben')) {
    writeFileSync(join('.', BASIS_PFAD), `${JSON.stringify(basisAus(rows), null, 1)}\n`);
    console.log(`geschrieben: ${BASIS_PFAD}`);
  } else {
    const basis = JSON.parse(readFileSync(join('.', BASIS_PFAD), 'utf8'));
    const v = verstoesse(rows, basis);
    if (v.length) {
      console.log(v.join('\n'));
      process.exit(1);
    }
    const a = abbau(rows, basis);
    console.log(`in Ordnung. Feste Wartezeiten in der Basis: ${a.basisSumme}; Dateien ohne Bereich im Kopf (Altbestand): ${a.ohneKopf}.`);
  }
}
