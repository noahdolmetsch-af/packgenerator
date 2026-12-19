import { describe, it, expect } from 'vitest';
import { zustandRows } from '../src/lib/home/zustand.js';

describe('Today: «Is everything in order?»', () => {
  it('is silent when everything is fine', () => {
    expect(zustandRows({ storage: { used: 10, quota: 100 }, keep: 'kept', sync: { on: true, error: null }, hasData: true })).toEqual([]);
    expect(zustandRows()).toEqual([]);
  });
  it('says it when the space is nearly full', () => {
    const r = zustandRows({ storage: { used: 85, quota: 100 } });
    expect(r.map((x) => x.key)).toEqual(['z:space']);
    expect(r[0].act.href).toBe('#/me/data');
  });
  it('asks to keep the data only when there is data', () => {
    expect(zustandRows({ keep: 'not', hasData: false })).toEqual([]);
    expect(zustandRows({ keep: 'not', hasData: true }).map((x) => x.key)).toEqual(['z:keep']);
    expect(zustandRows({ keep: 'unknown', hasData: true })).toEqual([]);
  });
  it('tells what helps when the browser turns the request down', () => {
    const r = zustandRows({ keep: 'not', hasData: true });
    expect(r[0].hint).toMatch(/home screen/);
    expect(r[0].act.label).toBe('Keep my data');
  });
  it('shows a failed sync only while the sync is on', () => {
    expect(zustandRows({ sync: { on: false, error: 'x' } })).toEqual([]);
    const calls = [];
    const r = zustandRows({ sync: { on: true, error: 'x' } }, { syncNow: () => calls.push(1) });
    r[0].act.run();
    expect(calls).toEqual([1]);
  });
});

// Noah «2a» 19.12.2026: a nearly full phone warns by the room that is left, not by a percentage of the quota.
describe('Today: nearly full phone', () => {
  const GB = 1024 ** 3;
  it('warns when less than 1.5 GB is left, even if the share is small', () => {
    const r = zustandRows({ storage: { used: 0.1 * GB, quota: 1.2 * GB }, hasData: true });
    expect(r.map((x) => x.key)).toEqual(['z:low']);
    expect(r[0].text).toMatch(/1\.1 GB/);
    expect(r[0].act.href).toBe('#/me/data');
  });
  it('says MB when under 1 GB is left and replaces the percentage line', () => {
    const r = zustandRows({ storage: { used: 0.95 * GB, quota: 1 * GB }, hasData: true });
    expect(r.map((x) => x.key)).toEqual(['z:low']);
    expect(r[0].text).toMatch(/\d+ MB/);
  });
  it('is silent with plenty of room, and without data on the device', () => {
    expect(zustandRows({ storage: { used: 0.5 * GB, quota: 20 * GB }, hasData: true })).toEqual([]);
    expect(zustandRows({ storage: { used: 0.1 * GB, quota: 1 * GB }, hasData: false })).toEqual([]);
  });
});
