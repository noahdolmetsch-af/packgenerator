<script>
  /**
   * «Dein Morgen» in «Tour planen» (Noah 19.12.2026 «1-5a», Frage 5): the six times of the tour day, each changeable. The times the app can work out
   * (from the train to the start (the one at «Leave», otherwise the first of the day), the walk from the stop, the guide value of the ascent and
   * the last train back) stand in grey in the empty fields; a tap on one takes it over, with Undo (Noah «2b» 29.12.2026, replaces the button
   * «Fill in the times»). The timetable is looked up when the page opens, only with a home station and a known route. The turnaround is never
   * filled in: it stays the person's own decision. Props: trip, line ([[lat, lon], …] of the route or null), sun ({ set } or null).
   */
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
  let note = $state('');

  const hmText = (min) => { const h = Math.floor(min / 60); const m = Math.round(min % 60); return h ? (m ? `${h} h ${m} min` : `${h} h`) : `${m} min`; };
  const atOf = (key) => MORNING.find((r) => r.key === key)?.at ?? 'plan';
  const timeOf = (r) => (r.at === 'plan' ? plan[r.key] : ski[r.key]) ?? '';
  const setTime = (r, value) => setMorning(trip.id, { [r.key]: turnTime(value) || '' });
  /* Impeccable-Test Skitouren F3 (Noah «2b» 29.12.2026): no button «Fill in the times» any more. The times the app can work out stand in the
     empty fields in grey; a tap on a grey time takes it over (with Undo). The timetable is looked up when the page opens, only when a home station
     is set and the route is known; only the start of the route is sent, as before (skifahrplan.js). Nothing is saved alone. */
  let sugg = $state({});
  let seq = 0;
  async function work() {
    const mine = ++seq;
    let train = null;
    let why = '';
    const home = (await db.settings.get(HEIM_KEY))?.value?.name ?? null;
    if (home && line?.length && trip.startDate) {
      const rec = await loadSkiTrain({ home, start: line[0], date: trip.startDate });
      if (rec?.error) why = t('The timetable could not be loaded. The times come from what is filled in.');
      else if (rec?.stop && !rec.same) {
        train = { out: chosenTrain(rec.out, plan.leaveAt), stopM: rec.stop.m, back: rec.back };
        if (!train.out) why = t('The timetable has no connection to {stop} on that day. Enter «Leave» yourself.', { stop: rec.stop.name });
      }
    }
    if (mine !== seq) return; // a newer run is under way
    const now = Object.fromEntries(FILL_KEYS.map((k) => [k, timeOf({ key: k, at: atOf(k) })]));
    sugg = timesFrom(now, plan.timeMin, train);
    note = Object.keys(sugg).length ? '' : why;
  }
  $effect(() => {
    // run again when what the suggestions depend on changes
    void [trip.id, trip.startDate, plan.timeMin, plan.leaveAt, plan.ascentAt, plan.wakeAt, line?.[0]?.[0], line?.[0]?.[1]];
    work();
  });
  const open = (r) => !timeOf(r) && !!sugg[r.key] && FILL_KEYS.includes(r.key);
  function accept(e, r) {
    e.preventDefault(); // the label around the field would open the clock
    return setMorningWithUndo(trip.id, { [r.key]: sugg[r.key] }, t('Time taken over from the suggestion.'));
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
      <label class="sk-field"><span>{t(r.name)}</span>
        <div class="tw">
          <input class="inp num" class:hint={open(r)} type="time" value={timeOf(r)} onchange={(e) => setTime(r, e.currentTarget.value)} data-time={r.key} />
          {#if open(r)}<span class="sg num" role="button" tabindex="0" data-suggest={r.key} aria-label={t('Take over {time} as «{name}»', { time: sugg[r.key], name: t(r.name) })} onclick={(e) => accept(e, r)} onkeydown={(e) => (e.key === 'Enter' || e.key === ' ') && accept(e, r)}>{sugg[r.key]}</span>{/if}
        </div>
      </label>
    {/each}
  </div>
  {#if note}<p class="sk-quiet" data-fill-note>{note}</p>{/if}
</section>

<style>
  .box {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .tw {
    position: relative;
  }
  /* the grey suggestion sits on the empty field: the field's own «--:--» is hidden, a tap on the time takes it over */
  .inp.hint {
    color: transparent;
  }
  .sg {
    position: absolute;
    inset: 1px auto 1px 1px;
    display: flex;
    align-items: center;
    padding: 0 12px;
    min-width: 60%;
    color: var(--ink-3);
    cursor: pointer;
    border-radius: var(--r-2, 8px);
  }
  .sg:hover {
    color: var(--ink);
  }
</style>
