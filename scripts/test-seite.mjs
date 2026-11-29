// «Welche Tests nennen diese Seite?» (Noah «1-8» 26.11.2026, Schritt 4 des Plans «Tests auf den neuen App-Stand bringen», docs/tests.md).
// Vor einem PR, der eine Seite ändert, sucht man in tests/ jeden Test, der diese Seite berührt, auch aus anderen Bereichen
// (CLAUDE.md, «Tests»). Dieses Skript macht das in einem Schritt. Es ändert nichts. Aufruf:
//   node scripts/test-seite.mjs trips            Tests, die `#/trips` öffnen oder nennen
//   node scripts/test-seite.mjs "#/bikes?tab=care" dasselbe mit einer ganzen Adresse (nur das erste Wort zählt)
//   node scripts/test-seite.mjs --alle           jede Seite mit der Zahl ihrer Tests
//   node scripts/test-seite.mjs trips --json     als JSON
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { landkarte } from './test-landkarte.mjs';

/** `trips`, `#/trips`, `/trips/fuel`, `#/bikes?tab=care` → `trips`, `trips`, `trips`, `bikes` (das erste Wort der Adresse). */
export function seitenWort(eingabe) {
  const m = String(eingabe).trim().replace(/^#?\/?/, '').match(/^[a-z0-9-]*/i);
  return m ? m[0].toLowerCase() : '';
}

/** Adressen in einem Text: `#/<wort>` mit Zähler. */
export function adressenIn(text) {
  const n = new Map();
  for (const m of text.matchAll(/#\/([a-z0-9-]*)/gi)) n.set(m[1].toLowerCase(), (n.get(m[1].toLowerCase()) ?? 0) + 1);
  return n;
}

/** Die Tests, die `#/<seite>` nennen, nach Treffern absteigend. `texte`: Pfad → Text. */
export function testsFuerSeite(rows, texte, seite) {
  const wort = seitenWort(seite);
  return rows
    .map((r) => ({ path: r.path, area: r.area, etage: r.etage, treffer: adressenIn(texte[r.path] ?? '').get(wort) ?? 0 }))
    .filter((r) => r.treffer > 0)
    .sort((a, b) => b.treffer - a.treffer || a.path.localeCompare(b.path));
}

/** Jede Seite mit der Zahl der Dateien, die sie nennen. */
export function seitenUebersicht(rows, texte) {
  const n = new Map();
  for (const r of rows) for (const w of adressenIn(texte[r.path] ?? '').keys()) n.set(w, (n.get(w) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

function texteVon(rows, root) {
  return Object.fromEntries(rows.map((r) => [r.path, readFileSync(join(root, r.path), 'utf8')]));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const rows = landkarte('.');
  const texte = texteVon(rows, '.');
  if (process.argv.includes('--alle')) {
    for (const [w, n] of seitenUebersicht(rows, texte)) console.log(`${w || '(Heute)'}\t${n} Dateien`);
  } else if (!args.length) {
    console.error('Aufruf: node scripts/test-seite.mjs <Seite oder Adresse> [--json]   oder   --alle');
    process.exit(2);
  } else {
    const list = testsFuerSeite(rows, texte, args[0]);
    if (process.argv.includes('--json')) console.log(JSON.stringify(list, null, 2));
    else {
      console.log(`${list.length} Dateien nennen «#/${seitenWort(args[0])}»:`);
      for (const r of list) console.log(`${r.treffer}x\t${r.etage}\t${r.area}\t${r.path}`);
    }
  }
}
