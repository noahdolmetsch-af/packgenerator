/**
 * «Dieses Gerät hatte schon Daten» (Noah «1-4a» 18.12.2026, Handy-Speicher komplett leer, docs/decisions/daten-fehlen-erkennen.md).
 *
 * Android or Chrome may throw away the whole storage of a website (the database and the copies «Before updates» with it)
 * while the small settings of the browser (localStorage) stay. A new, empty database then looked like a new app and the
 * welcome window offered examples. This mark says «there was data here»: the day of the last start with data, kept in
 * localStorage next to the database, so it survives the very thing it watches for. Only a deliberate «Start fresh» takes it away.
 * One device only (never in the data, never in a backup). Never throws.
 */
export const HAD_KEY = 'pg.hadData';
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** The day of the last start with data on this device, or null. */
export function hadDataGet() {
  try {
    const v = localStorage.getItem(HAD_KEY);
    return v && DAY.test(v) ? v : null;
  } catch {
    return null;
  }
}

/** Remember that this start had data (written only when the day changed). */
export function hadDataSet(day) {
  try {
    if (DAY.test(String(day)) && localStorage.getItem(HAD_KEY) !== day) localStorage.setItem(HAD_KEY, day);
  } catch {
    /* private window: the window then asks as before */
  }
}

/** «Start fresh» and «Start empty on purpose»: the mark goes, the next empty start is a new start. */
export function hadDataForget() {
  try {
    localStorage.removeItem(HAD_KEY);
  } catch {
    /* nothing to forget */
  }
}

/** The welcome window tells «your data is missing» only for a truly empty database on a device that had data. */
export const dataLost = ({ fresh = false, had = null } = {}) => !!fresh && !!had;
