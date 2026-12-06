// Bereich: Heute
// «Grösse» (Noah «a» 06.12.2026): the German texts of the first screen come first (loadDeCore), the rest right after it (loadDe); a text of the rest
// that was asked for in between turns German by itself (t() reads lang.rev). Fictional data only.
import { describe, it, expect } from 'vitest';
import { lang, t, loadDeCore, loadDe, deTexts } from '../src/lib/i18n.svelte.js';
import DE from '../src/lib/i18n/de/index.js';
import { coreKeys } from '../scripts/de-split.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const core = coreKeys(DE, ROOT);
const inRest = Object.keys(DE).find((k) => !core.has(k) && !/[{|]/.test(k) && DE[k] !== k && k.length > 20);
const inCore = [...core].find((k) => !/[{|]/.test(k) && DE[k] !== k && k.length > 10);

describe('German texts in two steps', () => {
  it('after loadDeCore only the first screen has German, after loadDe every text', async () => {
    expect(inRest && inCore).toBeTruthy();
    await loadDeCore();
    lang.v = 'de';
    expect(t(inCore)).toBe(DE[inCore]);
    expect(t(inRest)).toBe(inRest); // not there yet: English, nothing breaks
    const before = lang.rev;
    await loadDe();
    expect(t(inRest)).toBe(DE[inRest]);
    expect(lang.rev).toBe(before + 1); // a text was asked for too early: the pages draw their texts again once
    expect(Object.keys(deTexts()).length).toBeGreaterThan(Object.keys(DE).length - 50);
    lang.v = 'en';
  });
  it('loadDe is one load for everybody', () => {
    expect(loadDe()).toBe(loadDe());
  });
});
