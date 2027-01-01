// Impeccable-Nachtbericht (Noah «1-8» 26.11.2026, Schritt 7 des Test-Plans): the report turns the nightly measurements
// (tests/e2e/impeccable/sweep.spec.js) into a short German text, with classes, and never fails by itself.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { routen, bericht, klasse, TALL, detektorBericht, REGELN } from '../scripts/impeccable-bericht.mjs';
import { detektorFunde, DEBUG_PORT } from '../scripts/impeccable-detektor.mjs';

const appStand = readFileSync(new URL('../docs/app-stand.md', import.meta.url), 'utf8');
const workflow = readFileSync(new URL('../.github/workflows/impeccable-nacht.yml', import.meta.url), 'utf8');
const config = readFileSync(new URL('../playwright.config.js', import.meta.url), 'utf8');
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

describe('Impeccable-Nachtbericht: addresses', () => {
  it('takes the addresses of the app list, Today first, without placeholders', () => {
    const r = routen(appStand);
    expect(r[0]).toBe('#/');
    expect(r.length).toBeGreaterThan(100);
    expect(new Set(r).size).toBe(r.length);
    for (const x of r.slice(1)) {
      expect(x.startsWith('#/')).toBe(true);
      expect(x, 'no placeholder that needs a record').not.toMatch(/[/=]$|[?&](bike|act)=|\?(neu|day|print|shop|weigh|sample|q=)/);
    }
  });

  it('drops placeholders and duplicates', () => {
    expect(routen('x #/a #/a #/b/ #/c?q= #/d?bike=1 #/e?tab=care')).toEqual(['#/', '#/a', '#/e?tab=care']);
  });
});

describe('Impeccable-Nachtbericht: report', () => {
  const part = (size, extra = {}) => ({ size, routes: 3, pages: [{ hash: '#/', h: 1200, small: 0 }, { hash: '#/lang', h: TALL + 1, small: 3 }], findings: [], ...extra });

  it('says all is fine when nothing is found', () => {
    const t = bericht([{ sizes: [part('phone', { pages: [{ hash: '#/', h: 900, small: 0 }] })] }], { datum: '2026-11-26' });
    expect(t).toContain('Impeccable-Nachtbericht 2026-11-26');
    expect(t).toContain('Alles in Ordnung');
    expect(t).not.toContain('| Klasse |');
  });

  it('classes the findings: A broken, C wording, D long pages, tap areas only counted', () => {
    expect(klasse('schiebt seitlich')).toBe('A');
    expect(klasse('lädt nicht')).toBe('A');
    expect(klasse('englisch')).toBe('C');
    const t = bericht([{ sizes: [part('phone', { findings: [{ hash: '#/x', what: 'englisch', detail: 'Save' }, { hash: '#/y', what: 'schiebt seitlich', detail: '500 > 390 px' }] })] }]);
    expect(t).toContain('A 1 · C 1 · D 1');
    expect(t).toContain('| A | Handy 390 | `#/y` | schiebt seitlich');
    expect(t).toContain('| D | Handy 390 | `#/lang` | sehr lange Seite');
    expect(t).toContain('1 Seiten mit Tippflächen unter 36 px (nur gezählt)');
  });

  it('handles the three sizes of the two parts', () => {
    const t = bericht([{ sizes: [part('phone')] }, { sizes: [part('laptop'), part('desktop')] }]);
    for (const n of ['Handy 390', 'Laptop 1440×800', 'Computer 1440×900']) expect(t).toContain(n);
  });
});

