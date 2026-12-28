// «Ziele im Blick» (Noah 05.12.2026): invented data for the specs and the pictures: a challenge Draussen, an own daily goal, week goals, year goals,
// activities with a log, a training goal and a way to a goal. Calendar days in Zurich (never now + n × 24 h). Nothing here is real.
import { day } from './leistung-data.js';

export const KEY_OUTDOOR = 'outdoor';

/** Writes rows into one object store of the app's own database (the app reads them live). */
export async function seed(page, table, rows) {
  await page.evaluate(
    ([table, rows]) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction([table], 'readwrite');
          for (const x of rows) tx.objectStore(table).put(x);
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    [table, rows],
  );
}

/** Empties tables (the app has put its default sports there at the first start; the pictures and specs want only the invented ones). */
export async function clear(page, tables) {
  await page.evaluate(
    (tables) =>
      new Promise((ok, bad) => {
        const r = indexedDB.open('pack-generator');
        r.onsuccess = () => {
          const tx = r.result.transaction(tables, 'readwrite');
          for (const t of tables) tx.objectStore(t).clear();
          tx.oncomplete = () => (r.result.close(), ok());
          tx.onerror = () => bad(tx.error);
        };
      }),
    tables,
  );
}

const act = (id, name, ring, order, goals, extra = {}) => ({ id, name, icon: 'heart', ring, order, perTap: 1, minMin: 0, paused: false, goals, season: null, counts: [], ...extra });
const tick = (id, actId, d) => ({ id, actId, day: d, n: 1, at: `${d}T10:00:00Z` });

/** The whole picture: some goals on course, some a little behind. */
export function ziele() {
  const settings = [
    { key: KEY_OUTDOOR, value: { name: 'Outdoors', goalMin: 90, from: day(-13), until: day(18), hand: { [day(-1)]: [90], [day(-2)]: [60, 40], [day(-3)]: [95], [day(-5)]: [100], [day(-6)]: [90], [day(-8)]: [120] }, light: {}, stopped: false, closed: false, no: null, remindAt: '16:00' } },
    { key: 'tagesziele', value: [{ id: 'tz-1', name: 'Dehnen', unit: 'min', word: '', link: '', goal: 10, from: day(-6), until: day(20), hand: { [day(-1)]: [10], [day(-2)]: [12], [day(-4)]: [10] }, stopped: false, closed: false }] },
    { key: 'flow.weekGoals', value: [{ id: 'km', kind: 'km', of: 150 }, { id: 'act:yoga', kind: 'act', actId: 'yoga', of: 2 }] },
    { key: 'training.goal', value: { name: 'Testrennen', hours: 8, base: 70, until: day(70) } },
    { key: 'weg', value: { goals: [{ id: 'weg-1', title: 'Testpass im Sommer', kind: 'trip', start: day(90), steps: [{ id: 's1', title: 'Route planen', due: day(-4), done: false }, { id: 's2', title: 'Velo bereit', due: day(40), done: false }, { id: 's3', title: 'Unterkunft', due: day(-10), done: true, doneAt: day(-11) }] }], onToday: true, templates: [] } },
  ];
  const acts = [act('bike', 'Velo draussen', 'move', 0, [{ count: 3, days: 7 }]), act('yoga', 'Yoga', 'rest', 1, [{ count: 2, days: 7 }]), act('med', 'Meditation', 'mind', 2, [{ count: 1, days: 1 }]), act('gym', 'Krafttraining', 'move', 3, [{ count: 2, days: 7 }])];
  // the goals of «7 days» count the week Monday to Sunday (Noah «1a» 28.12.2026): the ticks of the weekly goals are of today, so the picture is the same on every weekday
  const log = [tick('l1', 'bike', day(0)), tick('l2', 'bike', day(0)), tick('l3', 'bike', day(0)), tick('l4', 'gym', day(0)), tick('l5', 'gym', day(0)), tick('l6', 'med', day(-1))];
  const rides = [{ id: 'r1', date: day(-30), km: 2100, gainM: 21000 }, { id: 'r2', date: day(-3), km: 1500, gainM: 16000 }];
  const health = Array.from({ length: 60 }, (_, i) => ({ date: day(-i), restingHr: 54, hrvMs: 48, azm: 30 }));
  return { settings, acts, log, rides, health };
}

/** Writes all of it. */
export async function seedAll(page, d = ziele()) {
  await clear(page, ['flowActs', 'flowLog']);
  await seed(page, 'settings', d.settings);
  await seed(page, 'flowActs', d.acts);
  await seed(page, 'flowLog', d.log);
  await seed(page, 'rides', d.rides);
  await seed(page, 'healthDays', d.health);
}
