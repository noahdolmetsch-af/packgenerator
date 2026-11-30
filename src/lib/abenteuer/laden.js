/**
 * «Abenteuer»: collects what tageslage() needs from the app's own stores and gives the 7 days. Nothing is fetched except what
 * the weather pieces fetch anyway (home forecast, air layers: both kept, fetched at most every few hours, only online).
 * A part that is missing stays null; the days still show what is known.
 */
import { HOME_PLACE } from '../know.js';
import { homeForecast } from '../home-weather.js';
import { loadProfil } from '../wetter/profil.js';
import { loadForm } from '../form-data.js';
import { dayAnswer } from '../flow/form/tagesantwort.js';
import { localDay } from '../localday.js';
import { tageslage, daysFrom } from './tageslage.js';

const homeOf = (v) => (v && Number.isFinite(Number(v.lat)) && Number.isFinite(Number(v.lon)) ? { lat: Number(v.lat), lon: Number(v.lon) } : null);

/** → { home, lagen: [tageslage × n] }. withForm: also the answer of the form for today. */
export async function ladeLagen(db, { now = Date.now(), n = 7, withForm = true, online = typeof navigator === 'undefined' ? true : navigator.onLine !== false } = {}) {
  const today = localDay(new Date(now));
  const home = homeOf((await db.settings.get(HOME_PLACE))?.value);
  const [forecast, events, fog, level] = await Promise.all([
    online ? homeForecast(db).catch(() => null) : null,
    db.gEvents ? db.gEvents.toArray().catch(() => []) : [],
    home ? loadProfil(db, home).catch(() => null) : null,
    withForm ? loadForm(today, db).then((f) => dayAnswer(f?.ready)?.level ?? null).catch(() => null) : null,
  ]);
  const lagen = daysFrom(today, n).map((day, i) => tageslage({ day, forecast, events, fog, level: i === 0 ? level : null, home, now: i === 0 ? now : null }));
  return { home, lagen };
}
