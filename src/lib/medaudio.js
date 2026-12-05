/**
 * «Eigene Audios» on the meditation page (Noah 05.12.2026 «4a», answers «1a 2a 3a»,
 * docs/decisions/meditation-audio.md): the user's own audio files (MP3, M4A, OGG, WAV …) that play on this device,
 * offline, also with the screen locked. The rules here are pure and tested (tests/medaudio.test.js).
 *   list:    only the names and sizes are a setting (`flow.medAudios`, in the backup like the playlists); the files
 *            themselves live in their own store (medaudiostore.js), never in the backup and never in the sync (1a)
 *   limits:  one file may be at most 100 MB; from 300 MB together the card says it is a lot (2a)
 *   end:     a file shorter than the time is followed by silence until the end gong (3a); it does not repeat
 * Sizes are bytes.
 */
export const AUDIO_KEY = 'flow.medAudios';
export const MB = 1024 * 1024;
export const MAX_FILE = 100 * MB;
export const WARN_TOTAL = 300 * MB;
/** The kind a session with an audio gets (flowmed.js ARTS: «Guided»). */
export const GUIDED_ART = 'guided';

const EXT = /\.(mp3|m4a|aac|ogg|oga|opus|wav|wave|flac|weba|webm|mp4)$/i;

/** Can this file be offered? { ok: true } or { ok: false, why: 'type' | 'big' | 'empty' }. */
export function checkFile(file) {
  const size = Number(file?.size);
  if (!Number.isFinite(size) || size <= 0) return { ok: false, why: 'empty' };
  const type = String(file?.type ?? '');
  const audio = type.startsWith('audio/') || (type === '' && EXT.test(String(file?.name ?? ''))) || (type.startsWith('video/') && EXT.test(String(file?.name ?? '')));
  if (!audio) return { ok: false, why: 'type' };
  if (size > MAX_FILE) return { ok: false, why: 'big' };
  return { ok: true };
}

/** A name from a file name: no ending, underscores and dashes as spaces, at most 60 signs. */
export function titleFromFile(name) {
  const base = String(name ?? '').replace(/\.[A-Za-z0-9]{2,5}$/, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
  return base.slice(0, 60);
}

/** The stored setting made safe: { cur: id|null, items: [{ id, title, size, type, at }] }. */
export function audiosOf(v) {
  const o = v && typeof v === 'object' ? v : {};
  const items = (Array.isArray(o.items) ? o.items : [])
    .filter((x) => x && typeof x.id === 'string' && x.id)
    .map((x) => ({
      id: String(x.id),
      title: String(x.title ?? '').trim().slice(0, 60),
      size: Number.isFinite(Number(x.size)) && Number(x.size) > 0 ? Math.round(Number(x.size)) : 0,
      type: String(x.type ?? '').slice(0, 60),
      at: Number.isFinite(Number(x.at)) ? Number(x.at) : 0,
    }));
  const cur = items.some((x) => x.id === o.cur) ? o.cur : (items[0]?.id ?? null);
  return { cur, items };
}

export const curAudio = (v) => {
  const s = audiosOf(v);
  return s.items.find((x) => x.id === s.cur) ?? null;
};

/** A new entry from a file's data. */
export function newAudio({ name, size, type }, now = Date.now()) {
  return { id: `au-${now.toString(36)}-${Math.floor(Math.random() * 1296).toString(36)}`, title: titleFromFile(name), size: Math.round(size), type: String(type ?? ''), at: now };
}

/** Add it and choose it. An empty name becomes «Audio 2»: the caller passes the text for «Audio». */
export function addAudio(v, a, fallback = 'Audio') {
  const s = audiosOf(v);
  const title = a.title || (s.items.length ? `${fallback} ${s.items.length + 1}` : fallback);
  return { cur: a.id, items: [...s.items, { ...a, title }] };
}

export const pickAudio = (v, id) => {
  const s = audiosOf(v);
  return { cur: s.items.some((x) => x.id === id) ? id : s.cur, items: s.items };
};

/** A new name; an empty name is no rename. */
export function renameAudio(v, id, title) {
  const s = audiosOf(v);
  const name = String(title ?? '').trim().slice(0, 60);
  if (!name) return s;
  return { cur: s.cur, items: s.items.map((x) => (x.id === id ? { ...x, title: name } : x)) };
}

/** Another file for an entry (the file is missing on this device): size and type are new, the name stays. */
export function refileAudio(v, id, { size, type }) {
  const s = audiosOf(v);
  return { cur: s.cur, items: s.items.map((x) => (x.id === id ? { ...x, size: Math.round(size), type: String(type ?? '') } : x)) };
}

/** Remove one; the next one (or none) is chosen. */
export function removeAudio(v, id) {
  const s = audiosOf(v);
  const items = s.items.filter((x) => x.id !== id);
  return { cur: items.some((x) => x.id === s.cur) ? s.cur : (items[0]?.id ?? null), items };
}

/** Put one back where it was (Undo). */
export function restoreAudio(v, a, at) {
  const s = audiosOf(v);
  if (s.items.some((x) => x.id === a.id)) return s;
  const items = [...s.items];
  items.splice(Math.max(0, Math.min(items.length, at)), 0, a);
  return { cur: a.id, items };
}

export const totalBytes = (v) => audiosOf(v).items.reduce((n, x) => n + x.size, 0);
/** True when the files together are a lot (from 300 MB), also with a file that is about to come. */
export const isMuch = (v, extra = 0) => totalBytes(v) + Math.max(0, extra) >= WARN_TOTAL;

/** «12 MB», «1,4 GB» (a comma, like the app writes numbers). Sizes under a tenth of a MB say «unter 1 MB». */
export function sizeText(bytes) {
  const b = Math.max(0, Number(bytes) || 0);
  if (b < 0.1 * MB) return '<1 MB';
  if (b < 1000 * MB) return `${b >= 10 * MB ? Math.round(b / MB) : (b / MB).toFixed(1).replace('.', ',')} MB`;
  return `${(b / (1024 * MB)).toFixed(1).replace('.', ',')} GB`;
}
