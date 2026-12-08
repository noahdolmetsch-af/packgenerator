// Bereich: Heute
// «Ersten Einstieg verbessern» (Noah «1a 2a 3a 4a 5a» 07.12.2026): die Wahl «Wofür kommst du?», «Später» ruht drei Kalendertage,
// die Beispiele später füllen, die Meldung mit dem Knopf, und «Starte hier» steht unter dem Gruss, solange die App neu ist.
import 'fake-indexeddb/auto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { createDb } from '../src/lib/db.js';
import { ensureSeed } from '../src/lib/flowdb.js';
import { FIRST_KEY, isFresh, chooseStart, fillExamples, examplesLeft, interestsOfPicks, wantsTours, isSnoozed, interestsPresent } from '../src/lib/firststart.js';
import { exampleTarget } from '../src/lib/firststart/meldung.js';

const TODAY = '2026-12-07';
const root = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

async function fresh(name) {
  const db = createDb(name);
  await ensureSeed(db);
  return db;
}

describe('«Wofür kommst du?»: die drei Zeilen sind drei Wahlen', () => {
  it('maps the picks to the interests of the examples and never to nothing', () => {
    expect(interestsOfPicks({ tours: true, tick: true, care: true })).toEqual(['nights', 'days', 'active']);
    expect(interestsOfPicks({ tours: true })).toEqual(['nights', 'days']);
    expect(interestsOfPicks({ tick: true })).toEqual(['active']);
    expect(interestsOfPicks({ care: true })).toEqual(['days']);
    expect(interestsOfPicks({ care: true, tick: true })).toEqual(['days', 'active']);
    expect(interestsOfPicks({})).toEqual(['nights', 'days', 'active']);
  });

  it('tells «Starte hier» whether trips are wanted', () => {
    expect(wantsTours(undefined)).toBe(true);
    expect(wantsTours(['active'])).toBe(false);
    expect(wantsTours(['days', 'active'])).toBe(true);
  });

  it('an empty start keeps a partial pick, a full pick leaves the record as before', async () => {
    const db = await fresh('ee-1');
    const value = await chooseStart(db, 'empty', TODAY, ['active']);
    expect(value.interests).toEqual(['active']);
    expect((await db.settings.get(FIRST_KEY)).value.interests).toEqual(['active']);
    const db2 = await fresh('ee-2');
    const all = await chooseStart(db2, 'empty', TODAY);
    expect(all.interests).toBeUndefined();
  });

  it('examples follow the pick: only «Tick off» brings no trip and no bike', async () => {
    const db = await fresh('ee-3');
    await chooseStart(db, 'examples', TODAY, interestsOfPicks({ tick: true }));
    expect(await db.trips.count()).toBe(0);
    expect(await db.bikes.count()).toBe(0);
    expect(await db.flowActs.count()).toBeGreaterThan(0);
  });
});

describe('«Später» ruht drei Kalendertage', () => {
  it('is snoozed on the day and the two after, asks again on the third day after', () => {
    expect(isSnoozed('2026-12-07', '2026-12-07')).toBe(true);
    expect(isSnoozed('2026-12-09', '2026-12-07')).toBe(true);
    expect(isSnoozed('2026-12-10', '2026-12-07')).toBe(false);
  });
  it('counts calendar days over a month end and ignores nothing or a broken value', () => {
    expect(isSnoozed('2027-01-01', '2026-12-30')).toBe(true);
    expect(isSnoozed('2027-01-02', '2026-12-30')).toBe(false);
    expect(isSnoozed('2026-12-07', null)).toBe(false);
    expect(isSnoozed('2026-12-07', 'gestern')).toBe(false);
  });
});

describe('«Erst ansehen? Mit Beispielen füllen»', () => {
  it('works before any answer like the first start', async () => {
    const db = await fresh('ee-4');
    expect(await isFresh(db)).toBe(true);
    const value = await fillExamples(db, TODAY);
    expect(value.choice).toBe('examples');
    expect(await db.trips.count()).toBeGreaterThan(0);
    expect(await isFresh(db)).toBe(false);
  });
  it('works after an empty start and «Remove the examples» still finds them', async () => {
    const db = await fresh('ee-5');
    await chooseStart(db, 'empty', TODAY);
    expect(await db.trips.count()).toBe(0);
    const value = await fillExamples(db, TODAY);
    expect(value.choice).toBe('examples');
    expect(await db.trips.count()).toBeGreaterThan(0);
    expect(interestsPresent(await examplesLeft(db))).toContain('nights');
  });
});

describe('die Meldung nach den Beispielen', () => {
  it('opens the planned trip first, else the ridden day ride, else no button', () => {
    expect(exampleTarget(undefined).id).toBe('ex-trip');
    expect(exampleTarget(['days']).id).toBe('ex-past');
    expect(exampleTarget(['active'])).toBeNull();
  });
});

describe('«Starte hier» steht unter dem Gruss, solange die App neu ist', () => {
  const home = read('src/pages/Home.svelte');
  const gruss = read('src/lib/home/heute/Gruss.svelte');
  it('is drawn by the greeting band, not as a block after all the others', () => {
    // right after the block «Letzte Aktivität» (order 2): whoever did something lately sees that first, a new person «Starte hier» under the chips
    expect(gruss).toContain('<Bausteine slot="gruss" mark={first} markAfter={2} />');
    expect(home).toContain('<Gruss first={showFirst ? startHier : null} />');
    expect(home).not.toMatch(/\{#if showFirst\}<StartHier/);
  });
  it('the idea row and the goal card wait while it stands', () => {
    expect(read('src/lib/home/heute/bausteine/IdeenZeileBlock.svelte')).toMatch(/show = \(h\) => .*!h\.firstQuiet/);
    expect(read('src/lib/home/heute/bausteine/ZieleKarte.svelte')).toMatch(/show = \(h\) => .*!h\.firstQuiet/);
  });
  it('«Weiter zu Schritt 2» and «… 3» run the step instead of a link back to Heute', () => {
    const setup = read('src/lib/bikes/SetupTab.svelte');
    expect(setup).toContain('onrun={() => addItem()}');
    expect(setup).not.toContain('href="#/" onclick={() => (firstNext = false)}');
    expect(read('src/pages/Gear.svelte')).toContain("onrun={() => openNew('list')}");
  });
});
