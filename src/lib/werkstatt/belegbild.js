/**
 * «Beleg als Text»: a photo of a receipt is read much better after a clean-up. A phone photo has shadows, a
 * grey page and small letters; the reader (tesseract.js) found only half of the lines in the raw photo and
 * nearly all of them after this clean-up (grey, twice as big, the shadow taken away, the letters made black).
 * The photo is not changed: only a copy goes to the reader.
 *
 * cleanGray is pure and tested (tests/belegtext.test.js); cleanForReading needs a browser canvas.
 */

/**
 * Black letters on white from a grey picture and its blurred background (the shadow and the paper tone).
 * gray, bg: Uint8 or number arrays of one value per pixel. → Uint8ClampedArray, 255 = paper, 0 = letter.
 */
export function cleanGray(gray, bg) {
  const n = gray.length;
  const diff = new Float32Array(n);
  const hist = new Uint32Array(256);
  for (let i = 0; i < n; i++) {
    const d = Math.max(0, bg[i] - gray[i]);
    diff[i] = d;
    hist[Math.min(255, Math.round(d))]++;
  }
  // the darkest 1 % are the letters: that is full black (never less than 25 steps, so an empty page stays white)
  let seen = 0;
  let top = 255;
  for (let v = 255; v >= 0; v--) {
    seen += hist[v];
    if (seen >= n * 0.01) {
      top = v;
      break;
    }
  }
  const full = Math.max(25, top);
  const out = new Uint8ClampedArray(n);
  for (let i = 0; i < n; i++) out[i] = 255 - Math.min(255, (diff[i] * 255) / full);
  return out;
}

/** The longest side the clean copy may have (a phone must not run out of memory). */
export const MAX_SIDE = 2600;

/**
 * A clean copy of a photo (data URL, or an image address) for the reader: a PNG data URL.
 * Without a canvas (or on any trouble) the original comes back, so reading still works, a little worse.
 */
export async function cleanForReading(src, { doc = globalThis.document } = {}) {
  try {
    if (!doc?.createElement) return src;
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    await img.decode();
    const k = Math.min(2, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * k));
    const h = Math.max(1, Math.round(img.naturalHeight * k));
    const big = doc.createElement('canvas');
    big.width = w;
    big.height = h;
    const g = big.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, 0, 0, w, h);
    const px = g.getImageData(0, 0, w, h);
    const gray = new Uint8ClampedArray(w * h);
    for (let i = 0, j = 0; i < gray.length; i++, j += 4) gray[i] = (px.data[j] * 299 + px.data[j + 1] * 587 + px.data[j + 2] * 114) / 1000;
    // the background: the picture shrunk to a 32nd and drawn big again is a soft blur everywhere (no canvas filter: Safari lacks it)
    const small = doc.createElement('canvas');
    small.width = Math.max(1, Math.round(w / 32));
    small.height = Math.max(1, Math.round(h / 32));
    const s = small.getContext('2d', { willReadFrequently: true });
    s.imageSmoothingQuality = 'high';
    s.drawImage(big, 0, 0, small.width, small.height);
    g.clearRect(0, 0, w, h);
    g.imageSmoothingQuality = 'high';
    g.drawImage(small, 0, 0, w, h);
    const bgPx = g.getImageData(0, 0, w, h);
    const bg = new Uint8ClampedArray(w * h);
    for (let i = 0, j = 0; i < bg.length; i++, j += 4) bg[i] = (bgPx.data[j] * 299 + bgPx.data[j + 1] * 587 + bgPx.data[j + 2] * 114) / 1000;
    const clean = cleanGray(gray, bg);
    for (let i = 0, j = 0; i < clean.length; i++, j += 4) {
      px.data[j] = px.data[j + 1] = px.data[j + 2] = clean[i];
      px.data[j + 3] = 255;
    }
    g.putImageData(px, 0, 0);
    return big.toDataURL('image/png');
  } catch {
    return src;
  }
}
