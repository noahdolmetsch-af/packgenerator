#!/usr/bin/env node
/**
 * Namen aufräumen (01.01.2027, docs/decisions/namen-je-pr-datei.md): übernimmt die Zeilen der Dateien in docs/namen/*.md
 * (je PR eine Datei, Nummer leer) in die Tabelle von docs/namen.md, mit den nächsten freien Nummern, und löscht die Dateien.
 *   node scripts/namen-aufraeumen.mjs [--pruefen]
 * --pruefen: zeigt nur, was passieren würde, schreibt nichts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const TABELLE = 'docs/namen.md';
export const ORDNER = 'docs/namen';

const zellen = (zeile) => zeile.trim().replace(/^\||\|$/g, '').split('|').map((z) => z.trim());

/** Die Tabellenzeilen einer Datei aus docs/namen/ (Zeilen, die mit «|» beginnen; ohne Kopf und Trennzeile). */
export function zeilenIn(text) {
  return text
    .split('\n')
    .filter((z) => z.trim().startsWith('|'))
    .filter((z) => !/^\|\s*(Nr|-+)\s*\|/.test(z.trim()))
    .map((z) => z.trim());
}

/** Prüft eine Zeile aus einer Datei: vier Felder, Nummer leer, Sache und «Gilt» gefüllt. Gibt einen Fehlertext oder null. */
export function fehlerIn(zeile) {
  const z = zellen(zeile);
  if (z.length !== 4) return `nicht vier Felder, sondern ${z.length}: ${zeile.slice(0, 60)}`;
  if (z[0] !== '') return `die Nummer bleibt leer (sie wird beim Aufräumen vergeben): ${zeile.slice(0, 60)}`;
  if (!z[1] || !z[3]) return `«Sache» und «Gilt» dürfen nicht leer sein: ${zeile.slice(0, 60)}`;
  if (!/«[^»]+»/.test(z[3])) return `«Gilt» nennt den Namen in «…»: ${zeile.slice(0, 60)}`;
  return null;
}

/** Die höchste Nummer in der Tabelle. */
export function hoechsteNummer(tabelle) {
  let max = 0;
  for (const z of tabelle.split('\n')) {
    const m = /^\|\s*(\d+)\s*\|/.exec(z);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return max;
}

/** Hängt die Zeilen mit den nächsten Nummern ans Ende der Tabelle (das Ende der Tabelle = die letzte Zeile, die mit «|» beginnt). */
export function anhaengen(tabelle, zeilen) {
  const lines = tabelle.split('\n');
  let letzte = -1;
  lines.forEach((z, i) => { if (z.trim().startsWith('|')) letzte = i; });
  if (letzte < 0) throw new Error('keine Tabelle in docs/namen.md');
  let nr = hoechsteNummer(tabelle);
  const neu = zeilen.map((z) => `| ${++nr} |${z.trim().replace(/^\|\s*\|/, '')}`);
  lines.splice(letzte + 1, 0, ...neu);
  return lines.join('\n');
}

export function dateien(rootDir = root) {
  const dir = path.join(rootDir, ORDNER);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md') && f.toLowerCase() !== 'readme.md').sort();
}

function main() {
  const pruefen = process.argv.includes('--pruefen');
  const liste = dateien();
  if (!liste.length) return console.log('Nichts aufzuräumen: docs/namen/ hat keine Dateien mit neuen Namen.');
  const alle = [];
  for (const f of liste) {
    const zeilen = zeilenIn(fs.readFileSync(path.join(root, ORDNER, f), 'utf8'));
    for (const z of zeilen) {
      const fehler = fehlerIn(z);
      if (fehler) { console.error(`${f}: ${fehler}`); process.exitCode = 1; }
    }
    alle.push(...zeilen);
  }
  if (process.exitCode) return;
  const pfad = path.join(root, TABELLE);
  const neu = anhaengen(fs.readFileSync(pfad, 'utf8'), alle);
  console.log(`${alle.length} Zeilen aus ${liste.length} Dateien ${pruefen ? 'würden übernommen' : 'übernommen'} (ab Nummer ${hoechsteNummer(fs.readFileSync(pfad, 'utf8')) + 1}).`);
  if (pruefen) return;
  fs.writeFileSync(pfad, neu);
  for (const f of liste) fs.unlinkSync(path.join(root, ORDNER, f));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
