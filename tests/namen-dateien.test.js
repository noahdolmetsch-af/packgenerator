// Bereich: Tests, Regeln und Doku
// Namen je PR in einer eigenen Datei (01.01.2027, docs/decisions/namen-je-pr-datei.md): jede Datei in docs/namen/ hat das Format,
// das das Aufräum-Skript übernimmt, und das Skript setzt die Zeilen mit den nächsten freien Nummern ans Ende der Tabelle.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { zeilenIn, fehlerIn, anhaengen, hoechsteNummer, dateien, ORDNER } from '../scripts/namen-aufraeumen.mjs';

const root = path.resolve(__dirname, '..');

describe('docs/namen/: eine Datei je PR', () => {
  it('has every file in the format the tidy script takes over', () => {
    const fehler = [];
    for (const f of dateien(root)) {
      const zeilen = zeilenIn(fs.readFileSync(path.join(root, ORDNER, f), 'utf8'));
      if (!zeilen.length) fehler.push(`${f}: keine Tabellenzeile`);
      for (const z of zeilen) { const e = fehlerIn(z); if (e) fehler.push(`${f}: ${e}`); }
    }
    expect(fehler).toEqual([]);
  });

  it('checks a row: four fields, empty number, a name in «…»', () => {
    expect(fehlerIn('| | Die Zeile X | Früher Y | **«Neu»** (Noah «a» 01.01.2027) |')).toBeNull();
    expect(fehlerIn('| 5 | Sache | Früher | **«Neu»** |')).toMatch(/Nummer/);
    expect(fehlerIn('| | Sache | **«Neu»** |')).toMatch(/vier Felder/);
    expect(fehlerIn('| | Sache | Früher | Neu |')).toMatch(/«…»/);
    expect(fehlerIn('| | | Früher | **«Neu»** |')).toMatch(/leer/);
  });

  it('puts new rows at the end of the table with the next free numbers', () => {
    const tabelle = '# Titel\n\n| Nr | Sache | Früher | Gilt |\n| --- | --- | --- | --- |\n| 1 | a | b | **«A»** |\n| 2 | c | d | **«B»** |\n| | e | f | **«C»** |\n\nSchluss\n';
    expect(hoechsteNummer(tabelle)).toBe(2);
    const neu = anhaengen(tabelle, ['| | g | h | **«D»** |', '| | i | j | **«E»** |']);
    expect(neu).toContain('| | e | f | **«C»** |\n| 3 | g | h | **«D»** |\n| 4 | i | j | **«E»** |\n\nSchluss');
  });

  it('reads the rows of a file and ignores heading, head and separator', () => {
    const text = '# Namen: Thema\n\n| Nr | Sache | Früher | Gilt |\n| --- | --- | --- | --- |\n| | a | b | **«A»** |\n';
    expect(zeilenIn(text)).toEqual(['| | a | b | **«A»** |']);
  });
});
