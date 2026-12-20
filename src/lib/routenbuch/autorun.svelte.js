/**
 * The running «Routenbuch bauen» of a race (`autofetch.js` buildBook): lives here, not in a page, so the loading goes on when you change
 * the tab of the book or leave the page, and the page shows how far it is when you come back. One run per race.
 * Since 20.12.2026 (Noah «wird das Routenbuch für jedes Rennen automatisch erstellt?» «ja») the book also makes itself when a route is
 * loaded (`bookAfterRoute`); without internet the part from the route is made all the same and the places follow with «Load the rest».
 */
import { buildBook, routeChanged } from './autofetch.js';
import { readBook } from './bookstore.js';
import { lineKm } from '../race/race.js';

/** id → { running, done, total, error: '' | 'offline' | 'busy' | 'failed' | 'route', stopping } */
export const runs = $state({});
/** id → the promise of the running build (to wait for its end before a new route starts the next one) */
const live = {};

const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

export function runBuild(id, args) {
  if (runs[id]?.running) return live[id];
  runs[id] = { running: true, done: 0, total: 0, error: '', stopping: false };
  live[id] = (async () => {
    try {
      // the book from the route needs no internet: it is made first, and an offline device stops before the first part of places
      const res = await buildBook({
        id,
        ...args,
        onStep: (done, total) => {
          runs[id].done = done;
          runs[id].total = total;
        },
        stop: () => !!runs[id]?.stopping || offline(),
      });
      if (res?.stopped && !runs[id].stopping && offline()) runs[id].error = 'offline';
    } catch (err) {
      runs[id].error = offline() ? 'offline' : err?.message === 'busy' || err?.message === 'route' ? err.message : 'failed';
    } finally {
      runs[id].running = false;
      runs[id].stopping = false;
    }
  })();
  return live[id];
}

export const stopBuild = (id) => {
  if (runs[id]?.running) runs[id].stopping = true;
};

/**
 * A route was loaded (Prepare, or the window «New race»): the book makes itself from it. A book from a file of your own (Hope1000) is
 * never replaced: then nothing starts and the answer is 'own'. A book of the app made from another route is made anew. Answers
 * 'started' or 'own'; the run itself goes on in `runs[id]`.
 */
export async function bookAfterRoute(id, route, title = '') {
  if (!(Number(route?.km) > 0)) return 'none';
  const old = await readBook(id);
  if (old && !old.data?.meta?.auto) return 'own';
  if (runs[id]?.running) {
    stopBuild(id);
    await live[id];
  }
  const pts = lineKm(route);
  runBuild(id, { route, pts, title, refresh: !!old && routeChanged(old.data, route, pts) });
  return 'started';
}
