<script>
  /**
   * The data of the six questions («Fragen», Plan «ganze App» Schritt 4a): reads the signals of the last year and answers each
   * question with `answerOf` (fragen.js, the one place that counts). The page «Fragen» and the assistant (#/assistent) both use it,
   * so a question has one way to its answer. It draws nothing: it hands `{ ready, answers, nothing, okQs, fewQs, stand }` to its snippet.
   * `stand(key)` is the calm line under an answer: from today, the data reach up to the later of the last fetch and the last value (datenstand.js).
   */
  import { liveQuery } from 'dexie';
  import { db } from '../db.js';
  import { analyseData } from '../analyse/data.svelte.js';
  import { analyseGroups, itemsByKey } from '../analyse/catalog.js';
  import { QUESTIONS, answerOf, allFew } from './fragen.js';
  import { serviceDue, checkState } from '../care.js';
  import { addDays } from '../analyse.js';
  import { tripEnd } from '../tripstate.js';
  import { localDay } from '../localday.js';
  import { standDay, standKind } from '../datenstand.js';
  import { HEALTH_KEY } from '../health.js';
  import { PREFS_KEY } from '../strava/client.svelte.js';
  import { readAll } from '../sharedread.js';
  import { liteAll } from '../actlite.js';
  import { rideKmByDay } from '../flow/msdata.js';
  import { t, locale } from '../i18n.svelte.js';

  let { children } = $props();

  const today = localDay();
  // a year back is enough for every question here (the longest looks 180 days back)
  const data = analyseData({ from: () => addDays(today, -400) });
  const groups = $derived(analyseGroups({ table: data.table, weights: data.weights, ctx: data.ctx, acts: data.acts, log: data.log, ownKeys: data.ownKeys, period: 30 }));
  const byKey = $derived(itemsByKey(groups));
  const bikesQ = liveQuery(() => (db.bikes ? db.bikes.toArray() : []));
  const bikes = $derived($bikesQ);

  // the distance by bike per day, counted as «Reached» and the bike pages do (Klicktest 21.12.2026 A1: one number for the year)
  const rideQ = liveQuery(async () => {
    const [book, acts, set] = await Promise.all([db.kmBook ? readAll(db, 'kmBook') : [], db.activities ? liteAll(db) : [], db.settings.get('strava')]);
    return rideKmByDay(book, acts, set?.value?.ignore);
  });
  const rideMap = $derived($rideQ);

  const dueOf = (b) => [...serviceDue(b).map((x) => x.name), ...checkState(b).rows.filter((r) => r.due).map((r) => r.name)];
  const ctx = $derived({
    today,
    get: (key) => (d) => byKey.get(key)?.get?.(d) ?? null,
    trips: data.trips,
    endOf: tripEnd,
    bikes: bikes ?? [],
    dueOf,
    rideKm: rideMap ? (d) => rideMap.get(d) ?? 0 : null,
  });
  const ready = $derived(!data.loading && bikes !== undefined && rideMap !== undefined);
  const answers = $derived(ready ? Object.fromEntries(QUESTIONS.map((q) => [q.key, answerOf(q.key, ctx)])) : {});
  const nothing = $derived(ready && allFew(Object.values(answers)));
  // the answers that stand come first as full cards; the questions that still need data are slim rows under them
  const okQs = $derived(QUESTIONS.filter((q) => answers[q.key]?.state !== 'few'));
  const fewQs = $derived(QUESTIONS.filter((q) => answers[q.key]?.state === 'few'));

  /** The signal whose last value tells how far the data of a question reaches («Stand heute, Daten bis gestern»). */
  const LAST = { koerper: 'rhr', tempo: 'spd', tour: 'sleep', zusammen: 'sleep', jahr: 'kmAll' };
  function lastDay(key) {
    const get = byKey.get(LAST[key])?.get;
    if (!get) return null;
    for (let i = 0; i < 400; i++) {
      const d = addDays(today, -i);
      const v = get(d);
      if (typeof v === 'number' && Number.isFinite(v) && (key !== 'jahr' || v > 0)) return d;
    }
    return null;
  }
  /** Which source brings the signal of a card; its last fetch time says how far the data reach (datenstand.js, Noah 30.11.2026 «1-5a»). */
  const SOURCE = { koerper: 'fitbit', tempo: 'strava', tour: 'fitbit', zusammen: 'fitbit', jahr: 'strava' };
  const syncQ = liveQuery(async () => ({ fitbit: (await db.settings.get(HEALTH_KEY))?.value?.lastSync ?? null, strava: (await db.settings.get(PREFS_KEY))?.value?.lastSync ?? null }));
  const syncs = $derived($syncQ);
  /** The calm line under an answer: it is from today, and the data reach up to this day. */
  function stand(key) {
    if (!LAST[key]) return t('As of today');
    const k = standKind(standDay({ lastSync: syncs?.[SOURCE[key]] ?? null, lastValueDay: lastDay(key) }), today, addDays);
    if (k.kind === 'none') return t('As of today');
    if (k.kind === 'today') return t('As of today, data up to today');
    if (k.kind === 'yesterday') return t('As of today, data up to yesterday');
    return t('As of today, data up to {date}', { date: new Date(`${k.day}T12:00:00`).toLocaleDateString(locale(), { day: 'numeric', month: 'short' }) });
  }
</script>

{@render children({ ready, answers, nothing, okQs, fewQs, stand })}
