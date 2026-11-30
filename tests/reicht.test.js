// Bereich: Packen
import { describe, it, expect } from 'vitest';
import { lightPart, powerPart, reichtOf } from '../src/lib/pack/reicht.js';

const light = { load: { darkH: 3 } };
const bat = (name, state) => ({ light: { name }, state });

describe('lightPart', () => {
  it('has nothing to judge without dark hours or lights', () => {
    expect(lightPart(null, [bat('Front', 'ok')])).toBeNull();
    expect(lightPart({ load: { darkH: 0 } }, [bat('Front', 'ok')])).toBeNull();
    expect(lightPart(light, [])).toBeNull();
  });
  it('is ok when every light lasts', () => {
    expect(lightPart(light, [bat('Front', 'ok')])).toEqual({ key: 'light', level: 'ok', names: [] });
  });
  it('is tight when a light only just lasts and names it', () => {
    expect(lightPart(light, [bat('Front', 'ok'), bat('Heck', 'tight')])).toEqual({ key: 'light', level: 'tight', names: ['Heck'] });
  });
  it('is short as soon as one light does not last', () => {
    const p = lightPart(light, [bat('Front', 'short'), bat('Heck', 'tight')]);
    expect(p.level).toBe('short');
    expect(p.names).toEqual(['Front', 'Heck']);
  });
});

describe('powerPart', () => {
  it('has nothing to judge without devices or need', () => {
    expect(powerPart(null)).toBeNull();
    expect(powerPart({ devices: [], needWh: 10 })).toBeNull();
    expect(powerPart({ devices: ['a'], needWh: 0 })).toBeNull();
  });
  it('is ok or short by the banks', () => {
    expect(powerPart({ devices: ['a'], needWh: 12, banks: { enough: true } }).level).toBe('ok');
    expect(powerPart({ devices: ['a'], needWh: 12, banks: { enough: false } }).level).toBe('short');
  });
});

describe('reichtOf', () => {
  it('gives null when nothing can be judged', () => {
    expect(reichtOf()).toEqual({ level: null, parts: [] });
  });
  it('takes the worst part', () => {
    const r = reichtOf({ light, battery: [bat('Front', 'tight')], budget: { devices: ['a'], needWh: 5, banks: { enough: false } } });
    expect(r.level).toBe('short');
    expect(r.parts.map((p) => p.key)).toEqual(['light', 'power']);
  });
  it('is ok when all parts are ok', () => {
    expect(reichtOf({ light, battery: [bat('Front', 'ok')] }).level).toBe('ok');
  });
});
