// Bereich: Auswerten und Analyse
// «Erholungsnote aus der Uhr» (Noah «2c» 29.12.2026, docs/decisions/erholungsnote.md): erfundene Daten, Kalendertage.
import { describe, it, expect } from 'vitest';
import { recoveryNote, noteSeries, recoveryParts } from '../src/lib/form.js';
import { dayTable } from '../src/lib/messwerte.js';
import fs from 'node:fs';
import path from 'node:path';
import { insights, lastDays, PAIRS, leversOf } from '../src/lib/erkenntnisse.js';
import { seriesOf } from '../src/lib/erkenntnisse/serie.js';

const TODAY = '2026-12-29';
const span = lastDays(TODAY, 120);
// 120 Tage Uhr: Ruhepuls 52 ± 2, HFV 60 ± 5, Schlaf 7 h 30 ± 30 Min, ohne Muster
const health = span.map((d, i) => ({ date: d, restingHr: 50 + (i % 5), hrvMs: 55 + ((i * 3) % 11), sleep: { asleepMin: 420 + ((i * 7) % 61) } }));
const table = dayTable({ health });

describe('Erholungsnote', () => {
  it('ein Wert 0 bis 100 aus Ruhepuls, HFV und Schlaf: dieselben Teile wie die Bereitschaft', () => {
    const r = recoveryNote(table, TODAY);
    const parts = recoveryParts(table, TODAY).filter((p) => ['rhr', 'hrv', 'sleep'].includes(p.key));
    expect(parts.length).toBe(3);
    const sum = parts.reduce((s, p) => s + p.points, 0);
    expect(r.note).toBe(Math.round(Math.max(0, Math.min(100, 60 + sum))));
    expect(r.note).toBeGreaterThanOrEqual(0);
    expect(r.note).toBeLessThanOrEqual(100);
  });

  it('ein klar schlechterer Tag liegt unter 60, ein klar besserer darüber', () => {
    const bad = dayTable({ health: [...health.slice(0, -1), { date: TODAY, restingHr: 64, hrvMs: 38, sleep: { asleepMin: 300 } }] });
    const good = dayTable({ health: [...health.slice(0, -1), { date: TODAY, restingHr: 47, hrvMs: 70, sleep: { asleepMin: 520 } }] });
    expect(recoveryNote(bad, TODAY).note).toBeLessThan(40);
    expect(recoveryNote(good, TODAY).note).toBeGreaterThan(60);
  });

  it('weniger als zwei Uhrwerte: keine Note, nie geraten', () => {
    const one = dayTable({ health: [...health.slice(0, -1), { date: TODAY, restingHr: 52 }] });
    expect(recoveryNote(one, TODAY)).toBe(null);
    expect(recoveryNote(table, '2020-01-01')).toBe(null);
  });

  it('die Reihe hat einen Wert pro Tag mit Uhr, auch ohne eine einzige Antwort', () => {
    const days = lastDays(TODAY, 91);
    const s = noteSeries(table, days);
    expect(Object.keys(s).length).toBe(91);
    const series = seriesOf({ rows: [], health, days });
    expect(Object.keys(series.recov).length).toBe(91);
    expect(series.battery).toEqual({});
  });

  it('Hebel gegen die Note am Tag danach: kommt ohne Antworten aus und zeigt sich mit klarem Muster', () => {
    // die Note steigt nach jedem zweiten Tag mit Fahrt: Ruhepuls tiefer nach Fahrtagen
    const h2 = span.map((d, i) => ({ date: d, restingHr: i % 2 ? 46 : 58, hrvMs: i % 2 ? 66 : 50, sleep: { asleepMin: 450 } }));
    const days = lastDays(TODAY, 91);
    const km = Object.fromEntries(days.map((d, i) => [d, (i + 1) % 2 ? 0 : 30]));
    const series = seriesOf({ rows: days.map((d) => ({ qid: 'tour', day: d, value: km[d], kind: 'ride' })), health: h2, days });
    const rows = insights(series, TODAY);
    const km1 = rows.find((r) => r.id === 'km-recov');
    expect(km1).toMatchObject({ lag: 1, ready: true, shown: true });
    expect(Math.abs(km1.rho)).toBeGreaterThan(0.5);
    expect(km1.hi.mean).toBeGreaterThan(km1.lo.mean);
    expect(leversOf(rows).some((l) => l.id === 'km-recov' || l.x === 'km')).toBe(true);
  });

  it('alle Paare mit der Note haben genau eine Seite, die bekannt ist, und keine Zahl doppelt', () => {
    const ids = PAIRS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of PAIRS.filter((q) => q.x === 'recov' || q.y === 'recov')) expect(p.x === 'recov' && p.y === 'recov').toBe(false);
  });

  it('keine Seite ruft das einfache seriesOf auf: sonst fehlte ihr die Note stillschweigend', () => {
    const root = path.resolve(__dirname, '..', 'src');
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
    const bad = walk(root)
      .filter((f) => /\.(svelte|js)$/.test(f) && !f.endsWith(path.join('erkenntnisse', 'serie.js')) && !f.endsWith(`${path.sep}erkenntnisse.js`))
      .filter((f) => {
        const src = fs.readFileSync(f, 'utf8').split('\n').filter((l) => !/^\s*(\*|\/\/|\/\*)/.test(l)).join('\n');
        return /erkenntnisse\.js'/.test(src) && /\bseriesOf\(/.test(src) && !/serie\.js'/.test(src);
      })
      .map((f) => path.relative(root, f));
    expect(bad).toEqual([]);
  });
});
