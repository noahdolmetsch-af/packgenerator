/**
 * «Teil per Foto» reading (Noah 17.12.2026 «1a 2b 3a 4a 5a»), moved here from FotoTeil.svelte when the photo became
 * the first choice in the window «+ Teil» (Noah «1-5a» 20.12.2026, docs/decisions/teil-fenster-wichtiges-zuerst.md).
 * The app reads the photo on the device (bar code with the browser's own detector, printed text with tesseract)
 * and only suggests; the window fills a field only while it is empty. The browser parts live here, the pure rules
 * in fototeil.js.
 */
import { shrinkImage } from '../photo.js';
import { FORMATS } from '../tools/barcode.js';
import { readText } from '../docs/ocr.js';
import { ITEM_PHOTO_MAX, ITEM_PHOTO_QUALITY, READ_MAX, readLabel, codeOf, nameFrom } from './fototeil.js';

export const canScan = () => typeof window !== 'undefined' && 'BarcodeDetector' in window;

/** The small photo to keep on the item (about 600 px). Throws with a readable message when the file is no picture. */
export const itemPhoto = (file) => shrinkImage(file, ITEM_PHOTO_MAX, ITEM_PHOTO_QUALITY);

/**
 * What the photo says: { code, brand, model, artNo, mah, weightG, name, textRead }. onstep('code' | 'text') says what
 * it is doing now. Never throws: a photo without a code or text gives empty values (textRead false when the reader
 * could not start, e.g. offline the first time).
 */
export async function readItemPhoto(file, items = [], { onstep = () => {} } = {}) {
  const out = { code: '', brand: '', model: '', artNo: '', mah: '', weightG: null, name: '', textRead: true };
  // 1) the bar code, from the full photo
  if (canScan()) {
    onstep('code');
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      const hits = await new window.BarcodeDetector({ formats: FORMATS }).detect(bmp);
      bmp.close?.();
      out.code = codeOf(hits) ?? '';
    } catch {
      /* no code in the picture, or the detector failed: the photo is still fine */
    }
  }
  // 2) the printed text, from a bigger copy of the photo (not stored)
  onstep('text');
  try {
    const big = await shrinkImage(file, READ_MAX, 0.85);
    const text = await readText([big]);
    if (!text) out.textRead = false;
    const r = readLabel(text, items);
    Object.assign(out, { brand: r.brand ?? '', model: r.model ?? '', artNo: r.artNo ?? '', mah: r.mah ?? '', weightG: r.weightG ?? null });
    out.name = nameFrom({ brand: out.brand, model: out.model });
  } catch {
    out.textRead = false;
  }
  return out;
}
