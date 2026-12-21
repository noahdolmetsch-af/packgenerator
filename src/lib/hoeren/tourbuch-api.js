/**
 * «Für die Tour aufs Handy laden» (Noah 21.12.2026, idea 1, answer 4a): keeps as many chapters of a book on this phone as the ride lasts, from
 * the chapter you are at (tourbuch.js chaptersForRide), with offline.js like every other kept chapter (heard ones go after 7 days). Only the
 * book's id goes to the Internet Archive.
 */
import { bookInfo } from './buecher-api.js';
import { chaptersForRide } from './tourbuch.js';
import { keepOffline } from './offline.js';

/** The chapters for the ride, without keeping them yet: { items, min }. */
export async function rideChapters(b, at, rideMin) {
  return chaptersForRide((await bookInfo(b)).items, at, rideMin);
}

/**
 * Keeps them one after the other. onStep(done, n) after each chapter. → { n, kept, blocked } (blocked: chapters the server or the
 * phone did not let the app keep; they still play with the internet).
 */
export async function keepForRide(b, at, rideMin, { onStep = () => {} } = {}) {
  const { items } = await rideChapters(b, at, rideMin);
  let kept = 0;
  let blocked = 0;
  for (const x of items) {
    const r = await keepOffline({ ...x, url: x.audio, kind: 'chap' });
    if (r === 'kept' || r === 'had') kept += 1;
    else blocked += 1;
    onStep(kept + blocked, items.length);
  }
  return { n: items.length, kept, blocked };
}
