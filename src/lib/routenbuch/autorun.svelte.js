/**
 * The running «Routenbuch bauen» of a race (`autofetch.js` buildBook): lives here, not in a page, so the loading goes on when you change
 * the tab of the book or leave the page, and the page shows how far it is when you come back. One run per race.
 */
import { buildBook } from './autofetch.js';

/** id → { running, done, total, error: '' | 'offline' | 'busy' | 'failed' | 'route', stopping } */
export const runs = $state({});

export async function runBuild(id, args) {
  if (runs[id]?.running) return;
  runs[id] = { running: true, done: 0, total: 0, error: '', stopping: false };
  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new Error('offline');
    await buildBook({
      id,
      ...args,
      onStep: (done, total) => {
        runs[id].done = done;
        runs[id].total = total;
      },
      stop: () => !!runs[id]?.stopping,
    });
  } catch (err) {
    runs[id].error = err?.message === 'offline' || err?.message === 'busy' || err?.message === 'route' ? err.message : 'failed';
  } finally {
    runs[id].running = false;
    runs[id].stopping = false;
  }
}

export const stopBuild = (id) => {
  if (runs[id]?.running) runs[id].stopping = true;
};
