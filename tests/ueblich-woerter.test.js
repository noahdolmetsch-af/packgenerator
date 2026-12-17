// Bereich: Auswerten und Analyse
// «Üblich in zwei Wörtern» (Noah «a» 14.12.2026, Zahlen-Abgleich 13.12. Frage 3): the middle half of the last 12 months is the
// «übliche Spanne», the mean of the last 4 weeks is the «Schnitt der letzten 4 Wochen». Both names live in src/lib/auswerten/normal.js
// (WORD). A German text of Auswerten that speaks of the 4 weeks never calls that number «üblich».
import { describe, it, expect } from 'vitest';
import { WORD } from '../src/lib/auswerten/normal.js';
import DE from '../src/lib/i18n/de/index.js';

/** The German texts of Auswerten that name «üblich» or the 4 weeks (the files of the place). */
const FILES = ['auswerten-neu', 'auswerten-verlauf', 'auswerten-nachzug', 'fragen', 'auffaellt', 'wochenrueckblick-mehr'];

describe('two words for «üblich»', () => {
  it('names the 12-month middle half «übliche Spanne» and the 4-week mean «Schnitt der letzten 4 Wochen»', () => {
    expect(DE[WORD.range]).toMatch(/^Übliche Spanne: \{lo\} bis \{hi\}$/);
    expect(DE[WORD.mean28]).toMatch(/^Schnitt der letzten 4 Wochen: \{n\}$/);
    // the short form for tight lines on Heute (Noah «4a» 16.12.2026): the same range, two numbers
    expect(DE[WORD.short]).toBe('üblich {lo}–{hi}');
  });

  it('never shows «üblich» with ONE number anywhere in the German texts (Noah «4a» 16.12.2026: «üblich» is the range of 12 months)', () => {
    const bad = Object.entries(DE).filter(([, de]) => typeof de === 'string' && /\büblich:? \{(v|usual|u|b)\}|deinem Üblichen \(\{(usual|u|n)\}\)|dein Übliches \{/i.test(de));
    // a single middle says what it is («die Mitte deiner 12 Monate»), never «dein Übliches»
    expect(bad.map(([en]) => en)).toEqual([]);
  });

  it('never calls a number of the last 4 weeks «üblich» in the German texts of Auswerten', async () => {
    const bad = [];
    for (const f of FILES) {
      const { default: m } = await import(`../src/lib/i18n/de/${f}.js`);
      for (const [en, de] of Object.entries(m)) {
        if (/(4|vier) Wochen/.test(de) && /\büblich(?!e Spanne|en Spanne)/i.test(de)) bad.push(`${f}: ${en}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('calls the middle half of the 12 months «übliche Spanne», never «dein Übliches», in the questions and on Stand', async () => {
    const bad = [];
    for (const f of ['auswerten-neu', 'auswerten-verlauf', 'fragen', 'auffaellt']) {
      const { default: m } = await import(`../src/lib/i18n/de/${f}.js`);
      for (const [en, de] of Object.entries(m)) if (/\b(dein|deinem|deines) (eigenen )?Üblich/.test(de)) bad.push(`${f}: ${en}`);
    }
    expect(bad).toEqual([]);
  });
});