describe('Impeccable-Nachtbericht: night workflow', () => {
  it('never turns red, writes no issue and uses the Playwright image of the package', () => {
    expect(workflow).toContain('continue-on-error: true');
    expect(workflow).not.toContain('gh issue');
    expect(workflow).not.toMatch(/issues:\s*write/);
    const tag = workflow.match(/mcr\.microsoft\.com\/playwright:v([\d.]+)-/)[1];
    expect(tag).toBe((pkg.devDependencies?.['@playwright/test'] ?? pkg.dependencies?.['@playwright/test']).replace(/^[^\d]*/, ''));
    expect(workflow).toContain("IMPECCABLE: '1'");
  });

  it('a pull request never runs the sweep', () => {
    expect(config).toContain("process.env.IMPECCABLE ? [] : ['**/impeccable/**']");
    expect(workflow).not.toContain('pull_request');
  });

  it('uses only the fictional data', () => {
    const spec = readFileSync(new URL('./e2e/impeccable/sweep.spec.js', import.meta.url), 'utf8');
    expect(spec).toContain('start(page, context, info)'); // the Gesamttest fixture import
    expect(spec).not.toMatch(/\/mnt\/project-files|private\//);
  });
});

describe('Impeccable-Detektor (Noah «ja einbauen» 01.01.2027): report and set-up', () => {
  const f = (regel, stelle = 'body') => ({ regel, name: regel, stelle });
  const teil = (size, pages) => ({ sizes: [{ size, routes: pages.length, pages }] });

  it('reads the detector output, also when it is empty or not JSON', () => {
    expect(detektorFunde('')).toEqual([]);
    expect(detektorFunde('no json')).toEqual([]);
    const out = JSON.stringify([{ antipattern: 'low-contrast', name: 'Low contrast', category: 'quality', severity: 'warning', selector: 'p.sub' }]);
    expect(detektorFunde(out)).toEqual([{ regel: 'low-contrast', name: 'Low contrast', kategorie: 'quality', schwere: 'warning', stelle: 'p.sub' }]);
  });

  it('says all is fine when the detector finds nothing', () => {
    const t = detektorBericht([teil('phone', [{ hash: '#/', findings: [] }])]);
    expect(t).toContain('Design-Detektor');
    expect(t).toContain('keine. Alles in Ordnung');
    expect(detektorBericht([])).toBe('');
  });

  it('counts pages per rule, puts measurable facts before taste and never turns red', () => {
    const t = detektorBericht([
      teil('phone', [
        { hash: '#/', findings: [f('cream-palette'), f('low-contrast', 'p.sub')] },
        { hash: '#/touren', findings: [f('cream-palette'), f('low-contrast', 'p.sub')] },
        { hash: '#/x', error: 'lädt nicht', findings: [] },
      ]),
    ]);
    expect(t).toContain('2 Adressen geprüft, 4 Funde, 1 nicht geladen');
    expect(t).toContain('2 Regeln schlagen an, davon 1 messbar und 1 Stil');
    expect(t.indexOf('`low-contrast`')).toBeLessThan(t.indexOf('`cream-palette`'));
    expect(t).toContain('| messbar | `low-contrast` | Text hebt sich zu schwach vom Hintergrund ab | 2 |');
    expect(REGELN['side-tab'][0]).toBe('stil');
  });

  it('puts the rules that hit nearly every page into one line «Gilt überall» (Noah «1a» 01.01.2027)', () => {
    const seiten = ['#/', '#/a', '#/b', '#/c'].map((hash) => ({ hash, findings: [f('cream-palette'), f('overused-font'), ...(hash === '#/a' ? [f('low-contrast', 'p.x')] : [])] }));
    const t = detektorBericht([teil('phone', seiten)]);
    expect(t).toContain('1 Regeln schlagen an, davon 1 messbar und 0 Stil');
    expect(t).toContain('**Gilt überall (fast jede Seite, nicht in der Tabelle):** Cremefarbener Hintergrund (`cream-palette`), Sehr häufig benutzte Schriftart (`overused-font`)');
    expect(t).not.toContain('| stil | `cream-palette`');
    // on a few pages only they stay in the table
    const wenig = detektorBericht([teil('phone', [{ hash: '#/', findings: [f('cream-palette')] }, ...['#/a', '#/b', '#/c'].map((hash) => ({ hash, findings: [] }))])]);
    expect(wenig).toContain('| stil | `cream-palette`');
    expect(wenig).not.toContain('Gilt überall');
    // nothing else found
    const nur = detektorBericht([teil('phone', [{ hash: '#/', findings: [f('cream-palette')] }])]);
    expect(nur).toContain('sonst keine. **Gilt überall:**');
  });

  it('runs inside the existing night job, never in a pull request, and sends nothing out', () => {
    const spec = readFileSync(new URL('./e2e/impeccable/detektor.spec.js', import.meta.url), 'utf8');
    expect(spec).toContain('start(page, context, info)'); // the fictional data only
    expect(spec).not.toMatch(/\/mnt\/project-files|private\//);
    expect(spec).toContain("DO_NOT_TRACK: '1'");
    expect(spec).toContain("IMPECCABLE_OFFLINE: '1'");
    expect(spec).not.toMatch(/expect\(/); // findings never fail the test
    expect(config).toContain(`--remote-debugging-port=${DEBUG_PORT}`);
    expect(config).toContain('process.env.IMPECCABLE ?');
    expect(workflow).toContain('tests/e2e/impeccable/'); // the workflow runs the whole folder: the detector needs no workflow change
    expect(pkg.devDependencies.impeccable, 'pinned exactly, Apache-2.0').toMatch(/^\d+\.\d+\.\d+$/);
  });
});
