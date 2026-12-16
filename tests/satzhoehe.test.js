// Bereich: Heute
// «Geschafft»: the place kept for the card «What this tick says» (src/lib/flow/satzhoehe.js). Fictional numbers only.
import { describe, it, expect, beforeEach } from 'vitest';
import { DEFAULT_H, bucketOf, reserveH, rememberH, forgetH } from '../src/lib/flow/satzhoehe.js';

describe('Geschafft: height kept for the sentence card', () => {
  beforeEach(() => forgetH());

  it('sorts the width into phone, tablet and desktop', () => {
    expect(bucketOf(330)).toBe('phone');
    expect(bucketOf(480)).toBe('phone');
    expect(bucketOf(600)).toBe('tablet');
    expect(bucketOf(700)).toBe('desk');
    expect(bucketOf(1440)).toBe('desk');
  });

  it('starts with the default of the width and is much higher than the old 112 px on the phone', () => {
    expect(reserveH(390)).toBe(DEFAULT_H.phone);
    expect(reserveH(1440)).toBe(DEFAULT_H.desk);
    expect(DEFAULT_H.phone).toBeGreaterThan(112);
  });

  it('uses the real height after a card was seen, per width', () => {
    rememberH(390, 161);
    expect(reserveH(390)).toBe(161);
    expect(reserveH(1440)).toBe(DEFAULT_H.desk);
  });

  it('ignores heights that cannot be a card', () => {
    rememberH(390, 0);
    rememberH(390, 12);
    rememberH(390, 5000);
    rememberH(390, NaN);
    expect(reserveH(390)).toBe(DEFAULT_H.phone);
  });

  it('forgets everything on forgetH', () => {
    rememberH(390, 200);
    forgetH();
    expect(reserveH(390)).toBe(DEFAULT_H.phone);
  });
});
