#!/usr/bin/env node
// Impeccable-Nachtbericht (Noah «1-8» 26.11.2026, Schritt 7 des Test-Plans, thread «Tests auf den neuen App-Stand bringen»):
// every night a robot opens every page of the app list (docs/app-stand.md) on a phone (390 px), a laptop (1440×800, Noah's Mac
// with the bookmarks bar) and a computer (1440×900), with the fictional data only (tests/fixtures/gesamttest), and writes what it
// measured (tests/e2e/impeccable/sweep.spec.js). This file turns the measurements into one short German report. It never fails a
// run (no red, only findings): Noah reads it in the morning round, the judgement «is it beautiful and clear?» stays with the daily
// impeccable check of the live app (the thread «Täglichen impeccable-Test um 4:40 einrichten»).
// Classes: A broken or wrong (does not load, error page, error in the browser, page pushes sideways, a control cut off),
// C wording (English text that has a German one), D fine print (very long pages, small tap areas: only counted).
// B (the main thing sits too low) is a judgement of the eye and is not measured here.
// 01.01.2027 (Noah «ja einbauen»): a second block «Design-Detektor» is added from detektor-phone.json / detektor-desktop.json (the automatic
// checker of pbakaus/impeccable, tests/e2e/impeccable/detektor.spec.js); it is also only findings, never red.
// Usage: node scripts/impeccable-bericht.mjs <folder with phone.json, desktop.json, detektor-*.json>   (writes <folder>/bericht.md)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const TALL = 9000; // px: a page that long on a phone is a finding of class D
export const SIZE_NAMES = { phone: 'Handy 390', laptop: 'Laptop 1440×800', desktop: 'Computer 1440×900' };

/** Class of a finding: A (kaputt oder falsch), C (Wortlaut). */
export const klasse = (what) => (what === 'englisch' ? 'C' : 'A');

