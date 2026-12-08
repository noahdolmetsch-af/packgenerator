// Bereich: Heute
// Heute in Bausteine (Noah 29.11.2026 «a»): Wächter für die Form. Jeder Baustein in src/lib/home/heute/bausteine dockt sich selbst an
// (Platz und Reihenfolge im Modul-Skript), und alles, was die Bausteine bei Heute ablesen, gibt es auch (setHeute in Home.svelte).
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dockedRows } from '../src/lib/home/heute/jetzt.js';

const DIR = 'src/lib/home/heute';
const read = (f) => readFileSync(f, 'utf8');
const SLOTS = ['gruss', 'unter-gruss', 'vor-abfrage', 'vor-wand', 'nach-wand'];
const blocks = readdirSync(`${DIR}/bausteine`).filter((f) => f.endsWith('.svelte'));

describe('Heute in Bausteine: jeder Baustein dockt sich an', () => {
  it('es gibt Bausteine', () => {
    expect(blocks.length).toBeGreaterThan(15);
  });
  it('jeder hat einen bekannten Platz und eine Zahl als Reihenfolge', () => {
    for (const f of blocks) {
      const src = read(`${DIR}/bausteine/${f}`);
      const slot = src.match(/export const slot = '([\w-]+)'/)?.[1];
      expect(SLOTS, `${f}: slot`).toContain(slot);
      expect(src, `${f}: order`).toMatch(/export const order = \d+;/);
    }
  });
  it('in einem Platz haben zwei Bausteine nie dieselbe Reihenfolge', () => {
    const seen = new Map();
    for (const f of blocks) {
      const src = read(`${DIR}/bausteine/${f}`);
      const key = `${src.match(/export const slot = '([\w-]+)'/)[1]}:${src.match(/export const order = (\d+);/)[1]}`;
      expect(seen.has(key), `${f} und ${seen.get(key)} stehen beide auf ${key}`).toBe(false);
      seen.set(key, f);
    }
  });
  it('jeder Platz wird auf Heute gezeichnet', () => {
    const frame = read('src/pages/Home.svelte') + read(`${DIR}/Gruss.svelte`);
    // a place may carry one more property («gruss» draws «Starte hier» after «Letzte Aktivität» with `mark`), but it is always drawn
    for (const slot of SLOTS) expect(frame, slot).toMatch(new RegExp(`<Bausteine slot="${slot}"( [\\w=\\{\\}]+)* />`));
  });
  it('eine neue Kachel dockt mit einer id an', () => {
    const dir = `${DIR}/kacheln`;
    if (!existsSync(dir)) return;
    for (const f of readdirSync(dir).filter((x) => x.endsWith('.svelte'))) expect(read(`${dir}/${f}`), f).toMatch(/export const id = '[\w-]+';/);
  });
});

describe('Heute in Bausteine: was die Bausteine bei Heute ablesen, gibt es', () => {
  const home = read('src/pages/Home.svelte');
  const start = home.indexOf('const heuteState = {');
  const ctx = home.slice(start, home.indexOf('\n  };', start));
  const keys = new Set([...ctx.matchAll(/^ {4}(?:get )?(\w+)/gm)].map((m) => m[1]));
  const files = [
    ...readdirSync(DIR).filter((f) => f.endsWith('.svelte')).map((f) => `${DIR}/${f}`),
    ...blocks.map((f) => `${DIR}/bausteine/${f}`),
    ...(existsSync(`${DIR}/kacheln`) ? readdirSync(`${DIR}/kacheln`).map((f) => `${DIR}/kacheln/${f}`) : []),
  ];
  it('jedes h.name ist in setHeute von Home.svelte gesetzt', () => {
    for (const f of files) {
      for (const m of read(f).matchAll(/\bh\.(\w+)/g)) expect(keys.has(m[1]), `${f}: h.${m[1]} fehlt in setHeute`).toBe(true);
    }
  });
});

describe('Heute in Bausteine: neue Zeilen von Jetzt dran docken an', () => {
  it('dockedRows gibt eine Liste zurueck (ohne Dateien in jetzt/ leer)', () => {
    const rows = dockedRows({});
    expect(Array.isArray(rows)).toBe(true);
    for (const r of rows) expect(typeof r.key).toBe('string');
  });
  it('Home.svelte nimmt die angedockten Zeilen vor dem Sortieren dazu', () => {
    expect(read('src/pages/Home.svelte')).toMatch(/rows\.push\(\.\.\.dockedRows\(heuteState\)\);\n\s*\/\/ milestones and the evening rows first/);
  });
});
