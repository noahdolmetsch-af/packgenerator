/**
 * «Wi gaht's»-Frage aufs Handy (Noah 30.11.2026 «1-5a», Datenanalyse Teil D): the button «Yes, remind me» of the offer on Heute and the
 * time field on Ich › Erinnerungen aufs Handy. It switches the push kind `moment` on (and the main switch with it, which asks the
 * browser for notifications once) and sends the list to the server; off switches only this kind off.
 * Same way as outdoorpush.js. → { ok: true } or { ok: false, code } with the code of push/client.js ('unsupported', 'denied', 'not_set_up', 'offline' …).
 */
import { db } from './db.js';
import { PUSH_KEY, pushOf } from './push/schedule.js';
import { REMIND_KEY, withAt } from './abfragen/erinnerung.js';

export const momentRemindOn = (value) => {
  const p = pushOf(value);
  return p.on && p.kinds.moment;
};

/** Switch on at a time (HH:MM), or off. */
export async function setMomentRemind(on, at = null) {
  const before = (await db.settings.get(PUSH_KEY))?.value ?? null;
  const recBefore = (await db.settings.get(REMIND_KEY))?.value ?? null;
  const p = pushOf(before);
  const save = (value) => db.settings.put({ key: PUSH_KEY, value });
  const { syncNow, supported } = await import('./push/client.js');
  if (on && !supported()) return { ok: false, code: 'unsupported' };
  if (on) await db.settings.put({ key: REMIND_KEY, value: withAt(recBefore, at) });
  await save({ ...p, on: on ? true : p.on, kinds: { ...p.kinds, moment: on } });
  try {
    await syncNow({ force: true });
  } catch (e) {
    // switching off stays off even when the phone list could not be sent; switching on is taken back
    if (!on) return { ok: true };
    await save(before ?? { ...p, on: p.on, kinds: { ...p.kinds, moment: false } });
    if (recBefore) await db.settings.put({ key: REMIND_KEY, value: recBefore });
    else await db.settings.delete(REMIND_KEY);
    return { ok: false, code: e?.code ?? 'offline' };
  }
  return { ok: true };
}

/** A new time while it is on: kept and sent. */
export async function setMomentAt(at) {
  const rec = (await db.settings.get(REMIND_KEY))?.value ?? null;
  await db.settings.put({ key: REMIND_KEY, value: withAt(rec, at) });
  try {
    const { syncNow } = await import('./push/client.js');
    await syncNow({ force: true });
  } catch {
    /* the next opening of the app sends it */
  }
}
