/**
 * «Teil per Foto» Paket 2 (Noah 17.12.2026 «4a», written ja 18.12.2026): when a trip is closed (the debrief is saved),
 * the list «Packing list, as packed» keeps the NAME and a tiny PHOTO of every item that was packed. The photo is a
 * thumbnail of the item's photo (192 px, about 6 to 12 KB), so a trip of 50 items adds about 600 KB to the backup at most.
 * Items without a photo add nothing. Nothing is migrated: only the debrief that is saved from now on carries photos;
 * older ones show the item's photo of today (see TripSaved.svelte).
 */
export const SNAP_PX = 192;
export const SNAP_QUALITY = 0.7;

/** A thumbnail (JPEG data URL, longest side SNAP_PX) of a photo data URL; '' when it cannot be made. Needs a browser. */
export async function snapThumb(dataUrl, px = SNAP_PX, quality = SNAP_QUALITY) {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) return '';
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const bitmap = await createImageBitmap(blob);
    const k = Math.min(1, px / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * k));
    const h = Math.max(1, Math.round(bitmap.height * k));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    canvas.getContext('2d').drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();
    const out = canvas.toDataURL('image/jpeg', quality);
    return out.length < dataUrl.length ? out : dataUrl; // never bigger than what is there
  } catch {
    return '';
  }
}

/** { itemId: thumbnail } for the items of a trip that have a photo (one thumbnail per item, same photo only once). */
export async function snapThumbs(trip, items = []) {
  const byId = Object.fromEntries(items.map((i) => [i.id, i]));
  const made = new Map();
  const out = {};
  for (const e of trip?.entries ?? []) {
    const it = byId[e.itemId];
    if (!it?.photo || out[it.id]) continue;
    if (!made.has(it.photo)) made.set(it.photo, await snapThumb(it.photo));
    if (made.get(it.photo)) out[it.id] = made.get(it.photo);
  }
  return out;
}
