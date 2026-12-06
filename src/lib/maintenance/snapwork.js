// The worker of snapcopy.js. In: the job `{ dbName, snapName, tables, deviceSettings, entry }`. Out: `{ need: 'header' }` once the tables are
// read (the main thread answers `{ header }`), then `{ ok: true, id, rows }` or `{ ok: false, error }`.
import { copyAll } from './snapcopy.js';

let waiting = null;
self.onmessage = async (ev) => {
  if (ev.data?.header) return waiting?.(ev.data.header);
  try {
    const getHeader = () => new Promise((ok) => ((waiting = ok), self.postMessage({ need: 'header' })));
    const { id, rows } = await copyAll(ev.data, getHeader);
    self.postMessage({ ok: true, id, rows });
  } catch (err) {
    self.postMessage({ ok: false, error: String(err?.message ?? err) });
  }
};
