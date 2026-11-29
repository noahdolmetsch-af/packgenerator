<script>
  /**
   * «Meine Uhren und meine Erholung» (Noah «4 a» 29.11.2026, Klicktest Gesundheit): the three health cards that stood far down on
   * Auswerten › Woche (about 5 screens deep on a phone) now stand on Auswerten › Verlauf, right under the lines of HRV, resting pulse
   * and sleep: «Was Bewegung mit dir macht» (active zone minutes against resting pulse, HRV or sleep) with «Garmin gegen Fitbit»
   * (GesundheitKarte) and «Nach harten Tagen» (HakenErholung). The cards and their rules are unchanged; they still follow the shared
   * period switch (flow/haken-zeitraum.svelte.js), which stands on top of the group here. Only looking, nothing is judged or saved.
   */
  import { liveQuery } from 'dexie';
  import { readLite } from '../actlite.js';
  import { db } from '../db.js';
  import { loadTable } from '../messwerte-data.js';
  import { einheiten } from './einheiten.js';
  import { USUAL_KEY, usualMap } from './usualmin.js';
  import { TICKS_KEY, prefsOf } from '../stravaticks.js';
  import { training } from './sportjahr.js';
  import { localDay } from '../localday.js';
  import HakenZeitraum from './HakenZeitraum.svelte';
  import GesundheitKarte from './GesundheitKarte.svelte';
  import HakenErholung from './HakenErholung.svelte';
  import { t } from '../i18n.svelte.js';

  const today = localDay();
  const q = liveQuery(async () => {
    const [log, activities, acts, usual, ticks, table, healthAll] = await Promise.all([db.flowLog.toArray(), readLite(db, (T) => T.toArray()), db.flowActs.toArray(), db.settings.get(USUAL_KEY), db.settings.get(TICKS_KEY), loadTable(db), db.healthDays.toArray()]);
    const health = healthAll.filter((h) => Array.isArray(h?.exercises) && h.exercises.length); // the watch's own workouts, for «Garmin gegen Fitbit»
    return { log, activities, table, health, units: training(einheiten({ log, activities, acts, usual: usualMap(usual?.value), map: prefsOf(ticks?.value).map })) };
  });
  const d = $derived($q);
</script>

{#if d}
  <section class="ue" aria-labelledby="ue-h" data-uhren-erholung>
    <h2 id="ue-h" class="h2">{t('My watches and my recovery')}</h2>
    <HakenZeitraum what={t('One switch for the three cards below: activity against resting pulse, Garmin against Fitbit and after hard days.')} />
    <GesundheitKarte table={d.table} health={d.health} activities={d.activities} {today} />
    <HakenErholung table={d.table} units={d.units} log={d.log} {today} />
  </section>
{/if}

<style>
  .ue {
    display: flex;
    flex-direction: column;
    gap: var(--sp-3);
    min-width: 0;
  }
  .h2 {
    margin: var(--sp-2) 0 0;
    font: 600 var(--fs-h2, 1.25rem) / 1.25 var(--font-body);
    color: var(--ink);
  }
</style>
