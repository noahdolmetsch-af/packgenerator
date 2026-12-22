/**
 * The terrain under a tour, from the free elevation tiles «Terrain Tiles» (AWS open data, Terrarium encoding, no key, whole world).
 * The flyover (FlugFenster.svelte) needs the height along the line for the camera and for the colour of the line; the 3D relief on the screen
 * comes from the very same tiles (maplibre draws them itself). Pure here: tile maths, decoding and a bilinear sampler. Fetching a tile is passed
 * in (fetchTile) so the tests run without a network. Facts from a model, never a rating (Noah 17.12.2026, the ski pages never rate a slope).
 */
export const DEM_URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
export const TILE = 256;
export const MAX_TILES = 40; // the most tiles one flight fetches (about 5 MB)

/** Height in metres from a Terrarium pixel. */
export const terrarium = (r, g, b) => r * 256 + g + b / 256 - 32768;

/** The fractional tile x/y of a point at zoom z (web mercator). */
export function tileXY(lat, lon, z) {
  const n = 2 ** z;
  const x = ((lon + 180) / 360) * n;
  const s = Math.sin((Math.max(-85.05, Math.min(85.05, lat)) * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n;
  return { x, y };
}

/** Metres per pixel of a tile at a latitude. */
export const mPerPx = (lat, z) => (156543.03392 * Math.cos((lat * Math.PI) / 180)) / 2 ** z;

const keyOf = (z, x, y) => `${z}/${x}/${y}`;

/** The tiles ({ z, x, y }) that cover the points, each also with the tile of its neighbours (a point near an edge). */
export function tilesFor(points = [], z) {
  const seen = new Map();
  const n = 2 ** z;
  for (const p of points) {
    const { x, y } = tileXY(p.lat, p.lon, z);
    const px = (x % 1) * TILE;
    const py = (y % 1) * TILE;
    const xs = [Math.floor(x)];
    const ys = [Math.floor(y)];
    if (px < 2) xs.push(Math.floor(x) - 1);
    if (px > TILE - 3) xs.push(Math.floor(x) + 1);
    if (py < 2) ys.push(Math.floor(y) - 1);
    if (py > TILE - 3) ys.push(Math.floor(y) + 1);
    for (const tx of xs) for (const ty of ys) if (ty >= 0 && ty < n) seen.set(keyOf(z, ((tx % n) + n) % n, ty), { z, x: ((tx % n) + n) % n, y: ty });
  }
  return [...seen.values()];
}

/** The best zoom (at most maxZ) at which the points need no more than MAX_TILES tiles; at least 8. */
export function zoomFor(points = [], maxZ = 13) {
  for (let z = maxZ; z > 8; z--) if (tilesFor(points, z).length <= MAX_TILES) return z;
  return 8;
}

/** A sampler over loaded tiles: tiles = Map of 'z/x/y' → Float32Array(256 × 256) heights (or null for a tile that did not load). */
export function sampler(tiles, z) {
  const n = 2 ** z;
  const at = (gx, gy) => {
    const tx = Math.floor(gx / TILE);
    const ty = Math.floor(gy / TILE);
    if (ty < 0 || ty >= n) return NaN;
    const arr = tiles.get(keyOf(z, ((tx % n) + n) % n, ty));
    if (!arr) return NaN;
    const ix = Math.min(TILE - 1, Math.max(0, Math.floor(gx - tx * TILE)));
    const iy = Math.min(TILE - 1, Math.max(0, Math.floor(gy - ty * TILE)));
    return arr[iy * TILE + ix];
  };
  return function heightAt(lat, lon) {
    const { x, y } = tileXY(lat, lon, z);
    const gx = x * TILE - 0.5;
    const gy = y * TILE - 0.5;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const fx = gx - x0;
    const fy = gy - y0;
    const a = at(x0, y0);
    const b = at(x0 + 1, y0);
    const c = at(x0, y0 + 1);
    const d = at(x0 + 1, y0 + 1);
    if ([a, b, c, d].some((v) => !Number.isFinite(v))) {
      const any = [a, b, c, d].filter((v) => Number.isFinite(v));
      return any.length ? any.reduce((s, v) => s + v, 0) / any.length : NaN;
    }
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  };
}

/** Decodes the pixels (RGBA bytes of a 256 × 256 image) into heights. */
export function decodeTile(rgba) {
  const out = new Float32Array(TILE * TILE);
  for (let i = 0; i < out.length; i++) out[i] = terrarium(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2]);
  return out;
}

/**
 * Loads the tiles for the points and returns { heightAt, z, loaded, wanted }. fetchTile({ z, x, y }) → Float32Array or null;
 * a tile that fails stays out (heightAt falls back to its neighbours or NaN) so one lost tile never stops the flight.
 */
export async function loadDem(points, { maxZ = 13, fetchTile = fetchTileImage, signal = null } = {}) {
  const z = zoomFor(points, maxZ);
  const list = tilesFor(points, z);
  const tiles = new Map();
  let next = 0;
  const worker = async () => {
    while (next < list.length && !signal?.aborted) {
      const tl = list[next++];
      let arr = null;
      try {
        arr = await fetchTile(tl, signal);
      } catch {
        arr = null;
      }
      if (arr) tiles.set(keyOf(tl.z, tl.x, tl.y), arr);
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, list.length) }, worker));
  return { heightAt: sampler(tiles, z), z, loaded: tiles.size, wanted: list.length };
}

/** The browser fetch of one tile (kept apart so the tests never touch it). */
export async function fetchTileImage({ z, x, y }, signal = null) {
  const res = await fetch(DEM_URL.replace('{z}', z).replace('{x}', x).replace('{y}', y), { signal });
  if (!res.ok) return null;
  const bmp = await createImageBitmap(await res.blob());
  const canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(TILE, TILE) : Object.assign(document.createElement('canvas'), { width: TILE, height: TILE });
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bmp, 0, 0, TILE, TILE);
  bmp.close?.();
  return decodeTile(ctx.getImageData(0, 0, TILE, TILE).data);
}
