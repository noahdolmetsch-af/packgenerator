// Bereich: Wi gaht's und Fragen
// «Fragedichte» (Noah «2c» 20.12.2026, Thread «Wi gaht's + Datenanalyse»): Wenig / Mehr / Alle, your own switches win. Fictional data only.
import { describe, it, expect } from 'vitest';
import 'fake-indexeddb/auto';
import { counts, setDensity, densityOf, setOn, configOf, settingOf, QUESTION, MERGED_INTO, QUESTIONS, ON_AT_START, MORE_ON } from '../src/lib/abfragen.js';
import { fragedichte2026, FRAGEDICHTE_MARKER } from '../src/lib/updates.js';
import { db } from '../src/lib/db.js';

const NOW = '2026-12-20T14:00';

describe('density of the questions', () => {
  it('counts 22 / about 40 / most of the list, and a list that never chose counts as few', () => {
    const none = { since: NOW, q: {}, own: [] };
    expect(densityOf(none)).toBe('low');
    expect(counts(none).on).toBe(ON_AT_START.size);
    const more = counts(setDensity(none, 'more')).on;
    const all = counts(setDensity(none, 'all')).on;
    expect(more).toBe(ON_AT_START.size + MORE_ON.size);
    expect(more).toBeGreaterThanOrEqual(36);
    expect(more).toBeLessThanOrEqual(44);
    expect(all).toBeGreaterThan(more);
  });
  it('never switches on a question that is merged into another', () => {
    const c = configOf(setDensity({}, 'all'));
    for (const id of Object.keys(MERGED_INTO)) expect(settingOf(c, QUESTION[id]).on).toBe(false);
    expect(QUESTIONS.length).toBeGreaterThan(50);
  });
  it('keeps a switch of your own in every step', () => {
    let c = setOn({ since: NOW, q: {}, own: [] }, 'erholung.schlaf', false, NOW); // hidden by you
    c = setOn(c, 'sport.hart', true, NOW); // switched on by you
    for (const d of ['low', 'more', 'all']) {
      const x = setDensity(c, d);
      expect(settingOf(x, QUESTION['erholung.schlaf']).on).toBe(false);
      expect(settingOf(x, QUESTION['sport.hart']).on).toBe(true);
    }
  });
  it('knows only the three steps', () => {
    expect(configOf({ density: 'huge' }).density).toBeNull();
    expect(setDensity({}, 'x').density).toBeNull();
  });
});

describe('update fragedichte2026', () => {
  it('gives a stored list without a density «more» once, and leaves a chosen one', async () => {
    await db.settings.clear();
    await db.settings.put({ key: 'abfragen', value: { since: NOW, q: { 'sport.hart': { on: true } }, own: [] } });
    expect(await fragedichte2026(db)).toBe(true);
    const v = (await db.settings.get('abfragen')).value;
    expect(v.density).toBe('more');
    expect(v.q['sport.hart'].on).toBe(true);
    // once only: a later «few» stays
    await db.settings.put({ key: 'abfragen', value: { ...v, density: 'low' } });
    expect(await fragedichte2026(db)).toBe(false);
    expect((await db.settings.get('abfragen')).value.density).toBe('low');
    expect(await db.settings.get(FRAGEDICHTE_MARKER)).toBeTruthy();
  });
  it('does nothing without a stored list', async () => {
    await db.settings.clear();
    expect(await fragedichte2026(db)).toBe(false);
    expect(await db.settings.get('abfragen')).toBeUndefined();
  });
});
