<script>
  /**
   * «Dein Morgen» in «Tour planen» (Noah 19.12.2026 «1-5a», Frage 5): the six times of the tour day, each changeable, and «Fill in the times»:
   * from the train to the start (the one at «Leave», otherwise the first of the day), the walk from the stop, the guide value of the ascent and
   * the last train back. Only on a tap, with Undo; the timetable is looked up only then (or taken from the lookup below). The turnaround is never
   * filled in: it stays the person's own decision. Props: trip, line ([[lat, lon], …] of the route or null), sun ({ set } or null).
   */
  import { Clock3 } from '@lucide/svelte';
  import { db } from '../db.js';
  import { setMorning, setMorningWithUndo } from './skidb.js';
  import { turnTime } from '../ski.js';
  import { MORNING } from '../skiplan.js';
  import { HEIM_KEY } from '../vorschlaege/fahrplan.js';
  import { loadSkiTrain } from '../skivorschlaege/skifahrplan.js';
  import { timesFrom, chosenTrain, FILL_KEYS } from './zeiten.js';
  import { t } from '../i18n.svelte.js';

  let { trip, line = null, sun = null } = $props();
  const ski = $derived(trip.ski ?? {});
  const plan = $derived(ski.plan ?? {});
  let busy = $state(false);
  let note = $state('');

  const hmText = (min) => { const h = Math.floor(min / 60); const m = Math.round(min % 60); return h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`; };
  const atOf = (key) => MORNING.find((r) => r.key === key)?.at ?? 'plan';
  const timeOf = (r) => (r.at === 'plan' ? plan[r.key] : ski[r.key]) ?? '';
  const setTime = (r, value) => setMorning(trip.id, { [r.key]: turnTime(value) || '' });
  async function fill() {
    busy = true;
    note = '';
    let train = null;
    let why = '';
    const home = (await db.settings.get(HEIM_KEY))?.value?.name ?? null; // read at the tap (the same setting as the train card below)
    if (home && line?.length && trip.startDate) {
      const rec = await loadSkiTrain({ home, start: line[0], date: trip.startDate });
      if (rec?.error) why = t('The timetable could not be loaded. The times come from what is filled in.');
      else if (rec?.stop && !rec.same) {
        train = { out: chosenTrain(rec.out, plan.leaveAt), stopM: rec.stop.m, back: rec.back };
        if (!train.out) why = t('The timetable has no connection to {stop} on that day. Enter «Leave» yourself.', { stop: rec.stop.name });
      }
    }
    const now = Object.fromEntries(FILL_KEYS.map((k) => [k, timeOf({ key: k, at: atOf(k) })]));
    const vals = timesFrom(now, plan.timeMin, train);
    busy = false;
    if (!Object.keys(vals).length) {
      note = why || t('Fill in «Leave» or look up the train below first; for the peak also the time of the ascent.');
      return;
    }
    note = why;
    await setMorningWithUndo(trip.id, vals, t('Times filled in. The turnaround stays yours.'));
  }
</script>

<section class="surf sk-pad box" aria-labelledby="mo-h" data-plan="morning">
  <h2 id="mo-h" class="sk-title">{t('Your morning')}</h2>
  <p class="sk-quiet">{t('From your train and the guide value of the ascent. Everything stays changeable; the turnaround is your own input.')}</p>
  {#if plan.timeMin > 0 || sun}
    <p class="sk-quiet num" data-morning-hint>{plan.timeMin > 0 ? t('The ascent takes about {time} (guide value).', { time: hmText(plan.timeMin) }) : ''}{plan.timeMin > 0 && sun ? ' ' : ''}{sun ? t('The sun sets at {set}.', { set: sun.set }) : ''}</p>
  {/if}
  <div class="sk-grid2">
    {#each MORNING as r (r.key)}
      <label class="sk-field"><span>{t(r.name)}</span><input class="inp num" type="time" value={timeOf(r)} onchange={(e) => setTime(r, e.currentTarget.value)} data-time={r.key} /></label>
    {/each}
  </div>
  <button type="button" class="btn" disabled={busy} onclick={fill} data-fill-times><Clock3 size={16} aria-hidden="true" />{busy ? t('Looking up …') : t('Fill in the times')}</button>
  {#if note}<p class="sk-quiet" data-fill-note>{note}</p>{/if}
</section>

<style>
  .box {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
</style>
