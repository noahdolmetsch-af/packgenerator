/**
 * «Suche nach Bedeutung» (Noah «3a» 19.12.2026): loads and runs the meaning model with Transformers.js,
 * the same library and address as «KI im Gerät» and «Diktat im Gerät». Nothing is in the app bundle; the
 * model comes only on the tap «Load» in Ich › Suche and then stays on this device. The pure parts are in
 * suche/bedeutung.js.
 */
import { TRANSFORMERS_URL } from '../whisper.js';
import { CACHE_NAME } from './engine.js';
import { belongsTo } from './models.js';
import { MEANING, MEANING_CACHE, queryText, passageText, hashOf, nearest } from '../suche/bedeutung.js';

let model = null; // Promise of the feature extractor
let index = null; // { key, promise of { ids, dim, vecs } }

/** Are the model's files on this device? */
export async function meaningOnDevice(c = globalThis.caches) {
  try {
    const keys = await (await c.open(CACHE_NAME)).keys();
    return keys.some((r) => belongsTo(r.url, MEANING.id) && /\.onnx(_data)?$/.test(r.url));
  } catch {
    return false;
  }
}

/** How much the model and its numbers take, in bytes (0 if unknown). */
export async function meaningBytes(c = globalThis.caches) {
  let sum = 0;
  try {
    const cache = await c.open(CACHE_NAME);
    for (const r of await cache.keys()) {
      if (!belongsTo(r.url, MEANING.id)) continue;
      const len = Number((await cache.match(r))?.headers?.get('content-length'));
      if (len > 0) sum += len;
    }
  } catch {
    /* no cache: 0 */
  }
  return sum;
}

/** Load the model (downloads it the first time). onprogress(0…100). */
export function loadMeaning({ onprogress = () => {}, load = () => import(/* @vite-ignore */ TRANSFORMERS_URL) } = {}) {
  if (!model) {
    model = (async () => {
      const T = await load();
      if (T.env?.backends?.onnx?.wasm) T.env.backends.onnx.wasm.proxy = true; // keep the page usable while it counts
      const seen = {};
      return T.pipeline('feature-extraction', MEANING.id, {
        dtype: MEANING.dtype,
        device: 'wasm', // small enough for the processor, and works on every phone
        progress_callback: (p) => {
          if (p?.status !== 'progress' || !p.file) return;
          seen[p.file] = [p.loaded ?? 0, p.total ?? 0];
          const [l, t] = Object.values(seen).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]);
          if (t) onprogress(Math.min(99, Math.round((l / t) * 100)));
        },
      });
    })().catch((e) => {
      model = null;
      throw e;
    });
  }
  return model;
}

/** The rows of meaning for some texts (normalised), one after the other. */
async function embed(texts) {
  const ext = await loadMeaning();
  const out = await ext(texts, { pooling: 'mean', normalize: true });
  return { vecs: out.data instanceof Float32Array ? out.data : Float32Array.from(out.data), dim: out.dims.at(-1) };
}

/**
 * The numbers of all functions: from the cache when the texts are the same, else counted once in small
 * steps (onprogress 0…100) and kept. `items`: FEATURES; `tr`: t.
 */
export function meaningIndex(items, tr, { onprogress = () => {}, c = globalThis.caches } = {}) {
  const texts = items.map((f) => passageText(f, tr));
  const key = `${MEANING.id}|${hashOf(texts)}`;
  if (index?.key === key) return index.promise;
  const url = `https://pg.local/meaning/${hashOf([key])}.bin`;
  const ids = items.map((f) => f.id);
  const promise = (async () => {
    let cache = null;
    try {
      cache = await c.open(MEANING_CACHE);
      const hit = await cache.match(url);
      if (hit) {
        const dim = Number(hit.headers.get('x-dim'));
        const vecs = new Float32Array(await hit.arrayBuffer());
        if (dim > 0 && vecs.length === dim * ids.length) return { ids, dim, vecs };
      }
    } catch {
      cache = null;
    }
    const STEP = 16;
    let dim = 0;
    let vecs = null;
    for (let i = 0; i < texts.length; i += STEP) {
      const part = await embed(texts.slice(i, i + STEP));
      if (!vecs) (dim = part.dim), (vecs = new Float32Array(dim * texts.length));
      vecs.set(part.vecs, i * dim);
      onprogress(Math.round(((i + STEP) / texts.length) * 100));
    }
    try {
      await cache?.put(url, new Response(vecs.buffer, { headers: { 'x-dim': String(dim), 'content-type': 'application/octet-stream' } }));
    } catch {
      /* full: counted again next time */
    }
    return { ids, dim, vecs };
  })().catch((e) => {
    index = null;
    throw e;
  });
  index = { key, promise };
  return promise;
}

/** The functions that fit `q` by meaning (ids), without those in `skip`. */
export async function meaningHits(q, items, tr, { skip = new Set() } = {}) {
  const idx = await meaningIndex(items, tr);
  const { vecs } = await embed([queryText(q)]);
  return nearest(vecs, idx, { skip });
}

/** Delete the model and its numbers (the AI on this device and the dictation model stay). */
export async function removeMeaning(c = globalThis.caches) {
  model = null;
  index = null;
  try {
    const cache = await c.open(CACHE_NAME);
    for (const r of await cache.keys()) if (belongsTo(r.url, MEANING.id)) await cache.delete(r);
    await c.delete(MEANING_CACHE);
  } catch {
    /* nothing there */
  }
}
