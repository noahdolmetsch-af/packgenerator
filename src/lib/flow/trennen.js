/**
 * «Trennen» for ticks that the evaluations merged into one unit (doppelt-ticks.js, Noah 05.12.2026 «2a»): marks every tick of the unit
 * `apart: true`, so they count as separate sessions again. → an Undo that takes the mark away. Nothing else changes.
 */
export async function trenneTicks(db, ids = []) {
  const rows = (await db.flowLog.bulkGet(ids)).filter(Boolean);
  await db.transaction('rw', db.flowLog, async () => {
    for (const r of rows) await db.flowLog.update(r.id, { apart: true });
  });
  return async () => {
    await db.transaction('rw', db.flowLog, async () => {
      for (const r of rows) {
        if (r.apart === undefined) await db.flowLog.where('id').equals(r.id).modify((x) => { delete x.apart; });
        else await db.flowLog.update(r.id, { apart: r.apart });
      }
    });
  };
}
