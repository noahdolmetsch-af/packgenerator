// «Wegweiser statt Katalog» PR 2: the row «Fits here».
import { describe, it, expect } from 'vitest';
import { PASST_HIER, passtHier, TOOL_PLACES, toolsOfTrip } from '../src/lib/passthier.js';

describe('Fits here', () => {
  it('Unterwegs shows phrases, time zones, light and arrival, in this order', () => {
    expect(passtHier('ride').map((f) => f.id)).toEqual(['f.phrases', 'f.zones', 'f.light', 'f.arrival']);
  });
  it('Packen, Planen, Teilen: weight, route, ski tour and places to sleep each lead to their functions', () => {
    expect(passtHier('weight').map((f) => f.id)[0]).toBe('f.weightsure');
    expect(passtHier('route').map((f) => f.id)[0]).toBe('f.mapmeasure');
    expect(passtHier('ski').map((f) => f.id)[0]).toBe('f.skicheck');
    expect(passtHier('sleeplists').map((f) => f.id)[0]).toBe('f.sleeporigin');
  });
  it('a night outdoors on Pack: «Fits here» leads to «First night» (Freie Zeit 3b, Noah 22.11.2026)', () => {
    expect(passtHier('night').map((f) => f.id)).toEqual(['f.freinacht', 'f.goodnight']);
  });
  it('Velos › Setup shows gear ratios, spirit level and the sitting position (PR 3, Vorschlag 8 13.12.2026)', () => {
    expect(passtHier('rig').map((f) => f.id)).toEqual(['f.gears', 'f.level', 'f.sitpos']);
  });
  it('«Werkzeuge hier» (Vorschlag 8, Noah «2b» 13.12.2026): the trip page and the Material page lead to their tools', () => {
    expect(passtHier('tourtools').map((f) => f.id)).toEqual(['f.tripcosts', 'f.zones', 'f.phrases', 'f.money']);
    expect(passtHier('materialtools').map((f) => f.id)).toEqual(['f.labels', 'f.barcode', 'f.packphoto']);
    for (const p of TOOL_PLACES) expect(PASST_HIER[p], p).toBeTruthy();
  });
  it('a trip in Switzerland shows only the costs, a trip abroad also time zones, phrases and currency', () => {
    expect(toolsOfTrip({ country: 'CH' })).toEqual(['f.tripcosts']);
    expect(toolsOfTrip({})).toEqual(['f.tripcosts']);
    expect(toolsOfTrip({ country: 'it' })).toEqual(['f.tripcosts', 'f.zones', 'f.phrases', 'f.money']);
  });
  it('Alltag and Ruhig: inbox, documents, week and phone reminders (PR 8)', () => {
    expect(passtHier('inbox').map((f) => f.id)).toEqual(['f.markup', 'f.convert', 'f.video', 'f.chains']);
    expect(passtHier('docs').map((f) => f.id)).toEqual(['f.ablage', 'f.qr', 'f.trash']);
    expect(passtHier('woche').map((f) => f.id)).toEqual(['f.workspace', 'f.calmview', 'f.freiabend', 'f.spielerplus']);
    expect(passtHier('push').map((f) => f.id)).toEqual(['f.pushbudget', 'f.notforme']);
  });
  it('leaves out what is marked «Not for me» and unknown places', () => {
    expect(passtHier('ride', { 'f.zones': true }).map((f) => f.id)).not.toContain('f.zones');
    expect(passtHier('nowhere')).toEqual([]);
  });
  it('a place shows 2 to 4 functions, each once', () => {
    for (const list of Object.values(PASST_HIER)) {
      expect(list.length).toBeGreaterThanOrEqual(2);
      expect(list.length).toBeLessThanOrEqual(4);
      expect(new Set(list).size).toBe(list.length);
    }
  });
});
