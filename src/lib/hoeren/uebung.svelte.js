/**
 * «Übungen» on Hören: the runner of a guided exercise. The voice of the device speaks each step (speechSynthesis, on the device, free), a
 * clock counts the seconds from the start (so a slow phone never drifts), the screen stays on while it runs (Wake Lock, where the browser has
 * it). The player of Hören pauses when an exercise starts. Rules and texts: uebungen.js.
 */
import { t, lang } from '../i18n.svelte.js';
import { stepsOf, secondsOf, atTime, speakStep } from './uebungen.js';
import { pl, toggle } from './player.svelte.js';

export const ue = $state({ ex: null, steps: [], i: 0, left: 0, elapsed: 0, total: 0, running: false, done: false, startedAt: 0, voice: true });

let timer = null;
let base = 0; // seconds already run before the current go
let goAt = 0; // when the current go started (ms)
let spoken = -1;
let lock = null;

const synth = () => (typeof window !== 'undefined' && window.speechSynthesis && window.SpeechSynthesisUtterance ? window.speechSynthesis : null);
/** Can this device speak? */
export const canSpeak = () => !!synth();

function voiceFor(code) {
  const s = synth();
  const all = s?.getVoices?.() ?? [];
  const pre = code.slice(0, 2);
  return all.find((v) => v.lang === code) ?? all.find((v) => v.lang?.startsWith(pre)) ?? null;
}
function say(text) {
  const s = synth();
  if (!s || !ue.voice || !text) return;
  try {
    s.cancel();
    const u = new window.SpeechSynthesisUtterance(text);
    const code = lang.v === 'de' ? 'de-CH' : 'en-GB';
    u.lang = code;
    const v = voiceFor(code) ?? voiceFor(lang.v === 'de' ? 'de-DE' : 'en-US');
    if (v) u.voice = v;
    u.rate = 0.92;
    s.speak(u);
  } catch {
    /* no voice: the text on the screen leads */
  }
}

async function keepAwake(on) {
  try {
    if (on && !lock && navigator.wakeLock?.request) lock = await navigator.wakeLock.request('screen');
    if (!on && lock) {
      await lock.release();
      lock = null;
    }
  } catch {
    lock = null;
  }
}

function tick() {
  const elapsed = base + (Date.now() - goAt) / 1000;
  const at = atTime(ue.steps, elapsed);
  ue.elapsed = Math.min(elapsed, ue.total);
  ue.i = at.i;
  ue.left = at.left;
  if (at.done) return finish();
  if (at.i !== spoken) {
    spoken = at.i;
    if (speakStep(ue.steps, at.i)) say(t(ue.steps[at.i].say));
  }
}

/** Start an exercise from the beginning (from a tap: the voice may start now). */
export function startExercise(ex) {
  stopExercise();
  if (pl.playing && !pl.e?.loop) toggle(false); // a calm sound may go on under the exercise
  ue.ex = ex;
  ue.steps = stepsOf(ex);
  ue.total = secondsOf(ex);
  ue.i = 0;
  ue.left = ue.steps[0]?.sec ?? 0;
  ue.elapsed = 0;
  ue.done = false;
  ue.startedAt = Date.now();
  base = 0;
  spoken = -1;
  go();
}
function go() {
  goAt = Date.now();
  ue.running = true;
  keepAwake(true);
  clearInterval(timer);
  timer = setInterval(tick, 250);
  tick();
}
/** Pause or go on. */
export function pauseExercise(want) {
  if (!ue.ex || ue.done) return;
  const pause = want ?? ue.running;
  if (pause && ue.running) {
    base += (Date.now() - goAt) / 1000;
    ue.running = false;
    clearInterval(timer);
    synth()?.cancel();
    keepAwake(false);
  } else if (!pause && !ue.running) {
    if (pl.playing && !pl.e?.loop) toggle(false); // a calm sound may go on under the exercise
    spoken = -1; // say the step again
    go();
  }
}
function finish() {
  clearInterval(timer);
  ue.running = false;
  ue.done = true;
  ue.elapsed = ue.total;
  keepAwake(false);
}
/** Stop and close (also when the player of Hören starts). */
export function stopExercise() {
  clearInterval(timer);
  synth()?.cancel();
  keepAwake(false);
  ue.ex = null;
  ue.running = false;
  ue.done = false;
}
/** Voice on or off (the text and the circle stay). */
export function setVoice(on) {
  ue.voice = on;
  if (!on) synth()?.cancel();
}
/** The seconds that really ran (for the meditation entry). */
export const ranSeconds = () => Math.round(ue.done ? ue.total : ue.running ? base + (Date.now() - goAt) / 1000 : base);
