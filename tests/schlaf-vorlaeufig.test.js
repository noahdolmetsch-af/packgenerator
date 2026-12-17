// Bereich: Heute
// «Die Nacht ist noch nicht ganz da» (Noah 17.12.2026): eine am Morgen halb gelieferte Nacht löst keinen Ruhetag aus und sperrt keine Tour. Erfundene Daten.
import { describe, it, expect, afterEach, vi } from 'vitest';
import { sleepPending } from '../src/lib/schlaf-vorlaeufig.js';
import { recoveryParts } from '../src/lib/form.js';
import { recoveryHint } from '../src/lib/home/recovery.js';
import { readiness as bereit } from '../src/lib/unterwegs/bereit.js';
import { dayAnswer } from '../src/lib/flow/form/tagesantwort.js';

const DAY = '2026-12-17';
const at = (h, m = 0) => new Date(2026, 11, 17, h, m).getTime(); // Ortszeit des Geräts
const add = (d, n) => {
  const x = new Date(`${d}T12:00:00Z`);
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};
const year = Array.from({ length: 365 }, (_, i) => ({ date: add(DAY, -(i + 1)), sleep: { asleepMin: 420 + (i % 5) * 10 }, hrvMs: 70 + (i % 9) }));

afterEach(() => vi.useRealTimers());

describe('schlaf-vorlaeufig: wann die Nacht noch nicht zählt', () => {
  it('heute am Morgen und kurz: ja; später, länger oder ein anderer Tag: nein', () => {
    expect(sleepPending(174, DAY, at(6, 8))).toBe(true);
    expect(sleepPending(174, DAY, at(10, 59))).toBe(true);
    expect(sleepPending(174, DAY, at(11, 0))).toBe(false);
    expect(sleepPending(395, DAY, at(6, 8))).toBe(false);
    expect(sleepPending(174, add(DAY, -1), at(6, 8))).toBe(false);
    expect(sleepPending(null, DAY, at(6, 8))).toBe(false);
  });
});

describe('schlaf-vorlaeufig: Form, Hinweis und Bereit-Zeile', () => {
  const table = (sleep, hrv) => new Map([...year.map((r) => [r.date, { sleep: r.sleep.asleepMin, hrv: r.hrvMs }]), [DAY, { sleep, hrv }]]);

  it('Form: am Morgen zählt die kurze Nacht nicht, nach 11 Uhr zählt sie', () => {
    vi.useFakeTimers();
    vi.setSystemTime(at(6, 8));
    expect(recoveryParts(table(174, 40), DAY).map((p) => p.key)).not.toContain('sleep');
    expect(recoveryParts(table(174, 40), DAY).map((p) => p.key)).toContain('hrv');
    vi.setSystemTime(at(12, 0));
    expect(recoveryParts(table(174, 40), DAY).map((p) => p.key)).toContain('sleep');
  });

  it('die Tagesantwort ist am Morgen nicht «Ruhetag», wenn nur die halbe Nacht schlecht war', () => {
    const parts = (withSleep) => [
      ...(withSleep ? [{ key: 'sleep', v: 174, normal: 450, delta: -276, points: -18 }] : []),
      { key: 'hrv', v: 40, normal: 74, normal28: 74, delta: -45, points: -20 },
    ];
    expect(dayAnswer({ level: 'normal', parts: parts(true), scoreLevel: 'normal' }).level).toBe('rest');
    expect(dayAnswer({ level: 'normal', parts: parts(false), scoreLevel: 'normal' }).level).not.toBe('rest');
  });

  it('Hinweis «Ein ruhigerer Tag passt»: am Morgen nicht wegen einer kurzen Nacht', () => {
    vi.useFakeTimers();
    vi.setSystemTime(at(6, 8));
    const health = [...year, { date: DAY, sleep: { asleepMin: 174 }, hrvMs: 74 }];
    expect(recoveryHint({ health, today: DAY, settings: null })).toBeNull();
    vi.setSystemTime(at(12, 0));
    expect(recoveryHint({ health, today: DAY, settings: null })?.sleep?.min).toBe(174);
  });

  it('«Bereit für heute?»: am Morgen kein Zeichen wegen einer kurzen Nacht', () => {
    vi.useFakeTimers();
    vi.setSystemTime(at(6, 8));
    const health = [...year, { date: DAY, sleep: { asleepMin: 174 } }];
    expect(bereit({ health, km: {}, today: DAY }).signs.map((s) => s.key)).not.toContain('sleep');
    vi.setSystemTime(at(12, 0));
    expect(bereit({ health, km: {}, today: DAY }).signs.map((s) => s.key)).toContain('sleep');
  });
});
