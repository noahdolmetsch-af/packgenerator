// Bereich: Training, Woche und Challenge
// «Gong klingt aus» (Noah 03.12.2026 «gong erklingt aber nur kurz, wie abgeschnitten»): an open session plans its strokes
// again at every stroke; that must not stop the stroke that is ringing right now. Fictional audio context, no browser.
import { describe, it, expect, beforeEach, vi } from 'vitest';

function fakeContext() {
  const made = [];
  const clock = { ctx: null };
  class Param { setValueAtTime() {} exponentialRampToValueAtTime() {} setTargetAtTime() {} set value(v) {} }
  const node = () => ({ gain: new Param(), frequency: new Param(), Q: new Param(), connect(x) { return x; }, disconnect() {} });
  class Ctx {
    currentTime = 100;
    constructor() { clock.ctx = this; }
    state = 'running';
    destination = node();
    resume() {}
    createGain() { return node(); }
    createBiquadFilter() { return node(); }
    createBuffer() { return { getChannelData: () => new Float32Array(10) }; }
    createBufferSource() { const n = { ...node(), start() {}, stop: vi.fn() }; made.push(n); return n; }
    createOscillator() { const n = { ...node(), start() {}, stop: vi.fn() }; made.push(n); return n; }
  }
  return { Ctx, made, clock };
}

describe('the ringing stroke is not cut off by a new plan', () => {
  let mod;
  let fake;
  beforeEach(async () => {
    vi.resetModules();
    fake = fakeContext();
    globalThis.AudioContext = fake.Ctx;
    mod = await import('../src/lib/flowsounds.js');
  });

  it('a stroke that already sounds keeps ringing when the plan is made again', () => {
    mod.wakeSounds();
    mod.schedulePlan([{ sec: 0.0, end: false, sound: 'bowlHigh' }], 0); // sounds at once (0.02 s ahead)
    const ringing = fake.made.slice();
    expect(ringing.length).toBeGreaterThan(3);
    fake.clock.ctx.currentTime += 3; // 3 seconds later: still ringing; the open session plans again with a later stroke
    mod.schedulePlan([{ sec: 600, end: false, sound: 'bowlHigh' }], 0); // a later stroke only
    for (const n of ringing) expect(n.stop).not.toHaveBeenCalledWith(0);
  });

  it('a stroke that has not begun yet is cancelled by a new plan', () => {
    mod.wakeSounds();
    mod.schedulePlan([{ sec: 600, end: false, sound: 'bowlHigh' }], 0);
    const waiting = fake.made.slice();
    mod.cancelPlan();
    for (const n of waiting) expect(n.stop).toHaveBeenCalledWith(0);
  });
});
