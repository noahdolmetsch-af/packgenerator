/**
 * The place the card «Der Satz nach dem Haken» keeps on the page «Geschafft» while it is still loading (Reparatur 13.12.2026, Fund des
 * Wackel-Threads): the card reads all ticks and arrives a moment after the rest of the page. A placeholder that is lower than the real
 * card pushes the duration buttons and «Setzen» down when it arrives (measured: 423 to 532 px on the phone), under a finger that is
 * about to tap. So the placeholder is as high as the card usually is on this width, and as high as the last real card of this visit
 * once there has been one. Pure, no storage (a number in memory is enough: it only helps the next tick of the same visit).
 */

/** The usual height of the card by width class (px): two lines of a sentence and the small note. Measured on the phone: 138 to 161 with plain ticks, 221 with more lines. */
export const DEFAULT_H = { phone: 170, tablet: 145, desk: 120 };

export const bucketOf = (width) => (width <= 480 ? 'phone' : width < 700 ? 'tablet' : 'desk');

const seen = {};

/** The height to keep free for a window of this width. */
export const reserveH = (width) => seen[bucketOf(width)] || DEFAULT_H[bucketOf(width)];

/** Remember the height of a real card (a sensible number only). */
export function rememberH(width, height) {
  const h = Math.round(Number(height));
  if (h >= 40 && h <= 700) seen[bucketOf(width)] = h;
}

/** For tests. */
export const forgetH = () => Object.keys(seen).forEach((k) => delete seen[k]);
