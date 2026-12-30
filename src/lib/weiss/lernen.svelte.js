/**
 * «Was die App über dich weiss», die EINE Stelle der Zeilen (Noah «1a 2c 3c 4b 5c» 29.12.2026, Idee 3 «Tür vorne in Auswerten»,
 * `docs/decisions/weiss-tuer.md`): the page Ich › Was die App weiss and the door on Auswerten › Stand read the lines from here, so both
 * say the same and neither builds a line again. Call it once while a component starts (it opens the live queries and keeps its own state).
 * It only reads and answers; the answers «Stimmt» / «Stimmt nicht» live in rueckmeldung.js. Observation only, never a cause.
 */
import { liveQuery } from 'dexie';
import { fromStore } from 'svelte/store';
import { onMount } from 'svelte';
import { db } from '../db.js';
import { hintQuery } from '../abdb.js';
import { localDay } from '../localday.js';
import { dayTable } from '../messwerte.js';
import { tableQuery } from '../messwerte-data.js';
import { rideDays, fahrtenLines } from '../antworten/fahrten.js';
import { insights, leversOf, lastDays, WINDOW_DAYS } from '../erkenntnisse.js';
import { seriesOf } from '../erkenntnisse/serie.js';
import { newThisWeek } from '../erkenntnisse/muster.js';
import { readMut, readPasst } from '../tag/lage-lokal.js';
import { t, num } from '../i18n.svelte.js';
import { usualLines, leverLines, fuerHeuteLines, newLeverIds } from './weiss.js';
import { journalOf, holdDays, goneLevers, JOURNAL_DAYS } from './journal.js';
import { readRueck, setRueck } from './rueckmeldung.js';
import { toast, actName } from '../flow/ui.svelte.js';
import { readLite } from '../actlite.js';
import { actFor as stravaAct } from '../stravaticks.js';
import { typeKey } from '../training.js';
import { HEALTH_FEEL_KEY, joysOfWatch, fitFeelByDay } from '../flow/healthfeel.js';
import { watchTitle } from '../flow/uhrkurve.js';
import { joyLines } from '../flow/freude-sport.js';

/** A Dexie live query as a plain store whose subscribe gives back a function (fromStore calls it; Dexie's own gives an object with `unsubscribe`). */
const live = (q) => fromStore({ subscribe: (fn) => { const sub = q.subscribe(fn); return () => sub.unsubscribe(); } });

export function createWeiss({ journal = false } = {}) {
  const today = localDay();
  const healthQ = live(liveQuery(() => db.healthDays.toArray()));
  const hint = live(hintQuery());
  const tq = live(tableQuery()); // the rides with their answer «light / good / hard» (Noah «2a» 08.12.2026)
  // «And the fun?» after a workout (Noah «1-5a» 19.12.2026): a Strava activity is named like the activity it ticks, a watch workout like on the card
  const joyActsQ = live(liveQuery(() => readLite(db, (T) => T.filter((a) => !!a.joy).toArray())));
  const myActsQ = live(liveQuery(() => db.flowActs.toArray()));
  const feelQ = live(liveQuery(() => db.settings.get(HEALTH_FEEL_KEY)));
  let answers = $state({});
  onMount(() => void readRueck(db).then((a) => (answers = a)));

  const hq = $derived(hint.current);
  const table = $derived(healthQ.current ? dayTable({ health: healthQ.current }) : null);
  const series = $derived(hq ? seriesOf({ rows: hq.rows, health: hq.health, log: hq.log, days: lastDays(today, WINDOW_DAYS + 1), weather: hq.weather, events: hq.events, outdoor: hq.outdoor }) : {});
  const levers = $derived(hq ? leversOf(insights(series, today)) : []);
  // «Neu diese Woche»: the same rule as the card of the page «Zusammenhänge» (`newThisWeek`, muster.js): shown today, not shown a week ago
  const freshIds = $derived(hq ? new Set(newThisWeek(series, today, {}, 99).filter((x) => x.fresh === 'new').map((x) => x.id)) : null);
  const watchFeel = $derived(tq.current ? fitFeelByDay([...tq.current].map(([date, r]) => ({ date, exercises: r?.fit?.exercises })), feelQ.current?.value ?? null) : new Map());
  const rides = $derived(tq.current ? fahrtenLines(rideDays(tq.current, today, watchFeel), t, (x) => num(x)) : []);
  const stravaSport = (a, acts) => {
    const id = stravaAct(a, acts);
    return actName(acts.find((x) => x.id === id)) || t(typeKey(a.type));
  };
  const joyItems = $derived([
    ...(joyActsQ.current ?? []).map((a) => ({ sport: stravaSport(a, myActsQ.current ?? []), joy: a.joy })),
    ...joysOfWatch(feelQ.current?.value ?? null).map((w) => ({ sport: watchTitle(w, myActsQ.current ?? [], actName, t('Workout|feel')).title, joy: w.joy })),
  ]);
  const lines = $derived([...usualLines(table, today, t, num), ...leverLines(levers, t, (x) => num(x)), ...fuerHeuteLines(readMut(), readPasst(), today, t), ...rides, ...joyLines(joyItems, t, (x) => num(x))]);
  const wrong = $derived(lines.filter((l) => answers[l.id]?.a === 'no'));
  const listed = $derived(lines.filter((l) => answers[l.id]?.a !== 'no'));
  const neu = $derived(newLeverIds(levers, freshIds));

  // «Lern-Journal» (Idee 9, only where asked for): the levers as they stood 30, 60 and 90 days ago
  const jr = $derived.by(() => {
    if (!journal || !hq) return null;
    const long = seriesOf({ rows: hq.rows, health: hq.health, log: hq.log, days: lastDays(today, WINDOW_DAYS + 1 + JOURNAL_DAYS), weather: hq.weather, events: hq.events, outdoor: hq.outdoor });
    return journalOf(long, today);
  });
  const hidden = $derived(new Set(Object.entries(answers).filter(([id, x]) => x?.a === 'no' && id.startsWith('lever.')).map(([id]) => id)));
  const gone = $derived(jr ? goneLevers(jr, hidden) : []);

  async function answer(id, a) {
    const before = answers[id]?.a ?? null;
    answers = await setRueck(db, id, a);
    if (a === 'no') toast(t('Line taken out'), async () => (answers = await setRueck(db, id, before)));
  }

  return {
    get today() { return today; },
    get answers() { return answers; },
    get lines() { return lines; },
    get listed() { return listed; },
    get wrong() { return wrong; },
    get neu() { return neu; },
    get gone() { return gone; },
    holdOf: (id) => (jr ? holdDays(jr, id) : null),
    answer,
  };
}
