<script>
  /**
   * «Calculate it yourself» (Noah 07.12.2026, Lernprojekt): one day of «Form und Erholung» in single steps, with your own
   * numbers: the load of each activity, the day before, the step to today, form. Sits inside the closed line
   * «How the app counts» (Content first, no new block). The numbers come from nachrechnen.js, never from a second formula.
   */
  import { dayLoads } from '../../form.js';
  import { addDays } from '../../health.js';
  import { pickDays, defaultDay, explainDay } from './nachrechnen.js';
  import FormZeitspannen from './FormZeitspannen.svelte';
  import { t, num, locale } from '../../i18n.svelte.js';

  let { f, today } = $props();

  const days = $derived(pickDays(today));
  const acts = $derived([...f.table.values()].flatMap((r) => r.acts ?? []));
  const hasLoad = $derived([...dayLoads(acts, f.opts).values()].some((v) => v > 0));
  let picked = $state(null);
  const day = $derived(picked && days.includes(picked) ? picked : defaultDay(acts, f.opts, days));
  const x = $derived(explainDay(acts, f.opts, day));
  const long = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const pct = (k) => num(Math.round(k * 1000) / 10);
  const signed = (v) => (v > 0 ? `+${num(v)}` : v < 0 ? `−${num(-v)}` : num(0));
  const nameOf = (i) => i.name || t('Activity|nr');
</script>

<div class="nr" data-nachrechnen>
  <h3 class="nh">{t('Calculate it yourself|nr')}</h3>
  {#if hasLoad}
    <label class="fld"><span>{t('Which day?|ww')}</span>
      <select class="inp" value={day} onchange={(e) => (picked = e.currentTarget.value)} data-nr-day>
        {#each days as d (d)}<option value={d}>{long(d)}</option>{/each}
      </select>
    </label>

    <ol class="steps" data-nr-steps>
      <li data-nr-step="1">
        <b>{t('1. The load of each activity|nr')}</b>
        {#if x.items.length}
          <ul>
            {#each x.items as i, n (n)}
              <li>
                {#if i.how === 'power'}
                  {t('{name}: ({np} W ÷ {ftp} W)² × {h} h × 100 = {load}|nr', { name: nameOf(i), np: num(i.np), ftp: num(i.ftp), h: num(i.hours), load: num(i.load) })}
                {:else if i.how === 'effort'}
                  {t('{name}: Strava’s relative effort {load}|nr', { name: nameOf(i), load: num(i.load) })}
                {:else}
                  {t('{name}: {min} min at an average pulse of {hr} (pulse and time, like TRIMP) = {load}|nr', { name: nameOf(i), min: num(i.minutes), hr: num(i.hrAvg), load: num(i.load) })}
                {/if}
              </li>
            {/each}
          </ul>
        {:else}
          <span class="d">{t('No activity this day, so the load is 0.|nr')}</span>
        {/if}
      </li>
      <li data-nr-step="2"><b>{t('2. The load of the day|nr')}</b> <span class="d num">{t('All activities together: {load}|nr', { load: num(x.load) })}</span></li>
      <li data-nr-step="3"><b>{t('3. Yesterday evening|nr')}</b> <span class="d num">{t('Fitness {fit}, fatigue {fat}|nr', { fit: num(x.before.fit), fat: num(x.before.fat) })}</span></li>
      <li data-nr-step="4">
        <b>{t('4. Fitness moves a little|nr')}</b>
        <span class="d num">{t('{fit} + ({load} − {fit}) × {k} % = {to}|nr', { fit: num(x.before.fit), load: num(x.load), k: pct(x.kFit), to: num(x.after.fit) })}</span>
        <span class="w">{t('Each day fitness moves only {k} % towards the load of the day (the mean of about 42 days). That is why it grows slowly and falls slowly.|nr', { k: pct(x.kFit) })}</span>
      </li>
      <li data-nr-step="5">
        <b>{t('5. Fatigue moves faster|nr')}</b>
        <span class="d num">{t('{fat} + ({load} − {fat}) × {k} % = {to}|nr', { fat: num(x.before.fat), load: num(x.load), k: pct(x.kFat), to: num(x.after.fat) })}</span>
        <span class="w">{t('Fatigue moves {k} % a day (the mean of about 7 days): one hard day lifts it quickly, and a pause brings it down quickly.|nr', { k: pct(x.kFat) })}</span>
      </li>
      <li data-nr-step="6">
        <b>{t('6. Form|nr')}</b>
        <span class="d num" data-nr-form>{t('{fit} − {fat} = {form}|nr', { fit: num(x.after.fit), fat: num(x.after.fat), form: signed(x.after.form) })}</span>
        <span class="w" data-nr-shown>{t('The page shows it in whole numbers: form {form} = fitness {fit} − fatigue {fat}. Below 0 you are more tired than fit, above 0 fresh.|nr', { form: signed(x.shown.form), fit: num(x.shown.fit), fat: num(x.shown.fat) })}</span>
      </li>
    </ol>
    <FormZeitspannen {acts} opts={f.opts} {day} />
  {:else}
    <p class="w" data-nr-empty>{t('This comes with your first activities from Strava: it needs your load to start from.|nr')}</p>
  {/if}
</div>

<style>
  .nr {
    display: grid;
    gap: 10px;
    min-width: 0;
    margin-top: 6px;
    padding-top: 10px;
    border-top: 1px solid var(--line);
  }
  .nh {
    margin: 0;
    font-size: var(--fs-body);
    font-weight: 700;
  }
  .fld {
    display: grid;
    gap: 4px;
    max-width: 14rem;
    font-size: var(--fs-small);
    color: var(--ink-3);
  }
  .steps {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .steps > li {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .steps ul {
    margin: 0;
    padding-left: 1.1em;
  }
  .d {
    color: var(--ink);
  }
  .w {
    color: var(--ink-3);
    font-size: var(--fs-small);
  }
</style>
