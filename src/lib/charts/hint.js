/**
 * One verb for «point at it» (Noah «alle lösen» 02.01.2027, R9): with a mouse a chart says «Zeig auf …», on a phone or tablet
 * (pointer coarse) «Tippe auf …». The pages write the mouse sentence once; a touch screen gets the same sentence with the verb swapped.
 */
const MOUSE = /^(Zeig(?:e)? auf|Fahre über|Point at)\b/;

/** → the hint for this device. text: the translated sentence of the page, touch: a touch screen. */
export function hintFor(text, touch) {
  if (!touch || typeof text !== 'string') return text;
  return text.replace(MOUSE, (m) => (m === 'Point at' ? 'Tap' : 'Tippe auf'));
}

/** True on a phone or tablet (the main pointer is a finger). */
export const isTouch = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