/** The addresses of docs/app-stand.md that can be opened as they are (no placeholder, no address that needs a record). */
export function routen(md) {
  const found = String(md).match(/#\/[a-zA-Z0-9/_?=&.-]+/g) ?? [];
  const ok = found.filter((r) => !/[/=]$/.test(r) && !/\?(neu|day|print|shop|weigh|sample|q=)/.test(r) && !/[?&](bike|act)=/.test(r));
  return ['#/', ...[...new Set(ok)].filter((r) => r !== '#/').sort()];
}

/** One report from the part files ({ size, routes, pages: [{ hash, h, small }], findings: [{ hash, what, detail }] } per size). */
export function bericht(parts, { datum = new Date().toISOString().slice(0, 10) } = {}) {
  const sizes = parts.flatMap((p) => p.sizes ?? [p]);
  const lines = [`## Impeccable-Nachtbericht ${datum}`, '', 'Messung der ganzen App mit erfundenen Daten; nur Funde, nie rot. Das Urteil «klar und schön?» gibt der tägliche impeccable-Test der Live-App.', ''];
  const all = [];
  for (const s of sizes) {
    const name = SIZE_NAMES[s.size] ?? s.size;
    const fs = s.findings ?? [];
    const pages = s.pages ?? [];
    const tall = pages.filter((p) => p.h > TALL);
    const small = pages.filter((p) => p.small > 0).length;
    for (const f of fs) all.push({ ...f, size: name, klasse: klasse(f.what) });
    for (const p of tall) all.push({ hash: p.hash, what: 'sehr lange Seite', detail: `${p.h} px`, size: name, klasse: 'D' });
    lines.push(`- **${name}:** ${pages.length} Adressen geöffnet, ${fs.length} Funde, ${small} Seiten mit Tippflächen unter 36 px (nur gezählt).`);
  }
  lines.push('');
  const counts = Object.fromEntries(['A', 'C', 'D'].map((k) => [k, all.filter((f) => f.klasse === k).length]));
  lines.push(`**Funde:** A ${counts.A} · C ${counts.C} · D ${counts.D}${counts.A + counts.C + counts.D ? '' : '. Alles in Ordnung.'}`, '');
  if (all.length) {
    lines.push('| Klasse | Grösse | Adresse | Was | Genau |', '|---|---|---|---|---|');
    for (const f of all.sort((a, b) => a.klasse.localeCompare(b.klasse) || a.hash.localeCompare(b.hash))) {
      lines.push(`| ${f.klasse} | ${f.size} | \`${f.hash}\` | ${f.what} | ${String(f.detail ?? '').replace(/\|/g, '/').replace(/\n/g, ' ').slice(0, 200)} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

export function readParts(dir, re = /^(phone|desktop)\.json$/) {
  return readdirSync(dir)
    .filter((f) => re.test(f))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')));
}

// What each detector rule looks at, in plain German (unknown rules show the detector's own name).
// «messbar» = a fact that can be checked on the page (contrast, cut-off, too small); «stil» = a judgement of taste that the eye must confirm.
export const REGELN = {
  'low-contrast': ['messbar', 'Text hebt sich zu schwach vom Hintergrund ab'],
  'gray-on-color': ['messbar', 'Grauer Text auf farbigem Grund'],
  'tiny-text': ['messbar', 'Sehr kleine Schrift'],
  'undersized-ui-text': ['messbar', 'Zu kleine Schrift in Knöpfen und Beschriftungen'],
  'text-overflow': ['messbar', 'Text läuft über seinen Kasten hinaus'],
  'clipped-overflow-container': ['messbar', 'Inhalt wird im Kasten abgeschnitten'],
  'text-occlusion': ['messbar', 'Text wird von etwas anderem verdeckt'],
  'content-hidden-at-rest': ['messbar', 'Inhalt ist in Ruhe unsichtbar'],
  'first-viewport-column-overflow': ['messbar', 'Eine Spalte ragt über den sichtbaren Bereich'],
  'body-text-viewport-edge': ['messbar', 'Text klebt am Bildschirmrand'],
  'edge-flush-cards': ['messbar', 'Karten stossen an den Bildschirmrand'],
  'hover-layout-shift': ['messbar', 'Die Seite springt, wenn die Maus darüberfährt'],
  'broken-image': ['messbar', 'Bild lädt nicht'],
  'script-error': ['messbar', 'Fehler im Programm der Seite'],
  'skipped-heading': ['messbar', 'Überschriftenstufe übersprungen'],
  'line-length': ['stil', 'Zeilen sind sehr lang'],
  'straggler': ['stil', 'Einzelnes Wort allein in der letzten Zeile'],
  'cramped-padding': ['stil', 'Zu wenig Luft im Kasten'],
  'tight-leading': ['stil', 'Zeilenabstand sehr eng'],
  'nested-cards': ['stil', 'Karte in Karte'],
  'side-tab': ['stil', 'Farbiger Seitenstreifen an einer Karte'],
  'border-accent-on-rounded': ['stil', 'Dicker Farbrand an einer runden Karte'],
  'gradient-text': ['stil', 'Text mit Farbverlauf'],
  'monotonous-spacing': ['stil', 'Überall derselbe Abstand'],
  'flat-type-hierarchy': ['stil', 'Schriftgrössen zu ähnlich'],
  'overused-font': ['stil', 'Sehr häufig benutzte Schriftart'],
  'cream-palette': ['stil', 'Cremefarbener Hintergrund'],
  'ai-color-palette': ['stil', 'Violett- oder Cyan-Farbverlauf'],
  'dark-glow': ['stil', 'Leuchtende farbige Schatten'],
  'icon-tile-stack': ['stil', 'Symbol-Kachel über der Überschrift'],
  'all-caps-body': ['stil', 'Fliesstext in Grossbuchstaben'],
  'wide-tracking': ['stil', 'Sehr weite Buchstabenabstände'],
  'heading-rhythm': ['stil', 'Überschriften ohne Rhythmus'],
  'unbalanced-heading': ['stil', 'Überschrift bricht unschön um'],
  'justified-text': ['stil', 'Blocksatz'],
  'pulsing-dot': ['stil', 'Pulsierender Punkt'],
  'hard-offset-shadow': ['stil', 'Harter Schatten ohne Weichzeichnung'],
  'repeated-container-text': ['stil', 'Gleicher Text in vielen Kästen'],
};
const EIGENE = (r) => REGELN[r] ?? ['stil', null];
// Rules for advertising pages that hit nearly every page of this app and say nothing new (Noah «1a» 01.01.2027): one line «Gilt überall», not in the table.
export const UEBERALL = ['overused-font', 'cream-palette'];
export const UEBERALL_AB = 0.9; // share of the checked addresses

/** Short German block from the detector parts ({ sizes: [{ size, routes, pages: [{ hash, error?, findings: [{ regel, name, stelle }] }] }] }). */
export function detektorBericht(parts, { maxZeilen = 25 } = {}) {
  const sizes = parts.flatMap((p) => p.sizes ?? [p]);
  if (!sizes.length) return '';
  const lines = ['### Design-Detektor (impeccable)', '', 'Der automatische Prüfer von Impeccable schaut die fertig gezeichnete Seite an (erfundene Daten). Nur Funde, nie rot. «Messbar» sind Tatsachen, «Stil» sind Hinweise, die das Auge bestätigen muss.', ''];
  const byRule = new Map();
  for (const s of sizes) {
    const name = SIZE_NAMES[s.size] ?? s.size;
    const ok = (s.pages ?? []).filter((p) => !p.error);
    lines.push(`- **${name}:** ${ok.length} Adressen geprüft, ${ok.reduce((n, p) => n + p.findings.length, 0)} Funde${(s.pages ?? []).length - ok.length ? `, ${(s.pages ?? []).length - ok.length} nicht geladen` : ''}.`);
    for (const p of ok)
      for (const f of p.findings) {
        const e = byRule.get(f.regel) ?? { regel: f.regel, name: f.name, pages: new Set(), sizes: new Set(), stellen: new Map() };
        e.pages.add(p.hash);
        e.sizes.add(name);
        e.stellen.set(f.stelle, (e.stellen.get(f.stelle) ?? 0) + 1);
        byRule.set(f.regel, e);
      }
  }
  lines.push('');
  if (!byRule.size) return [...lines, '**Funde:** keine. Alles in Ordnung.', ''].join('\n');
  const alle = new Set(sizes.flatMap((s) => (s.pages ?? []).filter((p) => !p.error).map((p) => p.hash))).size || 1;
  const ueberall = [...byRule.values()].filter((e) => UEBERALL.includes(e.regel) && e.pages.size / alle >= UEBERALL_AB);
  for (const e of ueberall) byRule.delete(e.regel);
  const rows = [...byRule.values()].map((e) => ({ ...e, art: EIGENE(e.regel)[0], text: EIGENE(e.regel)[1] ?? e.name, n: e.pages.size })).sort((a, b) => (a.art === b.art ? b.n - a.n : a.art === 'messbar' ? -1 : 1));
  if (!rows.length) return [...lines, `**Funde:** sonst keine. **Gilt überall:** ${ueberall.map((e) => `${EIGENE(e.regel)[1] ?? e.name} (\`${e.regel}\`)`).join(', ')}.`, ''].join('\n');
  const mess = rows.filter((r) => r.art === 'messbar').length;
  lines.push(`**Funde:** ${rows.length} Regeln schlagen an, davon ${mess} messbar und ${rows.length - mess} Stil.`);
  if (ueberall.length) lines.push(`**Gilt überall (fast jede Seite, nicht in der Tabelle):** ${ueberall.map((e) => `${EIGENE(e.regel)[1] ?? e.name} (\`${e.regel}\`)`).join(', ')}.`);
  lines.push('', '| Art | Regel | Was sie meint | Seiten (von ' + alle + ') | Grössen | Häufigste Stelle |', '|---|---|---|---|---|---|');
  for (const r of rows.slice(0, maxZeilen)) {
    const top = [...r.stellen.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '';
    lines.push(`| ${r.art} | \`${r.regel}\` | ${r.text} | ${r.n} | ${[...r.sizes].map((x) => x.split(' ')[0]).join(', ')} | \`${String(top).replace(/\|/g, '/').replace(/\n/g, ' ').slice(0, 80)}\` |`);
  }
  if (rows.length > maxZeilen) lines.push('', `… und ${rows.length - maxZeilen} weitere Regeln (siehe detektor-*.json).`);
  lines.push('');
  return lines.join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = process.argv[2];
  if (!dir) {
    console.error('Usage: node scripts/impeccable-bericht.mjs <folder>');
    process.exit(2);
  }
  const text = bericht(readParts(dir)) + '\n' + detektorBericht(readParts(dir, /^detektor-(phone|desktop)\.json$/));
  writeFileSync(join(dir, 'bericht.md'), text);
  console.log(text);
}
