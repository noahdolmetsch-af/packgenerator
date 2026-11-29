// Bereich: Tests, Regeln und Doku
// Hürden für neue Tests (Noah «1-8» 26.11.2026, Schritt 4 des Plans «Tests auf den neuen App-Stand bringen», docs/tests.md):
// keine neuen festen Wartezeiten, neue Test-Dateien nennen ihren Bereich im Kopf, und das Skript «welche Tests nennen diese Seite» geht.
// Die Hürden treffen nur Neues: der Altbestand steht in tests/huerden-basis.json und wird in Schritt 6 Bereich für Bereich abgebaut.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { landkarte, bereichImKopf, GUELTIGE_BEREICHE } from '../scripts/test-landkarte.mjs';
import { basisAus, verstoesse, abbau, BASIS_PFAD } from '../scripts/test-huerden.mjs';
import { seitenWort, adressenIn, testsFuerSeite, seitenUebersicht } from '../scripts/test-seite.mjs';

const root = path.resolve(__dirname, '..');
const rows = landkarte(root);
const basis = JSON.parse(fs.readFileSync(path.join(root, BASIS_PFAD), 'utf8'));

describe('Hürde: keine neuen festen Wartezeiten, neue Dateien mit Bereich im Kopf', () => {
  it('has no file over its allowance and no new file without «// Bereich: …»', () => {
    // Wer hier rot wird: auf den Zustand warten statt auf Zeit (expect.poll, toBeVisible, waitForFunction), und die Zeile
    // «// Bereich: <Name>» in die ersten Zeilen der neuen Datei setzen (Namen: docs/tests.md).
    expect(verstoesse(rows, basis)).toEqual([]);
  });

  it('flags a file with more waits than its allowance, a new file with a wait, and a new file without a head', () => {
    const row = (p, over = {}) => ({ path: p, festeWartezeiten: 0, bereichImKopf: 'Heute', ...over });
    const b = { wartezeiten: { 'tests/e2e/alt.spec.js': 2 }, ohneKopf: ['tests/e2e/alt.spec.js'] };
    expect(verstoesse([row('tests/e2e/alt.spec.js', { festeWartezeiten: 2, bereichImKopf: null })], b)).toEqual([]);
    expect(verstoesse([row('tests/e2e/alt.spec.js', { festeWartezeiten: 3, bereichImKopf: null })], b)).toHaveLength(1);
    expect(verstoesse([row('tests/e2e/neu.spec.js', { festeWartezeiten: 1 })], b)).toHaveLength(1);
    expect(verstoesse([row('tests/e2e/neu.spec.js', { bereichImKopf: null })], b)).toHaveLength(1);
    expect(verstoesse([row('tests/e2e/neu.spec.js', { bereichImKopf: 'Kein Bereich' })], b)).toHaveLength(1);
    expect(verstoesse([row('tests/e2e/neu.spec.js')], b)).toEqual([]);
  });

  it('lets fewer waits through (the number may only fall)', () => {
    const b = { wartezeiten: { 'a.spec.js': 3 }, ohneKopf: ['a.spec.js'] };
    const r = [{ path: 'a.spec.js', festeWartezeiten: 1, bereichImKopf: null }];
    expect(verstoesse(r, b)).toEqual([]);
    expect(abbau(r, b)).toEqual({ basisSumme: 3, heuteSumme: 1, ohneKopf: 1 });
  });

  it('holds the base of today: every wait counted, every file without a head listed', () => {
    const heute = basisAus(rows);
    for (const [p, n] of Object.entries(heute.wartezeiten)) expect(basis.wartezeiten[p] ?? 0, p).toBeGreaterThanOrEqual(n);
  });

  it('reads «// Bereich: …» in the first lines and lets it win over name and address', () => {
    expect(bereichImKopf('// Bereich: Touren\nimport x')).toBe('Touren');
    expect(bereichImKopf('import x\n// Bereich: Touren')).toBe('Touren');
    expect(bereichImKopf(`${'\n'.repeat(20)}// Bereich: Touren`)).toBeNull();
    expect(bereichImKopf('// kein Bereich hier')).toBeNull();
    expect(GUELTIGE_BEREICHE).toContain('Ganze App');
    expect(GUELTIGE_BEREICHE).toContain('Heute');
    const mine = rows.find((r) => r.path === 'tests/test-huerden.test.js');
    expect(mine.area).toBe('Tests, Regeln und Doku');
    expect(mine.bereichImKopf).toBe('Tests, Regeln und Doku');
  });
});

describe('scripts/test-seite.mjs «welche Tests nennen diese Seite»', () => {
  it('takes the first word of an address or a page name', () => {
    expect(seitenWort('trips')).toBe('trips');
    expect(seitenWort('#/trips')).toBe('trips');
    expect(seitenWort('/trips/fuel')).toBe('trips');
    expect(seitenWort('#/bikes?tab=care')).toBe('bikes');
    expect(seitenWort('#/')).toBe('');
  });

  it('counts the addresses in a text', () => {
    const n = adressenIn("goto('#/trips'); goto('#/trips/fuel'); goto('#/bikes?tab=care')");
    expect(n.get('trips')).toBe(2);
    expect(n.get('bikes')).toBe(1);
  });

  it('lists the files that name a page, most hits first, with area and etage', () => {
    const r = [{ path: 'a.spec.js', area: 'Touren', etage: '3 Bereichstest' }, { path: 'b.test.js', area: 'Heute', etage: '4 Unit-Test' }, { path: 'c.spec.js', area: 'Packen', etage: '3 Bereichstest' }];
    const texte = { 'a.spec.js': "goto('#/trips')", 'b.test.js': "'#/trips' '#/trips' '#/pack'", 'c.spec.js': 'nichts' };
    const list = testsFuerSeite(r, texte, '#/trips');
    expect(list.map((x) => x.path)).toEqual(['b.test.js', 'a.spec.js']);
    expect(list[0]).toMatchObject({ treffer: 2, area: 'Heute', etage: '4 Unit-Test' });
    expect(seitenUebersicht(r, texte)[0]).toEqual(['trips', 2]);
  });

  it('finds the real tests of a real page', () => {
    const texte = Object.fromEntries(rows.map((x) => [x.path, fs.readFileSync(path.join(root, x.path), 'utf8')]));
    const list = testsFuerSeite(rows, texte, 'trips');
    expect(list.length).toBeGreaterThan(10);
    for (const x of list) expect(x.etage, x.path).toMatch(/^[1234] /);
  });
});

describe('docs/tests.md, Schritt 4', () => {
  it('says what the barrier is and how to ask which tests name a page', () => {
    const doc = fs.readFileSync(path.join(root, 'docs/tests.md'), 'utf8');
    expect(doc).toContain('scripts/test-huerden.mjs');
    expect(doc).toContain('scripts/test-seite.mjs');
    expect(doc).toContain('// Bereich:');
    expect(doc).toMatch(/^\| 4 \| .* \| erledigt/m);
  });
});
