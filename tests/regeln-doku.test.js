// «Regeln an einem Ort» (Noah 24.11.2026) and «Zehn Regeln» (Noah «1-5a» 21.12.2026 17:13):
// docs/regeln.md is the one source of the working rules: at most ten numbered rules, every rule with a date and a source
// and at most two sentences. The flows of the bundler, coordinator and tests live in docs/ablauf-technik.md.
// This test keeps the form (it was «nine blocks, each with date and source» before; it is stricter now, not looser).
// CLAUDE.md points to the rules, holds no working-rule block of its own and names only rules that exist.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const regeln = fs.readFileSync(path.join(ROOT, 'docs/regeln.md'), 'utf8');
const ablauf = fs.readFileSync(path.join(ROOT, 'docs/ablauf-technik.md'), 'utf8');
const claude = fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8');

// a rule is a line «7. **Title.** text (source)»
const rules = [...regeln.matchAll(/^(\d+)\. \*\*(.+?)\*\* (.+)$/gm)].map((m) => ({ n: Number(m[1]), title: m[2], text: m[3], line: m[0] }));

// sentences of the rule text without the closing bracket with its source, quotes «…», code `…` and the bracket asides
function sentences(text) {
  const bare = text
    .replace(/\s*\([^()]*\)\s*$/, '')
    .replace(/«[^»]*»/g, 'X')
    .replace(/`[^`]*`/g, 'X')
    .replace(/\([^()]*\)/g, '');
  return bare.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/).filter((x) => x.trim());
}

describe('docs/regeln.md', () => {
  it('has the rules 1..10 in this order, no gap, no duplicate, at most ten', () => {
    expect(rules.map((r) => r.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('gives every rule a date and a source in its closing bracket', () => {
    for (const r of rules) {
      const close = r.text.match(/\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*$/);
      expect(close, `Regel ${r.n} has no closing bracket with date and source`).not.toBeNull();
      expect(close[1], `Regel ${r.n} has no date (dd.mm.yyyy)`).toMatch(/\d{2}\.\d{2}\.\d{4}/);
      expect(close[1], `Regel ${r.n} names no source (Noah, Thread or a file)`).toMatch(/Noah|Thread|`docs\//);
    }
  });

  it('keeps every rule to at most two sentences', () => {
    for (const r of rules) expect(sentences(r.text).length, `Regel ${r.n} «${r.title}» has too many sentences: ${sentences(r.text).join(' | ')}`).toBeLessThanOrEqual(2);
  });

  it('has no old block heading («## Block 3 · ») and no old numbered rule («**R12 · ») left; those live in docs/regeln-archiv.md', () => {
    expect(regeln).not.toMatch(/^## Block \d/m);
    expect(regeln).not.toMatch(/^\*\*R\d+ · /m);
  });

  it('carries no version number and no «Stand:» line (rule «Versionsnummer beim Merge»)', () => {
    expect(regeln).not.toMatch(/\b0\.\d{2,4}\.\d+\b/);
    expect(regeln).not.toMatch(/^\s*Stand:/m);
  });

  it('points to docs/ablauf-technik.md, which exists and repeats no rule heading', () => {
    expect(regeln).toContain('ablauf-technik.md');
    expect(ablauf).not.toMatch(/^\d+\. \*\*.+?\*\* /m);
    expect(ablauf).not.toMatch(/\bBlock [1-9]\b(?! von `docs\/regeln\.md`)(?!\))/);
  });
});

describe('CLAUDE.md', () => {
  it('points to docs/regeln.md and docs/app-stand.md', () => {
    expect(claude).toContain('docs/regeln.md');
    expect(claude).toContain('docs/app-stand.md');
  });

  it('holds no working-rule block of its own (those live in docs/regeln.md)', () => {
    expect(claude).not.toMatch(/^## Current rules/m);
    expect(claude).not.toMatch(/^## How we work/m);
  });

  it('names only rules that exist in docs/regeln.md, no old «Block N» and no old rule number R1..R33', () => {
    const have = new Set(rules.map((r) => r.n));
    for (const m of claude.matchAll(/\bRegeln? (\d+)\b/g)) expect(have.has(Number(m[1])), `Regel ${m[1]} is named in CLAUDE.md but not in docs/regeln.md`).toBe(true);
    expect(claude).not.toMatch(/\bBlocks? \d+\b/);
    expect(claude).not.toMatch(/\bR(?:[1-9]|[12]\d|3[0-3])\b/);
  });
});
